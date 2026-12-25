import { ArteryId, TerritoryId } from './neurovascularData';

export type ImagingModality = 'dwi';

export type AxialSliceLevelId =
  | 'high_convexity'
  | 'centrum_semiovale'
  | 'corona_radiata'
  | 'basal_ganglia'
  | 'thalamus_capsular'
  | 'temporal_basal'
  | 'midbrain'
  | 'upper_pons'
  | 'lower_pons'
  | 'medulla';

export interface AxialSliceLevel {
  id: AxialSliceLevelId;
  name: string;
  shortName: string;
  group: 'supratentorial' | 'brainstem';
  anatomicalLandmark: string;
  zHeightMm: string;
}

export interface SliceLesionZone {
  id: string;
  territoryId: TerritoryId;
  arteryId: ArteryId;
  regionId: string;
  syndromeId: string;
  side: 'Sol' | 'Sağ' | 'Orta Hat';
  shortLabel: string;
  label: string;
  sliceLevel: AxialSliceLevelId;
  /** SVG path in 360x360 axial radiological coordinates (Viewer Left = Patient Right, Viewer Right = Patient Left) */
  path: string;
  /** Label anchor [x, y] on the axial SVG slice */
  labelPos: [number, number];
  dwiSign: string;
  adcSign: string;
  flairSign: string;
  timeWindowNote: string;
}

export const IMAGING_MODALITIES: {
  id: ImagingModality;
  label: string;
  fullName: string;
  acuteSensitivity: string;
}[] = [
  {
    id: 'dwi',
    label: 'MR',
    fullName: 'Difüzyon MR',
    acuteSensitivity: 'Akut iskemide parlak hiperintens difüzyon kısıtlanması',
  },
];

export const AXIAL_SLICE_LEVELS: AxialSliceLevel[] = [
  {
    id: 'high_convexity',
    name: '1. Yüksek Kortikal Konveksite & Parasantral',
    shortName: 'Yüksek Konveksite',
    group: 'supratentorial',
    anatomicalLandmark: 'Parasantral Lobül (Bacak) · Presentral El Düğümü · Süperior Parietal Lobül',
    zHeightMm: '+52 mm',
  },
  {
    id: 'centrum_semiovale',
    name: '2. Sentrum Semiovale & Derin Ak Madde',
    shortName: 'Sentrum Semiovale',
    group: 'supratentorial',
    anatomicalLandmark: 'Derin Subkortikal Beyaz Cevher · ACA-MCA Sınır Zonu · Premotor & Parietal Korteks',
    zHeightMm: '+38 mm',
  },
  {
    id: 'corona_radiata',
    name: '3. Korona Radiata & Ventrikül Gövdesi',
    shortName: 'Korona Radiata',
    group: 'supratentorial',
    anatomicalLandmark: 'Lateral Ventrikül Gövdeleri · Korpus Kallozum · Broca · Angular Girus · Derin Ak Madde',
    zHeightMm: '+26 mm',
  },
  {
    id: 'basal_ganglia',
    name: '4. Bazal Gangliyonlar & İnternal Kapsül',
    shortName: 'Bazal Gangliyonlar',
    group: 'supratentorial',
    anatomicalLandmark: 'Kaudat Başı · Putamen / Globus Pallidus · İnternal Kapsül · İnsula · Talamus Üstü · Kalkarin',
    zHeightMm: '+14 mm',
  },
  {
    id: 'thalamus_capsular',
    name: '5. Talamus, Arka Kapsül & İnsula Tabanı',
    shortName: 'Talamus & Kapsül',
    group: 'supratentorial',
    anatomicalLandmark: 'Talamus (VPL/VPM) · Arka Kapsül · Wernicke / Operkulum · Primer Görme (Kalkarin)',
    zHeightMm: '+4 mm',
  },
  {
    id: 'temporal_basal',
    name: '6. Temporal Lob, Hipokampus & Bazal Frontal',
    shortName: 'Temporal & Hipokampus',
    group: 'supratentorial',
    anatomicalLandmark: 'Hipokampus · Parahipokampal & Fusiform Girus · Lateral Temporal · Orbitofrontal Korteks',
    zHeightMm: '-4 mm',
  },
  {
    id: 'midbrain',
    name: '7. Mezensefalon (Orta Beyin) & Üst Serebellum',
    shortName: 'Mezensefalon',
    group: 'brainstem',
    anatomicalLandmark: 'Krus Serebri · Substantia Nigra · Nukleus Ruber · 3. KS · Tektum (Kollikulus)',
    zHeightMm: '-12 mm',
  },
  {
    id: 'upper_pons',
    name: '8. Üst / Orta Pons & Pontin Tegmentum',
    shortName: 'Üst / Orta Pons',
    group: 'brainstem',
    anatomicalLandmark: 'Basis Pontis · PPRF & MLF · 4. Ventrikül · Süperior Serebellar Pedinkül · Baziler Arter',
    zHeightMm: '-22 mm',
  },
  {
    id: 'lower_pons',
    name: '9. Alt (Kaudal) Pons & Pontoserebellar Köşe',
    shortName: 'Alt Pons / CPA',
    group: 'brainstem',
    anatomicalLandmark: 'Kaudal Basis Pontis · 6. & 7. KS Çıkışı · 7-8. KS (CPA) · Orta Serebellar Pedinkül',
    zHeightMm: '-30 mm',
  },
  {
    id: 'medulla',
    name: '10. Medulla Oblongata (Bulbus) & İnferior Serebellum',
    shortName: 'Medulla (Bulbus)',
    group: 'brainstem',
    anatomicalLandmark: 'Piramitler · İnferior Oliva · 12. KS · Retro-Olivar Lateral Medulla · Vertebral Arterler',
    zHeightMm: '-42 mm',
  },
];

/**
 * Axial radiological convention:
 * - Top = Anterior (Frontal)
 * - Bottom = Posterior (Occipital)
 * - Viewer RIGHT (x > 180) = Patient LEFT (Sol Hemisfer)
 * - Viewer LEFT (x < 180) = Patient RIGHT (Sağ Hemisfer)
 */
