package com.serebrovaskuler.atlas.data

enum class CirculationGroup(val label: String) {
    ANTERIOR("Ön Dolaşım"),
    POSTERIOR("Arka Dolaşım"),
    WILLIS("Willis Poligonu"),
    PERFORATING("Derin Perforan")
}

enum class ImagingModality(val shortLabel: String, val fullName: String) {
    CT("BT", "Kontrastsız Beyin BT (NCCT)"),
    DWI("DWI", "MR — Difüzyon Ağırlıklı (b1000)"),
    ADC("ADC", "MR — ADC Haritası"),
    FLAIR("FLAIR", "MR — T2 / FLAIR")
}

enum class AxialSliceLevel(val shortName: String, val landmark: String) {
    HIGH_CONVEXITY("Yüksek Konveksite", "Parasantral Lobül · Presentral Girus"),
    BASAL_GANGLIA("Bazal Gangliyonlar", "Kaudat · Lentiform · İnternal Kapsül · Talamus · Kalkarin"),
    MIDBRAIN("Mezensefalon", "Serebral Pedinkül · Süperior Serebellum"),
    PONS_MEDULLA("Pons / Medulla", "Ventral Pons · Lateral Pons · Lateral Medulla · Serebellum")
}

enum class BrainMapView(val label: String) {
    LATERAL("Lateral"),
    MEDIAL("Medial"),
    BRAINSTEM("Beyin Sapı")
}

data class Vec3(val x: Float, val y: Float, val z: Float)

data class ArterySpec(
    val id: String,
    val code: String,
    val name: String,
    val latinName: String,
    val circulation: CirculationGroup,
    val normalFlowMlMin: Int,
    val path: List<Vec3>,
    val downstreamIds: List<String>,
    val territoryCenter: Vec3,
    val territoryRadius: Float,
    val sliceLevel: AxialSliceLevel,
    val syndromeId: String,
    val suppliedStructures: List<String>,
    val collateralNote: String,
    val ctSign: String,
    val dwiSign: String,
    val adcSign: String,
    val flairSign: String,
    val sliceNormX: Float, // 0..1 radiological axial (Right < 0.5, Left > 0.5)
    val sliceNormY: Float, // 0..1 (Ant < 0.5, Post > 0.5)
    val sliceRadiusNorm: Float
)

data class BrainRegionSpec(
    val id: String,
    val name: String,
    val shortName: String,
    val brodmann: String,
    val primaryArteryId: String,
    val primaryArteryName: String,
    val mapView: BrainMapView,
    val normX: Float,
    val normY: Float,
    val radiusNorm: Float,
    val functionSummary: String,
    val clinicalEffect: String,
    val findingIds: List<String>
)

data class NeurologicalFindingSpec(
    val id: String,
    val label: String,
    val shortLabel: String,
    val category: String,
    val description: String,
    val regionIds: List<String>,
    val arteryIds: List<String>,
    val weight: Int
)

data class VascularSyndromeSpec(
    val id: String,
    val name: String,
    val arteryId: String,
    val arteryName: String,
    val circulation: CirculationGroup,
    val affectedStructures: List<String>,
    val cardinalFindings: List<String>,
    val findingIds: List<String>,
    val clinicalPearl: String,
    val severity: String
)

data class LocalizationResult(
    val region: BrainRegionSpec,
    val artery: ArterySpec,
    val syndrome: VascularSyndromeSpec?,
    val matchedCount: Int,
    val totalSelected: Int,
    val confidencePercent: Int
)

object NeurovascularRepository {

