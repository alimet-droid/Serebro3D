package com.serebrovaskuler.atlas

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Biotech
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Clear
import androidx.compose.material.icons.rounded.Hub
import androidx.compose.material.icons.rounded.Map
import androidx.compose.material.icons.rounded.MedicalServices
import androidx.compose.material.icons.rounded.MenuBook
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewmodel.compose.viewModel
import com.serebrovaskuler.atlas.data.AxialSliceLevel
import com.serebrovaskuler.atlas.data.BrainMapView
import com.serebrovaskuler.atlas.data.CirculationGroup
import com.serebrovaskuler.atlas.data.NeurovascularRepository
import com.serebrovaskuler.atlas.ui.DetailedDiffusionSliceCanvas
import com.serebrovaskuler.atlas.ui.DiffusionDisplayMode
import com.serebrovaskuler.atlas.ui.InteractiveBrainMapCanvas
import com.serebrovaskuler.atlas.ui.Vascular2DView
import com.serebrovaskuler.atlas.ui.VascularFlow2DCanvas
import com.serebrovaskuler.atlas.ui.preferredVascular2DViewFor

private val ClinicalDarkColorScheme = darkColorScheme(
    primary = Color(0xFF38BDF8),
    onPrimary = Color(0xFF04131E),
    secondary = Color(0xFFF59E0B),
    onSecondary = Color(0xFF1A1002),
    error = Color(0xFFEF4444),
    onError = Color(0xFFFFFFFF),
    background = Color(0xFF090E17),
    onBackground = Color(0xFFF1F5F9),
    surface = Color(0xFF0D131F),
    onSurface = Color(0xFFF1F5F9),
    surfaceVariant = Color(0xFF151F31),
    onSurfaceVariant = Color(0xFF94A3B8),
    outline = Color(0xFF23324A)
)

class CerebralViewModel : ViewModel() {
    var selectedTab by mutableIntStateOf(0)
    var selectedArteryId by mutableStateOf("mca_m1_l")
    var vascular2DView by mutableStateOf(Vascular2DView.LATERAL)
    var occludedArteries by mutableStateOf<Set<String>>(emptySet())
    var selectedFindingIds by mutableStateOf<Set<String>>(emptySet())
    var selectedRegionId by mutableStateOf<String?>("broca_l")
    var brainMapView by mutableStateOf(BrainMapView.LATERAL)
    var flowPlaying by mutableStateOf(true)
    var diffusionMode by mutableStateOf(DiffusionDisplayMode.COMBINED)
    var sliceLevel by mutableStateOf(AxialSliceLevel.BASAL_GANGLIA)
    var syndromeQuery by mutableStateOf("")
    var syndromeFilter by mutableStateOf<CirculationGroup?>(null)

    fun selectArtery(arteryId: String) {
        selectedArteryId = arteryId
        vascular2DView = preferredVascular2DViewFor(arteryId)
        NeurovascularRepository.arteries.find { it.id == arteryId }?.let { art ->
            sliceLevel = art.sliceLevel
        }
    }

    fun toggleOcclusion(arteryId: String) {
        occludedArteries = if (arteryId in occludedArteries) {
            occludedArteries - arteryId
        } else {
            occludedArteries + arteryId
        }
        selectArtery(arteryId)
    }

    fun occludeExclusiveAndFocusFlow(arteryId: String) {
        occludedArteries = setOf(arteryId)
        selectArtery(arteryId)
        selectedTab = 0
    }

    fun inspectArteryInDiffusion(arteryId: String) {
        selectArtery(arteryId)
        selectedTab = 2
    }

    fun toggleFinding(findingId: String) {
        selectedFindingIds = if (findingId in selectedFindingIds) {
            selectedFindingIds - findingId
        } else {
            selectedFindingIds + findingId
        }
        val top = NeurovascularRepository.localizeFindings(selectedFindingIds).firstOrNull()
        if (top != null) {
            selectedRegionId = top.region.id
            brainMapView = top.region.mapView
            selectArtery(top.artery.id)
        }
    }