export const SLICE_LESION_ZONES: SliceLesionZone[] = [
  // =========================================================================
  // 1. HIGH CONVEXITY LEVEL (+52 mm)
  // =========================================================================
  {
    id: 'hc_aca_l',
    territoryId: 'aca_l',
    arteryId: 'aca_l',
    regionId: 'motor_leg_l',
    syndromeId: 'aca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol ACA',
    label: 'Sol ACA — Medial Frontal / Parasantral Lobül',
    sliceLevel: 'high_convexity',
    path: 'M 183 62 C 204 62, 224 72, 228 96 L 222 204 C 216 220, 200 226, 183 226 Z',
    labelPos: [204, 148],
    dwiSign: 'Sol parasagittal frontal lob ve parasantral lobülde parlak hiperintens difüzyon kısıtlanması.',
    adcSign: 'Sol medial frontal korteks boyunca belirgin düşük ADC (koyu hipointens) sinyal.',
    flairSign: 'Sol interhemisferik kortikal şeritte hiperintensite ve sulkal silinme.',
    timeWindowNote: 'ACA sulama alanı kortikal infarktı; sağ bacak motor korteksi yüksek konveksitede net görülür.',
  },
  {
    id: 'hc_aca_r',
    territoryId: 'aca_r',
    arteryId: 'aca_r',
    regionId: 'motor_leg_l',
    syndromeId: 'aca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ ACA',
    label: 'Sağ ACA — Medial Frontal / Parasantral Lobül',
    sliceLevel: 'high_convexity',
    path: 'M 177 62 C 156 62, 136 72, 132 96 L 138 204 C 144 220, 160 226, 177 226 Z',
    labelPos: [156, 148],
    dwiSign: 'Sağ parasagittal frontal lobda hiperintens difüzyon kısıtlanması.',
    adcSign: 'Sağ medial frontal alanda karşılık gelen hipointens ADC.',
    flairSign: 'Sağ parasagittal kortekste T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ ACA sulama alanı infarktı; sol bacak ağırlıklı güçsüzlük oluşturur.',
  },
  {
    id: 'hc_mca_sup_l',
    territoryId: 'mca_sup_l',
    arteryId: 'mca_sup_l',
    regionId: 'motor_face_arm_l',
    syndromeId: 'mca_sup_syndrome',
    side: 'Sol',
    shortLabel: 'Sol MCA Süp.',
    label: 'Sol MCA Süperior — Presentral El/Kol Motor Korteksi',
    sliceLevel: 'high_convexity',
    path: 'M 228 86 C 266 100, 294 138, 296 184 C 296 198, 286 206, 266 206 L 228 196 C 224 156, 224 120, 228 86 Z',
    labelPos: [262, 154],
    dwiSign: 'Sol presentral motor el düğümü ("omega sign") ve postsentral kortekste parlak DWI hiperintensitesi.',
    adcSign: 'Sol lateral frontal-motor kortekste keskin koyu ADC düşüşü.',
    flairSign: 'Sol frontal-parietal kortikal kalınlaşma ve subakut FLAIR hiperintensitesi.',
    timeWindowNote: 'Yüksek konveksitede sağ el ve üst ekstremite motor alanı etkilenir.',
  },
  {
    id: 'hc_mca_sup_r',
    territoryId: 'mca_sup_r',
    arteryId: 'mca_sup_r',
    regionId: 'motor_face_arm_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ MCA Süp.',
    label: 'Sağ MCA Süperior — Presentral El/Kol Motor Korteksi',
    sliceLevel: 'high_convexity',
    path: 'M 132 86 C 94 100, 66 138, 64 184 C 64 198, 74 206, 94 206 L 132 196 C 136 156, 136 120, 132 86 Z',
    labelPos: [98, 154],
    dwiSign: 'Sağ lateral frontal ve presentral motor kortekste parlak DWI difüzyon kısıtlanması.',
    adcSign: 'Sağ lateral frontal kortekste keskin koyu ADC düşüşü.',
    flairSign: 'Sağ frontal-parietal kortekste subakut FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ presentral motor şerit tutulumu sol yüz-kol ağırlıklı güçsüzlük ile koreledir.',
  },
  {
    id: 'hc_mca_inf_l',
    territoryId: 'mca_inf_l',
    arteryId: 'mca_inf_l',
    regionId: 'angular_l',
    syndromeId: 'mca_inf_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Parietal',
    label: 'Sol Süperior / İnferior Parietal Konveksite (MCA İnf.)',
    sliceLevel: 'high_convexity',
    path: 'M 228 210 L 292 210 C 284 256, 252 292, 206 300 L 194 234 C 210 230, 222 222, 228 210 Z',
    labelPos: [248, 254],
    dwiSign: 'Sol yüksek parietal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sol parietal kortikal şeritte koyu ADC.',
    flairSign: 'Sol parietal sulkuslarda silinme ve FLAIR sinyal artışı.',
    timeWindowNote: 'Kortikal duyu (grafestezi, stereognozi) ve praksi bozuklukları gelişir.',
  },
  {
    id: 'hc_mca_inf_r',
    territoryId: 'mca_inf_r',
    arteryId: 'mca_inf_r',
    regionId: 'parietal_neglect_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Parietal',
    label: 'Sağ Parietal Konveksite — Uzaysal Dikkat (MCA İnf.)',
    sliceLevel: 'high_convexity',
    path: 'M 132 210 L 68 210 C 76 256, 108 292, 154 300 L 166 234 C 150 230, 138 222, 132 210 Z',
    labelPos: [112, 254],
    dwiSign: 'Sağ yüksek parietal kortekste parlak DWI difüzyon kısıtlanması.',
    adcSign: 'Sağ parietal konveksitede koyu ADC.',
    flairSign: 'Sağ parietal kortekste FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol uzaysal ihmal ve konstrüksiyonel apraksi ile ilişkilidir.',
  },

  // =========================================================================
  // 2. CENTRUM SEMIOVALE & DEEP WHITE MATTER LEVEL (+38 mm)
  // =========================================================================
  {
    id: 'cs_aca_l',
    territoryId: 'aca_l',
    arteryId: 'aca_l',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol ACA',
    label: 'Sol ACA — Süperior Frontal & Singulat Korteks',
    sliceLevel: 'centrum_semiovale',
    path: 'M 183 58 C 204 60, 220 70, 222 92 L 214 218 C 204 226, 192 228, 183 228 Z',
    labelPos: [201, 140],
    dwiSign: 'Sol medial frontal korteks ve singulat girusta parlak DWI kısıtlanması.',
    adcSign: 'Sol parasagittal frontal alanda keskin koyu ADC.',
    flairSign: 'Sol medial frontal şeritte FLAIR sinyal artışı.',
    timeWindowNote: 'Süplementer motor alan ve medial frontal tutulumu abuli ve sağ bacak parezisi yapar.',
  },
  {
    id: 'cs_aca_r',
    territoryId: 'aca_r',
    arteryId: 'aca_r',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ ACA',
    label: 'Sağ ACA — Süperior Frontal & Singulat Korteks',
    sliceLevel: 'centrum_semiovale',
    path: 'M 177 58 C 156 60, 140 70, 138 92 L 146 218 C 156 226, 168 228, 177 228 Z',
    labelPos: [159, 140],
    dwiSign: 'Sağ medial frontal ve singulat kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sağ parasagittal kortekste koyu ADC.',
    flairSign: 'Sağ medial frontal alanda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ ACA alanı; sol alt ekstremite ağırlıklı güçsüzlük oluşturur.',
  },
  {
    id: 'cs_wm_l',
    territoryId: 'centrum_wm_l',
    arteryId: 'ica_l',
    regionId: 'motor_face_arm_l',
    syndromeId: 'ica_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Derin Sınır Zonu',
    label: 'Sol Sentrum Semiovale — Derin Ak Madde / Sınır Zonu (İKA)',
    sliceLevel: 'centrum_semiovale',
    path: 'M 222 114 C 238 112, 248 134, 248 178 C 248 214, 236 236, 220 232 C 212 212, 214 142, 222 114 Z',
    labelPos: [232, 176],
    dwiSign: 'Sol sentrum semiovale derin ak maddesinde "tespih tanesi" (string of pearls) dizilimli parlak DWI odakları.',
    adcSign: 'Sol internal sınır zonu derin beyaz cevherinde fokal koyu ADC düşüşleri.',
    flairSign: 'Sol sentrum semiovale derin ak maddesinde subakut FLAIR hiperintens odakları.',
    timeWindowNote: 'İnternal sınır zonu (watershed) infarktları kritik proksimal İKA darlığının/hipoperfüzyonunun en güçlü habercisidir.',
  },
  {
    id: 'cs_wm_r',
    territoryId: 'centrum_wm_r',
    arteryId: 'ica_r',
    regionId: 'motor_face_arm_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Derin Sınır Zonu',
    label: 'Sağ Sentrum Semiovale — Derin Ak Madde / Sınır Zonu (İKA)',
    sliceLevel: 'centrum_semiovale',
    path: 'M 138 114 C 122 112, 112 134, 112 178 C 112 214, 124 236, 140 232 C 148 212, 146 142, 138 114 Z',
    labelPos: [128, 176],
    dwiSign: 'Sağ sentrum semiovale derin beyaz cevherinde lineer/tespih tanesi şeklinde parlak DWI kısıtlanması.',
    adcSign: 'Sağ derin ak maddede düşük ADC odakları.',
    flairSign: 'Sağ internal watershed hattında FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ İKA ciddi stenozu veya hemodinamik hipoperfüzyonla gelişen derin beyaz cevher infarktı.',
  },
  {
    id: 'cs_mca_sup_l',
    territoryId: 'mca_sup_l',
    arteryId: 'mca_sup_l',
    regionId: 'fef_l',
    syndromeId: 'mca_sup_syndrome',
    side: 'Sol',
    shortLabel: 'Sol MCA Süp.',
    label: 'Sol MCA Süperior — Orta/İnferior Frontal & FEF',
    sliceLevel: 'centrum_semiovale',
    path: 'M 228 80 C 270 96, 298 136, 300 184 L 254 184 C 254 146, 246 112, 228 80 Z',
    labelPos: [274, 144],
    dwiSign: 'Sol lateral frontal korteks ve frontal göz alanında (BA 8) parlak DWI kısıtlanması.',
    adcSign: 'Sol dorsolateral frontal kortekste koyu ADC.',
    flairSign: 'Sol frontal kortikal şeritte FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol frontal göz alanı (FEF) hasarı gözlerin lezyon tarafına (sola) konjuge deviasyonunu yapar.',
  },
  {
    id: 'cs_mca_sup_r',
    territoryId: 'mca_sup_r',
    arteryId: 'mca_sup_r',
    regionId: 'motor_face_arm_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ MCA Süp.',
    label: 'Sağ MCA Süperior — Lateral Frontal Korteks',
    sliceLevel: 'centrum_semiovale',
    path: 'M 132 80 C 90 96, 62 136, 60 184 L 106 184 C 106 146, 114 112, 132 80 Z',
    labelPos: [86, 144],
    dwiSign: 'Sağ dorsolateral frontal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sağ lateral frontal kortekste koyu ADC.',
    flairSign: 'Sağ frontal kortekste FLAIR sinyal artışı.',
    timeWindowNote: 'Sol yüz-kol güçsüzlüğü ve sağa zorunlu bakış deviasyonu ile koreledir.',
  },
  {
    id: 'cs_mca_inf_l',
    territoryId: 'mca_inf_l',
    arteryId: 'mca_inf_l',
    regionId: 'angular_l',
    syndromeId: 'mca_inf_syndrome',
    side: 'Sol',
    shortLabel: 'Sol MCA İnf.',
    label: 'Sol MCA İnferior — Supramarjinal & Angular Korteks',
    sliceLevel: 'centrum_semiovale',
    path: 'M 254 190 L 300 190 C 296 242, 268 286, 224 300 L 216 244 C 242 238, 252 216, 254 190 Z',
    labelPos: [264, 246],
    dwiSign: 'Sol inferior parietal lobülde parlak DWI difüzyon kısıtlanması.',
    adcSign: 'Sol parietal kortekste koyu ADC.',
    flairSign: 'Sol posterior parietal kortekste FLAIR hiperintensitesi.',
    timeWindowNote: 'Gerstmann tetradı (agrafi, akalküli, parmak agnozisi, sağ-sol dezoryantasyonu) ile ilişkilidir.',
  },
  {
    id: 'cs_mca_inf_r',
    territoryId: 'mca_inf_r',
    arteryId: 'mca_inf_r',
    regionId: 'parietal_neglect_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ MCA İnf.',
    label: 'Sağ MCA İnferior — Sağ Parietal Dikkat Ağı',
    sliceLevel: 'centrum_semiovale',
    path: 'M 106 190 L 60 190 C 64 242, 92 286, 136 300 L 144 244 C 118 238, 108 216, 106 190 Z',
    labelPos: [96, 246],
    dwiSign: 'Sağ inferior parietal lobülde parlak DWI difüzyon kısıtlanması.',
    adcSign: 'Sağ posterior parietal kortekste koyu ADC.',
    flairSign: 'Sağ parietal lobda FLAIR sinyal artışı.',
    timeWindowNote: 'Sol hemineglekt ve giyinme apraksisi ile karakterizedir.',
  },
  {
    id: 'cs_pca_l',
    territoryId: 'pca_l',
    arteryId: 'pca_l',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol PCA (Parieto-Oksipital)',
    label: 'Sol PCA — Parieto-Oksipital & Prekuneus (Arka Hemisfer)',
    sliceLevel: 'centrum_semiovale',
    path: 'M 183 232 C 198 232, 212 238, 222 252 L 222 300 C 208 306, 194 308, 183 308 Z',
    labelPos: [202, 274],
    dwiSign: 'Sol hemisfer arka medial bölümünde (parieto-oksipital sulkus ve prekuneus) parlak DWI kısıtlanması.',
    adcSign: 'Sol parieto-oksipital korteks ve altındaki ak maddede koyu ADC.',
    flairSign: 'Sol arka medial hemisferde (PCA P3-P4 alanı) FLAIR sinyal artışı.',
    timeWindowNote: 'Sol PCA parieto-oksipital dalı: sağ alt kuadrantanopsi/hemianopsi ve görsel-uzaysal/okuma bozukluğu oluşturur.',
  },
  {
    id: 'cs_pca_r',
    territoryId: 'pca_r',
    arteryId: 'pca_r',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ PCA (Parieto-Oksipital)',
    label: 'Sağ PCA — Parieto-Oksipital & Prekuneus (Arka Hemisfer)',
    sliceLevel: 'centrum_semiovale',
    path: 'M 177 232 C 162 232, 148 238, 138 252 L 138 300 C 152 306, 166 308, 177 308 Z',
    labelPos: [158, 274],
    dwiSign: 'Sağ hemisfer arka medial bölümünde (parieto-oksipital korteks ve prekuneus) parlak DWI kısıtlanması.',
    adcSign: 'Sağ parieto-oksipital alanda koyu ADC düşüşü.',
    flairSign: 'Sağ arka medial hemisferde FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ PCA parieto-oksipital dalı: sol görme yarı alanı defekti ve görsel ihmal/oryantasyon güçlüğü ile seyreder.',
  },

  // =========================================================================
  // 3. CORONA RADIATA & VENTRICLE BODY LEVEL (+26 mm)
  // =========================================================================
  {
    id: 'cr_aca_l',
    territoryId: 'aca_l',
    arteryId: 'aca_l',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol ACA',
    label: 'Sol ACA — Perikallozal / Singulat & Medial Frontal',
    sliceLevel: 'corona_radiata',
    path: 'M 183 58 C 206 60, 224 72, 226 102 L 214 138 C 202 128, 192 124, 183 124 Z',
    labelPos: [204, 96],
    dwiSign: 'Sol perikallozal ve medial frontal kortekste belirgin parlak difüzyon kısıtlanması.',
    adcSign: 'Sol anterior interhemisferik kortekste koyu ADC düşüşü.',
    flairSign: 'Sol medial frontal lob ve korpus kallozum genusu çevresinde FLAIR hiperintensitesi.',
    timeWindowNote: 'Prefrontal ve singulat tutulum abuli, apati ve yakalama refleksi oluşturur.',
  },
  {
    id: 'cr_aca_r',
    territoryId: 'aca_r',
    arteryId: 'aca_r',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ ACA',
    label: 'Sağ ACA — Perikallozal / Singulat & Medial Frontal',
    sliceLevel: 'corona_radiata',
    path: 'M 177 58 C 154 60, 136 72, 134 102 L 146 138 C 158 128, 168 124, 177 124 Z',
    labelPos: [156, 96],
    dwiSign: 'Sağ medial frontal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sağ medial frontal alanda düşük ADC.',
    flairSign: 'Sağ parasagittal kortekste FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ perikallozal alan infarktı.',
  },
  {
    id: 'cr_lsa_l',
    territoryId: 'lsa_l',
    arteryId: 'lsa_l',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Korona Lakün',
    label: 'Sol Derin Korona Radiata — Kortikospinal Laküner Odak (LSA)',
    sliceLevel: 'corona_radiata',
    path: 'M 212 152 C 228 150, 240 162, 240 184 C 238 206, 224 218, 210 212 C 206 194, 206 168, 212 152 Z',
    labelPos: [224, 184],
    dwiSign: 'Sol periventriküler korona radiatada keskin sınırlı küçük parlak laküner DWI kısıtlanması.',
    adcSign: 'Sol korona radiata derin ak maddesinde fokal koyu ADC.',
    flairSign: 'Lateral ventrikül komşuluğunda küçük fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Derin lentikülostriat uç arter tıkanıklığı; kortikal bulgu olmaksızın sağ saf motor hemiparezi yapar.',
  },
  {
    id: 'cr_lsa_r',
    territoryId: 'lsa_r',
    arteryId: 'lsa_r',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Korona Lakün',
    label: 'Sağ Derin Korona Radiata — Kortikospinal Laküner Odak (LSA)',
    sliceLevel: 'corona_radiata',
    path: 'M 148 152 C 132 150, 120 162, 120 184 C 122 206, 136 218, 150 212 C 154 194, 154 168, 148 152 Z',
    labelPos: [136, 184],
    dwiSign: 'Sağ periventriküler korona radiatada parlak laküner DWI odağı.',
    adcSign: 'Sağ derin ak maddede fokal koyu ADC.',
    flairSign: 'Sağ periventriküler beyaz cevherde küçük FLAIR odağı.',
    timeWindowNote: 'Sağ derin korona radiata lakünü; sol saf motor hemiparezi oluşturur.',
  },
  {
    id: 'cr_mca_sup_l',
    territoryId: 'mca_sup_l',
    arteryId: 'mca_sup_l',
    regionId: 'broca_l',
    syndromeId: 'mca_sup_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Broca / MCA Süp.',
    label: 'Sol MCA Süperior — Broca Operkulumu & Lateral Frontal',
    sliceLevel: 'corona_radiata',
    path: 'M 228 84 C 268 100, 296 138, 298 182 L 246 182 C 244 150, 236 118, 228 84 Z',
    labelPos: [268, 142],
    dwiSign: 'Sol frontal operkulumda (Broca alanı) parlak difüzyon kısıtlanması.',
    adcSign: 'Sol Broca alanında keskin koyu ADC.',
    flairSign: 'Sol lateral frontal kortekste sulkal silinme ve FLAIR hiperintensitesi.',
    timeWindowNote: 'Broca afazisi ve sağ yüz-kol hemiparezisi ile klasik korelasyon gösterir.',
  },
  {
    id: 'cr_mca_sup_r',
    territoryId: 'mca_sup_r',
    arteryId: 'mca_sup_r',
    regionId: 'motor_face_arm_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ MCA Süp.',
    label: 'Sağ MCA Süperior — Lateral Frontal Korteks',
    sliceLevel: 'corona_radiata',
    path: 'M 132 84 C 92 100, 64 138, 62 182 L 114 182 C 116 150, 124 118, 132 84 Z',
    labelPos: [92, 142],
    dwiSign: 'Sağ lateral frontal lobda parlak DWI kısıtlanması.',
    adcSign: 'Sağ frontal alanda düşük ADC.',
    flairSign: 'Sağ lateral frontal kortekste T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol yüz-kol ağırlıklı motor defisit ve motor ihmal ile ilişkilidir.',
  },
  {
    id: 'cr_mca_inf_l',
    territoryId: 'mca_inf_l',
    arteryId: 'mca_inf_l',
    regionId: 'angular_l',
    syndromeId: 'mca_inf_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Angular / MCA İnf.',
    label: 'Sol MCA İnferior — Angular & Supramarjinal Girus',
    sliceLevel: 'corona_radiata',
    path: 'M 246 188 L 298 188 C 296 234, 274 270, 242 284 L 228 232 C 238 218, 244 204, 246 188 Z',
    labelPos: [268, 234],
    dwiSign: 'Sol angular ve supramarjinal girusta parlak DWI difüzyon kısıtlanması.',
    adcSign: 'Sol posterior parietal kortekste fokal koyu ADC.',
    flairSign: 'Sol inferior parietal kortekste FLAIR sinyal artışı.',
    timeWindowNote: 'Sol angular girus tutulumu Gerstmann sendromu ve akıcı afazi oluşturur.',
  },
  {
    id: 'cr_mca_inf_r',
    territoryId: 'mca_inf_r',
    arteryId: 'mca_inf_r',
    regionId: 'parietal_neglect_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Parietal / İhmal',
    label: 'Sağ MCA İnferior — Sağ Parietal Uzaysal Dikkat Ağı',
    sliceLevel: 'corona_radiata',
    path: 'M 114 188 L 62 188 C 64 234, 86 270, 118 284 L 132 232 C 122 218, 116 204, 114 188 Z',
    labelPos: [92, 234],
    dwiSign: 'Sağ parietal uzaysal dikkat korteksinde parlak difüzyon kısıtlanması.',
    adcSign: 'Sağ posterior parietal alanda koyu ADC.',
    flairSign: 'Sağ parietal kortekste FLAIR hiperintensitesi.',
    timeWindowNote: 'Belirgin sol hemineglekt (ihmal) ve anozognozi ile karakterizedir.',
  },
  {
    id: 'cr_pca_l',
    territoryId: 'pca_l',
    arteryId: 'pca_l',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol PCA / Splenium',
    label: 'Sol PCA — Parieto-oksipital Korteks & Splenium',
    sliceLevel: 'corona_radiata',
    path: 'M 183 246 C 202 246, 222 254, 236 286 C 220 302, 200 308, 183 308 Z',
    labelPos: [206, 282],
    dwiSign: 'Sol korpus kallozum spleniumu ve parieto-oksipital kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sol splenium ve medial oksipital kortekste koyu ADC.',
    flairSign: 'Sol medial parieto-oksipital lobda FLAIR sinyal artışı.',
    timeWindowNote: 'Sol PCA + splenium tutulumu klasik "agrafisiz aleksi" (yazabilir ama okuyamaz) sendromunu oluşturur.',
  },
  {
    id: 'cr_pca_r',
    territoryId: 'pca_r',
    arteryId: 'pca_r',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ PCA / Splenium',
    label: 'Sağ PCA — Parieto-oksipital Korteks & Splenium',
    sliceLevel: 'corona_radiata',
    path: 'M 177 246 C 158 246, 138 254, 124 286 C 140 302, 160 308, 177 308 Z',
    labelPos: [154, 282],
    dwiSign: 'Sağ parieto-oksipital korteks ve spleniumda parlak DWI kısıtlanması.',
    adcSign: 'Sağ medial oksipital alanda koyu ADC.',
    flairSign: 'Sağ posterior medial kortekste FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol homonim hemianopsi ile koreledir.',
  },

  // =========================================================================
  // 4. BASAL GANGLIA LEVEL (+14 mm)
  // =========================================================================
  {
    id: 'bg_aca_l',
    territoryId: 'aca_l',
    arteryId: 'aca_l',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol ACA (Medial Frontal)',
    label: 'Sol ACA — Medial Frontal Korteks',
    sliceLevel: 'basal_ganglia',
    path: 'M 183 58 C 202 60, 218 68, 224 84 L 204 128 C 196 122, 189 120, 183 120 Z',
    labelPos: [201, 92],
    dwiSign: 'Sol medial frontal lob korteksinde parlak DWI kısıtlanması.',
    adcSign: 'Sol anteromedial frontal kortekste koyu ADC.',
    flairSign: 'Sol medial frontal kortekste FLAIR sinyal artışı.',
    timeWindowNote: 'Sol ACA kortikal medial frontal tutulumu (kaudat başı Heubner arteri ayrı işaretlenebilir).',
  },
  {
    id: 'bg_aca_r',
    territoryId: 'aca_r',
    arteryId: 'aca_r',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ ACA (Medial Frontal)',
    label: 'Sağ ACA — Medial Frontal Korteks',
    sliceLevel: 'basal_ganglia',
    path: 'M 177 58 C 158 60, 142 68, 136 84 L 156 128 C 164 122, 171 120, 177 120 Z',
    labelPos: [159, 92],
    dwiSign: 'Sağ medial frontal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sağ medial frontal alanda düşük ADC.',
    flairSign: 'Sağ parasagittal frontal lobda FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ ACA ön-medial kortikal tutulumu (kaudat başı Heubner arteri ayrı işaretlenebilir).',
  },
  {
    id: 'bg_caudate_l',
    territoryId: 'aca_l',
    arteryId: 'aca_l',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Kaudat Başı (Heubner)',
    label: 'Sol Kaudat Başı & Ön Kapsül — Rekürren Heubner Arteri (ACA)',
    sliceLevel: 'basal_ganglia',
    path: 'M 196 134 C 203 135, 206 142, 205 152 C 204 159, 198 162, 192 160 C 187 156, 186 146, 189 138 C 191 135, 194 134, 196 134 Z',
    labelPos: [196, 148],
    dwiSign: 'Sol kaudat başı ve komşu internal kapsül ön bacağında keskin sınırlı parlak DWI kısıtlanması.',
    adcSign: 'Sol kaudat başında fokal koyu ADC düşüşü.',
    flairSign: 'Sol lateral ventrikül ön boynuzu lateralindeki kaudat başında FLAIR hiperintensitesi.',
    timeWindowNote: 'Rekürren Heubner arteri (ACA A1-A2 perforanı) tıkanıklığı: abuli, davranış/yürütücü işlev değişikliği, dizartri ve hafif sağ yüz-kol güçsüzlüğü yapar.',
  },
  {
    id: 'bg_caudate_r',
    territoryId: 'aca_r',
    arteryId: 'aca_r',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Kaudat Başı (Heubner)',
    label: 'Sağ Kaudat Başı & Ön Kapsül — Rekürren Heubner Arteri (ACA)',
    sliceLevel: 'basal_ganglia',
    path: 'M 164 134 C 157 135, 154 142, 155 152 C 156 159, 162 162, 168 160 C 173 156, 174 146, 171 138 C 169 135, 166 134, 164 134 Z',
    labelPos: [164, 148],
    dwiSign: 'Sağ kaudat başı ve internal kapsül ön bacağında fokal parlak DWI kısıtlanması.',
    adcSign: 'Sağ kaudat başında fokal koyu ADC.',
    flairSign: 'Sağ kaudat başında keskin sınırlı FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ rekürren Heubner arteri (ACA A1-A2 perforanı) tıkanıklığı: abuli, frontal davranış değişikliği ve hafif sol yüz-kol parezisi ile seyreder.',
  },
  {
    id: 'bg_mca_full_l',
    territoryId: 'mca_full_l',
    arteryId: 'mca_sup_l',
    regionId: 'broca_l',
    syndromeId: 'mca_sup_syndrome',
    side: 'Sol',
    shortLabel: 'Sol MCA Kortikal',
    label: 'Sol MCA Kortikal Alan (İnsula & Lateral Korteks)',
    sliceLevel: 'basal_ganglia',
    path: 'M 228 86 C 272 100, 302 142, 302 194 C 302 234, 282 266, 250 278 L 238 220 C 246 196, 246 164, 236 142 L 214 114 Z',
    labelPos: [272, 178],
    dwiSign: 'Sol lateral frontotemporoparietal korteks ve insula şeridinde difüzyon kısıtlanması (derin lentikülostriat alan ayrı işaretlenir).',
    adcSign: 'Sol lateral MCA korteksinde koyu ADC hipointensitesi.',
    flairSign: 'Sol MCA kortikal şeridinde parankimal hiperintensite ve sulkal silinme.',
    timeWindowNote: 'Derin lentikülostriat (putamen/kapsül) tutulumu olmadan yalnızca kortikal MCA alanı distal bifürkasyon / M2 kortikal dal oklüzyonunu gösterir; proksimal M1 kök için derin alan da işaretlenmelidir.',
  },
  {
    id: 'bg_mca_full_r',
    territoryId: 'mca_full_r',
    arteryId: 'mca_sup_r',
    regionId: 'parietal_neglect_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ MCA Kortikal',
    label: 'Sağ MCA Kortikal Alan (İnsula & Lateral Korteks)',
    sliceLevel: 'basal_ganglia',
    path: 'M 132 86 C 88 100, 58 142, 58 194 C 58 234, 78 266, 110 278 L 122 220 C 114 196, 114 164, 124 142 L 146 114 Z',
    labelPos: [88, 178],
    dwiSign: 'Sağ lateral frontoparietal, temporal korteks ve insulada difüzyon kısıtlanması (derin lentikülostriat alan ayrı işaretlenir).',
    adcSign: 'Sağ lateral MCA korteksinde koyu ADC karşılığı.',
    flairSign: 'Sağ hemisfer lateral korteksinde FLAIR hiperintensitesi.',
    timeWindowNote: 'Derin lentikülostriat (putamen/kapsül) tutulumu olmadan yalnızca kortikal MCA alanı distal bifürkasyon / M2 kortikal dal oklüzyonunu gösterir; proksimal M1 kök için derin alan da işaretlenmelidir.',
  },
  {
    id: 'bg_lsa_l',
    territoryId: 'lsa_l',
    arteryId: 'lsa_l',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Putamen / Kapsül',
    label: 'Sol Lentikülostriat — Putamen, Globus Pallidus & İnternal Kapsül',
    sliceLevel: 'basal_ganglia',
    path: 'M 210 156 C 222 154, 238 164, 240 182 C 238 198, 224 206, 212 198 C 208 184, 208 168, 210 156 Z',
    labelPos: [224, 178],
    dwiSign: 'Sol lentiform çekirdek ve internal kapsülde keskin sınırlı parlak laküner hiperintensite.',
    adcSign: 'Aynı odakta küçük koyu hipointens ADC düşüşü.',
    flairSign: 'Subakut dönemde fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Küçük damar hastalığına bağlı derin laküner infarkt (sağ saf motor hemiparezi).',
  },
  {
    id: 'bg_lsa_r',
    territoryId: 'lsa_r',
    arteryId: 'lsa_r',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Putamen / Kapsül',
    label: 'Sağ Lentikülostriat — Putamen, Globus Pallidus & İnternal Kapsül',
    sliceLevel: 'basal_ganglia',
    path: 'M 150 156 C 138 154, 122 164, 120 182 C 122 198, 136 206, 148 198 C 152 184, 152 168, 150 156 Z',
    labelPos: [136, 178],
    dwiSign: 'Sağ putamen ve internal kapsülde parlak laküner difüzyon kısıtlanması.',
    adcSign: 'Sağ derin çekirdeklerde fokal koyu ADC.',
    flairSign: 'Sağ kapsüler küçük fokal hiperintensite.',
    timeWindowNote: 'Sağ lentikülostriat laküner infarkt (sol saf motor hemiparezi).',
  },
  {
    id: 'bg_dch_l',
    territoryId: 'lsa_l',
    arteryId: 'lsa_l',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_dysarthria_clumsy_hand_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Kapsül Genusu (Dizartri-El)',
    label: 'Sol İnternal Kapsül Genusu — Dizartri & Beceriksiz El Lakünü',
    sliceLevel: 'basal_ganglia',
    path: 'M 204 160 C 211 158, 216 163, 214 173 C 209 178, 202 175, 202 167 Z',
    labelPos: [208, 168],
    dwiSign: 'Sol internal kapsül genusu / ön bacak bileşkesinde noktasal parlak laküner DWI kısıtlanması.',
    adcSign: 'Sol kapsül genusunda fokal koyu ADC düşüşü.',
    flairSign: 'İnternal kapsül genusunda sınırlı noktasal FLAIR hiperintensitesi.',
    timeWindowNote: 'Dizartri – Beceriksiz El laküner sendromu: Belirgin dizartri, sağ santral yüz asimetrisi ve sağ elde ince motor beceriksizlik.',
  },
  {
    id: 'bg_dch_r',
    territoryId: 'lsa_r',
    arteryId: 'lsa_r',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_dysarthria_clumsy_hand_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Kapsül Genusu (Dizartri-El)',
    label: 'Sağ İnternal Kapsül Genusu — Dizartri & Beceriksiz El Lakünü',
    sliceLevel: 'basal_ganglia',
    path: 'M 156 160 C 149 158, 144 163, 146 173 C 151 178, 158 175, 158 167 Z',
    labelPos: [152, 168],
    dwiSign: 'Sağ internal kapsül genusunda keskin sınırlı noktasal laküner DWI hiperintensitesi.',
    adcSign: 'Sağ kapsül genusunda fokal koyu ADC.',
    flairSign: 'Sağ internal kapsül genusunda küçük fokal FLAIR sinyal artışı.',
    timeWindowNote: 'Dizartri – Beceriksiz El laküner sendromu: Belirgin dizartri, sol santral yüz güçsüzlüğü ve sol elde ince motor beceriksizlik.',
  },
  {
    id: 'bg_thalamus_l',
    territoryId: 'thalamus_l',
    arteryId: 'pca_l',
    regionId: 'thalamus_l',
    syndromeId: 'thalamic_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Talamus',
    label: 'Sol Talamus — VPL / VPM Duyu Çekirdeği (Dejerine-Roussy)',
    sliceLevel: 'basal_ganglia',
    path: 'M 185 180 C 195 176, 207 182, 208 198 C 207 212, 196 218, 185 214 Z',
    labelPos: [196, 198],
    dwiSign: 'Sol talamus lateralinde (VPL/VPM) noktasal parlak DWI kısıtlanması.',
    adcSign: 'Sol talamusta fokal koyu ADC düşüşü.',
    flairSign: 'Sol talamik çekirdek düzeyinde sınırlı FLAIR sinyal artışı.',
    timeWindowNote: 'Saf duysal inme: Sağ yarıda tüm duyu modalitelerinde kayıp ve geç dönemde talamik ağrı.',
  },
  {
    id: 'bg_thalamus_r',
    territoryId: 'thalamus_r',
    arteryId: 'pca_r',
    regionId: 'thalamus_l',
    syndromeId: 'thalamic_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Talamus',
    label: 'Sağ Talamus — VPL / VPM Duyu Çekirdeği (Dejerine-Roussy)',
    sliceLevel: 'basal_ganglia',
    path: 'M 175 180 C 165 176, 153 182, 152 198 C 153 212, 164 218, 175 214 Z',
    labelPos: [164, 198],
    dwiSign: 'Sağ talamus lateralinde fokal parlak DWI hiperintensitesi.',
    adcSign: 'Sağ talamusta noktasal koyu ADC.',
    flairSign: 'Sağ talamusta fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol yarıda saf duysal kayıp (Dejerine-Roussy sendromu).',
  },
  {
    id: 'bg_pca_l',
    territoryId: 'pca_l',
    arteryId: 'pca_l',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol PCA',
    label: 'Sol PCA — Oksipital Kalkarin Korteks',
    sliceLevel: 'basal_ganglia',
    path: 'M 184 236 C 206 236, 232 250, 246 278 C 232 298, 206 308, 184 306 Z',
    labelPos: [212, 276],
    dwiSign: 'Sol medial oksipital lob ve kalkarin sulkusta parlak difüzyon kısıtlanması.',
    adcSign: 'Sol oksipital kortekste belirgin hipointens ADC.',
    flairSign: 'Sol medial oksipital kortekste T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Oksipital kutupta maküler bölge MCA kollateralleri ile kısmen korunabilir.',
  },
  {
    id: 'bg_pca_r',
    territoryId: 'pca_r',
    arteryId: 'pca_r',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ PCA',
    label: 'Sağ PCA — Oksipital Kalkarin Korteks',
    sliceLevel: 'basal_ganglia',
    path: 'M 176 236 C 154 236, 128 250, 114 278 C 128 298, 154 308, 176 306 Z',
    labelPos: [148, 276],
    dwiSign: 'Sağ kalkarin kortekste parlak DWI hiperintensitesi.',
    adcSign: 'Sağ oksipital lobda düşük ADC.',
    flairSign: 'Sağ medial oksipital FLAIR sinyal artışı.',
    timeWindowNote: 'Sol homonim hemianopsi ile korele oksipital infarkt.',
  },

  // =========================================================================
  // 5. THALAMUS, POSTERIOR CAPSULE & INSULAR BASE LEVEL (+4 mm)
  // =========================================================================
  {
    id: 'tc_aca_l',
    territoryId: 'aca_l',
    arteryId: 'aca_l',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Subkallozal ACA',
    label: 'Sol ACA — Subkallozal & Medial Prefrontal Bazal',
    sliceLevel: 'thalamus_capsular',
    path: 'M 183 62 C 202 64, 218 74, 222 92 L 204 134 C 196 130, 189 128, 183 128 Z',
    labelPos: [201, 98],
    dwiSign: 'Sol medial prefrontal ve subkallozal bölgede parlak DWI kısıtlanması.',
    adcSign: 'Sol anteromedial frontal bazalde koyu ADC.',
    flairSign: 'Sol subkallozal alanda FLAIR sinyal artışı.',
    timeWindowNote: 'ACom/ACA perforan ve medial frontal tutulumu davranış değişikliği ve abuli yapar.',
  },
  {
    id: 'tc_aca_r',
    territoryId: 'aca_r',
    arteryId: 'aca_r',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Subkallozal ACA',
    label: 'Sağ ACA — Subkallozal & Medial Prefrontal Bazal',
    sliceLevel: 'thalamus_capsular',
    path: 'M 177 62 C 158 64, 142 74, 138 92 L 156 134 C 164 130, 171 128, 177 128 Z',
    labelPos: [159, 98],
    dwiSign: 'Sağ medial prefrontal ve subkallozal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sağ anteromedial frontal alanda düşük ADC.',
    flairSign: 'Sağ medial frontal tabanda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ medial frontal bazal infarkt.',
  },
  {
    id: 'tc_mca_sup_l',
    territoryId: 'mca_sup_l',
    arteryId: 'mca_sup_l',
    regionId: 'broca_l',
    syndromeId: 'mca_sup_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Ön İnsula / Broca',
    label: 'Sol MCA Süperior — Frontal Operkulum & Anterior İnsula',
    sliceLevel: 'thalamus_capsular',
    path: 'M 226 90 C 266 104, 294 138, 296 176 L 244 176 C 242 146, 232 118, 226 90 Z',
    labelPos: [264, 140],
    dwiSign: 'Sol anterior insula şeridi ve frontal operkulumda (Broca) parlak DWI kısıtlanması.',
    adcSign: 'Sol insula ve operküler kortekste keskin koyu ADC.',
    flairSign: 'Sol insular kortekste silinme ve FLAIR sinyal artışı.',
    timeWindowNote: 'Anterior insula tutulumu konuşma apraksisi ve Broca afazisi ile yakından ilişkilidir.',
  },
  {
    id: 'tc_mca_sup_r',
    territoryId: 'mca_sup_r',
    arteryId: 'mca_sup_r',
    regionId: 'motor_face_arm_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Ön İnsula / MCA',
    label: 'Sağ MCA Süperior — Frontal Operkulum & Anterior İnsula',
    sliceLevel: 'thalamus_capsular',
    path: 'M 134 90 C 94 104, 66 138, 64 176 L 116 176 C 118 146, 128 118, 134 90 Z',
    labelPos: [96, 140],
    dwiSign: 'Sağ anterior insula ve frontal operkulumda parlak DWI kısıtlanması.',
    adcSign: 'Sağ insular kortekste koyu ADC.',
    flairSign: 'Sağ frontal operkulumda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ insula tutulumu otonomik aritmi riski ve sol fasiyobrakiyal parezi ile ilişkilidir.',
  },
  {
    id: 'tc_mca_inf_l',
    territoryId: 'mca_inf_l',
    arteryId: 'mca_inf_l',
    regionId: 'wernicke_l',
    syndromeId: 'mca_inf_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Wernicke',
    label: 'Sol MCA İnferior — Süperior Temporal Girus (Wernicke)',
    sliceLevel: 'thalamus_capsular',
    path: 'M 246 184 L 298 184 C 296 226, 276 260, 246 274 L 234 226 C 242 212, 246 198, 246 184 Z',
    labelPos: [268, 228],
    dwiSign: 'Sol süperior temporal girus (Wernicke alanı) ve posterior insulada parlak DWI kısıtlanması.',
    adcSign: 'Sol posterior temporal kortekste koyu ADC.',
    flairSign: 'Sol süperior temporal kortekste FLAIR sinyal artışı.',
    timeWindowNote: 'Belirgin motor felç olmaksızın akıcı (Wernicke) afazi ve sağ üst kuadrantanopsi yapar.',
  },
  {
    id: 'tc_mca_inf_r',
    territoryId: 'mca_inf_r',
    arteryId: 'mca_inf_r',
    regionId: 'parietal_neglect_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Temporal / İhmal',
    label: 'Sağ MCA İnferior — Süperior Temporal & Posterior İnsula',
    sliceLevel: 'thalamus_capsular',
    path: 'M 114 184 L 62 184 C 64 226, 84 260, 114 274 L 126 226 C 118 212, 114 198, 114 184 Z',
    labelPos: [92, 228],
    dwiSign: 'Sağ süperior temporal ve temporoparietal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sağ temporal kortekste koyu ADC.',
    flairSign: 'Sağ posterior temporal lobda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol uzaysal ihmal ve müzikal/duygusal prozodi bozukluğu (aprozodi) yapabilir.',
  },
  {
    id: 'tc_lsa_l',
    territoryId: 'lsa_l',
    arteryId: 'lsa_l',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Arka Kapsül',
    label: 'Sol İnternal Kapsül Arka Bacağı — Saf Motor (LSA / AChA)',
    sliceLevel: 'thalamus_capsular',
    path: 'M 212 162 C 224 162, 236 172, 234 194 C 228 206, 218 208, 212 198 Z',
    labelPos: [223, 184],
    dwiSign: 'Sol internal kapsül arka bacağında keskin sınırlı küçük parlak laküner DWI hiperintensitesi.',
    adcSign: 'Sol kapsül arka bacağında fokal koyu ADC.',
    flairSign: 'İnternal kapsül arka bacağında noktasal FLAIR sinyal artışı.',
    timeWindowNote: 'Kortikospinal liflerin en yoğun geçtiği nokta; küçük bir lakün sağ yüz-kol-bacak eşit hemiparezisi yapar.',
  },
  {
    id: 'tc_lsa_r',
    territoryId: 'lsa_r',
    arteryId: 'lsa_r',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Arka Kapsül',
    label: 'Sağ İnternal Kapsül Arka Bacağı — Saf Motor (LSA / AChA)',
    sliceLevel: 'thalamus_capsular',
    path: 'M 148 162 C 136 162, 124 172, 126 194 C 132 206, 142 208, 148 198 Z',
    labelPos: [137, 184],
    dwiSign: 'Sağ internal kapsül arka bacağında noktasal parlak DWI kısıtlanması.',
    adcSign: 'Sağ arka kapsülde koyu ADC.',
    flairSign: 'Sağ internal kapsülde fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol yüz, kol ve bacakta eşit derecede saf motor hemiparezi oluşturur.',
  },
  {
    id: 'tc_thalamus_l',
    territoryId: 'thalamus_l',
    arteryId: 'pca_l',
    regionId: 'thalamus_l',
    syndromeId: 'thalamic_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Lateral Talamus',
    label: 'Sol Lateral Talamus — VPL/VPM & Pulvinar (Dejerine-Roussy)',
    sliceLevel: 'thalamus_capsular',
    path: 'M 195 166 C 204 168, 211 178, 211 198 C 209 216, 202 224, 195 221 Z',
    labelPos: [203, 196],
    dwiSign: 'Sol lateral talamus (VPL/VPM ve pulvinar) çekirdeklerinde keskin parlak DWI hiperintensitesi.',
    adcSign: 'Sol lateral talamusta belirgin koyu hipointens ADC.',
    flairSign: 'Sol lateral talamusta keskin sınırlı FLAIR sinyal artışı.',
    timeWindowNote: 'Dejerine-Roussy Sendromu (Talamogenikülat arter): Sağ yarıda saf hemianestezi ve geç dönemde yanıcı talamik ağrı.',
  },
  {
    id: 'tc_thalamus_r',
    territoryId: 'thalamus_r',
    arteryId: 'pca_r',
    regionId: 'thalamus_l',
    syndromeId: 'thalamic_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Lateral Talamus',
    label: 'Sağ Lateral Talamus — VPL/VPM & Pulvinar (Dejerine-Roussy)',
    sliceLevel: 'thalamus_capsular',
    path: 'M 165 166 C 156 168, 149 178, 149 198 C 151 216, 158 224, 165 221 Z',
    labelPos: [157, 196],
    dwiSign: 'Sağ lateral talamus VPL/VPM çekirdeklerinde parlak DWI kısıtlanması.',
    adcSign: 'Sağ lateral talamusta fokal koyu ADC.',
    flairSign: 'Sağ lateral talamusta FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ talamogenikülat lakün: Sol yarıda saf duysal inme ve talamik ağrı sendromu.',
  },
  {
    id: 'tc_sensorimotor_l',
    territoryId: 'lsa_l',
    arteryId: 'lsa_l',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_sensorimotor_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Talamokapsüler (Sensorimotor)',
    label: 'Sol Talamokapsüler Bileşke — Sensorimotor Laküner İnme',
    sliceLevel: 'thalamus_capsular',
    path: 'M 205 192 C 215 190, 225 197, 223 211 C 216 218, 205 216, 203 203 Z',
    labelPos: [214, 204],
    dwiSign: 'Sol posterolateral talamus ile komşu internal kapsül arka bacağını birlikte tutan fokal parlak laküner DWI hiperintensitesi.',
    adcSign: 'Sol talamokapsüler bileşkede keskin koyu ADC düşüşü.',
    flairSign: 'Sol talamus-kapsül sınırında sınırlı fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Sensorimotor laküner inme: Kortikal bulgu olmaksızın sağ vücut yarısında hem motor hemiparezi hem hemianestezi.',
  },
  {
    id: 'tc_sensorimotor_r',
    territoryId: 'lsa_r',
    arteryId: 'lsa_r',
    regionId: 'internal_capsule_l',
    syndromeId: 'lacunar_sensorimotor_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Talamokapsüler (Sensorimotor)',
    label: 'Sağ Talamokapsüler Bileşke — Sensorimotor Laküner İnme',
    sliceLevel: 'thalamus_capsular',
    path: 'M 155 192 C 145 190, 135 197, 137 211 C 144 218, 155 216, 157 203 Z',
    labelPos: [146, 204],
    dwiSign: 'Sağ posterolateral talamus ve komşu internal kapsül arka bacağında fokal parlak laküner DWI kısıtlanması.',
    adcSign: 'Sağ talamokapsüler bileşkede koyu ADC.',
    flairSign: 'Sağ talamokapsüler sınırda fokal FLAIR sinyal artışı.',
    timeWindowNote: 'Sensorimotor laküner inme: Kortikal bulgu olmaksızın sol yarıda motor güçsüzlük + duyu kaybı birlikteliği.',
  },
  {
    id: 'tc_thalamoperf_l',
    territoryId: 'thalamus_l',
    arteryId: 'pca_l',
    regionId: 'thalamus_l',
    syndromeId: 'top_of_basilar_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Paramadyan Talamus',
    label: 'Sol Paramadyan Talamus — Sol Talamoperforan Arterler',
    sliceLevel: 'thalamus_capsular',
    path: 'M 183 168 C 188 167, 193 170, 194 176 L 194 212 C 192 217, 187 218, 183 215 Z',
    labelPos: [189, 192],
    dwiSign: 'Sol paramadyan (medial) talamusta 3. ventrikül sol duvarına komşu keskin parlak DWI kısıtlanması.',
    adcSign: 'Sol paramadyan talamusta fokal koyu ADC düşüşü.',
    flairSign: '3. ventrikül sol komşuluğunda tek taraflı paramadyan talamik FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol talamoperforan arter (Sol PCA P1 perforanı) tıkanıklığı: somnolans, sözel bellek/dil bozukluğu ve dikey bakış kısıtlılığı yapabilir; sağ paramadyan talamus da eklenirse Percheron arteri tutulumunu gösterir.',
  },
  {
    id: 'tc_thalamoperf_r',
    territoryId: 'thalamus_r',
    arteryId: 'pca_r',
    regionId: 'thalamus_l',
    syndromeId: 'top_of_basilar_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Paramadyan Talamus',
    label: 'Sağ Paramadyan Talamus — Sağ Talamoperforan Arterler',
    sliceLevel: 'thalamus_capsular',
    path: 'M 177 168 C 172 167, 167 170, 166 176 L 166 212 C 168 217, 173 218, 177 215 Z',
    labelPos: [171, 192],
    dwiSign: 'Sağ paramadyan (medial) talamusta 3. ventrikül sağ duvarına komşu keskin parlak DWI kısıtlanması.',
    adcSign: 'Sağ paramadyan talamusta fokal koyu ADC düşüşü.',
    flairSign: '3. ventrikül sağ komşuluğunda tek taraflı paramadyan talamik FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ talamoperforan arter (Sağ PCA P1 perforanı) tıkanıklığı: somnolans, görsel-uzaysal ihmal/amnezi ve dikey bakış kısıtlılığı yapabilir; sol paramadyan talamus da eklenirse Percheron arteri tutulumunu gösterir.',
  },
  {
    id: 'tc_pca_l',
    territoryId: 'pca_l',
    arteryId: 'pca_l',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Kalkarin (PCA)',
    label: 'Sol PCA — Primer Görsel Korteks (Kalkarin Sulkus)',
    sliceLevel: 'thalamus_capsular',
    path: 'M 184 236 C 206 236, 232 252, 244 278 C 230 298, 206 306, 184 304 Z',
    labelPos: [212, 274],
    dwiSign: 'Sol kalkarin sulkus boyunca (BA 17) parlak DWI difüzyon kısıtlanması.',
    adcSign: 'Sol primer görme korteksinde koyu ADC.',
    flairSign: 'Sol medial oksipital lobda FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ makula korunmuş homonim hemianopsinin temel lezyon düzeyidir.',
  },
  {
    id: 'tc_pca_r',
    territoryId: 'pca_r',
    arteryId: 'pca_r',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Kalkarin (PCA)',
    label: 'Sağ PCA — Primer Görsel Korteks (Kalkarin Sulkus)',
    sliceLevel: 'thalamus_capsular',
    path: 'M 176 236 C 154 236, 128 252, 116 278 C 130 298, 154 306, 176 304 Z',
    labelPos: [148, 274],
    dwiSign: 'Sağ kalkarin kortekste (BA 17) parlak DWI kısıtlanması.',
    adcSign: 'Sağ oksipital kortekste koyu ADC.',
    flairSign: 'Sağ medial oksipital kortekste FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol homonim hemianopsi ile karakterizedir.',
  },

  // =========================================================================
  // 6. TEMPORAL LOBE, HIPPOCAMPUS & BASAL FRONTAL LEVEL (-4 mm)
  // =========================================================================
  {
    id: 'tb_aca_l',
    territoryId: 'aca_l',
    arteryId: 'aca_l',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Orbitofrontal',
    label: 'Sol ACA — Medial Orbitofrontal Bazal Korteks',
    sliceLevel: 'temporal_basal',
    path: 'M 183 66 C 204 68, 222 80, 226 102 L 214 140 C 202 138, 192 136, 183 136 Z',
    labelPos: [204, 104],
    dwiSign: 'Sol girus rektus ve medial orbitofrontal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sol bazal frontal kortekste koyu ADC.',
    flairSign: 'Sol orbitofrontal bazalde FLAIR sinyal artışı.',
    timeWindowNote: 'ACom/ACA kaynaklı orbitofrontal infarkt kişilik değişikliği, disinhibisyon ve abuli oluşturabilir.',
  },
  {
    id: 'tb_aca_r',
    territoryId: 'aca_r',
    arteryId: 'aca_r',
    regionId: 'prefrontal_l',
    syndromeId: 'aca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Orbitofrontal',
    label: 'Sağ ACA — Medial Orbitofrontal Bazal Korteks',
    sliceLevel: 'temporal_basal',
    path: 'M 177 66 C 156 68, 138 80, 134 102 L 146 140 C 158 138, 168 136, 177 136 Z',
    labelPos: [156, 104],
    dwiSign: 'Sağ girus rektus ve medial orbitofrontal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sağ bazal frontal alanda koyu ADC.',
    flairSign: 'Sağ orbitofrontal lobda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ bazal frontal infarkt.',
  },
  {
    id: 'tb_mca_m1_l',
    territoryId: 'mca_full_l',
    arteryId: 'mca_inf_l',
    regionId: 'wernicke_l',
    syndromeId: 'mca_inf_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Anterior Temporal',
    label: 'Sol MCA Anterior Temporal Dal — Temporal Pol & Lateral Orbitofrontal',
    sliceLevel: 'temporal_basal',
    path: 'M 230 98 C 266 112, 290 144, 292 184 L 246 184 C 242 156, 236 128, 230 98 Z',
    labelPos: [264, 148],
    dwiSign: 'Sol anterior temporal pol ve lateral orbitofrontal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sol temporal polde koyu ADC.',
    flairSign: 'Sol anterior temporal kortekste FLAIR sinyal artışı.',
    timeWindowNote: 'Kortikal anterior temporal dal tutulumudur (derin lentikülostriatlar korunmuş).',
  },
  {
    id: 'tb_mca_m1_r',
    territoryId: 'mca_full_r',
    arteryId: 'mca_inf_r',
    regionId: 'parietal_neglect_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Anterior Temporal',
    label: 'Sağ MCA Anterior Temporal Dal — Temporal Pol & Lateral Orbitofrontal',
    sliceLevel: 'temporal_basal',
    path: 'M 130 98 C 94 112, 70 144, 68 184 L 114 184 C 118 156, 124 128, 130 98 Z',
    labelPos: [96, 148],
    dwiSign: 'Sağ anterior temporal polde parlak DWI kısıtlanması.',
    adcSign: 'Sağ anterior temporal alanda koyu ADC.',
    flairSign: 'Sağ temporal polde FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ kortikal anterior temporal dal alanı (derin lentikülostriatlar korunmuş).',
  },
  {
    id: 'tb_mca_inf_l',
    territoryId: 'mca_inf_l',
    arteryId: 'mca_inf_l',
    regionId: 'wernicke_l',
    syndromeId: 'mca_inf_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Lateral Temporal',
    label: 'Sol MCA İnferior — Orta & Posterior Lateral Temporal',
    sliceLevel: 'temporal_basal',
    path: 'M 248 190 L 292 190 C 288 232, 268 264, 240 278 L 234 228 C 242 216, 246 204, 248 190 Z',
    labelPos: [264, 234],
    dwiSign: 'Sol orta ve posterior lateral temporal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sol lateral temporal lobda koyu ADC.',
    flairSign: 'Sol lateral temporal giruslarda FLAIR hiperintensitesi.',
    timeWindowNote: 'Dominant sol temporal korteks lezyonu anlama güçlüğü (Wernicke) ve anomi oluşturur.',
  },
  {
    id: 'tb_mca_inf_r',
    territoryId: 'mca_inf_r',
    arteryId: 'mca_inf_r',
    regionId: 'parietal_neglect_r',
    syndromeId: 'mca_r_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Lateral Temporal',
    label: 'Sağ MCA İnferior — Orta & Posterior Lateral Temporal',
    sliceLevel: 'temporal_basal',
    path: 'M 112 190 L 68 190 C 72 232, 92 264, 120 278 L 126 228 C 118 216, 114 204, 112 190 Z',
    labelPos: [96, 234],
    dwiSign: 'Sağ lateral temporal kortekste parlak DWI kısıtlanması.',
    adcSign: 'Sağ lateral temporal alanda koyu ADC.',
    flairSign: 'Sağ lateral temporal kortekste FLAIR sinyal artışı.',
    timeWindowNote: 'Nondominant sağ lateral temporal infarkt.',
  },
  {
    id: 'tb_hippo_l',
    territoryId: 'hippocampus_l',
    arteryId: 'pca_l',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Hipokampus',
    label: 'Sol Medial Temporal & Hipokampus (PCA P2)',
    sliceLevel: 'temporal_basal',
    path: 'M 214 176 C 228 176, 240 188, 238 212 C 234 226, 222 232, 212 224 C 208 208, 208 188, 214 176 Z',
    labelPos: [224, 204],
    dwiSign: 'Sol hipokampus gövdesi ve parahipokampal girusta keskin parlak DWI hiperintensitesi.',
    adcSign: 'Sol hipokampal formasyonda fokal koyu ADC.',
    flairSign: 'Sol medial temporal lobda sınırlı FLAIR sinyal artışı.',
    timeWindowNote: 'PCA P2 hipokampal dal tıkanıklığı akut anterograd amnezi (yeni bellek kaybı) yapar.',
  },
  {
    id: 'tb_hippo_r',
    territoryId: 'hippocampus_r',
    arteryId: 'pca_r',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Hipokampus',
    label: 'Sağ Medial Temporal & Hipokampus (PCA P2)',
    sliceLevel: 'temporal_basal',
    path: 'M 146 176 C 132 176, 120 188, 122 212 C 126 226, 138 232, 148 224 C 152 208, 152 188, 146 176 Z',
    labelPos: [136, 204],
    dwiSign: 'Sağ hipokampus ve parahipokampal girusta parlak DWI kısıtlanması.',
    adcSign: 'Sağ hipokampusta fokal koyu ADC.',
    flairSign: 'Sağ medial temporal lobda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ hipokampal infarkt görsel-uzaysal bellek bozukluğuna yol açabilir.',
  },
  {
    id: 'tb_pca_l',
    territoryId: 'pca_l',
    arteryId: 'pca_l',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Fusiform / PCA',
    label: 'Sol PCA — İnferior Oksipitotemporal & Lingual Girus',
    sliceLevel: 'temporal_basal',
    path: 'M 184 240 C 204 240, 224 252, 236 280 C 222 298, 202 304, 184 302 Z',
    labelPos: [208, 276],
    dwiSign: 'Sol fusiform ve lingual girusta parlak DWI difüzyon kısıtlanması.',
    adcSign: 'Sol inferior oksipitotemporal kortekste koyu ADC.',
    flairSign: 'Sol bazal oksipital kortekste FLAIR sinyal artışı.',
    timeWindowNote: 'Lingual/fusiform tutulum sağ üst kuadrantanopsi, renk agnozisi (akromatopsi) ve okuma bozukluğu yapabilir.',
  },
  {
    id: 'tb_pca_r',
    territoryId: 'pca_r',
    arteryId: 'pca_r',
    regionId: 'visual_cortex_l',
    syndromeId: 'pca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Fusiform / PCA',
    label: 'Sağ PCA — İnferior Oksipitotemporal & Fusiform Girus',
    sliceLevel: 'temporal_basal',
    path: 'M 176 240 C 156 240, 136 252, 124 280 C 138 298, 158 304, 176 302 Z',
    labelPos: [152, 276],
    dwiSign: 'Sağ fusiform ve lingual girusta parlak DWI kısıtlanması.',
    adcSign: 'Sağ inferior oksipitotemporal alanda koyu ADC.',
    flairSign: 'Sağ bazal oksipital kortekste FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ fusiform yüz alanı (FFA) tutulumu yüz tanıma güçlüğü (prozopagnozi) ve sol görme alanı kaybı yapar.',
  },
  {
    id: 'tb_mesodiencephalic_l',
    territoryId: 'midbrain_l',
    arteryId: 'pca_l',
    regionId: 'midbrain_dorsal',
    syndromeId: 'top_of_basilar_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Üst Mezensefalon–Diensefalon',
    label: 'Sol Mezensefalon Üst–Diensefalon Bileşkesi — Sol Talamoperforan',
    sliceLevel: 'temporal_basal',
    path: 'M 181 165 C 190 156, 207 160, 207 176 C 205 190, 193 199, 181 197 Z',
    labelPos: [194, 178],
    dwiSign: 'Sol rostral mezensefalon–diensefalon (subtalamus & interpedinküler paramadyan) bileşkesinde fokal parlak DWI kısıtlanması.',
    adcSign: 'Sol mezodiensefalik bileşkede fokal koyu ADC düşüşü.',
    flairSign: 'Sol üst mezensefalon ve subtalamik-talamik geçiş düzeyinde FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol PCA P1 paramadyan talamoperforan arteri tıkanıklığı; sağ taraf da birlikte işaretlenirse Percheron arteri / bilateral paramadyan tutulum gösterir.',
  },
  {
    id: 'tb_mesodiencephalic_r',
    territoryId: 'midbrain_r',
    arteryId: 'pca_r',
    regionId: 'midbrain_dorsal',
    syndromeId: 'top_of_basilar_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Üst Mezensefalon–Diensefalon',
    label: 'Sağ Mezensefalon Üst–Diensefalon Bileşkesi — Sağ Talamoperforan',
    sliceLevel: 'temporal_basal',
    path: 'M 179 165 C 170 156, 153 160, 153 176 C 155 190, 167 199, 179 197 Z',
    labelPos: [166, 178],
    dwiSign: 'Sağ rostral mezensefalon–diensefalon (subtalamus & interpedinküler paramadyan) bileşkesinde fokal parlak DWI kısıtlanması.',
    adcSign: 'Sağ mezodiensefalik bileşkede fokal koyu ADC düşüşü.',
    flairSign: 'Sağ üst mezensefalon ve subtalamik-talamik geçiş düzeyinde FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ PCA P1 paramadyan talamoperforan arteri tıkanıklığı; sol taraf da birlikte işaretlenirse Percheron arteri / bilateral paramadyan tutulum gösterir.',
  },

  // =========================================================================
  // 7. MIDBRAIN LEVEL (-12 mm) — DETAILED BRAINSTEM SLICE #1
  // =========================================================================
  {
    id: 'mb_weber_l',
    territoryId: 'midbrain_l',
    arteryId: 'pca_l',
    regionId: 'midbrain_l',
    syndromeId: 'weber_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Weber',
    label: 'Sol Ventral Mezensefalon — Krus Serebri & 3. KS (Weber)',
    sliceLevel: 'midbrain',
    path: 'M 184 146 C 204 140, 224 150, 226 168 C 220 176, 204 176, 186 170 Z',
    labelPos: [206, 158],
    dwiSign: 'Sol serebral pedinkül (krus serebri) anteromedialinde keskin parlak difüzyon kısıtlanması.',
    adcSign: 'Sol serebral pedinkülde fokal koyu ADC düşüşü.',
    flairSign: 'Sol ventral mezensefalonda 3. KS çıkış trasesi boyunca fokal T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Weber sendromu: Sol 3. KS felci (pitoz, midriyazis, dışa-aşağı bakış) + sağ hemiparezi.',
  },
  {
    id: 'mb_weber_r',
    territoryId: 'midbrain_r',
    arteryId: 'pca_r',
    regionId: 'midbrain_l',
    syndromeId: 'weber_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Weber',
    label: 'Sağ Ventral Mezensefalon — Krus Serebri & 3. KS (Weber)',
    sliceLevel: 'midbrain',
    path: 'M 176 146 C 156 140, 136 150, 134 168 C 140 176, 156 176, 174 170 Z',
    labelPos: [154, 158],
    dwiSign: 'Sağ serebral pedinkül (ventral mezensefalon) medialinde parlak DWI hiperintensitesi.',
    adcSign: 'Sağ serebral pedinkülde fokal koyu ADC düşüşü.',
    flairSign: 'Sağ ventral mezensefalonda fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ Weber sendromu: Sağ 3. KS felci + sol hemiparezi.',
  },
  {
    id: 'mb_benedikt_l',
    territoryId: 'midbrain_tegmentum_l',
    arteryId: 'pca_l',
    regionId: 'midbrain_tegmentum_l',
    syndromeId: 'benedikt_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Benedikt / Claude',
    label: 'Sol Mezensefalon Tegmentumu — Nukleus Ruber (Benedikt / Claude)',
    sliceLevel: 'midbrain',
    path: 'M 183 176 C 198 176, 214 180, 214 192 C 208 200, 194 201, 183 196 Z',
    labelPos: [200, 188],
    dwiSign: 'Sol paramadyan mezensefalon tegmentumu ve nukleus ruber düzeyinde fokal parlak DWI odağı.',
    adcSign: 'Sol nukleus ruber lokalizasyonunda noktasal koyu ADC düşüşü.',
    flairSign: 'Sol tegmentum ve 3. KS fasikülü trasesinde sınırlı FLAIR sinyal artışı.',
    timeWindowNote: 'Sol 3. KS felci + kontralateral rubral (Holmes) tremor ve hemiataksi (Benedikt / Claude).',
  },
  {
    id: 'mb_benedikt_r',
    territoryId: 'midbrain_tegmentum_r',
    arteryId: 'pca_r',
    regionId: 'midbrain_tegmentum_l',
    syndromeId: 'benedikt_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Benedikt / Claude',
    label: 'Sağ Mezensefalon Tegmentumu — Nukleus Ruber (Benedikt / Claude)',
    sliceLevel: 'midbrain',
    path: 'M 177 176 C 162 176, 146 180, 146 192 C 152 200, 166 201, 177 196 Z',
    labelPos: [160, 188],
    dwiSign: 'Sağ mezensefalon tegmentumu ve nukleus ruberde fokal parlak DWI hiperintensitesi.',
    adcSign: 'Sağ tegmentumda noktasal düşük ADC.',
    flairSign: 'Sağ nukleus ruber düzeyinde fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ 3. KS felci + sol ekstremitelerde rubral tremor / hemiataksi.',
  },
  {
    id: 'mb_parinaud_l',
    territoryId: 'midbrain_dorsal',
    arteryId: 'pca_l',
    regionId: 'midbrain_dorsal',
    syndromeId: 'parinaud_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Dorsal Tektum (Parinaud)',
    label: 'Sol Dorsal Mezensefalon — Tektal Plaka / Kollikulus (Parinaud)',
    sliceLevel: 'midbrain',
    path: 'M 181 201 C 189 201, 195 203, 199 206 C 201 214, 194 222, 181 224 Z',
    labelPos: [190, 213],
    dwiSign: 'Sol dorsal mezensefalon (kuadrigeminal plaka / süperior kollikulus) düzeyinde parlak DWI kısıtlanması.',
    adcSign: 'Sol pretektal dorsal mezensefalonda karşılık gelen koyu ADC.',
    flairSign: 'Sol süperior kollikulus ve periaquaduktal bölgede fokal T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol kuvadrigeminal / posterior medial koroidal arter dalı: yukarı bakış kısıtlılığı ve ışık-yakın ayrışması (Parinaud).',
  },
  {
    id: 'mb_parinaud_r',
    territoryId: 'midbrain_dorsal',
    arteryId: 'pca_r',
    regionId: 'midbrain_dorsal',
    syndromeId: 'parinaud_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Dorsal Tektum (Parinaud)',
    label: 'Sağ Dorsal Mezensefalon — Tektal Plaka / Kollikulus (Parinaud)',
    sliceLevel: 'midbrain',
    path: 'M 179 201 C 171 201, 165 203, 161 206 C 159 214, 166 222, 179 224 Z',
    labelPos: [170, 213],
    dwiSign: 'Sağ dorsal mezensefalon (kuadrigeminal plaka / süperior kollikulus) düzeyinde parlak DWI kısıtlanması.',
    adcSign: 'Sağ pretektal dorsal mezensefalonda karşılık gelen koyu ADC.',
    flairSign: 'Sağ süperior kollikulus ve periaquaduktal bölgede fokal T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ kuvadrigeminal / posterior medial koroidal arter dalı: yukarı bakış kısıtlılığı ve ışık-yakın ayrışması (Parinaud).',
  },
  {
    id: 'mb_mesodiencephalic_l',
    territoryId: 'midbrain_l',
    arteryId: 'pca_l',
    regionId: 'midbrain_dorsal',
    syndromeId: 'top_of_basilar_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Üst Mezodiensefalon',
    label: 'Sol Mezensefalon Üst–Diensefalon Bileşkesi — Sol Talamoperforan',
    sliceLevel: 'midbrain',
    path: 'M 181 156 C 186 156, 191 159, 193 164 C 194 171, 189 177, 181 178 Z',
    labelPos: [187, 167],
    dwiSign: 'Sol interpedinküler fossa arkasında rostral paramadyan mezensefalon–diensefalon bileşkesinde fokal parlak DWI hiperintensitesi.',
    adcSign: 'Sol rostral paramadyan mezodiensefalik bileşkede koyu ADC.',
    flairSign: 'Sol üst mezensefalon ve subtalamik bileşkede fokal T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol PCA P1 paramadyan talamoperforan arteri besler; sağ taraf da eklenirse Percheron arteri / bilateral paramadyan tutulumu gösterir.',
  },
  {
    id: 'mb_mesodiencephalic_r',
    territoryId: 'midbrain_r',
    arteryId: 'pca_r',
    regionId: 'midbrain_dorsal',
    syndromeId: 'top_of_basilar_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Üst Mezodiensefalon',
    label: 'Sağ Mezensefalon Üst–Diensefalon Bileşkesi — Sağ Talamoperforan',
    sliceLevel: 'midbrain',
    path: 'M 179 156 C 174 156, 169 159, 167 164 C 166 171, 171 177, 179 178 Z',
    labelPos: [173, 167],
    dwiSign: 'Sağ interpedinküler fossa arkasında rostral paramadyan mezensefalon–diensefalon bileşkesinde fokal parlak DWI hiperintensitesi.',
    adcSign: 'Sağ rostral paramadyan mezodiensefalik bileşkede koyu ADC.',
    flairSign: 'Sağ üst mezensefalon ve subtalamik bileşkede fokal T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ PCA P1 paramadyan talamoperforan arteri besler; sol taraf da eklenirse Percheron arteri / bilateral paramadyan tutulumu gösterir.',
  },
  {
    id: 'mb_sca_l',
    territoryId: 'cerebellum_sup_l',
    arteryId: 'sca_l',
    regionId: 'cerebellum_l',
    syndromeId: 'sca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol SCA',
    label: 'Sol Süperior Serebellum (SCA)',
    sliceLevel: 'midbrain',
    path: 'M 186 232 C 220 228, 258 242, 262 272 C 254 294, 218 302, 186 294 Z',
    labelPos: [226, 268],
    dwiSign: 'Sol süperior serebellar korteks ve dentat çekirdek düzeyinde parlak DWI kısıtlanması.',
    adcSign: 'Sol üst serebellumda belirgin koyu ADC.',
    flairSign: 'Sol süperior serebellar folialarda ödem ve FLAIR hiperintensitesi.',
    timeWindowNote: 'Şiddetli sol ekstremite ataksisi, dismetri ve intansiyonel tremor ile seyreder.',
  },
  {
    id: 'mb_sca_r',
    territoryId: 'cerebellum_sup_r',
    arteryId: 'sca_r',
    regionId: 'cerebellum_l',
    syndromeId: 'sca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ SCA',
    label: 'Sağ Süperior Serebellum (SCA)',
    sliceLevel: 'midbrain',
    path: 'M 174 232 C 140 228, 102 242, 98 272 C 106 294, 142 302, 174 294 Z',
    labelPos: [134, 268],
    dwiSign: 'Sağ süperior serebellar korteks ve dentat çekirdek düzeyinde parlak DWI kısıtlanması.',
    adcSign: 'Sağ üst serebellumda belirgin koyu ADC.',
    flairSign: 'Sağ süperior serebellar folialarda ödem ve FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ SCA sulama alanı infarktı; sağ ekstremite ataksisi ve dismetri ile koreledir.',
  },

  // =========================================================================
  // 8. UPPER / MID PONS LEVEL (-22 mm) — DETAILED BRAINSTEM SLICE #2
  // =========================================================================
  {
    id: 'up_paramedian_l',
    territoryId: 'pons_paramedian_l',
    arteryId: 'basilar',
    regionId: 'pons_ventral',
    syndromeId: 'lacunar_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Paramadyan Pons',
    label: 'Sol Paramadyan Ventral Pons — Basis Pontis Perforanı',
    sliceLevel: 'upper_pons',
    path: 'M 181 124 C 192 124, 202 127, 206 135 L 204 174 C 196 177, 188 177, 181 176 Z',
    labelPos: [193, 150],
    dwiSign: 'Sol paramadyan ventral ponsta orta hattı geçmeyen keskin sınırlı parlak difüzyon kısıtlanması.',
    adcSign: 'Sol paramadyan basis pontiste belirgin koyu hipointens ADC.',
    flairSign: 'Sol ventral ponsta orta hatta dayanan tek taraflı FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol paramadyan pontin perforan arter tıkanıklığı: sağ saf motor hemiparezi ve dizartri yapar; sağ paramadyan pons da birlikte işaretlenirse bilateral ventral pons (Locked-in) tablosu oluşur.',
  },
  {
    id: 'up_paramedian_r',
    territoryId: 'pons_paramedian_r',
    arteryId: 'basilar',
    regionId: 'pons_ventral',
    syndromeId: 'lacunar_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Paramadyan Pons',
    label: 'Sağ Paramadyan Ventral Pons — Basis Pontis Perforanı',
    sliceLevel: 'upper_pons',
    path: 'M 179 124 C 168 124, 158 127, 154 135 L 156 174 C 164 177, 172 177, 179 176 Z',
    labelPos: [167, 150],
    dwiSign: 'Sağ paramadyan ventral ponsta orta hattı geçmeyen keskin sınırlı parlak difüzyon kısıtlanması.',
    adcSign: 'Sağ paramadyan basis pontiste belirgin koyu hipointens ADC.',
    flairSign: 'Sağ ventral ponsta orta hatta dayanan tek taraflı FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ paramadyan pontin perforan arter tıkanıklığı: sol saf motor hemiparezi ve dizartri yapar; sol paramadyan pons da birlikte işaretlenirse bilateral ventral pons (Locked-in) tablosu oluşur.',
  },
  {
    id: 'up_ataxic_l',
    territoryId: 'pons_paramedian_l',
    arteryId: 'basilar',
    regionId: 'pons_ventral',
    syndromeId: 'lacunar_ataxic_hemiparesis_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Anterolateral Pons (Ataksik)',
    label: 'Sol Anterolateral Basis Pontis — Ataksik Hemiparezi Lakünü',
    sliceLevel: 'upper_pons',
    path: 'M 208 136 C 220 137, 232 146, 232 162 C 228 172, 216 175, 206 173 Z',
    labelPos: [219, 155],
    dwiSign: 'Sol anterolateral basis pontiste kortikospinal ve kortikopontoserebellar lifler düzeyinde tek taraflı küçük parlak laküner DWI odağı.',
    adcSign: 'Sol anterolateral basis pontiste noktasal koyu ADC düşüşü.',
    flairSign: 'Sol anterolateral ponsta fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Ataksik hemiparezi laküner sendromu: Sağda hafif-orta piramidal güçsüzlük + aynı tarafta orantısız serebellar tip ataksi.',
  },
  {
    id: 'up_ataxic_r',
    territoryId: 'pons_paramedian_r',
    arteryId: 'basilar',
    regionId: 'pons_ventral',
    syndromeId: 'lacunar_ataxic_hemiparesis_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Anterolateral Pons (Ataksik)',
    label: 'Sağ Anterolateral Basis Pontis — Ataksik Hemiparezi Lakünü',
    sliceLevel: 'upper_pons',
    path: 'M 152 136 C 140 137, 128 146, 128 162 C 132 172, 144 175, 154 173 Z',
    labelPos: [141, 155],
    dwiSign: 'Sağ anterolateral basis pontiste tek taraflı fokal parlak laküner DWI hiperintensitesi.',
    adcSign: 'Sağ anterolateral ventral ponsta noktasal koyu ADC.',
    flairSign: 'Sağ anterolateral basis pontiste sınırlı fokal FLAIR sinyal artışı.',
    timeWindowNote: 'Ataksik hemiparezi laküner sendromu: Solda güçsüzlük + aynı tarafta orantısız ataksi ve dismetri.',
  },
  {
    id: 'up_foville_l',
    territoryId: 'pons_tegmentum_l',
    arteryId: 'basilar',
    regionId: 'pons_dorsal_tegmentum_l',
    syndromeId: 'foville_syndrome',
    side: 'Sol',
    shortLabel: 'Sol PPRF/MLF (Foville)',
    label: 'Sol Dorsal Pontin Tegmentum — PPRF & MLF (Foville / Bir Buçuk)',
    sliceLevel: 'upper_pons',
    path: 'M 183 180 C 200 179, 216 184, 218 198 C 210 207, 194 209, 183 204 Z',
    labelPos: [200, 194],
    dwiSign: '4. ventrikül tabanına komşu sol dorsal pontin tegmentumda (PPRF + MLF) keskin parlak DWI odağı.',
    adcSign: 'Sol dorsal pontin tegmentumda fokal koyu ADC.',
    flairSign: '4. ventrikül ön duvarında paramadyan T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Foville (sola yatay bakış felci + sol 7. KS + sağ hemiparezi) veya Bir Buçuk sendromu ile uyumludur.',
  },
  {
    id: 'up_foville_r',
    territoryId: 'pons_tegmentum_r',
    arteryId: 'basilar',
    regionId: 'pons_dorsal_tegmentum_l',
    syndromeId: 'one_and_a_half_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ PPRF/MLF (1.5 Send.)',
    label: 'Sağ Dorsal Pontin Tegmentum — PPRF & MLF (Bir Buçuk / Foville)',
    sliceLevel: 'upper_pons',
    path: 'M 177 180 C 160 179, 144 184, 142 198 C 150 207, 166 209, 177 204 Z',
    labelPos: [160, 194],
    dwiSign: '4. ventrikül tabanı önünde sağ dorsal pontin tegmentumda noktasal parlak DWI hiperintensitesi.',
    adcSign: 'Sağ PPRF/MLF bölgesinde keskin koyu ADC.',
    flairSign: 'Sağ dorsal ponsta fokal T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Bir Buçuk Sendromu: Sağ PPRF + sağ MLF tutulumuyla tek korunan yatay göz hareketi sol gözün abduksiyonudur.',
  },
  {
    id: 'up_sca_l',
    territoryId: 'cerebellum_sup_l',
    arteryId: 'sca_l',
    regionId: 'cerebellum_l',
    syndromeId: 'sca_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Üst Serebellum',
    label: 'Sol Üst Serebellum & Süperior Pedinkül (SCA)',
    sliceLevel: 'upper_pons',
    path: 'M 196 226 C 232 222, 266 242, 268 274 C 258 298, 220 306, 190 296 Z',
    labelPos: [232, 268],
    dwiSign: 'Sol süperior serebellar pedinkül ve hemisferde parlak DWI kısıtlanması.',
    adcSign: 'Sol üst serebellumda koyu ADC.',
    flairSign: 'Sol üst serebellar folialarda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sol SCA infarktı; ipsilateral ataksi, dismetri ve dizartri yapar.',
  },
  {
    id: 'up_sca_r',
    territoryId: 'cerebellum_sup_r',
    arteryId: 'sca_r',
    regionId: 'cerebellum_l',
    syndromeId: 'sca_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Üst Serebellum',
    label: 'Sağ Üst Serebellum & Süperior Pedinkül (SCA)',
    sliceLevel: 'upper_pons',
    path: 'M 164 226 C 128 222, 94 242, 92 274 C 102 298, 140 306, 170 296 Z',
    labelPos: [128, 268],
    dwiSign: 'Sağ üst serebellumda parlak difüzyon kısıtlanması.',
    adcSign: 'Sağ üst serebellumda koyu ADC.',
    flairSign: 'Sağ üst serebellar kortekste FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ SCA sulama alanı infarktı.',
  },

  // =========================================================================
  // 9. LOWER (CAUDAL) PONS & CPA LEVEL (-30 mm) — DETAILED BRAINSTEM SLICE #3
  // =========================================================================
  {
    id: 'lp_millard_l',
    territoryId: 'pons_paramedian_l',
    arteryId: 'basilar',
    regionId: 'pons_caudal_ventral_l',
    syndromeId: 'millard_gubler_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Millard-Gubler',
    label: 'Sol Ventral Kaudal Pons — 6. & 7. KS + Piramidal (Millard-Gubler / Raymond)',
    sliceLevel: 'lower_pons',
    path: 'M 183 134 C 202 132, 218 142, 218 164 C 214 178, 198 182, 183 178 Z',
    labelPos: [200, 158],
    dwiSign: 'Sol ventral paramadyan kaudal ponsta orta hattı geçmeyen keskin parlak DWI hiperintensitesi.',
    adcSign: 'Sol ventral kaudal ponsta fokal koyu hipointens ADC.',
    flairSign: 'Sol basis pontis kaudalinde keskin sınırlı paramadyan FLAIR hiperintensitesi.',
    timeWindowNote: 'Millard-Gubler: Sol 6. KS (abduksiyon kaybı) + Sol 7. KS (periferik yüz felci) + Sağ hemiparezi.',
  },
  {
    id: 'lp_millard_r',
    territoryId: 'pons_paramedian_r',
    arteryId: 'basilar',
    regionId: 'pons_caudal_ventral_l',
    syndromeId: 'millard_gubler_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Millard-Gubler',
    label: 'Sağ Ventral Kaudal Pons — 6. & 7. KS + Piramidal (Millard-Gubler / Raymond)',
    sliceLevel: 'lower_pons',
    path: 'M 177 134 C 158 132, 142 142, 142 164 C 146 178, 162 182, 177 178 Z',
    labelPos: [160, 158],
    dwiSign: 'Sağ ventral paramadyan kaudal ponsta orta hattı geçmeyen parlak DWI odağı.',
    adcSign: 'Sağ ventral kaudal ponsta fokal koyu ADC.',
    flairSign: 'Sağ basis pontiste keskin sınırlı FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ 6. + 7. kraniyal sinir felci ve kontralateral (sol) hemiparezi.',
  },
  {
    id: 'lp_aica_l',
    territoryId: 'pons_lat_l',
    arteryId: 'aica_l',
    regionId: 'pons_lat_l',
    syndromeId: 'aica_syndrome',
    side: 'Sol',
    shortLabel: 'Sol AICA (CPA)',
    label: 'Sol Lateral Pons & Orta Serebellar Pedinkül (AICA — 7. & 8. KS)',
    sliceLevel: 'lower_pons',
    path: 'M 222 164 C 244 166, 262 182, 266 208 C 254 224, 232 226, 218 210 Z',
    labelPos: [242, 196],
    dwiSign: 'Sol lateral alt pons ve orta serebellar pedinkülde (brachium pontis) parlak difüzyon kısıtlanması.',
    adcSign: 'Sol orta serebellar pedinkülde belirgin koyu ADC.',
    flairSign: 'Sol lateral pons ve pontoserebellar köşe komşuluğunda fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Orta serebellar pedinkül tutulumu AICA infarktının klasik MR imzasıdır (sol yüz felci + ani işitme kaybı).',
  },
  {
    id: 'lp_aica_r',
    territoryId: 'pons_lat_r',
    arteryId: 'aica_r',
    regionId: 'pons_lat_l',
    syndromeId: 'aica_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ AICA (CPA)',
    label: 'Sağ Lateral Pons & Orta Serebellar Pedinkül (AICA — 7. & 8. KS)',
    sliceLevel: 'lower_pons',
    path: 'M 138 164 C 116 166, 98 182, 94 208 C 106 224, 128 226, 142 210 Z',
    labelPos: [118, 196],
    dwiSign: 'Sağ lateral alt pons ve orta serebellar pedinkülde parlak difüzyon kısıtlanması.',
    adcSign: 'Sağ orta serebellar pedinkülde fokal koyu ADC.',
    flairSign: 'Sağ lateral pons-pedinkül bileşkesinde fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ AICA infarktı: Sağ periferik fasiyal paralizi, ani işitme kaybı, vertigo ve ataksi.',
  },
  {
    id: 'lp_aica_cereb_l',
    territoryId: 'pons_lat_l',
    arteryId: 'aica_l',
    regionId: 'cerebellum_l',
    syndromeId: 'aica_syndrome',
    side: 'Sol',
    shortLabel: 'Sol AICA Serebellum',
    label: 'Sol Anterolateral Serebellum & Flokkülus (AICA Serebellar Alanı)',
    sliceLevel: 'lower_pons',
    path: 'M 234 226 C 254 228, 272 242, 272 268 C 270 282, 260 292, 246 296 L 236 262 C 234 248, 232 236, 234 226 Z',
    labelPos: [252, 260],
    dwiSign: 'Sol anterolateral serebellar hemisfer ve flokkülusta parlak DWI kısıtlanması.',
    adcSign: 'Sol anteroinferior serebellar kortekste koyu ADC.',
    flairSign: 'Sol anterolateral serebellar folialarda FLAIR sinyal artışı.',
    timeWindowNote: 'AICA serebellar dalı tutulumu: ipsilateral dismetri, ekstremite ataksisi, vertigo ve nistagmus yapar.',
  },
  {
    id: 'lp_aica_cereb_r',
    territoryId: 'pons_lat_r',
    arteryId: 'aica_r',
    regionId: 'cerebellum_l',
    syndromeId: 'aica_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ AICA Serebellum',
    label: 'Sağ Anterolateral Serebellum & Flokkülus (AICA Serebellar Alanı)',
    sliceLevel: 'lower_pons',
    path: 'M 126 226 C 106 228, 88 242, 88 268 C 90 282, 100 292, 114 296 L 124 262 C 126 248, 128 236, 126 226 Z',
    labelPos: [108, 260],
    dwiSign: 'Sağ anterolateral serebellar hemisfer ve flokkülusta parlak DWI kısıtlanması.',
    adcSign: 'Sağ anteroinferior serebellumda koyu ADC.',
    flairSign: 'Sağ anterolateral serebellar folialarda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ AICA serebellar alanı: sağ ekstremite ataksisi, vertigo ve bakışla uyarılan nistagmus oluşturur.',
  },
  {
    id: 'lp_pica_cereb_l',
    territoryId: 'medulla_lat_l',
    arteryId: 'pica_l',
    regionId: 'cerebellum_l',
    syndromeId: 'wallenberg_syndrome',
    side: 'Sol',
    shortLabel: 'Sol PICA Serebellum',
    label: 'Sol Posteromedial / İnferior Serebellum & Vermis (PICA)',
    sliceLevel: 'lower_pons',
    path: 'M 184 224 C 202 222, 222 224, 232 228 L 244 296 C 228 304, 202 304, 184 296 Z',
    labelPos: [212, 268],
    dwiSign: 'Sol posteroinferior serebellar hemisfer ve inferior vermiste (PICA medial-lateral dalları) parlak DWI kısıtlanması.',
    adcSign: 'Sol inferior serebellumda belirgin koyu ADC.',
    flairSign: 'Sol posteroinferior serebellar kortekste ödem ve FLAIR hiperintensitesi.',
    timeWindowNote: 'PICA serebellar infarktı: şiddetli gövde/yürüyüş ataksisi, vertigo, bulantı-kusma; geniş ödem 4. ventriküle bası yapabilir.',
  },
  {
    id: 'lp_pica_cereb_r',
    territoryId: 'medulla_lat_r',
    arteryId: 'pica_r',
    regionId: 'cerebellum_l',
    syndromeId: 'wallenberg_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ PICA Serebellum',
    label: 'Sağ Posteromedial / İnferior Serebellum & Vermis (PICA)',
    sliceLevel: 'lower_pons',
    path: 'M 176 224 C 158 222, 138 224, 128 228 L 116 296 C 132 304, 158 304, 176 296 Z',
    labelPos: [148, 268],
    dwiSign: 'Sağ posteroinferior serebellar hemisfer ve inferior vermiste parlak DWI kısıtlanması.',
    adcSign: 'Sağ inferior serebellumda belirgin koyu ADC.',
    flairSign: 'Sağ posteroinferior serebellar kortekste FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ PICA serebellar alanı: sağ ataksi, gövde dengesizliği, vertigo ve kusma ile seyreder.',
  },

  // =========================================================================
  // 10. MEDULLA OBLONGATA (BULBUS) LEVEL (-42 mm) — DETAILED BRAINSTEM SLICE #4
  // =========================================================================
  {
    id: 'med_dejerine_l',
    territoryId: 'medulla_medial_l',
    arteryId: 'va_l',
    regionId: 'medulla_medial_l',
    syndromeId: 'dejerine_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Dejerine',
    label: 'Sol Medial Medulla — Piramit & 12. KS (Dejerine)',
    sliceLevel: 'medulla',
    path: 'M 182 142 C 193 142, 201 148, 201 164 L 198 182 C 192 185, 186 185, 182 184 Z',
    labelPos: [191, 164],
    dwiSign: 'Sol anteromedial medullada (piramit + 12. KS + medial lemniskus) küçük doğrusal parlak DWI hiperintensitesi.',
    adcSign: 'Sol medial medullada fokal koyu hipointens ADC.',
    flairSign: 'Sol paramadyan bulbus tabanında ince şerit şeklinde FLAIR hiperintensitesi.',
    timeWindowNote: 'Dejerine sendromu: Sola dil deviasyonu (12. KS) + sağda yüz korunmuş hemiparezi ve derin duyu kaybı.',
  },
  {
    id: 'med_dejerine_r',
    territoryId: 'medulla_medial_r',
    arteryId: 'va_r',
    regionId: 'medulla_medial_l',
    syndromeId: 'dejerine_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Dejerine',
    label: 'Sağ Medial Medulla — Piramit & 12. KS (Dejerine)',
    sliceLevel: 'medulla',
    path: 'M 178 142 C 167 142, 159 148, 159 164 L 162 182 C 168 185, 174 185, 178 184 Z',
    labelPos: [169, 164],
    dwiSign: 'Sağ anteromedial medullada (piramit + 12. KS) keskin parlak DWI hiperintensitesi.',
    adcSign: 'Sağ medial medullada fokal koyu ADC.',
    flairSign: 'Sağ paramadyan bulbusta ince şerit FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ Dejerine sendromu: Sağa dil deviasyonu + solda yüz korunmuş hemiparezi ve vibrasyon kaybı.',
  },
  {
    id: 'med_wallenberg_l',
    territoryId: 'medulla_lat_l',
    arteryId: 'pica_l',
    regionId: 'medulla_lat_l',
    syndromeId: 'wallenberg_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Wallenberg (PICA)',
    label: 'Sol Lateral Medulla & İnferior Serebellum (Wallenberg / PICA)',
    sliceLevel: 'medulla',
    path: 'M 204 160 C 218 162, 228 174, 224 190 C 216 198, 204 196, 201 186 Z M 202 222 C 238 220, 270 240, 266 274 C 256 296, 218 304, 190 294 Z',
    labelPos: [232, 262],
    dwiSign: 'Sol dorsolateral (retro-olivar) medullada keskin parlak odak (Wallenberg) + sol inferior serebellumda difüzyon kısıtlanması.',
    adcSign: 'Sol lateral medulla ve inferior serebellumda karşılık gelen koyu ADC.',
    flairSign: 'Sol lateral medullada noktasal hiperintensite ve sol vertebral arterde akım kaybı/diseksiyon bulgusu.',
    timeWindowNote: 'Wallenberg: Sol Horner, disfaji/ses kısıklığı, sol yüz + sağ gövde ağrı-ısı kaybı, ataksi ve vertigo.',
  },
  {
    id: 'med_wallenberg_r',
    territoryId: 'medulla_lat_r',
    arteryId: 'pica_r',
    regionId: 'medulla_lat_l',
    syndromeId: 'wallenberg_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Wallenberg (PICA)',
    label: 'Sağ Lateral Medulla & İnferior Serebellum (Wallenberg / PICA)',
    sliceLevel: 'medulla',
    path: 'M 156 160 C 142 162, 132 174, 136 190 C 144 198, 156 196, 159 186 Z M 158 222 C 122 220, 90 240, 94 274 C 104 296, 142 304, 170 294 Z',
    labelPos: [128, 262],
    dwiSign: 'Sağ dorsolateral medulla ve inferior serebellumda parlak DWI kısıtlanması.',
    adcSign: 'Aynı lokalizasyonda koyu ADC.',
    flairSign: 'Sağ lateral medulla ve posteroinferior serebellumda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ Wallenberg sendromu: Sağ Horner, disfaji, sağ yüz + sol gövde ağrı-ısı kaybı ve sağ ataksi.',
  },
  {
    id: 'med_babinski_l',
    territoryId: 'medulla_hemi_l',
    arteryId: 'va_l',
    regionId: 'medulla_lat_l',
    syndromeId: 'babinski_nageotte_syndrome',
    side: 'Sol',
    shortLabel: 'Sol Babinski-Nageotte',
    label: 'Sol Hemimedüller Alan — Medial + Lateral (Babinski-Nageotte)',
    sliceLevel: 'medulla',
    path: 'M 182 188 C 194 189, 208 195, 214 203 C 204 212, 192 214, 182 210 Z',
    labelPos: [198, 202],
    dwiSign: 'Sol hemimedullada (hem medial piramit hem lateral tegmentum) geniş parlak difüzyon kısıtlanması.',
    adcSign: 'Sol medüller yarıda belirgin koyu ADC.',
    flairSign: 'Sol hemibulbusta medial ve lateral medüller FLAIR hiperintensitesi.',
    timeWindowNote: 'Babinski-Nageotte: Wallenberg bulguları + kontralateral hemiparezi (medial + lateral medulla birlikteliği).',
  },
  {
    id: 'med_babinski_r',
    territoryId: 'medulla_hemi_r',
    arteryId: 'va_r',
    regionId: 'medulla_lat_l',
    syndromeId: 'babinski_nageotte_syndrome',
    side: 'Sağ',
    shortLabel: 'Sağ Babinski-Nageotte',
    label: 'Sağ Hemimedüller Alan — Medial + Lateral (Babinski-Nageotte)',
    sliceLevel: 'medulla',
    path: 'M 178 188 C 166 189, 152 195, 146 203 C 156 212, 168 214, 178 210 Z',
    labelPos: [162, 202],
    dwiSign: 'Sağ hemimedullada (medial + lateral) parlak difüzyon kısıtlanması.',
    adcSign: 'Sağ medüller yarıda koyu ADC.',
    flairSign: 'Sağ hemibulbusta FLAIR sinyal artışı.',
    timeWindowNote: 'Sağ hemimedüller infarkt: Sağ Wallenberg bulguları + sol hemiparezi.',
  },
];

