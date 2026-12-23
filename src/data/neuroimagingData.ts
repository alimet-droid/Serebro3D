import { ArteryId, TerritoryId } from './neurovascularData';

export type ImagingModality = 'ct' | 'dwi' | 'adc' | 'flair';

export type AxialSliceLevelId =
  | 'high_convexity'
  | 'basal_ganglia'
  | 'midbrain'
  | 'pons_medulla';

export interface AxialSliceLevel {
  id: AxialSliceLevelId;
  name: string;
  shortName: string;
  anatomicalLandmark: string;
  zHeightMm: string;
}

export interface SliceLesionZone {
  territoryId: TerritoryId;
  arteryId: ArteryId;
  regionId: string;
  label: string;
  sliceLevel: AxialSliceLevelId;
  /** SVG path in 360x360 axial radiological coordinates (Viewer Left = Patient Right, Viewer Right = Patient Left) */
  path: string;
  /** Optional hyperdense vessel sign SVG path on Non-Contrast CT (e.g. hyperdense MCA or Basilar sign) */
  hyperdenseVesselPath?: string;
  hyperdenseVesselLabel?: string;
  ctSign: string;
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
    id: 'ct',
    label: 'BT (NCCT)',
    fullName: 'Kontrastsız Beyin BT',
    acuteSensitivity: 'Kanama dışlama altın standart · Erken infarktta hipodensite (3-6 saat+)',
  },
  {
    id: 'dwi',
    label: 'MR DWI',
    fullName: 'Difüzyon Ağırlıklı MR (b1000)',
    acuteSensitivity: 'Hiperakut iskemide en duyarlı (<30 dk) · Parlak hiperintens kısıtlanma',
  },
  {
    id: 'adc',
    label: 'MR ADC',
    fullName: 'Apparent Diffusion Coefficient Haritası',
    acuteSensitivity: 'Gerçek akut difüzyon kısıtlanmasını koyu hipointensite ile doğrular',
  },
  {
    id: 'flair',
    label: 'MR FLAIR',
    fullName: 'T2-FLAIR (BOS Baskılı)',
    acuteSensitivity: '4.5-6 saat sonrası belirgin hiperintensite (DWI-FLAIR uyumsuzluğu zaman göstergesi)',
  },
];

