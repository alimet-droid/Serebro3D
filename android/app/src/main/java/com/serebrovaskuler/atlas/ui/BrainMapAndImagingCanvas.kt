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
import com.serebrovaskuler.atlas.data.ImagingModality
import kotlin.math.hypot
import kotlin.math.min

/**
 * Interactive 2D Neurological Brain Map Canvas (Lateral, Medial, Brainstem)
 * Supports tap selection of brain regions and highlights matched regions from collected findings
 * as well as ischemic regions linked to occluded arteries.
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
            .aspectRatio(1.42f)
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

            // Subtle anatomical grid
            val gridStep = w / 12f
            for (i in 1..11) {
                drawLine(
                    color = Color(0xFF162235),
                    start = Offset(i * gridStep, 0f),
                    end = Offset(i * gridStep, h),
                    strokeWidth = 1f
                )
            }
            val rowStep = h / 8f
            for (j in 1..7) {
                drawLine(
                    color = Color(0xFF162235),
                    start = Offset(0f, j * rowStep),
                    end = Offset(w, j * rowStep),
                    strokeWidth = 1f
                )
            }

            when (view) {
                BrainMapView.LATERAL -> drawLateralSilhouette(w, h)
                BrainMapView.MEDIAL -> drawMedialSilhouette(w, h)
                BrainMapView.BRAINSTEM -> drawBrainstemSilhouette(w, h)
            }

            // Region nodes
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

                // Glow halo for active regions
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

                // Node fill + border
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

                // Inner core dot
                drawCircle(
                    color = Color.White.copy(alpha = 0.9f),
                    radius = r * 0.18f,
                    center = Offset(cx, cy)
                )

                // Label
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

            // Orientation hints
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

    // Sylvian fissure & central sulcus hints
    val sylvian = Path().apply {
        moveTo(w * 0.34f, h * 0.59f)
        cubicTo(w * 0.46f, h * 0.54f, w * 0.58f, h * 0.50f, w * 0.68f, h * 0.46f)
    }
    drawPath(
        sylvian,
        color = Color(0xFF475569),
        style = Stroke(width = 3f, cap = StrokeCap.Round)
    )

    val centralSulcus = Path().apply {
        moveTo(w * 0.52f, h * 0.16f)
        cubicTo(w * 0.49f, h * 0.30f, w * 0.46f, h * 0.42f, w * 0.43f, h * 0.53f)
    }
    drawPath(
        centralSulcus,
        color = Color(0xFF475569),
        style = Stroke(
            width = 2.5f,
            pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 8f))
        )
    )

    // Cerebellum + brainstem silhouette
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

    // Corpus callosum arch
    val callosum = Path().apply {
        moveTo(w * 0.31f, h * 0.50f)
        cubicTo(w * 0.36f, h * 0.38f, w * 0.56f, h * 0.37f, w * 0.65f, h * 0.50f)
        cubicTo(w * 0.56f, h * 0.46f, w * 0.40f, h * 0.46f, w * 0.31f, h * 0.50f)
        close()
    }
    drawPath(callosum, color = Color(0xFF233551))
    drawPath(callosum, color = Color(0xFF475569), style = Stroke(width = 2.2f))

    // Calcarine sulcus hint
    drawLine(
        color = Color(0xFF475569),
        start = Offset(w * 0.64f, h * 0.56f),
        end = Offset(w * 0.83f, h * 0.58f),
        strokeWidth = 2.5f
    )
}

private fun DrawScope.drawBrainstemSilhouette(w: Float, h: Float) {
    // Midbrain + Pons + Medulla column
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

    // Cerebellum lobe on posterior/right side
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

    // Basilar artery line
    drawLine(
        color = Color(0xFFEF4444).copy(alpha = 0.65f),
        start = Offset(w * 0.46f, h * 0.22f),
        end = Offset(w * 0.46f, h * 0.68f),
        strokeWidth = 4f,
        cap = StrokeCap.Round
    )
}

/**
 * Axial MRI (DWI / ADC / FLAIR) & Non-Contrast CT Canvas correlated with arterial territories.
 * Follows standard radiological convention: Patient Right on viewer Left (R), Patient Left on viewer Right (L).
 */