export interface CulpritArteryInfo {
  name: string;
  origin: string;
}

/**
 * Direct occluded vessel names (including small, perforating, and cortical branch arteries)
 * so clinical & 3D views show the exact occluded vessel rather than only the global parent trunk.
 */
export const ZONE_CULPRIT_ARTERIES: Record<string, CulpritArteryInfo> = {
  // 1. High Convexity
  hc_aca_l: { name: 'Sol Parasantral & Kallozomarjinal Arter', origin: 'Sol ACA A3-A4 Kortikal Dalı' },
  hc_aca_r: { name: 'Sağ Parasantral & Kallozomarjinal Arter', origin: 'Sağ ACA A3-A4 Kortikal Dalı' },
  hc_mca_sup_l: { name: 'Sol Presentral & Santral (Rolandik) Sulkus Arterleri', origin: 'Sol MCA M2 Süperior Divizyon Dalı' },
  hc_mca_sup_r: { name: 'Sağ Presentral & Santral (Rolandik) Sulkus Arterleri', origin: 'Sağ MCA M2 Süperior Divizyon Dalı' },
  hc_mca_inf_l: { name: 'Sol Anterior & Posterior Parietal Arterler', origin: 'Sol MCA M2 İnferior Divizyon Dalı' },
  hc_mca_inf_r: { name: 'Sağ Anterior & Posterior Parietal Arterler', origin: 'Sağ MCA M2 İnferior Divizyon Dalı' },

  // 2. Centrum Semiovale
  cs_aca_l: { name: 'Sol Perikallozal & Süperior İnternal Frontal Arterler', origin: 'Sol ACA A3 Kortikal Dalı' },
  cs_aca_r: { name: 'Sağ Perikallozal & Süperior İnternal Frontal Arterler', origin: 'Sağ ACA A3 Kortikal Dalı' },
  cs_wm_l: { name: 'Sol Derin Medüller Perforan Arterler', origin: 'Sol İKA / MCA İnternal Sınır Zonu' },
  cs_wm_r: { name: 'Sağ Derin Medüller Perforan Arterler', origin: 'Sağ İKA / MCA İnternal Sınır Zonu' },
  cs_mca_sup_l: { name: 'Sol Prefrontal & Presentral Kortikal Arterler', origin: 'Sol MCA M2 Süperior Divizyon Dalı' },
  cs_mca_sup_r: { name: 'Sağ Prefrontal & Presentral Kortikal Arterler', origin: 'Sağ MCA M2 Süperior Divizyon Dalı' },
  cs_mca_inf_l: { name: 'Sol Angular & Posterior Parietal Arterler', origin: 'Sol MCA M2 İnferior Divizyon Dalı' },
  cs_mca_inf_r: { name: 'Sağ Angular & Posterior Parietal Arterler', origin: 'Sağ MCA M2 İnferior Divizyon Dalı' },
  cs_pca_l: { name: 'Sol Parieto-Oksipital Arter (PCA P3-P4)', origin: 'Sol Posterior Serebral Arter Üst Kortikal Dalı' },
  cs_pca_r: { name: 'Sağ Parieto-Oksipital Arter (PCA P3-P4)', origin: 'Sağ Posterior Serebral Arter Üst Kortikal Dalı' },

  // 3. Corona Radiata
  cr_aca_l: { name: 'Sol Perikallozal Arter', origin: 'Sol ACA A3 Segmenti' },
  cr_aca_r: { name: 'Sağ Perikallozal Arter', origin: 'Sağ ACA A3 Segmenti' },
  cr_lsa_l: { name: 'Sol Lateral Lentikülostriat & Medüller Perforan Arterler', origin: 'Sol MCA M1 Derin Perforan Dalları' },
  cr_lsa_r: { name: 'Sağ Lateral Lentikülostriat & Medüller Perforan Arterler', origin: 'Sağ MCA M1 Derin Perforan Dalları' },
  cr_mca_sup_l: { name: 'Sol Orbitofrontal & Prefrontal (Broca) Arterler', origin: 'Sol MCA M2 Süperior Divizyon Dalı' },
  cr_mca_sup_r: { name: 'Sağ Orbitofrontal & Prefrontal Arterler', origin: 'Sağ MCA M2 Süperior Divizyon Dalı' },
  cr_mca_inf_l: { name: 'Sol Angular Arter', origin: 'Sol MCA M2 İnferior Divizyon Dalı' },
  cr_mca_inf_r: { name: 'Sağ Angular & Supramarjinal Arterler', origin: 'Sağ MCA M2 İnferior Divizyon Dalı' },
  cr_pca_l: { name: 'Sol Parieto-Oksipital & Splenial (Posterior Perikallozal) Arter', origin: 'Sol PCA P3-P4 Dalı' },
  cr_pca_r: { name: 'Sağ Parieto-Oksipital & Splenial (Posterior Perikallozal) Arter', origin: 'Sağ PCA P3-P4 Dalı' },

  // 4. Basal Ganglia
  bg_aca_l: { name: 'Sol Perikallozal & Medial Frontal Arterler', origin: 'Sol ACA A2-A3 Kortikal Dalları' },
  bg_aca_r: { name: 'Sağ Perikallozal & Medial Frontal Arterler', origin: 'Sağ ACA A2-A3 Kortikal Dalları' },
  bg_caudate_l: { name: 'Sol Rekürren Heubner Arteri (Medial Striat Perforan)', origin: 'Sol ACA A1-A2 Bileşkesi · Kaudat Başı & Ön Kapsül Perforanı' },
  bg_caudate_r: { name: 'Sağ Rekürren Heubner Arteri (Medial Striat Perforan)', origin: 'Sağ ACA A1-A2 Bileşkesi · Kaudat Başı & Ön Kapsül Perforanı' },
  bg_mca_full_l: { name: 'Sol MCA Kortikal Dalları (M2 Süperior + İnferior)', origin: 'Sol MCA M2 Kortikal Divizyonlar · Derin Lentikülostriatlar Korunmuş' },
  bg_mca_full_r: { name: 'Sağ MCA Kortikal Dalları (M2 Süperior + İnferior)', origin: 'Sağ MCA M2 Kortikal Divizyonlar · Derin Lentikülostriatlar Korunmuş' },
  bg_lsa_l: { name: 'Sol Lateral Lentikülostriat Perforan Arterler', origin: 'Sol MCA M1 Derin Perforan Dalları' },
  bg_lsa_r: { name: 'Sağ Lateral Lentikülostriat Perforan Arterler', origin: 'Sağ MCA M1 Derin Perforan Dalları' },
  bg_dch_l: { name: 'Sol Kapsül Genusu Perforanları (Anterior LSA / Heubner)', origin: 'Sol MCA M1 / ACA Derin Perforan Laküner Dalı' },
  bg_dch_r: { name: 'Sağ Kapsül Genusu Perforanları (Anterior LSA / Heubner)', origin: 'Sağ MCA M1 / ACA Derin Perforan Laküner Dalı' },
  bg_thalamus_l: { name: 'Sol Talamogenikülat Perforan Arterler', origin: 'Sol PCA P2 Derin Talamik Perforanları · PCA Ana Gövdesi Açık' },
  bg_thalamus_r: { name: 'Sağ Talamogenikülat Perforan Arterler', origin: 'Sağ PCA P2 Derin Talamik Perforanları · PCA Ana Gövdesi Açık' },
  bg_pca_l: { name: 'Sol Kalkarin Arter', origin: 'Sol PCA P4 Kortikal Dalı' },
  bg_pca_r: { name: 'Sağ Kalkarin Arter', origin: 'Sağ PCA P4 Kortikal Dalı' },

  // 5. Thalamus, Posterior Capsule & Insula
  tc_aca_l: { name: 'Sol Subkallozal & Orbitofrontal Perforan Arterler', origin: 'Sol ACA A1 / ACom Perforan Dalları' },
  tc_aca_r: { name: 'Sağ Subkallozal & Orbitofrontal Perforan Arterler', origin: 'Sağ ACA A1 / ACom Perforan Dalları' },
  tc_mca_sup_l: { name: 'Sol Anterior İnsular & Operkülofrontal Arterler', origin: 'Sol MCA M2 Süperior Divizyon Dalı' },
  tc_mca_sup_r: { name: 'Sağ Anterior İnsular & Operkülofrontal Arterler', origin: 'Sağ MCA M2 Süperior Divizyon Dalı' },
  tc_mca_inf_l: { name: 'Sol Posterior Temporal (Wernicke) & Temporo-Oksipital Arterler', origin: 'Sol MCA M2 İnferior Divizyon Dalı' },
  tc_mca_inf_r: { name: 'Sağ Posterior Temporal & Temporo-Oksipital Arterler', origin: 'Sağ MCA M2 İnferior Divizyon Dalı' },
  tc_lsa_l: { name: 'Sol Anterior Koroidal Arter (AChA) & Lentikülostriat Perforanlar', origin: 'Sol Supraklinoid İKA / MCA M1 Perforanı' },
  tc_lsa_r: { name: 'Sağ Anterior Koroidal Arter (AChA) & Lentikülostriat Perforanlar', origin: 'Sağ Supraklinoid İKA / MCA M1 Perforanı' },
  tc_thalamus_l: { name: 'Sol Talamogenikülat Arterler (Lateral Talamus)', origin: 'Sol PCA P2 Lateral Talamik Perforanları · Sol PCA Ana Gövdesi Açık' },
  tc_thalamus_r: { name: 'Sağ Talamogenikülat Arterler (Lateral Talamus)', origin: 'Sağ PCA P2 Lateral Talamik Perforanları · Sağ PCA Ana Gövdesi Açık' },
  tc_sensorimotor_l: { name: 'Sol Talamokapsüler Perforan Arterler (Talamogenikülat / LSA / AChA)', origin: 'Sol Derin Talamokapsüler Laküner Perforanlar' },
  tc_sensorimotor_r: { name: 'Sağ Talamokapsüler Perforan Arterler (Talamogenikülat / LSA / AChA)', origin: 'Sağ Derin Talamokapsüler Laküner Perforanlar' },
  tc_thalamoperf_l: { name: 'Sol Talamoperforan Arterler (Sol Paramadyan Talamus)', origin: 'Sol PCA P1 Paramadyan Perforanı · Sol PCA Ana Gövdesi Açık' },
  tc_thalamoperf_r: { name: 'Sağ Talamoperforan Arterler (Sağ Paramadyan Talamus)', origin: 'Sağ PCA P1 Paramadyan Perforanı · Sağ PCA Ana Gövdesi Açık' },
  tc_pca_l: { name: 'Sol Kalkarin Arter', origin: 'Sol PCA P4 Terminal Kortikal Dalı' },
  tc_pca_r: { name: 'Sağ Kalkarin Arter', origin: 'Sağ PCA P4 Terminal Kortikal Dalı' },

  // 6. Temporal Lobe, Hippocampus & Basal Frontal
  tb_aca_l: { name: 'Sol Medial Orbitofrontal Arter', origin: 'Sol ACA A2 Bazal Dalı' },
  tb_aca_r: { name: 'Sağ Medial Orbitofrontal Arter', origin: 'Sağ ACA A2 Bazal Dalı' },
  tb_mca_m1_l: { name: 'Sol Anterior Temporal & Temporopolar Arterler', origin: 'Sol MCA M1 Distal / M2 Erken Dalı' },
  tb_mca_m1_r: { name: 'Sağ Anterior Temporal & Temporopolar Arterler', origin: 'Sağ MCA M1 Distal / M2 Erken Dalı' },
  tb_mca_inf_l: { name: 'Sol Orta & Posterior Temporal Arterler', origin: 'Sol MCA M2 İnferior Divizyon Dalı' },
  tb_mca_inf_r: { name: 'Sağ Orta & Posterior Temporal Arterler', origin: 'Sağ MCA M2 İnferior Divizyon Dalı' },
  tb_hippo_l: { name: 'Sol Hipokampal Arterler (ve Anterior Koroidal Dal)', origin: 'Sol PCA P2 İnferior Temporal / AChA Dalı' },
  tb_hippo_r: { name: 'Sağ Hipokampal Arterler (ve Anterior Koroidal Dal)', origin: 'Sağ PCA P2 İnferior Temporal / AChA Dalı' },
  tb_pca_l: { name: 'Sol İnferior Temporal & Oksipitotemporal (Fusiform) Arterler', origin: 'Sol PCA P2-P3 Bazal Dalı' },
  tb_pca_r: { name: 'Sağ İnferior Temporal & Oksipitotemporal (Fusiform) Arterler', origin: 'Sağ PCA P2-P3 Bazal Dalı' },
  tb_mesodiencephalic_l: { name: 'Sol Paramadyan Talamoperforan Arter (Mezensefalon Üst–Diensefalon)', origin: 'Sol PCA P1 Perforanı · Sol PCA & Baziler Ana Gövde Açık' },
  tb_mesodiencephalic_r: { name: 'Sağ Paramadyan Talamoperforan Arter (Mezensefalon Üst–Diensefalon)', origin: 'Sağ PCA P1 Perforanı · Sağ PCA & Baziler Ana Gövde Açık' },

  // 7. Midbrain
  mb_weber_l: { name: 'Sol Paramadyan Mezensefalik & Pedinküler Perforan Arterler', origin: 'Sol PCA P1 Perforan Dalları · Sol PCA Ana Gövdesi Açık' },
  mb_weber_r: { name: 'Sağ Paramadyan Mezensefalik & Pedinküler Perforan Arterler', origin: 'Sağ PCA P1 Perforan Dalları · Sağ PCA Ana Gövdesi Açık' },
  mb_benedikt_l: { name: 'Sol İnterpedinküler Paramadyan Tegmental Perforan Arterler', origin: 'Sol PCA P1 Perforan Dalları · Sol PCA Ana Gövdesi Açık' },
  mb_benedikt_r: { name: 'Sağ İnterpedinküler Paramadyan Tegmental Perforan Arterler', origin: 'Sağ PCA P1 Perforan Dalları · Sağ PCA Ana Gövdesi Açık' },
  mb_parinaud_l: { name: 'Sol Kuvadrigeminal & Posterior Medial Koroidal Arter', origin: 'Sol PCA P1-P2 Tektal Perforan Dalı · Sol PCA Ana Gövdesi Açık' },
  mb_parinaud_r: { name: 'Sağ Kuvadrigeminal & Posterior Medial Koroidal Arter', origin: 'Sağ PCA P1-P2 Tektal Perforan Dalı · Sağ PCA Ana Gövdesi Açık' },
  mb_mesodiencephalic_l: { name: 'Sol Paramadyan Talamoperforan Arter (Mezodiensefalik Bileşke)', origin: 'Sol PCA P1 Perforanı · Sol PCA & Baziler Ana Gövde Açık' },
  mb_mesodiencephalic_r: { name: 'Sağ Paramadyan Talamoperforan Arter (Mezodiensefalik Bileşke)', origin: 'Sağ PCA P1 Perforanı · Sağ PCA & Baziler Ana Gövde Açık' },
  mb_sca_l: { name: 'Sol Süperior Serebellar Arter (SCA)', origin: 'Baziler Arter Distal Dalı · Baziler Ana Gövde Açık' },
  mb_sca_r: { name: 'Sağ Süperior Serebellar Arter (SCA)', origin: 'Baziler Arter Distal Dalı · Baziler Ana Gövde Açık' },

  // 8. Upper / Mid Pons
  up_paramedian_l: { name: 'Sol Paramadyan Pontin Perforan Arterler', origin: 'Baziler Arter Sol Paramadyan Dalı · Baziler Ana Gövde Açık' },
  up_paramedian_r: { name: 'Sağ Paramadyan Pontin Perforan Arterler', origin: 'Baziler Arter Sağ Paramadyan Dalı · Baziler Ana Gövde Açık' },
  up_ataxic_l: { name: 'Sol Anterolateral Basis Pontis Perforan Arterleri (Laküner)', origin: 'Baziler Arter Kısa Sirkümferansiyel / Ventral Pontin Perforanı · Baziler Ana Gövde Açık' },
  up_ataxic_r: { name: 'Sağ Anterolateral Basis Pontis Perforan Arterleri (Laküner)', origin: 'Baziler Arter Kısa Sirkümferansiyel / Ventral Pontin Perforanı · Baziler Ana Gövde Açık' },
  up_foville_l: { name: 'Sol Paramadyan & Kısa Sirkümferansiyel Pontin Perforan Arterler', origin: 'Baziler Arter Sol Pontin Perforan Dalı · Baziler Ana Gövde Açık' },
  up_foville_r: { name: 'Sağ Paramadyan & Kısa Sirkümferansiyel Pontin Perforan Arterler', origin: 'Baziler Arter Sağ Pontin Perforan Dalı · Baziler Ana Gövde Açık' },
  up_sca_l: { name: 'Sol Süperior Serebellar Arter (SCA — Lateral Pontin & Serebellar Dal)', origin: 'Baziler Arter Distal Dalı · Baziler Ana Gövde Açık' },
  up_sca_r: { name: 'Sağ Süperior Serebellar Arter (SCA — Lateral Pontin & Serebellar Dal)', origin: 'Baziler Arter Distal Dalı · Baziler Ana Gövde Açık' },

  // 9. Lower Pons / CPA
  lp_millard_l: { name: 'Sol Kaudal Paramadyan & Kısa Sirkümferansiyel Pontin Perforanlar', origin: 'Baziler Arter Alt Pontin Perforanı · Baziler Ana Gövde Açık' },
  lp_millard_r: { name: 'Sağ Kaudal Paramadyan & Kısa Sirkümferansiyel Pontin Perforanlar', origin: 'Baziler Arter Alt Pontin Perforanı · Baziler Ana Gövde Açık' },
  lp_aica_l: { name: 'Sol AICA & İnternal Odituar (Labirintin) Arter', origin: 'Sol AICA · Baziler Ana Gövde Açık' },
  lp_aica_r: { name: 'Sağ AICA & İnternal Odituar (Labirintin) Arter', origin: 'Sağ AICA · Baziler Ana Gövde Açık' },
  lp_aica_cereb_l: { name: 'Sol AICA Anterolateral Serebellar Dalı', origin: 'Sol Arteria Cerebelli Inferior Anterior (AICA)' },
  lp_aica_cereb_r: { name: 'Sağ AICA Anterolateral Serebellar Dalı', origin: 'Sağ Arteria Cerebelli Inferior Anterior (AICA)' },
  lp_pica_cereb_l: { name: 'Sol PICA Medial & Lateral Serebellar Dalları', origin: 'Sol Arteria Cerebelli Inferior Posterior (PICA)' },
  lp_pica_cereb_r: { name: 'Sağ PICA Medial & Lateral Serebellar Dalları', origin: 'Sağ Arteria Cerebelli Inferior Posterior (PICA)' },

  // 10. Medulla Oblongata
  med_dejerine_l: { name: 'Sol Anterior Spinal Arter (ASA) & Paramadyan Bulber Perforanlar', origin: 'Sol Bulber Perforan Dalı · Sol Vertebral Ana Gövde & PICA Açık' },
  med_dejerine_r: { name: 'Sağ Anterior Spinal Arter (ASA) & Paramadyan Bulber Perforanlar', origin: 'Sağ Bulber Perforan Dalı · Sağ Vertebral Ana Gövde & PICA Açık' },
  med_wallenberg_l: { name: 'Sol PICA Lateral Medüller Perforan Dalları', origin: 'Sol PICA / Lateral Bulber Dal · Vertebral Ana Gövde Açık' },
  med_wallenberg_r: { name: 'Sağ PICA Lateral Medüller Perforan Dalları', origin: 'Sağ PICA / Lateral Bulber Dal · Vertebral Ana Gövde Açık' },
  med_babinski_l: { name: 'Sol Medial + Lateral Bulber Perforan Dalları (ASA + Lateral Medüller)', origin: 'Sol V4 Bulber Dal Düzeyi · Tüm Vertebral Ana Gövde Tam Tıkalı Değil' },
  med_babinski_r: { name: 'Sağ Medial + Lateral Bulber Perforan Dalları (ASA + Lateral Medüller)', origin: 'Sağ V4 Bulber Dal Düzeyi · Tüm Vertebral Ana Gövde Tam Tıkalı Değil' },
};

