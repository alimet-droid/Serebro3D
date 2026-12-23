package com.serebrovaskuler.atlas.ui

import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import kotlin.math.hypot
import kotlin.math.min

enum class Vascular2DView(val label: String) {
    LATERAL("Yan (Lateral)"),
    MEDIAL("Medial"),
    WILLIS("Willis & Arka")
}

private data class NormPt(val x: Float, val y: Float)

private data class Artery2DSpec(
    val id: String,
    val label: String,
    val labelPos: NormPt,
    val points: List<NormPt>,
    val clotT: Float = 0.5f,
    val strokeScale: Float = 1.0f,
    val territoryCenter: NormPt? = null,
    val territoryRx: Float = 0f,
    val territoryRy: Float = 0f
)

private val LATERAL_VESSELS = listOf(
    Artery2DSpec(
        id = "ica_l", label = "Sol İKA", labelPos = NormPt(0.39f, 0.84f),
        points = listOf(NormPt(0.43f, 0.90f), NormPt(0.42f, 0.77f), NormPt(0.41f, 0.66f), NormPt(0.44f, 0.59f)),
        clotT = 0.55f, strokeScale = 1.35f,
        territoryCenter = NormPt(0.50f, 0.43f), territoryRx = 0.24f, territoryRy = 0.22f
    ),
    Artery2DSpec(
        id = "mca_m1_l", label = "MCA M1", labelPos = NormPt(0.41f, 0.54f),
        points = listOf(NormPt(0.44f, 0.59f), NormPt(0.47f, 0.55f), NormPt(0.51f, 0.52f)),
        clotT = 0.52f, strokeScale = 1.25f,
        territoryCenter = NormPt(0.53f, 0.44f), territoryRx = 0.20f, territoryRy = 0.19f
    ),
    Artery2DSpec(
        id = "lsa_l", label = "Lentikülostriat", labelPos = NormPt(0.53f, 0.48f),
        points = listOf(NormPt(0.47f, 0.55f), NormPt(0.485f, 0.49f), NormPt(0.495f, 0.42f)),
        clotT = 0.55f, strokeScale = 0.8f,
        territoryCenter = NormPt(0.49f, 0.44f), territoryRx = 0.055f, territoryRy = 0.05f
    ),
    Artery2DSpec(
        id = "mca_sup_l", label = "MCA Süperior", labelPos = NormPt(0.38f, 0.31f),
        points = listOf(NormPt(0.51f, 0.52f), NormPt(0.45f, 0.45f), NormPt(0.41f, 0.36f), NormPt(0.46f, 0.26f), NormPt(0.54f, 0.22f)),
        clotT = 0.45f, strokeScale = 1.05f,
        territoryCenter = NormPt(0.44f, 0.35f), territoryRx = 0.13f, territoryRy = 0.12f
    ),
    Artery2DSpec(
        id = "mca_inf_l", label = "MCA İnferior", labelPos = NormPt(0.68f, 0.55f),
        points = listOf(NormPt(0.51f, 0.52f), NormPt(0.58f, 0.51f), NormPt(0.66f, 0.48f), NormPt(0.73f, 0.40f)),
        clotT = 0.48f, strokeScale = 1.05f,
        territoryCenter = NormPt(0.65f, 0.48f), territoryRx = 0.12f, territoryRy = 0.10f
    ),
    Artery2DSpec(
        id = "aca_l", label = "Sol ACA", labelPos = NormPt(0.28f, 0.24f),
        points = listOf(NormPt(0.44f, 0.59f), NormPt(0.35f, 0.50f), NormPt(0.28f, 0.36f), NormPt(0.35f, 0.21f), NormPt(0.50f, 0.17f)),
        clotT = 0.48f, strokeScale = 0.95f,
        territoryCenter = NormPt(0.38f, 0.23f), territoryRx = 0.13f, territoryRy = 0.08f
    ),
    Artery2DSpec(
        id = "pca_l", label = "Sol PCA", labelPos = NormPt(0.79f, 0.61f),
        points = listOf(NormPt(0.53f, 0.65f), NormPt(0.63f, 0.61f), NormPt(0.74f, 0.56f), NormPt(0.82f, 0.49f)),
        clotT = 0.50f, strokeScale = 0.95f,
        territoryCenter = NormPt(0.76f, 0.53f), territoryRx = 0.10f, territoryRy = 0.09f
    )
)