    val arteries: List<ArterySpec> = listOf(
        ArterySpec(
            id = "ica_l",
            code = "Sol İKA",
            name = "Sol İnternal Karotid Arter",
            latinName = "A. carotis interna sinistra",
            circulation = CirculationGroup.ANTERIOR,
            normalFlowMlMin = 265,
            path = listOf(
                Vec3(0.44f, -1.75f, 0.06f),
                Vec3(0.46f, -1.10f, 0.04f),
                Vec3(0.40f, -0.52f, 0.28f),
                Vec3(0.38f, -0.22f, 0.26f)
            ),
            downstreamIds = listOf("mca_m1_l", "mca_sup_l", "mca_inf_l", "lsa_l", "aca_l"),
            territoryCenter = Vec3(0.95f, 0.55f, 0.28f),
            territoryRadius = 0.72f,
            sliceLevel = AxialSliceLevel.BASAL_GANGLIA,
            syndromeId = "ica_syndrome",
            suppliedStructures = listOf(
                "Sol serebral hemisfer ön 2/3 bölümü (MCA + ACA)",
                "Oftalmik arter aracılığıyla sol retina",
                "Sol bazal gangliyonlar ve internal kapsül"
            ),
            collateralNote = "Willis poligonu açık ise kısmen kompanse edilebilir; yetersiz kollateralde ağır hemisferik infarkt ve amaurosis fugax gelişir.",
            ctSign = "Sol MCA ve ACA alanlarında yaygın hipodensite, orta hat şifti riski.",
            dwiSign = "Sol hemisfer ön 2/3 parankiminde yaygın parlak difüzyon kısıtlanması.",
            adcSign = "Sol hemisfer boyunca yaygın koyu ADC düşüşü.",
            flairSign = "Sol ön dolaşım sulama alanında belirgin ödem ve FLAIR hiperintensitesi.",
            sliceNormX = 0.68f, sliceNormY = 0.48f, sliceRadiusNorm = 0.18f
        ),
        ArterySpec(
            id = "mca_m1_l",
            code = "Sol MCA (M1)",
            name = "Sol Orta Serebral Arter — Ana Gövde",
            latinName = "A. cerebri media sinistra (M1)",
            circulation = CirculationGroup.ANTERIOR,
            normalFlowMlMin = 155,
            path = listOf(
                Vec3(0.38f, -0.22f, 0.26f),
                Vec3(0.76f, -0.18f, 0.30f),
                Vec3(1.16f, -0.04f, 0.28f)
            ),
            downstreamIds = listOf("mca_sup_l", "mca_inf_l", "lsa_l"),
            territoryCenter = Vec3(1.06f, 0.42f, 0.10f),
            territoryRadius = 0.64f,
            sliceLevel = AxialSliceLevel.BASAL_GANGLIA,
            syndromeId = "mca_m1_syndrome",
            suppliedStructures = listOf(
                "Sol lateral frontal, parietal ve temporal korteks",
                "Broca ve Wernicke dil merkezleri",
                "İnternal kapsül ve bazal gangliyonlar"
            ),
            collateralNote = "M1 proksimal tıkanıklığında global afazi, kontralateral hemipleji ve bakış deviasyonu gelişir.",
            ctSign = "Hiperdens sol MCA işareti, insüler şerit silinmesi ve lentiform sınır kaybı.",
            dwiSign = "Sol frontotemporoparietal korteks ve bazal gangliyonlarda parlak difüzyon kısıtlanması.",
            adcSign = "Sol MCA sulama alanında homojen koyu ADC hipointensitesi.",
            flairSign = "Sol MCA alanında parankimal hiperintensite ve sulkal silinme.",
            sliceNormX = 0.72f, sliceNormY = 0.50f, sliceRadiusNorm = 0.16f
        ),
        ArterySpec(
            id = "mca_sup_l",
            code = "Sol MCA Süp.",
            name = "Sol MCA Süperior Divizyon",
            latinName = "Truncus superior a. cerebri mediae",
            circulation = CirculationGroup.ANTERIOR,
            normalFlowMlMin = 78,
            path = listOf(
                Vec3(1.16f, -0.04f, 0.28f),
                Vec3(1.30f, 0.38f, 0.60f),
                Vec3(1.18f, 0.88f, 0.56f),
                Vec3(0.95f, 1.24f, 0.24f)
            ),
            downstreamIds = emptyList(),
            territoryCenter = Vec3(1.08f, 0.72f, 0.48f),
            territoryRadius = 0.48f,
            sliceLevel = AxialSliceLevel.HIGH_CONVEXITY,
            syndromeId = "mca_sup_syndrome",
            suppliedStructures = listOf(
                "Broca motor konuşma alanı (BA 44-45)",
                "Yüz ve kol primer motor/duyu korteksi",
                "Frontal göz alanı (BA 8)"
            ),
            collateralNote = "Derin bazal gangliyonlar ve temporal anlama alanı korunur.",
            ctSign = "Sol frontal-parietal lateral konveksitede sulkus silinmesi ve kortikal hipodensite.",
            dwiSign = "Sol inferior frontal (Broca) ve presentral motor kortekste parlak DWI hiperintensitesi.",
            adcSign = "Sol lateral frontal kortekste keskin koyu ADC düşüşü.",
            flairSign = "Sol frontal-parietal kortikal şeritte subakut FLAIR hiperintensitesi.",
            sliceNormX = 0.71f, sliceNormY = 0.42f, sliceRadiusNorm = 0.13f
        ),
        ArterySpec(
            id = "mca_inf_l",
            code = "Sol MCA İnf.",
            name = "Sol MCA İnferior Divizyon",
            latinName = "Truncus inferior a. cerebri mediae",
            circulation = CirculationGroup.ANTERIOR,
            normalFlowMlMin = 70,
            path = listOf(
                Vec3(1.16f, -0.04f, 0.28f),
                Vec3(1.36f, 0.08f, -0.22f),
                Vec3(1.26f, 0.26f, -0.78f),
                Vec3(0.98f, 0.52f, -1.16f)
            ),
            downstreamIds = emptyList(),
            territoryCenter = Vec3(1.10f, 0.22f, -0.56f),
            territoryRadius = 0.46f,
            sliceLevel = AxialSliceLevel.BASAL_GANGLIA,
            syndromeId = "mca_inf_syndrome",
            suppliedStructures = listOf(
                "Wernicke duyusal konuşma alanı (BA 22)",
                "Angular girus (BA 39)",
                "Süperior optik radyasyon lifleri"
            ),
            collateralNote = "Motor güçsüzlük olmadan akıcı Wernicke afazisi ve üst kuadrantanopsi ile başvurur.",
            ctSign = "Sol posterior temporal ve inferior parietal kortekste fokal hipodensite.",
            dwiSign = "Sol süperior temporal (Wernicke) ve angular girusta parlak difüzyon kısıtlanması.",
            adcSign = "Sol temporoparietal bileşkede fokal koyu ADC.",
            flairSign = "Sol posterior temporal kortekste sınırlı FLAIR hiperintensitesi.",
            sliceNormX = 0.74f, sliceNormY = 0.62f, sliceRadiusNorm = 0.12f
        ),
        ArterySpec(
            id = "mca_m1_r",
            code = "Sağ MCA (M1)",
            name = "Sağ Orta Serebral Arter (Nondominant)",
            latinName = "A. cerebri media dextra (M1)",
            circulation = CirculationGroup.ANTERIOR,
            normalFlowMlMin = 155,
            path = listOf(
                Vec3(-0.38f, -0.22f, 0.26f),
                Vec3(-0.76f, -0.18f, 0.30f),
                Vec3(-1.16f, -0.04f, 0.28f),
                Vec3(-1.26f, 0.42f, -0.35f)
            ),
            downstreamIds = emptyList(),
            territoryCenter = Vec3(-1.06f, 0.42f, -0.10f),
            territoryRadius = 0.60f,
            sliceLevel = AxialSliceLevel.BASAL_GANGLIA,
            syndromeId = "mca_r_syndrome",
            suppliedStructures = listOf(
                "Sağ posterior parietal uzaysal dikkat ağı",
                "Sol yüz ve kol primer motor/duyu korteksi"
            ),
            collateralNote = "Nondominant hemisferde belirgin sol hemineglekt ve anozognozi oluşturur.",
            ctSign = "Hiperdens sağ MCA işareti ve sağ insüler şerit silinmesi.",
            dwiSign = "Sağ lateral frontoparietal ve temporal kortekste geniş DWI kısıtlanması.",
            adcSign = "Sağ MCA alanında belirgin koyu ADC karşılığı.",
            flairSign = "Sağ hemisfer lateralinde yaygın FLAIR hiperintensitesi.",
            sliceNormX = 0.28f, sliceNormY = 0.50f, sliceRadiusNorm = 0.16f
        ),
        ArterySpec(
            id = "lsa_l",
            code = "Sol Lentikülostriat",
            name = "Sol Lentikülostriat Perforan Arterler",
            latinName = "Aa. lenticulostriatae sinistrae",
            circulation = CirculationGroup.PERFORATING,
            normalFlowMlMin = 24,
            path = listOf(
                Vec3(0.72f, -0.18f, 0.30f),
                Vec3(0.66f, 0.16f, 0.24f),
                Vec3(0.58f, 0.52f, 0.18f)
            ),
            downstreamIds = emptyList(),
            territoryCenter = Vec3(0.62f, 0.30f, 0.20f),
            territoryRadius = 0.26f,
            sliceLevel = AxialSliceLevel.BASAL_GANGLIA,
            syndromeId = "lacunar_syndrome",
            suppliedStructures = listOf(
                "İnternal kapsül arka bacağı (kortikospinal yol)",
                "Putamen ve globus pallidus"
            ),
            collateralNote = "Uç arterlerdir; hipertansif lipohiyalinoz ile saf motor hemiparezi (laküner inme) yapar.",
            ctSign = "Hiperakut dönemde BT çoğunlukla normaldir; subakut evrede <15 mm küçük kapsüler hipodens lakün.",
            dwiSign = "Sol internal kapsül arka bacağında keskin <15 mm parlak noktasal hiperintensite.",
            adcSign = "Aynı derin odakta küçük koyu ADC düşüşü.",
            flairSign = "Küçük fokal derin beyaz cevher FLAIR hiperintensitesi.",
            sliceNormX = 0.60f, sliceNormY = 0.50f, sliceRadiusNorm = 0.06f
        ),
        ArterySpec(
            id = "aca_l",
            code = "Sol ACA",
            name = "Sol Anterior Serebral Arter (A1-A2)",
            latinName = "A. cerebri anterior sinistra",
            circulation = CirculationGroup.ANTERIOR,
            normalFlowMlMin = 86,
            path = listOf(
                Vec3(0.38f, -0.22f, 0.26f),
                Vec3(0.12f, -0.16f, 0.56f),
                Vec3(0.10f, 0.34f, 0.94f),
                Vec3(0.10f, 1.02f, 0.70f),
                Vec3(0.10f, 1.30f, -0.10f)
            ),
            downstreamIds = emptyList(),
            territoryCenter = Vec3(0.28f, 1.12f, 0.45f),
            territoryRadius = 0.46f,
            sliceLevel = AxialSliceLevel.HIGH_CONVEXITY,
            syndromeId = "aca_syndrome",
            suppliedStructures = listOf(
                "Parasantral lobül (kontralateral bacak motor/duyu)",
                "Medial prefrontal korteks ve singulat girus",
                "Korpus kallozum ön 4/5 kısmı"
            ),
            collateralNote = "A1 tıkanıklığı ACom ile kompanse edilebilir; A2 tıkanıklığı bacak ağırlıklı hemiparezi ve abuli yapar.",
            ctSign = "Sol medial frontal-parietal kortekste kama şeklinde hipodensite.",
            dwiSign = "Sol parasagittal frontal lob ve parasantral lobülde parlak DWI kısıtlanması.",
            adcSign = "Sol medial frontal korteks boyunca düşük koyu ADC.",
            flairSign = "Sol interhemisferik kortikal şeritte FLAIR hiperintensitesi.",
            sliceNormX = 0.56f, sliceNormY = 0.38f, sliceRadiusNorm = 0.11f
        ),
        ArterySpec(
            id = "basilar",
            code = "Baziler",
            name = "Baziler Arter",
            latinName = "A. basilaris",
            circulation = CirculationGroup.POSTERIOR,
            normalFlowMlMin = 215,
            path = listOf(
                Vec3(0.0f, -1.04f, -0.35f),
                Vec3(0.0f, -0.74f, -0.26f),
                Vec3(0.0f, -0.32f, -0.18f)
            ),
            downstreamIds = listOf("aica_l", "sca_l", "pca_l"),
            territoryCenter = Vec3(0.0f, -0.74f, -0.36f),
            territoryRadius = 0.36f,
            sliceLevel = AxialSliceLevel.PONS_MEDULLA,
            syndromeId = "basilar_syndrome",
            suppliedStructures = listOf(
                "Ventral pons (bilateral kortikospinal yollar)",
                "Mezensefalon ve posterior dolaşım dalları"
            ),
            collateralNote = "Ventral pons infarktında bilinç ve dikey göz hareketi korunurken kuadripleji (Locked-in) gelişir.",
            ctSign = "Prepontin sisternde parlak 'Hiperdens Baziler Arter İşareti'.",
            dwiSign = "Bilateral ventral ponsta simetrik parlak difüzyon kısıtlanması.",
            adcSign = "Ventral ponsta yaygın koyu ADC hipointensitesi.",
            flairSign = "Pons tabanında FLAIR hiperintensitesi ve baziler akım boşluğu kaybı.",
            sliceNormX = 0.50f, sliceNormY = 0.46f, sliceRadiusNorm = 0.10f
        ),
        ArterySpec(
            id = "pica_l",
            code = "Sol PICA",
            name = "Sol Posterior İnferior Serebellar Arter",
            latinName = "A. inferior posterior cerebelli sinistra",
            circulation = CirculationGroup.POSTERIOR,
            normalFlowMlMin = 34,
            path = listOf(
                Vec3(0.32f, -1.48f, -0.60f),
                Vec3(0.46f, -1.32f, -0.82f),
                Vec3(0.58f, -1.08f, -1.34f)
            ),
            downstreamIds = emptyList(),
            territoryCenter = Vec3(0.36f, -1.24f, -0.86f),
            territoryRadius = 0.34f,
            sliceLevel = AxialSliceLevel.PONS_MEDULLA,
            syndromeId = "wallenberg_syndrome",
            suppliedStructures = listOf(
                "Lateral medulla (nukleus ambiguus, inen sempatik lifler)",
                "Spinal trigeminal çekirdek ve spinotalamik traktus",
                "İnferior serebellum"
            ),
            collateralNote = "Wallenberg Sendromu: Disfaji, ipsilateral Horner, çapraz ağrı-ısı kaybı, vertigo ve ataksi.",
            ctSign = "Lateral medulla BT'de seçilemez; eşlik eden sol inferior serebellumda hipodensite görülebilir.",
            dwiSign = "Sol dorsolateral medullada keskin parlak odak + sol inferior serebellar kısıtlanma.",
            adcSign = "Sol lateral medulla ve inferior serebellumda koyu ADC.",
            flairSign = "Sol lateral medullada noktasal FLAIR hiperintensitesi.",
            sliceNormX = 0.60f, sliceNormY = 0.68f, sliceRadiusNorm = 0.09f
        ),
        ArterySpec(
            id = "aica_l",
            code = "Sol AICA",
            name = "Sol Anterior İnferior Serebellar Arter",
            latinName = "A. inferior anterior cerebelli sinistra",
            circulation = CirculationGroup.POSTERIOR,
            normalFlowMlMin = 26,
            path = listOf(
                Vec3(0.0f, -0.90f, -0.32f),
                Vec3(0.38f, -0.86f, -0.52f),
                Vec3(0.78f, -0.82f, -0.98f)
            ),
            downstreamIds = emptyList(),
            territoryCenter = Vec3(0.48f, -0.84f, -0.66f),
            territoryRadius = 0.28f,
            sliceLevel = AxialSliceLevel.PONS_MEDULLA,
            syndromeId = "aica_syndrome",
            suppliedStructures = listOf(
                "Lateral alt pons (7. ve 8. KS çekirdekleri)",
                "İç kulak (labirintin arter) ve orta serebellar pedinkül"
            ),
            collateralNote = "Wallenberg'den farkı: İpsilateral periferik yüz felci (7. KS) ve ani işitme kaybı (8. KS).",
            ctSign = "Posterior fossa kemik artefaktları nedeniyle BT genellikle normaldir.",
            dwiSign = "Sol lateral alt pons ve orta serebellar pedinkülde parlak difüzyon kısıtlanması.",
            adcSign = "Orta serebellar pedinkülde fokal koyu ADC.",
            flairSign = "Sol lateral pons-pedinkül bileşkesinde fokal FLAIR artışı.",
            sliceNormX = 0.64f, sliceNormY = 0.52f, sliceRadiusNorm = 0.08f
        ),
        ArterySpec(
            id = "sca_l",
            code = "Sol SCA",
            name = "Sol Süperior Serebellar Arter",
            latinName = "A. superior cerebelli sinistra",
            circulation = CirculationGroup.POSTERIOR,
            normalFlowMlMin = 32,
            path = listOf(
                Vec3(0.0f, -0.40f, -0.20f),
                Vec3(0.42f, -0.44f, -0.52f),
                Vec3(0.70f, -0.52f, -1.24f)
            ),
            downstreamIds = emptyList(),
            territoryCenter = Vec3(0.58f, -0.52f, -1.16f),
            territoryRadius = 0.36f,
            sliceLevel = AxialSliceLevel.MIDBRAIN,
            syndromeId = "sca_syndrome",
            suppliedStructures = listOf(
                "Süperior serebellar korteks ve dentat nukleus",
                "Süperior serebellar pedinkül"
            ),
            collateralNote = "Şiddetli ipsilateral ekstremite ataksisi, dismetri ve intansiyonel tremor yapar.",
            ctSign = "Sol üst serebellar hemisferde kama şeklinde hipodensite.",
            dwiSign = "Sol süperior serebellar korteks ve dentat çekirdekte parlak DWI kısıtlanması.",
            adcSign = "Sol üst serebellumda belirgin koyu ADC.",
            flairSign = "Sol üst serebellar folialarda ödem ve FLAIR hiperintensitesi.",
            sliceNormX = 0.62f, sliceNormY = 0.70f, sliceRadiusNorm = 0.11f
        ),
        ArterySpec(
            id = "pca_l",
            code = "Sol PCA",
            name = "Sol Posterior Serebral Arter (P1-P2)",
            latinName = "A. cerebri posterior sinistra",
            circulation = CirculationGroup.POSTERIOR,
            normalFlowMlMin = 74,
            path = listOf(
                Vec3(0.0f, -0.32f, -0.18f),
                Vec3(0.36f, -0.28f, -0.30f),
                Vec3(0.48f, -0.14f, -1.04f),
                Vec3(0.24f, 0.24f, -1.78f)
            ),
            downstreamIds = emptyList(),
            territoryCenter = Vec3(0.46f, 0.16f, -1.42f),
            territoryRadius = 0.46f,
            sliceLevel = AxialSliceLevel.BASAL_GANGLIA,
            syndromeId = "pca_syndrome",
            suppliedStructures = listOf(
                "Primer görsel korteks (kalkarin sulkus — BA 17)",
                "Talamus ve medial temporal lob",
                "Korpus kallozum spleniumu ve mezensefalon"
            ),
            collateralNote = "Makula korunmuş sağ homonim hemianopsi ve sol splenium tutulumuyla agrafisiz aleksi oluşturur.",
            ctSign = "Sol medial oksipital lobda (kalkarin korteks) keskin sınırlı hipodensite.",
            dwiSign = "Sol medial oksipital korteks ve spleniumda parlak difüzyon kısıtlanması.",
            adcSign = "Sol oksipital lobda belirgin koyu ADC.",
            flairSign = "Sol kalkarin kortekste T2-FLAIR hiperintensitesi.",
            sliceNormX = 0.59f, sliceNormY = 0.76f, sliceRadiusNorm = 0.11f
        )
    )

