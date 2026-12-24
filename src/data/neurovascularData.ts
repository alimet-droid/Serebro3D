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
  | 'mca_sup_r'
  | 'mca_inf_l'
  | 'mca_inf_r'
  | 'mca_full_l'
  | 'mca_full_r'
  | 'aca_l'
  | 'aca_r'
  | 'pca_l'
  | 'pca_r'
  | 'lsa_l'
  | 'lsa_r'
  | 'thalamus_l'
  | 'thalamus_r'
  | 'centrum_wm_l'
  | 'centrum_wm_r'
  | 'hippocampus_l'
  | 'hippocampus_r'
  | 'pons_basilar'
  | 'medulla_lat_l'
  | 'medulla_lat_r'
  | 'pons_lat_l'
  | 'pons_lat_r'
  | 'cerebellum_sup_l'
  | 'cerebellum_sup_r'
  | 'midbrain_l'
  | 'midbrain_r'
  | 'midbrain_tegmentum_l'
  | 'midbrain_tegmentum_r'
  | 'midbrain_dorsal'
  | 'pons_paramedian_l'
  | 'pons_paramedian_r'
  | 'pons_tegmentum_l'
  | 'pons_tegmentum_r'
  | 'medulla_medial_l'
  | 'medulla_medial_r'
  | 'medulla_hemi_l'
  | 'medulla_hemi_r';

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
  /** Optional primary syndrome linked directly to this region */
  syndromeId?: string;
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
  /** Brainstem anatomical level for dedicated brainstem syndrome filtering */
  brainstemLevel?: 'Mezensefalon' | 'Pons' | 'Medulla' | 'Serebellum';
  /** Marks the 5 classic Fisher lacunar small-vessel syndromes */
  isLacunar?: boolean;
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
  mca_sup_r: {
    id: 'mca_sup_r',
    name: 'Sağ MCA Süperior Divizyon Alanı',
    lobes: [
      { center: [-1.08, 0.62, 0.62], scale: [0.46, 0.66, 0.72], rotation: [0, 0, 0.25] },
      { center: [-1.14, 0.92, 0.05], scale: [0.42, 0.56, 0.58], rotation: [0, 0, 0.35] },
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
  mca_inf_r: {
    id: 'mca_inf_r',
    name: 'Sağ MCA İnferior Divizyon Alanı',
    lobes: [
      { center: [-1.18, 0.08, -0.42], scale: [0.44, 0.52, 0.78], rotation: [0.15, 0, 0] },
      { center: [-1.02, 0.52, -0.82], scale: [0.42, 0.52, 0.56], rotation: [0, -0.2, 0.2] },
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
  thalamus_l: {
    id: 'thalamus_l',
    name: 'Sol Talamus (VPL / VPM & Pulvinar)',
    lobes: [{ center: [0.34, 0.16, -0.34], scale: [0.24, 0.24, 0.32] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  thalamus_r: {
    id: 'thalamus_r',
    name: 'Sağ Talamus (VPL / VPM & Pulvinar)',
    lobes: [{ center: [-0.34, 0.16, -0.34], scale: [0.24, 0.24, 0.32] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  centrum_wm_l: {
    id: 'centrum_wm_l',
    name: 'Sol Sentrum Semiovale & Derin Sınır Zonu Ak Maddesi',
    lobes: [{ center: [0.68, 0.96, 0.12], scale: [0.34, 0.32, 0.62] }],
    coreColor: '#ef4444',
    penumbraColor: '#fb923c',
  },
  centrum_wm_r: {
    id: 'centrum_wm_r',
    name: 'Sağ Sentrum Semiovale & Derin Sınır Zonu Ak Maddesi',
    lobes: [{ center: [-0.68, 0.96, 0.12], scale: [0.34, 0.32, 0.62] }],
    coreColor: '#ef4444',
    penumbraColor: '#fb923c',
  },
  hippocampus_l: {
    id: 'hippocampus_l',
    name: 'Sol Hipokampus & Medial Temporal Lob',
    lobes: [{ center: [0.54, -0.18, -0.58], scale: [0.26, 0.24, 0.46] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  hippocampus_r: {
    id: 'hippocampus_r',
    name: 'Sağ Hipokampus & Medial Temporal Lob',
    lobes: [{ center: [-0.54, -0.18, -0.58], scale: [0.26, 0.24, 0.46] }],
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
  pons_lat_r: {
    id: 'pons_lat_r',
    name: 'Sağ Lateral Pons & Ön-Alt Serebellum (AICA)',
    lobes: [
      { center: [-0.32, -0.82, -0.46], scale: [0.24, 0.24, 0.24] },
      { center: [-0.76, -0.82, -0.92], scale: [0.34, 0.28, 0.34] },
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
  cerebellum_sup_r: {
    id: 'cerebellum_sup_r',
    name: 'Sağ Süperior Serebellum (SCA)',
    lobes: [{ center: [-0.64, -0.52, -1.22], scale: [0.46, 0.28, 0.44] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  midbrain_l: {
    id: 'midbrain_l',
    name: 'Sol Ventral Mezensefalon / Serebral Pedinkül (Weber)',
    lobes: [{ center: [0.2, -0.32, -0.28], scale: [0.24, 0.22, 0.24] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  midbrain_r: {
    id: 'midbrain_r',
    name: 'Sağ Ventral Mezensefalon / Serebral Pedinkül (Weber)',
    lobes: [{ center: [-0.2, -0.32, -0.28], scale: [0.24, 0.22, 0.24] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  midbrain_tegmentum_l: {
    id: 'midbrain_tegmentum_l',
    name: 'Sol Mezensefalon Tegmentumu & Nukleus Ruber (Benedikt / Claude)',
    lobes: [{ center: [0.16, -0.34, -0.44], scale: [0.22, 0.22, 0.22] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  midbrain_tegmentum_r: {
    id: 'midbrain_tegmentum_r',
    name: 'Sağ Mezensefalon Tegmentumu & Nukleus Ruber (Benedikt / Claude)',
    lobes: [{ center: [-0.16, -0.34, -0.44], scale: [0.22, 0.22, 0.22] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  midbrain_dorsal: {
    id: 'midbrain_dorsal',
    name: 'Dorsal Mezensefalon / Tektum (Parinaud)',
    lobes: [{ center: [0.0, -0.28, -0.58], scale: [0.26, 0.2, 0.22] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  pons_paramedian_l: {
    id: 'pons_paramedian_l',
    name: 'Sol Ventral Kaudal Pons (Millard-Gubler / Raymond)',
    lobes: [{ center: [0.18, -0.88, -0.34], scale: [0.24, 0.22, 0.24] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  pons_paramedian_r: {
    id: 'pons_paramedian_r',
    name: 'Sağ Ventral Kaudal Pons (Millard-Gubler / Raymond)',
    lobes: [{ center: [-0.18, -0.88, -0.34], scale: [0.24, 0.22, 0.24] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  pons_tegmentum_l: {
    id: 'pons_tegmentum_l',
    name: 'Sol Dorsal Pontin Tegmentum — PPRF & MLF (Foville / Bir Buçuk)',
    lobes: [{ center: [0.16, -0.76, -0.54], scale: [0.24, 0.24, 0.24] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  pons_tegmentum_r: {
    id: 'pons_tegmentum_r',
    name: 'Sağ Dorsal Pontin Tegmentum — PPRF & MLF (Foville / Bir Buçuk)',
    lobes: [{ center: [-0.16, -0.76, -0.54], scale: [0.24, 0.24, 0.24] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  medulla_medial_l: {
    id: 'medulla_medial_l',
    name: 'Sol Medial Medulla — 12. KS & Piramidal Yol (Dejerine)',
    lobes: [{ center: [0.1, -1.36, -0.42], scale: [0.2, 0.26, 0.2] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  medulla_medial_r: {
    id: 'medulla_medial_r',
    name: 'Sağ Medial Medulla — 12. KS & Piramidal Yol (Dejerine)',
    lobes: [{ center: [-0.1, -1.36, -0.42], scale: [0.2, 0.26, 0.2] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  medulla_hemi_l: {
    id: 'medulla_hemi_l',
    name: 'Sol Hemimedüller Alan (Babinski-Nageotte)',
    lobes: [{ center: [0.16, -1.36, -0.48], scale: [0.26, 0.28, 0.26] }],
    coreColor: '#ef4444',
    penumbraColor: '#f59e0b',
  },
  medulla_hemi_r: {
    id: 'medulla_hemi_r',
    name: 'Sağ Hemimedüller Alan (Babinski-Nageotte)',
    lobes: [{ center: [-0.16, -1.36, -0.48], scale: [0.26, 0.28, 0.26] }],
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
    branches: [
      {
        // Sol Oftalmik Arter
        points: [
          [0.37, -0.44, 0.36],
          [0.36, -0.4, 0.72],
          [0.34, -0.37, 1.06],
        ],
        radiusScale: 0.38,
      },
      {
        // Sol Anterior Koroidal Arter
        points: [
          [0.39, -0.32, 0.29],
          [0.43, -0.18, -0.02],
          [0.46, 0.04, -0.32],
          [0.42, 0.2, -0.52],
        ],
        radiusScale: 0.34,
      },
      {
        // Süperior Hipofizyal / Kavernöz Dal
        points: [
          [0.4, -0.52, 0.3],
          [0.22, -0.48, 0.32],
          [0.08, -0.46, 0.26],
        ],
        radiusScale: 0.26,
      },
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
    branches: [
      {
        // Sağ Oftalmik Arter
        points: [
          [-0.37, -0.44, 0.36],
          [-0.36, -0.4, 0.72],
          [-0.34, -0.37, 1.06],
        ],
        radiusScale: 0.38,
      },
      {
        // Sağ Anterior Koroidal Arter
        points: [
          [-0.39, -0.32, 0.29],
          [-0.43, -0.18, -0.02],
          [-0.46, 0.04, -0.32],
          [-0.42, 0.2, -0.52],
        ],
        radiusScale: 0.34,
      },
      {
        // Süperior Hipofizyal / Kavernöz Dal
        points: [
          [-0.4, -0.52, 0.3],
          [-0.22, -0.48, 0.32],
          [-0.08, -0.46, 0.26],
        ],
        radiusScale: 0.26,
      },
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
    featured: true,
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
    branches: [
      {
        // Anterior Temporal Arter
        points: [
          [0.94, -0.16, 0.31],
          [1.22, -0.34, 0.42],
          [1.26, -0.48, 0.06],
          [1.12, -0.5, -0.36],
        ],
        radiusScale: 0.56,
      },
      {
        // Erken Lateral Orbitofrontal Dal
        points: [
          [1.1, -0.12, 0.32],
          [1.14, 0.04, 0.74],
          [0.86, 0.14, 1.18],
        ],
        radiusScale: 0.48,
      },
      {
        // Polar Temporal / Unkal Dal
        points: [
          [0.78, -0.19, 0.3],
          [0.94, -0.34, 0.56],
          [0.88, -0.42, 0.86],
        ],
        radiusScale: 0.38,
      },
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
    branches: [
      {
        // Anterior Temporal Arter
        points: [
          [-0.94, -0.16, 0.31],
          [-1.22, -0.34, 0.42],
          [-1.26, -0.48, 0.06],
          [-1.12, -0.5, -0.36],
        ],
        radiusScale: 0.56,
      },
      {
        // Erken Lateral Orbitofrontal Dal
        points: [
          [-1.1, -0.12, 0.32],
          [-1.14, 0.04, 0.74],
          [-0.86, 0.14, 1.18],
        ],
        radiusScale: 0.48,
      },
      {
        // Polar Temporal / Unkal Dal
        points: [
          [-0.78, -0.19, 0.3],
          [-0.94, -0.34, 0.56],
          [-0.88, -0.42, 0.86],
        ],
        radiusScale: 0.38,
      },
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
        // Prefrontal / Broca Kandelabra Dalı
        points: [
          [1.34, 0.26, 0.56],
          [1.24, 0.44, 1.05],
          [0.98, 0.66, 1.38],
          [0.68, 0.84, 1.54],
        ],
        radiusScale: 0.72,
      },
      {
        // Süperior Frontal Polar Dal
        points: [
          [1.28, 0.48, 0.74],
          [1.06, 0.92, 1.16],
          [0.72, 1.24, 1.24],
        ],
        radiusScale: 0.56,
      },
      {
        // Presentral (Prerolandik) Sulkus Dalı
        points: [
          [1.3, 0.56, 0.65],
          [1.26, 0.96, 0.66],
          [0.98, 1.34, 0.52],
          [0.64, 1.54, 0.36],
        ],
        radiusScale: 0.7,
      },
      {
        // Santral (Rolandik) Arter
        points: [
          [1.28, 0.68, 0.54],
          [1.34, 0.96, 0.08],
          [1.12, 1.38, -0.18],
          [0.74, 1.62, -0.26],
        ],
        radiusScale: 0.74,
      },
      {
        // Anterior Parietal (Postsentral) Dal
        points: [
          [1.18, 0.96, 0.44],
          [1.18, 1.24, -0.06],
          [0.94, 1.52, -0.46],
        ],
        radiusScale: 0.62,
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
        // Prefrontal Kandelabra Dalı
        points: [
          [-1.34, 0.26, 0.56],
          [-1.24, 0.44, 1.05],
          [-0.98, 0.66, 1.38],
          [-0.68, 0.84, 1.54],
        ],
        radiusScale: 0.72,
      },
      {
        // Süperior Frontal Polar Dal
        points: [
          [-1.28, 0.48, 0.74],
          [-1.06, 0.92, 1.16],
          [-0.72, 1.24, 1.24],
        ],
        radiusScale: 0.56,
      },
      {
        // Presentral (Prerolandik) Sulkus Dalı
        points: [
          [-1.3, 0.56, 0.65],
          [-1.26, 0.96, 0.66],
          [-0.98, 1.34, 0.52],
          [-0.64, 1.54, 0.36],
        ],
        radiusScale: 0.7,
      },
      {
        // Santral (Rolandik) Arter
        points: [
          [-1.28, 0.68, 0.54],
          [-1.34, 0.96, 0.08],
          [-1.12, 1.38, -0.18],
          [-0.74, 1.62, -0.26],
        ],
        radiusScale: 0.74,
      },
      {
        // Anterior Parietal (Postsentral) Dal
        points: [
          [-1.18, 0.96, 0.44],
          [-1.18, 1.24, -0.06],
          [-0.94, 1.52, -0.46],
        ],
        radiusScale: 0.62,
      },
    ],
    downstreamIds: [],
    territoryIds: ['mca_sup_r'],
    affectedRegionIds: ['motor_face_arm_r'],
    syndromeId: 'mca_r_syndrome',
    clotT: 0.28,
    focusCamera: { position: [-5.0, 1.5, 2.8], target: [-1.05, 0.65, 0.5] },
    originAndCourse: 'Sağ lateral frontal ve anterior parietal korteksi besler.',
    suppliedStructures: ['Sağ primer motor korteks (sol yüz/kol)', 'Sağ prefrontal alan'],
    collateralNote: 'Leptomeningeal kollateraller sağ ACA ile bağlantı kurar.',
    featured: true,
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
        // Orta Temporal Arter
        points: [
          [1.38, 0.04, -0.06],
          [1.42, -0.22, -0.24],
          [1.3, -0.38, -0.64],
          [1.06, -0.4, -1.04],
        ],
        radiusScale: 0.64,
      },
      {
        // Posterior Temporal (Wernicke) Dalı
        points: [
          [1.4, 0.08, -0.32],
          [1.36, -0.22, -0.68],
          [1.14, -0.26, -1.16],
          [0.86, -0.16, -1.52],
        ],
        radiusScale: 0.7,
      },
      {
        // Posterior Parietal Dal
        points: [
          [1.38, 0.14, -0.44],
          [1.3, 0.64, -0.52],
          [1.06, 1.14, -0.64],
          [0.74, 1.44, -0.72],
        ],
        radiusScale: 0.66,
      },
      {
        // Angular Girus Arteri
        points: [
          [1.35, 0.22, -0.68],
          [1.16, 0.74, -0.88],
          [0.92, 1.06, -1.04],
          [0.62, 1.26, -1.16],
        ],
        radiusScale: 0.72,
      },
      {
        // Temporo-oksipital Dal
        points: [
          [1.22, 0.34, -0.98],
          [1.04, 0.36, -1.42],
          [0.74, 0.32, -1.72],
        ],
        radiusScale: 0.6,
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
        // Orta Temporal Arter
        points: [
          [-1.38, 0.04, -0.06],
          [-1.42, -0.22, -0.24],
          [-1.3, -0.38, -0.64],
          [-1.06, -0.4, -1.04],
        ],
        radiusScale: 0.64,
      },
      {
        // Posterior Temporal Dal
        points: [
          [-1.4, 0.08, -0.32],
          [-1.36, -0.22, -0.68],
          [-1.14, -0.26, -1.16],
          [-0.86, -0.16, -1.52],
        ],
        radiusScale: 0.7,
      },
      {
        // Posterior Parietal Dal
        points: [
          [-1.38, 0.14, -0.44],
          [-1.3, 0.64, -0.52],
          [-1.06, 1.14, -0.64],
          [-0.74, 1.44, -0.72],
        ],
        radiusScale: 0.66,
      },
      {
        // Angular Girus Arteri
        points: [
          [-1.35, 0.22, -0.68],
          [-1.16, 0.74, -0.88],
          [-0.92, 1.06, -1.04],
          [-0.62, 1.26, -1.16],
        ],
        radiusScale: 0.72,
      },
      {
        // Temporo-oksipital Dal
        points: [
          [-1.22, 0.34, -0.98],
          [-1.04, 0.36, -1.42],
          [-0.74, 0.32, -1.72],
        ],
        radiusScale: 0.6,
      },
    ],
    downstreamIds: [],
    territoryIds: ['mca_inf_r'],
    affectedRegionIds: ['parietal_neglect_r'],
    syndromeId: 'mca_r_syndrome',
    clotT: 0.3,
    focusCamera: { position: [-5.0, 0.9, -1.5], target: [-1.1, 0.2, -0.6] },
    originAndCourse: 'Sağ inferior parietal ve süperior temporal korteksi besler.',
    suppliedStructures: ['Sağ parietal uzaysal dikkat ağı', 'Sağ temporal korteks'],
    collateralNote: 'Sağ inferior divizyon tıkanıklığı şiddetli sol hemineglekt ve konstrüksiyonel apraksi yapar.',
    featured: true,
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
        // Medial Lentikülostriat Perforan 1
        points: [
          [0.58, -0.22, 0.28],
          [0.54, 0.06, 0.24],
          [0.48, 0.34, 0.22],
          [0.42, 0.52, 0.2],
        ],
        radiusScale: 0.82,
      },
      {
        // Lateral Lentikülostriat Perforan 2
        points: [
          [0.86, -0.18, 0.31],
          [0.82, 0.14, 0.26],
          [0.74, 0.46, 0.22],
          [0.66, 0.64, 0.12],
        ],
        radiusScale: 0.86,
      },
      {
        // Lateral Lentikülostriat Perforan 3
        points: [
          [0.96, -0.16, 0.32],
          [0.92, 0.14, 0.24],
          [0.84, 0.44, 0.14],
          [0.74, 0.62, 0.02],
        ],
        radiusScale: 0.78,
      },
      {
        // Posterior Kapsüler Perforan 4
        points: [
          [0.8, -0.19, 0.3],
          [0.76, 0.1, 0.14],
          [0.68, 0.38, 0.02],
          [0.58, 0.54, -0.08],
        ],
        radiusScale: 0.74,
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
    branches: [
      {
        // Medial Lentikülostriat Perforan 1
        points: [
          [-0.58, -0.22, 0.28],
          [-0.54, 0.06, 0.24],
          [-0.48, 0.34, 0.22],
          [-0.42, 0.52, 0.2],
        ],
        radiusScale: 0.82,
      },
      {
        // Lateral Lentikülostriat Perforan 2
        points: [
          [-0.86, -0.18, 0.31],
          [-0.82, 0.14, 0.26],
          [-0.74, 0.46, 0.22],
          [-0.66, 0.64, 0.12],
        ],
        radiusScale: 0.86,
      },
      {
        // Lateral Lentikülostriat Perforan 3
        points: [
          [-0.96, -0.16, 0.32],
          [-0.92, 0.14, 0.24],
          [-0.84, 0.44, 0.14],
          [-0.74, 0.62, 0.02],
        ],
        radiusScale: 0.78,
      },
      {
        // Posterior Kapsüler Perforan 4
        points: [
          [-0.8, -0.19, 0.3],
          [-0.76, 0.1, 0.14],
          [-0.68, 0.38, 0.02],
          [-0.58, 0.54, -0.08],
        ],
        radiusScale: 0.74,
      },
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
    featured: true,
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
        // Rekürren Heubner Arteri
        points: [
          [0.16, -0.18, 0.54],
          [0.34, -0.06, 0.44],
          [0.44, 0.18, 0.34],
        ],
        radiusScale: 0.42,
      },
      {
        // Medial Orbitofrontal Arter
        points: [
          [0.11, 0.08, 0.84],
          [0.22, -0.04, 1.24],
          [0.32, -0.04, 1.56],
        ],
        radiusScale: 0.58,
      },
      {
        // Frontopolar Arter
        points: [
          [0.1, 0.48, 0.96],
          [0.18, 0.58, 1.38],
          [0.26, 0.68, 1.66],
        ],
        radiusScale: 0.62,
      },
      {
        // Kallozomarjinal ve Anterior/Orta İnternal Frontal Dal
        points: [
          [0.1, 0.86, 0.84],
          [0.14, 1.36, 0.92],
          [0.2, 1.62, 0.38],
          [0.26, 1.66, -0.04],
        ],
        radiusScale: 0.72,
      },
      {
        // Posterior İnternal Frontal ve Parasantral Lobül Dalı
        points: [
          [0.1, 1.3, 0.15],
          [0.18, 1.68, -0.12],
          [0.24, 1.6, -0.58],
        ],
        radiusScale: 0.7,
      },
      {
        // Preküneal (İnternal Parietal) Dal
        points: [
          [0.1, 1.22, -0.44],
          [0.16, 1.48, -0.82],
          [0.22, 1.42, -1.24],
        ],
        radiusScale: 0.6,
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
        // Rekürren Heubner Arteri
        points: [
          [-0.16, -0.18, 0.54],
          [-0.34, -0.06, 0.44],
          [-0.44, 0.18, 0.34],
        ],
        radiusScale: 0.42,
      },
      {
        // Medial Orbitofrontal Arter
        points: [
          [-0.11, 0.08, 0.84],
          [-0.22, -0.04, 1.24],
          [-0.32, -0.04, 1.56],
        ],
        radiusScale: 0.58,
      },
      {
        // Frontopolar Arter
        points: [
          [-0.1, 0.48, 0.96],
          [-0.18, 0.58, 1.38],
          [-0.26, 0.68, 1.66],
        ],
        radiusScale: 0.62,
      },
      {
        // Kallozomarjinal ve Anterior/Orta İnternal Frontal Dal
        points: [
          [-0.1, 0.86, 0.84],
          [-0.14, 1.36, 0.92],
          [-0.2, 1.62, 0.38],
          [-0.26, 1.66, -0.04],
        ],
        radiusScale: 0.72,
      },
      {
        // Posterior İnternal Frontal ve Parasantral Lobül Dalı
        points: [
          [-0.1, 1.3, 0.15],
          [-0.18, 1.68, -0.12],
          [-0.24, 1.6, -0.58],
        ],
        radiusScale: 0.7,
      },
      {
        // Preküneal (İnternal Parietal) Dal
        points: [
          [-0.1, 1.22, -0.44],
          [-0.16, 1.48, -0.82],
          [-0.22, 1.42, -1.24],
        ],
        radiusScale: 0.6,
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
    featured: true,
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
    branches: [
      {
        // Sol Subkallozal / Hipotalamik Perforan
        points: [
          [0.03, -0.17, 0.58],
          [0.04, 0.04, 0.56],
          [0.05, 0.22, 0.52],
        ],
        radiusScale: 0.42,
      },
      {
        // Sağ Subkallozal / Hipotalamik Perforan
        points: [
          [-0.03, -0.17, 0.58],
          [-0.04, 0.04, 0.56],
          [-0.05, 0.22, 0.52],
        ],
        radiusScale: 0.42,
      },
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
    branches: [
      {
        // Anterior Talamoperforan (Premamiller / Tüberotalamik) Arter
        points: [
          [0.37, -0.27, 0.06],
          [0.3, -0.08, 0.02],
          [0.24, 0.14, -0.04],
        ],
        radiusScale: 0.44,
      },
      {
        // Hipotalamik / Subtalamik Perforan
        points: [
          [0.35, -0.28, -0.08],
          [0.26, -0.1, -0.12],
        ],
        radiusScale: 0.38,
      },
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
    featured: true,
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
    branches: [
      {
        // Anterior Talamoperforan (Premamiller / Tüberotalamik) Arter
        points: [
          [-0.37, -0.27, 0.06],
          [-0.3, -0.08, 0.02],
          [-0.24, 0.14, -0.04],
        ],
        radiusScale: 0.44,
      },
      {
        // Hipotalamik / Subtalamik Perforan
        points: [
          [-0.35, -0.28, -0.08],
          [-0.26, -0.1, -0.12],
        ],
        radiusScale: 0.38,
      },
    ],
    downstreamIds: [],
    territoryIds: ['midbrain_r'],
    affectedRegionIds: [],
    syndromeId: 'weber_syndrome',
    clotT: 0.5,
    focusCamera: { position: [-1.5, -3.8, 1.5], target: [-0.35, -0.27, 0.02] },
    originAndCourse: 'Sağ İKA ile sağ PCA arasında kollateral bağlantıyı kurar.',
    suppliedStructures: ['Sağ ön-arka dolaşım kollaterali', 'Sağ posterior talamus ve mezensefalon perforanları'],
    collateralNote: 'Willis poligonu üzerinden hemodinamik dengeleme sağlar; anevrizmaları sağ 3. KS felci yapabilir.',
    featured: true,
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
    branches: [
      {
        // Anterior Spinal Arter Kökü (Medial Medüller)
        points: [
          [0.16, -1.2, -0.44],
          [0.06, -1.5, -0.48],
          [0.01, -1.94, -0.56],
        ],
        radiusScale: 0.4,
      },
      {
        // Medial Medüller Perforan 1
        points: [
          [0.26, -1.36, -0.52],
          [0.08, -1.34, -0.56],
        ],
        radiusScale: 0.34,
      },
      {
        // Üst Medüller Perforan 2
        points: [
          [0.14, -1.16, -0.42],
          [0.04, -1.16, -0.52],
        ],
        radiusScale: 0.34,
      },
    ],
    downstreamIds: ['pica_l'],
    territoryIds: ['medulla_lat_l', 'medulla_medial_l', 'medulla_hemi_l'],
    affectedRegionIds: ['medulla_lat_l', 'medulla_medial_l'],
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
    branches: [
      {
        // Anterior Spinal Arter Kökü (Medial Medüller)
        points: [
          [-0.16, -1.2, -0.44],
          [-0.06, -1.5, -0.48],
          [-0.01, -1.94, -0.56],
        ],
        radiusScale: 0.4,
      },
      {
        // Medial Medüller Perforan 1
        points: [
          [-0.26, -1.36, -0.52],
          [-0.08, -1.34, -0.56],
        ],
        radiusScale: 0.34,
      },
      {
        // Üst Medüller Perforan 2
        points: [
          [-0.14, -1.16, -0.42],
          [-0.04, -1.16, -0.52],
        ],
        radiusScale: 0.34,
      },
    ],
    downstreamIds: ['pica_r'],
    territoryIds: ['medulla_lat_r', 'medulla_medial_r', 'medulla_hemi_r'],
    affectedRegionIds: [],
    syndromeId: 'wallenberg_syndrome',
    clotT: 0.45,
    focusCamera: { position: [-2.4, -1.2, -3.8], target: [-0.22, -1.45, -0.56] },
    originAndCourse: 'Sağ subklavyen arterden köken alıp sol vertebral arterle birleşerek baziler arteri oluşturur.',
    suppliedStructures: ['Sağ medulla oblongata', 'Sağ PICA ve arka dolaşım'],
    collateralNote: 'Sol vertebral arter ile birlikte vertebrobaziler sistemi besler.',
    featured: true,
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
      // Alt Pontin Paramedyan & Sirkumferensiyal Perforanlar
      {
        points: [
          [0.0, -0.96, -0.33],
          [0.14, -0.96, -0.38],
          [0.24, -0.95, -0.48],
        ],
        radiusScale: 0.32,
      },
      {
        points: [
          [0.0, -0.96, -0.33],
          [-0.14, -0.96, -0.38],
          [-0.24, -0.95, -0.48],
        ],
        radiusScale: 0.32,
      },
      // Alt-Orta Pontin Perforanlar
      {
        points: [
          [0.0, -0.84, -0.29],
          [0.18, -0.84, -0.34],
          [0.3, -0.83, -0.48],
        ],
        radiusScale: 0.34,
      },
      {
        points: [
          [0.0, -0.84, -0.29],
          [-0.18, -0.84, -0.34],
          [-0.3, -0.83, -0.48],
        ],
        radiusScale: 0.34,
      },
      // Orta Pontin Perforanlar
      {
        points: [
          [0.0, -0.72, -0.26],
          [0.2, -0.72, -0.32],
          [0.32, -0.72, -0.46],
        ],
        radiusScale: 0.36,
      },
      {
        points: [
          [0.0, -0.72, -0.26],
          [-0.2, -0.72, -0.32],
          [-0.32, -0.72, -0.46],
        ],
        radiusScale: 0.36,
      },
      // Üst-Orta Pontin Perforanlar
      {
        points: [
          [0.0, -0.6, -0.23],
          [0.2, -0.6, -0.3],
          [0.3, -0.6, -0.44],
        ],
        radiusScale: 0.36,
      },
      {
        points: [
          [0.0, -0.6, -0.23],
          [-0.2, -0.6, -0.3],
          [-0.3, -0.6, -0.44],
        ],
        radiusScale: 0.36,
      },
      // Üst Pontin Perforanlar
      {
        points: [
          [0.0, -0.48, -0.21],
          [0.18, -0.48, -0.28],
          [0.28, -0.48, -0.42],
        ],
        radiusScale: 0.34,
      },
      {
        points: [
          [0.0, -0.48, -0.21],
          [-0.18, -0.48, -0.28],
          [-0.28, -0.48, -0.42],
        ],
        radiusScale: 0.34,
      },
      // Baziler Tepe Mezensefalon / Talamoperforanları
      {
        points: [
          [0.0, -0.32, -0.18],
          [0.09, -0.16, -0.24],
          [0.15, 0.04, -0.28],
        ],
        radiusScale: 0.3,
      },
      {
        points: [
          [0.0, -0.32, -0.18],
          [-0.09, -0.16, -0.24],
          [-0.15, 0.04, -0.28],
        ],
        radiusScale: 0.3,
      },
    ],
    downstreamIds: ['aica_l', 'aica_r', 'sca_l', 'sca_r', 'pca_l', 'pca_r'],
    territoryIds: [
      'pons_basilar',
      'pons_paramedian_l',
      'pons_paramedian_r',
      'pons_tegmentum_l',
      'pons_tegmentum_r',
      'midbrain_l',
      'midbrain_r',
    ],
    affectedRegionIds: ['pons_ventral', 'pons_caudal_ventral_l', 'pons_dorsal_tegmentum_l', 'midbrain_l'],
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
    branches: [
      {
        // Lateral Medüller Perforan Dal
        points: [
          [0.38, -1.44, -0.68],
          [0.2, -1.4, -0.66],
        ],
        radiusScale: 0.4,
      },
      {
        // Medial Vermiyan / Tonsiller Dal
        points: [
          [0.54, -1.24, -0.94],
          [0.3, -1.16, -1.24],
          [0.14, -1.04, -1.48],
        ],
        radiusScale: 0.66,
      },
      {
        // Lateral İnferior Serebellar Hemisferik Dal
        points: [
          [0.62, -1.16, -1.06],
          [0.84, -1.1, -1.24],
          [0.78, -1.0, -1.54],
        ],
        radiusScale: 0.68,
      },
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
    branches: [
      {
        // Lateral Medüller Perforan Dal
        points: [
          [-0.38, -1.44, -0.68],
          [-0.2, -1.4, -0.66],
        ],
        radiusScale: 0.4,
      },
      {
        // Medial Vermiyan / Tonsiller Dal
        points: [
          [-0.54, -1.24, -0.94],
          [-0.3, -1.16, -1.24],
          [-0.14, -1.04, -1.48],
        ],
        radiusScale: 0.66,
      },
      {
        // Lateral İnferior Serebellar Hemisferik Dal
        points: [
          [-0.62, -1.16, -1.06],
          [-0.84, -1.1, -1.24],
          [-0.78, -1.0, -1.54],
        ],
        radiusScale: 0.68,
      },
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
    featured: true,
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
    branches: [
      {
        // Labirintin (İnternal İşitme) Arteri
        points: [
          [0.38, -0.88, -0.5],
          [0.64, -0.86, -0.38],
          [0.86, -0.85, -0.26],
        ],
        radiusScale: 0.44,
      },
      {
        // Lateral Pontin / Orta Serebellar Pedinkül Dalı
        points: [
          [0.28, -0.89, -0.44],
          [0.28, -0.83, -0.64],
        ],
        radiusScale: 0.42,
      },
      {
        // Rostrolateral Serebellar / Floküler Dal
        points: [
          [0.64, -0.86, -0.76],
          [0.88, -0.72, -0.98],
          [0.94, -0.68, -1.28],
        ],
        radiusScale: 0.66,
      },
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
    branches: [
      {
        // Labirintin (İnternal İşitme) Arteri
        points: [
          [-0.38, -0.88, -0.5],
          [-0.64, -0.86, -0.38],
          [-0.86, -0.85, -0.26],
        ],
        radiusScale: 0.44,
      },
      {
        // Lateral Pontin / Orta Serebellar Pedinkül Dalı
        points: [
          [-0.28, -0.89, -0.44],
          [-0.28, -0.83, -0.64],
        ],
        radiusScale: 0.42,
      },
      {
        // Rostrolateral Serebellar / Floküler Dal
        points: [
          [-0.64, -0.86, -0.76],
          [-0.88, -0.72, -0.98],
          [-0.94, -0.68, -1.28],
        ],
        radiusScale: 0.66,
      },
    ],
    downstreamIds: [],
    territoryIds: ['pons_lat_r'],
    affectedRegionIds: [],
    syndromeId: 'aica_syndrome',
    clotT: 0.38,
    focusCamera: { position: [-3.2, -0.9, -2.9], target: [-0.45, -0.86, -0.65] },
    originAndCourse: 'Sağ lateral alt pons ve ön-alt serebellumu besler.',
    suppliedStructures: ['Sağ lateral pons', 'Sağ iç kulak', 'Sağ orta serebellar pedinkül'],
    collateralNote: 'Sağ 7. ve 8. kraniyal sinir tutulumu yapar.',
    featured: true,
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
    branches: [
      {
        // Rostral (Medial Vermiyan) Dal
        points: [
          [0.52, -0.44, -0.6],
          [0.38, -0.44, -1.02],
          [0.18, -0.48, -1.42],
        ],
        radiusScale: 0.72,
      },
      {
        // Kaudal (Lateral Hemisferik) Dal
        points: [
          [0.58, -0.45, -0.72],
          [0.9, -0.54, -0.96],
          [0.92, -0.64, -1.34],
        ],
        radiusScale: 0.7,
      },
      {
        // Süperior Serebellar Pedinkül / Dentat Dalı
        points: [
          [0.34, -0.42, -0.38],
          [0.28, -0.48, -0.64],
          [0.24, -0.56, -0.84],
        ],
        radiusScale: 0.46,
      },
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
    branches: [
      {
        // Rostral (Medial Vermiyan) Dal
        points: [
          [-0.52, -0.44, -0.6],
          [-0.38, -0.44, -1.02],
          [-0.18, -0.48, -1.42],
        ],
        radiusScale: 0.72,
      },
      {
        // Kaudal (Lateral Hemisferik) Dal
        points: [
          [-0.58, -0.45, -0.72],
          [-0.9, -0.54, -0.96],
          [-0.92, -0.64, -1.34],
        ],
        radiusScale: 0.7,
      },
      {
        // Süperior Serebellar Pedinkül / Dentat Dalı
        points: [
          [-0.34, -0.42, -0.38],
          [-0.28, -0.48, -0.64],
          [-0.24, -0.56, -0.84],
        ],
        radiusScale: 0.46,
      },
    ],
    downstreamIds: [],
    territoryIds: ['cerebellum_sup_r'],
    affectedRegionIds: [],
    syndromeId: 'sca_syndrome',
    clotT: 0.36,
    focusCamera: { position: [-3.2, -0.3, -3.5], target: [-0.52, -0.48, -0.88] },
    originAndCourse: 'Sağ süperior serebellumu besler.',
    suppliedStructures: ['Sağ üst serebellum', 'Sağ süperior serebellar pedinkül'],
    collateralNote: 'Sağ serebellar ataksi ve dismetriye yol açar.',
    featured: true,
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
        // P1 Mezensefalon / Talamoperforan Kümesi
        points: [
          [0.18, -0.3, -0.2],
          [0.18, -0.14, -0.34],
          [0.22, 0.06, -0.36],
        ],
        radiusScale: 0.42,
      },
      {
        // Posterior Koroidal / Talamogenikülat Dal
        points: [
          [0.46, -0.27, -0.52],
          [0.42, -0.02, -0.58],
          [0.32, 0.24, -0.54],
        ],
        radiusScale: 0.48,
      },
      {
        // Anterior İnferior Temporal Dal
        points: [
          [0.52, -0.25, -0.78],
          [0.86, -0.34, -0.86],
          [0.96, -0.3, -1.24],
        ],
        radiusScale: 0.62,
      },
      {
        // Posterior Oksipitotemporal Dal
        points: [
          [0.48, -0.18, -1.04],
          [0.72, -0.28, -1.42],
          [0.54, -0.12, -1.78],
        ],
        radiusScale: 0.7,
      },
      {
        // Parieto-oksipital Arter
        points: [
          [0.38, 0.04, -1.46],
          [0.26, 0.56, -1.72],
          [0.18, 0.94, -1.56],
        ],
        radiusScale: 0.68,
      },
      {
        // Kalkarin Terminal Dal
        points: [
          [0.32, 0.14, -1.64],
          [0.16, 0.16, -1.96],
          [0.1, 0.34, -2.02],
        ],
        radiusScale: 0.64,
      },
    ],
    downstreamIds: [],
    territoryIds: ['pca_l', 'thalamus_l', 'hippocampus_l', 'midbrain_l', 'midbrain_tegmentum_l', 'midbrain_dorsal'],
    affectedRegionIds: ['visual_cortex_l', 'thalamus_l', 'midbrain_l', 'midbrain_tegmentum_l', 'midbrain_dorsal'],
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
        // P1 Mezensefalon / Talamoperforan Kümesi
        points: [
          [-0.18, -0.3, -0.2],
          [-0.18, -0.14, -0.34],
          [-0.22, 0.06, -0.36],
        ],
        radiusScale: 0.42,
      },
      {
        // Posterior Koroidal / Talamogenikülat Dal
        points: [
          [-0.46, -0.27, -0.52],
          [-0.42, -0.02, -0.58],
          [-0.32, 0.24, -0.54],
        ],
        radiusScale: 0.48,
      },
      {
        // Anterior İnferior Temporal Dal
        points: [
          [-0.52, -0.25, -0.78],
          [-0.86, -0.34, -0.86],
          [-0.96, -0.3, -1.24],
        ],
        radiusScale: 0.62,
      },
      {
        // Posterior Oksipitotemporal Dal
        points: [
          [-0.48, -0.18, -1.04],
          [-0.72, -0.28, -1.42],
          [-0.54, -0.12, -1.78],
        ],
        radiusScale: 0.7,
      },
      {
        // Parieto-oksipital Arter
        points: [
          [-0.38, 0.04, -1.46],
          [-0.26, 0.56, -1.72],
          [-0.18, 0.94, -1.56],
        ],
        radiusScale: 0.68,
      },
      {
        // Kalkarin Terminal Dal
        points: [
          [-0.32, 0.14, -1.64],
          [-0.16, 0.16, -1.96],
          [-0.1, 0.34, -2.02],
        ],
        radiusScale: 0.64,
      },
    ],
    downstreamIds: [],
    territoryIds: ['pca_r', 'thalamus_r', 'hippocampus_r', 'midbrain_r', 'midbrain_tegmentum_r'],
    affectedRegionIds: [],
    syndromeId: 'pca_syndrome',
    clotT: 0.42,
    focusCamera: { position: [-3.2, 0.7, -4.4], target: [-0.38, -0.02, -1.1] },
    originAndCourse: 'Sağ oksipital ve inferior temporal korteksi besler.',
    suppliedStructures: ['Sağ primer görsel korteks', 'Sağ talamus', 'Sağ serebral pedinkül'],
    collateralNote: 'Sol homonim hemianopsiye yol açar.',
    featured: true,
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
    territoryId: 'thalamus_l',
    pos3D: [0.34, 0.18, -0.34],
    volumeScale: [0.24, 0.24, 0.3],
    svgView: 'medial',
    svgPath: 'M 222 162 C 244 152, 276 156, 282 178 C 280 198, 250 206, 226 196 C 212 186, 212 170, 222 162 Z',
    svgLabelPos: [250, 179],
    color: '#c084fc',
    functionSummary: 'Tüm somatosensoriyel yolların kortekse aktarıldığı ana duyu istasyonu.',
    clinicalEffect: 'Kontralateral tüm duyu modalitelerinde saf hemianestezi ve geç dönemde talamik ağrı (Dejerine-Roussy).',
    findingIds: ['pure_sensory_thalamic', 'homonymous_hemianopia'],
    syndromeId: 'thalamic_syndrome',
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
    name: 'Sol Ventral Mezensefalon (Serebral Pedinkül — Weber)',
    shortName: 'Weber (Ventral)',
    brodmann: 'Mezensefalon Ventral',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'pca_l',
    primaryArteryName: 'Sol PCA (P1 Paramadyan Perforan)',
    territoryId: 'midbrain_l',
    pos3D: [0.22, -0.32, -0.26],
    volumeScale: [0.22, 0.2, 0.22],
    svgView: 'brainstem',
    svgPath: 'M 116 42 L 204 42 Q 208 71, 204 100 L 116 100 Q 108 71, 116 42 Z',
    svgLabelPos: [160, 74],
    color: '#6366f1',
    functionSummary: 'Okülomotor sinir (3. KS) çıkış lifleri ve kortikospinal yol (crus cerebri).',
    clinicalEffect: 'Weber sendromu: İpsilateral 3. KS felci (pitoz, midriyazis, diplopi) + kontralateral hemiparezi.',
    findingIds: ['cn3_palsy_diplopia', 'contra_face_arm_weakness'],
    syndromeId: 'weber_syndrome',
  },
  {
    id: 'midbrain_tegmentum_l',
    name: 'Sol Mezensefalon Tegmentumu (Nukleus Ruber — Benedikt / Claude)',
    shortName: 'Benedikt / Claude',
    brodmann: 'Mezensefalon Tegmentum',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'pca_l',
    primaryArteryName: 'Sol PCA (P1 Paramadyan / İnterpedinküler)',
    territoryId: 'midbrain_tegmentum_l',
    pos3D: [0.16, -0.34, -0.44],
    volumeScale: [0.22, 0.22, 0.22],
    svgView: 'brainstem',
    svgPath: 'M 210 42 L 304 42 Q 308 71, 304 100 L 210 100 Q 206 71, 210 42 Z',
    svgLabelPos: [257, 74],
    color: '#818cf8',
    functionSummary: 'Nukleus ruber, 3. KS fasikülleri, serebellotalamik lifler (süperior pedinkül) ve medial lemniskus.',
    clinicalEffect: 'Benedikt/Claude sendromu: İpsilateral 3. KS felci + kontralateral rubral (Holmes) tremoru, koreoatetoz ve serebellar hemiataksi.',
    findingIds: ['cn3_palsy_diplopia', 'contra_rubral_tremor_ataxia', 'contra_vib_prop_loss'],
    syndromeId: 'benedikt_syndrome',
  },
  {
    id: 'midbrain_dorsal',
    name: 'Dorsal Mezensefalon / Tektum (Pretektal — Parinaud)',
    shortName: 'Parinaud (Dorsal)',
    brodmann: 'Mezensefalon Tektum',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'pca_l',
    primaryArteryName: 'PCA (Posterior Koroidal / Kuadrigeminal)',
    territoryId: 'midbrain_dorsal',
    pos3D: [0.0, -0.28, -0.58],
    volumeScale: [0.26, 0.2, 0.22],
    svgView: 'brainstem',
    svgPath: 'M 310 42 L 404 42 Q 412 71, 404 100 L 310 100 Q 306 71, 310 42 Z',
    svgLabelPos: [357, 74],
    color: '#a855f7',
    functionSummary: 'Süperior kollikulus, posterior komissür ve dikey bakış merkezi (riMLF).',
    clinicalEffect: 'Parinaud (Dorsal Mezensefalon) sendromu: Yukarı bakış felci, ışık-yakın disosiyasyonu, konverjans-retraksiyon nistagmusu ve göz kapağı retraksiyonu.',
    findingIds: ['parinaud_upward_gaze'],
    syndromeId: 'parinaud_syndrome',
  },
  {
    id: 'pons_ventral',
    name: 'Bilateral Ventral Pons (Kortikospinal & Kortikobulber — Locked-in)',
    shortName: 'Locked-in (Pons)',
    brodmann: 'Pons Bilateral Ventral',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'basilar',
    primaryArteryName: 'Baziler Arter (Pontin Perforanlar)',
    territoryId: 'pons_basilar',
    pos3D: [0.0, -0.76, -0.32],
    volumeScale: [0.36, 0.3, 0.28],
    svgView: 'brainstem',
    svgPath: 'M 102 116 L 184 116 L 184 196 L 102 196 Q 92 156, 102 116 Z',
    svgLabelPos: [143, 160],
    color: '#ef4444',
    functionSummary: 'Bilateral motor yollar, yatay bakış merkezi (PPRF) ve bulber motor lifler.',
    clinicalEffect: 'Kuadripleji, anartri, yatay bakış felci; bilinç ve dikey göz hareketleri korunur (Locked-in Sendromu).',
    findingIds: ['quadriplegia_locked_in', 'dysarthria_dysphagia'],
    syndromeId: 'basilar_syndrome',
  },
  {
    id: 'pons_caudal_ventral_l',
    name: 'Sol Ventral Kaudal Pons (6. & 7. KS — Millard-Gubler / Raymond)',
    shortName: 'Millard-Gubler',
    brodmann: 'Kaudal Pons Ventral',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'basilar',
    primaryArteryName: 'Baziler Arter (Kaudal Paramadyan / Kısa Sirkumferensiyal)',
    territoryId: 'pons_paramedian_l',
    pos3D: [0.2, -0.88, -0.34],
    volumeScale: [0.22, 0.22, 0.22],
    svgView: 'brainstem',
    svgPath: 'M 189 116 L 269 116 L 269 196 L 189 196 Z',
    svgLabelPos: [229, 160],
    color: '#f97316',
    functionSummary: 'Kortikospinal yol, abdusens siniri (6. KS) ve fasiyal sinir (7. KS) ventral çıkış fasikülleri.',
    clinicalEffect: 'Millard-Gubler sendromu: İpsilateral 6. KS (dışa bakış) ve periferik 7. KS yüz felci + kontralateral hemiparezi. Yalnız 6. KS + hemiparezi ise Raymond sendromu.',
    findingIds: ['ipsi_cn6_abducens', 'ipsi_facial_palsy_only', 'contra_face_arm_weakness'],
    syndromeId: 'millard_gubler_syndrome',
  },
  {
    id: 'pons_dorsal_tegmentum_l',
    name: 'Sol Dorsal Pontin Tegmentum (PPRF + MLF — Foville / Bir Buçuk)',
    shortName: 'Foville / 1.5',
    brodmann: 'Pons Dorsal Tegmentum',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'basilar',
    primaryArteryName: 'Baziler Arter (Paramadyan Pontin Perforan)',
    territoryId: 'pons_tegmentum_l',
    pos3D: [0.16, -0.76, -0.54],
    volumeScale: [0.22, 0.24, 0.24],
    svgView: 'brainstem',
    svgPath: 'M 274 116 L 352 116 L 352 196 L 274 196 Z',
    svgLabelPos: [313, 160],
    color: '#eab308',
    functionSummary: 'Paramedyan pontin retiküler formasyon (PPRF), medial longitudinal fasikül (MLF) ve 7. KS diz lifleri.',
    clinicalEffect: 'Foville sendromu (ipsilateral yatay bakış felci + 7. KS + kontralateral hemiparezi) veya PPRF+MLF tutulumunda Bir Buçuk (One-and-a-Half) sendromu.',
    findingIds: ['ipsi_horizontal_gaze_palsy', 'one_and_a_half_syndrome', 'ipsi_facial_palsy_only', 'contra_face_arm_weakness'],
    syndromeId: 'foville_syndrome',
  },
  {
    id: 'pons_lat_l',
    name: 'Sol Lateral Pons (7. ve 8. KS Çekirdekleri — AICA / Marie-Foix)',
    shortName: 'AICA (Lat. Pons)',
    brodmann: 'Pontoserebellar Köşe',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'aica_l',
    primaryArteryName: 'Sol AICA',
    territoryId: 'pons_lat_l',
    pos3D: [0.34, -0.82, -0.46],
    volumeScale: [0.22, 0.22, 0.22],
    svgView: 'brainstem',
    svgPath: 'M 357 116 L 428 116 Q 434 156, 428 196 L 357 196 Z',
    svgLabelPos: [392, 160],
    color: '#2dd4bf',
    functionSummary: 'Fasiyal sinir (7. KS), vestibülokoklear sistem (8. KS) ve orta serebellar pedinkül.',
    clinicalEffect: 'İpsilateral periferik fasiyal paralizi, ani işitme kaybı, vertigo ve ipsilateral ataksi.',
    findingIds: ['ipsi_facial_hearing', 'ipsi_ataxia_vertigo', 'crossed_pain_temp'],
    syndromeId: 'aica_syndrome',
  },
  {
    id: 'medulla_medial_l',
    name: 'Sol Medial Medulla (12. KS & Piramidal Yol — Dejerine)',
    shortName: 'Dejerine (Medial)',
    brodmann: 'Bulbus Medial (ASA/VA)',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'va_l',
    primaryArteryName: 'Anterior Spinal Arter (ASA) / Sol Vertebral Arter',
    territoryId: 'medulla_medial_l',
    pos3D: [0.1, -1.36, -0.42],
    volumeScale: [0.2, 0.26, 0.2],
    svgView: 'brainstem',
    svgPath: 'M 134 212 L 260 212 L 260 290 L 146 290 Q 128 252, 134 212 Z',
    svgLabelPos: [197, 255],
    color: '#38bdf8',
    functionSummary: 'Hipoglossal sinir (12. KS), piramidal (kortikospinal) traktus ve medial lemniskus.',
    clinicalEffect: 'Dejerine (Medial Medüller) sendromu: İpsilateral dil felci (dil lezyona sapar) + kontralateral yüzün korunduğu hemiparezi + kontralateral derin duyu (vibrasyon/pozisyon) kaybı.',
    findingIds: ['ipsi_cn12_tongue', 'contra_body_hemiparesis_face_spared', 'contra_vib_prop_loss'],
    syndromeId: 'dejerine_syndrome',
  },
  {
    id: 'medulla_lat_l',
    name: 'Sol Lateral Medulla (Wallenberg Bölgesi — PICA)',
    shortName: 'Wallenberg (Lat.)',
    brodmann: 'Bulbus Lateral',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'pica_l',
    primaryArteryName: 'Sol PICA / Vertebral Arter',
    territoryId: 'medulla_lat_l',
    pos3D: [0.22, -1.36, -0.56],
    volumeScale: [0.22, 0.28, 0.22],
    svgView: 'brainstem',
    svgPath: 'M 266 212 L 392 212 Q 398 252, 380 290 L 266 290 Z',
    svgLabelPos: [329, 255],
    color: '#fb7185',
    functionSummary: 'Nukleus ambiguus (9-10. KS), sempatik yollar, spinal trigeminal ve spinotalamik yollar.',
    clinicalEffect: 'Wallenberg Sendromu: Disfaji, ses kısıklığı, ipsilateral Horner, çapraz ağrı-ısı kaybı, vertigo ve ataksi.',
    findingIds: ['dysarthria_dysphagia', 'ipsi_horner', 'crossed_pain_temp', 'ipsi_ataxia_vertigo'],
    syndromeId: 'wallenberg_syndrome',
  },
  {
    id: 'cerebellum_l',
    name: 'Sol Serebellar Hemisfer (Süperior / Dentat — SCA)',
    shortName: 'Serebellum',
    brodmann: 'Serebellar Korteks',
    hemisphere: 'Beyin Sapı / Serebellum',
    primaryArteryId: 'sca_l',
    primaryArteryName: 'Sol SCA (Süperior Serebellar Arter)',
    territoryId: 'cerebellum_sup_l',
    pos3D: [0.68, -0.58, -1.24],
    volumeScale: [0.42, 0.3, 0.42],
    svgView: 'brainstem',
    svgPath: 'M 438 118 C 476 114, 506 146, 506 202 C 506 254, 476 286, 438 282 C 428 240, 428 164, 438 118 Z',
    svgLabelPos: [471, 206],
    color: '#34d399',
    functionSummary: 'İpsilateral ekstremite koordinasyonu, denge, hareket metrisi ve motor zamanlama.',
    clinicalEffect: 'İpsilateral dismetri, intansiyonel tremor, yürüyüş ataksisi, nistagmus ve dizartri.',
    findingIds: ['ipsi_ataxia_vertigo'],
    syndromeId: 'sca_syndrome',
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
    lateralizationNote: 'İnternal kapsül arka bacağında veya bazis pontiste laküner infarkt için tipiktir.',
  },
  {
    id: 'sensorimotor_hemiparesis_hemianesthesia',
    label: 'Sensorimotor Hemiparezi + Hemianestezi (Kortikal Bulgu Yok)',
    shortLabel: 'Sensorimotor İnme (Motor + Duyu)',
    category: 'Motor',
    description: 'Afazi, ihmal veya hemianopsi olmaksızın aynı vücut yarısında hem motor güçsüzlük hem duyu kaybı.',
    regionIds: ['internal_capsule_l', 'thalamus_l'],
    arteryIds: ['lsa_l', 'pca_l'],
    localizingWeight: 5,
    lateralizationNote: 'Talamokapsüler bileşke (posterolateral talamus + internal kapsül arka bacağı) laküner infarktı için karakteristiktir.',
  },
  {
    id: 'ataxic_hemiparesis',
    label: 'Ataksik Hemiparezi (Aynı Tarafta Güçsüzlük + Orantısız Ataksi)',
    shortLabel: 'Ataksik Hemiparezi',
    category: 'Motor',
    description: 'Kontralateral hafif-orta piramidal güçsüzlüğe (genellikle bacak ağırlıklı) aynı ekstremitede güçsüzlükle açıklanamayacak şiddette serebellar tip ataksi eşlik eder.',
    regionIds: ['internal_capsule_l', 'pons_ventral'],
    arteryIds: ['lsa_l', 'basilar'],
    localizingWeight: 5,
    lateralizationNote: 'İnternal kapsül arka bacağı, korona radiata veya bazis pontiste kortikospinal + kortikopontoserebellar yolların birlikte laküner tutulumudur.',
  },
  {
    id: 'dysarthria_clumsy_hand',
    label: 'Dizartri ve Beceriksiz El (İnce Motor Beceri Kaybı + Yüz Asimetrisi)',
    shortLabel: 'Dizartri - Beceriksiz El',
    category: 'Dil ve Konuşma',
    description: 'Belirgin konuşma peltekliği (dizartri), santral yüz güçsüzlüğü, hafif disfaji ve kontralateral elde yazı yazma/düğme ilikleme gibi ince motor becerilerde beceriksizlik.',
    regionIds: ['internal_capsule_l', 'pons_ventral'],
    arteryIds: ['lsa_l', 'basilar'],
    localizingWeight: 5,
    lateralizationNote: 'İnternal kapsül genusu/ön bacağı veya üst bazis pontiste kortikobulber ve kortikopontin liflerin laküner infarktına özgüdür.',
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
  {
    id: 'contra_rubral_tremor_ataxia',
    label: 'Kontralateral Rubral (Holmes) Tremoru / Koreoatetoz ve Hemiataksi',
    shortLabel: 'Rubral Tremor / Hemiataksi',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'İstirahat ve harekette şiddetlenen kaba tremor, koreoatetoz veya kontralateral serebellar ataksi.',
    regionIds: ['midbrain_tegmentum_l'],
    arteryIds: ['pca_l'],
    localizingWeight: 5,
    lateralizationNote: 'Mezensefalon tegmentumunda nukleus ruber ve süperior serebellar pedinkül (Benedikt / Claude) tutulumunu gösterir.',
  },
  {
    id: 'parinaud_upward_gaze',
    label: 'Yukarı Bakış Felci + Işık-Yakın Disosiyasyonu + Konverjans-Retraksiyon',
    shortLabel: 'Yukarı Bakış Felci (Parinaud)',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Yukarı bakamama, pupillanın ışığa zayıf ama yakına iyi yanıt vermesi ve göz kapağı retraksiyonu (Collier işareti).',
    regionIds: ['midbrain_dorsal'],
    arteryIds: ['pca_l', 'basilar'],
    localizingWeight: 5,
    lateralizationNote: 'Dorsal mezensefalon (pretektal / posterior komissür — Parinaud sendromu) için patognomoniktir.',
  },
  {
    id: 'ipsi_cn6_abducens',
    label: 'İpsilateral 6. KS (Abdusens) Felci — Dışa Bakış Kısıtlılığı / Diplopi',
    shortLabel: '6. KS (Abdusens) Felci',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Lezyon tarafındaki gözde abduksiyon kaybı ve yatay çift görme.',
    regionIds: ['pons_caudal_ventral_l'],
    arteryIds: ['basilar'],
    localizingWeight: 5,
    lateralizationNote: 'Kaudal ventral ponsta abdusens fasikülü (Millard-Gubler veya Raymond sendromu) tutulumuna işaret eder.',
  },
  {
    id: 'ipsi_facial_palsy_only',
    label: 'İpsilateral Periferik Fasiyal Paralizi (7. KS — İşitme Korunmuş)',
    shortLabel: 'İpsilateral 7. KS Felci',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Alın dahil tüm yüz yarısında periferik felç; 8. KS (işitme) korunmuştur.',
    regionIds: ['pons_caudal_ventral_l', 'pons_dorsal_tegmentum_l'],
    arteryIds: ['basilar'],
    localizingWeight: 4,
    lateralizationNote: 'Kaudal pons içi 7. KS fasikülü (Millard-Gubler / Foville) tutulumunu gösterir.',
  },
  {
    id: 'ipsi_horizontal_gaze_palsy',
    label: 'İpsilateral Konjuge Yatay Bakış Felci (Gözler Hemipareziye Bakar)',
    shortLabel: 'Yatay Bakış Felci (PPRF)',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Her iki göz lezyon tarafına bakamaz ve karşı tarafa (hemiparetik tarafa) deviye olur.',
    regionIds: ['pons_dorsal_tegmentum_l'],
    arteryIds: ['basilar'],
    localizingWeight: 5,
    lateralizationNote: 'Pontin PPRF tutulumu (Foville sendromu): Frontal lezyonun aksine gözler lezyondan uzağa bakar.',
  },
  {
    id: 'one_and_a_half_syndrome',
    label: 'Bir Buçuk (One-and-a-Half) Sendromu (Yatay Bakış Felci + İpsi. INO)',
    shortLabel: 'Bir Buçuk Sendromu',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'İpsilateral tam yatay bakış felci ve aynı taraf gözde adduksiyon kaybı; yalnızca karşı göz dışa bakabilir.',
    regionIds: ['pons_dorsal_tegmentum_l'],
    arteryIds: ['basilar'],
    localizingWeight: 5,
    lateralizationNote: 'Dorsal pontin tegmentumda PPRF/6. KS çekirdeği + ipsilateral MLF birlikteliğini kesinleştirir.',
  },
  {
    id: 'ipsi_cn12_tongue',
    label: 'İpsilateral 12. KS (Hipoglossus) Felci — Dilin Lezyona Sapması',
    shortLabel: '12. KS (Dil Deviasyonu)',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Dil dışarı çıkarıldığında lezyon tarafına sapar; geç dönemde hemiatrofi ve fasikülasyon görülür.',
    regionIds: ['medulla_medial_l'],
    arteryIds: ['va_l'],
    localizingWeight: 5,
    lateralizationNote: 'Medial medulla (Dejerine sendromu — ASA / vertebral arter paramadyan dalları) için anahtar bulgudur.',
  },
  {
    id: 'contra_vib_prop_loss',
    label: 'Kontralateral Vibrasyon ve Pozisyon (Derin Duyu) Kaybı',
    shortLabel: 'Derin Duyu Kaybı (ML)',
    category: 'Duyu',
    description: 'Karşı vücut yarısında eklem pozisyon ve titreşim duyusu kaybı; ağrı-ısı duyusu korunabilir.',
    regionIds: ['medulla_medial_l', 'midbrain_tegmentum_l'],
    arteryIds: ['va_l', 'basilar', 'pca_l'],
    localizingWeight: 4,
    lateralizationNote: 'Beyin sapında medial lemniskus tutulumunu (Dejerine, Benedikt veya medial pontin inme) gösterir.',
  },
  {
    id: 'contra_body_hemiparesis_face_spared',
    label: 'Yüzün Korunduğu Kontralateral Kol-Bacak Hemiparezisi',
    shortLabel: 'Yüz Korunmuş Hemiparezi',
    category: 'Motor',
    description: 'Kortikobulber yüz lifleri pons düzeyinde ayrıldığı için yalnızca kontralateral kol ve bacakta felç vardır.',
    regionIds: ['medulla_medial_l'],
    arteryIds: ['va_l'],
    localizingWeight: 4,
    lateralizationNote: 'Medulla piramidal yol (Dejerine veya Babinski-Nageotte sendromu) yerleşimini gösterir.',
  },
  {
    id: 'global_aphasia',
    label: 'Global Afazi (Hem Konuşma Hem Anlama Kaybı)',
    shortLabel: 'Global Afazi',
    category: 'Dil ve Konuşma',
    description: 'Hem akıcı konuşma hem de sözel anlama ve tekrarlama ağır şekilde bozulmuştur.',
    regionIds: ['broca_l', 'wernicke_l'],
    arteryIds: ['mca_m1_l', 'ica_l'],
    localizingWeight: 5,
    lateralizationNote: 'Dominant (sol) perisilviyan dil ağının tamamını (MCA M1 veya İKA) tutan geniş infarktı gösterir.',
  },
  {
    id: 'transcortical_motor_aphasia',
    label: 'Transkortikal Motor Afazi (Tekrarlama Korunmuş Tutuk Konuşma)',
    shortLabel: 'Transkortikal Motor Afazi',
    category: 'Dil ve Konuşma',
    description: 'Kendiliğinden konuşma başlatma belirgin azalmıştır ancak duyulan cümleleri tekrarlama korunmuştur.',
    regionIds: ['prefrontal_l'],
    arteryIds: ['aca_l'],
    localizingWeight: 4,
    lateralizationNote: 'Dominant (sol) suplementer motor alan / medial frontal lob (ACA) tutulumunda görülür.',
  },
  {
    id: 'amaurosis_fugax',
    label: 'İpsilateral Geçici Monoküler Körlük (Amaurosis Fugax)',
    shortLabel: 'Amaurosis Fugax',
    category: 'Görme',
    description: 'Tek gözde dakikalar süren "göz önüne perde inmesi" tarzında ağrısız görme kaybı.',
    regionIds: ['motor_face_arm_l'],
    arteryIds: ['ica_l'],
    localizingWeight: 5,
    lateralizationNote: 'Oftalmik arter aracılığıyla ipsilateral internal karotid arter (İKA) darlığı/embolisine işaret eder.',
  },
  {
    id: 'visual_agnosia_cortical_blindness',
    label: 'Görsel Agnozi veya Kortikal Körlük (Anton Sendromu)',
    shortLabel: 'Görsel Agnozi / Kortikal Körlük',
    category: 'Görme',
    description: 'Pupil ışık refleksi korunurken nesneleri görsel olarak tanıyamama veya bilateral oksipital körlük.',
    regionIds: ['visual_cortex_l'],
    arteryIds: ['pca_l', 'basilar'],
    localizingWeight: 4,
    lateralizationNote: 'Oksipital / oksipitotemporal korteks (PCA veya Baziler Tepe) tutulumunu düşündürür.',
  },
  {
    id: 'amnesia_hippocampal',
    label: 'Akut Bellek Bozukluğu / Anterograd Amnezi',
    shortLabel: 'Akut Bellek Kaybı (Amnezi)',
    category: 'Serebellar / Kognitif',
    description: 'Yeni bilgileri kaydetmede belirgin güçlük ve akut konfüzyonel bellek kaybı.',
    regionIds: ['visual_cortex_l', 'thalamus_l'],
    arteryIds: ['pca_l'],
    localizingWeight: 4,
    lateralizationNote: 'Medial temporal lob (hipokampus) veya anterior/paramadyan talamus (PCA) tutulumunu gösterir.',
  },
  {
    id: 'somnolence_coma',
    label: 'Ani Somnolans, Hipersomni, Deliryum veya Bilinç Kaybı',
    shortLabel: 'Somnolans / Bilinç Değişikliği',
    category: 'Serebellar / Kognitif',
    description: 'Belirgin ekstremite felci olmadan ani uyku hali, ajitasyon, deliryum veya koma gelişimi.',
    regionIds: ['midbrain_dorsal', 'thalamus_l', 'pons_ventral'],
    arteryIds: ['basilar', 'pca_l'],
    localizingWeight: 4,
    lateralizationNote: 'Rostral mezensefalon retiküler aktive edici sistem veya bilateral paramadyan talamus (Baziler Tepe) tutulumudur.',
  },
  {
    id: 'peduncular_hallucinosis',
    label: 'Canlı Görsel Halüsinasyonlar (Pedinküler Halüsinozis)',
    shortLabel: 'Pedinküler Halüsinozis',
    category: 'Serebellar / Kognitif',
    description: 'Genellikle akşamları artan, renkli, hareketli ve ayrıntılı görsel halüsinasyonlar.',
    regionIds: ['midbrain_dorsal', 'thalamus_l'],
    arteryIds: ['basilar', 'pca_l'],
    localizingWeight: 5,
    lateralizationNote: 'Rostral mezensefalon / Baziler Tepe (Top of the Basilar) sendromu için karakteristik bir bulgudur.',
  },
  {
    id: 'pinpoint_pupils_gaze',
    label: 'Pin-Point (Toplu İğne Başı) Pupiller ve Bilateral Yatay Bakış Felci',
    shortLabel: 'Pin-Point Pupiller',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Her iki pupil ileri derecede miyotik (1-2 mm) ve ışık refleksi zayıftır; bilateral yatay göz hareketleri kayıptır.',
    regionIds: ['pons_ventral'],
    arteryIds: ['basilar'],
    localizingWeight: 5,
    lateralizationNote: 'Akut bilateral ventral-tegmental pons (Baziler arter) tıkanıklığı için yüksek özgüllüklüdür.',
  },
  {
    id: 'intractable_hiccups',
    label: 'İnatçı Hıçkırık (Singultus) ve Şiddetli Bulantı-Kusma',
    shortLabel: 'İnatçı Hıçkırık / Kusma',
    category: 'Beyin Sapı / Kraniyal Sinir',
    description: 'Medüller solunum ve area postrema komşuluğunun irritasyonuna bağlı dirençli hıçkırık ve kusma.',
    regionIds: ['medulla_lat_l'],
    arteryIds: ['pica_l', 'va_l'],
    localizingWeight: 4,
    lateralizationNote: 'Lateral medulla (Wallenberg / PICA) infarktında sık eşlik eden lokalize edici bulgudur.',
  },
  {
    id: 'cerebellar_dysarthria_gait',
    label: 'Serebellar Dizartri (Taranır Konuşma) ve Yürüyüş Dengesizliği',
    shortLabel: 'Serebellar Dizartri / Dengesizlik',
    category: 'Serebellar / Kognitif',
    description: 'Heceleyerek/düzensiz ritimli konuşma, intansiyonel tremor ve geniş tabanlı dengesiz yürüyüş.',
    regionIds: ['cerebellum_l'],
    arteryIds: ['sca_l', 'pica_l', 'aica_l'],
    localizingWeight: 4,
    lateralizationNote: 'Süperior serebellum ve süperior serebellar pedinkül (SCA) başta olmak üzere arka fossa tutulumunu gösterir.',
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
    name: 'Saf Motor Hemiparezi (Laküner İnme)',
    eponym: 'Klasik Fisher Laküner Sendromu #1',
    arteryId: 'lsa_l',
    arteryName: 'Sol Lateral Lentikülostriat / Pontin Perforan Arterler',
    circulation: 'perforating',
    circulationLabel: 'Derin Perforan · Laküner',
    isLacunar: true,
    affectedStructures: ['İnternal kapsül arka bacağı', 'Korona radiata veya ventral pons (bazis pontis)'],
    cardinalFindings: [
      'Kontralateral yüz, kol ve bacakta eşit derecede saf motor hemiparezi',
      'Afazi, ihmal ve görme alanı kaybı YOKTUR',
      'Duyu bozukluğu ve bilinç değişikliği YOKTUR',
    ],
    findingIds: ['pure_motor_hemiparesis'],
    regionIds: ['internal_capsule_l'],
    pathophysiology:
      'Kronik hipertansiyon ve diyabete bağlı küçük penetran arterlerin lipohiyalinoz veya mikroaterom ile tıkanması sonucu derin yerleşimli küçük subkortikal laküner infarkt gelişir.',
    clinicalPearl: 'En sık görülen laküner sendromdur; kortikal bulguların yokluğu + yüz-kol-bacak eşit tutulumu derin internal kapsül veya bazis pontis yerleşimini doğrular.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'lacunar_sensorimotor_syndrome',
    name: 'Sensorimotor İnme (Laküner Sendrom)',
    eponym: 'Klasik Fisher Laküner Sendromu #3 · Talamokapsüler Lakün',
    arteryId: 'lsa_l',
    arteryName: 'Talamogenikülat & Lateral Lentikülostriat Perforan Arterler',
    circulation: 'perforating',
    circulationLabel: 'Derin Perforan · Laküner',
    isLacunar: true,
    affectedStructures: [
      'Posterolateral talamus (VPL / VPM) ve komşu internal kapsül arka bacağı',
      'Talamokapsüler bileşke (anterior koroidal / lentikülostriat / talamogenikülat sınır alanı)',
    ],
    cardinalFindings: [
      'Kontralateral yüz, kol ve bacakta hem motor hemiparezi hem tüm duyu modalitelerinde hemianestezi',
      'Afazi, ihmal, görme alanı defekti ve bakış deviasyonu YOKTUR',
      'Kortikal bulgu olmaksızın motor ve duysal defisit aynı tarafta birliktedir',
    ],
    findingIds: ['sensorimotor_hemiparesis_hemianesthesia', 'pure_motor_hemiparesis', 'pure_sensory_thalamic'],
    regionIds: ['internal_capsule_l', 'thalamus_l'],
    pathophysiology:
      'Talamusun ventral posterolateral çekirdeği ile hemen komşusundaki internal kapsül arka bacağını birlikte etkileyen derin perforan (talamogenikülat, lentikülostriat veya anterior koroidal) oklüzyonla gelişir.',
    clinicalPearl: 'Kortikal bulguların yokluğu bu tabloyu geniş MCA kortikal infarktından ayırır; lezyon talamokapsüler bileşkededir.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'lacunar_ataxic_hemiparesis_syndrome',
    name: 'Ataksik Hemiparezi (Laküner Sendrom)',
    eponym: 'Klasik Fisher Laküner Sendromu #4',
    arteryId: 'lsa_l',
    arteryName: 'Lentikülostriat & Paramadyan Pontin Perforan Arterler',
    circulation: 'perforating',
    circulationLabel: 'Derin Perforan · Laküner',
    isLacunar: true,
    affectedStructures: [
      'İnternal kapsül arka bacağı veya korona radiata',
      'Ventral pons (bazis pontis) kortikospinal ve kortikopontoserebellar lifleri',
    ],
    cardinalFindings: [
      'Kontralateral hafif-orta dereceli (çoğunlukla bacak ağırlıklı) piramidal hemiparezi',
      'Aynı ekstremitede güçsüzlük derecesiyle açıklanamayan orantısız serebellar tip dismetri ve ataksi',
      'Kortikal bulgular (afazi, ihmal, hemianopsi) ve kraniyal sinir felci YOKTUR',
    ],
    findingIds: ['ataxic_hemiparesis'],
    regionIds: ['internal_capsule_l', 'pons_ventral'],
    pathophysiology:
      'Kortikospinal traktus ile kortikopontoserebellar (frontopontin / dentatorubrotalamokortikal) liflerin internal kapsül arka bacağı, korona radiata veya bazis pontiste küçük perforan oklüzyonla birlikte etkilenmesi sonucu oluşur.',
    clinicalPearl: 'Güçsüzlük ve ataksi aynı (kontralateral) taraftadır; bu yönüyle çapraz beyin sapı sendromlarından ve saf serebellar hemisfer infarktından ayrılır.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'lacunar_dysarthria_clumsy_hand_syndrome',
    name: 'Dizartri – Beceriksiz El Sendromu (Laküner Sendrom)',
    eponym: 'Klasik Fisher Laküner Sendromu #5',
    arteryId: 'lsa_l',
    arteryName: 'Paramadyan Pontin & Anterior Lentikülostriat Perforan Arterler',
    circulation: 'perforating',
    circulationLabel: 'Derin Perforan · Laküner',
    isLacunar: true,
    affectedStructures: [
      'İnternal kapsül genusu / ön bacağı',
      'Üst bazis pontis (kortikobulber ve kortikopontin lifler)',
    ],
    cardinalFindings: [
      'Belirgin konuşma peltekliği (dizartri), santral yüz güçsüzlüğü ve hafif disfaji',
      'Kontralateral elde yazı yazma, düğme ilikleme gibi ince motor hareketlerde belirgin beceriksizlik ve hafif güçsüzlük',
      'Duyu kaybı ve kortikal dil bozukluğu (afazi) YOKTUR',
    ],
    findingIds: ['dysarthria_clumsy_hand'],
    regionIds: ['internal_capsule_l', 'pons_ventral'],
    pathophysiology:
      'İnternal kapsül genusu veya üst ventral ponsta kortikobulber liflerle birlikte elin ince motor koordinasyonunu sağlayan kortikopontin liflerin derin perforan arter tıkanıklığıyla zedelenmesi sonucu gelişir.',
    clinicalPearl: 'En iyi prognozlu laküner sendromdur; afazi olmadan belirgin dizartri + kontralateral el beceriksizliği patognomoniktir.',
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
    id: 'thalamic_syndrome',
    name: 'Saf Duysal İnme / Talamik Sendrom (Dejerine-Roussy)',
    eponym: 'Klasik Fisher Laküner Sendromu #2 · Talamogenikülat Perforan Sendromu',
    arteryId: 'pca_l',
    arteryName: 'PCA Talamogenikülat / Talamoperforan Dalları',
    circulation: 'perforating',
    circulationLabel: 'Derin Perforan · Laküner',
    isLacunar: true,
    affectedStructures: [
      'Ventral posterolateral (VPL) ve ventral posteromedial (VPM) talamus çekirdekleri',
      'İnternal kapsül arka komşuluğu ve talamokortikal projeksiyonlar',
    ],
    cardinalFindings: [
      'Kontralateral yüz, kol ve bacakta tüm duyu modalitelerinde saf hemianestezi',
      'Motor güçsüzlük olmaksızın derin duyu (pozisyon, vibrasyon) ve ağrı-ısı kaybı',
      'Subakut/geç dönemde şiddetli, yanıcı kontralateral santral talamik ağrı ve allodini',
      'Hafif duysal ataksi ve koreoatetoid el hareketleri ("talamik el")',
    ],
    findingIds: ['pure_sensory_thalamic'],
    regionIds: ['thalamus_l'],
    pathophysiology:
      'PCA P2 segmentinden ayrılan talamogenikülat perforan uç arterlerin tıkanmasıyla talamusun ana duyu aktarım çekirdeklerinde (VPL/VPM) laküner infarkt gelişir.',
    clinicalPearl:
      'İnternal kapsül saf motor laküner inmesinin tam aksine, talamik lakün "saf duysal inme" (pure sensory stroke) yapar.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'weber_syndrome',
    name: 'Weber Sendromu (Ventral Mezensefalon)',
    eponym: 'Medial / Ventral Mezensefalik Sendrom',
    arteryId: 'pca_l',
    arteryName: 'PCA P1 Paramadyan Perforan Dalları',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Mezensefalon',
    affectedStructures: ['Serebral pedinkül (kortikospinal ve kortikobulber yol)', 'İpsilateral okülomotor sinir (3. KS) fasikülleri'],
    cardinalFindings: [
      'İpsilateral 3. KS felci (pitoz, midriyazis, göz dışa-aşağı deviye)',
      'Kontralateral yüz alt yarısı, kol ve bacakta hemiparezi',
      'Klasik "çapraz" mezensefalon beyin sapı sendromu paterni',
    ],
    findingIds: ['cn3_palsy_diplopia', 'contra_face_arm_weakness'],
    regionIds: ['midbrain_l'],
    pathophysiology:
      'Baziler tepe veya proksimal P1 segmentinden çıkan paramadyan mezensefalik perforanların tıkanıklığı sonucu oluşur.',
    clinicalPearl: 'Kraniyal sinir bulgusu (3. KS) lezyon tarafını, uzun yol motor bulgusu (hemiparezi) karşı tarafı gösterir.',
    severity: 'Yüksek',
  },
  {
    id: 'benedikt_syndrome',
    name: 'Benedikt Sendromu (Paramadyan Mezensefalon Tegmentumu)',
    eponym: 'Tegmental Mezensefalik Sendrom',
    arteryId: 'pca_l',
    arteryName: 'PCA P1 Paramadyan / İnterpedinküler Dalları',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Mezensefalon',
    affectedStructures: [
      'İpsilateral 3. KS (okülomotor) fasikülleri',
      'Nukleus ruber ve serebellotalamik lifler',
      'Medial lemniskus (ve kısmen serebral pedinkül)',
    ],
    cardinalFindings: [
      'İpsilateral 3. KS felci (pitoz, midriyazis, diplopi)',
      'Kontralateral rubral (Holmes) tremoru, koreoatetoz ve hemiataksi',
      'Kontralateral vibrasyon ve pozisyon (derin duyu) kaybı',
      'Serebral pedinküle uzanırsa kontralateral hemiparezi eşlik edebilir',
    ],
    findingIds: ['cn3_palsy_diplopia', 'contra_rubral_tremor_ataxia', 'contra_vib_prop_loss'],
    regionIds: ['midbrain_tegmentum_l'],
    pathophysiology:
      'Ventral pedinkül yerine daha dorsaldeki mezensefalon tegmentumu (nukleus ruber + medial lemniskus + 3. KS) etkilenir.',
    clinicalPearl: 'Weber’den farkı: Kontralateral istemsiz hareketler (rubral/Holmes tremoru, koreoatetoz) ve derin duyu kaybının ön planda olmasıdır.',
    severity: 'Yüksek',
  },
  {
    id: 'claude_syndrome',
    name: 'Claude Sendromu (Dorsal-Paramadyan Mezensefalon)',
    eponym: 'İnferior Nukleus Ruber Sendromu',
    arteryId: 'pca_l',
    arteryName: 'PCA P1 Paramadyan Perforan Dalları',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Mezensefalon',
    affectedStructures: [
      'İpsilateral 3. KS (okülomotor) fasikülleri',
      'Nukleus ruber ve süperior serebellar pedinkül (brachium conjunctivum)',
    ],
    cardinalFindings: [
      'İpsilateral 3. KS felci (pitoz ve göz hareket kısıtlılığı)',
      'Kontralateral belirgin serebellar hemiataksi ve dismetri',
      'Piramidal yol (crus cerebri) korunduğu için hemiparezi YOKTUR',
    ],
    findingIds: ['cn3_palsy_diplopia', 'contra_rubral_tremor_ataxia'],
    regionIds: ['midbrain_tegmentum_l'],
    pathophysiology:
      'Süperior serebellar pedinkül mezensefalonda çaprazlaştıktan hemen sonra etkilendiği için ataksi kontralateral tarafta gelişir.',
    clinicalPearl: '3. KS + kontralateral ataksi (hemiparezi ve derin duyu kaybı olmadan) Claude sendromunu Weber ve Benedikt’ten ayırır.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'parinaud_syndrome',
    name: 'Parinaud Sendromu (Dorsal Mezensefalon / Pretektal)',
    eponym: 'Dorsal Mezensefalon Sendromu',
    arteryId: 'pca_l',
    arteryName: 'PCA Posterior Koroidal / Kuadrigeminal Dalları',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Mezensefalon',
    affectedStructures: [
      'Süperior kollikulus ve pretektal bölge',
      'Posterior komissür ve dikey bakış merkezleri (riMLF)',
    ],
    cardinalFindings: [
      'Bilateral yukarı bakış felci (vertikal sakkad kaybı)',
      'Işık-yakın disosiyasyonu (pupiller ışığa zayıf, yakına iyi kasılır)',
      'Yukarı bakış denemesinde konverjans-retraksiyon nistagmusu',
      'Patolojik göz kapağı retraksiyonu (Collier işareti)',
    ],
    findingIds: ['parinaud_upward_gaze'],
    regionIds: ['midbrain_dorsal'],
    pathophysiology:
      'Dorsal mezensefalon infarktı, pineal bölge kitle basısı veya hidrosefali sonucu posterior komissürdeki dikey bakış lifleri hasarlanır.',
    clinicalPearl: 'İnme dışı nedenlerde (özellikle gençlerde pineal tümör, multipl skleroz veya akut hidrosefali) mutlaka MR ile araştırılmalıdır.',
    severity: 'Yüksek',
  },
  {
    id: 'top_of_basilar_syndrome',
    name: 'Baziler Tepe (Top of the Basilar) Sendromu',
    eponym: 'Rostral Baziler Bifurkasyon Sendromu',
    arteryId: 'basilar',
    arteryName: 'Distal Baziler Arter / Bilateral P1',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Mezensefalon',
    affectedStructures: [
      'Rostral mezensefalon (retiküler aktive edici sistem, dikey bakış)',
      'Bilateral paramadyan talamus (Percheron alanı)',
      'Oksipital ve medial temporal korteks',
    ],
    cardinalFindings: [
      'Ani somnolans, hipersomni, deliryum veya koma',
      'Dikey bakış felci, pitoz ve pupil anormallikleri',
      'Görsel halüsinasyonlar (pedinküler halüsinozis), kortikal körlük veya hemianopsi',
      'Belirgin ekstremite felci olmadan ağır bilinç/davranış değişikliği',
    ],
    findingIds: ['parinaud_upward_gaze', 'cn3_palsy_diplopia', 'homonymous_hemianopia'],
    regionIds: ['midbrain_dorsal', 'midbrain_l', 'thalamus_l'],
    pathophysiology:
      'Baziler arterin distal çatallanma noktasına oturan kardiyoembolik trombüs aynı anda rostral mezensefalon, talamus ve PCA alanlarını tehdit eder.',
    clinicalPearl: 'Motor defisit silik olabildiğinden toksik/metabolik ensefalopati sanılabilir; acil BTA ve mekanik trombektomi hayat kurtarıcıdır.',
    severity: 'Kritik',
  },
  {
    id: 'basilar_syndrome',
    name: 'Baziler Arter Tıkanıklığı / Locked-in Sendromu',
    eponym: 'Bilateral Ventral Pontin Sendrom',
    arteryId: 'basilar',
    arteryName: 'Baziler Arter',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Pons',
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
    id: 'millard_gubler_syndrome',
    name: 'Millard-Gubler Sendromu (Ventral Kaudal Pons)',
    eponym: 'Ventral Pontin Çapraz Sendrom',
    arteryId: 'basilar',
    arteryName: 'Baziler Arter (Kaudal Paramadyan / Kısa Sirkumferensiyal)',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Pons',
    affectedStructures: [
      'Ventral kaudal pons kortikospinal yolu',
      'İpsilateral abdusens siniri (6. KS) fasikülleri',
      'İpsilateral fasiyal sinir (7. KS) çıkış lifleri',
    ],
    cardinalFindings: [
      'İpsilateral 6. KS felci (gözde dışa bakış kısıtlılığı ve yatay diplopi)',
      'İpsilateral periferik tip fasiyal paralizi (7. KS — alın dahil)',
      'Kontralateral kol ve bacakta hemiparezi',
      'İşitme (8. KS) ve bilinç korunmuştur',
    ],
    findingIds: ['ipsi_cn6_abducens', 'ipsi_facial_palsy_only', 'contra_face_arm_weakness'],
    regionIds: ['pons_caudal_ventral_l'],
    pathophysiology:
      'Kaudal ventral ponstan geçen 6. ve 7. kraniyal sinir fasikülleri ile henüz çaprazlaşmamış kortikospinal yol birlikte etkilenir.',
    clinicalPearl: 'Klasik pons çapraz sendromudur: İpsilateral 6. + 7. KS felci + kontralateral hemiparezi. Yatay bakış felci varsa Foville düşünülür.',
    severity: 'Yüksek',
  },
  {
    id: 'foville_syndrome',
    name: 'Foville Sendromu (İnferior Medial / Tegmental Pons)',
    eponym: 'İnferior Dorsal Pontin Sendrom',
    arteryId: 'basilar',
    arteryName: 'Baziler Arter (Paramadyan Pontin Perforanlar)',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Pons',
    affectedStructures: [
      'Paramedyan pontin retiküler formasyon (PPRF) / 6. KS çekirdeği',
      'İpsilateral 7. KS (fasiyal) çekirdek/lifleri',
      'Kortikospinal yol ve medial lemniskus',
    ],
    cardinalFindings: [
      'İpsilateral konjuge yatay bakış felci (gözler lezyondan uzağa, hemipareziye bakar)',
      'İpsilateral periferik tip 7. KS yüz felci',
      'Kontralateral hemiparezi (ve sıklıkla kontralateral derin duyu kaybı)',
    ],
    findingIds: ['ipsi_horizontal_gaze_palsy', 'ipsi_facial_palsy_only', 'contra_face_arm_weakness'],
    regionIds: ['pons_dorsal_tegmentum_l'],
    pathophysiology:
      'Tek başına 6. KS fasikülü yerine yatay bakış merkezi (PPRF / abdusens çekirdeği) tutulduğundan her iki gözde lezyon tarafına konjuge bakış kaybolur.',
    clinicalPearl: 'Klinik altın kural: Frontal lob inmesinde gözler lezyona, pons (Foville) inmesinde gözler felçli ekstremiteye (lezyondan uzağa) bakar.',
    severity: 'Yüksek',
  },
  {
    id: 'raymond_syndrome',
    name: 'Raymond Sendromu (Ventromedial Kaudal Pons)',
    eponym: 'Abdusens Alternan Hemiplejisi',
    arteryId: 'basilar',
    arteryName: 'Baziler Arter (Kaudal Paramadyan Dalları)',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Pons',
    affectedStructures: [
      'Ventromedial kaudal pons (kortikospinal yol)',
      'İpsilateral abdusens siniri (6. KS) fasikülleri (7. KS korunmuş)',
    ],
    cardinalFindings: [
      'İpsilateral 6. KS felci (abduksiyon kısıtlılığı ve yatay çift görme)',
      'Kontralateral hemiparezi (santral fasiyal parezi eşlik edebilir)',
      'İpsilateral periferik 7. KS yüz felci YOKTUR',
    ],
    findingIds: ['ipsi_cn6_abducens', 'contra_face_arm_weakness'],
    regionIds: ['pons_caudal_ventral_l'],
    pathophysiology:
      'Millard-Gubler lezyonunun daha küçük ve medial yerleşimli formudur; lateraldeki 7. KS liflerine uzanmaz.',
    clinicalPearl: 'İpsilateral 6. KS + kontralateral hemiparezi birlikteliğinde periferik yüz felcinin olmaması Raymond’ı Millard-Gubler’den ayırır.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'one_and_a_half_syndrome',
    name: 'Bir Buçuk (One-and-a-Half) Sendromu',
    eponym: 'Dorsal Pontin Tegmentum (PPRF + MLF) Sendromu',
    arteryId: 'basilar',
    arteryName: 'Baziler Arter (Dorsal Paramadyan Pontin Dalları)',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Pons',
    affectedStructures: [
      'İpsilateral PPRF veya 6. KS çekirdeği',
      'İpsilateral medial longitudinal fasikül (MLF)',
      '7. KS genusu tutulursa "Sekiz Buçuk (8.5) Sendromu"',
    ],
    cardinalFindings: [
      'İpsilateral tam konjuge yatay bakış felci ("Bir")',
      'Karşı tarafa bakışta ipsilateral gözde adduksiyon kaybı / INO ("Buçuk")',
      'Tek korunan yatay hareket: Kontralateral gözün dışa bakışı (abduksiyon nistagmusuyla)',
      'Dikey göz hareketleri ve konverjans genellikle korunur',
    ],
    findingIds: ['one_and_a_half_syndrome', 'ipsi_horizontal_gaze_palsy'],
    regionIds: ['pons_dorsal_tegmentum_l'],
    pathophysiology:
      'Dorsal pontin tegmentumdaki tek taraflı küçük bir infarkt veya demiyelinizan plak hem yatay bakış merkezini hem de aynı taraf MLF’yi kesintiye uğratır.',
    clinicalPearl: 'Aynı lezyon komşu 7. KS fasikülünü de tutarsa (1.5 + 7 = 8.5) "Sekiz Buçuk Sendromu" adını alır.',
    severity: 'Orta-Yüksek',
  },
  {
    id: 'aica_syndrome',
    name: 'Lateral Pontin (AICA) Sendromu',
    eponym: 'Marie-Foix / AICA Sendromu',
    arteryId: 'aica_l',
    arteryName: 'Sol Anterior İnferior Serebellar Arter',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Pons',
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
    id: 'dejerine_syndrome',
    name: 'Dejerine Sendromu (Medial Medüller Sendrom)',
    eponym: 'Anterior Spinal Arter / Medial Bulber Sendrom',
    arteryId: 'va_l',
    arteryName: 'Anterior Spinal Arter (ASA) / Vertebral Arter Paramadyan',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Medulla',
    affectedStructures: [
      'İpsilateral hipoglossal sinir (12. KS) çekirdek ve lifleri',
      'Medüller piramit (kortikospinal yol)',
      'Medial lemniskus (vibrasyon ve propriyosepsiyon)',
    ],
    cardinalFindings: [
      'İpsilateral 12. KS felci — dil dışarı çıkarıldığında lezyon tarafına sapar',
      'Kontralateral yüzün korunduğu kol ve bacak hemiparezisi',
      'Kontralateral vibrasyon ve pozisyon (derin duyu) kaybı',
      'Ağrı-ısı duyusu, yutma ve Horner bulguları genellikle KORUNUR',
    ],
    findingIds: ['ipsi_cn12_tongue', 'contra_body_hemiparesis_face_spared', 'contra_vib_prop_loss'],
    regionIds: ['medulla_medial_l'],
    pathophysiology:
      'Vertebral arter veya anterior spinal arterin paramadyan medüller dallarının tıkanması sonucu medulladaki medial üçlü (12. KS + piramit + medial lemniskus) hasarlanır.',
    clinicalPearl: 'Wallenberg sendromunun tam anatomik ayna görüntüsüdür: Lateral medullada hemiparezi yokken, medial medullada (Dejerine) yüz korunmuş hemiparezi + dil deviasyonu vardır.',
    severity: 'Yüksek',
  },
  {
    id: 'wallenberg_syndrome',
    name: 'Wallenberg (Lateral Medüller) Sendromu',
    eponym: 'PICA Sendromu',
    arteryId: 'pica_l',
    arteryName: 'Sol PICA / Vertebral Arter',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Medulla',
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
    id: 'babinski_nageotte_syndrome',
    name: 'Babinski-Nageotte Sendromu (Hemimedüller Sendrom)',
    eponym: 'Kombine Medial + Lateral Medüller Sendrom',
    arteryId: 'va_l',
    arteryName: 'İntrakraniyal Vertebral Arter (PICA + ASA Dalları)',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Medulla',
    affectedStructures: [
      'Lateral medulla (Wallenberg yapıları: 9-10. KS, sempatik, spinotalamik, pedinkül)',
      'Medial medulla (kortikospinal yol ve medial lemniskus)',
    ],
    cardinalFindings: [
      'Wallenberg bulguları (ipsilateral Horner, ataksi, disfaji, çapraz ağrı-ısı kaybı)',
      'EK OLARAK kontralateral kol-bacak hemiparezisi (piramidal tutulum)',
      'Kontralateral derin duyu (vibrasyon/pozisyon) kaybı',
      '12. KS de eklenirse tam hemimedüller (Reinhold) sendrom gelişir',
    ],
    findingIds: ['ipsi_horner', 'crossed_pain_temp', 'ipsi_ataxia_vertigo', 'contra_body_hemiparesis_face_spared'],
    regionIds: ['medulla_lat_l', 'medulla_medial_l'],
    pathophysiology:
      'İntrakraniyal vertebral arterin hem lateral (PICA) hem de medial (ASA) medüller beslenmeyi birlikte bozması sonucu aynı medulla yarısında kombine infarkt gelişir.',
    clinicalPearl: 'Wallenberg tablosuna kontralateral hemiparezi eşlik ediyorsa medullada hemimedüller tutulum (Babinski-Nageotte) ve vertebral arter diseksiyonu akla gelmelidir.',
    severity: 'Kritik',
  },
  {
    id: 'sca_syndrome',
    name: 'Süperior Serebellar Arter (SCA) Sendromu',
    arteryId: 'sca_l',
    arteryName: 'Sol Süperior Serebellar Arter',
    circulation: 'posterior',
    circulationLabel: 'Arka Dolaşım',
    brainstemLevel: 'Serebellum',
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

      // Resolve the most specific syndrome matching this region and the selected findings
      const candidateSyndromes = VASCULAR_SYNDROMES.filter(
        (s) => s.regionIds.includes(region.id) || s.arteryId === artery.id,
      );
      let bestSyndrome =
        (region.syndromeId ? syndromeById.get(region.syndromeId) : undefined) ??
        syndromeById.get(artery.syndromeId);
      let bestSynScore = -1;
      for (const syn of candidateSyndromes) {
        const synFindingHits = syn.findingIds.filter((fid) =>
          selectedFindingIds.includes(fid),
        ).length;
        const regionHitBonus = syn.regionIds.includes(region.id) ? 1.5 : 0;
        const precisionBonus =
          synFindingHits > 0 ? synFindingHits / Math.max(syn.findingIds.length, 1) : 0;
        const synScore = synFindingHits * 3 + regionHitBonus + precisionBonus;
        if (synFindingHits > 0 && synScore > bestSynScore) {
          bestSynScore = synScore;
          bestSyndrome = syn;
        }
      }

      scored.push({
        region,
        artery,
        syndrome: bestSyndrome,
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