private val MEDIAL_VESSELS = listOf(
    Artery2DSpec(
        id = "ica_l", label = "Sol İKA", labelPos = NormPt(0.37f, 0.80f),
        points = listOf(NormPt(0.43f, 0.89f), NormPt(0.42f, 0.75f), NormPt(0.43f, 0.63f)),
        clotT = 0.55f, strokeScale = 1.25f
    ),
    Artery2DSpec(
        id = "aca_l", label = "Sol ACA (Perikallozal)", labelPos = NormPt(0.42f, 0.22f),
        points = listOf(NormPt(0.43f, 0.63f), NormPt(0.33f, 0.55f), NormPt(0.29f, 0.40f), NormPt(0.39f, 0.30f), NormPt(0.54f, 0.27f), NormPt(0.66f, 0.33f)),
        clotT = 0.48f, strokeScale = 1.15f,
        territoryCenter = NormPt(0.45f, 0.30f), territoryRx = 0.19f, territoryRy = 0.12f
    ),
    Artery2DSpec(
        id = "lsa_l", label = "Lentikülostriat", labelPos = NormPt(0.47f, 0.49f),
        points = listOf(NormPt(0.43f, 0.63f), NormPt(0.46f, 0.56f), NormPt(0.48f, 0.49f)),
        clotT = 0.55f, strokeScale = 0.85f,
        territoryCenter = NormPt(0.47f, 0.52f), territoryRx = 0.055f, territoryRy = 0.05f
    ),
    Artery2DSpec(
        id = "basilar", label = "Baziler", labelPos = NormPt(0.44f, 0.82f),
        points = listOf(NormPt(0.52f, 0.90f), NormPt(0.525f, 0.77f), NormPt(0.53f, 0.65f)),
        clotT = 0.52f, strokeScale = 1.15f,
        territoryCenter = NormPt(0.55f, 0.76f), territoryRx = 0.06f, territoryRy = 0.09f
    ),
    Artery2DSpec(
        id = "pca_l", label = "Sol PCA (Kalkarin)", labelPos = NormPt(0.74f, 0.62f),
        points = listOf(NormPt(0.53f, 0.65f), NormPt(0.63f, 0.60f), NormPt(0.73f, 0.56f), NormPt(0.82f, 0.50f)),
        clotT = 0.50f, strokeScale = 1.1f,
        territoryCenter = NormPt(0.74f, 0.54f), territoryRx = 0.11f, territoryRy = 0.10f
    )
)