    val regions: List<BrainRegionSpec> = listOf(
        BrainRegionSpec("broca_l", "Broca Alanı (Sol İnferior Frontal)", "Broca Alanı", "BA 44/45", "mca_sup_l", "Sol MCA Süperior", BrainMapView.LATERAL, 0.34f, 0.50f, 0.08f, "Motor konuşma planlaması", "Tutuk, akıcı olmayan Broca afazisi", listOf("broca_aphasia", "contra_face_arm_weakness")),
        BrainRegionSpec("motor_face_arm_l", "Primer Motor Korteks (Yüz/Kol)", "Motor (Yüz/Kol)", "BA 4", "mca_sup_l", "Sol MCA Süperior", BrainMapView.LATERAL, 0.46f, 0.36f, 0.09f, "Kontralateral yüz ve kol hareketi", "Sağ yüz ve kol ağırlıklı hemiparezi", listOf("contra_face_arm_weakness", "gaze_deviation")),
        BrainRegionSpec("wernicke_l", "Wernicke Alanı (Sol Süperior Temporal)", "Wernicke Alanı", "BA 22", "mca_inf_l", "Sol MCA İnferior", BrainMapView.LATERAL, 0.62f, 0.60f, 0.09f, "Sözel ve yazılı dil anlama", "Akıcı ancak anlamsız Wernicke afazisi", listOf("wernicke_aphasia", "quadrantanopia_sup")),
        BrainRegionSpec("parietal_neglect_r", "Sağ Posterior Parietal (Nondominant)", "Sağ Parietal (İhmal)", "BA 39/40 (Sağ)", "mca_m1_r", "Sağ MCA", BrainMapView.LATERAL, 0.74f, 0.44f, 0.09f, "Bilateral uzaysal dikkat", "Sol hemineglekt ve anozognozi", listOf("hemineglect_l")),
        BrainRegionSpec("motor_leg_l", "Parasantral Lobül (Bacak Motor/Duyu)", "Parasantral (Bacak)", "BA 4 Medial", "aca_l", "Sol ACA", BrainMapView.MEDIAL, 0.48f, 0.28f, 0.09f, "Kontralateral bacak hareketi ve miksiyon", "Sağ bacak hemiparezisi ve üriner inkontinans", listOf("contra_leg_weakness", "urinary_incontinence")),
        BrainRegionSpec("prefrontal_l", "Medial Prefrontal & Singulat", "Medial Prefrontal", "BA 9/10/24", "aca_l", "Sol ACA", BrainMapView.MEDIAL, 0.30f, 0.38f, 0.09f, "Motivasyon ve yürütücü işlev", "Abuli, apati ve yakalama refleksi", listOf("abulia_personality", "contra_leg_weakness")),
        BrainRegionSpec("visual_cortex_l", "Primer Görsel Korteks (Kalkarin)", "Görsel Korteks", "BA 17", "pca_l", "Sol PCA", BrainMapView.MEDIAL, 0.74f, 0.56f, 0.09f, "Primer görme işlemlenmesi", "Makula korunmuş sağ homonim hemianopsi", listOf("homonymous_hemianopia", "alexia_without_agraphia")),
        BrainRegionSpec("internal_capsule_l", "Sol İnternal Kapsül Arka Bacağı", "İnternal Kapsül", "Derin Ak Madde", "lsa_l", "Sol Lentikülostriat", BrainMapView.MEDIAL, 0.42f, 0.58f, 0.07f, "Kortikospinal lif demeti", "Kortikal bulgusuz saf motor hemiparezi", listOf("pure_motor_hemiparesis")),
        BrainRegionSpec("midbrain_l", "Sol Ventral Mezensefalon (Weber)", "Weber (Ventral)", "Mezensefalon", "pca_l", "Sol PCA Perforan", BrainMapView.BRAINSTEM, 0.34f, 0.22f, 0.08f, "3. KS ve serebral pedinkül", "İpsilateral 3. KS felci + kontralateral hemiparezi", listOf("cn3_palsy_diplopia", "contra_face_arm_weakness")),
        BrainRegionSpec("midbrain_tegmentum_l", "Sol Mezensefalon Tegmentumu (Benedikt / Claude)", "Benedikt / Claude", "Nukleus Ruber", "pca_l", "Sol PCA P1 Perforan", BrainMapView.BRAINSTEM, 0.50f, 0.22f, 0.08f, "3. KS, nukleus ruber ve medial lemniskus", "İpsilateral 3. KS + kontralateral rubral tremor/hemiataksi", listOf("cn3_palsy_diplopia", "contra_rubral_tremor_ataxia", "contra_vib_prop_loss")),
        BrainRegionSpec("midbrain_dorsal", "Dorsal Mezensefalon / Tektum (Parinaud)", "Parinaud (Dorsal)", "Pretektal", "pca_l", "PCA Koroidal", BrainMapView.BRAINSTEM, 0.66f, 0.22f, 0.08f, "Süperior kollikulus ve posterior komissür", "Yukarı bakış felci, ışık-yakın disosiyasyonu", listOf("parinaud_upward_gaze")),
        BrainRegionSpec("pons_ventral", "Bilateral Ventral Pons (Locked-in)", "Locked-in (Pons)", "Pons Ventral", "basilar", "Baziler Arter", BrainMapView.BRAINSTEM, 0.28f, 0.48f, 0.09f, "Bilateral kortikospinal ve bulber yollar", "Kuadripleji, anartri, dikey bakış korunmuş", listOf("quadriplegia_locked_in", "dysarthria_dysphagia")),
        BrainRegionSpec("pons_caudal_ventral_l", "Sol Kaudal Ventral Pons (Millard-Gubler / Raymond)", "Millard-Gubler", "Kaudal Pons", "basilar", "Baziler Paramadyan", BrainMapView.BRAINSTEM, 0.44f, 0.48f, 0.08f, "6. ve 7. KS fasikülleri + kortikospinal yol", "İpsilateral 6. & 7. KS felci + kontralateral hemiparezi", listOf("ipsi_cn6_abducens", "ipsi_facial_palsy_only", "contra_face_arm_weakness")),
        BrainRegionSpec("pons_dorsal_tegmentum_l", "Sol Dorsal Pontin Tegmentum (Foville / Bir Buçuk)", "Foville / 1.5", "PPRF + MLF", "basilar", "Baziler Paramadyan", BrainMapView.BRAINSTEM, 0.58f, 0.48f, 0.08f, "Yatay bakış merkezi (PPRF) ve MLF", "İpsilateral yatay bakış felci / Bir Buçuk sendromu", listOf("ipsi_horizontal_gaze_palsy", "one_and_a_half_syndrome", "ipsi_facial_palsy_only")),
        BrainRegionSpec("pons_lat_l", "Sol Lateral Pons (7. ve 8. KS — AICA)", "AICA (Lat. Pons)", "Pontoserebellar", "aica_l", "Sol AICA", BrainMapView.BRAINSTEM, 0.72f, 0.48f, 0.08f, "Fasiyal ve işitme çekirdekleri", "İpsilateral yüz felci ve ani işitme kaybı", listOf("ipsi_facial_hearing", "ipsi_ataxia_vertigo")),
        BrainRegionSpec("medulla_medial_l", "Sol Medial Medulla (12. KS — Dejerine)", "Dejerine (Medial)", "Bulbus Medial", "va_l", "ASA / Sol VA", BrainMapView.BRAINSTEM, 0.36f, 0.74f, 0.09f, "12. KS, piramidal yol ve medial lemniskus", "İpsi. dil deviasyonu + kontra. yüz korunmuş hemiparezi ve derin duyu kaybı", listOf("ipsi_cn12_tongue", "contra_body_hemiparesis_face_spared", "contra_vib_prop_loss")),
        BrainRegionSpec("medulla_lat_l", "Sol Lateral Medulla (Wallenberg — PICA)", "Wallenberg (Lat.)", "Bulbus Lateral", "pica_l", "Sol PICA", BrainMapView.BRAINSTEM, 0.56f, 0.74f, 0.09f, "Nukleus ambiguus, sempatik ve ağrı yolları", "Disfaji, Horner, çapraz ağrı-ısı kaybı, ataksi", listOf("dysarthria_dysphagia", "ipsi_horner", "crossed_pain_temp", "ipsi_ataxia_vertigo")),
        BrainRegionSpec("cerebellum_l", "Sol Süperior Serebellum (SCA)", "Serebellum (SCA)", "Serebellar Korteks", "sca_l", "Sol SCA", BrainMapView.BRAINSTEM, 0.84f, 0.62f, 0.09f, "Ekstremite koordinasyonu ve denge", "İpsilateral dismetri, intansiyonel tremor, ataksi", listOf("ipsi_ataxia_vertigo"))
    )

