export type CirculationGroup = 'anterior' | 'posterior' | 'willis' | 'perforating';

export type ArteryId =
  | 'ica_l'
  | 'ica_r'
  | 'mca_m1_l'
  | 'mca_m1_r'
  | 'mca_sup_l'
  | 'mca_sup_r'
  | 'mca_inf_l'
  | 'mca_inf_r'
  | 'lsa_l'
  | 'lsa_r'
  | 'aca_l'
  | 'aca_r'
  | 'acom'
  | 'pcom_l'
  | 'pcom_r'
  | 'va_l'
  | 'va_r'
  | 'basilar'
  | 'pica_l'
  | 'pica_r'
  | 'aica_l'
  | 'aica_r'
  | 'sca_l'
  | 'sca_r'
  | 'pca_l'
  | 'pca_r';

export type TerritoryId =
  | 'mca_sup_l'
  | 'mca_inf_l'
  | 'mca_full_l'
  | 'mca_full_r'
  | 'aca_l'
  | 'aca_r'
  | 'pca_l'
  | 'pca_r'
  | 'lsa_l'
  | 'lsa_r'
  | 'pons_basilar'
  | 'medulla_lat_l'
  | 'medulla_lat_r'
  | 'pons_lat_l'
  | 'cerebellum_sup_l'
  | 'midbrain_l';

export interface ArteryDefinition {
  id: ArteryId;
  code: string;
  name: string;
  latinName: string;
  side: 'Sol' | 'Sağ' | 'Orta Hat';
  circulation: CirculationGroup;
  circulationLabel: string;
  radius: number;
  normalFlowMlMin: number;
  /** Primary path control points [x, y, z] in brain space (+X=Left, +Y=Sup, +Z=Ant) */
  points: [number, number, number][];
  /** Secondary cortical/branch curves rendered with the same vessel */
  branches?: {
    points: [number, number, number][];
    radiusScale: number;
  }[];
  /** Downstream arteries that lose flow when this artery is occluded */
  downstreamIds: ArteryId[];
  /** Territory IDs rendered as ischemic when occluded */
  territoryIds: TerritoryId[];
  /** Affected anatomical region IDs from BRAIN_REGIONS */
  affectedRegionIds: string[];
  /** Primary linked syndrome ID */
  syndromeId: string;
  /** Occlusion point fraction (0..1) along main curve where thrombus clot renders */
  clotT: number;
  /** Suggested camera view [pos, target] when focusing on this artery */
  focusCamera: {
    position: [number, number, number];
    target: [number, number, number];
  };
  originAndCourse: string;
  suppliedStructures: string[];
  collateralNote: string;
  /** Whether selectable in the main occlusion panel */
  featured?: boolean;
}

export interface BrainRegion {
  id: string;
  name: string;
  shortName: string;
  brodmann?: string;
  hemisphere: 'Sol Hemisfer (Dominant)' | 'Sağ Hemisfer' | 'Beyin Sapı / Serebellum' | 'Derin Yapılar';
  primaryArteryId: ArteryId;
  primaryArteryName: string;
  territoryId: TerritoryId;
  /** 3D position [x, y, z] for clickable 3D marker & cortical patch */
  pos3D: [number, number, number];
  /** 3D highlight ellipsoid scale [sx, sy, sz] */
  volumeScale: [number, number, number];
  /** 2D SVG map projection view & center coordinates */
  svgView: 'lateral' | 'medial' | 'brainstem';
  svgPath: string;
  svgLabelPos: [number, number];
  color: string;
  functionSummary: string;
  clinicalEffect: string;
  findingIds: string[];
}

export type FindingCategory =
  | 'Motor'
  | 'Dil ve Konuşma'
  | 'Görme'
  | 'Duyu'
  | 'Beyin Sapı / Kraniyal Sinir'
  | 'Serebellar / Kognitif';

export interface NeurologicalFinding {
  id: string;
  label: string;
  shortLabel: string;
  category: FindingCategory;
  description: string;
  /** Anatomical region IDs most strongly associated with this finding */
  regionIds: string[];
  /** Responsible artery IDs */
  arteryIds: ArteryId[];
  /** Clinical diagnostic weight (higher = more localizing) */
  localizingWeight: number;
  lateralizationNote: string;
}

export interface VascularSyndrome {
  id: string;
  name: string;
  eponym?: string;
  arteryId: ArteryId;
  arteryName: string;
  circulation: CirculationGroup;
  circulationLabel: string;
  affectedStructures: string[];
  cardinalFindings: string[];
  findingIds: string[];
  regionIds: string[];
  pathophysiology: string;
  clinicalPearl: string;
  severity: 'Kritik' | 'Yüksek' | 'Orta-Yüksek';
}

export interface TerritoryVolume {
  id: TerritoryId;
  name: string;
  /** One or more ellipsoidal lobes defining the 3D ischemic zone */
  lobes: {
    center: [number, number, number];
    scale: [number, number, number];
    rotation?: [number, number, number];
  }[];
  coreColor: string;
  penumbraColor: string;
}

export const CAMERA_PRESETS = [
  {
    id: 'lateral_l',
    label: 'Sol Lateral',
    position: [5.4, 1.35, 2.9] as [number, number, number],
    target: [0.1, 0.1, 0.0] as [number, number, number],
  },
  {
    id: 'anterior',
    label: 'Anterior',
    position: [0.0, 0.9, 6.2] as [number, number, number],
    target: [0.0, 0.05, 0.0] as [number, number, number],
  },
  {
    id: 'willis',
    label: 'Willis Poligonu',
    position: [0.2, -5.2, 2.3] as [number, number, number],
    target: [0.0, -0.35, 0.05] as [number, number, number],
  },
  {
    id: 'superior',
    label: 'Süperior',
    position: [0.0, 6.1, 1.2] as [number, number, number],
    target: [0.0, 0.2, 0.0] as [number, number, number],
  },
  {
    id: 'posterior',
    label: 'Beyin Sapı / Arka',
    position: [2.6, -0.7, -5.4] as [number, number, number],
    target: [0.0, -0.65, -0.5] as [number, number, number],
  },
];

