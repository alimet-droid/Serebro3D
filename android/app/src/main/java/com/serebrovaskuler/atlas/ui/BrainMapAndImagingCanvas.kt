package com.serebrovaskuler.atlas.ui

import android.graphics.Paint
import android.graphics.Typeface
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
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.dp
import com.serebrovaskuler.atlas.data.ArterySpec
import com.serebrovaskuler.atlas.data.AxialSliceLevel
import com.serebrovaskuler.atlas.data.BrainMapView
import com.serebrovaskuler.atlas.data.BrainRegionSpec
import kotlin.math.hypot
import kotlin.math.min

enum class DiffusionDisplayMode(val label: String) {
    COMBINED("Difüzyon + Alan"),
    DWI_ONLY("Sadece Difüzyon"),
    TERRITORY_ONLY("Etkilenen Alan")
}

/**
 * Interactive 2D Neurological Brain Map Canvas (Lateral, Medial, Brainstem)
 */
@Composable
fun InteractiveBrainMapCanvas(
    view: BrainMapView,
    regions: List<BrainRegionSpec>,
    selectedRegionId: String?,
    matchedRegionIds: Set<String>,
    topMatchedRegionId: String?,
    occludedArteryIds: Set<String>,
    onSelectRegion: (BrainRegionSpec) -> Unit,
    modifier: Modifier = Modifier
) {
    val visibleRegions = regions.filter { it.mapView == view }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .aspectRatio(1.38f)
            .clip(RoundedCornerShape(16.dp))
            .background(Color(0xFF0B1220))
            .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(16.dp))
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .pointerInput(view, visibleRegions) {
                    detectTapGestures { tapOffset ->
                        val w = size.width.toFloat().coerceAtLeast(1f)
                        val h = size.height.toFloat().coerceAtLeast(1f)
                        val hit = visibleRegions.minByOrNull { reg ->
                            val cx = reg.normX * w
                            val cy = reg.normY * h
                            hypot(tapOffset.x - cx, tapOffset.y - cy)
                        }
                        if (hit != null) {
                            val cx = hit.normX * w
                            val cy = hit.normY * h
                            val maxDist = (hit.radiusNorm * min(w, h)) * 1.65f + 24f
                            if (hypot(tapOffset.x - cx, tapOffset.y - cy) <= maxDist) {
                                onSelectRegion(hit)
                            }
                        }
                    }
                }
        ) {
            val w = size.width
            val h = size.height

            when (view) {
                BrainMapView.LATERAL -> drawLateralSilhouette(w, h)
                BrainMapView.MEDIAL -> drawMedialSilhouette(w, h)
                BrainMapView.BRAINSTEM -> drawBrainstemSilhouette(w, h)
            }

            val labelPaint = Paint().apply {
                isAntiAlias = true
                textAlign = Paint.Align.CENTER
                textSize = (w * 0.029f).coerceIn(22f, 34f)
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            val subPaint = Paint().apply {
                isAntiAlias = true
                textAlign = Paint.Align.CENTER
                textSize = (w * 0.022f).coerceIn(17f, 26f)
                color = android.graphics.Color.argb(210, 203, 213, 225)
            }

            visibleRegions.forEach { reg ->
                val cx = reg.normX * w
                val cy = reg.normY * h
                val r = reg.radiusNorm * min(w, h)

                val isSelected = reg.id == selectedRegionId
                val isTopMatch = reg.id == topMatchedRegionId
                val isMatched = reg.id in matchedRegionIds
                val isOccluded = reg.primaryArteryId in occludedArteryIds

                val accent = when {
                    isOccluded -> Color(0xFFEF4444)
                    isTopMatch -> Color(0xFFF59E0B)
                    isMatched -> Color(0xFFFB923C)
                    isSelected -> Color(0xFF38BDF8)
                    else -> Color(0xFF64748B)
                }

                if (isSelected || isTopMatch || isOccluded || isMatched) {
                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = listOf(accent.copy(alpha = 0.42f), Color.Transparent),
                            center = Offset(cx, cy),
                            radius = r * 1.95f
                        ),
                        radius = r * 1.95f,
                        center = Offset(cx, cy)
                    )
                }

                drawCircle(
                    color = accent.copy(alpha = if (isSelected || isTopMatch || isOccluded) 0.34f else 0.18f),
                    radius = r,
                    center = Offset(cx, cy)
                )
                drawCircle(
                    color = accent,
                    radius = r,
                    center = Offset(cx, cy),
                    style = Stroke(width = if (isSelected || isTopMatch) 4.5f else 2.5f)
                )
                drawCircle(
                    color = Color.White.copy(alpha = 0.9f),
                    radius = r * 0.18f,
                    center = Offset(cx, cy)
                )

                labelPaint.color = when {
                    isOccluded -> android.graphics.Color.rgb(254, 202, 202)
                    isTopMatch -> android.graphics.Color.rgb(254, 240, 138)
                    isSelected -> android.graphics.Color.rgb(186, 230, 253)
                    else -> android.graphics.Color.rgb(226, 232, 240)
                }
                val textY = if (cy > h * 0.72f) cy - r - 12f else cy + r + labelPaint.textSize + 4f
                drawContext.canvas.nativeCanvas.drawText(reg.shortName, cx, textY, labelPaint)
                drawContext.canvas.nativeCanvas.drawText(reg.brodmann, cx, textY + subPaint.textSize + 2f, subPaint)
            }

            val orientPaint = Paint().apply {
                isAntiAlias = true
                textSize = (w * 0.024f).coerceIn(18f, 28f)
                color = android.graphics.Color.argb(145, 148, 163, 184)
                typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
            }
            when (view) {
                BrainMapView.LATERAL, BrainMapView.MEDIAL -> {
                    drawContext.canvas.nativeCanvas.drawText("ANTERİOR (ÖN)", 18f, 34f, orientPaint)
                    orientPaint.textAlign = Paint.Align.RIGHT
                    drawContext.canvas.nativeCanvas.drawText("POSTERİOR (ARKA)", w - 18f, 34f, orientPaint)
                }
                BrainMapView.BRAINSTEM -> {
                    drawContext.canvas.nativeCanvas.drawText("ROSTRAL (ÜST)", 18f, 34f, orientPaint)
                    orientPaint.textAlign = Paint.Align.RIGHT
                    drawContext.canvas.nativeCanvas.drawText("SEREBELLUM", w - 18f, 34f, orientPaint)
                }
            }
        }
    }
}