    val findings: List<NeurologicalFindingSpec> = listOf(
        NeurologicalFindingSpec("contra_face_arm_weakness", "Kontralateral Yüz ve Kol Hemiparezisi", "Yüz-Kol Hemiparezisi", "Motor", "Yüz alt yarısı ve üst ekstremitede belirgin güçsüzlük.", listOf("motor_face_arm_l", "broca_l"), listOf("mca_sup_l", "mca_m1_l", "ica_l"), 3),
        NeurologicalFindingSpec("contra_leg_weakness", "Kontralateral Bacak Ağırlıklı Hemiparezi", "Bacak Hemiparezisi", "Motor", "Alt ekstremitede belirgin güçsüzlük; yüz ve kol korunur.", listOf("motor_leg_l", "prefrontal_l"), listOf("aca_l"), 4),
        NeurologicalFindingSpec("pure_motor_hemiparesis", "Saf Motor Hemiparezi (Kortikal Bulgu Yok)", "Saf Motor Hemiparezi", "Motor", "Yüz, kol ve bacakta eşit kuvvetsizlik; afazi veya ihmal yok.", listOf("internal_capsule_l"), listOf("lsa_l"), 5),
        NeurologicalFindingSpec("quadriplegia_locked_in", "Kuadripleji + Dikey Göz Hareketi Korunmuş", "Locked-in / Kuadripleji", "Motor", "Dört ekstremitede felç, bilinç açık, dikey bakış korunur.", listOf("pons_ventral"), listOf("basilar"), 5),
        NeurologicalFindingSpec("contra_body_hemiparesis_face_spared", "Yüzün Korunduğu Kontralateral Kol-Bacak Hemiparezisi", "Yüz Korunmuş Hemiparezi", "Motor", "Medulla piramidal yol tutulumunda yüz korunur.", listOf("medulla_medial_l"), listOf("va_l"), 4),
        NeurologicalFindingSpec("broca_aphasia", "Broca (Motor / Tutuk) Afazisi", "Broca Afazisi", "Dil", "Eforlu, tutuk konuşma; sözel anlama görece korunur.", listOf("broca_l"), listOf("mca_sup_l", "mca_m1_l"), 5),
        NeurologicalFindingSpec("wernicke_aphasia", "Wernicke (Duyusal / Akıcı) Afazisi", "Wernicke Afazisi", "Dil", "Akıcı ama anlamsız konuşma; anlama ağır bozuktur.", listOf("wernicke_l"), listOf("mca_inf_l", "mca_m1_l"), 5),
        NeurologicalFindingSpec("alexia_without_agraphia", "Agrafisiz Aleksi (Yazıp Okuyamama)", "Agrafisiz Aleksi", "Dil", "Sol oksipital korteks + splenium (Sol PCA) tutulumu.", listOf("visual_cortex_l"), listOf("pca_l"), 5),
        NeurologicalFindingSpec("homonymous_hemianopia", "Kontralateral Homonim Hemianopsi", "Homonim Hemianopsi", "Görme", "Makula korunmuş karşı görme yarı alanı kaybı.", listOf("visual_cortex_l"), listOf("pca_l"), 4),
        NeurologicalFindingSpec("quadrantanopia_sup", "Kontralateral Üst Kuadrantanopsi", "Üst Kuadrantanopsi", "Görme", "Temporal optik radyasyon (Meyer halkası) defekti.", listOf("wernicke_l"), listOf("mca_inf_l"), 4),
        NeurologicalFindingSpec("gaze_deviation", "Lezyon Tarafına Göz Deviasyonu", "Göz Deviasyonu", "Görme", "Gözler etkilenen frontal göz alanına doğru bakar.", listOf("motor_face_arm_l"), listOf("mca_sup_l", "mca_m1_l"), 3),
        NeurologicalFindingSpec("crossed_pain_temp", "Çapraz Ağrı-Isı Kaybı (İpsi. Yüz / Kontra. Gövde)", "Çapraz Duyu Kaybı", "Duyu", "Lateral beyin sapı spinal trigeminal + spinotalamik tutulumu.", listOf("medulla_lat_l", "pons_lat_l"), listOf("pica_l", "aica_l"), 5),
        NeurologicalFindingSpec("contra_vib_prop_loss", "Kontralateral Vibrasyon ve Pozisyon (Derin Duyu) Kaybı", "Derin Duyu Kaybı (ML)", "Duyu", "Medial lemniskus tutulumu (Dejerine / Benedikt).", listOf("medulla_medial_l", "midbrain_tegmentum_l"), listOf("va_l", "pca_l"), 4),
        NeurologicalFindingSpec("dysarthria_dysphagia", "Disfaji ve Ses Kısıklığı (Nukleus Ambiguus)", "Disfaji / Disfoni", "Beyin Sapı", "Yutma güçlüğü ve öğürme refleksi kaybı.", listOf("medulla_lat_l", "pons_ventral"), listOf("pica_l", "basilar"), 4),
        NeurologicalFindingSpec("ipsi_horner", "İpsilateral Horner Sendromu", "Horner Sendromu", "Beyin Sapı", "Aynı taraf pitoz, miyozis ve anhidroz.", listOf("medulla_lat_l"), listOf("pica_l"), 4),
        NeurologicalFindingSpec("cn3_palsy_diplopia", "İpsilateral 3. KS Felci (Pitoz + Diplopi)", "3. KS Felci (Weber)", "Beyin Sapı", "Pitoz, midriyazis, dışa-aşağı bakış.", listOf("midbrain_l", "midbrain_tegmentum_l"), listOf("pca_l"), 5),
        NeurologicalFindingSpec("contra_rubral_tremor_ataxia", "Kontralateral Rubral Tremor / Hemiataksi", "Rubral Tremor / Ataksi", "Beyin Sapı", "Nukleus ruber ve süperior serebellar pedinkül tutulumu (Benedikt / Claude).", listOf("midbrain_tegmentum_l"), listOf("pca_l"), 5),
        NeurologicalFindingSpec("parinaud_upward_gaze", "Yukarı Bakış Felci + Işık-Yakın Disosiyasyonu", "Yukarı Bakış (Parinaud)", "Beyin Sapı", "Dorsal mezensefalon (pretektal) tutulumu.", listOf("midbrain_dorsal"), listOf("pca_l"), 5),
        NeurologicalFindingSpec("ipsi_cn6_abducens", "İpsilateral 6. KS (Abdusens) Felci / Diplopi", "6. KS Felci", "Beyin Sapı", "Kaudal ventral ponsta dışa bakış kısıtlılığı (Millard-Gubler / Raymond).", listOf("pons_caudal_ventral_l"), listOf("basilar"), 5),
        NeurologicalFindingSpec("ipsi_facial_palsy_only", "İpsilateral Periferik 7. KS Yüz Felci (İşitme Korunmuş)", "İpsilateral 7. KS", "Beyin Sapı", "Pons içi 7. KS fasikülü (Millard-Gubler / Foville).", listOf("pons_caudal_ventral_l", "pons_dorsal_tegmentum_l"), listOf("basilar"), 4),
        NeurologicalFindingSpec("ipsi_horizontal_gaze_palsy", "İpsilateral Yatay Bakış Felci (PPRF — Foville)", "Yatay Bakış Felci", "Beyin Sapı", "Gözler lezyondan uzağa (hemipareziye) bakar.", listOf("pons_dorsal_tegmentum_l"), listOf("basilar"), 5),
        NeurologicalFindingSpec("one_and_a_half_syndrome", "Bir Buçuk (One-and-a-Half) Sendromu", "Bir Buçuk Sendromu", "Beyin Sapı", "İpsi. yatay bakış felci + ipsi. INO (PPRF + MLF).", listOf("pons_dorsal_tegmentum_l"), listOf("basilar"), 5),
        NeurologicalFindingSpec("ipsi_facial_hearing", "İpsilateral Yüz Felci + Ani İşitme Kaybı", "7. & 8. KS (AICA)", "Beyin Sapı", "Periferik tip fasiyal paralizi ve ani sensörinöral işitme kaybı.", listOf("pons_lat_l"), listOf("aica_l"), 5),
        NeurologicalFindingSpec("ipsi_cn12_tongue", "İpsilateral 12. KS Felci — Dilin Lezyona Sapması", "12. KS (Dejerine)", "Beyin Sapı", "Medial medullada hipoglossus tutulumu.", listOf("medulla_medial_l"), listOf("va_l"), 5),
        NeurologicalFindingSpec("ipsi_ataxia_vertigo", "İpsilateral Ataksi, Dismetri ve Vertigo", "Ataksi / Vertigo", "Serebellar", "Parmak-burun bozukluğu, baş dönmesi ve nistagmus.", listOf("cerebellum_l", "medulla_lat_l", "pons_lat_l"), listOf("sca_l", "pica_l", "aica_l"), 3),
        NeurologicalFindingSpec("hemineglect_l", "Sol Hemineglekt (Yarı Uzay İhmali)", "Sol Hemineglekt", "Kognitif", "Sol yarı alanı fark etmeme ve felci inkar (anozognozi).", listOf("parietal_neglect_r"), listOf("mca_m1_r"), 5),
        NeurologicalFindingSpec("abulia_personality", "Abuli, Apati ve Yakalama Refleksi", "Abuli / Apati", "Kognitif", "Hareket başlatma güçlüğü ve frontal davranış değişikliği.", listOf("prefrontal_l"), listOf("aca_l"), 4),
        NeurologicalFindingSpec("urinary_incontinence", "Üriner İnkontinans", "Üriner İnkontinans", "Kognitif", "Medial frontal kortikal miksiyon inhibisyonu kaybı.", listOf("motor_leg_l", "prefrontal_l"), listOf("aca_l"), 3)
    )