private val WILLIS_VESSELS = listOf(
    Artery2DSpec(
        id = "aca_l", label = "Sol ACA", labelPos = NormPt(0.62f, 0.14f),
        points = listOf(NormPt(0.58f, 0.36f), NormPt(0.55f, 0.26f), NormPt(0.54f, 0.13f)),
        clotT = 0.52f, strokeScale = 1.0f,
        territoryCenter = NormPt(0.58f, 0.18f), territoryRx = 0.07f, territoryRy = 0.06f
    ),
    Artery2DSpec(
        id = "ica_l", label = "Sol İKA", labelPos = NormPt(0.65f, 0.41f),
        points = listOf(NormPt(0.60f, 0.43f), NormPt(0.58f, 0.36f)),
        clotT = 0.50f, strokeScale = 1.3f
    ),
    Artery2DSpec(
        id = "mca_m1_r", label = "Sağ MCA", labelPos = NormPt(0.22f, 0.31f),
        points = listOf(NormPt(0.42f, 0.36f), NormPt(0.31f, 0.35f), NormPt(0.20f, 0.37f), NormPt(0.14f, 0.41f)),
        clotT = 0.48f, strokeScale = 1.15f,
        territoryCenter = NormPt(0.22f, 0.40f), territoryRx = 0.10f, territoryRy = 0.10f
    ),
    Artery2DSpec(
        id = "mca_m1_l", label = "Sol MCA", labelPos = NormPt(0.78f, 0.31f),
        points = listOf(NormPt(0.58f, 0.36f), NormPt(0.69f, 0.35f), NormPt(0.80f, 0.37f), NormPt(0.86f, 0.41f)),
        clotT = 0.48f, strokeScale = 1.15f,
        territoryCenter = NormPt(0.78f, 0.40f), territoryRx = 0.10f, territoryRy = 0.10f
    ),
    Artery2DSpec(
        id = "basilar", label = "Baziler Arter", labelPos = NormPt(0.39f, 0.67f),
        points = listOf(NormPt(0.50f, 0.81f), NormPt(0.50f, 0.67f), NormPt(0.50f, 0.53f)),
        clotT = 0.50f, strokeScale = 1.35f,
        territoryCenter = NormPt(0.50f, 0.67f), territoryRx = 0.08f, territoryRy = 0.11f
    ),
    Artery2DSpec(
        id = "pica_l", label = "Sol PICA", labelPos = NormPt(0.71f, 0.87f),
        points = listOf(NormPt(0.55f, 0.87f), NormPt(0.63f, 0.85f), NormPt(0.72f, 0.81f)),
        clotT = 0.50f, strokeScale = 0.95f,
        territoryCenter = NormPt(0.66f, 0.83f), territoryRx = 0.09f, territoryRy = 0.07f
    ),
    Artery2DSpec(
        id = "aica_l", label = "Sol AICA", labelPos = NormPt(0.71f, 0.74f),
        points = listOf(NormPt(0.50f, 0.74f), NormPt(0.59f, 0.73f), NormPt(0.69f, 0.71f)),
        clotT = 0.50f, strokeScale = 0.90f,
        territoryCenter = NormPt(0.62f, 0.73f), territoryRx = 0.08f, territoryRy = 0.06f
    ),
    Artery2DSpec(
        id = "sca_l", label = "Sol SCA", labelPos = NormPt(0.72f, 0.62f),
        points = listOf(NormPt(0.50f, 0.58f), NormPt(0.60f, 0.59f), NormPt(0.70f, 0.62f)),
        clotT = 0.50f, strokeScale = 0.95f,
        territoryCenter = NormPt(0.65f, 0.61f), territoryRx = 0.09f, territoryRy = 0.065f
    ),
    Artery2DSpec(
        id = "pca_l", label = "Sol PCA", labelPos = NormPt(0.73f, 0.52f),
        points = listOf(NormPt(0.50f, 0.53f), NormPt(0.59f, 0.52f), NormPt(0.70f, 0.54f)),
        clotT = 0.50f, strokeScale = 1.05f,
        territoryCenter = NormPt(0.69f, 0.53f), territoryRx = 0.09f, territoryRy = 0.07f
    )
)

fun preferredVascular2DViewFor(arteryId: String): Vascular2DView = when (arteryId) {
    "basilar", "pica_l", "aica_l", "sca_l", "mca_m1_r" -> Vascular2DView.WILLIS
    "aca_l", "pca_l" -> Vascular2DView.MEDIAL
    else -> Vascular2DView.LATERAL
}

private fun sampleNormPath(pts: List<NormPt>, t: Float, w: Float, h: Float): Offset {
    if (pts.isEmpty()) return Offset.Zero
    if (pts.size == 1) return Offset(pts[0].x * w, pts[0].y * h)
    val clamped = t.coerceIn(0f, 0.9999f)
    val scaled = clamped * (pts.size - 1)
    val idx = scaled.toInt().coerceIn(0, pts.size - 2)
    val local = scaled - idx
    val a = pts[idx]
    val b = pts[idx + 1]
    return Offset(
        (a.x + (b.x - a.x) * local) * w,
        (a.y + (b.y - a.y) * local) * h
    )
}

/**
 * Pure 2D Jetpack Compose Interactive Cerebral Angiogram & Real-Time Blood Flow Canvas.
 * Crisp, fast, battery-friendly 60fps 2D visualization replacing cluttered 3D on mobile Android.
 */