private fun DrawScope.drawLateralSilhouette(w: Float, h: Float) {
    val cortexPath = Path().apply {
        moveTo(w * 0.16f, h * 0.56f)
        cubicTo(w * 0.14f, h * 0.28f, w * 0.34f, h * 0.13f, w * 0.56f, h * 0.15f)
        cubicTo(w * 0.78f, h * 0.17f, w * 0.89f, h * 0.34f, w * 0.86f, h * 0.56f)
        cubicTo(w * 0.83f, h * 0.70f, w * 0.68f, h * 0.76f, w * 0.56f, h * 0.72f)
        cubicTo(w * 0.44f, h * 0.74f, w * 0.24f, h * 0.72f, w * 0.16f, h * 0.56f)
        close()
    }
    drawPath(cortexPath, color = Color(0xFF17253B))
    drawPath(cortexPath, color = Color(0xFF334155), style = Stroke(width = 3.5f))

    val sylvian = Path().apply {
        moveTo(w * 0.34f, h * 0.59f)
        cubicTo(w * 0.46f, h * 0.54f, w * 0.58f, h * 0.50f, w * 0.68f, h * 0.46f)
    }
    drawPath(sylvian, color = Color(0xFF475569), style = Stroke(width = 3f, cap = StrokeCap.Round))

    val centralSulcus = Path().apply {
        moveTo(w * 0.52f, h * 0.16f)
        cubicTo(w * 0.49f, h * 0.30f, w * 0.46f, h * 0.42f, w * 0.43f, h * 0.53f)
    }
    drawPath(
        centralSulcus,
        color = Color(0xFF475569),
        style = Stroke(width = 2.5f, pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 8f)))
    )

    drawOval(
        color = Color(0xFF121E31),
        topLeft = Offset(w * 0.58f, h * 0.68f),
        size = Size(w * 0.24f, h * 0.21f)
    )
    drawOval(
        color = Color(0xFF334155),
        topLeft = Offset(w * 0.58f, h * 0.68f),
        size = Size(w * 0.24f, h * 0.21f),
        style = Stroke(width = 2.5f)
    )
}