    val syndromes: List<VascularSyndromeSpec> = listOf(
        VascularSyndromeSpec("mca_m1_syndrome", "Dominant Sol MCA Ana Gövde (M1) Sendromu", "mca_m1_l", "Sol MCA (M1)", CirculationGroup.ANTERIOR, listOf("Lateral frontal-parietal-temporal korteks", "Broca ve Wernicke alanları", "İnternal kapsül"), listOf("Global afazi", "Kontralateral yüz-kol baskın ağır hemipleji", "Sola göz deviasyonu"), listOf("broca_aphasia", "wernicke_aphasia", "contra_face_arm_weakness", "gaze_deviation"), "Malign ödem riski nedeniyle acil trombektomi adayıdır.", "Kritik"),
        VascularSyndromeSpec("mca_sup_syndrome", "Sol MCA Süperior Divizyon Sendromu", "mca_sup_l", "Sol MCA Süperior", CirculationGroup.ANTERIOR, listOf("Broca alanı (BA 44-45)", "Presentral yüz-kol motor korteksi"), listOf("Broca (tutuk) afazisi", "Sağ yüz ve kol hemiparezisi", "Geçici bakış deviasyonu"), listOf("broca_aphasia", "contra_face_arm_weakness", "gaze_deviation"), "Anlama korunmuştur; görme alanı defekti genellikle yoktur.", "Yüksek"),
        VascularSyndromeSpec("mca_inf_syndrome", "Sol MCA İnferior Divizyon Sendromu", "mca_inf_l", "Sol MCA İnferior", CirculationGroup.ANTERIOR, listOf("Wernicke alanı (BA 22)", "Angular girus ve Meyer halkası"), listOf("Wernicke (akıcı) afazisi", "Sağ üst kuadrantanopsi", "Belirgin motor felç olmaması"), listOf("wernicke_aphasia", "quadrantanopia_sup"), "Motor felç olmadığı için psikiyatrik konfüzyonla karıştırılmamalıdır.", "Yüksek"),
        VascularSyndromeSpec("mca_r_syndrome", "Nondominant Sağ MCA Sendromu", "mca_m1_r", "Sağ MCA (M1)", CirculationGroup.ANTERIOR, listOf("Sağ posterior parietal korteks", "Sağ primer motor korteks"), listOf("Sol hemineglekt ve anozognozi", "Sol yüz-kol ağırlıklı hemiparezi"), listOf("hemineglect_l"), "Saat çizme testi sol yarı uzay ihmalini net ortaya koyar.", "Yüksek"),
        VascularSyndromeSpec("aca_syndrome", "Anterior Serebral Arter (ACA) Sendromu", "aca_l", "Sol ACA", CirculationGroup.ANTERIOR, listOf("Parasantral lobül", "Medial prefrontal ve singulat korteks"), listOf("Kontralateral bacak hemiparezisi", "Abuli ve kişilik değişikliği", "Üriner inkontinans"), listOf("contra_leg_weakness", "abulia_personality", "urinary_incontinence"), "Bacak homunkulusu medial yüzeyde olduğundan bacak tutulumu baskındır.", "Orta-Yüksek"),
        VascularSyndromeSpec("ica_syndrome", "İnternal Karotid Arter (İKA) Sendromu", "ica_l", "Sol İKA", CirculationGroup.ANTERIOR, listOf("Sol MCA + ACA alanları", "Sol retina (oftalmik arter)"), listOf("Amaurosis fugax (geçici körlük)", "Ağır sağ hemipleji ve global afazi"), listOf("contra_face_arm_weakness", "contra_leg_weakness", "broca_aphasia"), "Geçici monoküler körlük + kontralateral güçsüzlük karotid stenozunu gösterir.", "Kritik"),
        VascularSyndromeSpec("lacunar_syndrome", "Lentikülostriat Laküner İnme", "lsa_l", "Sol Lentikülostriat", CirculationGroup.PERFORATING, listOf("İnternal kapsül arka bacağı", "Putamen"), listOf("Yüz, kol ve bacakta eşit saf motor hemiparezi", "Afazi ve ihmal YOKTUR"), listOf("pure_motor_hemiparesis"), "Kortikal bulguların yokluğu derin kapsüler yerleşimi doğrular.", "Orta-Yüksek"),
        VascularSyndromeSpec("pca_syndrome", "Posterior Serebral Arter (PCA) Sendromu", "pca_l", "Sol PCA", CirculationGroup.POSTERIOR, listOf("Primer görsel korteks (kalkarin)", "Talamus ve splenium"), listOf("Makula korunmuş sağ homonim hemianopsi", "Agrafisiz aleksi", "Talamik duyu kaybı"), listOf("homonymous_hemianopia", "alexia_without_agraphia"), "Maküla MCA uç dallarından ikili beslenme alabildiği için korunabilir.", "Yüksek"),
        VascularSyndromeSpec("weber_syndrome", "Weber Sendromu (Ventral Mezensefalon)", "pca_l", "PCA P1 Paramadyan", CirculationGroup.POSTERIOR, listOf("Serebral pedinkül (kortikospinal yol)", "İpsilateral 3. KS fasikülleri"), listOf("İpsilateral 3. KS felci (pitoz, midriyazis, diplopi)", "Kontralateral hemiparezi"), listOf("cn3_palsy_diplopia", "contra_face_arm_weakness"), "3. KS lezyon tarafını, hemiparezi karşı tarafı gösterir.", "Yüksek"),
        VascularSyndromeSpec("benedikt_syndrome", "Benedikt Sendromu (Mezensefalon Tegmentumu)", "pca_l", "PCA P1 Paramadyan", CirculationGroup.POSTERIOR, listOf("3. KS fasikülleri", "Nukleus ruber ve medial lemniskus"), listOf("İpsilateral 3. KS felci", "Kontralateral rubral (Holmes) tremoru ve koreoatetoz", "Kontralateral derin duyu kaybı"), listOf("cn3_palsy_diplopia", "contra_rubral_tremor_ataxia", "contra_vib_prop_loss"), "Weber'den farkı istemsiz hareketler ve derin duyu kaybıdır.", "Yüksek"),
        VascularSyndromeSpec("claude_syndrome", "Claude Sendromu (Dorsal-Paramadyan Mezensefalon)", "pca_l", "PCA P1 Paramadyan", CirculationGroup.POSTERIOR, listOf("3. KS fasikülleri", "Nukleus ruber ve süperior serebellar pedinkül"), listOf("İpsilateral 3. KS felci", "Kontralateral serebellar hemiataksi", "Hemiparezi YOKTUR"), listOf("cn3_palsy_diplopia", "contra_rubral_tremor_ataxia"), "Hemiparezi olmadan 3. KS + kontralateral ataksi Claude'u tanımlar.", "Orta-Yüksek"),
        VascularSyndromeSpec("parinaud_syndrome", "Parinaud Sendromu (Dorsal Mezensefalon)", "pca_l", "PCA Koroidal / Tektal", CirculationGroup.POSTERIOR, listOf("Süperior kollikulus ve posterior komissür", "Pretektal dikey bakış merkezi"), listOf("Yukarı bakış felci", "Işık-yakın disosiyasyonu", "Konverjans-retraksiyon nistagmusu ve Collier işareti"), listOf("parinaud_upward_gaze"), "Pineal bölge basısı ve hidrosefali de MR ile dışlanmalıdır.", "Yüksek"),
        VascularSyndromeSpec("top_of_basilar_syndrome", "Baziler Tepe (Top of the Basilar) Sendromu", "basilar", "Distal Baziler Arter", CirculationGroup.POSTERIOR, listOf("Rostral mezensefalon", "Bilateral paramadyan talamus", "Oksipital korteks"), listOf("Ani somnolans, deliryum veya koma", "Dikey bakış felci ve pupil bozuklukları", "Pedinküler halüsinozis ve hemianopsi"), listOf("parinaud_upward_gaze", "cn3_palsy_diplopia", "homonymous_hemianopia"), "Belirgin motor felç olmadan bilinç değişikliği ile başvurabilir.", "Kritik"),
        VascularSyndromeSpec("basilar_syndrome", "Baziler Arter / Locked-in Sendromu (Ventral Pons)", "basilar", "Baziler Arter", CirculationGroup.POSTERIOR, listOf("Bilateral ventral pons", "Yatay bakış merkezleri"), listOf("Kuadripleji ve anartri", "Bilinç ve dikey göz hareketi korunmuş"), listOf("quadriplegia_locked_in", "dysarthria_dysphagia"), "BT'de hiperdens baziler arter işareti acil trombektomi uyarısıdır.", "Kritik"),
        VascularSyndromeSpec("millard_gubler_syndrome", "Millard-Gubler Sendromu (Ventral Kaudal Pons)", "basilar", "Baziler Kaudal Paramadyan", CirculationGroup.POSTERIOR, listOf("Ventral kaudal pons kortikospinal yolu", "6. ve 7. KS fasikülleri"), listOf("İpsilateral 6. KS (dışa bakış) felci", "İpsilateral periferik 7. KS yüz felci", "Kontralateral hemiparezi"), listOf("ipsi_cn6_abducens", "ipsi_facial_palsy_only", "contra_face_arm_weakness"), "Klasik pons çapraz sendromu: İpsi 6.+7. KS + kontra hemiparezi.", "Yüksek"),
        VascularSyndromeSpec("foville_syndrome", "Foville Sendromu (İnferior Medial Pons)", "basilar", "Baziler Paramadyan", CirculationGroup.POSTERIOR, listOf("PPRF / 6. KS çekirdeği", "7. KS ve kortikospinal yol"), listOf("İpsilateral yatay bakış felci (gözler hemipareziye bakar)", "İpsilateral 7. KS yüz felci", "Kontralateral hemiparezi"), listOf("ipsi_horizontal_gaze_palsy", "ipsi_facial_palsy_only", "contra_face_arm_weakness"), "Pons inmesinde gözler lezyondan uzağa, felçli tarafa bakar.", "Yüksek"),
        VascularSyndromeSpec("raymond_syndrome", "Raymond Sendromu (Ventromedial Kaudal Pons)", "basilar", "Baziler Paramadyan", CirculationGroup.POSTERIOR, listOf("Kaudal ventral pons (6. KS + piramidal yol)", "7. KS korunmuştur"), listOf("İpsilateral 6. KS felci ve diplopi", "Kontralateral hemiparezi", "Periferik yüz felci YOKTUR"), listOf("ipsi_cn6_abducens", "contra_face_arm_weakness"), "7. KS korunmasıyla Millard-Gubler'den ayrılır.", "Orta-Yüksek"),
        VascularSyndromeSpec("one_and_a_half_syndrome", "Bir Buçuk (One-and-a-Half) Sendromu", "basilar", "Baziler Dorsal Paramadyan", CirculationGroup.POSTERIOR, listOf("Dorsal pontin tegmentum (PPRF + MLF)"), listOf("İpsilateral tam yatay bakış felci", "İpsilateral gözde adduksiyon kaybı (INO)", "Yalnızca karşı göz dışa bakabilir"), listOf("one_and_a_half_syndrome", "ipsi_horizontal_gaze_palsy"), "7. KS eşlik ederse Sekiz Buçuk (8.5) Sendromu adını alır.", "Orta-Yüksek"),
        VascularSyndromeSpec("aica_syndrome", "Lateral Pontin (AICA / Marie-Foix) Sendromu", "aica_l", "Sol AICA", CirculationGroup.POSTERIOR, listOf("Lateral alt pons (7. ve 8. KS)", "İç kulak ve orta serebellar pedinkül"), listOf("İpsilateral periferik yüz felci", "Ani işitme kaybı ve vertigo", "İpsilateral ataksi"), listOf("ipsi_facial_hearing", "ipsi_ataxia_vertigo"), "7. ve 8. kraniyal sinir tutulumu AICA'yı Wallenberg'den ayırır.", "Orta-Yüksek"),
        VascularSyndromeSpec("dejerine_syndrome", "Dejerine Sendromu (Medial Medüller Sendrom)", "va_l", "Anterior Spinal / Sol VA", CirculationGroup.POSTERIOR, listOf("İpsilateral 12. KS (hipoglossus)", "Medüller piramit ve medial lemniskus"), listOf("İpsilateral dil felci (dil lezyona sapar)", "Kontralateral yüzün korunduğu hemiparezi", "Kontralateral vibrasyon ve pozisyon kaybı"), listOf("ipsi_cn12_tongue", "contra_body_hemiparesis_face_spared", "contra_vib_prop_loss"), "Wallenberg'in ayna görüntüsüdür: hemiparezi + 12. KS vardır.", "Yüksek"),
        VascularSyndromeSpec("wallenberg_syndrome", "Wallenberg (Lateral Medüller) Sendromu", "pica_l", "Sol PICA", CirculationGroup.POSTERIOR, listOf("Lateral medulla", "Nukleus ambiguus ve sempatik yollar"), listOf("Disfaji ve ses kısıklığı", "İpsilateral Horner sendromu", "Çapraz ağrı-ısı kaybı ve ataksi"), listOf("dysarthria_dysphagia", "ipsi_horner", "crossed_pain_temp", "ipsi_ataxia_vertigo"), "Piramidal yol korunduğu için ekstremite felci görülmez.", "Yüksek"),
        VascularSyndromeSpec("babinski_nageotte_syndrome", "Babinski-Nageotte Sendromu (Hemimedüller)", "va_l", "İntrakraniyal Vertebral Arter", CirculationGroup.POSTERIOR, listOf("Lateral medulla + medial medulla birlikte"), listOf("Wallenberg bulguları (Horner, ataksi, çapraz ağrı-ısı)", "Kontralateral hemiparezi ve derin duyu kaybı"), listOf("ipsi_horner", "crossed_pain_temp", "ipsi_ataxia_vertigo", "contra_body_hemiparesis_face_spared"), "Wallenberg'e hemiparezi ekleniyorsa vertebral diseksiyon araştırılmalıdır.", "Kritik"),
        VascularSyndromeSpec("sca_syndrome", "Süperior Serebellar Arter (SCA) Sendromu", "sca_l", "Sol SCA", CirculationGroup.POSTERIOR, listOf("Süperior serebellum ve dentat nukleus", "Süperior serebellar pedinkül"), listOf("Şiddetli ipsilateral ekstremite ataksisi", "Dismetri ve intansiyonel tremor"), listOf("ipsi_ataxia_vertigo"), "Geniş serebellar infarktlarda hidrosefali açısından yakın takip gerekir.", "Orta-Yüksek")
    )