export function getZoneCulpritArtery(
  zone: SliceLesionZone | null | undefined,
  fallbackName?: string,
  fallbackOrigin?: string,
): CulpritArteryInfo {
  if (zone && ZONE_CULPRIT_ARTERIES[zone.id]) {
    return ZONE_CULPRIT_ARTERIES[zone.id];
  }
  return {
    name: fallbackName ?? zone?.label ?? 'Serebral Arter',
    origin: fallbackOrigin ?? '',
  };
}

/**
 * Returns the best matching axial slice level for a set of active territories.
 */
export function getPreferredSliceLevel(activeTerritories: TerritoryId[]): AxialSliceLevelId {
  for (const tid of activeTerritories) {
    const zone = SLICE_LESION_ZONES.find((z) => z.territoryId === tid);
    if (zone) return zone.sliceLevel;
  }
  return 'basal_ganglia';
}

export type VascularTreeGroup = 'carotid_l' | 'carotid_r' | 'posterior';

const LEFT_CAROTID_ARTERIES = new Set<ArteryId>([
  'ica_l',
  'mca_m1_l',
  'mca_sup_l',
  'mca_inf_l',
  'lsa_l',
  'aca_l',
]);

const RIGHT_CAROTID_ARTERIES = new Set<ArteryId>([
  'ica_r',
  'mca_m1_r',
  'mca_sup_r',
  'mca_inf_r',
  'lsa_r',
  'aca_r',
]);