private fun DrawScope.drawMedialSilhouette(w: Float, h: Float) {
    val medialPath = Path().apply {
        moveTo(w * 0.15f, h * 0.54f)
        cubicTo(w * 0.16f, h * 0.22f, w * 0.36f, h * 0.13f, w * 0.58f, h * 0.15f)
        cubicTo(w * 0.80f, h * 0.18f, w * 0.88f, h * 0.38f, w * 0.84f, h * 0.62f)
        cubicTo(w * 0.78f, h * 0.74f, w * 0.60f, h * 0.72f, w * 0.48f, h * 0.66f)
        cubicTo(w * 0.34f, h * 0.68f, w * 0.18f, h * 0.66f, w * 0.15f, h * 0.54f)
        close()
    }
    drawPath(medialPath, color = Color(0xFF17253B))
    drawPath(medialPath, color = Color(0xFF334155), style = Stroke(width = 3.5f))

    val callosum = Path().apply {
        moveTo(w * 0.31f, h * 0.50f)
        cubicTo(w * 0.36f, h * 0.38f, w * 0.56f, h * 0.37f, w * 0.65f, h * 0.50f)
        cubicTo(w * 0.56f, h * 0.46f, w * 0.40f, h * 0.46f, w * 0.31f, h * 0.50f)
        close()
    }
    drawPath(callosum, color = Color(0xFF233551))
    drawPath(callosum, color = Color(0xFF475569), style = Stroke(width = 2.2f))

    drawLine(
        color = Color(0xFF475569),
        start = Offset(w * 0.64f, h * 0.56f),
        end = Offset(w * 0.83f, h * 0.58f),
        strokeWidth = 2.5f
    )
}

private fun DrawScope.drawBrainstemSilhouette(w: Float, h: Float) {
    val stem = Path().apply {
        moveTo(w * 0.36f, h * 0.15f)
        lineTo(w * 0.56f, h * 0.15f)
        cubicTo(w * 0.62f, h * 0.36f, w * 0.62f, h * 0.56f, w * 0.54f, h * 0.64f)
        lineTo(w * 0.52f, h * 0.88f)
        lineTo(w * 0.40f, h * 0.88f)
        lineTo(w * 0.38f, h * 0.64f)
        cubicTo(w * 0.30f, h * 0.56f, w * 0.30f, h * 0.36f, w * 0.36f, h * 0.15f)
        close()
    }
    drawPath(stem, color = Color(0xFF17253B))
    drawPath(stem, color = Color(0xFF334155), style = Stroke(width = 3.5f))

    drawOval(
        color = Color(0xFF142136),
        topLeft = Offset(w * 0.57f, h * 0.38f),
        size = Size(w * 0.30f, h * 0.38f)
    )
    drawOval(
        color = Color(0xFF334155),
        topLeft = Offset(w * 0.57f, h * 0.38f),
        size = Size(w * 0.30f, h * 0.38f),
        style = Stroke(width = 3f)
    )

    drawLine(
        color = Color(0xFFEF4444).copy(alpha = 0.65f),
        start = Offset(w * 0.46f, h * 0.22f),
        end = Offset(w * 0.46f, h * 0.68f),
        strokeWidth = 4f,
        cap = StrokeCap.Round
    )
}

/**
 * High-Detail Large Axial Diffusion MRI (DWI b1000) & Affected Vascular Territory Canvas.
 * Shows detailed cortical gyri/sulci ribbon, white/gray matter differentiation, internal capsule,
 * basal ganglia, thalamus, insula, midbrain/pons/cerebellar folia, plus DWI restriction & affected area.
 */
