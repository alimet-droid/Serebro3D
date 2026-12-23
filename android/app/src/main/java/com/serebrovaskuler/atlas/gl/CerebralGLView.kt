package com.serebrovaskuler.atlas.gl

import android.content.Context
import android.opengl.GLES20
import android.opengl.GLSurfaceView
import android.opengl.Matrix
import android.view.MotionEvent
import android.view.ScaleGestureDetector
import com.serebrovaskuler.atlas.data.ArterySpec
import com.serebrovaskuler.atlas.data.NeurovascularRepository
import com.serebrovaskuler.atlas.data.Vec3
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Native Android OpenGL ES 2.0 3D Brain, Cerebral Arterial Tree,
 * Real-Time Animated Blood Flow Particles & Ischemic Territory Renderer.
 */
class CerebralGLView(context: Context) : GLSurfaceView(context) {

    val renderer: CerebralRenderer
    private var prevX = 0f
    private var prevY = 0f
    private val scaleDetector: ScaleGestureDetector

    init {
        setEGLContextClientVersion(2)
        renderer = CerebralRenderer()
        setRenderer(renderer)
        renderMode = RENDERMODE_CONTINUOUSLY

        scaleDetector = ScaleGestureDetector(
            context,
            object : ScaleGestureDetector.SimpleOnScaleGestureListener() {
                override fun onScale(detector: ScaleGestureDetector): Boolean {
                    renderer.zoom(detector.scaleFactor)
                    return true
                }
            }
        )
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        scaleDetector.onTouchEvent(event)
        if (!scaleDetector.isInProgress) {
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> {
                    prevX = event.x
                    prevY = event.y
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = event.x - prevX
                    val dy = event.y - prevY
                    prevX = event.x
                    prevY = event.y
                    renderer.orbit(dx * 0.45f, dy * 0.45f)
                }
            }
        }
        return true
    }

    fun updateSceneState(
        selectedArteryId: String,
        occludedIds: Set<String>,
        cortexOpacity: Float,
        flowPlaying: Boolean
    ) {
        queueEvent {
            renderer.selectedArteryId = selectedArteryId
            renderer.occludedIds = occludedIds
            renderer.cortexOpacity = cortexOpacity
            renderer.flowPlaying = flowPlaying
        }
    }

    fun setCameraPreset(yawDeg: Float, pitchDeg: Float, distance: Float = 5.4f) {
        queueEvent {
            renderer.targetYaw = yawDeg
            renderer.targetPitch = pitchDeg
            renderer.targetDistance = distance
        }
    }
}

class CerebralRenderer : GLSurfaceView.Renderer {

    @Volatile var selectedArteryId: String = "mca_m1_l"
    @Volatile var occludedIds: Set<String> = emptySet()
    @Volatile var cortexOpacity: Float = 0.28f
    @Volatile var flowPlaying: Boolean = true

    @Volatile var targetYaw: Float = 52f
    @Volatile var targetPitch: Float = 14f
    @Volatile var targetDistance: Float = 5.4f

    private var yaw = 52f
    private var pitch = 14f
    private var distance = 5.4f

    private val projMatrix = FloatArray(16)
    private val viewMatrix = FloatArray(16)
    private val mvpMatrix = FloatArray(16)
    private val modelMatrix = FloatArray(16)

    private var program = 0
    private var posHandle = 0
    private var mvpHandle = 0
    private var colorHandle = 0
    private var pointSizeHandle = 0

    private lateinit var brainOutlineBuffers: List<Pair<FloatBuffer, Int>>
    private lateinit var arteryBuffers: Map<String, Pair<FloatBuffer, Int>>
    private lateinit var sphereWireBuffer: Pair<FloatBuffer, Int>
    private lateinit var particleBuffer: FloatBuffer

    private var startTimeNs = System.nanoTime()

    fun orbit(dYaw: Float, dPitch: Float) {
        targetYaw = (targetYaw + dYaw) % 360f
        targetPitch = (targetPitch + dPitch).coerceIn(-75f, 75f)
    }

    fun zoom(scaleFactor: Float) {
        targetDistance = (targetDistance / scaleFactor).coerceIn(2.8f, 9.5f)
    }