const LEFT_MCA_ARTERIES = new Set<ArteryId>(['mca_m1_l', 'mca_sup_l', 'mca_inf_l', 'lsa_l']);
const RIGHT_MCA_ARTERIES = new Set<ArteryId>(['mca_m1_r', 'mca_sup_r', 'mca_inf_r', 'lsa_r']);

export function getZoneVascularTree(zone: SliceLesionZone): VascularTreeGroup {
  if (LEFT_CAROTID_ARTERIES.has(zone.arteryId)) return 'carotid_l';
  if (RIGHT_CAROTID_ARTERIES.has(zone.arteryId)) return 'carotid_r';
  return 'posterior';
}

export function getVascularTreeLabel(tree: VascularTreeGroup): string {
  if (tree === 'carotid_l') return 'Sol Karotid / MCA-ACA Sistemi';
  if (tree === 'carotid_r') return 'Sağ Karotid / MCA-ACA Sistemi';
  return 'Vertebrobaziler (Arka Dolaşım) Sistemi';
}

export function areZonesSameArterialTree(
  existingZones: SliceLesionZone[],
  candidate: SliceLesionZone,
): boolean {
  if (existingZones.length === 0) return true;
  return getZoneVascularTree(existingZones[0]) === getZoneVascularTree(candidate);
}