    fun computeDownstreamOccluded(directOccluded: Set<String>): Set<String> {
        val map = arteries.associateBy { it.id }
        val downstream = mutableSetOf<String>()
        val queue = ArrayDeque<String>()
        directOccluded.forEach { queue.addLast(it) }
        while (queue.isNotEmpty()) {
            val cur = queue.removeFirst()
            val art = map[cur] ?: continue
            for (child in art.downstreamIds) {
                if (downstream.add(child)) {
                    queue.addLast(child)
                }
            }
        }
        return downstream
    }

    fun localizeFindings(selectedFindingIds: Set<String>): List<LocalizationResult> {
        if (selectedFindingIds.isEmpty()) return emptyList()
        val chosen = findings.filter { it.id in selectedFindingIds }
        val arteryMap = arteries.associateBy { it.id }
        val syndromeMap = syndromes.associateBy { it.id }

        val raw = mutableListOf<Pair<Double, LocalizationResult>>()

        for (region in regions) {
            val art = arteryMap[region.primaryArteryId] ?: continue
            var score = 0.0
            var matched = 0
            for (f in chosen) {
                val direct = region.id in f.regionIds || f.id in region.findingIds
                val artMatch = region.primaryArteryId in f.arteryIds
                if (direct) {
                    score += f.weight * 2.2
                    matched++
                } else if (artMatch) {
                    score += f.weight * 0.9
                    matched++
                }
            }
            if (matched > 0) {
                val bonus = if (matched > 1) matched * 2.5 else 0.0
                val total = score + bonus
                raw.add(
                    total to LocalizationResult(
                        region = region,
                        artery = art,
                        syndrome = syndromeMap[art.syndromeId],
                        matchedCount = matched,
                        totalSelected = chosen.size,
                        confidencePercent = 0
                    )
                )
            }
        }

        raw.sortWith(compareByDescending<Pair<Double, LocalizationResult>> { it.second.matchedCount }.thenByDescending { it.first })
        val topScore = raw.firstOrNull()?.first?.coerceAtLeast(1.0) ?: 1.0

        return raw.take(4).map { (sc, res) ->
            val ratio = res.matchedCount.toDouble() / res.totalSelected.coerceAtLeast(1)
            val conf = ((sc / topScore) * 55.0 + ratio * 43.0).toInt().coerceIn(20, 98)
            res.copy(confidencePercent = conf)
        }
    }
}