@Composable
fun VascularFlow2DCanvas(
    view: Vascular2DView,
    selectedArteryId: String,
    occludedIds: Set<String>,
    downstreamIds: Set<String>,
    flowPlaying: Boolean,
    onSelectArtery: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    val vessels = when (view) {
        Vascular2DView.LATERAL -> LATERAL_VESSELS
        Vascular2DView.MEDIAL -> MEDIAL_VESSELS
        Vascular2DView.WILLIS -> WILLIS_VESSELS
    }

    val infiniteTransition = rememberInfiniteTransition(label = "blood_flow_2d")
    val animatedPhase by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2400, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "flow_phase"
    )
    val phase = if (flowPlaying) animatedPhase else 0.25f

    Box(
        modifier = modifier
            .fillMaxWidth()
            .aspectRatio(1.30f)
            .clip(RoundedCornerShape(16.dp))
            .background(Color(0xFF0A111F))
            .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(16.dp))
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .pointerInput(view, vessels) {
                    detectTapGestures { tap ->
                        val w = size.width.toFloat().coerceAtLeast(1f)
                        val h = size.height.toFloat().coerceAtLeast(1f)
                        var bestId: String? = null
                        var bestDist = Float.MAX_VALUE
                        vessels.forEach { v ->
                            for (step in 0..8) {
                                val p = sampleNormPath(v.points, step / 8f, w, h)
                                val d = hypot(tap.x - p.x, tap.y - p.y)
                                if (d < bestDist) {
                                    bestDist = d
                                    bestId = v.id
                                }
                            }
                        }
                        if (bestId != null && bestDist < min(w, h) * 0.14f) {
                            onSelectArtery(bestId!!)
                        }
                    }
                }
        ) {
            val w = size.width
            val h = size.height

            // Subtle anatomical grid
            for (i in 1..7) {
                drawLine(Color(0xFF131F33), Offset(w * i / 8f, 0f), Offset(w * i / 8f, h), strokeWidth = 1f)
            }
            for (j in 1..5) {
                drawLine(Color(0xFF131F33), Offset(0f, h * j / 6f), Offset(w, h * j / 6f), strokeWidth = 1f)
            }

            // 1. Clean 2D Anatomical Brain Base
            when (view) {
                Vascular2DView.LATERAL -> drawLateralBrainBase(w, h)
                Vascular2DView.MEDIAL -> drawMedialBrainBase(w, h)
                Vascular2DView.WILLIS -> drawWillisBase(w, h)
            }

            // 2. Affected Ischemic Brain Territory Highlights
            vessels.forEach { v ->
                val isDirect = v.id in occludedIds
                val isDownstream = v.id in downstreamIds
                val center = v.territoryCenter
                if ((isDirect || isDownstream) && center != null) {
                    val cx = center.x * w
                    val cy = center.y * h
                    val r = maxOf(v.territoryRx * w, v.territoryRy * h)
                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = listOf(Color(0x66EF4444), Color(0x22EF4444), Color.Transparent),
                            center = Offset(cx, cy),
                            radius = r * 1.25f
                        ),
                        radius = r * 1.25f,
                        center = Offset(cx, cy)
                    )
                    drawOval(
                        color = Color(0xCCF87171),
                        topLeft = Offset(cx - v.territoryRx * w, cy - v.territoryRy * h),
                        size = Size(v.territoryRx * w * 2f, v.territoryRy * h * 2f),
                        style = Stroke(width = 3f, pathEffect = PathEffect.dashPathEffect(floatArrayOf(12f, 8f)))
                    )
                }
            }

            // 3. Cerebral Arteries + Animated Blood Flow Pulses + Clots
            val hasAnyOcclusion = occludedIds.isNotEmpty()
            val labelPaint = Paint().apply {
                isAntiAlias = true
                textAlign = Paint.Align.CENTER
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                setShadowLayer(6f, 0f, 2f, android.graphics.Color.BLACK)
            }

            vessels.forEach { v ->
                val isDirect = v.id in occludedIds
                val isDownstream = v.id in downstreamIds
                val isSelected = v.id == selectedArteryId

                val vesselColor = when {
                    isDirect -> Color(0xFFF97316)
                    isDownstream -> Color(0xFF6B4C7A)
                    isSelected -> Color(0xFF38BDF8)
                    else -> Color(0xFFE11D48).copy(alpha = if (hasAnyOcclusion) 0.50f else 0.92f)
                }

                val path = Path().apply {
                    val first = v.points.first()
                    moveTo(first.x * w, first.y * h)
                    for (i in 1 until v.points.size) {
                        val p = v.points[i]
                        lineTo(p.x * w, p.y * h)
                    }
                }

                val baseStroke = (w * 0.011f).coerceIn(6f, 12f) * v.strokeScale
                if (isSelected || isDirect) {
                    drawPath(
                        path = path,
                        color = vesselColor.copy(alpha = 0.28f),
                        style = Stroke(width = baseStroke * 2.2f, cap = StrokeCap.Round, join = StrokeJoin.Round)
                    )
                }
                drawPath(
                    path = path,
                    color = vesselColor,
                    style = Stroke(
                        width = if (isSelected || isDirect) baseStroke * 1.25f else baseStroke,
                        cap = StrokeCap.Round,
                        join = StrokeJoin.Round
                    )
                )

                // Animated blood flow pulses
                if (!isDownstream) {
                    val pulseCount = if (v.points.size >= 4) 4 else 3
                    for (k in 0 until pulseCount) {
                        val rawT = (k.toFloat() / pulseCount + phase) % 1f
                        if (isDirect && rawT >= v.clotT - 0.04f) continue
                        val pt = sampleNormPath(v.points, rawT, w, h)
                        drawCircle(
                            color = if (isSelected) Color(0xFFE0F2FE) else Color(0xFFFECDD3),
                            radius = if (isSelected) baseStroke * 0.65f else baseStroke * 0.50f,
                            center = pt
                        )
                    }
                }

                // Glowing thrombus clot marker
                if (isDirect) {
                    val clotPt = sampleNormPath(v.points, v.clotT, w, h)
                    drawCircle(color = Color(0x4DF59E0B), radius = baseStroke * 2.3f, center = clotPt)
                    drawCircle(color = Color(0xFFFBBF24), radius = baseStroke * 1.25f, center = clotPt)
                    drawCircle(
                        color = Color(0xFFDC2626),
                        radius = baseStroke * 1.25f,
                        center = clotPt,
                        style = Stroke(width = 3.5f)
                    )
                }

                // Vessel label
                labelPaint.textSize = (w * (if (isSelected || isDirect) 0.028f else 0.024f)).coerceIn(19f, 30f)
                labelPaint.color = when {
                    isDirect -> android.graphics.Color.rgb(254, 240, 138)
                    isSelected -> android.graphics.Color.rgb(125, 211, 252)
                    else -> android.graphics.Color.rgb(203, 213, 225)
                }
                drawContext.canvas.nativeCanvas.drawText(
                    v.label,
                    v.labelPos.x * w,
                    v.labelPos.y * h,
                    labelPaint
                )
            }
        }
    }
}