    fun loadCaseFindings(findingIds: List<String>) {
        selectedFindingIds = findingIds.toSet()
        val top = NeurovascularRepository.localizeFindings(selectedFindingIds).firstOrNull()
        if (top != null) {
            selectedRegionId = top.region.id
            brainMapView = top.region.mapView
            selectArtery(top.artery.id)
        }
        selectedTab = 1
    }

    fun resetAll() {
        occludedArteries = emptySet()
        selectedFindingIds = emptySet()
        selectedArteryId = "mca_m1_l"
        vascular2DView = Vascular2DView.LATERAL
        selectedRegionId = "broca_l"
        brainMapView = BrainMapView.LATERAL
        sliceLevel = AxialSliceLevel.BASAL_GANGLIA
        diffusionMode = DiffusionDisplayMode.COMBINED
        flowPlaying = true
    }
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            MaterialTheme(colorScheme = ClinicalDarkColorScheme) {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    SerebroVaskulerApp()
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SerebroVaskulerApp(vm: CerebralViewModel = viewModel()) {
    val downstreamIds = remember(vm.occludedArteries) {
        NeurovascularRepository.computeDownstreamOccluded(vm.occludedArteries)
    }
    val allAffectedArteries = remember(vm.occludedArteries, downstreamIds) {
        vm.occludedArteries + downstreamIds
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Color(0xFF0D131F),
                    titleContentColor = Color(0xFFF1F5F9)
                ),
                title = {
                    Column {
                        Text(
                            text = "SerebroVasküler Atlas",
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = if (vm.occludedArteries.isEmpty()) {
                                "2D Damar Akışı · Difüzyon MR & Harita"
                            } else {
                                "${vm.occludedArteries.size} Tıkalı Arter · ${allAffectedArteries.size} Etkilenen Alan"
                            },
                            fontSize = 11.sp,
                            color = if (vm.occludedArteries.isEmpty()) Color(0xFF38BDF8) else Color(0xFFFCA5A5)
                        )
                    }
                },
                actions = {
                    if (vm.occludedArteries.isNotEmpty() || vm.selectedFindingIds.isNotEmpty()) {
                        IconButton(onClick = { vm.resetAll() }) {
                            Icon(
                                imageVector = Icons.Rounded.Refresh,
                                contentDescription = "Sıfırla",
                                tint = Color(0xFF94A3B8)
                            )
                        }
                    }
                }
            )
        },
        bottomBar = {
            NavigationBar(
                containerColor = Color(0xFF0D131F),
                tonalElevation = 0.dp
            ) {
                val navItems = listOf(
                    Triple("2D Akış", Icons.Rounded.Hub, vm.occludedArteries.size),
                    Triple("Harita", Icons.Rounded.Map, vm.selectedFindingIds.size),
                    Triple("Difüzyon MR", Icons.Rounded.MedicalServices, 0),
                    Triple("Sendromlar", Icons.Rounded.MenuBook, 0)
                )
                navItems.forEachIndexed { index, (label, icon, badgeCount) ->
                    NavigationBarItem(
                        selected = vm.selectedTab == index,
                        onClick = { vm.selectedTab = index },
                        icon = {
                            BadgedBox(
                                badge = {
                                    if (badgeCount > 0) {
                                        Badge(
                                            containerColor = if (index == 0) Color(0xFFEF4444) else Color(0xFFF59E0B),
                                            contentColor = Color.White
                                        ) {
                                            Text(badgeCount.toString())
                                        }
                                    }
                                }
                            ) {
                                Icon(imageVector = icon, contentDescription = label)
                            }
                        },
                        label = { Text(label, fontSize = 11.sp, maxLines = 1) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = Color(0xFF38BDF8),
                            selectedTextColor = Color(0xFF38BDF8),
                            indicatorColor = Color(0xFF16253C),
                            unselectedIconColor = Color(0xFF94A3B8),
                            unselectedTextColor = Color(0xFF94A3B8)
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            when (vm.selectedTab) {
                0 -> Vascular2DScreen(
                    vm = vm,
                    downstreamIds = downstreamIds,
                    allAffectedArteries = allAffectedArteries
                )
                1 -> NeurologicalMapScreen(vm = vm, allAffectedArteries = allAffectedArteries)
                2 -> DiffusionImagingScreen(vm = vm, allAffectedArteries = allAffectedArteries)
                3 -> SyndromesAtlasScreen(vm = vm)
            }
        }
    }
}

@Composable
private fun Vascular2DScreen(
    vm: CerebralViewModel,
    downstreamIds: Set<String>,
    allAffectedArteries: Set<String>
) {
    val selectedArtery = remember(vm.selectedArteryId) {
        NeurovascularRepository.arteries.find { it.id == vm.selectedArteryId }
            ?: NeurovascularRepository.arteries.first()
    }
    val isSelectedOccluded = selectedArtery.id in vm.occludedArteries
    val isSelectedAffected = selectedArtery.id in allAffectedArteries

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // 1. Clean 2D View Switcher + Play/Pause
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Vascular2DView.entries.forEach { mode ->
                    FilterChip(
                        selected = vm.vascular2DView == mode,
                        onClick = { vm.vascular2DView = mode },
                        label = { Text(mode.label, fontSize = 11.sp, maxLines = 1) },
                        modifier = Modifier.weight(1f),
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Color(0xFF16324F),
                            selectedLabelColor = Color(0xFF38BDF8),
                            containerColor = Color(0xFF0D131F),
                            labelColor = Color(0xFF94A3B8)
                        )
                    )
                }
                IconButton(onClick = { vm.flowPlaying = !vm.flowPlaying }) {
                    Icon(
                        imageVector = if (vm.flowPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                        contentDescription = "Akış Oynat/Durdur",
                        tint = Color(0xFF38BDF8)
                    )
                }
            }
        }

        // 2. Pure 2D Animated Cerebral Blood Flow Canvas
        item {
            VascularFlow2DCanvas(
                view = vm.vascular2DView,
                selectedArteryId = vm.selectedArteryId,
                occludedIds = vm.occludedArteries,
                downstreamIds = downstreamIds,
                flowPlaying = vm.flowPlaying,
                onSelectArtery = { id -> vm.selectedArteryId = id }
            )
        }

        // 3. Selected Artery Card + Quick Jump to Large Diffusion MRI
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0D131F)),
                border = BorderStroke(
                    1.dp,
                    if (isSelectedAffected) Color(0xFFEF4444) else Color(0xFF1E293B)
                ),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = selectedArtery.name,
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = Color(0xFFF8FAFC)
                            )
                            Text(
                                text = selectedArtery.circulation.label,
                                fontSize = 11.sp,
                                color = Color(0xFF94A3B8)
                            )
                        }
                        Surface(
                            color = if (isSelectedAffected) Color(0x33EF4444) else Color(0x2638BDF8),
                            shape = RoundedCornerShape(8.dp)
                        ) {
                            Text(
                                text = if (isSelectedAffected) "Tıkalı (0 mL/dk)" else "${selectedArtery.normalFlowMlMin} mL/dk",
                                color = if (isSelectedAffected) Color(0xFFFCA5A5) else Color(0xFF7DD3FC),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp)
                            )
                        }
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { vm.toggleOcclusion(selectedArtery.id) },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (isSelectedOccluded) Color(0xFF10B981) else Color(0xFFEF4444),
                                contentColor = Color.White
                            ),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(
                                imageVector = if (isSelectedOccluded) Icons.Rounded.CheckCircle else Icons.Rounded.Warning,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = if (isSelectedOccluded) "Akışı Aç" else "Tıka (İskemi)",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                        OutlinedButton(
                            onClick = { vm.inspectArteryInDiffusion(selectedArtery.id) },
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, Color(0xFF38BDF8))
                        ) {
                            Text("Difüzyon MR", fontSize = 12.sp, color = Color(0xFF38BDF8))
                        }
                    }

                    Text(
                        text = "Etkilenen Alan: ${selectedArtery.suppliedStructures.joinToString(" • ")}",
                        fontSize = 12.sp,
                        color = Color(0xFFCBD5E1)
                    )
                }
            }
        }

        // 4. Artery List
        item {
            Text(
                text = "Arter Seç ve Tıka (${NeurovascularRepository.arteries.size})",
                fontSize = 13.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFFCBD5E1),
                modifier = Modifier.padding(top = 2.dp)
            )
        }

        items(NeurovascularRepository.arteries, key = { it.id }) { artery ->
            val direct = artery.id in vm.occludedArteries
            val affected = artery.id in allAffectedArteries
            val selected = artery.id == vm.selectedArteryId

            Card(
                onClick = { vm.selectArtery(artery.id) },
                colors = CardDefaults.cardColors(
                    containerColor = if (selected) Color(0xFF152238) else Color(0xFF0D131F)
                ),
                border = BorderStroke(
                    1.dp,
                    when {
                        direct -> Color(0xFFEF4444)
                        affected -> Color(0xFFF59E0B)
                        selected -> Color(0xFF38BDF8)
                        else -> Color(0xFF1E293B)
                    }
                ),
                shape = RoundedCornerShape(14.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "${artery.code} — ${artery.name}",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFFF1F5F9),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = if (direct) "Tıkalı (Primer Pıhtı)" else if (affected) "Distal Akım Kesildi" else artery.circulation.label,
                            fontSize = 11.sp,
                            color = when {
                                direct -> Color(0xFFFCA5A5)
                                affected -> Color(0xFFFDE68A)
                                else -> Color(0xFF94A3B8)
                            }
                        )
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    OutlinedButton(
                        onClick = { vm.toggleOcclusion(artery.id) },
                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                        shape = RoundedCornerShape(10.dp),
                        border = BorderStroke(1.dp, if (direct) Color(0xFF10B981) else Color(0xFFEF4444))
                    ) {
                        Text(
                            text = if (direct) "Aç" else "Tıka",
                            fontSize = 11.sp,
                            color = if (direct) Color(0xFF34D399) else Color(0xFFF87171)
                        )
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun NeurologicalMapScreen(
    vm: CerebralViewModel,
    allAffectedArteries: Set<String>
) {
    val localizationResults = remember(vm.selectedFindingIds) {
        NeurovascularRepository.localizeFindings(vm.selectedFindingIds)
    }
    val topResult = localizationResults.firstOrNull()
    val matchedRegionIds = remember(localizationResults) {
        localizationResults.map { it.region.id }.toSet()
    }
    val selectedRegion = remember(vm.selectedRegionId) {
        NeurovascularRepository.regions.find { it.id == vm.selectedRegionId }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                BrainMapView.entries.forEach { viewOption ->
                    FilterChip(
                        selected = vm.brainMapView == viewOption,
                        onClick = { vm.brainMapView = viewOption },
                        label = { Text(viewOption.label, fontSize = 12.sp) },
                        modifier = Modifier.weight(1f),
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Color(0xFF16324F),
                            selectedLabelColor = Color(0xFF38BDF8),
                            containerColor = Color(0xFF0D131F),
                            labelColor = Color(0xFF94A3B8)
                        )
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            InteractiveBrainMapCanvas(
                view = vm.brainMapView,
                regions = NeurovascularRepository.regions,
                selectedRegionId = vm.selectedRegionId,
                matchedRegionIds = matchedRegionIds,
                topMatchedRegionId = topResult?.region?.id,
                occludedArteryIds = allAffectedArteries,
                onSelectRegion = { region ->
                    vm.selectedRegionId = region.id
                    vm.selectArtery(region.primaryArteryId)
                }
            )
        }

        item {
            if (topResult != null) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color(0xFF1A1412)),
                    border = BorderStroke(1.5f.dp, Color(0xFFF59E0B)),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Rounded.Bolt,
                                    contentDescription = null,
                                    tint = Color(0xFFF59E0B),
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = "Lokalizasyon (${topResult.matchedCount}/${topResult.totalSelected} Bulgu)",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFFFCD34D)
                                )
                            }
                            Surface(
                                color = Color(0x33F59E0B),
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text(
                                    text = "%${topResult.confidencePercent} Uyum",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFFFDE68A),
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                                )
                            }
                        }

                        Text(
                            text = "Etkilenen Bölge: ${topResult.region.name}",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFF8FAFC)
                        )
                        Text(
                            text = "Sorumlu Arter: ${topResult.artery.name} (${topResult.artery.code})",
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF38BDF8)
                        )

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { vm.occludeExclusiveAndFocusFlow(topResult.artery.id) },
                                modifier = Modifier.weight(1f),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color(0xFFEF4444),
                                    contentColor = Color.White
                                ),
                                shape = RoundedCornerShape(10.dp)
                            ) {
                                Text("2D Akışta Tıka", fontSize = 12.sp)
                            }
                            OutlinedButton(
                                onClick = { vm.inspectArteryInDiffusion(topResult.artery.id) },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(10.dp),
                                border = BorderStroke(1.dp, Color(0xFF38BDF8))
                            ) {
                                Text("Difüzyon MR", fontSize = 12.sp, color = Color(0xFF38BDF8))
                            }
                        }
                    }
                }
            } else if (selectedRegion != null) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color(0xFF0D131F)),
                    border = BorderStroke(1.dp, Color(0xFF1E293B)),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = "${selectedRegion.name} (${selectedRegion.brodmann})",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFF8FAFC)
                        )
                        Text(
                            text = "Besleyen Arter: ${selectedRegion.primaryArteryName}",
                            fontSize = 12.sp,
                            color = Color(0xFF38BDF8)
                        )
                        Text(
                            text = "Klinik Etki: ${selectedRegion.clinicalEffect}",
                            fontSize = 12.sp,
                            color = Color(0xFFCBD5E1)
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { vm.occludeExclusiveAndFocusFlow(selectedRegion.primaryArteryId) },
                                modifier = Modifier.weight(1f),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color(0xFFEF4444),
                                    contentColor = Color.White
                                ),
                                shape = RoundedCornerShape(10.dp)
                            ) {
                                Text("Arteri Akışta Tıka", fontSize = 12.sp)
                            }
                            OutlinedButton(
                                onClick = { vm.inspectArteryInDiffusion(selectedRegion.primaryArteryId) },
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(10.dp),
                                border = BorderStroke(1.dp, Color(0xFF38BDF8))
                            ) {
                                Text("Difüzyon MR", fontSize = 12.sp, color = Color(0xFF38BDF8))
                            }
                        }
                    }
                }
            }
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0D131F)),
                border = BorderStroke(1.dp, Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Nörolojik Bulguları Topla (${vm.selectedFindingIds.size} seçili)",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFF8FAFC)
                        )
                        if (vm.selectedFindingIds.isNotEmpty()) {
                            Text(
                                text = "Temizle",
                                fontSize = 12.sp,
                                color = Color(0xFFF87171),
                                modifier = Modifier.clickable { vm.selectedFindingIds = emptySet() }
                            )
                        }
                    }

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        val quickCases = listOf(
                            "Broca Vakası" to listOf("broca_aphasia", "contra_face_arm_weakness"),
                            "Wallenberg (PICA)" to listOf("dysarthria_dysphagia", "ipsi_horner", "crossed_pain_temp"),
                            "Sol PCA" to listOf("homonymous_hemianopia", "alexia_without_agraphia"),
                            "Locked-in" to listOf("quadriplegia_locked_in", "dysarthria_dysphagia")
                        )
                        quickCases.forEach { (title, ids) ->
                            FilterChip(
                                selected = false,
                                onClick = { vm.loadCaseFindings(ids) },
                                label = { Text(title, fontSize = 11.sp) },
                                colors = FilterChipDefaults.filterChipColors(
                                    containerColor = Color(0xFF152238),
                                    labelColor = Color(0xFF7DD3FC)
                                )
                            )
                        }
                    }

                    HorizontalDivider(color = Color(0xFF1E293B))

                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        NeurovascularRepository.findings.forEach { finding ->
                            val active = finding.id in vm.selectedFindingIds
                            FilterChip(
                                selected = active,
                                onClick = { vm.toggleFinding(finding.id) },
                                label = { Text(finding.shortLabel, fontSize = 12.sp) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = Color(0xFF78350F),
                                    selectedLabelColor = Color(0xFFFEF3C7),
                                    containerColor = Color(0xFF151F31),
                                    labelColor = Color(0xFFCBD5E1)
                                )
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun DiffusionImagingScreen(
    vm: CerebralViewModel,
    allAffectedArteries: Set<String>
) {
    val activeArtery = remember(vm.selectedArteryId) {
        NeurovascularRepository.arteries.find { it.id == vm.selectedArteryId }
            ?: NeurovascularRepository.arteries.first()
    }
    val highlightedList = remember(allAffectedArteries, activeArtery) {
        val occludedSpecs = NeurovascularRepository.arteries.filter { it.id in allAffectedArteries }
        if (occludedSpecs.isNotEmpty()) occludedSpecs else listOf(activeArtery)
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                AxialSliceLevel.entries.forEach { level ->
                    FilterChip(
                        selected = vm.sliceLevel == level,
                        onClick = { vm.sliceLevel = level },
                        label = { Text(level.shortName, fontSize = 12.sp) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Color(0xFF16324F),
                            selectedLabelColor = Color(0xFF38BDF8),
                            containerColor = Color(0xFF0D131F),
                            labelColor = Color(0xFF94A3B8)
                        )
                    )
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                DiffusionDisplayMode.entries.forEach { mode ->
                    FilterChip(
                        selected = vm.diffusionMode == mode,
                        onClick = { vm.diffusionMode = mode },
                        label = { Text(mode.label, fontSize = 11.sp, maxLines = 1) },
                        modifier = Modifier.weight(1f),
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Color(0xFF1E3A5F),
                            selectedLabelColor = Color(0xFF7DD3FC),
                            containerColor = Color(0xFF0D131F),
                            labelColor = Color(0xFF94A3B8)
                        )
                    )
                }
            }
        }

        item {
            DetailedDiffusionSliceCanvas(
                sliceLevel = vm.sliceLevel,
                displayMode = vm.diffusionMode,
                highlightedArteries = highlightedList,
                occludedIds = allAffectedArteries,
                showAnatomicalLabels = true,
                modifier = Modifier.fillMaxWidth()
            )
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0D131F)),
                border = BorderStroke(1.dp, Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Rounded.Biotech,
                            contentDescription = null,
                            tint = Color(0xFF38BDF8),
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = activeArtery.name,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFF8FAFC)
                        )
                    }
                    Text(
                        text = "Kesit Düzeyi: ${vm.sliceLevel.shortName} (${vm.sliceLevel.landmark})",
                        fontSize = 11.sp,
                        color = Color(0xFF94A3B8)
                    )
                    HorizontalDivider(color = Color(0xFF1E293B))

                    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(
                            text = "ETKİLENEN BEYİN ALANI",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFF87171)
                        )
                        Text(
                            text = activeArtery.suppliedStructures.joinToString(" • "),
                            fontSize = 13.sp,
                            color = Color(0xFFE2E8F0)
                        )
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(
                            text = "DİFÜZYON MR (DWI b1000)",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF38BDF8)
                        )
                        Text(
                            text = activeArtery.dwiSign,
                            fontSize = 13.sp,
                            color = Color(0xFFF8FAFC)
                        )
                    }

                    Button(
                        onClick = { vm.toggleOcclusion(activeArtery.id) },
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (activeArtery.id in vm.occludedArteries) Color(0xFF10B981) else Color(0xFFEF4444),
                            contentColor = Color.White
                        ),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Text(
                            text = if (activeArtery.id in vm.occludedArteries) {
                                "Tıkanıklığı Kaldır (${activeArtery.code})"
                            } else {
                                "Bu Alanda Akut Difüzyon Kısıtlanması Simüle Et"
                            },
                            fontSize = 12.sp
                        )
                    }
                }
            }
        }

        item {
            Text(
                text = "Arter Sulama Alanı Seç",
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = Color(0xFF94A3B8)
            )
            Spacer(modifier = Modifier.height(6.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                NeurovascularRepository.arteries.forEach { art ->
                    FilterChip(
                        selected = vm.selectedArteryId == art.id,
                        onClick = { vm.selectArtery(art.id) },
                        label = { Text(art.code, fontSize = 12.sp) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Color(0xFF1E3A5F),
                            selectedLabelColor = Color(0xFF38BDF8),
                            containerColor = Color(0xFF0D131F),
                            labelColor = Color(0xFFCBD5E1)
                        )
                    )
                }
            }
        }
    }
}