    override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) {
        GLES20.glClearColor(0.035f, 0.055f, 0.09f, 1.0f)
        GLES20.glEnable(GLES20.GL_DEPTH_TEST)
        GLES20.glEnable(GLES20.GL_BLEND)
        GLES20.glBlendFunc(GLES20.GL_SRC_ALPHA, GLES20.GL_ONE_MINUS_SRC_ALPHA)

        val vs = """
            uniform mat4 uMVP;
            uniform float uPointSize;
            attribute vec3 aPos;
            void main() {
                gl_Position = uMVP * vec4(aPos, 1.0);
                gl_PointSize = uPointSize;
            }
        """.trimIndent()

        val fs = """
            precision mediump float;
            uniform vec4 uColor;
            void main() {
                gl_FragColor = uColor;
            }
        """.trimIndent()

        program = buildProgram(vs, fs)
        posHandle = GLES20.glGetAttribLocation(program, "aPos")
        mvpHandle = GLES20.glGetUniformLocation(program, "uMVP")
        colorHandle = GLES20.glGetUniformLocation(program, "uColor")
        pointSizeHandle = GLES20.glGetUniformLocation(program, "uPointSize")

        brainOutlineBuffers = buildBrainContours()
        arteryBuffers = NeurovascularRepository.arteries.associate { art ->
            val sampled = sampleSmoothPolyline(art.path, 14)
            art.id to (toFloatBuffer(sampled) to sampled.size / 3)
        }
        val sphereCoords = buildUnitSphereRings()
        sphereWireBuffer = toFloatBuffer(sphereCoords) to (sphereCoords.size / 3)
        particleBuffer = ByteBuffer.allocateDirect(4 * 3 * 512).order(ByteOrder.nativeOrder()).asFloatBuffer()
    }

    override fun onSurfaceChanged(gl: GL10?, width: Int, height: Int) {
        GLES20.glViewport(0, 0, width, height)
        val ratio = width.toFloat() / height.coerceAtLeast(1).toFloat()
        Matrix.perspectiveM(projMatrix, 0, 42f, ratio, 0.1f, 40f)
    }

    override fun onDrawFrame(gl: GL10?) {
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT or GLES20.GL_DEPTH_BUFFER_BIT)

        // Smooth camera damping
        yaw += (targetYaw - yaw) * 0.14f
        pitch += (targetPitch - pitch) * 0.14f
        distance += (targetDistance - distance) * 0.14f

        val yawRad = Math.toRadians(yaw.toDouble())
        val pitchRad = Math.toRadians(pitch.toDouble())
        val camX = (distance * cos(pitchRad) * sin(yawRad)).toFloat()
        val camY = (distance * sin(pitchRad)).toFloat()
        val camZ = (distance * cos(pitchRad) * cos(yawRad)).toFloat()

        Matrix.setLookAtM(viewMatrix, 0, camX, camY, camZ, 0f, -0.05f, 0f, 0f, 1f, 0f)
        Matrix.multiplyMM(mvpMatrix, 0, projMatrix, 0, viewMatrix, 0)

        GLES20.glUseProgram(program)
        GLES20.glUniformMatrix4fv(mvpHandle, 1, false, mvpMatrix, 0)
        GLES20.glUniform1f(pointSizeHandle, 10f)

        val elapsed = (System.nanoTime() - startTimeNs) / 1_000_000_000f
        val cardiacPhase = (elapsed * 1.2f) % 1f
        val systole = exp(-((cardiacPhase - 0.18f) / 0.12f).pow(2))

        val downstream = NeurovascularRepository.computeDownstreamOccluded(occludedIds)

        // 1. Translucent sculpted cerebral cortex, cerebellum & brainstem mesh contours
        GLES20.glLineWidth(2.0f)
        GLES20.glUniform4f(colorHandle, 0.62f, 0.74f, 0.88f, (cortexOpacity * 0.72f).coerceIn(0.08f, 0.75f))
        for ((buf, count) in brainOutlineBuffers) {
            drawArray(buf, count, GLES20.GL_LINE_STRIP)
        }

        // 2. Cerebral Arterial Tree
        for (art in NeurovascularRepository.arteries) {
            val pair = arteryBuffers[art.id] ?: continue
            val isDirectOccluded = art.id in occludedIds
            val isDownstream = art.id in downstream
            val isSelected = art.id == selectedArteryId

            GLES20.glLineWidth(if (isSelected || isDirectOccluded) 9.0f else 6.0f)
            when {
                isDirectOccluded -> GLES20.glUniform4f(colorHandle, 0.96f, 0.62f, 0.08f, 1.0f)
                isDownstream -> GLES20.glUniform4f(colorHandle, 0.36f, 0.28f, 0.44f, 0.85f)
                isSelected -> GLES20.glUniform4f(colorHandle, 0.22f, 0.74f, 0.97f, 1.0f)
                else -> GLES20.glUniform4f(colorHandle, 0.88f, 0.16f + systole * 0.12f, 0.24f, 0.96f)
            }
            drawArray(pair.first, pair.second, GLES20.GL_LINE_STRIP)
        }

        // 3. Real-Time Animated Blood Flow Particles along each artery
        val activePts = mutableListOf<Float>()
        val stagnantPts = mutableListOf<Float>()
        val clotPts = mutableListOf<Float>()

        for (art in NeurovascularRepository.arteries) {
            val isDirectOccluded = art.id in occludedIds
            val isDownstream = art.id in downstream
            val clotT = 0.5f

            if (isDirectOccluded) {
                val cPos = evaluatePath(art.path, clotT)
                clotPts.add(cPos.x); clotPts.add(cPos.y); clotPts.add(cPos.z)
            }

            val particleCount = 10
            val speed = 0.24f + (art.normalFlowMlMin / 700f)
            for (k in 0 until particleCount) {
                val baseT = (k.toFloat() / particleCount)
                val t = if (flowPlaying) (baseT + elapsed * speed * (0.7f + systole * 0.5f)) % 1f else baseT

                if (isDownstream || (isDirectOccluded && t >= clotT)) {
                    val p = evaluatePath(art.path, (baseT + elapsed * 0.015f) % 1f)
                    stagnantPts.add(p.x); stagnantPts.add(p.y); stagnantPts.add(p.z)
                } else {
                    val clampedT = if (isDirectOccluded) (t % clotT) else t
                    val p = evaluatePath(art.path, clampedT)
                    activePts.add(p.x); activePts.add(p.y); activePts.add(p.z)
                }
            }
        }

        if (activePts.isNotEmpty()) {
            GLES20.glUniform1f(pointSizeHandle, 11f + systole * 4f)
            GLES20.glUniform4f(colorHandle, 1.0f, 0.82f, 0.80f, 0.96f)
            drawPointsList(activePts)
        }
        if (stagnantPts.isNotEmpty()) {
            GLES20.glUniform1f(pointSizeHandle, 7f)
            GLES20.glUniform4f(colorHandle, 0.45f, 0.35f, 0.58f, 0.7f)
            drawPointsList(stagnantPts)
        }
        if (clotPts.isNotEmpty()) {
            GLES20.glUniform1f(pointSizeHandle, 22f + sin(elapsed * 5f) * 3f)
            GLES20.glUniform4f(colorHandle, 0.98f, 0.75f, 0.14f, 1.0f)
            drawPointsList(clotPts)
        }

        // 4. 3D Ischemic Territory Highlight Volumes for occluded arteries
        val activeTerritories = (occludedIds + downstream).mapNotNull { id ->
            NeurovascularRepository.arteries.find { it.id == id }
        }
        for (art in activeTerritories) {
            Matrix.setIdentityM(modelMatrix, 0)
            Matrix.translateM(modelMatrix, 0, art.territoryCenter.x, art.territoryCenter.y, art.territoryCenter.z)
            val pulse = 1f + sin(elapsed * 3.2f) * 0.06f
            Matrix.scaleM(modelMatrix, 0, art.territoryRadius * pulse, art.territoryRadius * pulse, art.territoryRadius * pulse)
            val territoryMvp = FloatArray(16)
            Matrix.multiplyMM(territoryMvp, 0, mvpMatrix, 0, modelMatrix, 0)

            GLES20.glUniformMatrix4fv(mvpHandle, 1, false, territoryMvp, 0)
            GLES20.glLineWidth(3.5f)
            GLES20.glUniform4f(colorHandle, 0.95f, 0.25f, 0.25f, 0.52f)
            drawArray(sphereWireBuffer.first, sphereWireBuffer.second, GLES20.GL_LINES)
        }
    }

    private fun drawArray(buf: FloatBuffer, count: Int, mode: Int) {
        buf.position(0)
        GLES20.glEnableVertexAttribArray(posHandle)
        GLES20.glVertexAttribPointer(posHandle, 3, GLES20.GL_FLOAT, false, 12, buf)
        GLES20.glDrawArrays(mode, 0, count)
        GLES20.glDisableVertexAttribArray(posHandle)
    }

    private fun drawPointsList(coords: List<Float>) {
        particleBuffer.clear()
        val limit = coords.size.coerceAtMost(particleBuffer.capacity())
        for (i in 0 until limit) particleBuffer.put(coords[i])
        particleBuffer.position(0)
        drawArray(particleBuffer, limit / 3, GLES20.GL_POINTS)
    }

    private fun evaluatePath(pts: List<Vec3>, t: Float): Vec3 {
        if (pts.size < 2) return pts.firstOrNull() ?: Vec3(0f, 0f, 0f)
        val scaled = t.coerceIn(0f, 0.9999f) * (pts.size - 1)
        val idx = scaled.toInt().coerceIn(0, pts.size - 2)
        val local = scaled - idx
        val a = pts[idx]
        val b = pts[idx + 1]
        return Vec3(
            a.x + (b.x - a.x) * local,
            a.y + (b.y - a.y) * local,
            a.z + (b.z - a.z) * local
        )
    }

    private fun sampleSmoothPolyline(pts: List<Vec3>, subdivisions: Int): FloatArray {
        val out = mutableListOf<Float>()
        for (i in 0..subdivisions) {
            val v = evaluatePath(pts, i.toFloat() / subdivisions)
            out.add(v.x); out.add(v.y); out.add(v.z)
        }
        return out.toFloatArray()
    }

    private fun buildBrainContours(): List<Pair<FloatBuffer, Int>> {
        val rings = mutableListOf<Pair<FloatBuffer, Int>>()
        // Left & Right Cerebral Hemisphere latitude/longitude sculpted ribs
        for (side in listOf(1f, -1f)) {
            for (latIdx in 0 until 7) {
                val phi = -0.75 + (latIdx / 6.0) * 1.65
                val coords = mutableListOf<Float>()
                for (step in 0..32) {
                    val theta = (step / 32.0) * PI * 2.0
                    val ux = (cos(phi) * cos(theta)).toFloat()
                    val uy = sin(phi).toFloat()
                    val uz = (cos(phi) * sin(theta)).toFloat()
                    var x = ux * 0.78f
                    if (ux * side < 0f) x *= 0.16f
                    x += side * 0.72f
                    val y = uy * 1.05f + 0.56f
                    val z = uz * 1.92f
                    val gyri = (1f - abs(sin(x * 7f) * cos(z * 6f))) * 0.03f
                    coords.add(x + side * gyri)
                    coords.add(y + gyri)
                    coords.add(z)
                }
                val arr = coords.toFloatArray()
                rings.add(toFloatBuffer(arr) to arr.size / 3)
            }
        }
        // Cerebellum & Brainstem rings
        for (yLevel in listOf(-0.35f, -0.75f, -1.15f, -1.55f)) {
            val r = if (yLevel == -0.75f) 0.44f else if (yLevel == -1.55f) 0.22f else 0.32f
            val zShift = if (yLevel < -1.1f) -0.58f else -0.36f
            val coords = mutableListOf<Float>()
            for (s in 0..24) {
                val a = (s / 24.0) * PI * 2.0
                coords.add((cos(a) * r).toFloat())
                coords.add(yLevel)
                coords.add((sin(a) * r).toFloat() + zShift)
            }
            val arr = coords.toFloatArray()
            rings.add(toFloatBuffer(arr) to arr.size / 3)
        }
        return rings
    }

    private fun buildUnitSphereRings(): FloatArray {
        val out = mutableListOf<Float>()
        val steps = 20
        for (axis in 0..2) {
            for (i in 0 until steps) {
                val a1 = (i.toDouble() / steps) * PI * 2.0
                val a2 = ((i + 1).toDouble() / steps) * PI * 2.0
                val c1 = cos(a1).toFloat(); val s1 = sin(a1).toFloat()
                val c2 = cos(a2).toFloat(); val s2 = sin(a2).toFloat()
                when (axis) {
                    0 -> { out.addAll(listOf(c1, s1, 0f, c2, s2, 0f)) }
                    1 -> { out.addAll(listOf(c1, 0f, s1, c2, 0f, s2)) }
                    else -> { out.addAll(listOf(0f, c1, s1, 0f, c2, s2)) }
                }
            }
        }
        return out.toFloatArray()
    }

    private fun toFloatBuffer(arr: FloatArray): FloatBuffer =
        ByteBuffer.allocateDirect(arr.size * 4).order(ByteOrder.nativeOrder()).asFloatBuffer().apply {
            put(arr)
            position(0)
        }

    private fun buildProgram(vsCode: String, fsCode: String): Int {
        val vs = GLES20.glCreateShader(GLES20.GL_VERTEX_SHADER).also {
            GLES20.glShaderSource(it, vsCode)
            GLES20.glCompileShader(it)
        }
        val fs = GLES20.glCreateShader(GLES20.GL_FRAGMENT_SHADER).also {
            GLES20.glShaderSource(it, fsCode)
            GLES20.glCompileShader(it)
        }
        return GLES20.glCreateProgram().also {
            GLES20.glAttachShader(it, vs)
            GLES20.glAttachShader(it, fs)
            GLES20.glLinkProgram(it)
        }
    }
}