private fun DrawScope.drawLateralBrainBase(w: Float, h: Float) {
    val cortex = Path().apply {
        moveTo(w * 0.18f, h * 0.56f)
        cubicTo(w * 0.16f, h * 0.30f, w * 0.31f, h * 0.13f, w * 0.53f, h * 0.14f)
        cubicTo(w * 0.74f, h * 0.15f, w * 0.87f, h * 0.31f, w * 0.85f, h * 0.52f)
        cubicTo(w * 0.84f, h * 0.67f, w * 0.72f, h * 0.72f, w * 0.62f, h * 0.69f)
        cubicTo(w * 0.52f, h * 0.71f, w * 0.25f, h * 0.71f, w * 0.18f, h * 0.56f)
        close()
    }
    drawPath(cortex, color = Color(0xFF131F33))
    drawPath(cortex, color = Color(0xFF334155), style = Stroke(width = 3.5f))

    // Sylvian fissure & central sulcus
    val sylvian = Path().apply {
        moveTo(w * 0.35f, h * 0.58f)
        quadraticTo(w * 0.49f, h * 0.53f, w * 0.64f, h * 0.47f)
    }
    drawPath(sylvian, color = Color(0xFF27364F), style = Stroke(width = 4f, cap = StrokeCap.Round))

    drawOval(
        color = Color(0xFF101A2C),
        topLeft = Offset(w * 0.56f, h * 0.67f),
        size = Size(w * 0.24f, h * 0.20f)
    )
    drawOval(
        color = Color(0xFF334155),
        topLeft = Offset(w * 0.56f, h * 0.67f),
        size = Size(w * 0.24f, h * 0.20f),
        style = Stroke(width = 2.5f)
    )
    drawRoundRect(
        color = Color(0xFF111D30),
        topLeft = Offset(w * 0.49f, h * 0.65f),
        size = Size(w * 0.08f, h * 0.26f),
        cornerRadius = CornerRadius(12f, 12f)
    )
}