@Composable
private fun SyndromesAtlasScreen(vm: CerebralViewModel) {
    val filtered = remember(vm.syndromeQuery, vm.syndromeFilter) {
        NeurovascularRepository.syndromes.filter { syn ->
            val matchCirc = vm.syndromeFilter == null || syn.circulation == vm.syndromeFilter
            val q = vm.syndromeQuery.trim().lowercase()
            val matchText = q.isEmpty() ||
                syn.name.lowercase().contains(q) ||
                syn.arteryName.lowercase().contains(q) ||
                syn.cardinalFindings.any { it.lowercase().contains(q) }
            matchCirc && matchText
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            OutlinedTextField(
                value = vm.syndromeQuery,
                onValueChange = { vm.syndromeQuery = it },
                placeholder = { Text("Sendrom, arter veya bulgu ara (örn. Wallenberg, Broca)...", fontSize = 13.sp) },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
                trailingIcon = {
                    if (vm.syndromeQuery.isNotEmpty()) {
                        IconButton(onClick = { vm.syndromeQuery = "" }) {
                            Icon(Icons.Rounded.Clear, contentDescription = "Temizle")
                        }
                    }
                },
                singleLine = true,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Color(0xFF38BDF8),
                    unfocusedBorderColor = Color(0xFF23324A),
                    focusedContainerColor = Color(0xFF0D131F),
                    unfocusedContainerColor = Color(0xFF0D131F)
                )
            )
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FilterChip(
                    selected = vm.syndromeFilter == null,
                    onClick = { vm.syndromeFilter = null },
                    label = { Text("Tümü (${NeurovascularRepository.syndromes.size})", fontSize = 12.sp) }
                )
                listOf(
                    CirculationGroup.ANTERIOR,
                    CirculationGroup.POSTERIOR,
                    CirculationGroup.PERFORATING
                ).forEach { group ->
                    FilterChip(
                        selected = vm.syndromeFilter == group,
                        onClick = { vm.syndromeFilter = group },
                        label = { Text(group.label, fontSize = 12.sp) }
                    )
                }
            }
        }

        items(filtered, key = { it.id }) { syn ->
            Card(
                colors = CardDefaults.cardColors(containerColor = Color(0xFF0D131F)),
                border = BorderStroke(1.dp, Color(0xFF1E293B)),
                shape = RoundedCornerShape(16.dp)
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = syn.name,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFFF8FAFC),
                            modifier = Modifier.weight(1f)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Surface(
                            color = if (syn.severity == "Kritik") Color(0x33EF4444) else Color(0x26F59E0B),
                            shape = RoundedCornerShape(8.dp)
                        ) {
                            Text(
                                text = syn.severity,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (syn.severity == "Kritik") Color(0xFFFCA5A5) else Color(0xFFFDE68A),
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                            )
                        }
                    }

                    Text(
                        text = "${syn.arteryName} · ${syn.circulation.label}",
                        fontSize = 12.sp,
                        color = Color(0xFF38BDF8),
                        fontWeight = FontWeight.SemiBold
                    )

                    Text(
                        text = "Kardinal Bulgular: ${syn.cardinalFindings.joinToString(" • ")}",
                        fontSize = 12.sp,
                        color = Color(0xFFE2E8F0)
                    )
                    Text(
                        text = "Klinik İpucu: ${syn.clinicalPearl}",
                        fontSize = 11.sp,
                        color = Color(0xFF94A3B8)
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { vm.occludeExclusiveAndFocusFlow(syn.arteryId) },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color(0xFFEF4444),
                                contentColor = Color.White
                            ),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text("2D Akışta Tıka", fontSize = 12.sp)
                        }
                        OutlinedButton(
                            onClick = { vm.loadCaseFindings(syn.findingIds) },
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(10.dp),
                            border = BorderStroke(1.dp, Color(0xFF38BDF8))
                        ) {
                            Text("Haritada Göster", fontSize = 12.sp, color = Color(0xFF38BDF8))
                        }
                    }
                }
            }
        }
    }
}