export const TERRITORY_VOLUMES: Record<TerritoryId, TerritoryVolume> = {
  mca_sup_l: {
    id: 'mca_sup_l',
    name: 'Sol MCA Süperior Divizyon Alanı',
    lobes: [
      { center: [1.08, 0.62, 0.62], scale: [0.46, 0.66, 0.72], rotation: [0, 0, -0.25] },
      { center: [1.14, 0.92, 0.05], scale: [0.42, 0.56, 0.58], rotation: [0, 0, -0.35] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  mca_inf_l: {
    id: 'mca_inf_l',
    name: 'Sol MCA İnferior Divizyon Alanı',
    lobes: [
      { center: [1.18, 0.08, -0.42], scale: [0.44, 0.52, 0.78], rotation: [0.15, 0, 0] },
      { center: [1.02, 0.52, -0.82], scale: [0.42, 0.52, 0.56], rotation: [0, 0.2, -0.2] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  mca_full_l: {
    id: 'mca_full_l',
    name: 'Sol MCA Tam Kortikal & Derin Alanı',
    lobes: [
      { center: [1.1, 0.68, 0.52], scale: [0.48, 0.72, 0.78], rotation: [0, 0, -0.25] },
      { center: [1.18, 0.16, -0.35], scale: [0.48, 0.62, 0.85], rotation: [0.12, 0, 0] },
      { center: [0.68, 0.34, 0.18], scale: [0.36, 0.42, 0.44] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f97316',
  },
  mca_full_r: {
    id: 'mca_full_r',
    name: 'Sağ MCA Tam Kortikal & Derin Alanı',
    lobes: [
      { center: [-1.1, 0.68, 0.52], scale: [0.48, 0.72, 0.78], rotation: [0, 0, 0.25] },
      { center: [-1.18, 0.16, -0.35], scale: [0.48, 0.62, 0.85], rotation: [0.12, 0, 0] },
      { center: [-0.68, 0.34, 0.18], scale: [0.36, 0.42, 0.44] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f97316',
  },
  aca_l: {
    id: 'aca_l',
    name: 'Sol ACA Medial Frontal-Parietal Alan',
    lobes: [
      { center: [0.34, 1.05, 0.88], scale: [0.34, 0.62, 0.82], rotation: [0.2, 0, 0] },
      { center: [0.32, 1.38, -0.05], scale: [0.34, 0.48, 0.78] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#fb923c',
  },
  aca_r: {
    id: 'aca_r',
    name: 'Sağ ACA Medial Frontal-Parietal Alan',
    lobes: [
      { center: [-0.34, 1.05, 0.88], scale: [0.34, 0.62, 0.82], rotation: [0.2, 0, 0] },
      { center: [-0.32, 1.38, -0.05], scale: [0.34, 0.48, 0.78] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#fb923c',
  },
  pca_l: {
    id: 'pca_l',
    name: 'Sol PCA Oksipital & Medial Temporal Alan',
    lobes: [
      { center: [0.56, 0.26, -1.52], scale: [0.48, 0.58, 0.62] },
      { center: [0.45, -0.18, -1.05], scale: [0.4, 0.36, 0.56] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  pca_r: {
    id: 'pca_r',
    name: 'Sağ PCA Oksipital & Medial Temporal Alan',
    lobes: [
      { center: [-0.56, 0.26, -1.52], scale: [0.48, 0.58, 0.62] },
      { center: [-0.45, -0.18, -1.05], scale: [0.4, 0.36, 0.56] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  lsa_l: {
    id: 'lsa_l',
    name: 'Sol İnternal Kapsül & Bazal Gangliyonlar',
    lobes: [{ center: [0.64, 0.32, 0.2], scale: [0.32, 0.38, 0.4] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  lsa_r: {
    id: 'lsa_r',
    name: 'Sağ İnternal Kapsül & Bazal Gangliyonlar',
    lobes: [{ center: [-0.64, 0.32, 0.2], scale: [0.32, 0.38, 0.4] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  pons_basilar: {
    id: 'pons_basilar',
    name: 'Ventral Pons & Bilateral Beyin Sapı',
    lobes: [
      { center: [0.0, -0.76, -0.38], scale: [0.44, 0.36, 0.36] },
      { center: [0.0, -0.32, -0.32], scale: [0.34, 0.24, 0.3] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  medulla_lat_l: {
    id: 'medulla_lat_l',
    name: 'Sol Lateral Medulla & İnferior Serebellum (PICA)',
    lobes: [
      { center: [0.22, -1.36, -0.56], scale: [0.22, 0.28, 0.24] },
      { center: [0.64, -1.02, -1.24], scale: [0.44, 0.32, 0.42] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  medulla_lat_r: {
    id: 'medulla_lat_r',
    name: 'Sağ Lateral Medulla & İnferior Serebellum (PICA)',
    lobes: [
      { center: [-0.22, -1.36, -0.56], scale: [0.22, 0.28, 0.24] },
      { center: [-0.64, -1.02, -1.24], scale: [0.44, 0.32, 0.42] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  pons_lat_l: {
    id: 'pons_lat_l',
    name: 'Sol Lateral Pons & Ön-Alt Serebellum (AICA)',
    lobes: [
      { center: [0.32, -0.82, -0.46], scale: [0.24, 0.24, 0.24] },
      { center: [0.76, -0.82, -0.92], scale: [0.34, 0.28, 0.34] },
    ],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  cerebellum_sup_l: {
    id: 'cerebellum_sup_l',
    name: 'Sol Süperior Serebellum (SCA)',
    lobes: [{ center: [0.64, -0.52, -1.22], scale: [0.46, 0.28, 0.44] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  midbrain_l: {
    id: 'midbrain_l',
    name: 'Sol Mezensefalon / Serebral Pedinkül',
    lobes: [{ center: [0.2, -0.32, -0.28], scale: [0.24, 0.22, 0.24] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
};

export const ARTERIES: ArteryDefinition[] = [
  {
    id: 'ica_l',
    code: 'Sol İKA',
    name: 'Sol İnternal Karotid Arter',
    latinName: 'A. carotis interna sinistra',
    side: 'Sol',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.068,
    normalFlowMlMin: 265,
    points: [
      [0.44, -2.02, 0.06],
      [0.46, -1.32, 0.02],
      [0.44, -0.78, 0.14],
      [0.36, -0.46, 0.38],
      [0.4, -0.24, 0.26],
    ],
    downstreamIds: ['mca_m1_l', 'mca_sup_l', 'mca_inf_l', 'lsa_l', 'aca_l'],
    territoryIds: ['mca_full_l', 'aca_l'],
    affectedRegionIds: ['broca_l', 'motor_face_arm_l', 'wernicke_l', 'motor_leg_l', 'internal_capsule_l'],
    syndromeId: 'ica_syndrome',
    clotT: 0.55,
    focusCamera: { position: [3.2, -0.4, 4.4], target: [0.38, -0.65, 0.18] },
    originAndCourse:
      'Ana karotid arterden ayrılarak karotid kanaldan kafa tabanına girer, kavernöz sinüs içinde S şeklinde karotid sifonu oluşturur ve ACA ile MCA dallarına ayrılır.',
    suppliedStructures: [
      'Sol serebral hemisferin ön 2/3 bölümü (MCA + ACA alanları)',
      'Oftalmik arter aracılığıyla ipsilateral retina',
      'İnternal kapsül ve bazal gangliyonlar',
    ],
    collateralNote:
      'Willis poligonu (ACom ve sol PCom) açık ise proksimal İKA tıkanıklığı kısmen kompanse edilebilir; yetersiz kollateralde ağır hemisferik infarkt ve geçici körlük (amaurosis fugax) gelişir.',
    featured: true,
  },
  {
    id: 'ica_r',
    code: 'Sağ İKA',
    name: 'Sağ İnternal Karotid Arter',
    latinName: 'A. carotis interna dextra',
    side: 'Sağ',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.068,
    normalFlowMlMin: 265,
    points: [
      [-0.44, -2.02, 0.06],
      [-0.46, -1.32, 0.02],
      [-0.44, -0.78, 0.14],
      [-0.36, -0.46, 0.38],
      [-0.4, -0.24, 0.26],
    ],
    downstreamIds: ['mca_m1_r', 'mca_sup_r', 'mca_inf_r', 'lsa_r', 'aca_r'],
    territoryIds: ['mca_full_r', 'aca_r'],
    affectedRegionIds: ['parietal_neglect_r', 'motor_face_arm_r'],
    syndromeId: 'mca_r_syndrome',
    clotT: 0.55,
    focusCamera: { position: [-3.2, -0.4, 4.4], target: [-0.38, -0.65, 0.18] },
    originAndCourse:
      'Sağ ana karotid arterden köken alır; kafa tabanında kavernöz segmenti geçerek sağ ACA ve sağ MCA dallarına bifurkasyon yapar.',
    suppliedStructures: [
      'Sağ serebral hemisferin ön ve lateral korteksi',
      'Sağ retina (oftalmik arter)',
      'Sağ bazal gangliyonlar ve internal kapsül',
    ],
    collateralNote: 'ACom üzerinden sol dolaşımdan ve PCom üzerinden arka dolaşımdan kollateral destek alabilir.',
    featured: false,
  },
  {
    id: 'mca_m1_l',
    code: 'Sol MCA (M1)',
    name: 'Sol Orta Serebral Arter — Ana Gövde (M1)',
    latinName: 'A. cerebri media sinistra (Pars sphenoidalis)',
    side: 'Sol',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.056,
    normalFlowMlMin: 155,
    points: [
      [0.4, -0.24, 0.26],
      [0.72, -0.2, 0.3],
      [1.06, -0.14, 0.32],
      [1.24, -0.02, 0.28],
    ],
    downstreamIds: ['mca_sup_l', 'mca_inf_l', 'lsa_l'],
    territoryIds: ['mca_full_l'],
    affectedRegionIds: ['broca_l', 'wernicke_l', 'motor_face_arm_l', 'somatosensory_l', 'fef_l', 'internal_capsule_l'],
    syndromeId: 'mca_m1_syndrome',
    clotT: 0.52,
    focusCamera: { position: [4.8, 0.8, 3.2], target: [0.85, 0.15, 0.18] },
    originAndCourse:
      'İKA’nın en büyük terminal dalıdır; lateralde Sylvian fissüre girerek M1 horizontal segmentinde lentikülostriat perforanları verir ve süperior/inferior divizyonlara ayrılır.',
    suppliedStructures: [
      'Sol frontal, parietal ve temporal lobların lateral konveksitesi',
      'Broca ve Wernicke dil merkezleri',
      'Yüz ve üst ekstremite primer motor/duyu korteksi',
      'Lentikülostriat dallar ile internal kapsül ve bazal gangliyonlar',
    ],
    collateralNote:
      'M1 proksimal tıkanıklığında leptomeningeal kollateraller korteksi kısmen beslese de derin lentikülostriat perforanlar uç arterdir; global afazi ve ağır kontralateral hemipleji gelişir.',
    featured: true,
  },
  {
    id: 'mca_m1_r',
    code: 'Sağ MCA (M1)',
    name: 'Sağ Orta Serebral Arter — Ana Gövde (M1)',
    latinName: 'A. cerebri media dextra (M1)',
    side: 'Sağ',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.056,
    normalFlowMlMin: 155,
    points: [
      [-0.4, -0.24, 0.26],
      [-0.72, -0.2, 0.3],
      [-1.06, -0.14, 0.32],
      [-1.24, -0.02, 0.28],
    ],
    downstreamIds: ['mca_sup_r', 'mca_inf_r', 'lsa_r'],
    territoryIds: ['mca_full_r'],
    affectedRegionIds: ['parietal_neglect_r', 'motor_face_arm_r'],
    syndromeId: 'mca_r_syndrome',
    clotT: 0.52,
    focusCamera: { position: [-4.8, 0.8, 3.2], target: [-0.85, 0.15, 0.18] },
    originAndCourse:
      'Sağ İKA’dan çıkarak sağ Sylvian fissüre yönelir ve nondominant sağ hemisferin lateral korteksini besler.',
    suppliedStructures: [
      'Sağ parietal ve frontal lateral korteks (uzaysal dikkat merkezleri)',
      'Sol yüz ve kol primer motor/duyu alanları',
      'Sağ internal kapsül ve bazal gangliyonlar',
    ],
    collateralNote:
      'Nondominant (sağ) hemisfer tıkanıklığında afazi yerine belirgin sol hemineglekt (ihmal), anozognozi ve sol yüz-kol ağırlıklı hemipleji görülür.',
    featured: true,
  },
  {
    id: 'mca_sup_l',
    code: 'Sol MCA Süp.',
    name: 'Sol MCA Süperior Divizyon',
    latinName: 'Truncus superior a. cerebri mediae sinistrae',
    side: 'Sol',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.038,
    normalFlowMlMin: 78,
    points: [
      [1.24, -0.02, 0.28],
      [1.36, 0.32, 0.62],
      [1.26, 0.78, 0.66],
      [1.04, 1.24, 0.34],
    ],
    branches: [
      {
        points: [
          [1.34, 0.26, 0.56],
          [1.24, 0.44, 1.05],
          [0.98, 0.66, 1.38],
        ],
        radiusScale: 0.72,
      },
      {
        points: [
          [1.28, 0.68, 0.54],
          [1.34, 0.96, 0.08],
          [1.12, 1.38, -0.18],
        ],
        radiusScale: 0.76,
      },
    ],
    downstreamIds: [],
    territoryIds: ['mca_sup_l'],
    affectedRegionIds: ['broca_l', 'motor_face_arm_l', 'somatosensory_l', 'fef_l'],
    syndromeId: 'mca_sup_syndrome',
    clotT: 0.28,
    focusCamera: { position: [5.0, 1.5, 2.8], target: [1.05, 0.65, 0.5] },
    originAndCourse:
      'Sylvian fissürün ön-üst kolundan çıkarak inferior frontal girus (Broca), prefrontal alan ve presentral/postsentral girusların lateral kısmını besler.',
    suppliedStructures: [
      'Broca motor konuşma alanı (BA 44-45)',
      'Primer motor ve somatosensoriyel korteks (yüz ve üst ekstremite)',
      'Frontal göz alanı (BA 8)',
    ],
    collateralNote:
      'ACA ile sınır zonu (watershed) anastomozları kortikal iskemi sınırını belirler; derin bazal gangliyonlar genellikle korunur.',
    featured: true,
  },
  {
    id: 'mca_sup_r',
    code: 'Sağ MCA Süp.',
    name: 'Sağ MCA Süperior Divizyon',
    latinName: 'Truncus superior a. cerebri mediae dextrae',
    side: 'Sağ',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.038,
    normalFlowMlMin: 78,
    points: [
      [-1.24, -0.02, 0.28],
      [-1.36, 0.32, 0.62],
      [-1.26, 0.78, 0.66],
      [-1.04, 1.24, 0.34],
    ],
    branches: [
      {
        points: [
          [-1.34, 0.26, 0.56],
          [-1.24, 0.44, 1.05],
          [-0.98, 0.66, 1.38],
        ],
        radiusScale: 0.72,
      },
      {
        points: [
          [-1.28, 0.68, 0.54],
          [-1.34, 0.96, 0.08],
          [-1.12, 1.38, -0.18],
        ],
        radiusScale: 0.76,
      },
    ],
    downstreamIds: [],
    territoryIds: ['mca_full_r'],
    affectedRegionIds: ['motor_face_arm_r'],
    syndromeId: 'mca_r_syndrome',
    clotT: 0.28,
    focusCamera: { position: [-5.0, 1.5, 2.8], target: [-1.05, 0.65, 0.5] },
    originAndCourse: 'Sağ lateral frontal ve anterior parietal korteksi besler.',
    suppliedStructures: ['Sağ primer motor korteks (sol yüz/kol)', 'Sağ prefrontal alan'],
    collateralNote: 'Leptomeningeal kollateraller sağ ACA ile bağlantı kurar.',
    featured: false,
  },
  {
    id: 'mca_inf_l',
    code: 'Sol MCA İnf.',
    name: 'Sol MCA İnferior Divizyon',
    latinName: 'Truncus inferior a. cerebri mediae sinistrae',
    side: 'Sol',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.036,
    normalFlowMlMin: 70,
    points: [
      [1.24, -0.02, 0.28],
      [1.42, 0.06, -0.18],
      [1.34, 0.22, -0.78],
      [1.06, 0.54, -1.24],
    ],
    branches: [
      {
        points: [
          [1.4, 0.08, -0.32],
          [1.36, -0.22, -0.68],
          [1.14, -0.26, -1.16],
        ],
        radiusScale: 0.7,
      },
      {
        points: [
          [1.35, 0.22, -0.68],
          [1.16, 0.74, -0.88],
          [0.92, 1.06, -1.04],
        ],
        radiusScale: 0.72,
      },
    ],
    downstreamIds: [],
    territoryIds: ['mca_inf_l'],
    affectedRegionIds: ['wernicke_l', 'angular_l'],
    syndromeId: 'mca_inf_syndrome',
    clotT: 0.3,
    focusCamera: { position: [5.0, 0.9, -1.5], target: [1.1, 0.2, -0.6] },
    originAndCourse:
      'Sylvian fissür boyunca arkaya uzanarak süperior temporal girus (Wernicke), inferior parietal lobül (angular/supramarjinal girus) ve optik radyasyon liflerini besler.',
    suppliedStructures: [
      'Wernicke duyusal konuşma alanı (BA 22)',
      'Angular girus (BA 39 — Gerstmann sendromu alanı)',
      'Süperior optik radyasyon lifleri',
    ],
    collateralNote:
      'Belirgin hemiparezi olmaksızın akıcı (Wernicke) afazi ve kontralateral üst kuadrantanopsi/hemianopsi ile başvurması tanısal ipucudur.',
    featured: true,
  },
  {
    id: 'mca_inf_r',
    code: 'Sağ MCA İnf.',
    name: 'Sağ MCA İnferior Divizyon',
    latinName: 'Truncus inferior a. cerebri mediae dextrae',
    side: 'Sağ',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.036,
    normalFlowMlMin: 70,
    points: [
      [-1.24, -0.02, 0.28],
      [-1.42, 0.06, -0.18],
      [-1.34, 0.22, -0.78],
      [-1.06, 0.54, -1.24],
    ],
    branches: [
      {
        points: [
          [-1.35, 0.22, -0.68],
          [-1.16, 0.74, -0.88],
          [-0.92, 1.06, -1.04],
        ],
        radiusScale: 0.72,
      },
    ],
    downstreamIds: [],
    territoryIds: ['mca_full_r'],
    affectedRegionIds: ['parietal_neglect_r'],
    syndromeId: 'mca_r_syndrome',
    clotT: 0.3,
    focusCamera: { position: [-5.0, 0.9, -1.5], target: [-1.1, 0.2, -0.6] },
    originAndCourse: 'Sağ inferior parietal ve süperior temporal korteksi besler.',
    suppliedStructures: ['Sağ parietal uzaysal dikkat ağı', 'Sağ temporal korteks'],
    collateralNote: 'Sağ inferior divizyon tıkanıklığı şiddetli sol hemineglekt ve konstrüksiyonel apraksi yapar.',
    featured: false,
  },
  {
    id: 'lsa_l',
    code: 'Sol Lentikülostriat',
    name: 'Sol Lentikülostriat Perforan Arterler',
    latinName: 'Aa. centrales anterolaterales (lenticulostriatae)',
    side: 'Sol',
    circulation: 'perforating',
    circulationLabel: 'Derin Perforan',
    radius: 0.022,
    normalFlowMlMin: 24,
    points: [
      [0.72, -0.2, 0.3],
      [0.7, 0.08, 0.26],
      [0.65, 0.38, 0.2],
      [0.58, 0.58, 0.16],
    ],
    branches: [
      {
        points: [
          [0.86, -0.18, 0.31],
          [0.82, 0.14, 0.26],
          [0.74, 0.46, 0.22],
        ],
        radiusScale: 0.85,
      },
    ],
    downstreamIds: [],
    territoryIds: ['lsa_l'],
    affectedRegionIds: ['internal_capsule_l'],
    syndromeId: 'lacunar_syndrome',
    clotT: 0.45,
    focusCamera: { position: [2.8, 0.7, 3.6], target: [0.65, 0.22, 0.22] },
    originAndCourse:
      'MCA M1 segmentinden dik açıyla yukarı yönelen ince uç arterlerdir; anterior perfore substanstan geçerek bazal gangliyonları ve internal kapsül arka bacağını besler.',
    suppliedStructures: [
      'İnternal kapsül arka bacağı (kortikospinal yollar)',
      'Putamen ve globus pallidus',
      'Kaudat nukleus başı ve gövdesi',
    ],
    collateralNote:
      'Anastomoz içermeyen uç (end) arterlerdir; kronik hipertansiyona bağlı lipohiyalinoz ile tıkanarak kortikal bulgu olmaksızın saf motor hemiparezi (laküner inme) oluştururlar.',
    featured: true,
  },
  {
    id: 'lsa_r',
    code: 'Sağ Lentikülostriat',
    name: 'Sağ Lentikülostriat Perforan Arterler',
    latinName: 'Aa. lenticulostriatae dextrae',
    side: 'Sağ',
    circulation: 'perforating',
    circulationLabel: 'Derin Perforan',
    radius: 0.022,
    normalFlowMlMin: 24,
    points: [
      [-0.72, -0.2, 0.3],
      [-0.7, 0.08, 0.26],
      [-0.65, 0.38, 0.2],
      [-0.58, 0.58, 0.16],
    ],
    downstreamIds: [],
    territoryIds: ['lsa_r'],
    affectedRegionIds: [],
    syndromeId: 'lacunar_syndrome',
    clotT: 0.45,
    focusCamera: { position: [-2.8, 0.7, 3.6], target: [-0.65, 0.22, 0.22] },
    originAndCourse: 'Sağ MCA M1’den çıkıp sağ bazal gangliyonları ve internal kapsülü besler.',
    suppliedStructures: ['Sağ internal kapsül', 'Sağ striatum'],
    collateralNote: 'Uç arter yapısı nedeniyle laküner infarktlara yatkındır.',
    featured: false,
  },
  {
    id: 'aca_l',
    code: 'Sol ACA',
    name: 'Sol Anterior Serebral Arter (A1-A2)',
    latinName: 'A. cerebri anterior sinistra',
    side: 'Sol',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.042,
    normalFlowMlMin: 86,
    points: [
      [0.4, -0.24, 0.26],
      [0.14, -0.18, 0.56],
      [0.1, 0.28, 0.98],
      [0.1, 0.96, 0.78],
      [0.1, 1.32, 0.05],
      [0.1, 1.18, -0.68],
    ],
    branches: [
      {
        points: [
          [0.1, 0.86, 0.84],
          [0.14, 1.36, 0.92],
          [0.2, 1.62, 0.38],
        ],
        radiusScale: 0.72,
      },
      {
        points: [
          [0.1, 1.3, 0.15],
          [0.18, 1.68, -0.12],
          [0.24, 1.6, -0.58],
        ],
        radiusScale: 0.7,
      },
    ],
    downstreamIds: [],
    territoryIds: ['aca_l'],
    affectedRegionIds: ['motor_leg_l', 'prefrontal_l'],
    syndromeId: 'aca_syndrome',
    clotT: 0.36,
    focusCamera: { position: [2.8, 2.2, 4.4], target: [0.15, 0.85, 0.45] },
    originAndCourse:
      'İKA’dan öne-mediale uzanır (A1), ACom ile karşı ACA’ya bağlanır, ardından interhemisferik yarıkta korpus kallozum çevresinden arkaya kıvrılarak perikallozal ve kallozomarjinal dalları verir.',
    suppliedStructures: [
      'Medial frontal ve parietal korteks (parasantral lobül — bacak motor/duyu alanı)',
      'Prefrontal ve süplementer motor korteks',
      'Korpus kallozumun ön 4/5 kısmı',
    ],
    collateralNote:
      'A1 tıkanıklıkları ACom üzerinden karşı ACA ile iyi kompanse edilebilir; ancak A2 (post-komünikan) tıkanıklığı bacak ağırlıklı kontralateral hemiparezi ve abuliye yol açar.',
    featured: true,
  },
  {
    id: 'aca_r',
    code: 'Sağ ACA',
    name: 'Sağ Anterior Serebral Arter (A1-A2)',
    latinName: 'A. cerebri anterior dextra',
    side: 'Sağ',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    radius: 0.042,
    normalFlowMlMin: 86,
    points: [
      [-0.4, -0.24, 0.26],
      [-0.14, -0.18, 0.56],
      [-0.1, 0.28, 0.98],
      [-0.1, 0.96, 0.78],
      [-0.1, 1.32, 0.05],
      [-0.1, 1.18, -0.68],
    ],
    branches: [
      {
        points: [
          [-0.1, 0.86, 0.84],
          [-0.14, 1.36, 0.92],
          [-0.2, 1.62, 0.38],
        ],
        radiusScale: 0.72,
      },
    ],
    downstreamIds: [],
    territoryIds: ['aca_r'],
    affectedRegionIds: [],
    syndromeId: 'aca_syndrome',
    clotT: 0.36,
    focusCamera: { position: [-2.8, 2.2, 4.4], target: [-0.15, 0.85, 0.45] },
    originAndCourse: 'Sağ İKA’dan çıkarak sağ medial frontal ve parietal korteksi besler.',
    suppliedStructures: ['Sağ medial frontal/parietal lob', 'Sol bacak motor ve duyu korteksi'],
    collateralNote: 'ACom aracılığıyla sol ACA’dan kollateral akım alabilir.',
    featured: false,
  },
  {
    id: 'acom',
    code: 'ACom',
    name: 'Anterior Komünikan Arter',
    latinName: 'A. communicans anterior',
    side: 'Orta Hat',
    circulation: 'willis',
    circulationLabel: 'Willis Poligonu',
    radius: 0.028,
    normalFlowMlMin: 18,
    points: [
      [0.14, -0.18, 0.56],
      [0.0, -0.17, 0.58],
      [-0.14, -0.18, 0.56],
    ],
    downstreamIds: [],
    territoryIds: [],
    affectedRegionIds: ['prefrontal_l'],
    syndromeId: 'aca_syndrome',
    clotT: 0.5,
    focusCamera: { position: [0.4, -3.5, 2.8], target: [0.0, -0.18, 0.52] },
    originAndCourse:
      'Sağ ve sol ACA’yı A1-A2 bileşkesinde birleştiren kısa köprü arterdir; Willis poligonunun ön anastomozunu tamamlar.',
    suppliedStructures: ['Ön dolaşım hemisferler arası kollateral köprüsü', 'Bazal ön beyin perforanları'],
    collateralNote:
      'Tek taraflı İKA veya A1 darlığında kan akımını karşı hemisfere yönlendirerek iskemiden korur; sakküler anevrizmaların en sık yerleşim yeridir.',
    featured: true,
  },
  {
    id: 'pcom_l',
    code: 'Sol PCom',
    name: 'Sol Posterior Komünikan Arter',
    latinName: 'A. communicans posterior sinistra',
    side: 'Sol',
    circulation: 'willis',
    circulationLabel: 'Willis Poligonu',
    radius: 0.025,
    normalFlowMlMin: 16,
    points: [
      [0.4, -0.24, 0.26],
      [0.37, -0.27, 0.02],
      [0.32, -0.29, -0.22],
    ],
    downstreamIds: [],
    territoryIds: [],
    affectedRegionIds: ['midbrain_l'],
    syndromeId: 'weber_syndrome',
    clotT: 0.5,
    focusCamera: { position: [1.5, -3.8, 1.5], target: [0.35, -0.27, 0.02] },
    originAndCourse:
      'Sol İKA ile sol PCA (P1-P2 sınırı) arasında ön ve arka dolaşımı birleştiren Willis poligonu segmentidir; okülomotor (3. kraniyal) sinire komşu seyreder.',
    suppliedStructures: ['Ön-arka dolaşım kollateral bağlantısı', 'Posterior talamus ve hipotalamus perforanları'],
    collateralNote:
      'PCom anevrizmaları 3. kraniyal sinire bası yaparak pitoz, midriyazis ve dışa-aşağı bakış ("down and out") kliniği oluşturabilir.',
    featured: false,
  },
  {
    id: 'pcom_r',
    code: 'Sağ PCom',
    name: 'Sağ Posterior Komünikan Arter',
    latinName: 'A. communicans posterior dextra',
    side: 'Sağ',
    circulation: 'willis',
    circulationLabel: 'Willis Poligonu',
    radius: 0.025,
    normalFlowMlMin: 16,
    points: [
      [-0.4, -0.24, 0.26],
      [-0.37, -0.27, 0.02],
      [-0.32, -0.29, -0.22],
    ],
    downstreamIds: [],
    territoryIds: [],
    affectedRegionIds: [],
    syndromeId: 'pca_syndrome',
    clotT: 0.5,
    focusCamera: { position: [-1.5, -3.8, 1.5], target: [-0.35, -0.27, 0.02] },
    originAndCourse: 'Sağ İKA ile sağ PCA arasında kollateral bağlantıyı kurar.',
    suppliedStructures: ['Sağ ön-arka dolaşım kollaterali'],
    collateralNote: 'Willis poligonu üzerinden hemodinamik dengeleme sağlar.',
    featured: false,
  },
  {
    id: 'va_l',
    code: 'Sol VA',
    name: 'Sol Vertebral Arter',
    latinName: 'A. vertebralis sinistra',
    side: 'Sol',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.048,
    normalFlowMlMin: 112,
    points: [
      [0.36, -2.06, -0.72],
      [0.34, -1.62, -0.62],
      [0.24, -1.28, -0.48],
      [0.0, -1.04, -0.35],
    ],
    downstreamIds: ['pica_l'],
    territoryIds: ['medulla_lat_l'],
    affectedRegionIds: ['medulla_lat_l'],
    syndromeId: 'wallenberg_syndrome',
    clotT: 0.45,
    focusCamera: { position: [2.4, -1.2, -3.8], target: [0.22, -1.45, -0.56] },
    originAndCourse:
      'Subklavyen arterden çıkar, servikal transvers foramenlerden yükselerek foramen magnumdan kafa içine girer ve pontomedüller bileşkede baziler arteri oluşturur.',
    suppliedStructures: ['Medulla oblongata', 'PICA aracılığıyla lateral medulla ve inferior serebellum', 'Baziler arter girişi'],
    collateralNote:
      'Kontralateral vertebral arter normal çaplı ise baziler akım korunur; ancak sol PICA orifisi tutulursa Wallenberg sendromu gelişir.',
    featured: true,
  },
  {
    id: 'va_r',
    code: 'Sağ VA',
    name: 'Sağ Vertebral Arter',
    latinName: 'A. vertebralis dextra',
    side: 'Sağ',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.046,
    normalFlowMlMin: 108,
    points: [
      [-0.36, -2.06, -0.72],
      [-0.34, -1.62, -0.62],
      [-0.24, -1.28, -0.48],
      [0.0, -1.04, -0.35],
    ],
    downstreamIds: ['pica_r'],
    territoryIds: ['medulla_lat_r'],
    affectedRegionIds: [],
    syndromeId: 'wallenberg_syndrome',
    clotT: 0.45,
    focusCamera: { position: [-2.4, -1.2, -3.8], target: [-0.22, -1.45, -0.56] },
    originAndCourse: 'Sağ subklavyen arterden köken alıp sol vertebral arterle birleşerek baziler arteri oluşturur.',
    suppliedStructures: ['Sağ medulla oblongata', 'Sağ PICA ve arka dolaşım'],
    collateralNote: 'Sol vertebral arter ile birlikte vertebrobaziler sistemi besler.',
    featured: false,
  },
  {
    id: 'basilar',
    code: 'Baziler',
    name: 'Baziler Arter',
    latinName: 'A. basilaris',
    side: 'Orta Hat',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.062,
    normalFlowMlMin: 215,
    points: [
      [0.0, -1.04, -0.35],
      [0.0, -0.76, -0.26],
      [0.0, -0.48, -0.21],
      [0.0, -0.31, -0.18],
    ],
    branches: [
      {
        points: [
          [0.0, -0.74, -0.26],
          [0.24, -0.74, -0.36],
        ],
        radiusScale: 0.36,
      },
      {
        points: [
          [0.0, -0.74, -0.26],
          [-0.24, -0.74, -0.36],
        ],
        radiusScale: 0.36,
      },
      {
        points: [
          [0.0, -0.58, -0.23],
          [0.24, -0.58, -0.34],
        ],
        radiusScale: 0.36,
      },
      {
        points: [
          [0.0, -0.58, -0.23],
          [-0.24, -0.58, -0.34],
        ],
        radiusScale: 0.36,
      },
    ],
    downstreamIds: ['aica_l', 'aica_r', 'sca_l', 'sca_r', 'pca_l', 'pca_r'],
    territoryIds: ['pons_basilar', 'midbrain_l'],
    affectedRegionIds: ['pons_ventral', 'midbrain_l'],
    syndromeId: 'basilar_syndrome',
    clotT: 0.52,
    focusCamera: { position: [1.8, -1.4, 3.8], target: [0.0, -0.68, -0.28] },
    originAndCourse:
      'İki vertebral arterin pontomedüller bileşkede birleşmesiyle oluşur; ponsun ventral sulkusunda yükselerek pontin perforanları, AICA ve SCA dallarını verir ve iki PCA’ya ayrılır.',
    suppliedStructures: [
      'Pons (kortikospinal ve kortikobulber yollar)',
      'Mezensefalon ve retiküler aktive edici sistem',
      'Serebellumun büyük bölümü (AICA, SCA) ve oksipital loblar (PCA)',
    ],
    collateralNote:
      'Akut baziler tıkanıklık yaşamı tehdit eden acil durumdur; ventral pons infarktında bilinç ve dikey göz hareketleri korunurken kuadripleji ve anartri ile Locked-in sendromu gelişir.',
    featured: true,
  },
  {
    id: 'pica_l',
    code: 'Sol PICA',
    name: 'Sol Posterior İnferior Serebellar Arter',
    latinName: 'A. inferior posterior cerebelli sinistra',
    side: 'Sol',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.03,
    normalFlowMlMin: 34,
    points: [
      [0.34, -1.52, -0.6],
      [0.44, -1.36, -0.78],
      [0.64, -1.16, -1.08],
      [0.54, -1.04, -1.48],
    ],
    downstreamIds: [],
    territoryIds: ['medulla_lat_l'],
    affectedRegionIds: ['medulla_lat_l'],
    syndromeId: 'wallenberg_syndrome',
    clotT: 0.34,
    focusCamera: { position: [3.0, -1.2, -3.5], target: [0.42, -1.25, -0.88] },
    originAndCourse:
      'İntrakraniyal vertebral arterin en büyük dalıdır; lateral medullayı sararak serebellumun posteroinferior yüzüne ve vermise ulaşır.',
    suppliedStructures: [
      'Lateral medulla oblongata (nukleus ambiguus, vestibüler çekirdekler, inen sempatik yol)',
      'Spinal trigeminal çekirdek ve spinotalamik traktus',
      'İnferior serebellar pedinkül ve inferior serebellum',
    ],
    collateralNote:
      'Tıkanıklığında klasik Wallenberg (Lateral Medüller) Sendromu gelişir: ipsilateral Horner, disfaji/ses kısıklığı, yüz ağrı-ısı kaybı, ataksi ve kontralateral gövde-ekstremite ağrı-ısı kaybı.',
    featured: true,
  },
  {
    id: 'pica_r',
    code: 'Sağ PICA',
    name: 'Sağ Posterior İnferior Serebellar Arter',
    latinName: 'A. inferior posterior cerebelli dextra',
    side: 'Sağ',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.03,
    normalFlowMlMin: 34,
    points: [
      [-0.34, -1.52, -0.6],
      [-0.44, -1.36, -0.78],
      [-0.64, -1.16, -1.08],
      [-0.54, -1.04, -1.48],
    ],
    downstreamIds: [],
    territoryIds: ['medulla_lat_r'],
    affectedRegionIds: [],
    syndromeId: 'wallenberg_syndrome',
    clotT: 0.34,
    focusCamera: { position: [-3.0, -1.2, -3.5], target: [-0.42, -1.25, -0.88] },
    originAndCourse: 'Sağ vertebral arterden çıkarak sağ lateral medulla ve inferior serebellumu besler.',
    suppliedStructures: ['Sağ lateral medulla', 'Sağ inferior serebellum'],
    collateralNote: 'Sağ Wallenberg sendromuna yol açar.',
    featured: false,
  },
  {
    id: 'aica_l',
    code: 'Sol AICA',
    name: 'Sol Anterior İnferior Serebellar Arter',
    latinName: 'A. inferior anterior cerebelli sinistra',
    side: 'Sol',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.026,
    normalFlowMlMin: 26,
    points: [
      [0.0, -0.92, -0.32],
      [0.34, -0.88, -0.48],
      [0.68, -0.86, -0.78],
      [0.86, -0.82, -1.08],
    ],
    downstreamIds: [],
    territoryIds: ['pons_lat_l'],
    affectedRegionIds: ['pons_lat_l'],
    syndromeId: 'aica_syndrome',
    clotT: 0.38,
    focusCamera: { position: [3.2, -0.9, -2.9], target: [0.45, -0.86, -0.65] },
    originAndCourse:
      'Baziler arterin alt 1/3’ünden çıkar; pontoserebellar köşeden geçerek 7. ve 8. kraniyal sinirlere ve iç kulağa (labirintin arter) dallar verir.',
    suppliedStructures: [
      'Lateral inferior pons (fasiyal ve vestibülokoklear çekirdekler)',
      'Orta serebellar pedinkül ve anteroinferior serebellum',
      'İç kulak (labirintin arter aracılığıyla)',
    ],
    collateralNote:
      'Wallenberg sendromundan farkı: ipsilateral periferik tip fasiyal paralizi (7. KS) ve ani sensörinöral işitme kaybı (8. KS) eşlik eder.',
    featured: true,
  },
  {
    id: 'aica_r',
    code: 'Sağ AICA',
    name: 'Sağ Anterior İnferior Serebellar Arter',
    latinName: 'A. inferior anterior cerebelli dextra',
    side: 'Sağ',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.026,
    normalFlowMlMin: 26,
    points: [
      [0.0, -0.92, -0.32],
      [-0.34, -0.88, -0.48],
      [-0.68, -0.86, -0.78],
      [-0.86, -0.82, -1.08],
    ],
    downstreamIds: [],
    territoryIds: [],
    affectedRegionIds: [],
    syndromeId: 'aica_syndrome',
    clotT: 0.38,
    focusCamera: { position: [-3.2, -0.9, -2.9], target: [-0.45, -0.86, -0.65] },
    originAndCourse: 'Sağ lateral alt pons ve ön-alt serebellumu besler.',
    suppliedStructures: ['Sağ lateral pons', 'Sağ iç kulak'],
    collateralNote: 'Sağ 7. ve 8. kraniyal sinir tutulumu yapar.',
    featured: false,
  },
  {
    id: 'sca_l',
    code: 'Sol SCA',
    name: 'Sol Süperior Serebellar Arter',
    latinName: 'A. superior cerebelli sinistra',
    side: 'Sol',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.028,
    normalFlowMlMin: 32,
    points: [
      [0.0, -0.4, -0.2],
      [0.34, -0.42, -0.38],
      [0.68, -0.46, -0.82],
      [0.72, -0.52, -1.32],
    ],
    downstreamIds: [],
    territoryIds: ['cerebellum_sup_l'],
    affectedRegionIds: ['cerebellum_l'],
    syndromeId: 'sca_syndrome',
    clotT: 0.36,
    focusCamera: { position: [3.2, -0.3, -3.5], target: [0.52, -0.48, -0.88] },
    originAndCourse:
      'Baziler arterin bifurkasyonunun hemen altından ayrılır, mezensefalon-pons bileşkesini sararak serebellumun üst yüzünü ve derin serebellar çekirdekleri besler.',
    suppliedStructures: [
      'Serebellumun süperior korteksi ve dentat nukleus',
      'Süperior serebellar pedinkül',
      'Dorsolateral üst pons',
    ],
    collateralNote:
      'Şiddetli ipsilateral ekstremite ataksisi, dismetri, intansiyonel tremor, dizartri ve kontralateral ağrı-ısı duyu kaybı ile seyreder.',
    featured: true,
  },
  {
    id: 'sca_r',
    code: 'Sağ SCA',
    name: 'Sağ Süperior Serebellar Arter',
    latinName: 'A. superior cerebelli dextra',
    side: 'Sağ',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.028,
    normalFlowMlMin: 32,
    points: [
      [0.0, -0.4, -0.2],
      [-0.34, -0.42, -0.38],
      [-0.68, -0.46, -0.82],
      [-0.72, -0.52, -1.32],
    ],
    downstreamIds: [],
    territoryIds: [],
    affectedRegionIds: [],
    syndromeId: 'sca_syndrome',
    clotT: 0.36,
    focusCamera: { position: [-3.2, -0.3, -3.5], target: [-0.52, -0.48, -0.88] },
    originAndCourse: 'Sağ süperior serebellumu besler.',
    suppliedStructures: ['Sağ üst serebellum'],
    collateralNote: 'Sağ serebellar ataksi ve dismetriye yol açar.',
    featured: false,
  },
  {
    id: 'pca_l',
    code: 'Sol PCA',
    name: 'Sol Posterior Serebral Arter (P1-P2)',
    latinName: 'A. cerebri posterior sinistra',
    side: 'Sol',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.042,
    normalFlowMlMin: 74,
    points: [
      [0.0, -0.31, -0.18],
      [0.32, -0.29, -0.22],
      [0.54, -0.26, -0.68],
      [0.44, -0.06, -1.34],
      [0.24, 0.24, -1.84],
    ],
    branches: [
      {
        points: [
          [0.48, -0.18, -1.04],
          [0.72, -0.28, -1.42],
          [0.54, -0.12, -1.78],
        ],
        radiusScale: 0.7,
      },
      {
        points: [
          [0.38, 0.04, -1.46],
          [0.26, 0.56, -1.72],
        ],
        radiusScale: 0.68,
      },
    ],
    downstreamIds: [],
    territoryIds: ['pca_l', 'midbrain_l'],
    affectedRegionIds: ['visual_cortex_l', 'thalamus_l', 'midbrain_l'],
    syndromeId: 'pca_syndrome',
    clotT: 0.42,
    focusCamera: { position: [3.2, 0.7, -4.4], target: [0.38, -0.02, -1.1] },
    originAndCourse:
      'Baziler arterin terminal dalı olarak çıkar (P1), PCom ile birleştikten sonra serebral pedinkülü dolanarak medial/inferior temporal ve oksipital (kalkarin) korteksi besler.',
    suppliedStructures: [
      'Primer görsel korteks (kalkarin sulkus — BA 17)',
      'Medial temporal lob ve hipokampus',
      'Talamus (talamoperforan/talamogenikülat dallar) ve mezensefalon',
      'Korpus kallozum spleniumu',
    ],
    collateralNote:
      'Maküler bölge MCA uç dallarından çift beslenme alabilir; bu nedenle PCA infarktında sıklıkla "makula korunmuş" kontralateral homonim hemianopsi izlenir. Sol PCA + splenium tutulumu agrafisiz aleksi oluşturur.',
    featured: true,
  },
  {
    id: 'pca_r',
    code: 'Sağ PCA',
    name: 'Sağ Posterior Serebral Arter (P1-P2)',
    latinName: 'A. cerebri posterior dextra',
    side: 'Sağ',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    radius: 0.042,
    normalFlowMlMin: 74,
    points: [
      [0.0, -0.31, -0.18],
      [-0.32, -0.29, -0.22],
      [-0.54, -0.26, -0.68],
      [-0.44, -0.06, -1.34],
      [-0.24, 0.24, -1.84],
    ],
    branches: [
      {
        points: [
          [-0.48, -0.18, -1.04],
          [-0.72, -0.28, -1.42],
          [-0.54, -0.12, -1.78],
        ],
        radiusScale: 0.7,
      },
    ],
    downstreamIds: [],
    territoryIds: ['pca_r'],
    affectedRegionIds: [],
    syndromeId: 'pca_syndrome',
    clotT: 0.42,
    focusCamera: { position: [-3.2, 0.7, -4.4], target: [-0.38, -0.02, -1.1] },
    originAndCourse: 'Sağ oksipital ve inferior temporal korteksi besler.',
    suppliedStructures: ['Sağ primer görsel korteks', 'Sağ talamus'],
    collateralNote: 'Sol homonim hemianopsiye yol açar.',
    featured: false,
  },
];

export const BRAIN_REGIONS: BrainRegion[] = [
  {
    id: 'broca_l',
    name: 'Broca Alanı (Sol İnferior Frontal Girus)',
    shortName: 'Broca Alanı',
    brodmann: 'BA 44 / 45',
    hemisphere: 'Sol Hemisfer (Dominant)',
    primaryArteryId: 'mca_sup_l',
    primaryArteryName: 'Sol MCA Süperior Divizyon',
    territoryId: 'mca_sup_l',
    pos3D: [1.22, 0.42, 0.88],
    volumeScale: [0.28, 0.3, 0.34],
    svgView: 'lateral',
    svgPath: 'M 142 152 C 156 135, 192 136, 204 156 C 212 174, 200 198, 174 202 C 148 205, 132 178, 142 152 Z',
    svgLabelPos: [173, 172],
    color: '#38bdf8',
    functionSummary: 'Konuşmanın motor planlaması, dilbilgisi üretimi ve artikülasyon koordinasyonu.',
    clinicalEffect: 'Akıcı olmayan, eforlu konuşma (Broca/Motor Afazi); anlama görece korunmuştur.',
    findingIds: ['broca_aphasia', 'contra_face_arm_weakness'],
  },
  {
    id: 'motor_face_arm_l',
    name: 'Primer Motor Korteks — Yüz ve Kol (Sol Presentral)',
    shortName: 'Motor Korteks (Yüz/Kol)',
    brodmann: 'BA 4 (Lateral)',
    hemisphere: 'Sol Hemisfer (Dominant)',
    primaryArteryId: 'mca_sup_l',
    primaryArteryName: 'Sol MCA Süperior Divizyon',
    territoryId: 'mca_sup_l',
    pos3D: [1.14, 1.05, 0.24],
    volumeScale: [0.32, 0.44, 0.28],
    svgView: 'lateral',
    svgPath: 'M 218 74 C 236 72, 248 80, 250 112 C 252 146, 240 174, 218 176 C 202 174, 202 138, 208 106 C 210 86, 212 75, 218 74 Z',
    svgLabelPos: [228, 126],
    color: '#f97316',
    functionSummary: 'Kontralateral yüz alt yarısı ve üst ekstremitenin istemli motor kontrolü.',
    clinicalEffect: 'Sağ (kontralateral) yüz alt yarısı ve kol ağırlıklı hemiparezi/hemipleji.',
    findingIds: ['contra_face_arm_weakness', 'broca_aphasia'],
  },
  {
    id: 'somatosensory_l',
    name: 'Primer Somatosensoriyel Korteks (Sol Postsentral)',
    shortName: 'Duyu Korteksi (Yüz/Kol)',
    brodmann: 'BA 3, 1, 2',
    hemisphere: 'Sol Hemisfer (Dominant)',
    primaryArteryId: 'mca_sup_l',
    primaryArteryName: 'Sol MCA Süperior / Ana Gövde',
    territoryId: 'mca_sup_l',
    pos3D: [1.16, 1.02, -0.14],
    volumeScale: [0.3, 0.42, 0.26],
    svgView: 'lateral',
    svgPath: 'M 254 78 C 272 80, 286 96, 284 128 C 282 158, 268 176, 250 176 C 242 162, 250 130, 254 78 Z',
    svgLabelPos: [268, 128],
    color: '#eab308',
    functionSummary: 'Kontralateral yüz ve kol dokunma, pozisyon, iki nokta ayrımı ve stereognozi duyusu.',
    clinicalEffect: 'Sağ yüz ve kolda kortikal duyu kaybı (hemihipoestezi, astereognozi).',
    findingIds: ['contra_face_arm_sensory', 'contra_face_arm_weakness'],
  },
  {
    id: 'fef_l',
    name: 'Sol Frontal Göz Alanı (FEF)',
    shortName: 'Frontal Göz Alanı',
    brodmann: 'BA 8',
    hemisphere: 'Sol Hemisfer (Dominant)',
    primaryArteryId: 'mca_sup_l',
    primaryArteryName: 'Sol MCA Süperior Divizyon',
    territoryId: 'mca_sup_l',
    pos3D: [1.04, 0.88, 0.76],
    volumeScale: [0.28, 0.28, 0.3],
    svgView: 'lateral',
    svgPath: 'M 164 90 C 186 80, 206 82, 206 112 C 204 134, 184 140, 162 134 C 148 124, 148 100, 164 90 Z',
    svgLabelPos: [179, 114],
    color: '#a78bfa',
    functionSummary: 'Karşı tarafa yönelik istemli konjuge yatay bakış (sakkadik göz hareketleri).',
    clinicalEffect: 'Gözlerin lezyon tarafına (sola) deviye olması; karşı tarafa bakış parezisi.',
    findingIds: ['gaze_deviation', 'contra_face_arm_weakness'],
  },
  {
    id: 'wernicke_l',
    name: 'Wernicke Alanı (Sol Süperior Temporal Girus)',
    shortName: 'Wernicke Alanı',
    brodmann: 'BA 22',
    hemisphere: 'Sol Hemisfer (Dominant)',
    primaryArteryId: 'mca_inf_l',
    primaryArteryName: 'Sol MCA İnferior Divizyon',
    territoryId: 'mca_inf_l',
    pos3D: [1.34, 0.14, -0.58],
    volumeScale: [0.28, 0.3, 0.42],
    svgView: 'lateral',
    svgPath: 'M 252 192 C 284 176, 336 176, 352 198 C 360 218, 334 236, 294 236 C 258 236, 240 214, 252 192 Z',
    svgLabelPos: [302, 208],
    color: '#14b8a6',
    functionSummary: 'Sözlü ve yazılı dilin anlaşılması, anlamsal işlemleme.',
    clinicalEffect: 'Akıcı ancak anlamsız konuşma, bozulmuş anlama ve tekrarlama (Wernicke Afazisi).',
    findingIds: ['wernicke_aphasia', 'quadrantanopia_sup'],
  },
  {
    id: 'angular_l',
    name: 'Sol Angular Girus (İnferior Parietal Lobül)',
    shortName: 'Angular Girus',
    brodmann: 'BA 39',
    hemisphere: 'Sol Hemisfer (Dominant)',
    primaryArteryId: 'mca_inf_l',
    primaryArteryName: 'Sol MCA İnferior Divizyon',
    territoryId: 'mca_inf_l',
    pos3D: [1.14, 0.62, -0.94],
    volumeScale: [0.3, 0.34, 0.34],
    svgView: 'lateral',
    svgPath: 'M 304 120 C 332 114, 366 130, 368 158 C 366 178, 334 182, 306 172 C 288 160, 286 128, 304 120 Z',
    svgLabelPos: [332, 150],
    color: '#06b6d4',
    functionSummary: 'Okuma-yazma, hesaplama, sağ-sol oryantasyonu ve parmak tanıma entegrasyonu.',
    clinicalEffect: 'Gerstmann sendromu (agrafi, akalkuli, parmak agnozisi, sağ-sol dezoryantasyonu).',
    findingIds: ['gerstmann_syndrome', 'wernicke_aphasia'],
  },
  {
    id: 'parietal_neglect_r',
    name: 'Sağ Posterior Parietal Korteks (Nondominant)',
    shortName: 'Sağ Parietal (İhmal)',
    brodmann: 'BA 7 / 39 / 40 (Sağ)',
    hemisphere: 'Sağ Hemisfer',
    primaryArteryId: 'mca_m1_r',
    primaryArteryName: 'Sağ MCA (İnferior / Ana Gövde)',
    territoryId: 'mca_full_r',
    pos3D: [-1.18, 0.66, -0.74],
    volumeScale: [0.36, 0.42, 0.48],
    svgView: 'lateral',
    svgPath: 'M 358 188 C 384 180, 412 198, 408 228 C 402 252, 372 254, 354 236 C 344 220, 344 196, 358 188 Z',
    svgLabelPos: [378, 222],
    color: '#ec4899',
    functionSummary: 'Bilateral uzaysal dikkat ve sol yarı uzayın farkındalığı.',
    clinicalEffect: 'Sol hemineglekt (sol yarı alan ihmali), anozognozi ve giyinme/konstrüksiyon apraksisi.',
    findingIds: ['hemineglect_l', 'contra_face_arm_weakness'],
  },
  {
    id: 'motor_leg_l',
    name: 'Parasantral Lobül — Bacak Motor/Duyu (Sol Medial)',
    shortName: 'Parasantral (Bacak)',
    brodmann: 'BA 4 / 3-1-2 (Medial)',
    hemisphere: 'Sol Hemisfer (Dominant)',
    primaryArteryId: 'aca_l',
    primaryArteryName: 'Sol Anterior Serebral Arter (ACA)',
    territoryId: 'aca_l',
    pos3D: [0.24, 1.48, -0.08],
    volumeScale: [0.26, 0.34, 0.44],
    svgView: 'medial',
    svgPath: 'M 218 66 C 252 62, 286 72, 294 106 C 292 132, 256 138, 224 134 C 204 124, 202 82, 218 66 Z',
    svgLabelPos: [252, 102],
    color: '#f43f5e',
    functionSummary: 'Kontralateral alt ekstremite (bacak/ayak) motor-duyu kontrolü ve miksiyon inhibisyonu.',
    clinicalEffect: 'Sağ (kontralateral) bacak ağırlıklı hemiparezi, duyu kaybı ve üriner inkontinans.',
    findingIds: ['contra_leg_weakness', 'urinary_incontinence'],
  },
  {
    id: 'prefrontal_l',
    name: 'Medial Prefrontal & Singulat Korteks',
    shortName: 'Medial Prefrontal',
    brodmann: 'BA 9 / 10 / 24',
    hemisphere: 'Sol Hemisfer (Dominant)',
    primaryArteryId: 'aca_l',
    primaryArteryName: 'Sol Anterior Serebral Arter (ACA)',
    territoryId: 'aca_l',
    pos3D: [0.28, 0.92, 1.18],
    volumeScale: [0.28, 0.42, 0.48],
    svgView: 'medial',
    svgPath: 'M 102 126 C 122 86, 174 70, 208 78 C 210 110, 198 148, 158 164 C 122 172, 92 154, 102 126 Z',
    svgLabelPos: [154, 122],
    color: '#fb923c',
    functionSummary: 'Motivasyon, yürütücü işlevler, hareket başlatma ve davranışsal inhibisyon.',
    clinicalEffect: 'Abuli (isteksizlik/hareketsizlik), kişilik değişikliği, yakalama refleksi ve üriner inkontinans.',
    findingIds: ['abulia_personality', 'urinary_incontinence', 'contra_leg_weakness'],
  },
  {
    id: 'visual_cortex_l',
    name: 'Primer Görsel Korteks (Sol Kalkarin Sulkus)',
    shortName: 'Görsel Korteks (BA 17)',
    brodmann: 'BA 17 (Oksipital)',
    hemisphere: 'Sol Hemisfer (Dominant)',
    primaryArteryId: 'pca_l',
    primaryArteryName: 'Sol Posterior Serebral Arter (PCA)',
    territoryId: 'pca_l',
    pos3D: [0.34, 0.24, -1.78],
    volumeScale: [0.36, 0.42, 0.36],
    svgView: 'medial',
    svgPath: 'M 332 138 C 368 134, 412 154, 416 192 C 414 222, 374 234, 336 218 C 316 196, 314 152, 332 138 Z',
    svgLabelPos: [368, 184],
    color: '#8b5cf6',
    functionSummary: 'Kontralateral görme alanının primer kortikal işlemlenmesi.',
    clinicalEffect: 'Makula korunmuş sağ homonim hemianopsi; splenium tutulumu ile agrafisiz aleksi.',
    findingIds: ['homonymous_hemianopia', 'alexia_without_agraphia'],
  },
  {
    id: 'thalamus_l',
    name: 'Sol Talamus (VPL / VPM Çekirdekleri)',
    shortName: 'Talamus',
    brodmann: 'Diensefalon',
    hemisphere: 'Derin Yapılar',
    primaryArteryId: 'pca_l',
    primaryArteryName: 'Sol PCA (Talamogenikülat Dallar)',
    territoryId: 'pca_l',
    pos3D: [0.34, 0.18, -0.34],
    volumeScale: [0.24, 0.24, 0.3],
    svgView: 'medial',
    svgPath: 'M 222 162 C 244 152, 276 156, 282 178 C 280 198, 250 206, 226 196 C 212 186, 212 170, 222 162 Z',
    svgLabelPos: [250, 179],
    color: '#c084fc',
    functionSummary: 'Tüm somatosensoriyel yolların kortekse aktarıldığı ana duyu istasyonu.',
    clinicalEffect: 'Kontralateral tüm duyu modalitelerinde saf hemianestezi ve geç dönemde talamik ağrı (Dejerine-Roussy).',
    findingIds: ['pure_sensory_thalamic', 'homonymous_hemianopia'],
  },
  {
    id: 'internal_capsule_l',
    name: 'Sol İnternal Kapsül Arka Bacağı',
    shortName: 'İnternal Kapsül',
    brodmann: 'Derin Ak Madde',
    hemisphere: 'Derin Yapılar',
    primaryArteryId: 'lsa_l',
    primaryArteryName: 'Sol Lentikülostriat Perforan Arterler',
    territoryId: 'lsa_l',
    pos3D: [0.64, 0.34, 0.22],
    volumeScale: [0.24, 0.3, 0.28],
    svgView: 'medial',
    svgPath: 'M 178 176 C 194 166, 212 174, 214 198 C 210 218, 188 224, 174 210 C 166 196, 168 182, 178 176 Z',
    svgLabelPos: [194, 196],
    color: '#f59e0b',
    functionSummary: 'Yüz, kol ve bacağa giden yoğun kortikospinal ve kortikobulber motor lif demeti.',
    clinicalEffect: 'Kortikal bulgu (afazi/ihmal) olmaksızın yüz, kol ve bacağı eşit etkileyen saf motor hemiparezi.',
    findingIds: ['pure_motor_hemiparesis'],
  },
  {
    id: 'midbrain_l',
    name: 'Sol Ventral Mezensefalon (Serebral Pedinkül)',
    shortName: 'Mezensefalon (Weber)',
    brodmann: 'Beyin Sapı Üst',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'pca_l',
    primaryArteryName: 'Sol PCA (P1 Paramadyan Perforan)',
    territoryId: 'midbrain_l',
    pos3D: [0.22, -0.32, -0.26],
    volumeScale: [0.22, 0.2, 0.22],
    svgView: 'brainstem',
    svgPath: 'M 152 62 C 186 54, 234 54, 268 62 C 276 86, 268 112, 248 118 C 214 124, 186 124, 162 118 C 144 110, 142 82, 152 62 Z',
    svgLabelPos: [210, 88],
    color: '#6366f1',
    functionSummary: 'Okülomotor sinir (3. KS) çıkış lifleri ve kortikospinal yol (crus cerebri).',
    clinicalEffect: 'Weber sendromu: İpsilateral 3. KS felci (pitoz, midriyazis, diplopi) + kontralateral hemiparezi.',
    findingIds: ['cn3_palsy_diplopia', 'contra_face_arm_weakness'],
  },
  {
    id: 'pons_ventral',
    name: 'Ventral Pons (Kortikospinal & Kortikobulber)',
    shortName: 'Ventral Pons',
    brodmann: 'Beyin Sapı Orta',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'basilar',
    primaryArteryName: 'Baziler Arter (Pontin Perforanlar)',
    territoryId: 'pons_basilar',
    pos3D: [0.0, -0.76, -0.32],
    volumeScale: [0.36, 0.3, 0.28],
    svgView: 'brainstem',
    svgPath: 'M 134 128 C 178 120, 242 120, 286 128 C 296 158, 288 192, 266 202 C 228 210, 192 210, 154 202 C 132 192, 124 158, 134 128 Z',
    svgLabelPos: [210, 165],
    color: '#ef4444',
    functionSummary: 'Bilateral motor yollar, yatay bakış merkezi (PPRF) ve bulber motor lifler.',
    clinicalEffect: 'Kuadripleji, anartri, yatay bakış felci; bilinç ve dikey göz hareketleri korunur (Locked-in Sendromu).',
    findingIds: ['quadriplegia_locked_in', 'dysarthria_dysphagia'],
  },
  {
    id: 'pons_lat_l',
    name: 'Sol Lateral Pons (7. ve 8. KS Çekirdekleri)',
    shortName: 'Lateral Pons (AICA)',
    brodmann: 'Pontoserebellar Köşe',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'aica_l',
    primaryArteryName: 'Sol AICA',
    territoryId: 'pons_lat_l',
    pos3D: [0.34, -0.82, -0.46],
    volumeScale: [0.22, 0.22, 0.22],
    svgView: 'brainstem',
    svgPath: 'M 288 134 C 318 136, 336 154, 332 182 C 324 202, 296 204, 276 196 C 284 176, 288 152, 288 134 Z',
    svgLabelPos: [308, 168],
    color: '#2dd4bf',
    functionSummary: 'Fasiyal sinir (7. KS), vestibülokoklear sistem (8. KS) ve orta serebellar pedinkül.',
    clinicalEffect: 'İpsilateral periferik fasiyal paralizi, ani işitme kaybı, vertigo ve ipsilateral ataksi.',
    findingIds: ['ipsi_facial_hearing', 'ipsi_ataxia_vertigo', 'crossed_pain_temp'],
  },
  {
    id: 'medulla_lat_l',
    name: 'Sol Lateral Medulla (Wallenberg Bölgesi)',
    shortName: 'Lateral Medulla (PICA)',
    brodmann: 'Bulbus Lateral',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'pica_l',
    primaryArteryName: 'Sol PICA / Vertebral Arter',
    territoryId: 'medulla_lat_l',
    pos3D: [0.22, -1.36, -0.56],
    volumeScale: [0.22, 0.28, 0.22],
    svgView: 'brainstem',
    svgPath: 'M 164 210 C 194 206, 232 206, 260 212 C 266 242, 256 276, 234 286 C 208 292, 186 286, 174 274 C 162 256, 158 230, 164 210 Z',
    svgLabelPos: [212, 248],
    color: '#fb7185',
    functionSummary: 'Nukleus ambiguus (9-10. KS), sempatik yollar, spinal trigeminal ve spinotalamik yollar.',
    clinicalEffect: 'Wallenberg Sendromu: Disfaji, ses kısıklığı, ipsilateral Horner, çapraz ağrı-ısı kaybı, vertigo ve ataksi.',
    findingIds: ['dysarthria_dysphagia', 'ipsi_horner', 'crossed_pain_temp', 'ipsi_ataxia_vertigo'],
  },
  {
    id: 'cerebellum_l',
    name: 'Sol Serebellar Hemisfer (Süperior/Dentat)',
    shortName: 'Serebellum',
    brodmann: 'Serebellar Korteks',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'sca_l',
    primaryArteryName: 'Sol SCA (Süperior Serebellar Arter)',
    territoryId: 'cerebellum_sup_l',
    pos3D: [0.68, -0.58, -1.24],
    volumeScale: [0.42, 0.3, 0.42],
    svgView: 'brainstem',
    svgPath: 'M 338 118 C 384 114, 424 146, 426 198 C 424 244, 386 270, 344 260 C 320 244, 326 176, 338 118 Z',
    svgLabelPos: [378, 194],
    color: '#34d399',
    functionSummary: 'İpsilateral ekstremite koordinasyonu, denge, hareket metrisi ve motor zamanlama.',
    clinicalEffect: 'İpsilateral dismetri, intansiyonel tremor, yürüyüş ataksisi, nistagmus ve dizartri.',
    findingIds: ['ipsi_ataxia_vertigo'],
  },
];

export const NEUROLOGICAL_FINDINGS: NeurologicalFinding[] = [
  {
    id: 'contra_face_arm_weakness',
    label: 'Kontralateral Yüz ve Kol Ağırlıklı Hemiparezi',
    shortLabel: 'Yüz-Kol Hemiparezisi',
    category: 'Motor',
    description: 'Bacak görece korunurken yüz alt yarısında ve üst ekstremitede belirgin güçsüzlük.',
    regionIds: ['motor_face_arm_l', 'broca_l'],
    arteryIds: ['mca_sup_l', 'mca_m1_l', 'ica_l'],
    localizingWeight: 3,
    lateralizationNote: 'Sol MCA tutulumunda sağ yüz ve sağ kolda güçsüzlük gelişir.',
  },
  {
    id: 'contra_leg_weakness',
    label: 'Kontralateral Bacak Ağırlıklı Hemiparezi',
    shortLabel: 'Bacak Hemiparezisi',
    category: 'Motor',
    description: 'Alt ekstremitede belirgin güçsüzlük ve duyu kaybı; yüz ve kol büyük ölçüde korunur.',
    regionIds: ['motor_leg_l', 'prefrontal_l'],
    arteryIds: ['aca_l'],
    localizingWeight: 4,
    lateralizationNote: 'Medial parasantral lobül hasarı nedeniyle kontralateral bacak tutulur.',
  },
  {
    id: 'pure_motor_hemiparesis',
    label: 'Saf Motor Hemiparezi (Yüz + Kol + Bacak Eşit)',
    shortLabel: 'Saf Motor Hemiparezi',
    category: 'Motor',
    description: 'Afazi, ihmal veya görme alanı kaybı olmaksızın yüz, kol ve bacakta eşit kuvvetsizlik.',
    regionIds: ['internal_capsule_l'],
    arteryIds: ['lsa_l'],
    localizingWeight: 4,
    lateralizationNote: 'İnternal kapsül arka bacağında laküner infarkt için tipiktir.',
  },
  {
    id: 'quadriplegia_locked_in',
    label: 'Kuadripleji + Dikey Göz Hareketi Korunmuş (Locked-in)',
    shortLabel: 'Kuadripleji / Locked-in',
    category: 'Motor',
    description: 'Dört ekstremitede felç ve konuşamama (anartri); bilinç açık, yukarı bakış ve göz kırpma korunur.',
    regionIds: ['pons_ventral'],
    arteryIds: ['basilar'],
    localizingWeight: 5,
    lateralizationNote: 'Ventral ponsun bilateral baziler arter tıkanıklığı için patognomoniktir.',
  },
  {
    id: 'broca_aphasia',
    label: 'Broca (Motor / Tutuk) Afazisi',
    shortLabel: 'Broca Afazisi',
    category: 'Dil ve Konuşma',
    description: 'Konuşma akıcılığı bozulmuş, telegrafik ve eforludur; sözel anlama büyük ölçüde korunur.',
    regionIds: ['broca_l'],
    arteryIds: ['mca_sup_l', 'mca_m1_l'],
    localizingWeight: 5,
    lateralizationNote: 'Dominant (genellikle sol) inferior frontal girusu (BA 44-45) lokalize eder.',
  },
  {
    id: 'wernicke_aphasia',
    label: 'Wernicke (Duyusal / Akıcı) Afazisi',
    shortLabel: 'Wernicke Afazisi',
    category: 'Dil ve Konuşma',
    description: 'Konuşma akıcı fakat anlamsız kelimeler (parafazi) içerir; anlama ve tekrarlama ağır bozuktur.',
    regionIds: ['wernicke_l'],
    arteryIds: ['mca_inf_l', 'mca_m1_l'],
    localizingWeight: 5,
    lateralizationNote: 'Dominant (sol) süperior temporal girusu (BA 22) lokalize eder.',
  },
  {
    id: 'alexia_without_agraphia',
    label: 'Agrafisiz Aleksi (Yazabilir ama Okuyamaz)',
    shortLabel: 'Agrafisiz Aleksi',
    category: 'Dil ve Konuşma',
    description: 'Hasta düzgün cümle yazabilir ancak kendi yazdığını okuyamaz.',
    regionIds: ['visual_cortex_l'],
    arteryIds: ['pca_l'],
    localizingWeight: 5,
    lateralizationNote: 'Sol oksipital korteks + korpus kallozum spleniumu (Sol PCA) birlikteliğini gösterir.',
  },
  {
    id: 'homonymous_hemianopia',
    label: 'Kontralateral Homonim Hemianopsi (Makula Korunmuş)',
    shortLabel: 'Homonim Hemianopsi',
    category: 'Görme',
    description: 'Her iki gözde aynı görme yarı alanının kaybı; santral maküler görme çoğunlukla korunur.',
    regionIds: ['visual_cortex_l'],
    arteryIds: ['pca_l'],
    localizingWeight: 4,
    lateralizationNote: 'Primer görsel korteks (kalkarin sulkus) — PCA alanı için karakteristiktir.',
  },
  {
    id: 'quadrantanopia_sup',
    label: 'Kontralateral Üst Kuadrantanopsi ("Pie in the Sky")',
    shortLabel: 'Üst Kuadrantanopsi',
    category: 'Görme',
    description: 'Karşı görme alanının üst çeyreğinde defekt (Meyer halkası tutulumu).',
    regionIds: ['wernicke_l'],
    arteryIds: ['mca_inf_l'],
    localizingWeight: 4,
    lateralizationNote: 'Temporal lob optik radyasyon lifleri — MCA İnferior Divizyon ile uyumludur.',
  },
  {
    id: 'gaze_deviation',
    label: 'Lezyon Tarafına Konjuge Göz Deviasyonu',
    shortLabel: 'Göz Deviasyonu',
    category: 'Görme',
    description: 'Her iki göz istirahatte etkilenen hemisfere doğru bakar ("gözler lezyona bakar").',
    regionIds: ['fef_l'],
    arteryIds: ['mca_sup_l', 'mca_m1_l', 'ica_l'],
    localizingWeight: 3,
    lateralizationNote: 'Frontal göz alanı (BA 8) hasarında gözler ipsilateral (lezyon tarafına) döner.',
  },
  {
    id: 'contra_face_arm_sensory',
    label: 'Kontralateral Yüz ve Kol Hemihipoestezisi',
    shortLabel: 'Yüz-Kol Duyu Kaybı',
    category: 'Duyu',
    description: 'Karşı yüz ve kolda dokunma, propriyosepsiyon ve kortikal duyu azalması.',
    regionIds: ['somatosensory_l'],
    arteryIds: ['mca_sup_l', 'mca_m1_l'],
    localizingWeight: 3,
    lateralizationNote: 'Postsentral girus (BA 3-1-2) lateral konveksite tutulumu.',
  },
  {
    id: 'pure_sensory_thalamic',
    label: 'Kontralateral Saf Hemianestezi / Talamik Ağrı',
    shortLabel: 'Talamik Saf Duyu Kaybı',
    category: 'Duyu',
    description: 'Motor güçsüzlük olmadan tüm vücut yarısında derin ve yüzeyel duyu kaybı.',
    regionIds: ['thalamus_l'],
    arteryIds: ['pca_l'],
    localizingWeight: 4,
    lateralizationNote: 'Talamus VPL/VPM çekirdeklerini besleyen PCA perforan dallarına işaret eder.',
  },
  {
    id: 'crossed_pain_temp',
    label: 'Çapraz Ağrı-Isı Kaybı (İpsi. Yüz / Kontra. Gövde)',
    shortLabel: 'Çapraz Duyu Kaybı',
    category: 'Duyu',
    description: 'Aynı taraf yüzde ve karşı taraf gövde/ekstremitelerde ağrı-ısı duyusunun kaybı.',
    regionIds: ['medulla_lat_l', 'pons_lat_l'],
    arteryIds: ['pica_l', 'va_l', 'aica_l'],
    localizingWeight: 5,
    lateralizationNote: 'Lateral beyin sapında spinal trigeminal çekirdek + spinotalamik yol birlikteliğidir.',
  },
  {
    id: 'dysarthria_dysphagia',
    label: 'Disfaji, Ses Kısıklığı ve Öğürme Refleksi Kaybı',
    shortLabel: 'Disfaji / Disfoni',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Yutma güçlüğü, nazone/kısık ses ve ipsilateral yumuşak damak düşüklüğü.',
    regionIds: ['medulla_lat_l', 'pons_ventral'],
    arteryIds: ['pica_l', 'va_l', 'basilar'],
    localizingWeight: 4,
    lateralizationNote: 'Lateral medullada nukleus ambiguus (9. ve 10. KS) tutulumunun ana işaretidir.',
  },
  {
    id: 'ipsi_horner',
    label: 'İpsilateral Horner Sendromu (Pitoz, Miyozis, Anhidroz)',
    shortLabel: 'Horner Sendromu',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Lezyon tarafında hafif göz kapağı düşüklüğü, küçük pupil ve yüzde terleme azlığı.',
    regionIds: ['medulla_lat_l'],
    arteryIds: ['pica_l', 'va_l'],
    localizingWeight: 4,
    lateralizationNote: 'Lateral medulladan inen otonom sempatik liflerin hasarını gösterir.',
  },
  {
    id: 'cn3_palsy_diplopia',
    label: 'İpsilateral 3. Kraniyal Sinir Felci (Pitoz + Midriyazis + Diplopi)',
    shortLabel: '3. KS Felci (Diplopi)',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Aynı taraf gözde belirgin pitoz, dışa-aşağı kayma ve dilated pupil; kontralateral hemiparezi ile birlikte.',
    regionIds: ['midbrain_l'],
    arteryIds: ['pca_l', 'pcom_l'],
    localizingWeight: 5,
    lateralizationNote: 'Ventral mezensefalon (Weber Sendromu) veya PCom basısını düşündürür.',
  },
  {
    id: 'ipsi_facial_hearing',
    label: 'İpsilateral Periferik Yüz Felci + Ani İşitme Kaybı',
    shortLabel: '7. & 8. KS Tutulumu',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Alın dahil tüm yüz yarısında paralizi ve aynı kulakta ani sensörinöral işitme kaybı/tinnitus.',
    regionIds: ['pons_lat_l'],
    arteryIds: ['aica_l'],
    localizingWeight: 5,
    lateralizationNote: 'Lateral inferior pons ve labirintin arter (AICA) tıkanıklığına özgüdür.',
  },
  {
    id: 'ipsi_ataxia_vertigo',
    label: 'İpsilateral Ekstremite Ataksisi, Dismetri ve Vertigo',
    shortLabel: 'Ataksi / Vertigo',
    category: 'Serebellar / Kognitif',
    description: 'Parmak-burun testinde bozulma, lezyon tarafına düşme eğilimi, şiddetli baş dönmesi ve nistagmus.',
    regionIds: ['cerebellum_l', 'medulla_lat_l', 'pons_lat_l'],
    arteryIds: ['sca_l', 'pica_l', 'aica_l'],
    localizingWeight: 3,
    lateralizationNote: 'Serebellum veya serebellar pedinküller (arka dolaşım) tutulumunu gösterir.',
  },
  {
    id: 'hemineglect_l',
    label: 'Sol Hemineglekt (Yarı Uzay İhmali) ve Anozognozi',
    shortLabel: 'Sol Hemineglekt',
    category: 'Serebellar / Kognitif',
    description: 'Hasta sol görsel/bedensel yarı alanı fark etmez, sol tarafı çizmez ve felcini inkar eder.',
    regionIds: ['parietal_neglect_r'],
    arteryIds: ['mca_m1_r', 'mca_inf_r'],
    localizingWeight: 5,
    lateralizationNote: 'Nondominant (sağ) parietal lob — Sağ MCA alanını kesinleştirir.',
  },
  {
    id: 'abulia_personality',
    label: 'Abuli, Apati ve Yakalama Refleksi',
    shortLabel: 'Abuli / Kişilik Değiş.',
    category: 'Serebellar / Kognitif',
    description: 'Konuşma ve hareket başlatmada belirgin yavaşlama, inisiyatif kaybı ve frontal serbestleşme bulguları.',
    regionIds: ['prefrontal_l'],
    arteryIds: ['aca_l'],
    localizingWeight: 4,
    lateralizationNote: 'Medial prefrontal korteks ve anterior singulat (ACA) tutulumunu gösterir.',
  },
  {
    id: 'urinary_incontinence',
    label: 'Üriner İnkontinans (Kortikal Miksiyon Kaybı)',
    shortLabel: 'Üriner İnkontinans',
    category: 'Serebellar / Kognitif',
    description: 'Mesane doluluğunun istemli kortikal inhibisyonunun bozulması.',
    regionIds: ['motor_leg_l', 'prefrontal_l'],
    arteryIds: ['aca_l'],
    localizingWeight: 3,
    lateralizationNote: 'Medial frontal lob ve parasantral lobül (ACA) lezyonlarında görülür.',
  },
  {
    id: 'gerstmann_syndrome',
    label: 'Gerstmann Sendromu (Agrafi, Akalkuli, Sağ-Sol Karışıklığı)',
    shortLabel: 'Gerstmann Sendromu',
    category: 'Serebellar / Kognitif',
    description: 'Yazma ve hesaplama bozukluğu, parmak agnozisi ve sağ-sol ayrımında güçlük.',
    regionIds: ['angular_l'],
    arteryIds: ['mca_inf_l'],
    localizingWeight: 5,
    lateralizationNote: 'Dominant (sol) angular girus (BA 39) — Sol MCA İnferior Divizyon tutulumu.',
  },
];

export const VASCULAR_SYNDROMES: VascularSyndrome[] = [
  {
    id: 'mca_m1_syndrome',
    name: 'Dominant MCA Ana Gövde (M1) Sendromu',
    arteryId: 'mca_m1_l',
    arteryName: 'Sol Orta Serebral Arter (M1)',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    affectedStructures: [
      'Sol lateral frontal, parietal ve temporal korteks',
      'Broca ve Wernicke alanları',
      'Sol internal kapsül ve bazal gangliyonlar',
    ],
    cardinalFindings: [
      'Global afazi (hem ifade hem anlama bozuk)',
      'Kontralateral yüz, kol ve bacakta ağır hemipleji (yüz-kol baskın)',
      'Kontralateral hemianestezi ve homonim hemianopsi',
      'Gözlerin sol (lezyon) tarafa deviye olması',
    ],
    findingIds: ['broca_aphasia', 'wernicke_aphasia', 'contra_face_arm_weakness', 'gaze_deviation'],
    regionIds: ['broca_l', 'wernicke_l', 'motor_face_arm_l', 'internal_capsule_l'],
    pathophysiology:
      'M1 proksimal tıkanıklığı hem kortikal süperior/inferior divizyonları hem de derin lentikülostriat uç arterleri besinsiz bırakarak geniş malign hemisferik infarkta yol açar.',
    clinicalPearl:
      'İlk 24-48 saatte gelişebilecek malign serebral ödem ve herniasyon riski nedeniyle acil mekanik trombektomi adayıdır.',
    severity: 'Kritik',
  },
  {
    id: 'mca_sup_syndrome',
    name: 'Sol MCA Süperior Divizyon Sendromu',
    arteryId: 'mca_sup_l',
    arteryName: 'Sol MCA Süperior Divizyon',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    affectedStructures: [
      'İnferior frontal girus (Broca alanı)',
      'Presentral ve postsentral girus lateral yüz-kol bölgesi',
      'Frontal göz alanı (BA 8)',
    ],
    cardinalFindings: [
      'Broca (motor/akıcı olmayan) afazisi',
      'Kontralateral yüz alt yarısı ve üst ekstremite hemiparezisi',
      'Kontralateral yüz-kol kortikal duyu kaybı',
      'Lezyon tarafına geçici bakış deviasyonu',
    ],
    findingIds: ['broca_aphasia', 'contra_face_arm_weakness', 'contra_face_arm_sensory', 'gaze_deviation'],
    regionIds: ['broca_l', 'motor_face_arm_l', 'somatosensory_l', 'fef_l'],
    pathophysiology:
      'Süperior divizyon embolileri genellikle kardiyoembolik kaynaklıdır; derin yapılar ve temporal dil anlama merkezi korunur.',
    clinicalPearl: 'Görme alanı defekti genellikle görülmez; anlama sağlam olduğu için hasta konuşma güçlüğünün farkındadır.',
    severity: 'Yüksek',
  },
  {
    id: 'mca_inf_syndrome',
    name: 'Sol MCA İnferior Divizyon Sendromu',
    arteryId: 'mca_inf_l',
    arteryName: 'Sol MCA İnferior Divizyon',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    affectedStructures: [
      'Süperior temporal girus (Wernicke alanı)',
      'Angular ve supramarjinal giruslar',
      'Temporal optik radyasyon (Meyer halkası)',
    ],
    cardinalFindings: [
      'Wernicke (akıcı, duyusal) afazisi',
      'Kontralateral üst kuadrantanopsi veya homonim hemianopsi',
      'Gerstmann sendromu bulguları (agrafi, akalkuli)',
      'Belirgin motor güçsüzlük olmaması',
    ],
    findingIds: ['wernicke_aphasia', 'quadrantanopia_sup', 'gerstmann_syndrome'],
    regionIds: ['wernicke_l', 'angular_l'],
    pathophysiology:
      'Presentral motor korteks etkilenmediği için hastada kol-bacak felci görülmeden yalnızca akıcı afazi ve ajitasyon ortaya çıkabilir.',
    clinicalPearl: 'Acil serviste akut konfüzyon veya psikiyatrik bozuklukla karıştırılmamalıdır.',
    severity: 'Yüksek',
  },
  {
    id: 'mca_r_syndrome',
    name: 'Nondominant (Sağ) MCA Sendromu',
    arteryId: 'mca_m1_r',
    arteryName: 'Sağ Orta Serebral Arter',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    affectedStructures: [
      'Sağ posterior parietal ve frontal lateral korteks',
      'Sağ primer motor korteks (sol yüz/kol)',
      'Sağ optik radyasyon',
    ],
    cardinalFindings: [
      'Sol hemineglekt (sol yarı uzay ihmali)',
      'Anozognozi (felcin farkında olmama)',
      'Sol yüz ve kol ağırlıklı hemiparezi',
      'Sağa doğru konjuge göz deviasyonu ve sol homonim hemianopsi',
    ],
    findingIds: ['hemineglect_l', 'contra_face_arm_weakness'],
    regionIds: ['parietal_neglect_r'],
    pathophysiology:
      'Sağ hemisfer uzaysal dikkatin her iki yarısını yönetirken sol hemisfer yalnızca sağ yarıyı yönetir; sağ parietal hasarda belirgin sol ihmal doğar.',
    clinicalPearl: 'Dil genellikle korunduğu için hastalar akut dönemde felçlerini reddedebilir ve muayenede saat çizme testi tanı koydurucudur.',
    severity: 'Yüksek',
  },
  {
    id: 'aca_syndrome',
    name: 'Anterior Serebral Arter (ACA) Sendromu',
    arteryId: 'aca_l',
    arteryName: 'Sol Anterior Serebral Arter (A2)',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    affectedStructures: [
      'Parasantral lobül (medial motor ve duyu korteksi)',
      'Medial prefrontal ve anterior singulat korteks',
      'Korpus kallozum ön bölümü',
    ],
    cardinalFindings: [
      'Kontralateral bacak ve ayak ağırlıklı hemiparezi/duyu kaybı',
      'Abuli, apati ve davranışsal inhibisyon kaybı',
      'Üriner inkontinans',
      'Yakalama (grasp) refleksi ve transkortikal motor afazi',
    ],
    findingIds: ['contra_leg_weakness', 'abulia_personality', 'urinary_incontinence'],
    regionIds: ['motor_leg_l', 'prefrontal_l'],
    pathophysiology:
      'Homunkulusta bacak temsili interhemisferik yarıkta (medial yüzde) yerleştiği için ACA infarktı izole/baskın bacak kuvvetsizliği yapar.',
    clinicalPearl: 'A1 proksimal tıkanıklıkları ACom açık ise asemptomatik kalabilir; sendrom genellikle post-komünikan A2 tıkanıklığında belirgindir.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'ica_syndrome',
    name: 'İnternal Karotid Arter (İKA) Tıkanıklık Sendromu',
    arteryId: 'ica_l',
    arteryName: 'Sol İnternal Karotid Arter',
    circulation: 'anterior',
    circulationLabel: 'Ön Dolaşım',
    affectedStructures: [
      'Aynı taraf MCA + ACA kortikal ve derin alanları',
      'Oftalmik arter aracılığıyla ipsilateral retina',
    ],
    cardinalFindings: [
      'İpsilateral geçici monoküler körlük (Amaurosis fugax)',
      'Ağır kontralateral hemipleji (yüz, kol ve bacak)',
      'Dominant hemisferde global afazi',
      'Sınır zonu (watershed) hemodinamik infarkt riski',
    ],
    findingIds: ['contra_face_arm_weakness', 'contra_leg_weakness', 'broca_aphasia', 'gaze_deviation'],
    regionIds: ['broca_l', 'motor_face_arm_l', 'motor_leg_l', 'wernicke_l'],
    pathophysiology:
      'Karotid bifurkasyon aterosklerozu veya diseksiyonu sonucu oluşan tıkanıklık, Willis poligonu kollateralleri zayıfsa tüm ön dolaşımı etkiler.',
    clinicalPearl: 'Amaurosis fugax ("göz önüne perde inmesi") + kontralateral hemiparezi kombinasyonu karotid hastalığı için klasik uyarıdır.',
    severity: 'Kritik',
  },
  {
    id: 'lacunar_syndrome',
    name: 'Lentikülostriat Laküner İnme (Saf Motor Hemiparezi)',
    arteryId: 'lsa_l',
    arteryName: 'Sol Lentikülostriat Arterler',
    circulation: 'perforating',
    circulationLabel: 'Derin Perforan',
    affectedStructures: ['İnternal kapsül arka bacağı', 'Putamen ve korona radiata'],
    cardinalFindings: [
      'Kontralateral yüz, kol ve bacakta eşit derecede saf motor hemiparezi',
      'Afazi, ihmal ve görme alanı kaybı YOKTUR',
      'Kortikal duyu bozukluğu ve bilinç değişikliği YOKTUR',
    ],
    findingIds: ['pure_motor_hemiparesis'],
    regionIds: ['internal_capsule_l'],
    pathophysiology:
      'Kronik hipertansiyon ve diyabete bağlı küçük penetran arterlerin lipohiyalinoz/mikroaterom ile tıkanması sonucu <15 mm derin infarkt oluşur.',
    clinicalPearl: 'Kortikal bulguların yokluğu + yüz-kol-bacak eşit tutulumu derin internal kapsül yerleşimini doğrular.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'pca_syndrome',
    name: 'Posterior Serebral Arter (PCA) Sendromu',
    arteryId: 'pca_l',
    arteryName: 'Sol Posterior Serebral Arter',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    affectedStructures: [
      'Primer görsel korteks (kalkarin sulkus)',
      'Talamus (VPL/VPM) ve medial temporal lob',
      'Korpus kallozum spleniumu',
    ],
    cardinalFindings: [
      'Kontralateral makula korunmuş homonim hemianopsi',
      'Sol PCA + splenium tutulumunda agrafisiz aleksi',
      'Talamik perforan tutulumunda kontralateral saf hemianestezi ve talamik ağrı',
      'Hafıza bozukluğu (hipokampus) ve görsel agnozi',
    ],
    findingIds: ['homonymous_hemianopia', 'alexia_without_agraphia', 'pure_sensory_thalamic'],
    regionIds: ['visual_cortex_l', 'thalamus_l'],
    pathophysiology:
      'Oksipital kutbun maküler bölgesi MCA distal dallarından ikili kanlanma alabildiği için merkezi görme sıklıkla sağlam kalır.',
    clinicalPearl: 'Bilateral PCA tıkanıklığında kortikal körlük ve hastanın körlüğünü inkar etmesi (Anton sendromu) gelişebilir.',
    severity: 'Yüksek',
  },
  {
    id: 'weber_syndrome',
    name: 'Weber Sendromu (Ventral Mezensefalon)',
    eponym: 'Medial Mezensefalik Sendrom',
    arteryId: 'pca_l',
    arteryName: 'PCA P1 Paramadyan Perforan Dalları',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    affectedStructures: ['Serebral pedinkül (kortikospinal yol)', 'İpsilateral okülomotor sinir (3. KS) fasikülleri'],
    cardinalFindings: [
      'İpsilateral 3. KS felci (pitoz, midriyazis, göz dışa-aşağı deviye)',
      'Kontralateral yüz alt yarısı, kol ve bacakta hemiparezi',
      'Klasik "çapraz" beyin sapı sendromu paterni',
    ],
    findingIds: ['cn3_palsy_diplopia', 'contra_face_arm_weakness'],
    regionIds: ['midbrain_l'],
    pathophysiology:
      'Baziler tepe veya proksimal P1 segmentinden çıkan paramadyan mezensefalik perforanların tıkanıklığı sonucu oluşur.',
    clinicalPearl: 'Kraniyal sinir bulgusu (3. KS) lezyon tarafını, uzun yol motor bulgusu (hemiparezi) karşı tarafı gösterir.',
    severity: 'Yüksek',
  },
  {
    id: 'basilar_syndrome',
    name: 'Baziler Arter Tıkanıklığı / Locked-in Sendromu',
    eponym: 'Ventral Pontin Sendrom',
    arteryId: 'basilar',
    arteryName: 'Baziler Arter',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    affectedStructures: [
      'Bilateral ventral pons (kortikospinal ve kortikobulber yollar)',
      'Yatay bakış merkezleri (PPRF)',
      'Baziler tepe tutulumunda talamus ve mezensefalon',
    ],
    cardinalFindings: [
      'Kuadripleji (tüm ekstremitelerde felç) ve anartri',
      'Bilinç tamamen açık, dikey göz hareketleri ve göz kırpma korunmuş',
      'Bilateral yatay bakış felci ve pin-point pupiller',
      'Proksimal/tepe tıkanıklığında koma ve solunum yetmezliği',
    ],
    findingIds: ['quadriplegia_locked_in', 'dysarthria_dysphagia'],
    regionIds: ['pons_ventral'],
    pathophysiology:
      'Retiküler aktive edici sistem (dorsal tegmentum) ve mezensefalik dikey bakış merkezi korunduğu için hasta uyanıktır ancak tüm istemli motor çıkışı kesilmiştir.',
    clinicalPearl: 'Mortalitesi çok yüksektir; prodromal vertigo, diplopi ve dizartri atakları yakalanıp acil revaskülarizasyon planlanmalıdır.',
    severity: 'Kritik',
  },
  {
    id: 'wallenberg_syndrome',
    name: 'Wallenberg (Lateral Medüller) Sendromu',
    eponym: 'PICA Sendromu',
    arteryId: 'pica_l',
    arteryName: 'Sol PICA / Vertebral Arter',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    affectedStructures: [
      'Lateral medulla (nukleus ambiguus, vestibüler çekirdekler)',
      'İnen sempatik lifler ve spinal trigeminal çekirdek',
      'Spinotalamik traktus ve inferior serebellar pedinkül',
    ],
    cardinalFindings: [
      'Disfaji, ses kısıklığı ve öğürme refleksi kaybı (nukleus ambiguus)',
      'İpsilateral Horner sendromu (pitoz, miyozis, anhidroz)',
      'Çapraz ağrı-ısı kaybı (ipsilateral yüz, kontralateral gövde-ekstremite)',
      'Vertigo, nistagmus, hıçkırık ve ipsilateral ataksi (hemiparezi YOKTUR)',
    ],
    findingIds: ['dysarthria_dysphagia', 'ipsi_horner', 'crossed_pain_temp', 'ipsi_ataxia_vertigo'],
    regionIds: ['medulla_lat_l'],
    pathophysiology:
      'Medial medulladaki piramidal (kortikospinal) yol anterior spinal arterden beslendiği için korunur; bu nedenle ekstremite felci olmadan belirgin yutma ve duyu bozukluğu görülür.',
    clinicalPearl: 'Genç hastalarda boyun travması veya ani baş hareketi sonrası vertebral arter diseksiyonu mutlaka dışlanmalıdır.',
    severity: 'Yüksek',
  },
  {
    id: 'aica_syndrome',
    name: 'Lateral Pontin (AICA) Sendromu',
    eponym: 'Marie-Foix / AICA Sendromu',
    arteryId: 'aica_l',
    arteryName: 'Sol Anterior İnferior Serebellar Arter',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    affectedStructures: [
      'Lateral inferior pons (7. ve 8. KS çekirdekleri)',
      'Labirintin arter (iç kulak)',
      'Orta serebellar pedinkül ve spinotalamik yol',
    ],
    cardinalFindings: [
      'İpsilateral periferik tip fasiyal paralizi (7. KS — alın dahil)',
      'İpsilateral ani sensörinöral işitme kaybı ve tinnitus (8. KS)',
      'Vertigo, kusma ve ipsilateral ekstremite ataksisi',
      'Çapraz ağrı-ısı kaybı ve ipsilateral Horner sendromu',
    ],
    findingIds: ['ipsi_facial_hearing', 'ipsi_ataxia_vertigo', 'crossed_pain_temp'],
    regionIds: ['pons_lat_l'],
    pathophysiology:
      'İç kulağı besleyen labirintin arterin çoğu insanda AICA’dan çıkması nedeniyle santral inme tablosuna periferik işitme kaybı eşlik eder.',
    clinicalPearl: 'Wallenberg sendromuna çok benzer; ayırt edici anahtar bulgu 7. KS (yüz felci) ve 8. KS (işitme kaybı) tutulumudur; disfaji belirgin değildir.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'sca_syndrome',
    name: 'Süperior Serebellar Arter (SCA) Sendromu',
    arteryId: 'sca_l',
    arteryName: 'Sol Süperior Serebellar Arter',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    affectedStructures: [
      'Süperior serebellar korteks ve dentat nukleus',
      'Süperior serebellar pedinkül',
      'Dorsolateral üst pons',
    ],
    cardinalFindings: [
      'Şiddetli ipsilateral ekstremite ataksisi, dismetri ve intansiyonel tremor',
      'Serebellar dizartri ve yürüyüş dengesizliği',
      'Kontralateral ağrı-ısı duyu kaybı',
      'İpsilateral Horner sendromu',
    ],
    findingIds: ['ipsi_ataxia_vertigo'],
    regionIds: ['cerebellum_l'],
    pathophysiology:
      'Serebellumun ana çıkış yolu olan süperior serebellar pedinkül ve dentat çekirdek etkilendiğinden belirgin uzuv koordinasyon kaybı gelişir.',
    clinicalPearl: 'Geniş serebellar infarktlarda 4. ventrikül basısı ve akut hidrosefali açısından yakın nörolojik takip gerekir.',
    severity: 'Orta-Yüksek',
  },
];

export interface LocalizationMatch {
  region: BrainRegion;
  artery: ArteryDefinition;
  syndrome: VascularSyndrome | undefined;
  matchedFindingIds: string[];
  score: number;
  confidencePercent: number;
}

/**
 * Given a list of clicked/collected neurological finding IDs, ranks the most
 * probable affected brain regions and responsible arteries.
 */
export function localizeFindings(selectedFindingIds: string[]): LocalizationMatch[] {
  if (selectedFindingIds.length === 0) return [];

  const selectedFindings = NEUROLOGICAL_FINDINGS.filter((f) =>
    selectedFindingIds.includes(f.id),
  );

  const arteryById = new Map(ARTERIES.map((a) => [a.id, a]));
  const syndromeById = new Map(VASCULAR_SYNDROMES.map((s) => [s.id, s]));

  const scored: LocalizationMatch[] = [];

  for (const region of BRAIN_REGIONS) {
    const artery = arteryById.get(region.primaryArteryId);
    if (!artery) continue;

    let score = 0;
    const matchedFindingIds: string[] = [];

    for (const finding of selectedFindings) {
      const directRegionHit = finding.regionIds.includes(region.id);
      const arteryHit = finding.arteryIds.includes(region.primaryArteryId);
      const regionReverseHit = region.findingIds.includes(finding.id);

      if (directRegionHit || regionReverseHit) {
        score += finding.localizingWeight * 2.2;
        matchedFindingIds.push(finding.id);
      } else if (arteryHit) {
        score += finding.localizingWeight * 0.9;
        matchedFindingIds.push(finding.id);
      }
    }

    if (matchedFindingIds.length > 0) {
      // Bonus when a single region explains multiple collected findings simultaneously
      const coverageRatio = matchedFindingIds.length / selectedFindings.length;
      const synergyBonus = matchedFindingIds.length > 1 ? matchedFindingIds.length * 2.5 : 0;
      const finalScore = score + synergyBonus;

      scored.push({
        region,
        artery,
        syndrome: syndromeById.get(artery.syndromeId),
        matchedFindingIds,
        score: finalScore,
        confidencePercent: Math.min(98, Math.round(42 + coverageRatio * 48 + Math.min(8, matchedFindingIds.length * 2))),
      });
    }
  }

  scored.sort((a, b) => {
    if (b.matchedFindingIds.length !== a.matchedFindingIds.length) {
      return b.matchedFindingIds.length - a.matchedFindingIds.length;
    }
    return b.score - a.score;
  });

  // Normalize relative confidence so top match stands out clearly
  if (scored.length > 0) {
    const topScore = scored[0].score;
    for (let i = 0; i < scored.length; i++) {
      const matchRatio = scored[i].matchedFindingIds.length / selectedFindings.length;
      const rel = scored[i].score / Math.max(topScore, 1);
      scored[i].confidencePercent = Math.min(
        98,
        Math.max(18, Math.round(rel * 55 + matchRatio * 43)),
      );
    }
  }

  return scored.slice(0, 5);
}

/**
 * Computes which arteries lose blood flow (full or severely reduced) given currently occluded arteries.
 */
export function computeOccludedCascade(occludedIds: Set<ArteryId>): {
  directOccluded: Set<ArteryId>;
  downstreamAffected: Set<ArteryId>;
  affectedTerritories: Set<TerritoryId>;
  totalNormalFlow: number;
  totalCurrentFlow: number;
} {
  const arteryById = new Map(ARTERIES.map((a) => [a.id, a]));
  const directOccluded = new Set<ArteryId>(occludedIds);
  const downstreamAffected = new Set<ArteryId>();
  const affectedTerritories = new Set<TerritoryId>();

  const queue: ArteryId[] = Array.from(occludedIds);
  const visited = new Set<ArteryId>(occludedIds);

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const art = arteryById.get(currentId);
    if (!art) continue;

    for (const tid of art.territoryIds) {
      affectedTerritories.add(tid);
    }

    for (const childId of art.downstreamIds) {
      downstreamAffected.add(childId);
      if (!visited.has(childId)) {
        visited.add(childId);
        queue.push(childId);
      }
    }
  }

  // Baseline total cerebral blood flow ~750 mL/min (sum of primary inflow trunks: 2x ICA + 2x VA)
  const inflowTrunks: ArteryId[] = ['ica_l', 'ica_r', 'va_l', 'va_r'];
  const totalNormalFlow = inflowTrunks.reduce(
    (sum, id) => sum + (arteryById.get(id)?.normalFlowMlMin ?? 0),
    0,
  );

  // Estimate flow drop based on occluded arteries without double counting
  let lostFlow = 0;
  for (const id of directOccluded) {
    const art = arteryById.get(id);
    if (!art) continue;
    // If parent is also occluded, don't double-subtract
    const hasOccludedParent = ARTERIES.some(
      (other) => directOccluded.has(other.id) && other.downstreamIds.includes(id),
    );
    if (!hasOccludedParent) {
      // Willis collateral provides ~20% compensation for proximal ICA or VA
      const collateralFactor = id === 'ica_l' || id === 'ica_r' || id === 'va_l' || id === 'va_r' ? 0.78 : 0.92;
      lostFlow += art.normalFlowMlMin * collateralFactor;
    }
  }

  const totalCurrentFlow = Math.max(40, Math.round(totalNormalFlow - lostFlow));

  return {
    directOccluded,
    downstreamAffected,
    affectedTerritories,
    totalNormalFlow,
    totalCurrentFlow,
  };
}