private fun DrawScope.drawMedialBrainBase(w: Float, h: Float) {
    val medial = Path().apply {
        moveTo(w * 0.17f, h * 0.56f)
        cubicTo(w * 0.18f, h * 0.26f, w * 0.34f, h * 0.13f, w * 0.55f, h * 0.14f)
        cubicTo(w * 0.76f, h * 0.16f, w * 0.87f, h * 0.33f, w * 0.85f, h * 0.58f)
        cubicTo(w * 0.82f, h * 0.70f, w * 0.69f, h * 0.70f, w * 0.58f, h * 0.64f)
        cubicTo(w * 0.46f, h * 0.66f, w * 0.24f, h * 0.67f, w * 0.17f, h * 0.56f)
        close()
    }
    drawPath(medial, color = Color(0xFF131F33))
    drawPath(medial, color = Color(0xFF334155), style = Stroke(width = 3.5f))

    val callosum = Path().apply {
        moveTo(w * 0.34f, h * 0.51f)
        cubicTo(w * 0.39f, h * 0.37f, w * 0.58f, h * 0.36f, w * 0.65f, h * 0.51f)
        cubicTo(w * 0.56f, h * 0.46f, w * 0.42f, h * 0.46f, w * 0.34f, h * 0.51f)
        close()
    }
    drawPath(callosum, color = Color(0xFF1E2D47))
    drawPath(callosum, color = Color(0xFF475569), style = Stroke(width = 2.5f))

    drawRoundRect(
        color = Color(0xFF111D30),
        topLeft = Offset(w * 0.50f, h * 0.60f),
        size = Size(w * 0.08f, h * 0.31f),
        cornerRadius = CornerRadius(12f, 12f)
    )
}

private fun DrawScope.drawWillisBase(w: Float, h: Float) {
    drawOval(
        color = Color(0xFF111C2F),
        topLeft = Offset(w * 0.11f, h * 0.06f),
        size = Size(w * 0.78f, h * 0.84f)
    )
    drawOval(
        color = Color(0xFF283750),
        topLeft = Offset(w * 0.11f, h * 0.06f),
        size = Size(w * 0.78f, h * 0.84f),
        style = Stroke(width = 2.5f)
    )
    // Brainstem & Cerebellum base
    drawOval(
        color = Color(0xFF0F1829),
        topLeft = Offset(w * 0.25f, h * 0.58f),
        size = Size(w * 0.50f, h * 0.32f)
    )
    drawRoundRect(
        color = Color(0xFF18253D),
        topLeft = Offset(w * 0.43f, h * 0.50f),
        size = Size(w * 0.14f, h * 0.31f),
        cornerRadius = CornerRadius(26f, 26f)
    )
    // Subtle Circle of Willis connecting arcs (Right ACA + ACom + PComs + Vertebrals)
    val guideColor = Color(0xFF475569).copy(alpha = 0.75f)
    val guideStroke = (w * 0.007f).coerceIn(3f, 6f)
    drawLine(guideColor, Offset(w * 0.42f, h * 0.36f), Offset(w * 0.45f, h * 0.26f), strokeWidth = guideStroke)
    drawLine(guideColor, Offset(w * 0.45f, h * 0.26f), Offset(w * 0.46f, h * 0.13f), strokeWidth = guideStroke)
    drawLine(guideColor, Offset(w * 0.45f, h * 0.26f), Offset(w * 0.55f, h * 0.26f), strokeWidth = guideStroke)
    drawLine(guideColor, Offset(w * 0.42f, h * 0.36f), Offset(w * 0.46f, h * 0.53f), strokeWidth = guideStroke)
    drawLine(guideColor, Offset(w * 0.58f, h * 0.36f), Offset(w * 0.54f, h * 0.53f), strokeWidth = guideStroke)
    drawLine(guideColor, Offset(w * 0.50f, h * 0.53f), Offset(w * 0.32f, h * 0.55f), strokeWidth = guideStroke)
    drawLine(guideColor, Offset(w * 0.42f, h * 0.94f), Offset(w * 0.50f, h * 0.81f), strokeWidth = guideStroke)
    drawLine(guideColor, Offset(w * 0.58f, h * 0.94f), Offset(w * 0.50f, h * 0.81f), strokeWidth = guideStroke)
}