@Composable
fun AxialNeuroimagingCanvas(
    modality: ImagingModality,
    sliceLevel: AxialSliceLevel,
    highlightedArteries: List<ArterySpec>,
    occludedIds: Set<String>,
    modifier: Modifier = Modifier
) {
    Box(
        modifier = modifier
            .aspectRatio(1f)
            .clip(RoundedCornerShape(14.dp))
            .background(Color(0xFF04070D))
            .border(1.dp, Color(0xFF1E293B), RoundedCornerShape(14.dp))
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height
            val cx = w * 0.5f
            val cy = h * 0.5f
            val rx = w * 0.36f
            val ry = h * 0.42f

            // Modality-specific tissue grayscale palette
            val (skullColor, csfColor, parenchymaColor, deepGrayColor) = when (modality) {
                ImagingModality.CT -> listOf(
                    Color(0xFFE5E7EB),
                    Color(0xFF0B0F17),
                    Color(0xFF47505E),
                    Color(0xFF5B6575)
                )
                ImagingModality.DWI -> listOf(
                    Color(0xFF1A202C),
                    Color(0xFF070A10),
                    Color(0xFF3E4652),
                    Color(0xFF495260)
                )
                ImagingModality.ADC -> listOf(
                    Color(0xFF181E28),
                    Color(0xFFCBD5E1),
                    Color(0xFF64748B),
                    Color(0xFF5A687A)
                )
                ImagingModality.FLAIR -> listOf(
                    Color(0xFF283142),
                    Color(0xFF090D14),
                    Color(0xFF4D5768),
                    Color(0xFF3F4858)
                )
            }

            // Skull outer table
            drawOval(
                color = skullColor,
                topLeft = Offset(cx - rx * 1.10f, cy - ry * 1.09f),
                size = Size(rx * 2.20f, ry * 2.18f),
                style = Stroke(width = if (modality == ImagingModality.CT) w * 0.036f else w * 0.018f)
            )

            // Subarachnoid CSF space
            drawOval(
                color = csfColor,
                topLeft = Offset(cx - rx * 1.02f, cy - ry * 1.01f),
                size = Size(rx * 2.04f, ry * 2.02f)
            )

            // Cerebral hemispheres / Posterior fossa anatomy depending on slice level
            when (sliceLevel) {
                AxialSliceLevel.HIGH_CONVEXITY -> {
                    drawOval(
                        color = parenchymaColor,
                        topLeft = Offset(cx - rx * 0.90f, cy - ry * 0.92f),
                        size = Size(rx * 1.80f, ry * 1.84f)
                    )
                    // Interhemispheric falx
                    drawLine(
                        color = csfColor,
                        start = Offset(cx, cy - ry * 0.92f),
                        end = Offset(cx, cy + ry * 0.92f),
                        strokeWidth = w * 0.014f
                    )
                    // Cortical sulci striations
                    for (s in -2..2) {
                        val yPos = cy + s * ry * 0.30f
                        drawLine(
                            color = csfColor.copy(alpha = 0.65f),
                            start = Offset(cx - rx * 0.88f, yPos),
                            end = Offset(cx - rx * 0.56f, yPos + h * 0.03f),
                            strokeWidth = w * 0.010f
                        )
                        drawLine(
                            color = csfColor.copy(alpha = 0.65f),
                            start = Offset(cx + rx * 0.88f, yPos),
                            end = Offset(cx + rx * 0.56f, yPos + h * 0.03f),
                            strokeWidth = w * 0.010f
                        )
                    }
                }

                AxialSliceLevel.BASAL_GANGLIA -> {
                    drawOval(
                        color = parenchymaColor,
                        topLeft = Offset(cx - rx * 0.96f, cy - ry * 0.95f),
                        size = Size(rx * 1.92f, ry * 1.90f)
                    )
                    // Falx
                    drawLine(
                        color = csfColor,
                        start = Offset(cx, cy - ry * 0.95f),
                        end = Offset(cx, cy - ry * 0.25f),
                        strokeWidth = w * 0.012f
                    )
                    drawLine(
                        color = csfColor,
                        start = Offset(cx, cy + ry * 0.30f),
                        end = Offset(cx, cy + ry * 0.95f),
                        strokeWidth = w * 0.012f
                    )
                    // Lentiform nuclei (bilateral)
                    drawOval(
                        color = deepGrayColor,
                        topLeft = Offset(cx - rx * 0.44f, cy - ry * 0.14f),
                        size = Size(rx * 0.24f, ry * 0.28f)
                    )
                    drawOval(
                        color = deepGrayColor,
                        topLeft = Offset(cx + rx * 0.20f, cy - ry * 0.14f),
                        size = Size(rx * 0.24f, ry * 0.28f)
                    )
                    // Thalami (bilateral)
                    drawOval(
                        color = deepGrayColor,
                        topLeft = Offset(cx - rx * 0.20f, cy + ry * 0.02f),
                        size = Size(rx * 0.17f, ry * 0.24f)
                    )
                    drawOval(
                        color = deepGrayColor,
                        topLeft = Offset(cx + rx * 0.03f, cy + ry * 0.02f),
                        size = Size(rx * 0.17f, ry * 0.24f)
                    )
                    // Frontal horns of lateral ventricles (butterfly)
                    drawRoundRect(
                        color = csfColor,
                        topLeft = Offset(cx - rx * 0.18f, cy - ry * 0.34f),
                        size = Size(rx * 0.14f, ry * 0.28f),
                        cornerRadius = CornerRadius(14f, 14f)
                    )
                    drawRoundRect(
                        color = csfColor,
                        topLeft = Offset(cx + rx * 0.04f, cy - ry * 0.34f),
                        size = Size(rx * 0.14f, ry * 0.28f),
                        cornerRadius = CornerRadius(14f, 14f)
                    )
                }

                AxialSliceLevel.MIDBRAIN -> {
                    // Temporal + occipital lobes
                    drawOval(
                        color = parenchymaColor,
                        topLeft = Offset(cx - rx * 0.90f, cy - ry * 0.85f),
                        size = Size(rx * 1.80f, ry * 1.72f)
                    )
                    // Perimesencephalic cistern
                    drawOval(
                        color = csfColor,
                        topLeft = Offset(cx - rx * 0.34f, cy - ry * 0.20f),
                        size = Size(rx * 0.68f, ry * 0.44f)
                    )
                    // Midbrain ("Mickey Mouse" cerebral peduncles)
                    drawOval(
                        color = deepGrayColor,
                        topLeft = Offset(cx - rx * 0.22f, cy - ry * 0.14f),
                        size = Size(rx * 0.44f, ry * 0.30f)
                    )
                    // Superior cerebellum posteriorly
                    drawOval(
                        color = parenchymaColor.copy(alpha = 0.9f),
                        topLeft = Offset(cx - rx * 0.56f, cy + ry * 0.18f),
                        size = Size(rx * 1.12f, ry * 0.58f)
                    )
                }

                AxialSliceLevel.PONS_MEDULLA -> {
                    // Cerebellar hemispheres
                    drawOval(
                        color = parenchymaColor,
                        topLeft = Offset(cx - rx * 0.82f, cy - ry * 0.02f),
                        size = Size(rx * 1.64f, ry * 0.84f)
                    )
                    // Prepontine cistern
                    drawOval(
                        color = csfColor,
                        topLeft = Offset(cx - rx * 0.54f, cy - ry * 0.46f),
                        size = Size(rx * 1.08f, ry * 0.52f)
                    )
                    // Pons / Medulla
                    drawOval(
                        color = deepGrayColor,
                        topLeft = Offset(cx - rx * 0.26f, cy - ry * 0.32f),
                        size = Size(rx * 0.52f, ry * 0.44f)
                    )
                    // 4th ventricle
                    drawOval(
                        color = csfColor,
                        topLeft = Offset(cx - rx * 0.08f, cy + ry * 0.06f),
                        size = Size(rx * 0.16f, ry * 0.12f)
                    )
                }
            }

            // Render ischemic territory overlays for active arteries on this slice
            val sliceArteries = highlightedArteries.filter { it.sliceLevel == sliceLevel }
            sliceArteries.forEach { art ->
                val lx = art.sliceNormX * w
                val ly = art.sliceNormY * h
                val lr = art.sliceRadiusNorm * w
                val isOccluded = art.id in occludedIds

                val (coreColor, rimColor) = when (modality) {
                    ImagingModality.CT -> Pair(
                        Color(0xFF1F2633).copy(alpha = if (isOccluded) 0.82f else 0.48f),
                        if (isOccluded) Color(0xFFEF4444) else Color(0xFF38BDF8)
                    )
                    ImagingModality.DWI -> Pair(
                        Color(0xFFF8FAFC).copy(alpha = if (isOccluded) 0.94f else 0.58f),
                        if (isOccluded) Color(0xFFF59E0B) else Color(0xFF38BDF8)
                    )
                    ImagingModality.ADC -> Pair(
                        Color(0xFF090D16).copy(alpha = if (isOccluded) 0.92f else 0.58f),
                        if (isOccluded) Color(0xFFEF4444) else Color(0xFF38BDF8)
                    )
                    ImagingModality.FLAIR -> Pair(
                        Color(0xFFE2E8F0).copy(alpha = if (isOccluded) 0.82f else 0.48f),
                        if (isOccluded) Color(0xFFF59E0B) else Color(0xFF38BDF8)
                    )
                }

                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(coreColor, coreColor.copy(alpha = 0.25f), Color.Transparent),
                        center = Offset(lx, ly),
                        radius = lr * 1.25f
                    ),
                    radius = lr * 1.25f,
                    center = Offset(lx, ly)
                )
                drawCircle(
                    color = rimColor.copy(alpha = 0.88f),
                    radius = lr,
                    center = Offset(lx, ly),
                    style = Stroke(
                        width = if (isOccluded) 3.2f else 2f,
                        pathEffect = if (isOccluded) null else PathEffect.dashPathEffect(floatArrayOf(8f, 6f))
                    )
                )

                // Hyperdense artery sign on CT for proximal MCA or Basilar occlusion
                if (modality == ImagingModality.CT && isOccluded &&
                    (art.id == "mca_m1_l" || art.id == "mca_m1_r" || art.id == "basilar")
                ) {
                    val clotOffset = when (art.id) {
                        "mca_m1_l" -> Offset(cx + rx * 0.28f, cy - ry * 0.14f)
                        "mca_m1_r" -> Offset(cx - rx * 0.28f, cy - ry * 0.14f)
                        else -> Offset(cx, cy - ry * 0.34f)
                    }
                    drawCircle(
                        color = Color(0xFFFFFFFF),
                        radius = w * 0.022f,
                        center = clotOffset
                    )
                }
            }

            // Radiological Orientation Markers (R / L / A / P) & Modality badge
            val markerPaint = Paint().apply {
                isAntiAlias = true
                textSize = (w * 0.048f).coerceIn(18f, 30f)
                color = android.graphics.Color.argb(215, 148, 163, 184)
                typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
            }
            val canvas = drawContext.canvas.nativeCanvas
            markerPaint.textAlign = Paint.Align.CENTER
            canvas.drawText("A", cx, markerPaint.textSize + 8f, markerPaint)
            canvas.drawText("P", cx, h - 10f, markerPaint)
            markerPaint.textAlign = Paint.Align.LEFT
            canvas.drawText("R", 12f, cy + markerPaint.textSize * 0.35f, markerPaint)
            markerPaint.textAlign = Paint.Align.RIGHT
            canvas.drawText("L", w - 12f, cy + markerPaint.textSize * 0.35f, markerPaint)

            // Modality Tag top-left
            val tagPaint = Paint().apply {
                isAntiAlias = true
                textSize = (w * 0.042f).coerceIn(16f, 26f)
                color = android.graphics.Color.rgb(56, 189, 248)
                typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
            }
            canvas.drawText(modality.shortLabel, 12f, tagPaint.textSize + 8f, tagPaint)
        }
    }
}