export interface ResolvedMultiZoneOcclusion {
  occludedArteryIds: ArteryId[];
  primaryArteryId: ArteryId;
  culpritArtery: CulpritArteryInfo;
  culpritArteryNames: Partial<Record<ArteryId, string>>;
  syndromeId: string;
  isMainTrunkUpgrade: boolean;
  /** True when the infarct is supplied by small perforating/local brainstem branches and the parent major artery (Basilar, VA, PCA) remains patent */
  isPerforatorOnly?: boolean;
  /** Anatomical parameter t (0..1) along the parent artery 3D curve where the focal perforator originates */
  focalClotT?: number | null;
  trunkExplanation: string | null;
}

/**
 * Focal brainstem & deep posterior perforator metadata so marking a focal brainstem
 * or thalamic infarct does NOT mark the entire Basilar, Vertebral, or PCA trunk as completely occluded.
 */
const POSTERIOR_PERFORATOR_ZONE_META: Record<
  string,
  { focalClotT: number; explanation: string }
> = {
  // Midbrain PCA P1-P2 perforators
  mb_weber_l: {
    focalClotT: 0.15,
    explanation:
      'Mezensefalonda fokal infarkt işaretlenmesi tüm Sol PCA ana gövdesinin tamamen tıkandığı anlamına gelmez; Sol PCA P1 paramadyan mezensefalik perforan dalı tıkanmıştır (oksipital/temporal korteks korunmuştur).',
  },
  mb_weber_r: {
    focalClotT: 0.15,
    explanation:
      'Mezensefalonda fokal infarkt işaretlenmesi tüm Sağ PCA ana gövdesinin tamamen tıkandığı anlamına gelmez; Sağ PCA P1 paramadyan mezensefalik perforan dalı tıkanmıştır (oksipital/temporal korteks korunmuştur).',
  },
  mb_benedikt_l: {
    focalClotT: 0.16,
    explanation:
      'Mezensefalon tegmentumunda fokal infarkt işaretlenmesi tüm Sol PCA ana gövdesinin tamamen tıkandığı anlamına gelmez; interpedinküler tegmental perforan dalı tıkanmıştır.',
  },
  mb_benedikt_r: {
    focalClotT: 0.16,
    explanation:
      'Mezensefalon tegmentumunda fokal infarkt işaretlenmesi tüm Sağ PCA ana gövdesinin tamamen tıkandığı anlamına gelmez; interpedinküler tegmental perforan dalı tıkanmıştır.',
  },
  mb_parinaud_l: {
    focalClotT: 0.22,
    explanation:
      'Sol dorsal mezensefalon (tektum) infarktı tüm Sol PCA ana gövdesinin tıkandığı anlamına gelmez; sol kuvadrigeminal / posterior medial koroidal perforan dalı etkilenmiştir.',
  },
  mb_parinaud_r: {
    focalClotT: 0.22,
    explanation:
      'Sağ dorsal mezensefalon (tektum) infarktı tüm Sağ PCA ana gövdesinin tıkandığı anlamına gelmez; sağ kuvadrigeminal / posterior medial koroidal perforan dalı etkilenmiştir.',
  },
  // Thalamic PCA P1-P2 perforators
  bg_thalamus_l: {
    focalClotT: 0.34,
    explanation:
      'İzole talamik infarkt tüm Sol PCA ana gövdesinin tamamen tıkandığı anlamına gelmez; sol talamogenikülat perforan dalı tıkanmıştır (oksipital korteks korunmuştur).',
  },
  bg_thalamus_r: {
    focalClotT: 0.34,
    explanation:
      'İzole talamik infarkt tüm Sağ PCA ana gövdesinin tamamen tıkandığı anlamına gelmez; sağ talamogenikülat perforan dalı tıkanmıştır (oksipital korteks korunmuştur).',
  },
  tc_thalamus_l: {
    focalClotT: 0.34,
    explanation:
      'İzole lateral talamik infarkt tüm Sol PCA ana gövdesinin tamamen tıkandığı anlamına gelmez; sol talamogenikülat perforan dalı tıkanmıştır (oksipital korteks korunmuştur).',
  },
  tc_thalamus_r: {
    focalClotT: 0.34,
    explanation:
      'İzole lateral talamik infarkt tüm Sağ PCA ana gövdesinin tamamen tıkandığı anlamına gelmez; sağ talamogenikülat perforan dalı tıkanmıştır (oksipital korteks korunmuştur).',
  },
  // Paramedian thalamoperforator & mesodiencephalic perforators (unilateral -> Sol/Sağ Talamoperforan; bilateral -> Percheron)
  tc_thalamoperf_l: {
    focalClotT: 0.14,
    explanation:
      'Tek taraflı sol paramadyan talamus infarktı Sol Talamoperforan Arter (Sol PCA P1) tıkanıklığını gösterir; her iki taraf birlikte tutulduğunda Percheron arteri düşünülür (PCA ana gövdesi açıktır).',
  },
  tc_thalamoperf_r: {
    focalClotT: 0.14,
    explanation:
      'Tek taraflı sağ paramadyan talamus infarktı Sağ Talamoperforan Arter (Sağ PCA P1) tıkanıklığını gösterir; her iki taraf birlikte tutulduğunda Percheron arteri düşünülür (PCA ana gövdesi açıktır).',
  },
  tb_mesodiencephalic_l: {
    focalClotT: 0.14,
    explanation:
      'Sol mezensefalon üst–diensefalon bileşkesi infarktı Sol Paramadyan Talamoperforan Arter (Sol PCA P1) dalı tıkanıklığıdır; bilateral tutulumda Percheron arteri değerlendirilir.',
  },
  tb_mesodiencephalic_r: {
    focalClotT: 0.14,
    explanation:
      'Sağ mezensefalon üst–diensefalon bileşkesi infarktı Sağ Paramadyan Talamoperforan Arter (Sağ PCA P1) dalı tıkanıklığıdır; bilateral tutulumda Percheron arteri değerlendirilir.',
  },
  mb_mesodiencephalic_l: {
    focalClotT: 0.14,
    explanation:
      'Sol üst mezensefalon–diensefalon bileşkesi infarktı Sol Paramadyan Talamoperforan Arter (Sol PCA P1) tıkanıklığıdır; bilateral tutulumda Percheron arteri değerlendirilir.',
  },
  mb_mesodiencephalic_r: {
    focalClotT: 0.14,
    explanation:
      'Sağ üst mezensefalon–diensefalon bileşkesi infarktı Sağ Paramadyan Talamoperforan Arter (Sağ PCA P1) tıkanıklığıdır; bilateral tutulumda Percheron arteri değerlendirilir.',
  },
  // Pontine perforators (basilar artery remains patent distally)
  up_paramedian_l: {
    focalClotT: 0.54,
    explanation:
      'Sol paramadyan ventral pons infarktı tüm baziler arterin tıkandığı anlamına gelmez; baziler arterin sol paramadyan pontin perforan dalı tıkanmıştır (sağ taraf da eklenirse bilateral ventral pons / Locked-in oluşur).',
  },
  up_paramedian_r: {
    focalClotT: 0.54,
    explanation:
      'Sağ paramadyan ventral pons infarktı tüm baziler arterin tıkandığı anlamına gelmez; baziler arterin sağ paramadyan pontin perforan dalı tıkanmıştır (sol taraf da eklenirse bilateral ventral pons / Locked-in oluşur).',
  },
  up_ataxic_l: {
    focalClotT: 0.54,
    explanation:
      'Ponsta fokal laküner infarkt işaretlenmesi tüm baziler arterin tamamen tıkandığı anlamına gelmez; sol anterolateral basis pontis perforan dalı tıkanmıştır (baziler ana gövde, AICA, SCA ve PCA açıktır).',
  },
  up_ataxic_r: {
    focalClotT: 0.54,
    explanation:
      'Ponsta fokal laküner infarkt işaretlenmesi tüm baziler arterin tamamen tıkandığı anlamına gelmez; sağ anterolateral basis pontis perforan dalı tıkanmıştır (baziler ana gövde, AICA, SCA ve PCA açıktır).',
  },
  up_foville_l: {
    focalClotT: 0.58,
    explanation:
      'Ponsta tek taraflı tegmental infarkt işaretlenmesi tüm baziler arterin tamamen tıkandığı anlamına gelmez; sol paramadyan / kısa sirkümferansiyel pontin perforan dalı tıkanmıştır.',
  },
  up_foville_r: {
    focalClotT: 0.58,
    explanation:
      'Ponsta tek taraflı tegmental infarkt işaretlenmesi tüm baziler arterin tamamen tıkandığı anlamına gelmez; sağ paramadyan / kısa sirkümferansiyel pontin perforan dalı tıkanmıştır.',
  },
  lp_millard_l: {
    focalClotT: 0.26,
    explanation:
      'Alt ponsta tek taraflı infarkt işaretlenmesi tüm baziler arterin tamamen tıkandığı anlamına gelmez; sol kaudal paramadyan pontin perforan dalı tıkanmıştır (baziler ana gövde açıktır).',
  },
  lp_millard_r: {
    focalClotT: 0.26,
    explanation:
      'Alt ponsta tek taraflı infarkt işaretlenmesi tüm baziler arterin tamamen tıkandığı anlamına gelmez; sağ kaudal paramadyan pontin perforan dalı tıkanmıştır (baziler ana gövde açıktır).',
  },
  // Medullary perforators (vertebral artery trunk & PICA remain patent)
  med_dejerine_l: {
    focalClotT: 0.72,
    explanation:
      'Medial medullada (Dejerine) infarkt işaretlenmesi tüm sol vertebral arterin tamamen tıkandığı anlamına gelmez; anterior spinal arter (ASA) veya sol paramadyan bulber perforan dalı tıkanmıştır (VA ana gövde ve PICA korunmuştur).',
  },
  med_dejerine_r: {
    focalClotT: 0.72,
    explanation:
      'Medial medullada (Dejerine) infarkt işaretlenmesi tüm sağ vertebral arterin tamamen tıkandığı anlamına gelmez; anterior spinal arter (ASA) veya sağ paramadyan bulber perforan dalı tıkanmıştır (VA ana gövde ve PICA korunmuştur).',
  },
  med_babinski_l: {
    focalClotT: 0.72,
    explanation:
      'Hemimedüller infarkt işaretlenmesi tüm sol vertebral arterin tamamen tıkandığı anlamına gelmez; V4 düzeyinde sol medial ve lateral bulber perforanlar etkilenmiştir (tam VA oklüzyonu için serebellar PICA alanı da eşlik etmelidir).',
  },
  med_babinski_r: {
    focalClotT: 0.72,
    explanation:
      'Hemimedüller infarkt işaretlenmesi tüm sağ vertebral arterin tamamen tıkandığı anlamına gelmez; V4 düzeyinde sağ medial ve lateral bulber perforanlar etkilenmiştir (tam VA oklüzyonu için serebellar PICA alanı da eşlik etmelidir).',
  },
};

const CORTICAL_PCA_ZONE_IDS = new Set<string>([
  'cs_pca_l',
  'cs_pca_r',
  'cr_pca_l',
  'cr_pca_r',
  'bg_pca_l',
  'bg_pca_r',
  'tc_pca_l',
  'tc_pca_r',
  'tb_pca_l',
  'tb_pca_r',
  'tb_hippo_l',
  'tb_hippo_r',
]);

const PERCHERON_MESODIENCEPHALIC_ZONE_IDS = new Set<string>([
  'tc_thalamoperf_l',
  'tc_thalamoperf_r',
  'tb_mesodiencephalic_l',
  'tb_mesodiencephalic_r',
  'mb_mesodiencephalic_l',
  'mb_mesodiencephalic_r',
]);

const DORSAL_TECTUM_ZONE_IDS = new Set<string>(['mb_parinaud_l', 'mb_parinaud_r']);

const PONTINE_PERFORATOR_ZONE_IDS = new Set<string>([
  'up_paramedian_l',
  'up_paramedian_r',
  'up_ataxic_l',
  'up_ataxic_r',
  'up_foville_l',
  'up_foville_r',
  'lp_millard_l',
  'lp_millard_r',
]);

/**
 * Resolves single or multi-area MR selections into either a direct branch/perforating
 * artery (single focus or brainstem-only perforators) or a proximal parent main-trunk occlusion
 * (e.g., MCA M1 stem, ICA trunk, ACA A1-A2 stem, PCA P1 stem, VA V4, or Basilar trunk/tip)
 * ONLY when multiple areas fed by the same arterial tree genuinely support trunk occlusion.
 */