export const AXIAL_SLICE_LEVELS: AxialSliceLevel[] = [
  {
    id: 'high_convexity',
    name: 'Yüksek Kortikal Konveksite',
    shortName: 'Yüksek Konveksite',
    anatomicalLandmark: 'Sentrum Semiovale · Parasantral Lobül · Presentral Girus',
    zHeightMm: '+48 mm',
  },
  {
    id: 'basal_ganglia',
    name: 'Bazal Gangliyonlar & Kapsül (ASPECTS)',
    shortName: 'Bazal Gangliyonlar',
    anatomicalLandmark: 'Kaudat · Lentiform · İnternal Kapsül · Talamus · İnsula · Kalkarin',
    zHeightMm: '+14 mm',
  },
  {
    id: 'midbrain',
    name: 'Mezensefalon & Üst Serebellum',
    shortName: 'Mezensefalon',
    anatomicalLandmark: 'Serebral Pedinküller · İnferior Temporal · Süperior Serebellum',
    zHeightMm: '-12 mm',
  },
  {
    id: 'pons_medulla',
    name: 'Pons, Medulla & Posterior Fossa',
    shortName: 'Pons / Medulla',
    anatomicalLandmark: 'Ventral Pons · Pontoserebellar Köşe · Lateral Medulla · Serebellum',
    zHeightMm: '-28 mm',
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
  // HIGH CONVEXITY LEVEL
  {
    territoryId: 'aca_l',
    arteryId: 'aca_l',
    regionId: 'motor_leg_l',
    label: 'Sol ACA (Medial Frontal / Parasantral)',
    sliceLevel: 'high_convexity',
    path: 'M 183 62 C 204 62, 224 72, 228 96 L 222 198 C 216 218, 200 226, 183 226 Z',
    ctSign: 'Sol medial frontal-parietal kortekste kama şeklinde hipodensite ve gri-ak madde ayrım kaybı.',
    dwiSign: 'Sol parasagittal frontal lob ve parasantral lobülde parlak hiperintens difüzyon kısıtlanması.',
    adcSign: 'Sol medial frontal korteks boyunca belirgin düşük ADC (koyu hipointens) sinyal.',
    flairSign: 'Sol interhemisferik kortikal şeritte hiperintensite ve sulkal silinme.',
    timeWindowNote: 'ACA sulama alanı kortikal infarktı; bacak motor korteksi yüksek konveksitede net görülür.',
  },
  {
    territoryId: 'aca_r',
    arteryId: 'aca_r',
    regionId: 'motor_leg_l',
    label: 'Sağ ACA (Medial Frontal / Parasantral)',
    sliceLevel: 'high_convexity',
    path: 'M 177 62 C 156 62, 136 72, 132 96 L 138 198 C 144 218, 160 226, 177 226 Z',
    ctSign: 'Sağ medial frontal kortekste hipodens infarkt alanı.',
    dwiSign: 'Sağ parasagittal frontal lobda hiperintens difüzyon kısıtlanması.',
    adcSign: 'Sağ medial frontal alanda karşılık gelen hipointens ADC.',
    flairSign: 'Sağ parasagittal kortekste T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ ACA sulama alanı infarktı.',
  },
  {
    territoryId: 'mca_sup_l',
    arteryId: 'mca_sup_l',
    regionId: 'motor_face_arm_l',
    label: 'Sol MCA Süperior (Lateral Frontal / Motor)',
    sliceLevel: 'high_convexity',
    path: 'M 226 88 C 266 102, 294 140, 296 184 C 296 204, 286 216, 266 216 L 228 198 C 224 156, 222 122, 226 88 Z',
    ctSign: 'Sol frontal-parietal lateral konveksitede sulkuslarda silinme ve kortikal hipodensite.',
    dwiSign: 'Sol inferior frontal (Broca) ve presentral motor kortekste parlak DWI hiperintensitesi.',
    adcSign: 'Sol lateral frontal kortekste keskin koyu ADC düşüşü.',
    flairSign: 'Sol frontal-parietal kortikal kalınlaşma ve subakut FLAIR hiperintensitesi.',
    timeWindowNote: 'Yüksek konveksite kesitinde el/kol motor düğümü ("omega sign") ve Broca projeksiyonu etkilenir.',
  },

  // BASAL GANGLIA / ASPECTS LEVEL
  {
    territoryId: 'mca_full_l',
    arteryId: 'mca_m1_l',
    regionId: 'broca_l',
    label: 'Sol MCA Tam Alan (M1 + İnsula + Bazal Gangliyon)',
    sliceLevel: 'basal_ganglia',
    path: 'M 218 82 C 266 94, 304 142, 304 196 C 304 236, 284 268, 250 278 L 214 236 C 204 202, 202 152, 212 114 Z',
    hyperdenseVesselPath: 'M 198 164 Q 224 162, 252 172',
    hyperdenseVesselLabel: 'Hiperdens Sol MCA İşareti',
    ctSign: 'Hiperdens sol MCA işareti, sol insüler şerit kaybı, lentiform çekirdek sınır silinmesi ve geniş kama hipodensitesi (düşük ASPECTS).',
    dwiSign: 'Sol lateral frontotemporoparietal korteks, insula ve lentiform çekirdekte yaygın parlak difüzyon kısıtlanması.',
    adcSign: 'Sol MCA tüm sulama alanında homojen koyu ADC hipointensitesi.',
    flairSign: 'Sol MCA alanında belirgin parankimal hiperintensite, vasküler akım yavaşlaması (FLAIR hiperintens damar işareti) ve kitle etkisi.',
    timeWindowNote: 'Büyük damar tıkanıklığı (LVO): Erken BT ASPECTS skorlaması ve BT anjiyografi ile mekanik trombektomi değerlendirilir.',
  },
  {
    territoryId: 'mca_full_r',
    arteryId: 'mca_m1_r',
    regionId: 'parietal_neglect_r',
    label: 'Sağ MCA Tam Alan (Nondominant)',
    sliceLevel: 'basal_ganglia',
    path: 'M 142 82 C 94 94, 56 142, 56 196 C 56 236, 76 268, 110 278 L 146 236 C 156 202, 158 152, 148 114 Z',
    hyperdenseVesselPath: 'M 162 164 Q 136 162, 108 172',
    hyperdenseVesselLabel: 'Hiperdens Sağ MCA İşareti',
    ctSign: 'Sağ insüler şerit silinmesi, sağ MCA alanında erken hipodensite ve hiperdens sağ MCA işareti.',
    dwiSign: 'Sağ lateral frontoparietal ve temporal kortekste geniş DWI difüzyon kısıtlanması.',
    adcSign: 'Sağ MCA alanında belirgin koyu ADC karşılığı.',
    flairSign: 'Sağ hemisfer lateralinde yaygın FLAIR hiperintensitesi ve sulkal effasman.',
    timeWindowNote: 'Nondominant sağ hemisfer LVO; sol hemineglekt ve sol hemipleji ile koreledir.',
  },
  {
    territoryId: 'mca_inf_l',
    arteryId: 'mca_inf_l',
    regionId: 'wernicke_l',
    label: 'Sol MCA İnferior (Temporal / Wernicke)',
    sliceLevel: 'basal_ganglia',
    path: 'M 252 178 C 284 180, 304 202, 298 238 C 292 264, 266 280, 238 272 L 228 228 C 232 204, 240 186, 252 178 Z',
    ctSign: 'Sol posterior temporal ve inferior parietal kortekste fokal gri-ak madde ayrım kaybı.',
    dwiSign: 'Sol süperior temporal girus (Wernicke) ve angular girusta parlak difüzyon kısıtlanması.',
    adcSign: 'Sol temporoparietal bileşkede fokal hipointens ADC.',
    flairSign: 'Sol posterior temporal kortekste sınırlı FLAIR sinyal artışı.',
    timeWindowNote: 'Motor şerit ve bazal gangliyonlar korunmuştur; izole akıcı afazi ile uyumludur.',
  },
  {
    territoryId: 'lsa_l',
    arteryId: 'lsa_l',
    regionId: 'internal_capsule_l',
    label: 'Sol İnternal Kapsül & Lentiform (Laküner)',
    sliceLevel: 'basal_ganglia',
    path: 'M 206 162 C 218 156, 234 166, 236 184 C 234 202, 220 208, 206 198 C 198 188, 198 170, 206 162 Z',
    ctSign: 'Hiperakut dönemde BT sıklıkla normaldir; subakut evrede sol internal kapsül arka bacağı/putamende <15 mm küçük hipodens lakün görülür.',
    dwiSign: 'Sol internal kapsül arka bacağında keskin sınırlı, küçük (<15 mm) parlak noktasal hiperintensite.',
    adcSign: 'Aynı odakta küçük koyu hipointens ADC düşüşü.',
    flairSign: 'Subakut/kronik dönemde çevresi gliotik rimli küçük fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Laküner infarktlarda BT duyarlılığı düşüktür; kesin tanı için MR-DWI esastır.',
  },
  {
    territoryId: 'lsa_r',
    arteryId: 'lsa_r',
    regionId: 'internal_capsule_l',
    label: 'Sağ İnternal Kapsül & Lentiform (Laküner)',
    sliceLevel: 'basal_ganglia',
    path: 'M 154 162 C 142 156, 126 166, 124 184 C 126 202, 140 208, 154 198 C 162 188, 162 170, 154 162 Z',
    ctSign: 'Sağ internal kapsül düzeyinde küçük (<15 mm) derin hipodens odak.',
    dwiSign: 'Sağ internal kapsülde parlak laküner difüzyon kısıtlanması.',
    adcSign: 'Sağ derin ak maddede fokal koyu ADC.',
    flairSign: 'Sağ kapsüler küçük fokal hiperintensite.',
    timeWindowNote: 'Küçük damar hastalığına bağlı derin laküner infarkt.',
  },
  {
    territoryId: 'pca_l',
    arteryId: 'pca_l',
    regionId: 'visual_cortex_l',
    label: 'Sol PCA (Oksipital Kalkarin + Talamus)',
    sliceLevel: 'basal_ganglia',
    path: 'M 184 232 C 206 232, 232 246, 246 276 C 232 298, 206 308, 184 306 Z',
    ctSign: 'Sol medial oksipital lobda (kalkarin korteks) keskin sınırlı hipodensite; talamik perforan tutulumunda sol talamusta küçük hipodensite.',
    dwiSign: 'Sol medial oksipital lob, kalkarin sulkus ve spleniumda parlak difüzyon kısıtlanması.',
    adcSign: 'Sol oksipital kortekste belirgin hipointens ADC.',
    flairSign: 'Sol medial oksipital kortekste T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Oksipital kutupta maküler bölge MCA kollateralleri ile kısmen korunabilir.',
  },
  {
    territoryId: 'pca_r',
    arteryId: 'pca_r',
    regionId: 'visual_cortex_l',
    label: 'Sağ PCA (Oksipital Kalkarin)',
    sliceLevel: 'basal_ganglia',
    path: 'M 176 232 C 154 232, 128 246, 114 276 C 128 298, 154 308, 176 306 Z',
    ctSign: 'Sağ medial oksipital kortekste hipodens infarkt alanı.',
    dwiSign: 'Sağ kalkarin kortekste parlak DWI hiperintensitesi.',
    adcSign: 'Sağ oksipital lobda düşük ADC.',
    flairSign: 'Sağ medial oksipital FLAIR sinyal artışı.',
    timeWindowNote: 'Sol homonim hemianopsi ile korele oksipital infarkt.',
  },

  // MIDBRAIN / UPPER CEREBELLUM LEVEL
  {
    territoryId: 'midbrain_l',
    arteryId: 'pca_l',
    regionId: 'midbrain_l',
    label: 'Sol Ventral Mezensefalon (Weber)',
    sliceLevel: 'midbrain',
    path: 'M 182 160 C 198 158, 214 166, 214 182 C 208 194, 194 198, 182 194 Z',
    ctSign: 'BT kemik artefaktları nedeniyle mezensefalon infarktlarını çoğunlukla gösteremez.',
    dwiSign: 'Sol serebral pedinkül (ventral mezensefalon) medialinde keskin parlak difüzyon kısıtlanması.',
    adcSign: 'Sol serebral pedinkülde fokal koyu ADC düşüşü.',
    flairSign: 'Sol paramadyan mezensefalonda fokal T2-FLAIR hiperintensitesi.',
    timeWindowNote: 'Beyin sapı lezyonlarında BT sınırlıdır; ince kesit MR-DWI tanı koydurucudur.',
  },
  {
    territoryId: 'cerebellum_sup_l',
    arteryId: 'sca_l',
    regionId: 'cerebellum_l',
    label: 'Sol Süperior Serebellum (SCA)',
    sliceLevel: 'midbrain',
    path: 'M 186 218 C 218 214, 256 232, 260 264 C 254 288, 218 298, 186 290 Z',
    ctSign: 'Sol üst serebellar hemisferde kama şeklinde hipodensite; geniş infarktlarda 4. ventrikülde bası.',
    dwiSign: 'Sol süperior serebellar korteks ve dentat çekirdek düzeyinde parlak DWI kısıtlanması.',
    adcSign: 'Sol üst serebellumda belirgin koyu ADC.',
    flairSign: 'Sol süperior serebellar folialarda ödem ve FLAIR hiperintensitesi.',
    timeWindowNote: 'Posterior fossa ödemi açısından seri görüntüleme ile hidrosefali takibi önemlidir.',
  },

  // PONS / MEDULLA / POSTERIOR FOSSA LEVEL
  {
    territoryId: 'pons_basilar',
    arteryId: 'basilar',
    regionId: 'pons_ventral',
    label: 'Bilateral Ventral Pons (Baziler Arter)',
    sliceLevel: 'pons_medulla',
    path: 'M 140 144 C 164 134, 196 134, 220 144 C 228 164, 222 184, 206 190 C 188 194, 172 194, 154 190 C 138 184, 132 164, 140 144 Z',
    hyperdenseVesselPath: 'M 180 124 L 180 138',
    hyperdenseVesselLabel: 'Hiperdens Baziler Arter İşareti',
    ctSign: 'Prepontin sisternde parlak "Hiperdens Baziler Arter İşareti" (kritik erken bulgu); pons parankiminde posterior fossa ışın sertleşme artefaktı nedeniyle erken hipodensite zor seçilir.',
    dwiSign: 'Bilateral ventral ponsta (basis pontis) belirgin parlak simetrik difüzyon kısıtlanması.',
    adcSign: 'Ventral ponsta yaygın koyu hipointens ADC.',
    flairSign: 'Pons tabanında belirgin T2-FLAIR hiperintensitesi ve baziler akım boşluğu (flow-void) kaybı.',
    timeWindowNote: 'Acil BT-Anjiyografi ile baziler oklüzyon doğrulanıp endovasküler tedavi planlanır.',
  },
  {
    territoryId: 'pons_lat_l',
    arteryId: 'aica_l',
    regionId: 'pons_lat_l',
    label: 'Sol Lateral Pons & Orta Pedinkül (AICA)',
    sliceLevel: 'pons_medulla',
    path: 'M 212 162 C 232 164, 250 176, 254 198 C 246 212, 226 216, 212 204 Z',
    ctSign: 'Posterior fossa artefaktları nedeniyle BT genellikle normal izlenir.',
    dwiSign: 'Sol lateral alt pons ve orta serebellar pedinkülde (brachium pontis) parlak difüzyon kısıtlanması.',
    adcSign: 'Sol orta serebellar pedinkülde fokal hipointens ADC.',
    flairSign: 'Sol lateral pons-pedinkül bileşkesinde fokal FLAIR hiperintensitesi.',
    timeWindowNote: 'Orta serebellar pedinkül tutulumu AICA infarktının klasik radyolojik imzasıdır.',
  },
  {
    territoryId: 'medulla_lat_l',
    arteryId: 'pica_l',
    regionId: 'medulla_lat_l',
    label: 'Sol Lateral Medulla & İnferior Serebellum (PICA)',
    sliceLevel: 'pons_medulla',
    path: 'M 192 194 C 208 194, 218 202, 216 216 C 208 222, 196 220, 190 212 Z M 204 226 C 236 226, 266 244, 264 274 C 254 294, 218 302, 192 292 Z',
    ctSign: 'Lateral medulla BT’de seçilemez; eşlik eden sol posteroinferior serebellar hemisfer infarktı hipodens alan olarak görülebilir.',
    dwiSign: 'Sol dorsolateral medullada küçük keskin parlak odak (Wallenberg) + sol inferior serebellar hemisferde difüzyon kısıtlanması.',
    adcSign: 'Sol lateral medulla ve inferior serebellumda karşılık gelen koyu ADC.',
    flairSign: 'Sol lateral medullada noktasal hiperintensite ve sol vertebral arterde diseksiyon/akım kaybı bulgusu.',
    timeWindowNote: 'İlk 24 saatte ince kesit (3 mm) aksiyel/koronal DWI lateral medüller infarktı en iyi gösterir.',
  },
  {
    territoryId: 'medulla_lat_r',
    arteryId: 'pica_r',
    regionId: 'medulla_lat_l',
    label: 'Sağ Lateral Medulla & İnferior Serebellum (PICA)',
    sliceLevel: 'pons_medulla',
    path: 'M 168 194 C 152 194, 142 202, 144 216 C 152 222, 164 220, 170 212 Z M 156 226 C 124 226, 94 244, 96 274 C 106 294, 142 302, 168 292 Z',
    ctSign: 'Sağ inferior serebellar hemisferde hipodens infarkt alanı.',
    dwiSign: 'Sağ lateral medulla ve inferior serebellumda parlak DWI kısıtlanması.',
    adcSign: 'Aynı lokalizasyonda koyu ADC.',
    flairSign: 'Sağ posteroinferior serebellumda FLAIR hiperintensitesi.',
    timeWindowNote: 'Sağ PICA / vertebral arter sulama alanı infarktı.',
  },
];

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