@Composable
fun DetailedDiffusionSliceCanvas(
    sliceLevel: AxialSliceLevel,
    displayMode: DiffusionDisplayMode,
    highlightedArteries: List<ArterySpec>,
    occludedIds: Set<String>,
    showAnatomicalLabels: Boolean = true,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .aspectRatio(1f)
            .clip(RoundedCornerShape(18.dp))
            .background(Color(0xFF04070D))
            .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(18.dp))
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height
            val cx = w * 0.5f
            val cy = h * 0.51f
            val rx = w * 0.39f
            val ry = h * 0.43f

            val skullBorder = Color(0xFF263142)
            val csfDark = Color(0xFF070B12)
            val cortexGray = Color(0xFF4C5768)
            val whiteMatter = Color(0xFF343D4B)
            val deepNuclei = Color(0xFF566376)
            val capsuleBand = Color(0xFF2A3240)
            val sulcusInk = Color(0xFF111826)

            // Cranial vault outer contour
            drawOval(
                color = Color(0xFF0F1521),
                topLeft = Offset(cx - rx * 1.09f, cy - ry * 1.07f),
                size = Size(rx * 2.18f, ry * 2.14f)
            )
            drawOval(
                color = skullBorder,
                topLeft = Offset(cx - rx * 1.09f, cy - ry * 1.07f),
                size = Size(rx * 2.18f, ry * 2.14f),
                style = Stroke(width = w * 0.016f)
            )

            // Subarachnoid CSF ring
            drawOval(
                color = csfDark,
                topLeft = Offset(cx - rx * 1.02f, cy - ry * 1.00f),
                size = Size(rx * 2.04f, ry * 2.00f)
            )

            when (sliceLevel) {
                AxialSliceLevel.HIGH_CONVEXITY -> {
                    // Cortical ribbon hemispheres
                    drawOval(
                        color = cortexGray,
                        topLeft = Offset(cx - rx * 0.90f, cy - ry * 0.91f),
                        size = Size(rx * 1.80f, ry * 1.82f)
                    )
                    // Centrum semiovale white matter
                    drawOval(
                        color = whiteMatter,
                        topLeft = Offset(cx - rx * 0.72f, cy - ry * 0.72f),
                        size = Size(rx * 0.62f, ry * 1.44f)
                    )
                    drawOval(
                        color = whiteMatter,
                        topLeft = Offset(cx + rx * 0.10f, cy - ry * 0.72f),
                        size = Size(rx * 0.62f, ry * 1.44f)
                    )
                    // Falx cerebri
                    drawLine(
                        color = csfDark,
                        start = Offset(cx, cy - ry * 0.92f),
                        end = Offset(cx, cy + ry * 0.92f),
                        strokeWidth = w * 0.016f
                    )
                    // Deep cortical sulci + Central Sulcus (hand knob omega)
                    val sulciPositions = listOf(-0.62f, -0.30f, 0.04f, 0.36f, 0.64f)
                    sulciPositions.forEachIndexed { idx, frac ->
                        val yPos = cy + ry * frac
                        val depth = if (idx == 2) 0.44f else 0.30f
                        val strokeW = if (idx == 2) w * 0.012f else w * 0.008f
                        drawLine(
                            color = sulcusInk,
                            start = Offset(cx - rx * 0.87f, yPos),
                            end = Offset(cx - rx * (0.87f - depth), yPos + ry * 0.08f),
                            strokeWidth = strokeW,
                            cap = StrokeCap.Round
                        )
                        drawLine(
                            color = sulcusInk,
                            start = Offset(cx + rx * 0.87f, yPos),
                            end = Offset(cx + rx * (0.87f - depth), yPos + ry * 0.08f),
                            strokeWidth = strokeW,
                            cap = StrokeCap.Round
                        )
                    }
                    // Paracentral lobule medial indentations
                    drawLine(
                        color = sulcusInk,
                        start = Offset(cx - rx * 0.04f, cy + ry * 0.05f),
                        end = Offset(cx - rx * 0.22f, cy + ry * 0.10f),
                        strokeWidth = w * 0.008f,
                        cap = StrokeCap.Round
                    )
                    drawLine(
                        color = sulcusInk,
                        start = Offset(cx + rx * 0.04f, cy + ry * 0.05f),
                        end = Offset(cx + rx * 0.22f, cy + ry * 0.10f),
                        strokeWidth = w * 0.008f,
                        cap = StrokeCap.Round
                    )
                }

                AxialSliceLevel.BASAL_GANGLIA -> {
                    // Full cortical ribbon
                    drawOval(
                        color = cortexGray,
                        topLeft = Offset(cx - rx * 0.96f, cy - ry * 0.94f),
                        size = Size(rx * 1.92f, ry * 1.88f)
                    )
                    // Subcortical white matter lobes
                    drawOval(
                        color = whiteMatter,
                        topLeft = Offset(cx - rx * 0.80f, cy - ry * 0.78f),
                        size = Size(rx * 1.60f, ry * 1.56f)
                    )
                    // Cortical sulci indentations around perimeter
                    val lateralSulci = listOf(-0.60f, -0.34f, 0.28f, 0.58f)
                    lateralSulci.forEach { frac ->
                        val yPos = cy + ry * frac
                        drawLine(
                            color = sulcusInk,
                            start = Offset(cx - rx * 0.94f, yPos),
                            end = Offset(cx - rx * 0.74f, yPos + ry * 0.04f),
                            strokeWidth = w * 0.009f,
                            cap = StrokeCap.Round
                        )
                        drawLine(
                            color = sulcusInk,
                            start = Offset(cx + rx * 0.94f, yPos),
                            end = Offset(cx + rx * 0.74f, yPos + ry * 0.04f),
                            strokeWidth = w * 0.009f,
                            cap = StrokeCap.Round
                        )
                    }
                    // Anterior & Posterior Interhemispheric fissure
                    drawLine(
                        color = csfDark,
                        start = Offset(cx, cy - ry * 0.95f),
                        end = Offset(cx, cy - ry * 0.34f),
                        strokeWidth = w * 0.014f
                    )
                    drawLine(
                        color = csfDark,
                        start = Offset(cx, cy + ry * 0.34f),
                        end = Offset(cx, cy + ry * 0.95f),
                        strokeWidth = w * 0.014f
                    )
                    // Sylvian fissures & Insular ribbon
                    val leftSylvian = Path().apply {
                        moveTo(cx - rx * 0.95f, cy - ry * 0.14f)
                        quadraticTo(cx - rx * 0.68f, cy - ry * 0.10f, cx - rx * 0.62f, cy + ry * 0.08f)
                    }
                    val rightSylvian = Path().apply {
                        moveTo(cx + rx * 0.95f, cy - ry * 0.14f)
                        quadraticTo(cx + rx * 0.68f, cy - ry * 0.10f, cx + rx * 0.62f, cy + ry * 0.08f)
                    }
                    drawPath(leftSylvian, color = csfDark, style = Stroke(width = w * 0.014f, cap = StrokeCap.Round))
                    drawPath(rightSylvian, color = csfDark, style = Stroke(width = w * 0.014f, cap = StrokeCap.Round))

                    // Corpus callosum genu & splenium
                    drawRoundRect(
                        color = Color(0xFF445063),
                        topLeft = Offset(cx - rx * 0.24f, cy - ry * 0.36f),
                        size = Size(rx * 0.48f, ry * 0.09f),
                        cornerRadius = CornerRadius(18f, 18f)
                    )
                    drawRoundRect(
                        color = Color(0xFF445063),
                        topLeft = Offset(cx - rx * 0.26f, cy + ry * 0.26f),
                        size = Size(rx * 0.52f, ry * 0.10f),
                        cornerRadius = CornerRadius(18f, 18f)
                    )

                    // Frontal horns of lateral ventricles
                    drawRoundRect(
                        color = csfDark,
                        topLeft = Offset(cx - rx * 0.19f, cy - ry * 0.30f),
                        size = Size(rx * 0.16f, ry * 0.24f),
                        cornerRadius = CornerRadius(16f, 16f)
                    )
                    drawRoundRect(
                        color = csfDark,
                        topLeft = Offset(cx + rx * 0.03f, cy - ry * 0.30f),
                        size = Size(rx * 0.16f, ry * 0.24f),
                        cornerRadius = CornerRadius(16f, 16f)
                    )
                    // Occipital horns / trigones
                    drawOval(
                        color = csfDark,
                        topLeft = Offset(cx - rx * 0.34f, cy + ry * 0.28f),
                        size = Size(rx * 0.14f, ry * 0.24f)
                    )
                    drawOval(
                        color = csfDark,
                        topLeft = Offset(cx + rx * 0.20f, cy + ry * 0.28f),
                        size = Size(rx * 0.14f, ry * 0.24f)
                    )
                    // Third ventricle
                    drawRoundRect(
                        color = csfDark,
                        topLeft = Offset(cx - rx * 0.025f, cy - ry * 0.03f),
                        size = Size(rx * 0.05f, ry * 0.22f),
                        cornerRadius = CornerRadius(6f, 6f)
                    )

                    // Caudate Heads
                    drawOval(
                        color = deepNuclei,
                        topLeft = Offset(cx - rx * 0.26f, cy - ry * 0.26f),
                        size = Size(rx * 0.12f, ry * 0.18f)
                    )
                    drawOval(
                        color = deepNuclei,
                        topLeft = Offset(cx + rx * 0.14f, cy - ry * 0.26f),
                        size = Size(rx * 0.12f, ry * 0.18f)
                    )

                    // Lentiform Nuclei (Putamen + Globus Pallidus wedge)
                    val rightLentiform = Path().apply {
                        moveTo(cx - rx * 0.30f, cy - ry * 0.14f)
                        lineTo(cx - rx * 0.54f, cy + ry * 0.01f)
                        lineTo(cx - rx * 0.31f, cy + ry * 0.16f)
                        close()
                    }
                    val leftLentiform = Path().apply {
                        moveTo(cx + rx * 0.30f, cy - ry * 0.14f)
                        lineTo(cx + rx * 0.54f, cy + ry * 0.01f)
                        lineTo(cx + rx * 0.31f, cy + ry * 0.16f)
                        close()
                    }
                    drawPath(rightLentiform, color = deepNuclei)
                    drawPath(leftLentiform, color = deepNuclei)

                    // Paired Thalami
                    drawOval(
                        color = deepNuclei,
                        topLeft = Offset(cx - rx * 0.24f, cy - ry * 0.02f),
                        size = Size(rx * 0.20f, ry * 0.26f)
                    )
                    drawOval(
                        color = deepNuclei,
                        topLeft = Offset(cx + rx * 0.04f, cy - ry * 0.02f),
                        size = Size(rx * 0.20f, ry * 0.26f)
                    )

                    // Internal Capsule V-shaped white matter tracts (Anterior limb, Genu, Posterior limb)
                    val rightIC = Path().apply {
                        moveTo(cx - rx * 0.34f, cy - ry * 0.24f)
                        lineTo(cx - rx * 0.24f, cy - ry * 0.04f)
                        lineTo(cx - rx * 0.34f, cy + ry * 0.18f)
                    }
                    val leftIC = Path().apply {
                        moveTo(cx + rx * 0.34f, cy - ry * 0.24f)
                        lineTo(cx + rx * 0.24f, cy - ry * 0.04f)
                        lineTo(cx + rx * 0.34f, cy + ry * 0.18f)
                    }
                    drawPath(rightIC, color = capsuleBand, style = Stroke(width = w * 0.014f, cap = StrokeCap.Round))
                    drawPath(leftIC, color = capsuleBand, style = Stroke(width = w * 0.014f, cap = StrokeCap.Round))
                }

                AxialSliceLevel.MIDBRAIN -> {
                    // Frontal & Temporal lobes
                    drawOval(
                        color = cortexGray,
                        topLeft = Offset(cx - rx * 0.90f, cy - ry * 0.86f),
                        size = Size(rx * 1.80f, ry * 1.48f)
                    )
                    drawOval(
                        color = whiteMatter,
                        topLeft = Offset(cx - rx * 0.74f, cy - ry * 0.70f),
                        size = Size(rx * 1.48f, ry * 1.18f)
                    )
                    // Ambient & Suprasellar CSF cistern
                    drawOval(
                        color = csfDark,
                        topLeft = Offset(cx - rx * 0.38f, cy - ry * 0.24f),
                        size = Size(rx * 0.76f, ry * 0.50f)
                    )
                    // Superior Cerebellum posteriorly with folia lines
                    drawOval(
                        color = cortexGray,
                        topLeft = Offset(cx - rx * 0.64f, cy + ry * 0.18f),
                        size = Size(rx * 1.28f, ry * 0.68f)
                    )
                    for (f in 0..3) {
                        val fy = cy + ry * (0.34f + f * 0.12f)
                        drawLine(
                            color = sulcusInk,
                            start = Offset(cx - rx * 0.52f, fy),
                            end = Offset(cx + rx * 0.52f, fy),
                            strokeWidth = w * 0.006f
                        )
                    }
                    // Classic Midbrain ("Mickey Mouse" Cerebral Peduncles)
                    val midbrain = Path().apply {
                        moveTo(cx, cy - ry * 0.10f)
                        cubicTo(cx - rx * 0.14f, cy - ry * 0.22f, cx - rx * 0.30f, cy - ry * 0.16f, cx - rx * 0.26f, cy + ry * 0.02f)
                        cubicTo(cx - rx * 0.22f, cy + ry * 0.16f, cx - rx * 0.10f, cy + ry * 0.20f, cx, cy + ry * 0.18f)
                        cubicTo(cx + rx * 0.10f, cy + ry * 0.20f, cx + rx * 0.22f, cy + ry * 0.16f, cx + rx * 0.26f, cy + ry * 0.02f)
                        cubicTo(cx + rx * 0.30f, cy - ry * 0.16f, cx + rx * 0.14f, cy - ry * 0.22f, cx, cy - ry * 0.10f)
                        close()
                    }
                    drawPath(midbrain, color = deepNuclei)
                    // Red nuclei & cerebral aqueduct
                    drawCircle(color = Color(0xFF3A4454), radius = rx * 0.055f, center = Offset(cx - rx * 0.08f, cy + ry * 0.02f))
                    drawCircle(color = Color(0xFF3A4454), radius = rx * 0.055f, center = Offset(cx + rx * 0.08f, cy + ry * 0.02f))
                    drawCircle(color = csfDark, radius = rx * 0.028f, center = Offset(cx, cy + ry * 0.11f))
                }

                AxialSliceLevel.PONS_MEDULLA -> {
                    // Temporal poles anteriorly
                    drawOval(
                        color = cortexGray.copy(alpha = 0.78f),
                        topLeft = Offset(cx - rx * 0.84f, cy - ry * 0.64f),
                        size = Size(rx * 0.44f, ry * 0.48f)
                    )
                    drawOval(
                        color = cortexGray.copy(alpha = 0.78f),
                        topLeft = Offset(cx + rx * 0.40f, cy - ry * 0.64f),
                        size = Size(rx * 0.44f, ry * 0.48f)
                    )
                    // Prepontine CSF cistern
                    drawOval(
                        color = csfDark,
                        topLeft = Offset(cx - rx * 0.58f, cy - ry * 0.50f),
                        size = Size(rx * 1.16f, ry * 0.54f)
                    )
                    // Cerebellar hemispheres + folia
                    drawOval(
                        color = cortexGray,
                        topLeft = Offset(cx - rx * 0.84f, cy + ry * 0.04f),
                        size = Size(rx * 1.68f, ry * 0.84f)
                    )
                    for (f in 0..4) {
                        val fy = cy + ry * (0.22f + f * 0.13f)
                        drawLine(
                            color = sulcusInk,
                            start = Offset(cx - rx * 0.72f, fy),
                            end = Offset(cx - rx * 0.08f, fy + ry * 0.03f),
                            strokeWidth = w * 0.006f
                        )
                        drawLine(
                            color = sulcusInk,
                            start = Offset(cx + rx * 0.72f, fy),
                            end = Offset(cx + rx * 0.08f, fy + ry * 0.03f),
                            strokeWidth = w * 0.006f
                        )
                    }
                    // Pons & Middle Cerebellar Peduncles
                    drawOval(
                        color = deepNuclei,
                        topLeft = Offset(cx - rx * 0.34f, cy - ry * 0.32f),
                        size = Size(rx * 0.68f, ry * 0.46f)
                    )
                    // Medulla overlay core
                    drawOval(
                        color = whiteMatter.copy(alpha = 0.75f),
                        topLeft = Offset(cx - rx * 0.18f, cy + ry * 0.06f),
                        size = Size(rx * 0.36f, ry * 0.22f)
                    )
                    // 4th Ventricle
                    val fourthVentricle = Path().apply {
                        moveTo(cx, cy + ry * 0.03f)
                        lineTo(cx + rx * 0.11f, cy + ry * 0.12f)
                        lineTo(cx, cy + ry * 0.18f)
                        lineTo(cx - rx * 0.11f, cy + ry * 0.12f)
                        close()
                    }
                    drawPath(fourthVentricle, color = csfDark)
                    // Basilar artery flow void
                    drawCircle(
                        color = Color(0xFF020617),
                        radius = rx * 0.036f,
                        center = Offset(cx, cy - ry * 0.35f)
                    )
                }
            }

            // Highlighted Affected Vascular Territory & Diffusion Restriction (DWI)
            val sliceArteries = highlightedArteries.filter { it.sliceLevel == sliceLevel }
            val showDwi = displayMode == DiffusionDisplayMode.COMBINED || displayMode == DiffusionDisplayMode.DWI_ONLY
            val showTerritory = displayMode == DiffusionDisplayMode.COMBINED || displayMode == DiffusionDisplayMode.TERRITORY_ONLY

            sliceArteries.forEach { art ->
                val lx = art.sliceNormX * w
                val ly = art.sliceNormY * h
                val lr = art.sliceRadiusNorm * w * 1.15f
                val isOccluded = art.id in occludedIds

                if (showTerritory) {
                    val areaColor = if (isOccluded) Color(0xFFEF4444) else Color(0xFF38BDF8)
                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = listOf(areaColor.copy(alpha = if (isOccluded) 0.45f else 0.30f), Color.Transparent),
                            center = Offset(lx, ly),
                            radius = lr * 1.38f
                        ),
                        radius = lr * 1.38f,
                        center = Offset(lx, ly)
                    )
                    drawCircle(
                        color = areaColor.copy(alpha = 0.92f),
                        radius = lr * 1.08f,
                        center = Offset(lx, ly),
                        style = Stroke(
                            width = if (isOccluded) 4f else 3f,
                            pathEffect = if (isOccluded) null else PathEffect.dashPathEffect(floatArrayOf(12f, 8f))
                        )
                    )
                }

                if (showDwi) {
                    // Authentic vivid white b1000 diffusion restriction signal
                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = listOf(
                                Color(0xFFFFFFFF).copy(alpha = if (isOccluded) 0.96f else 0.72f),
                                Color(0xFFE2E8F0).copy(alpha = if (isOccluded) 0.75f else 0.35f),
                                Color.Transparent
                            ),
                            center = Offset(lx, ly),
                            radius = lr * 1.05f
                        ),
                        radius = lr * 1.05f,
                        center = Offset(lx, ly)
                    )
                }

                // Active lesion callout label directly on the large slice
                if (showAnatomicalLabels) {
                    val calloutPaint = Paint().apply {
                        isAntiAlias = true
                        textAlign = Paint.Align.CENTER
                        textSize = (w * 0.032f).coerceIn(22f, 34f)
                        color = if (isOccluded) android.graphics.Color.rgb(254, 240, 138) else android.graphics.Color.rgb(186, 230, 253)
                        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
                        setShadowLayer(6f, 0f, 2f, android.graphics.Color.BLACK)
                    }
                    val labelY = if (ly > h * 0.75f) ly - lr - 14f else ly + lr + calloutPaint.textSize + 8f
                    drawContext.canvas.nativeCanvas.drawText(art.code, lx, labelY, calloutPaint)
                }
            }

            // Subtle anatomical landmark labels on large view
            if (showAnatomicalLabels && w >= 420f) {
                val landmarkPaint = Paint().apply {
                    isAntiAlias = true
                    textAlign = Paint.Align.CENTER
                    textSize = (w * 0.023f).coerceIn(17f, 24f)
                    color = android.graphics.Color.argb(175, 203, 213, 225)
                    setShadowLayer(4f, 0f, 1f, android.graphics.Color.BLACK)
                }
                val c = drawContext.canvas.nativeCanvas
                when (sliceLevel) {
                    AxialSliceLevel.BASAL_GANGLIA -> {
                        c.drawText("Talamus", cx, cy + ry * 0.14f, landmarkPaint)
                        c.drawText("Lentiform", cx - rx * 0.42f, cy + ry * 0.04f, landmarkPaint)
                        c.drawText("İnternal Kapsül", cx - rx * 0.34f, cy + ry * 0.25f, landmarkPaint)
                        c.drawText("Kalkarin", cx, cy + ry * 0.78f, landmarkPaint)
                    }
                    AxialSliceLevel.HIGH_CONVEXITY -> {
                        c.drawText("Parasantral Lobül", cx, cy + ry * 0.14f, landmarkPaint)
                        c.drawText("Santral Sulkus", cx - rx * 0.58f, cy + ry * 0.02f, landmarkPaint)
                    }
                    AxialSliceLevel.MIDBRAIN -> {
                        c.drawText("Mezensefalon", cx, cy - ry * 0.24f, landmarkPaint)
                        c.drawText("Süperior Serebellum", cx, cy + ry * 0.62f, landmarkPaint)
                    }
                    AxialSliceLevel.PONS_MEDULLA -> {
                        c.drawText("Ventral Pons", cx, cy - ry * 0.14f, landmarkPaint)
                        c.drawText("Serebellum", cx - rx * 0.44f, cy + ry * 0.54f, landmarkPaint)
                    }
                }
            }

            // Radiological Orientation Markers (R / L / A / P) & DWI b1000 Corner Stamp
            val markerPaint = Paint().apply {
                isAntiAlias = true
                textSize = (w * 0.040f).coerceIn(18f, 30f)
                color = android.graphics.Color.argb(210, 148, 163, 184)
                typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
            }
            val canvas = drawContext.canvas.nativeCanvas
            markerPaint.textAlign = Paint.Align.CENTER
            canvas.drawText("A", cx, markerPaint.textSize + 8f, markerPaint)
            canvas.drawText("P", cx, h - 10f, markerPaint)
            markerPaint.textAlign = Paint.Align.LEFT
            canvas.drawText("R", 14f, cy + markerPaint.textSize * 0.35f, markerPaint)
            markerPaint.textAlign = Paint.Align.RIGHT
            canvas.drawText("L", w - 14f, cy + markerPaint.textSize * 0.35f, markerPaint)

            val stampPaint = Paint().apply {
                isAntiAlias = true
                textSize = (w * 0.032f).coerceIn(16f, 26f)
                color = android.graphics.Color.rgb(56, 189, 248)
                typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
            }
            val stamp = when (displayMode) {
                DiffusionDisplayMode.COMBINED -> "DWI + ALAN"
                DiffusionDisplayMode.DWI_ONLY -> "DWI b1000"
                DiffusionDisplayMode.TERRITORY_ONLY -> "VASKÜLER ALAN"
            }
            canvas.drawText(stamp, 14f, stampPaint.textSize + 8f, stampPaint)
        }
    }
}