export function resolveMultiZoneOcclusion(
  zones: SliceLesionZone[],
): ResolvedMultiZoneOcclusion | null {
  if (zones.length === 0) return null;

  const lastZone = zones[zones.length - 1];
  if (zones.length === 1) {
    // Basal ganglia slice cortical MCA zone alone (without deep lenticulostriate) is NOT proximal M1 root occlusion
    if (lastZone.id === 'bg_mca_full_l') {
      const c = getZoneCulpritArtery(lastZone);
      return {
        occludedArteryIds: ['mca_sup_l', 'mca_inf_l'],
        primaryArteryId: 'mca_sup_l',
        culpritArtery: c,
        culpritArteryNames: {
          mca_sup_l: 'Sol MCA M2 Süperior Dalı',
          mca_inf_l: 'Sol MCA M2 İnferior Dalı',
        },
        syndromeId: lastZone.syndromeId,
        isMainTrunkUpgrade: false,
        trunkExplanation:
          'Bazal ganglionlar kesitinde derin MCA (putamen/kapsül — lentikülostriat) alanı işaretlenmeden yalnızca kortikal alanın işaretlenmesi proksimal M1 kök oklüzyonu anlamına gelmez; M1 kök için derin lentikülostriat alan da işaretlenmelidir.',
      };
    }
    if (lastZone.id === 'bg_mca_full_r') {
      const c = getZoneCulpritArtery(lastZone);
      return {
        occludedArteryIds: ['mca_sup_r', 'mca_inf_r'],
        primaryArteryId: 'mca_sup_r',
        culpritArtery: c,
        culpritArteryNames: {
          mca_sup_r: 'Sağ MCA M2 Süperior Dalı',
          mca_inf_r: 'Sağ MCA M2 İnferior Dalı',
        },
        syndromeId: lastZone.syndromeId,
        isMainTrunkUpgrade: false,
        trunkExplanation:
          'Bazal ganglionlar kesitinde derin MCA (putamen/kapsül — lentikülostriat) alanı işaretlenmeden yalnızca kortikal alanın işaretlenmesi proksimal M1 kök oklüzyonu anlamına gelmez; M1 kök için derin lentikülostriat alan da işaretlenmelidir.',
      };
    }

    // Focal brainstem / thalamic perforators: parent major trunk (Basilar, VA, PCA) is NOT completely occluded
    const perfMeta = POSTERIOR_PERFORATOR_ZONE_META[lastZone.id];
    const c = getZoneCulpritArtery(lastZone);
    if (perfMeta) {
      return {
        occludedArteryIds: [lastZone.arteryId],
        primaryArteryId: lastZone.arteryId,
        culpritArtery: c,
        culpritArteryNames: { [lastZone.arteryId]: c.name },
        syndromeId: lastZone.syndromeId,
        isMainTrunkUpgrade: false,
        isPerforatorOnly: true,
        focalClotT: perfMeta.focalClotT,
        trunkExplanation: perfMeta.explanation,
      };
    }

    return {
      occludedArteryIds: [lastZone.arteryId],
      primaryArteryId: lastZone.arteryId,
      culpritArtery: c,
      culpritArteryNames: { [lastZone.arteryId]: c.name },
      syndromeId: lastZone.syndromeId,
      isMainTrunkUpgrade: false,
      trunkExplanation: null,
    };
  }

  const arteryIds = new Set<ArteryId>(zones.map((z) => z.arteryId));
  const territoryIds = new Set<TerritoryId>(zones.map((z) => z.territoryId));
  const tree = getZoneVascularTree(zones[0]);

  const makeTrunkResult = (
    arteryId: ArteryId,
    name: string,
    origin: string,
    syndromeId: string,
    trunkExplanation: string,
  ): ResolvedMultiZoneOcclusion => ({
    occludedArteryIds: [arteryId],
    primaryArteryId: arteryId,
    culpritArtery: { name, origin },
    culpritArteryNames: { [arteryId]: name },
    syndromeId,
    isMainTrunkUpgrade: true,
    trunkExplanation,
  });

  // 1. LEFT CAROTID SYSTEM (Sol MCA M1 Kök vs Çoklu M2 Kortikal Dal / Sol ACA / Sol İKA)
  if (tree === 'carotid_l') {
    const allLeftMca = Array.from(arteryIds).every((id) => LEFT_MCA_ARTERIES.has(id));
    if (allLeftMca) {
      const hasBgCortical = zones.some((z) => z.id === 'bg_mca_full_l');
      const hasDeepLsa = arteryIds.has('lsa_l');
      const hasCorticalSup = arteryIds.has('mca_sup_l');
      const hasCorticalInf = arteryIds.has('mca_inf_l');
      const hasAntTemporal = zones.some((z) => z.id === 'tb_mca_m1_l');
      const hasCorticalAny = hasBgCortical || hasCorticalSup || hasCorticalInf || hasAntTemporal;

      // True proximal MCA M1 stem occlusion strictly requires deep lenticulostriate + cortical MCA involvement
      if (hasDeepLsa && hasCorticalAny) {
        return makeTrunkResult(
          'mca_m1_l',
          'Sol MCA M1 Kök (Proksimal Ana Gövde)',
          'Sol Orta Serebral Arter Proksimal M1 · Kortikal + Derin Lentikülostriat Tutulum',
          'mca_m1_syndrome',
          'Derin lentikülostriat (striatokapsüler) alan ve kortikal MCA dalı birlikte etkilendiği için proksimal Sol MCA M1 kök oklüzyonu olarak değerlendirildi.',
        );
      }

      // Cortical MCA involvement (including basal ganglia cortical strip or two cortical divisions) WITHOUT lenticulostriate is NOT proximal M1 root occlusion
      const corticalBranches: ArteryId[] = [];
      if (hasCorticalSup || hasBgCortical) corticalBranches.push('mca_sup_l');
      if (hasCorticalInf || hasBgCortical) corticalBranches.push('mca_inf_l');
      if (corticalBranches.length >= 2 || (hasAntTemporal && corticalBranches.length >= 1)) {
        const occludedIds: ArteryId[] = Array.from(
          new Set(
            corticalBranches.length >= 2
              ? corticalBranches
              : hasCorticalSup
                ? ['mca_sup_l', 'mca_inf_l']
                : ['mca_inf_l'],
          ),
        );
        const bothDivisions = occludedIds.length >= 2;
        const branchNames: Partial<Record<ArteryId, string>> = {};
        if (occludedIds.includes('mca_sup_l')) branchNames.mca_sup_l = 'Sol MCA M2 Süperior Dalı';
        if (occludedIds.includes('mca_inf_l')) {
          branchNames.mca_inf_l = bothDivisions
            ? 'Sol MCA M2 İnferior Dalı'
            : 'Sol MCA M2 İnferior + Anterior Temporal Dalı';
        }
        return {
          occludedArteryIds: occludedIds,
          primaryArteryId: occludedIds[0],
          culpritArtery: {
            name: bothDivisions
              ? 'Sol MCA Çoklu Kortikal Dal (M2 Süperior + İnferior)'
              : 'Sol MCA Çoklu Kortikal Dal (M2 İnferior + Anterior Temporal)',
            origin: 'Sol MCA M2 Kortikal Divizyonlar · Derin Lentikülostriatlar Korunmuş',
          },
          culpritArteryNames: branchNames,
          syndromeId: lastZone.syndromeId,
          isMainTrunkUpgrade: false,
          trunkExplanation:
            'Derin lentikülostriat (putamen/kapsül) alanı işaretlenmeden yalnızca kortikal MCA dallarının tutulumu proksimal M1 kök oklüzyonu anlamına gelmez (çoklu M2 kortikal dal / distal bifürkasyon tutulumu; M1 kök için derin striatokapsüler tutulum gerekir).',
        };
      }

      if (hasCorticalSup) {
        return {
          occludedArteryIds: ['mca_sup_l'],
          primaryArteryId: 'mca_sup_l',
          culpritArtery: {
            name: 'Sol MCA M2 Süperior Divizyon Dalı',
            origin: 'Sol MCA Süperior Kortikal Divizyon · Çoklu Frontal/Motor Odak',
          },
          culpritArteryNames: { mca_sup_l: 'Sol MCA M2 Süperior Divizyon Dalı' },
          syndromeId: 'mca_sup_syndrome',
          isMainTrunkUpgrade: false,
          trunkExplanation:
            'Seçilen alanlar Sol MCA M2 Süperior kortikal divizyonu içinde yer alır; proksimal M1 kök ve derin lentikülostriatlar korunmuştur.',
        };
      }
      if (hasCorticalInf) {
        return {
          occludedArteryIds: ['mca_inf_l'],
          primaryArteryId: 'mca_inf_l',
          culpritArtery: {
            name: 'Sol MCA M2 İnferior Divizyon Dalı',
            origin: 'Sol MCA İnferior Kortikal Divizyon · Temporoparietal Odak',
          },
          culpritArteryNames: { mca_inf_l: 'Sol MCA M2 İnferior Divizyon Dalı' },
          syndromeId: 'mca_inf_syndrome',
          isMainTrunkUpgrade: false,
          trunkExplanation:
            'Seçilen alanlar Sol MCA M2 İnferior kortikal divizyonu içinde yer alır; proksimal M1 kök ve derin lentikülostriatlar korunmuştur.',
        };
      }
      if (hasDeepLsa) {
        return {
          occludedArteryIds: ['lsa_l'],
          primaryArteryId: 'lsa_l',
          culpritArtery: {
            name: 'Sol Lateral Lentikülostriat Perforan Grubu',
            origin: 'Sol MCA M1 Derin Striatokapsüler Perforanları',
          },
          culpritArteryNames: { lsa_l: 'Sol Lateral Lentikülostriat Perforanlar' },
          syndromeId: 'lacunar_syndrome',
          isMainTrunkUpgrade: false,
          trunkExplanation:
            'Seçilen derin odaklar Sol MCA M1 lentikülostriat perforan grubunun sulama alanındadır; kortikal MCA dalları korunmuştur.',
        };
      }
    }

    if (arteryIds.size === 1 && arteryIds.has('aca_l')) {
      return makeTrunkResult(
        'aca_l',
        'Sol ACA A1-A2 Kök (Ana Gövde)',
        'Sol Anterior Serebral Arter Proksimal Segmenti',
        'aca_syndrome',
        'Medial frontal ve bazal/derin alanların birlikte tutulumu Sol ACA ana gövde tıkanıklığını gösterir.',
      );
    }

    // Combined ACA + MCA or ICA watershed + MCA/ACA -> Sol İKA Ana Gövde
    return makeTrunkResult(
      'ica_l',
      'Sol İnternal Karotid Arter (İKA) Ana Gövde',
      'Sol İKA Proksimal / Bifürkasyon · ACA + MCA Alanı',
      'ica_syndrome',
      'Sol MCA ve ACA / sınır zonu alanlarının birlikte tutulumu proksimal Sol İKA ana gövde tıkanıklığını gösterir.',
    );
  }

  // 2. RIGHT CAROTID SYSTEM (Sağ MCA M1 Kök vs Çoklu M2 Kortikal Dal / Sağ ACA / Sağ İKA)
  if (tree === 'carotid_r') {
    const allRightMca = Array.from(arteryIds).every((id) => RIGHT_MCA_ARTERIES.has(id));
    if (allRightMca) {
      const hasBgCortical = zones.some((z) => z.id === 'bg_mca_full_r');
      const hasDeepLsa = arteryIds.has('lsa_r');
      const hasCorticalSup = arteryIds.has('mca_sup_r');
      const hasCorticalInf = arteryIds.has('mca_inf_r');
      const hasAntTemporal = zones.some((z) => z.id === 'tb_mca_m1_r');
      const hasCorticalAny = hasBgCortical || hasCorticalSup || hasCorticalInf || hasAntTemporal;

      // True proximal MCA M1 stem occlusion strictly requires deep lenticulostriate + cortical MCA involvement
      if (hasDeepLsa && hasCorticalAny) {
        return makeTrunkResult(
          'mca_m1_r',
          'Sağ MCA M1 Kök (Proksimal Ana Gövde)',
          'Sağ Orta Serebral Arter Proksimal M1 · Kortikal + Derin Lentikülostriat Tutulum',
          'mca_r_syndrome',
          'Derin lentikülostriat (striatokapsüler) alan ve kortikal MCA dalı birlikte etkilendiği için proksimal Sağ MCA M1 kök oklüzyonu olarak değerlendirildi.',
        );
      }

      // Cortical MCA involvement (including basal ganglia cortical strip or two cortical divisions) WITHOUT lenticulostriate is NOT proximal M1 root occlusion
      const corticalBranches: ArteryId[] = [];
      if (hasCorticalSup || hasBgCortical) corticalBranches.push('mca_sup_r');
      if (hasCorticalInf || hasBgCortical) corticalBranches.push('mca_inf_r');
      if (corticalBranches.length >= 2 || (hasAntTemporal && corticalBranches.length >= 1)) {
        const occludedIds: ArteryId[] = Array.from(
          new Set(
            corticalBranches.length >= 2
              ? corticalBranches
              : hasCorticalSup
                ? ['mca_sup_r', 'mca_inf_r']
                : ['mca_inf_r'],
          ),
        );
        const bothDivisions = occludedIds.length >= 2;
        const branchNames: Partial<Record<ArteryId, string>> = {};
        if (occludedIds.includes('mca_sup_r')) branchNames.mca_sup_r = 'Sağ MCA M2 Süperior Dalı';
        if (occludedIds.includes('mca_inf_r')) {
          branchNames.mca_inf_r = bothDivisions
            ? 'Sağ MCA M2 İnferior Dalı'
            : 'Sağ MCA M2 İnferior + Anterior Temporal Dalı';
        }
        return {
          occludedArteryIds: occludedIds,
          primaryArteryId: occludedIds[0],
          culpritArtery: {
            name: bothDivisions
              ? 'Sağ MCA Çoklu Kortikal Dal (M2 Süperior + İnferior)'
              : 'Sağ MCA Çoklu Kortikal Dal (M2 İnferior + Anterior Temporal)',
            origin: 'Sağ MCA M2 Kortikal Divizyonlar · Derin Lentikülostriatlar Korunmuş',
          },
          culpritArteryNames: branchNames,
          syndromeId: lastZone.syndromeId,
          isMainTrunkUpgrade: false,
          trunkExplanation:
            'Derin lentikülostriat (putamen/kapsül) alanı işaretlenmeden yalnızca kortikal MCA dallarının tutulumu proksimal M1 kök oklüzyonu anlamına gelmez (çoklu M2 kortikal dal / distal bifürkasyon tutulumu; M1 kök için derin striatokapsüler tutulum gerekir).',
        };
      }

      if (hasCorticalSup) {
        return {
          occludedArteryIds: ['mca_sup_r'],
          primaryArteryId: 'mca_sup_r',
          culpritArtery: {
            name: 'Sağ MCA M2 Süperior Divizyon Dalı',
            origin: 'Sağ MCA Süperior Kortikal Divizyon · Çoklu Frontal/Motor Odak',
          },
          culpritArteryNames: { mca_sup_r: 'Sağ MCA M2 Süperior Divizyon Dalı' },
          syndromeId: 'mca_r_syndrome',
          isMainTrunkUpgrade: false,
          trunkExplanation:
            'Seçilen alanlar Sağ MCA M2 Süperior kortikal divizyonu içinde yer alır; proksimal M1 kök ve derin lentikülostriatlar korunmuştur.',
        };
      }
      if (hasCorticalInf) {
        return {
          occludedArteryIds: ['mca_inf_r'],
          primaryArteryId: 'mca_inf_r',
          culpritArtery: {
            name: 'Sağ MCA M2 İnferior Divizyon Dalı',
            origin: 'Sağ MCA İnferior Kortikal Divizyon · Temporoparietal Odak',
          },
          culpritArteryNames: { mca_inf_r: 'Sağ MCA M2 İnferior Divizyon Dalı' },
          syndromeId: 'mca_r_syndrome',
          isMainTrunkUpgrade: false,
          trunkExplanation:
            'Seçilen alanlar Sağ MCA M2 İnferior kortikal divizyonu içinde yer alır; proksimal M1 kök ve derin lentikülostriatlar korunmuştur.',
        };
      }
      if (hasDeepLsa) {
        return {
          occludedArteryIds: ['lsa_r'],
          primaryArteryId: 'lsa_r',
          culpritArtery: {
            name: 'Sağ Lateral Lentikülostriat Perforan Grubu',
            origin: 'Sağ MCA M1 Derin Striatokapsüler Perforanları',
          },
          culpritArteryNames: { lsa_r: 'Sağ Lateral Lentikülostriat Perforanlar' },
          syndromeId: 'lacunar_syndrome',
          isMainTrunkUpgrade: false,
          trunkExplanation:
            'Seçilen derin odaklar Sağ MCA M1 lentikülostriat perforan grubunun sulama alanındadır; kortikal MCA dalları korunmuştur.',
        };
      }
    }

    if (arteryIds.size === 1 && arteryIds.has('aca_r')) {
      return makeTrunkResult(
        'aca_r',
        'Sağ ACA A1-A2 Kök (Ana Gövde)',
        'Sağ Anterior Serebral Arter Proksimal Segmenti',
        'aca_syndrome',
        'Medial frontal ve bazal/derin alanların birlikte tutulumu Sağ ACA ana gövde tıkanıklığını gösterir.',
      );
    }

    return makeTrunkResult(
      'ica_r',
      'Sağ İnternal Karotid Arter (İKA) Ana Gövde',
      'Sağ İKA Proksimal / Bifürkasyon · ACA + MCA Alanı',
      'mca_r_syndrome',
      'Sağ MCA ve ACA / sınır zonu alanlarının birlikte tutulumu proksimal Sağ İKA ana gövde tıkanıklığını gösterir.',
    );
  }

  // 3. POSTERIOR / VERTEBROBASILAR SYSTEM (Distinguish Focal Brainstem/Thalamic Perforators vs True Main Trunk Occlusion)
  if (arteryIds.size === 1 && arteryIds.has('pca_l')) {
    const hasCorticalPca = zones.some((z) => CORTICAL_PCA_ZONE_IDS.has(z.id));
    const hasDeepOrMidbrainPca = zones.some((z) => Boolean(POSTERIOR_PERFORATOR_ZONE_META[z.id]));

    if (hasCorticalPca && hasDeepOrMidbrainPca) {
      return makeTrunkResult(
        'pca_l',
        'Sol PCA P1 Kök (Proksimal Ana Gövde)',
        'Sol Posterior Serebral Arter Proksimal P1 · Kortikal + Derin/Mezensefalik Tutulum',
        'pca_syndrome',
        'Hem kortikal oksipital/temporal PCA alanı hem de talamik/mezensefalik perforan alan birlikte etkilendiği için proksimal Sol PCA P1 kök tıkanıklığı olarak değerlendirildi.',
      );
    }

    if (hasDeepOrMidbrainPca && !hasCorticalPca) {
      const focalT = POSTERIOR_PERFORATOR_ZONE_META[lastZone.id]?.focalClotT ?? 0.18;
      return {
        occludedArteryIds: ['pca_l'],
        primaryArteryId: 'pca_l',
        culpritArtery: {
          name: 'Sol PCA P1-P2 Perforan Dalları (Mezensefalon / Talamus)',
          origin: 'Sol PCA Derin Perforanları · Sol PCA Ana Gövdesi & Oksipital Korteks Açık',
        },
        culpritArteryNames: { pca_l: 'Sol PCA P1-P2 Perforan Dalları' },
        syndromeId: lastZone.syndromeId,
        isMainTrunkUpgrade: false,
        isPerforatorOnly: true,
        focalClotT: focalT,
        trunkExplanation:
          'Oksipital/temporal kortikal alan işaretlenmeden yalnızca mezensefalik veya talamik alanların işaretlenmesi tüm Sol PCA ana gövdesinin tıkandığı anlamına gelmez; PCA P1-P2 perforan dal tutulumudur.',
      };
    }

    return {
      occludedArteryIds: ['pca_l'],
      primaryArteryId: 'pca_l',
      culpritArtery: {
        name: 'Sol PCA Kortikal Dalları (P2-P4)',
        origin: 'Sol Posterior Serebral Arter Distal Kortikal Dalları · Mezensefalon/Talamus Korunmuş',
      },
      culpritArteryNames: { pca_l: 'Sol PCA P2-P4 Kortikal Dalları' },
      syndromeId: 'pca_syndrome',
      isMainTrunkUpgrade: false,
      trunkExplanation:
        'Seçilen alanlar Sol PCA kortikal/hipokampal sulama alanındadır; mezensefalon ve talamus perforanları korunduğu için proksimal P1 kök değil, distal PCA kortikal dal tutulumudur.',
    };
  }

  if (arteryIds.size === 1 && arteryIds.has('pca_r')) {
    const hasCorticalPca = zones.some((z) => CORTICAL_PCA_ZONE_IDS.has(z.id));
    const hasDeepOrMidbrainPca = zones.some((z) => Boolean(POSTERIOR_PERFORATOR_ZONE_META[z.id]));

    if (hasCorticalPca && hasDeepOrMidbrainPca) {
      return makeTrunkResult(
        'pca_r',
        'Sağ PCA P1 Kök (Proksimal Ana Gövde)',
        'Sağ Posterior Serebral Arter Proksimal P1 · Kortikal + Derin/Mezensefalik Tutulum',
        'pca_syndrome',
        'Hem kortikal oksipital/temporal PCA alanı hem de talamik/mezensefalik perforan alan birlikte etkilendiği için proksimal Sağ PCA P1 kök tıkanıklığı olarak değerlendirildi.',
      );
    }

    if (hasDeepOrMidbrainPca && !hasCorticalPca) {
      const focalT = POSTERIOR_PERFORATOR_ZONE_META[lastZone.id]?.focalClotT ?? 0.18;
      return {
        occludedArteryIds: ['pca_r'],
        primaryArteryId: 'pca_r',
        culpritArtery: {
          name: 'Sağ PCA P1-P2 Perforan Dalları (Mezensefalon / Talamus)',
          origin: 'Sağ PCA Derin Perforanları · Sağ PCA Ana Gövdesi & Oksipital Korteks Açık',
        },
        culpritArteryNames: { pca_r: 'Sağ PCA P1-P2 Perforan Dalları' },
        syndromeId: lastZone.syndromeId,
        isMainTrunkUpgrade: false,
        isPerforatorOnly: true,
        focalClotT: focalT,
        trunkExplanation:
          'Oksipital/temporal kortikal alan işaretlenmeden yalnızca mezensefalik veya talamik alanların işaretlenmesi tüm Sağ PCA ana gövdesinin tıkandığı anlamına gelmez; PCA P1-P2 perforan dal tutulumudur.',
      };
    }

    return {
      occludedArteryIds: ['pca_r'],
      primaryArteryId: 'pca_r',
      culpritArtery: {
        name: 'Sağ PCA Kortikal Dalları (P2-P4)',
        origin: 'Sağ Posterior Serebral Arter Distal Kortikal Dalları · Mezensefalon/Talamus Korunmuş',
      },
      culpritArteryNames: { pca_r: 'Sağ PCA P2-P4 Kortikal Dalları' },
      syndromeId: 'pca_syndrome',
      isMainTrunkUpgrade: false,
      trunkExplanation:
        'Seçilen alanlar Sağ PCA kortikal/hipokampal sulama alanındadır; mezensefalon ve talamus perforanları korunduğu için proksimal P1 kök değil, distal PCA kortikal dal tutulumudur.',
    };
  }

  if (arteryIds.size === 1 && arteryIds.has('aica_l')) {
    return {
      occludedArteryIds: ['aica_l'],
      primaryArteryId: 'aica_l',
      culpritArtery: {
        name: 'Sol AICA (Lateral Pons + Anterolateral Serebellum)',
        origin: 'Sol Arteria Cerebelli Inferior Anterior (Baziler Ana Gövde Açık)',
      },
      culpritArteryNames: { aica_l: 'Sol AICA (Lateral Pons + Serebellum)' },
      syndromeId: 'aica_syndrome',
      isMainTrunkUpgrade: false,
      trunkExplanation:
        'Seçilen pontin ve anterolateral serebellar alanların tamamı Sol AICA sulama alanındadır; baziler ana gövde korunmuştur.',
    };
  }
  if (arteryIds.size === 1 && arteryIds.has('aica_r')) {
    return {
      occludedArteryIds: ['aica_r'],
      primaryArteryId: 'aica_r',
      culpritArtery: {
        name: 'Sağ AICA (Lateral Pons + Anterolateral Serebellum)',
        origin: 'Sağ Arteria Cerebelli Inferior Anterior (Baziler Ana Gövde Açık)',
      },
      culpritArteryNames: { aica_r: 'Sağ AICA (Lateral Pons + Serebellum)' },
      syndromeId: 'aica_syndrome',
      isMainTrunkUpgrade: false,
      trunkExplanation:
        'Seçilen pontin ve anterolateral serebellar alanların tamamı Sağ AICA sulama alanındadır; baziler ana gövde korunmuştur.',
    };
  }
  if (arteryIds.size === 1 && arteryIds.has('pica_l')) {
    return {
      occludedArteryIds: ['pica_l'],
      primaryArteryId: 'pica_l',
      culpritArtery: {
        name: 'Sol PICA (Lateral Medulla + İnferior Serebellum)',
        origin: 'Sol Arteria Cerebelli Inferior Posterior (Vertebral Ana Gövde Açık)',
      },
      culpritArteryNames: { pica_l: 'Sol PICA (Lateral Medulla + Serebellum)' },
      syndromeId: 'wallenberg_syndrome',
      isMainTrunkUpgrade: false,
      trunkExplanation:
        'Seçilen lateral medüller ve posteroinferior serebellar alanların tamamı Sol PICA sulama alanındadır; vertebral ana gövde korunmuştur.',
    };
  }
  if (arteryIds.size === 1 && arteryIds.has('pica_r')) {
    return {
      occludedArteryIds: ['pica_r'],
      primaryArteryId: 'pica_r',
      culpritArtery: {
        name: 'Sağ PICA (Lateral Medulla + İnferior Serebellum)',
        origin: 'Sağ Arteria Cerebelli Inferior Posterior (Vertebral Ana Gövde Açık)',
      },
      culpritArteryNames: { pica_r: 'Sağ PICA (Lateral Medulla + Serebellum)' },
      syndromeId: 'wallenberg_syndrome',
      isMainTrunkUpgrade: false,
      trunkExplanation:
        'Seçilen lateral medüller ve posteroinferior serebellar alanların tamamı Sağ PICA sulama alanındadır; vertebral ana gövde korunmuştur.',
    };
  }
  if (arteryIds.size === 1 && arteryIds.has('sca_l')) {
    return {
      occludedArteryIds: ['sca_l'],
      primaryArteryId: 'sca_l',
      culpritArtery: {
        name: 'Sol SCA (Süperior Serebellum & Pedinkül)',
        origin: 'Sol Arteria Cerebelli Superior (Baziler Ana Gövde Açık)',
      },
      culpritArteryNames: { sca_l: 'Sol SCA (Süperior Serebellum)' },
      syndromeId: 'sca_syndrome',
      isMainTrunkUpgrade: false,
      trunkExplanation:
        'Seçilen üst serebellar alanların tamamı Sol SCA sulama alanındadır; baziler ana gövde korunmuştur.',
    };
  }
  if (arteryIds.size === 1 && arteryIds.has('sca_r')) {
    return {
      occludedArteryIds: ['sca_r'],
      primaryArteryId: 'sca_r',
      culpritArtery: {
        name: 'Sağ SCA (Süperior Serebellum & Pedinkül)',
        origin: 'Sağ Arteria Cerebelli Superior (Baziler Ana Gövde Açık)',
      },
      culpritArteryNames: { sca_r: 'Sağ SCA (Süperior Serebellum)' },
      syndromeId: 'sca_syndrome',
      isMainTrunkUpgrade: false,
      trunkExplanation:
        'Seçilen üst serebellar alanların tamamı Sağ SCA sulama alanındadır; baziler ana gövde korunmuştur.',
    };
  }

  // Bilateral or unilateral Paramedian Thalamoperforator / Mesodiencephalic / Dorsal Tectum perforators -> NOT full basilar trunk occlusion
  const allParamedianOrTectum = zones.every(
    (z) => PERCHERON_MESODIENCEPHALIC_ZONE_IDS.has(z.id) || DORSAL_TECTUM_ZONE_IDS.has(z.id),
  );
  if (allParamedianOrTectum) {
    const hasLeft = zones.some((z) => z.side === 'Sol');
    const hasRight = zones.some((z) => z.side === 'Sağ');
    const onlyTectum = zones.every((z) => DORSAL_TECTUM_ZONE_IDS.has(z.id));

    if (onlyTectum) {
      const sidePrefix = hasLeft && hasRight ? 'Bilateral ' : hasLeft ? 'Sol ' : 'Sağ ';
      const targetArtery: ArteryId = hasLeft && !hasRight ? 'pca_l' : !hasLeft && hasRight ? 'pca_r' : 'basilar';
      return {
        occludedArteryIds: [targetArtery],
        primaryArteryId: targetArtery,
        culpritArtery: {
          name: `${sidePrefix}Kuvadrigeminal & Posterior Medial Koroidal Arterler (Dorsal Tektum)`,
          origin: 'PCA P1-P2 Tektal Perforan Dalları · PCA & Baziler Ana Gövdesi Açık',
        },
        culpritArteryNames: { [targetArtery]: `${sidePrefix}Kuvadrigeminal / Tektal Perforanlar` },
        syndromeId: 'parinaud_syndrome',
        isMainTrunkUpgrade: false,
        isPerforatorOnly: true,
        focalClotT: targetArtery === 'basilar' ? 0.94 : 0.22,
        trunkExplanation:
          'Dorsal mezensefalon (tektum) perforan alanlarının tutulumu tüm baziler veya PCA ana gövdesinin tıkandığı anlamına gelmez; tektal perforan dalları etkilenmiştir.',
      };
    }

    if (hasLeft && hasRight) {
      return {
        occludedArteryIds: ['basilar'],
        primaryArteryId: 'basilar',
        culpritArtery: {
          name: 'Percheron Arteri (Bilateral Paramadyan Talamoperforan)',
          origin: 'Tek PCA P1 Kaynaklı Ortak Talamoperforan · Baziler & PCA Ana Gövdesi Açık',
        },
        culpritArteryNames: { basilar: 'Percheron Arteri (Bilateral Talamoperforan)' },
        syndromeId: 'top_of_basilar_syndrome',
        isMainTrunkUpgrade: false,
        isPerforatorOnly: true,
        focalClotT: 0.95,
        trunkExplanation:
          'Her iki taraf paramadyan talamus / mezodiensefalik alanın birlikte tutulumu Percheron arteri (tek ortak talamoperforan dal) oklüzyonunu gösterir; baziler ve PCA ana gövdeleri korunmuştur.',
      };
    }

    const sidePrefix = hasLeft ? 'Sol ' : 'Sağ ';
    const targetArtery: ArteryId = hasLeft ? 'pca_l' : 'pca_r';
    return {
      occludedArteryIds: [targetArtery],
      primaryArteryId: targetArtery,
      culpritArtery: {
        name: `${sidePrefix}Talamoperforan Arterler (${sidePrefix}Paramadyan Talamus / Mezodiensefalon)`,
        origin: `${sidePrefix}PCA P1 Paramadyan Perforanları · ${sidePrefix}PCA Ana Gövdesi Açık`,
      },
      culpritArteryNames: { [targetArtery]: `${sidePrefix}Talamoperforan Arterler` },
      syndromeId: 'top_of_basilar_syndrome',
      isMainTrunkUpgrade: false,
      isPerforatorOnly: true,
      focalClotT: 0.14,
      trunkExplanation:
        'Tek taraflı paramadyan talamus veya mezodiensefalik alan tutulumu aynı taraf PCA P1 talamoperforan arter dalına aittir; karşı taraf da tutulduğunda Percheron arteri düşünülür.',
    };
  }

  // Only pontine perforator zones (without cerebellar AICA/SCA or cortical PCA) -> NOT full basilar trunk occlusion
  const allPontinePerforators = zones.every((z) => PONTINE_PERFORATOR_ZONE_IDS.has(z.id));
  if (allPontinePerforators) {
    const allLeft = zones.every((z) => z.side === 'Sol');
    const allRight = zones.every((z) => z.side === 'Sağ');
    const isBilateralVentral =
      zones.some((z) => z.id === 'up_paramedian_l') &&
      zones.some((z) => z.id === 'up_paramedian_r');
    const sidePrefix = allLeft ? 'Sol ' : allRight ? 'Sağ ' : 'Bilateral ';
    const avgClotT =
      zones.reduce((acc, z) => acc + (POSTERIOR_PERFORATOR_ZONE_META[z.id]?.focalClotT ?? 0.5), 0) /
      zones.length;
    return {
      occludedArteryIds: ['basilar'],
      primaryArteryId: 'basilar',
      culpritArtery: {
        name: isBilateralVentral
          ? 'Bilateral Paramadyan Pontin Perforanlar (Ventral Pons / Locked-in)'
          : `${sidePrefix}Paramadyan & Kısa Sirkümferansiyel Pontin Perforan Dalları`,
        origin: 'Baziler Arter Pontin Perforanları · Baziler Ana Gövde, AICA, SCA & PCA Açık',
      },
      culpritArteryNames: {
        basilar: isBilateralVentral
          ? 'Bilateral Paramadyan Pontin Perforanlar'
          : `${sidePrefix}Pontin Perforan Dalları`,
      },
      syndromeId: isBilateralVentral ? 'basilar_syndrome' : lastZone.syndromeId,
      isMainTrunkUpgrade: false,
      isPerforatorOnly: true,
      focalClotT: avgClotT,
      trunkExplanation: isBilateralVentral
        ? 'Bilateral paramadyan ventral pons tutulumu Locked-in tablosu oluşturur; ancak serebellar (AICA/SCA) veya kortikal PCA alanları işaretlenmediği sürece tüm baziler gövde tam tıkalı kabul edilmez.'
        : 'Yalnızca pons perforan alanlarının işaretlenmesi tüm baziler arterin tamamen tıkandığı anlamına gelmez; ilgili pontin perforan dalları etkilenmiştir (distal AICA, SCA ve PCA korunmuştur).',
    };
  }

  // Left VA / Medulla: require BOTH VA medial/bulbar AND PICA territory for full VA V4 trunk occlusion
  const allLeftVa = Array.from(arteryIds).every((id) => id === 'va_l' || id === 'pica_l');
  if (allLeftVa) {
    const hasPicaL = arteryIds.has('pica_l');
    const hasVaL = arteryIds.has('va_l');
    if (hasVaL && hasPicaL) {
      return makeTrunkResult(
        'va_l',
        'Sol İntrakraniyal Vertebral Arter (V4) Ana Gövde',
        'Sol Arteria Vertebralis V4 · Medial Bulber + PICA Alanı',
        'babinski_nageotte_syndrome',
        'Hem medial medüller (ASA/VA) hem de PICA (lateral medulla/serebellum) alanının birlikte tutulumu Sol V4 Vertebral Arter ana gövde tıkanıklığını gösterir.',
      );
    }
    return {
      occludedArteryIds: ['va_l'],
      primaryArteryId: 'va_l',
      culpritArtery: {
        name: 'Sol Bulber Perforan Dalları (ASA + V4 Medüller Perforanlar)',
        origin: 'Sol Distal Vertebral Dal Düzeyi · Sol VA Ana Gövde & PICA Tam Tıkalı Değil',
      },
      culpritArteryNames: { va_l: 'Sol Bulber Perforan Dalları' },
      syndromeId: lastZone.syndromeId,
      isMainTrunkUpgrade: false,
      isPerforatorOnly: true,
      focalClotT: 0.72,
      trunkExplanation:
        'PICA serebellar alanı eşlik etmeden yalnızca bulber alanların işaretlenmesi tüm sol vertebral arterin tamamen tıkandığı anlamına gelmez; medüller perforan dalları etkilenmiştir.',
    };
  }

  // Right VA / Medulla: require BOTH VA medial/bulbar AND PICA territory for full VA V4 trunk occlusion
  const allRightVa = Array.from(arteryIds).every((id) => id === 'va_r' || id === 'pica_r');
  if (allRightVa) {
    const hasPicaR = arteryIds.has('pica_r');
    const hasVaR = arteryIds.has('va_r');
    if (hasVaR && hasPicaR) {
      return makeTrunkResult(
        'va_r',
        'Sağ İntrakraniyal Vertebral Arter (V4) Ana Gövde',
        'Sağ Arteria Vertebralis V4 · Medial Bulber + PICA Alanı',
        'babinski_nageotte_syndrome',
        'Hem medial medüller (ASA/VA) hem de PICA (lateral medulla/serebellum) alanının birlikte tutulumu Sağ V4 Vertebral Arter ana gövde tıkanıklığını gösterir.',
      );
    }
    return {
      occludedArteryIds: ['va_r'],
      primaryArteryId: 'va_r',
      culpritArtery: {
        name: 'Sağ Bulber Perforan Dalları (ASA + V4 Medüller Perforanlar)',
        origin: 'Sağ Distal Vertebral Dal Düzeyi · Sağ VA Ana Gövde & PICA Tam Tıkalı Değil',
      },
      culpritArteryNames: { va_r: 'Sağ Bulber Perforan Dalları' },
      syndromeId: lastZone.syndromeId,
      isMainTrunkUpgrade: false,
      isPerforatorOnly: true,
      focalClotT: 0.72,
      trunkExplanation:
        'PICA serebellar alanı eşlik etmeden yalnızca bulber alanların işaretlenmesi tüm sağ vertebral arterin tamamen tıkandığı anlamına gelmez; medüller perforan dalları etkilenmiştir.',
    };
  }

  // If ALL marked posterior zones are strictly brainstem/thalamic perforators (no cortical PCA and no major cerebellar branch), do NOT falsely claim complete Basilar/VA/PCA trunk occlusion
  const allPosteriorPerforatorsOnly = zones.every((z) => Boolean(POSTERIOR_PERFORATOR_ZONE_META[z.id]));
  if (allPosteriorPerforatorsOnly) {
    const primaryId = lastZone.arteryId;
    const focalT = POSTERIOR_PERFORATOR_ZONE_META[lastZone.id]?.focalClotT ?? 0.55;
    return {
      occludedArteryIds: [primaryId],
      primaryArteryId: primaryId,
      culpritArtery: {
        name: 'Çoklu Beyin Sapı / Derin Arka Dolaşım Perforan Dalları',
        origin: 'Vertebrobaziler Perforan Dallar · Ana Gövdeler Tam Tıkalı Değil',
      },
      culpritArteryNames: { [primaryId]: 'Çoklu Beyin Sapı Perforan Dalları' },
      syndromeId: lastZone.syndromeId,
      isMainTrunkUpgrade: false,
      isPerforatorOnly: true,
      focalClotT: focalT,
      trunkExplanation:
        'Yalnızca beyin sapı veya talamus perforan alanlarının işaretlenmesi tüm baziler arter, vertebral arter veya PCA ana gövdesinin tamamen tıkandığı anlamına gelmez; kortikal PCA ve serebellar ana dallar korunmuştur.',
    };
  }

  // True Top of the Basilar: requires bilateral cortical PCA OR cortical PCA + rostral brainstem/thalamus/SCA OR rostral brainstem + SCA (without lower pons/medulla)
  const hasCorticalPcaL = zones.some((z) => z.arteryId === 'pca_l' && CORTICAL_PCA_ZONE_IDS.has(z.id));
  const hasCorticalPcaR = zones.some((z) => z.arteryId === 'pca_r' && CORTICAL_PCA_ZONE_IDS.has(z.id));
  const hasCorticalPcaAny = hasCorticalPcaL || hasCorticalPcaR;
  const hasRostralBrainstemOrThalamus = zones.some(
    (z) =>
      PERCHERON_MESODIENCEPHALIC_ZONE_IDS.has(z.id) ||
      territoryIds.has('midbrain_l') ||
      territoryIds.has('midbrain_r') ||
      territoryIds.has('midbrain_tegmentum_l') ||
      territoryIds.has('midbrain_tegmentum_r') ||
      territoryIds.has('midbrain_dorsal') ||
      territoryIds.has('thalamus_l') ||
      territoryIds.has('thalamus_r'),
  );
  const hasScaAny = arteryIds.has('sca_l') || arteryIds.has('sca_r');
  const hasLowerBrainstemOrAicaPica = zones.some(
    (z) =>
      z.sliceLevel === 'upper_pons' ||
      z.sliceLevel === 'lower_pons' ||
      z.sliceLevel === 'medulla' ||
      z.arteryId === 'aica_l' ||
      z.arteryId === 'aica_r' ||
      z.arteryId === 'pica_l' ||
      z.arteryId === 'pica_r' ||
      z.arteryId === 'va_l' ||
      z.arteryId === 'va_r',
  );

  const isTopOfBasilar =
    !hasLowerBrainstemOrAicaPica &&
    ((hasCorticalPcaL && hasCorticalPcaR) ||
      (hasCorticalPcaAny && (hasRostralBrainstemOrThalamus || hasScaAny)) ||
      (hasRostralBrainstemOrThalamus && hasScaAny));

  if (isTopOfBasilar) {
    // Only mark the affected distal bifurcation branches (PCA / SCA), NOT proximal basilar & AICA!
    const distalIds: ArteryId[] = [];
    const distalNames: Partial<Record<ArteryId, string>> = {};
    if (hasCorticalPcaL || arteryIds.has('pca_l')) {
      distalIds.push('pca_l');
      distalNames.pca_l = 'Sol PCA (Baziler Tepe Distal Dalı)';
    }
    if (hasCorticalPcaR || arteryIds.has('pca_r')) {
      distalIds.push('pca_r');
      distalNames.pca_r = 'Sağ PCA (Baziler Tepe Distal Dalı)';
    }
    if (arteryIds.has('sca_l')) {
      distalIds.push('sca_l');
      distalNames.sca_l = 'Sol SCA (Baziler Tepe Distal Dalı)';
    }
    if (arteryIds.has('sca_r')) {
      distalIds.push('sca_r');
      distalNames.sca_r = 'Sağ SCA (Baziler Tepe Distal Dalı)';
    }
    if (distalIds.length === 0) {
      distalIds.push('pca_l', 'pca_r');
      distalNames.pca_l = 'Sol PCA';
      distalNames.pca_r = 'Sağ PCA';
    }
    return {
      occludedArteryIds: distalIds,
      primaryArteryId: distalIds[0],
      culpritArtery: {
        name: 'Baziler Arter Tepesi (Top of the Basilar)',
        origin: 'Distal Baziler Bifürkasyon · Proksimal Baziler & AICA Korunmuş',
      },
      culpritArteryNames: distalNames,
      syndromeId: 'top_of_basilar_syndrome',
      isMainTrunkUpgrade: true,
      trunkExplanation:
        'Üst mezensefalon/talamus, SCA ve/veya bilateral kortikal PCA alanlarının birlikte tutulumu Baziler Arter Tepe (distal bifürkasyon) tıkanıklığını gösterir; alt baziler gövde ve AICA korunmuştur.',
    };
  }

  return makeTrunkResult(
    'basilar',
    'Baziler Arter (Arteria Basilaris) Ana Gövde',
    'Arteria Basilaris · Çok Seviyeli Beyin Sapı + Serebellar / Kortikal PCA Tutulumu',
    'basilar_syndrome',
    'Arka dolaşımda hem beyin sapı hem de serebellar/kortikal dalların birlikte tutulumu Baziler Arter ana gövde oklüzyonunu gösterir.',
  );
}

/**
 * Returns up to 4 representative sibling MR zones fed by the same arterial tree
 * so the user can easily add branches to build a proximal main-trunk occlusion
 * (e.g., adding MCA Inferior + Lenticulostriate to MCA Superior -> MCA M1 trunk).
 */
export function getSuggestedSiblingZones(selectedZones: SliceLesionZone[]): SliceLesionZone[] {
  if (selectedZones.length === 0) return [];
  const tree = getZoneVascularTree(selectedZones[0]);
  const selectedIds = new Set(selectedZones.map((z) => z.id));
  const selectedTerritories = new Set(selectedZones.map((z) => z.territoryId));

  const candidates = SLICE_LESION_ZONES.filter(
    (z) => !selectedIds.has(z.id) && getZoneVascularTree(z) === tree,
  );

  // Prefer zones from sibling territories not yet marked (e.g., MCA Inf, LSA, ACA)
  const picked: SliceLesionZone[] = [];
  const seenTerritories = new Set<TerritoryId>(selectedTerritories);

  // First pass: prioritize immediate MCA M1 siblings if an MCA branch is selected
  const firstArtery = selectedZones[0].arteryId;
  const preferMcaL = LEFT_MCA_ARTERIES.has(firstArtery);
  const preferMcaR = RIGHT_MCA_ARTERIES.has(firstArtery);

  const firstSliceLevel = selectedZones[0].sliceLevel;
  const ordered = [...candidates].sort((a, b) => {
    const aSameMca =
      (preferMcaL && LEFT_MCA_ARTERIES.has(a.arteryId)) ||
      (preferMcaR && RIGHT_MCA_ARTERIES.has(a.arteryId));
    const bSameMca =
      (preferMcaL && LEFT_MCA_ARTERIES.has(b.arteryId)) ||
      (preferMcaR && RIGHT_MCA_ARTERIES.has(b.arteryId));
    if (aSameMca !== bSameMca) return aSameMca ? -1 : 1;
    // Prefer distinct arteryId first (e.g., adding deep LSA to cortical MCA -> M1 root)
    const aNewArtery = !selectedZones.some((s) => s.arteryId === a.arteryId);
    const bNewArtery = !selectedZones.some((s) => s.arteryId === b.arteryId);
    if (aNewArtery !== bNewArtery) return aNewArtery ? -1 : 1;
    // Prefer sibling zones visible on the same slice level (e.g., Putamen/Kapsül next to Cortical MCA)
    const aSameSlice = a.sliceLevel === firstSliceLevel;
    const bSameSlice = b.sliceLevel === firstSliceLevel;
    if (aSameSlice !== bSameSlice) return aSameSlice ? -1 : 1;
    return 0;
  });

  for (const z of ordered) {
    if (seenTerritories.has(z.territoryId)) continue;
    seenTerritories.add(z.territoryId);
    picked.push(z);
    if (picked.length >= 4) break;
  }

  return picked;
}
