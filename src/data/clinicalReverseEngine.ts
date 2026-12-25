import {
  ARTERIES,
  ArteryDefinition,
  ArteryId,
  TerritoryId,
  VASCULAR_SYNDROMES,
  VascularSyndrome,
} from './neurovascularData';
import {
  AXIAL_SLICE_LEVELS,
  AxialSliceLevel,
  AxialSliceLevelId,
  CulpritArteryInfo,
  SLICE_LESION_ZONES,
  SliceLesionZone,
  getZoneCulpritArtery,
  resolveMultiZoneOcclusion,
} from './neuroimagingData';

export type SidePreference = 'auto' | 'Sol' | 'Sağ';

export type BedsideSignCategory =
  | 'Motor'
  | 'Göz & Pupil'
  | 'Yüz & Kraniyal'
  | 'Duyu'
  | 'Görme Alanı'
  | 'Konuşma & Dil'
  | 'Denge & Bilinç';

export type SignLateralization = 'none' | 'side' | 'direction' | 'eye' | 'field';

export interface BedsideExamSign {
  id: string;
  label: string;
  shortLabel: string;
  detail: string;
  category: BedsideSignCategory;
  lateralization: SignLateralization;
  /** Default localizing specificity weight (1–5) */
  weight: number;
  /** Optional custom left/right button labels */
  leftOptionLabel?: string;
  rightOptionLabel?: string;
}

/**
 * Pure, atomic bedside neurological examination signs — zero syndrome names,
 * zero artery spoilers, and direct patient-side selection (Sol / Sağ).
 */
export const BEDSIDE_EXAM_SIGNS: BedsideExamSign[] = [
  // ===================== MOTOR =====================
  {
    id: 'arm_weakness',
    label: 'Kol felci / güçsüzlüğü',
    shortLabel: 'Kol felci',
    detail: 'Üst ekstremitede kuvvet kaybı veya kolun düşmesi',
    category: 'Motor',
    lateralization: 'side',
    weight: 2.6,
  },
  {
    id: 'leg_weakness',
    label: 'Bacak felci / güçsüzlüğü',
    shortLabel: 'Bacak felci',
    detail: 'Alt ekstremitede kuvvet kaybı veya yürürken sürükleme',
    category: 'Motor',
    lateralization: 'side',
    weight: 2.8,
  },
  {
    id: 'hand_clumsiness',
    label: 'Elde ince motor beceriksizlik',
    shortLabel: 'Beceriksiz el',
    detail: 'Yazı yazma, düğme ilikleme ve ince parmak hareketlerinde zorlanma',
    category: 'Motor',
    lateralization: 'side',
    weight: 3.6,
  },
  {
    id: 'quadriplegia',
    label: 'Dört ekstremitede felç (kuadripleji)',
    shortLabel: 'Kuadripleji',
    detail: 'Her iki kol ve bacakta ağır hareket kaybı',
    category: 'Motor',
    lateralization: 'none',
    weight: 5.0,
  },
  {
    id: 'limb_ataxia',
    label: 'Kol-bacakta ataksi (parmak-burun bozukluğu)',
    shortLabel: 'Ekstremite ataksisi',
    detail: 'Hedefi bulamama (dismetri) ve koordinasyon bozukluğu',
    category: 'Motor',
    lateralization: 'side',
    weight: 3.4,
  },
  {
    id: 'tremor_coarse',
    label: 'Kaba tremor (istirahat / harekette artan)',
    shortLabel: 'Kaba tremor',
    detail: 'Ekstremitede belirgin, kaba ve harekette şiddetlenen titreme',
    category: 'Motor',
    lateralization: 'side',
    weight: 4.5,
  },

  // ===================== GÖZ & PUPİL =====================
  {
    id: 'horizontal_gaze_limit',
    label: 'Yatay bakışta kısıtlılık',
    shortLabel: 'Yatay bakış kısıtlılığı',
    detail: 'Her iki gözün birlikte bir yana dönememesi',
    category: 'Göz & Pupil',
    lateralization: 'direction',
    leftOptionLabel: 'Sola',
    rightOptionLabel: 'Sağa',
    weight: 4.2,
  },
  {
    id: 'gaze_deviation',
    label: 'Gözlerin istirahatte bir yana sapması',
    shortLabel: 'Göz sapması',
    detail: 'Her iki gözün kendiliğinden bir tarafa çevrili durması',
    category: 'Göz & Pupil',
    lateralization: 'direction',
    leftOptionLabel: 'Sola',
    rightOptionLabel: 'Sağa',
    weight: 3.8,
  },
  {
    id: 'eye_abduction_limit',
    label: 'Tek gözde dışa bakış kısıtlılığı',
    shortLabel: 'Dışa bakış kısıtlılığı',
    detail: 'Tek gözün şakak yönüne (abduksiyon) dönememesi',
    category: 'Göz & Pupil',
    lateralization: 'eye',
    leftOptionLabel: 'Sol Göz',
    rightOptionLabel: 'Sağ Göz',
    weight: 4.6,
  },
  {
    id: 'eye_adduction_limit',
    label: 'Tek gözde içe bakış kısıtlılığı',
    shortLabel: 'İçe bakış kısıtlılığı',
    detail: 'Tek gözün burun yönüne (adduksiyon) dönememesi',
    category: 'Göz & Pupil',
    lateralization: 'eye',
    leftOptionLabel: 'Sol Göz',
    rightOptionLabel: 'Sağ Göz',
    weight: 4.2,
  },
  {
    id: 'upward_gaze_limit',
    label: 'Yukarı bakışta kısıtlılık',
    shortLabel: 'Yukarı bakış kısıtlılığı',
    detail: 'Her iki gözün yukarı yönlü bakışında kısıtlanma',
    category: 'Göz & Pupil',
    lateralization: 'none',
    weight: 4.8,
  },
  {
    id: 'ptosis',
    label: 'Göz kapağında düşüklük (pitoz)',
    shortLabel: 'Pitoz',
    detail: 'Üst göz kapağının düşük durması',
    category: 'Göz & Pupil',
    lateralization: 'eye',
    leftOptionLabel: 'Sol Göz',
    rightOptionLabel: 'Sağ Göz',
    weight: 3.8,
  },
  {
    id: 'light_reflex_loss',
    label: 'Işık refleksi kaybı / pupil büyümesi (midriyazis)',
    shortLabel: 'Işık refleksi kaybı',
    detail: 'Göz bebeğinin ışığa yanıt vermemesi veya geniş kalması',
    category: 'Göz & Pupil',
    lateralization: 'eye',
    leftOptionLabel: 'Sol Göz',
    rightOptionLabel: 'Sağ Göz',
    weight: 4.6,
  },
  {
    id: 'miosis',
    label: 'Pupilde küçülme (miyozis)',
    shortLabel: 'Miyozis',
    detail: 'Tek taraflı göz bebeğinin diğer göze göre belirgin küçük olması',
    category: 'Göz & Pupil',
    lateralization: 'eye',
    leftOptionLabel: 'Sol Göz',
    rightOptionLabel: 'Sağ Göz',
    weight: 4.2,
  },
  {
    id: 'pinpoint_pupils',
    label: 'Her iki pupilde toplu iğne başı küçülme',
    shortLabel: 'Pin-point pupiller',
    detail: 'Bilateral ileri derecede dar ve ışığa çok zayıf yanıtlı pupiller',
    category: 'Göz & Pupil',
    lateralization: 'none',
    weight: 5.0,
  },
  {
    id: 'light_near_dissoc',
    label: 'Işığa yanıtsız, yakına yanıtlı pupil',
    shortLabel: 'Işık-yakın ayrışması',
    detail: 'Işık refleksi kayıpken yakına bakışta pupillerin küçülmesi',
    category: 'Göz & Pupil',
    lateralization: 'none',
    weight: 4.8,
  },
  {
    id: 'diplopia',
    label: 'Çift görme (diplopi)',
    shortLabel: 'Çift görme',
    detail: 'İki göz açıkken nesnelerin çift görülmesi',
    category: 'Göz & Pupil',
    lateralization: 'none',
    weight: 2.4,
  },

  // ===================== YÜZ & KRANİYAL =====================
  {
    id: 'central_facial',
    label: 'Santral yüz felci',
    shortLabel: 'Santral yüz felci',
    detail: 'Alın kırıştırma korunmuş, yalnızca alt yüzde / ağız köşesinde sarkma',
    category: 'Yüz & Kraniyal',
    lateralization: 'side',
    weight: 2.8,
  },
  {
    id: 'peripheral_facial',
    label: 'Periferik yüz felci',
    shortLabel: 'Periferik yüz felci',
    detail: 'Alın kırıştıramama, gözü tam kapatamama ve ağız köşesinde sarkma',
    category: 'Yüz & Kraniyal',
    lateralization: 'side',
    weight: 4.4,
  },
  {
    id: 'tongue_deviation',
    label: 'Dilin dışarı çıkarıldığında sapması',
    shortLabel: 'Dil sapması',
    detail: 'Dil öne uzatıldığında orta hattan bir yana doğru eğilmesi',
    category: 'Yüz & Kraniyal',
    lateralization: 'direction',
    leftOptionLabel: 'Sola',
    rightOptionLabel: 'Sağa',
    weight: 4.8,
  },
  {
    id: 'dysphagia',
    label: 'Yutma güçlüğü (disfaji)',
    shortLabel: 'Yutma güçlüğü',
    detail: 'Sıvı veya katı yutmada takılma, genze kaçma veya öksürük',
    category: 'Yüz & Kraniyal',
    lateralization: 'none',
    weight: 3.4,
  },
  {
    id: 'hoarseness_gag',
    label: 'Ses kısıklığı / öğürme refleksi kaybı',
    shortLabel: 'Ses kısıklığı',
    detail: 'Kısık veya nazone ses, yumuşak damakta tek taraflı düşüklük',
    category: 'Yüz & Kraniyal',
    lateralization: 'none',
    weight: 4.2,
  },
  {
    id: 'hearing_loss',
    label: 'Ani işitme kaybı / kulak çınlaması',
    shortLabel: 'Ani işitme kaybı',
    detail: 'Tek kulakta ani gelişen işitme azalması veya çınlama',
    category: 'Yüz & Kraniyal',
    lateralization: 'side',
    weight: 4.8,
  },
  {
    id: 'facial_anhidrosis',
    label: 'Yüz yarısında terleme azlığı',
    shortLabel: 'Yüzde terleme kaybı',
    detail: 'Yüzün bir yarısında belirgin kuruluk ve terleme azalması',
    category: 'Yüz & Kraniyal',
    lateralization: 'side',
    weight: 4.2,
  },
  {
    id: 'hiccups',
    label: 'İnatçı hıçkırık',
    shortLabel: 'İnatçı hıçkırık',
    detail: 'Geçmeyen, tekrarlayıcı hıçkırık nöbetleri',
    category: 'Yüz & Kraniyal',
    lateralization: 'none',
    weight: 3.8,
  },

  // ===================== DUYU =====================
  {
    id: 'face_pain_temp_loss',
    label: 'Yüzde ağrı-ısı duyusu kaybı',
    shortLabel: 'Yüzde ağrı-ısı kaybı',
    detail: 'Yüzün bir yarısında sıcak-soğuk veya iğne duyusunda azalma',
    category: 'Duyu',
    lateralization: 'side',
    weight: 4.2,
  },
  {
    id: 'body_pain_temp_loss',
    label: 'Gövde / ekstremitede ağrı-ısı kaybı',
    shortLabel: 'Gövdede ağrı-ısı kaybı',
    detail: 'Gövde, kol ve bacakta ağrı-sıcaklık duyusunda azalma',
    category: 'Duyu',
    lateralization: 'side',
    weight: 3.8,
  },
  {
    id: 'face_arm_touch_loss',
    label: 'Yüz-kolda dokunma / uyuşma',
    shortLabel: 'Yüz-kol uyuşması',
    detail: 'Yüz ve üst ekstremitede dokunma azalması veya karıncalanma',
    category: 'Duyu',
    lateralization: 'side',
    weight: 3.0,
  },
  {
    id: 'hemisensory_complete',
    label: 'Tüm vücut yarısında tam duyu kaybı',
    shortLabel: 'Tam yarı duyu kaybı',
    detail: 'Yüz, kol ve bacakta tüm duyu modalitelerinde belirgin azalma',
    category: 'Duyu',
    lateralization: 'side',
    weight: 4.0,
  },
  {
    id: 'deep_sensory_loss',
    label: 'Derin duyu (pozisyon / vibrasyon) kaybı',
    shortLabel: 'Derin duyu kaybı',
    detail: 'Eklem pozisyon ve titreşim algısının kaybolması',
    category: 'Duyu',
    lateralization: 'side',
    weight: 3.8,
  },

  // ===================== GÖRME ALANI =====================
  {
    id: 'hemianopia',
    label: 'Görme alanı yarısında kayıp (hemianopsi)',
    shortLabel: 'Görme alanı kaybı',
    detail: 'Her iki gözde aynı taraf görme yarı alanının kaybı',
    category: 'Görme Alanı',
    lateralization: 'field',
    leftOptionLabel: 'Sol Alan',
    rightOptionLabel: 'Sağ Alan',
    weight: 4.0,
  },
  {
    id: 'upper_quadrantanopia',
    label: 'Üst kadran görme kaybı',
    shortLabel: 'Üst kadran kaybı',
    detail: 'Görme alanının yalnızca üst çeyreğinde defekt',
    category: 'Görme Alanı',
    lateralization: 'field',
    leftOptionLabel: 'Sol Üst',
    rightOptionLabel: 'Sağ Üst',
    weight: 4.4,
  },
  {
    id: 'monocular_vision_loss',
    label: 'Tek gözde ani / geçici görme kaybı',
    shortLabel: 'Tek göz görme kaybı',
    detail: 'Yalnız bir gözde perde inmesi tarzında ağrısız görme kaybı',
    category: 'Görme Alanı',
    lateralization: 'eye',
    leftOptionLabel: 'Sol Göz',
    rightOptionLabel: 'Sağ Göz',
    weight: 4.8,
  },
  {
    id: 'bilateral_vision_loss',
    label: 'Çift taraflı görme kaybı / nesne tanıyamama',
    shortLabel: 'Bilateral görme kaybı',
    detail: 'Her iki görme alanında görme kaybı veya görsel tanıma güçlüğü',
    category: 'Görme Alanı',
    lateralization: 'none',
    weight: 4.2,
  },

  // ===================== KONUŞMA & DİL =====================
  {
    id: 'nonfluent_speech',
    label: 'Konuşma tutukluğu / kelime bulamama (anlama korunmuş)',
    shortLabel: 'Tutuk konuşma',
    detail: 'Konuşma akıcılığı bozulmuş ve eforlu, ancak söyleneni anlama korunmuş',
    category: 'Konuşma & Dil',
    lateralization: 'none',
    weight: 4.8,
  },
  {
    id: 'comprehension_loss',
    label: 'Söyleneni anlamama / anlamsız akıcı konuşma',
    shortLabel: 'Anlama bozukluğu',
    detail: 'Akıcı ama anlamsız kelimeler, sözel komutları anlamada ağır güçlük',
    category: 'Konuşma & Dil',
    lateralization: 'none',
    weight: 4.8,
  },
  {
    id: 'dysarthria',
    label: 'Konuşmada pelteklik (dizartri)',
    shortLabel: 'Peltek konuşma',
    detail: 'Kelime seçimi ve anlama normal ancak telaffuz bozuk',
    category: 'Konuşma & Dil',
    lateralization: 'none',
    weight: 2.5,
  },
  {
    id: 'alexia_only',
    label: 'Okuyamama (yazma korunmuş)',
    shortLabel: 'Okuyamama',
    detail: 'Düzgün yazabilmesine rağmen kendi yazdığını okuyamama',
    category: 'Konuşma & Dil',
    lateralization: 'none',
    weight: 5.0,
  },
  {
    id: 'agraphia_acalculia',
    label: 'Yazma-hesaplama güçlüğü / sağ-sol karışıklığı',
    shortLabel: 'Yazma-hesaplama güçlüğü',
    detail: 'Yazma, basit hesaplama veya sağ-sol ayrımında belirgin güçlük',
    category: 'Konuşma & Dil',
    lateralization: 'none',
    weight: 4.8,
  },

  // ===================== DENGE & BİLİNÇ =====================
  {
    id: 'vertigo_nausea',
    label: 'Baş dönmesi (vertigo) / bulantı-kusma',
    shortLabel: 'Baş dönmesi / kusma',
    detail: 'Ani başlayan dönme hissi, bulantı ve şiddetli kusma',
    category: 'Denge & Bilinç',
    lateralization: 'none',
    weight: 2.8,
  },
  {
    id: 'gait_instability',
    label: 'Yürüyüş / gövde dengesizliği',
    shortLabel: 'Yürüyüş dengesizliği',
    detail: 'Geniş tabanlı dengesiz yürüyüş veya otururken bir yana yıkılma',
    category: 'Denge & Bilinç',
    lateralization: 'none',
    weight: 2.8,
  },
  {
    id: 'spatial_neglect',
    label: 'Bir yarıyı ihmal etme (neglekt)',
    shortLabel: 'Yarı alan ihmali',
    detail: 'Çevrenin veya vücudun bir yarısını fark etmeme, o tarafa bakmama',
    category: 'Denge & Bilinç',
    lateralization: 'side',
    leftOptionLabel: 'Sol Yarı',
    rightOptionLabel: 'Sağ Yarı',
    weight: 4.8,
  },
  {
    id: 'urinary_incontinence',
    label: 'Yeni gelişen idrar kaçırma',
    shortLabel: 'İdrar kaçırma',
    detail: 'İstemli mesane kontrolünde yeni başlayan kayıp',
    category: 'Denge & Bilinç',
    lateralization: 'none',
    weight: 3.4,
  },
  {
    id: 'abulia_apathy',
    label: 'Durgunluk / konuşma-hareket başlatamama',
    shortLabel: 'Durgunluk / abuli',
    detail: 'Belirgin isteksizlik, donukluk ve spontan hareket başlatmada azalma',
    category: 'Denge & Bilinç',
    lateralization: 'none',
    weight: 4.0,
  },
  {
    id: 'acute_amnesia',
    label: 'Ani yeni bellek kaybı',
    shortLabel: 'Ani bellek kaybı',
    detail: 'Yeni bilgileri kaydedememe ve yakın olayları hızla unutma',
    category: 'Denge & Bilinç',
    lateralization: 'none',
    weight: 4.0,
  },
  {
    id: 'somnolence_confusion',
    label: 'Ani uyku hali / bilinç bulanıklığı',
    shortLabel: 'Uyku hali / bilinç kaybı',
    detail: 'Ani somnolans, dalgalanmalı bilinç veya uyanıklıkta düşme',
    category: 'Denge & Bilinç',
    lateralization: 'none',
    weight: 3.8,
  },
  {
    id: 'visual_hallucinations',
    label: 'Canlı görsel halüsinasyonlar',
    shortLabel: 'Görsel halüsinasyon',
    detail: 'Renkli, hareketli ve ayrıntılı görsel varsanılar',
    category: 'Denge & Bilinç',
    lateralization: 'none',
    weight: 4.8,
  },
];

const SIGN_BY_ID = new Map(BEDSIDE_EXAM_SIGNS.map((s) => [s.id, s]));

export function parseAtomicSignId(rawId: string): {
  baseId: string;
  sideTag: 'L' | 'R' | null;
} {
  if (rawId.endsWith(':L')) return { baseId: rawId.slice(0, -2), sideTag: 'L' };
  if (rawId.endsWith(':R')) return { baseId: rawId.slice(0, -2), sideTag: 'R' };
  return { baseId: rawId, sideTag: null };
}

export function formatAtomicSignLabel(rawId: string, short = false): string {
  const { baseId, sideTag } = parseAtomicSignId(rawId);
  const sign = SIGN_BY_ID.get(baseId);
  if (!sign) return rawId;
  const text = short ? sign.shortLabel : sign.label;
  if (!sideTag) return text;
  const prefix =
    sideTag === 'L'
      ? (sign.leftOptionLabel ?? 'Sol')
      : (sign.rightOptionLabel ?? 'Sağ');
  return `${prefix} · ${text}`;
}

/**
 * Translates legacy syndromic findingIds (used in VascularSyndromesAtlas / MR links)
 * into their constituent atomic bedside exam signs.
 */
const LEGACY_TO_ATOMIC_MAP: Record<string, string[]> = {
  contra_face_arm_weakness: ['arm_weakness:R', 'central_facial:R'],
  contra_leg_weakness: ['leg_weakness:R'],
  pure_motor_hemiparesis: ['arm_weakness:R', 'leg_weakness:R', 'central_facial:R'],
  sensorimotor_hemiparesis_hemianesthesia: ['arm_weakness:R', 'leg_weakness:R', 'hemisensory_complete:R'],
  ataxic_hemiparesis: ['leg_weakness:R', 'limb_ataxia:R'],
  dysarthria_clumsy_hand: ['dysarthria', 'hand_clumsiness:R', 'central_facial:R'],
  quadriplegia_locked_in: ['quadriplegia', 'dysarthria'],
  broca_aphasia: ['nonfluent_speech'],
  wernicke_aphasia: ['comprehension_loss'],
  global_aphasia: ['nonfluent_speech', 'comprehension_loss'],
  transcortical_motor_aphasia: ['nonfluent_speech', 'abulia_apathy'],
  alexia_without_agraphia: ['alexia_only'],
  homonymous_hemianopia: ['hemianopia:R'],
  quadrantanopia_sup: ['upper_quadrantanopia:R'],
  gaze_deviation: ['gaze_deviation:L', 'horizontal_gaze_limit:R'],
  contra_face_arm_sensory: ['face_arm_touch_loss:R'],
  pure_sensory_thalamic: ['hemisensory_complete:R'],
  crossed_pain_temp: ['face_pain_temp_loss:L', 'body_pain_temp_loss:R'],
  dysarthria_dysphagia: ['dysphagia', 'hoarseness_gag'],
  ipsi_horner: ['ptosis:L', 'miosis:L'],
  cn3_palsy_diplopia: ['ptosis:L', 'light_reflex_loss:L', 'eye_adduction_limit:L', 'diplopia'],
  ipsi_facial_hearing: ['peripheral_facial:L', 'hearing_loss:L'],
  ipsi_ataxia_vertigo: ['limb_ataxia:L', 'vertigo_nausea'],
  hemineglect_l: ['spatial_neglect:L'],
  abulia_personality: ['abulia_apathy'],
  urinary_incontinence: ['urinary_incontinence'],
  gerstmann_syndrome: ['agraphia_acalculia'],
  contra_rubral_tremor_ataxia: ['tremor_coarse:R', 'limb_ataxia:R'],
  parinaud_upward_gaze: ['upward_gaze_limit', 'light_near_dissoc'],
  ipsi_cn6_abducens: ['eye_abduction_limit:L', 'diplopia'],
  ipsi_facial_palsy_only: ['peripheral_facial:L'],
  ipsi_horizontal_gaze_palsy: ['horizontal_gaze_limit:L', 'gaze_deviation:R'],
  one_and_a_half_syndrome: ['horizontal_gaze_limit:L', 'eye_adduction_limit:L'],
  ipsi_cn12_tongue: ['tongue_deviation:L'],
  contra_vib_prop_loss: ['deep_sensory_loss:R'],
  contra_body_hemiparesis_face_spared: ['arm_weakness:R', 'leg_weakness:R'],
  amaurosis_fugax: ['monocular_vision_loss:L'],
  visual_agnosia_cortical_blindness: ['bilateral_vision_loss'],
  amnesia_hippocampal: ['acute_amnesia'],
  somnolence_coma: ['somnolence_confusion'],
  peduncular_hallucinosis: ['visual_hallucinations'],
  pinpoint_pupils_gaze: ['pinpoint_pupils', 'horizontal_gaze_limit:L', 'horizontal_gaze_limit:R'],
  intractable_hiccups: ['hiccups', 'vertigo_nausea'],
  cerebellar_dysarthria_gait: ['dysarthria', 'gait_instability'],
};

export function normalizeToAtomicSignIds(rawIds: string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const id of rawIds) {
    const { baseId } = parseAtomicSignId(id);
    if (SIGN_BY_ID.has(baseId)) {
      if (!seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
      continue;
    }
    const mapped = LEGACY_TO_ATOMIC_MAP[id];
    if (mapped) {
      for (const m of mapped) {
        if (!seen.has(m)) {
          seen.add(m);
          out.push(m);
        }
      }
    }
  }
  return out;
}

type RelativeSide = 'ipsi' | 'contra' | 'any' | 'both' | 'L' | 'R';

interface SignSpec {
  signId: string;
  rel: RelativeSide;
  /** Optional relative importance boost (default 1.0) */
  boost?: number;
}

interface AtomicDiagnosticProfile {
  id: string;
  syndromeId: string;
  leftZoneId: string;
  rightZoneId: string;
  leftAllZoneIds: string[];
  rightAllZoneIds: string[];
  fixedSide?: 'Sol' | 'Sağ' | 'Orta Hat';
  leftArteryId?: ArteryId;
  rightArteryId?: ArteryId;
  /** Slight clinical prevalence prior (0..1) so ties break sensibly toward common stroke territories */
  prior: number;
  coreSpecs: SignSpec[];
  supportiveSpecs: SignSpec[];
  contraSpecs?: SignSpec[];
  titleTemplate: string;
}

const ATOMIC_PROFILES: AtomicDiagnosticProfile[] = [
  // ================= ANTERIOR CIRCULATION =================
  {
    id: 'mca_sup',
    syndromeId: 'mca_sup_syndrome',
    leftZoneId: 'cr_mca_sup_l',
    rightZoneId: 'cr_mca_sup_r',
    leftAllZoneIds: ['hc_mca_sup_l', 'cs_mca_sup_l', 'cr_mca_sup_l', 'tc_mca_sup_l'],
    rightAllZoneIds: ['hc_mca_sup_r', 'cs_mca_sup_r', 'cr_mca_sup_r', 'tc_mca_sup_r'],
    prior: 0.9,
    coreSpecs: [
      { signId: 'arm_weakness', rel: 'contra', boost: 1.25 },
      { signId: 'central_facial', rel: 'contra', boost: 1.25 },
      { signId: 'face_arm_touch_loss', rel: 'contra' },
      { signId: 'gaze_deviation', rel: 'ipsi', boost: 1.15 },
      { signId: 'horizontal_gaze_limit', rel: 'contra', boost: 1.15 },
      { signId: 'nonfluent_speech', rel: 'L', boost: 1.4 },
    ],
    supportiveSpecs: [
      { signId: 'dysarthria', rel: 'any' },
      { signId: 'hand_clumsiness', rel: 'contra' },
    ],
    contraSpecs: [
      { signId: 'comprehension_loss', rel: 'any' },
      { signId: 'upper_quadrantanopia', rel: 'contra' },
      { signId: 'peripheral_facial', rel: 'ipsi' },
      { signId: 'eye_abduction_limit', rel: 'ipsi' },
      { signId: 'light_reflex_loss', rel: 'ipsi' },
      { signId: 'tongue_deviation', rel: 'ipsi' },
      { signId: 'miosis', rel: 'ipsi' },
    ],
    titleTemplate: '{side} MCA Süperior Divizyon (Frontal / Presentral Korteks)',
  },
  {
    id: 'mca_inf',
    syndromeId: 'mca_inf_syndrome',
    leftZoneId: 'tc_mca_inf_l',
    rightZoneId: 'tc_mca_inf_r',
    leftAllZoneIds: ['hc_mca_inf_l', 'cs_mca_inf_l', 'cr_mca_inf_l', 'tc_mca_inf_l', 'tb_mca_inf_l'],
    rightAllZoneIds: ['hc_mca_inf_r', 'cs_mca_inf_r', 'cr_mca_inf_r', 'tc_mca_inf_r', 'tb_mca_inf_r'],
    prior: 0.85,
    coreSpecs: [
      { signId: 'comprehension_loss', rel: 'L', boost: 1.45 },
      { signId: 'upper_quadrantanopia', rel: 'contra', boost: 1.3 },
      { signId: 'agraphia_acalculia', rel: 'L', boost: 1.3 },
      { signId: 'spatial_neglect', rel: 'R', boost: 1.35 },
    ],
    supportiveSpecs: [
      { signId: 'hemianopia', rel: 'contra' },
      { signId: 'face_arm_touch_loss', rel: 'contra' },
    ],
    contraSpecs: [
      { signId: 'arm_weakness', rel: 'contra' },
      { signId: 'nonfluent_speech', rel: 'any' },
      { signId: 'peripheral_facial', rel: 'ipsi' },
    ],
    titleTemplate: '{side} MCA İnferior Divizyon (Temporal / Parietal Korteks)',
  },
  {
    id: 'mca_m1',
    syndromeId: 'mca_m1_syndrome',
    leftZoneId: 'bg_mca_full_l',
    rightZoneId: 'bg_mca_full_r',
    leftAllZoneIds: ['bg_mca_full_l', 'bg_lsa_l', 'cr_mca_sup_l', 'tc_mca_inf_l', 'tb_mca_m1_l'],
    rightAllZoneIds: ['bg_mca_full_r', 'bg_lsa_r', 'cr_mca_sup_r', 'tc_mca_inf_r', 'tb_mca_m1_r'],
    leftArteryId: 'mca_m1_l',
    rightArteryId: 'mca_m1_r',
    prior: 0.78,
    coreSpecs: [
      { signId: 'arm_weakness', rel: 'contra', boost: 1.15 },
      { signId: 'central_facial', rel: 'contra', boost: 1.15 },
      { signId: 'leg_weakness', rel: 'contra', boost: 0.9 },
      { signId: 'nonfluent_speech', rel: 'L', boost: 1.25 },
      { signId: 'comprehension_loss', rel: 'L', boost: 1.25 },
      { signId: 'spatial_neglect', rel: 'R', boost: 1.25 },
      { signId: 'gaze_deviation', rel: 'ipsi', boost: 1.15 },
      { signId: 'horizontal_gaze_limit', rel: 'contra', boost: 1.15 },
      { signId: 'hemianopia', rel: 'contra', boost: 1.1 },
      { signId: 'hemisensory_complete', rel: 'contra' },
    ],
    supportiveSpecs: [
      { signId: 'face_arm_touch_loss', rel: 'contra' },
      { signId: 'dysarthria', rel: 'any' },
      { signId: 'upper_quadrantanopia', rel: 'contra' },
    ],
    contraSpecs: [
      { signId: 'peripheral_facial', rel: 'ipsi' },
      { signId: 'eye_abduction_limit', rel: 'ipsi' },
      { signId: 'light_reflex_loss', rel: 'ipsi' },
      { signId: 'tongue_deviation', rel: 'ipsi' },
      { signId: 'miosis', rel: 'ipsi' },
      { signId: 'hearing_loss', rel: 'ipsi' },
    ],
    titleTemplate: '{side} MCA M1 Kök (Kortikal + Derin Lentikülostriat)',
  },
  {
    id: 'mca_r_neglect',
    syndromeId: 'mca_r_syndrome',
    leftZoneId: 'bg_mca_full_r',
    rightZoneId: 'bg_mca_full_r',
    leftAllZoneIds: ['hc_mca_inf_r', 'cs_mca_inf_r', 'cr_mca_inf_r', 'bg_mca_full_r'],
    rightAllZoneIds: ['hc_mca_inf_r', 'cs_mca_inf_r', 'cr_mca_inf_r', 'bg_mca_full_r'],
    fixedSide: 'Sağ',
    prior: 0.82,
    coreSpecs: [
      { signId: 'spatial_neglect', rel: 'contra', boost: 1.5 },
      { signId: 'arm_weakness', rel: 'contra', boost: 1.15 },
      { signId: 'central_facial', rel: 'contra', boost: 1.15 },
      { signId: 'gaze_deviation', rel: 'ipsi', boost: 1.15 },
      { signId: 'horizontal_gaze_limit', rel: 'contra', boost: 1.1 },
      { signId: 'hemianopia', rel: 'contra' },
    ],
    supportiveSpecs: [
      { signId: 'face_arm_touch_loss', rel: 'contra' },
      { signId: 'dysarthria', rel: 'any' },
    ],
    contraSpecs: [
      { signId: 'nonfluent_speech', rel: 'any' },
      { signId: 'comprehension_loss', rel: 'any' },
      { signId: 'agraphia_acalculia', rel: 'any' },
      { signId: 'peripheral_facial', rel: 'ipsi' },
    ],
    titleTemplate: 'Sağ Nondominant MCA (Parietal / Frontal Korteks)',
  },
  {
    id: 'ica',
    syndromeId: 'ica_syndrome',
    leftZoneId: 'cs_wm_l',
    rightZoneId: 'cs_wm_r',
    leftAllZoneIds: ['cs_wm_l', 'bg_mca_full_l', 'hc_aca_l'],
    rightAllZoneIds: ['cs_wm_r', 'bg_mca_full_r', 'hc_aca_r'],
    prior: 0.58,
    coreSpecs: [
      { signId: 'monocular_vision_loss', rel: 'ipsi', boost: 1.65 },
      { signId: 'arm_weakness', rel: 'contra' },
      { signId: 'leg_weakness', rel: 'contra' },
      { signId: 'central_facial', rel: 'contra' },
      { signId: 'nonfluent_speech', rel: 'L' },
      { signId: 'comprehension_loss', rel: 'L' },
      { signId: 'gaze_deviation', rel: 'ipsi' },
    ],
    supportiveSpecs: [
      { signId: 'hemianopia', rel: 'contra' },
      { signId: 'spatial_neglect', rel: 'R' },
      { signId: 'abulia_apathy', rel: 'any' },
    ],
    contraSpecs: [
      { signId: 'peripheral_facial', rel: 'ipsi' },
      { signId: 'tongue_deviation', rel: 'ipsi' },
    ],
    titleTemplate: '{side} İnternal Karotid Arter (İKA) / Sınır Zonu',
  },
  {
    id: 'aca',
    syndromeId: 'aca_syndrome',
    leftZoneId: 'hc_aca_l',
    rightZoneId: 'hc_aca_r',
    leftAllZoneIds: ['hc_aca_l', 'cs_aca_l', 'cr_aca_l', 'bg_aca_l', 'bg_caudate_l', 'tc_aca_l', 'tb_aca_l'],
    rightAllZoneIds: ['hc_aca_r', 'cs_aca_r', 'cr_aca_r', 'bg_aca_r', 'bg_caudate_r', 'tc_aca_r', 'tb_aca_r'],
    prior: 0.72,
    coreSpecs: [
      { signId: 'leg_weakness', rel: 'contra', boost: 1.45 },
      { signId: 'abulia_apathy', rel: 'any', boost: 1.3 },
      { signId: 'urinary_incontinence', rel: 'any', boost: 1.25 },
    ],
    supportiveSpecs: [
      { signId: 'nonfluent_speech', rel: 'L', boost: 0.7 },
    ],
    contraSpecs: [
      { signId: 'comprehension_loss', rel: 'any' },
      { signId: 'hemianopia', rel: 'contra' },
      { signId: 'central_facial', rel: 'contra' },
      { signId: 'peripheral_facial', rel: 'ipsi' },
    ],
    titleTemplate: '{side} ACA — Medial Frontal / Parasantral Lobül',
  },

  // ================= LACUNAR SYNDROMES =================
  {
    id: 'lacunar_lsa',
    syndromeId: 'lacunar_syndrome',
    leftZoneId: 'bg_lsa_l',
    rightZoneId: 'bg_lsa_r',
    leftAllZoneIds: ['bg_lsa_l', 'tc_lsa_l', 'cr_lsa_l'],
    rightAllZoneIds: ['bg_lsa_r', 'tc_lsa_r', 'cr_lsa_r'],
    prior: 0.88,
    coreSpecs: [
      { signId: 'arm_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'central_facial', rel: 'contra', boost: 1.2 },
    ],
    supportiveSpecs: [{ signId: 'dysarthria', rel: 'any' }],
    contraSpecs: [
      { signId: 'nonfluent_speech', rel: 'any', boost: 1.3 },
      { signId: 'comprehension_loss', rel: 'any', boost: 1.3 },
      { signId: 'spatial_neglect', rel: 'contra', boost: 1.3 },
      { signId: 'hemianopia', rel: 'contra', boost: 1.2 },
      { signId: 'gaze_deviation', rel: 'ipsi', boost: 1.1 },
      { signId: 'hemisensory_complete', rel: 'contra', boost: 1.1 },
      { signId: 'face_arm_touch_loss', rel: 'contra' },
      { signId: 'peripheral_facial', rel: 'ipsi', boost: 1.4 },
      { signId: 'eye_abduction_limit', rel: 'ipsi', boost: 1.4 },
      { signId: 'light_reflex_loss', rel: 'ipsi', boost: 1.4 },
      { signId: 'ptosis', rel: 'ipsi', boost: 1.3 },
      { signId: 'tongue_deviation', rel: 'ipsi', boost: 1.4 },
      { signId: 'horizontal_gaze_limit', rel: 'ipsi', boost: 1.3 },
    ],
    titleTemplate: '{side} İnternal Kapsül — Saf Motor Hemiparezi (Laküner)',
  },
  {
    id: 'lacunar_sensorimotor',
    syndromeId: 'lacunar_sensorimotor_syndrome',
    leftZoneId: 'tc_sensorimotor_l',
    rightZoneId: 'tc_sensorimotor_r',
    leftAllZoneIds: ['tc_sensorimotor_l', 'bg_lsa_l', 'bg_thalamus_l'],
    rightAllZoneIds: ['tc_sensorimotor_r', 'bg_lsa_r', 'bg_thalamus_r'],
    prior: 0.72,
    coreSpecs: [
      { signId: 'arm_weakness', rel: 'contra', boost: 1.15 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.1 },
      { signId: 'hemisensory_complete', rel: 'contra', boost: 1.45 },
    ],
    supportiveSpecs: [
      { signId: 'central_facial', rel: 'contra' },
      { signId: 'face_arm_touch_loss', rel: 'contra' },
      { signId: 'body_pain_temp_loss', rel: 'contra' },
      { signId: 'deep_sensory_loss', rel: 'contra' },
    ],
    contraSpecs: [
      { signId: 'nonfluent_speech', rel: 'any', boost: 1.3 },
      { signId: 'comprehension_loss', rel: 'any', boost: 1.3 },
      { signId: 'spatial_neglect', rel: 'contra', boost: 1.3 },
      { signId: 'hemianopia', rel: 'contra', boost: 1.2 },
      { signId: 'gaze_deviation', rel: 'ipsi' },
      { signId: 'peripheral_facial', rel: 'ipsi' },
    ],
    titleTemplate: '{side} Talamokapsüler Bileşke — Sensorimotor Laküner İnme',
  },
  {
    id: 'lacunar_ataxic_hemiparesis',
    syndromeId: 'lacunar_ataxic_hemiparesis_syndrome',
    leftZoneId: 'up_ataxic_l',
    rightZoneId: 'up_ataxic_r',
    leftAllZoneIds: ['up_ataxic_l', 'cr_lsa_l', 'tc_lsa_l'],
    rightAllZoneIds: ['up_ataxic_r', 'cr_lsa_r', 'tc_lsa_r'],
    prior: 0.65,
    coreSpecs: [
      { signId: 'leg_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'limb_ataxia', rel: 'contra', boost: 1.5 },
    ],
    supportiveSpecs: [
      { signId: 'arm_weakness', rel: 'contra' },
      { signId: 'dysarthria', rel: 'any' },
      { signId: 'gait_instability', rel: 'any' },
    ],
    contraSpecs: [
      { signId: 'nonfluent_speech', rel: 'any' },
      { signId: 'comprehension_loss', rel: 'any' },
      { signId: 'spatial_neglect', rel: 'contra' },
      { signId: 'hemianopia', rel: 'contra' },
      { signId: 'light_reflex_loss', rel: 'ipsi' },
      { signId: 'eye_abduction_limit', rel: 'ipsi' },
      { signId: 'peripheral_facial', rel: 'ipsi' },
    ],
    titleTemplate: '{side} Basis Pontis / Kapsül — Ataksik Hemiparezi (Laküner)',
  },
  {
    id: 'lacunar_dysarthria_clumsy_hand',
    syndromeId: 'lacunar_dysarthria_clumsy_hand_syndrome',
    leftZoneId: 'bg_dch_l',
    rightZoneId: 'bg_dch_r',
    leftAllZoneIds: ['bg_dch_l', 'up_ataxic_l'],
    rightAllZoneIds: ['bg_dch_r', 'up_ataxic_r'],
    prior: 0.66,
    coreSpecs: [
      { signId: 'dysarthria', rel: 'any', boost: 1.35 },
      { signId: 'hand_clumsiness', rel: 'contra', boost: 1.6 },
      { signId: 'central_facial', rel: 'contra', boost: 1.2 },
    ],
    supportiveSpecs: [
      { signId: 'dysphagia', rel: 'any' },
      { signId: 'arm_weakness', rel: 'contra' },
    ],
    contraSpecs: [
      { signId: 'nonfluent_speech', rel: 'any' },
      { signId: 'comprehension_loss', rel: 'any' },
      { signId: 'spatial_neglect', rel: 'contra' },
      { signId: 'hemianopia', rel: 'contra' },
      { signId: 'hemisensory_complete', rel: 'contra' },
      { signId: 'peripheral_facial', rel: 'ipsi' },
    ],
    titleTemplate: '{side} İnternal Kapsül Genusu — Dizartri & Beceriksiz El (Laküner)',
  },

  // ================= PCA & THALAMUS =================
  {
    id: 'pca_occipital',
    syndromeId: 'pca_syndrome',
    leftZoneId: 'tc_pca_l',
    rightZoneId: 'tc_pca_r',
    leftAllZoneIds: ['tc_pca_l', 'bg_pca_l', 'cr_pca_l', 'cs_pca_l', 'tb_pca_l'],
    rightAllZoneIds: ['tc_pca_r', 'bg_pca_r', 'cr_pca_r', 'cs_pca_r', 'tb_pca_r'],
    prior: 0.78,
    coreSpecs: [
      { signId: 'hemianopia', rel: 'contra', boost: 1.45 },
      { signId: 'alexia_only', rel: 'L', boost: 1.55 },
      { signId: 'bilateral_vision_loss', rel: 'any', boost: 1.1 },
    ],
    supportiveSpecs: [
      { signId: 'acute_amnesia', rel: 'any' },
      { signId: 'hemisensory_complete', rel: 'contra' },
    ],
    contraSpecs: [
      { signId: 'arm_weakness', rel: 'contra' },
      { signId: 'nonfluent_speech', rel: 'any' },
    ],
    titleTemplate: '{side} PCA — Oksipital Korteks (Kalkarin Alan)',
  },
  {
    id: 'pca_hippocampus',
    syndromeId: 'pca_syndrome',
    leftZoneId: 'tb_hippo_l',
    rightZoneId: 'tb_hippo_r',
    leftAllZoneIds: ['tb_hippo_l', 'tb_pca_l'],
    rightAllZoneIds: ['tb_hippo_r', 'tb_pca_r'],
    prior: 0.6,
    coreSpecs: [{ signId: 'acute_amnesia', rel: 'any', boost: 1.45 }],
    supportiveSpecs: [
      { signId: 'hemianopia', rel: 'contra' },
      { signId: 'bilateral_vision_loss', rel: 'any' },
      { signId: 'somnolence_confusion', rel: 'any' },
    ],
    titleTemplate: '{side} Medial Temporal Lob & Hipokampus',
  },
  {
    id: 'thalamus',
    syndromeId: 'thalamic_syndrome',
    leftZoneId: 'tc_thalamus_l',
    rightZoneId: 'tc_thalamus_r',
    leftAllZoneIds: ['tc_thalamus_l', 'bg_thalamus_l'],
    rightAllZoneIds: ['tc_thalamus_r', 'bg_thalamus_r'],
    prior: 0.75,
    coreSpecs: [
      { signId: 'hemisensory_complete', rel: 'contra', boost: 1.45 },
      { signId: 'deep_sensory_loss', rel: 'contra', boost: 1.1 },
      { signId: 'body_pain_temp_loss', rel: 'contra', boost: 1.1 },
    ],
    supportiveSpecs: [
      { signId: 'face_arm_touch_loss', rel: 'contra' },
      { signId: 'acute_amnesia', rel: 'any' },
      { signId: 'somnolence_confusion', rel: 'any' },
    ],
    contraSpecs: [
      { signId: 'arm_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'nonfluent_speech', rel: 'any' },
      { signId: 'comprehension_loss', rel: 'any' },
      { signId: 'face_pain_temp_loss', rel: 'ipsi', boost: 1.3 },
    ],
    titleTemplate: '{side} Talamus — Saf Duysal Laküner İnme (Dejerine-Roussy)',
  },

  // ================= MIDBRAIN =================
  {
    id: 'weber',
    syndromeId: 'weber_syndrome',
    leftZoneId: 'mb_weber_l',
    rightZoneId: 'mb_weber_r',
    leftAllZoneIds: ['mb_weber_l'],
    rightAllZoneIds: ['mb_weber_r'],
    prior: 0.72,
    coreSpecs: [
      { signId: 'ptosis', rel: 'ipsi', boost: 1.35 },
      { signId: 'light_reflex_loss', rel: 'ipsi', boost: 1.5 },
      { signId: 'eye_adduction_limit', rel: 'ipsi', boost: 1.3 },
      { signId: 'arm_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.1 },
      { signId: 'central_facial', rel: 'contra', boost: 1.05 },
    ],
    supportiveSpecs: [{ signId: 'diplopia', rel: 'any' }],
    contraSpecs: [
      { signId: 'tremor_coarse', rel: 'contra', boost: 1.3 },
      { signId: 'miosis', rel: 'ipsi', boost: 1.5 },
      { signId: 'eye_abduction_limit', rel: 'ipsi', boost: 1.3 },
      { signId: 'peripheral_facial', rel: 'ipsi', boost: 1.3 },
      { signId: 'tongue_deviation', rel: 'ipsi', boost: 1.3 },
    ],
    titleTemplate: '{side} Ventral Mezensefalon (Weber Sendromu)',
  },
  {
    id: 'benedikt',
    syndromeId: 'benedikt_syndrome',
    leftZoneId: 'mb_benedikt_l',
    rightZoneId: 'mb_benedikt_r',
    leftAllZoneIds: ['mb_benedikt_l'],
    rightAllZoneIds: ['mb_benedikt_r'],
    prior: 0.62,
    coreSpecs: [
      { signId: 'ptosis', rel: 'ipsi', boost: 1.25 },
      { signId: 'light_reflex_loss', rel: 'ipsi', boost: 1.4 },
      { signId: 'eye_adduction_limit', rel: 'ipsi', boost: 1.2 },
      { signId: 'tremor_coarse', rel: 'contra', boost: 1.5 },
      { signId: 'limb_ataxia', rel: 'contra', boost: 1.25 },
      { signId: 'deep_sensory_loss', rel: 'contra', boost: 1.2 },
    ],
    supportiveSpecs: [
      { signId: 'diplopia', rel: 'any' },
      { signId: 'arm_weakness', rel: 'contra' },
    ],
    contraSpecs: [
      { signId: 'miosis', rel: 'ipsi', boost: 1.4 },
      { signId: 'peripheral_facial', rel: 'ipsi' },
    ],
    titleTemplate: '{side} Mezensefalon Tegmentumu (Benedikt Sendromu)',
  },
  {
    id: 'claude',
    syndromeId: 'claude_syndrome',
    leftZoneId: 'mb_benedikt_l',
    rightZoneId: 'mb_benedikt_r',
    leftAllZoneIds: ['mb_benedikt_l'],
    rightAllZoneIds: ['mb_benedikt_r'],
    prior: 0.56,
    coreSpecs: [
      { signId: 'ptosis', rel: 'ipsi', boost: 1.25 },
      { signId: 'light_reflex_loss', rel: 'ipsi', boost: 1.35 },
      { signId: 'eye_adduction_limit', rel: 'ipsi', boost: 1.2 },
      { signId: 'limb_ataxia', rel: 'contra', boost: 1.4 },
      { signId: 'tremor_coarse', rel: 'contra', boost: 1.3 },
    ],
    supportiveSpecs: [{ signId: 'diplopia', rel: 'any' }],
    contraSpecs: [
      { signId: 'arm_weakness', rel: 'contra', boost: 1.1 },
      { signId: 'deep_sensory_loss', rel: 'contra', boost: 1.1 },
      { signId: 'miosis', rel: 'ipsi', boost: 1.4 },
    ],
    titleTemplate: '{side} Dorsal-Paramadyan Mezensefalon (Claude Sendromu)',
  },
  {
    id: 'parinaud',
    syndromeId: 'parinaud_syndrome',
    leftZoneId: 'mb_parinaud_l',
    rightZoneId: 'mb_parinaud_r',
    leftAllZoneIds: ['mb_parinaud_l', 'mb_parinaud_r'],
    rightAllZoneIds: ['mb_parinaud_l', 'mb_parinaud_r'],
    fixedSide: 'Orta Hat',
    prior: 0.68,
    coreSpecs: [
      { signId: 'upward_gaze_limit', rel: 'any', boost: 1.55 },
      { signId: 'light_near_dissoc', rel: 'any', boost: 1.55 },
    ],
    supportiveSpecs: [
      { signId: 'somnolence_confusion', rel: 'any' },
      { signId: 'diplopia', rel: 'any' },
    ],
    titleTemplate: 'Dorsal Mezensefalon / Pretektal Alan (Parinaud)',
  },
  {
    id: 'top_of_basilar',
    syndromeId: 'top_of_basilar_syndrome',
    leftZoneId: 'tb_mesodiencephalic_l',
    rightZoneId: 'tb_mesodiencephalic_r',
    leftAllZoneIds: [
      'tb_mesodiencephalic_l',
      'tb_mesodiencephalic_r',
      'mb_mesodiencephalic_l',
      'mb_mesodiencephalic_r',
      'tc_thalamoperf_l',
      'tc_thalamoperf_r',
      'mb_parinaud_l',
      'mb_parinaud_r',
      'tc_pca_l',
      'tc_pca_r',
    ],
    rightAllZoneIds: [
      'tb_mesodiencephalic_l',
      'tb_mesodiencephalic_r',
      'mb_mesodiencephalic_l',
      'mb_mesodiencephalic_r',
      'tc_thalamoperf_l',
      'tc_thalamoperf_r',
      'mb_parinaud_l',
      'mb_parinaud_r',
      'tc_pca_l',
      'tc_pca_r',
    ],
    fixedSide: 'Orta Hat',
    prior: 0.64,
    coreSpecs: [
      { signId: 'somnolence_confusion', rel: 'any', boost: 1.4 },
      { signId: 'visual_hallucinations', rel: 'any', boost: 1.55 },
      { signId: 'upward_gaze_limit', rel: 'any', boost: 1.3 },
      { signId: 'bilateral_vision_loss', rel: 'any', boost: 1.25 },
      { signId: 'acute_amnesia', rel: 'any', boost: 1.2 },
    ],
    supportiveSpecs: [
      { signId: 'light_near_dissoc', rel: 'any' },
      { signId: 'ptosis', rel: 'any' },
      { signId: 'light_reflex_loss', rel: 'any' },
      { signId: 'hemianopia', rel: 'any' },
    ],
    titleTemplate: 'Üst Mezensefalon – Diensefalon / Percheron (Baziler Tepe)',
  },

  // ================= PONS =================
  {
    id: 'basilar_locked_in',
    syndromeId: 'basilar_syndrome',
    leftZoneId: 'up_paramedian_l',
    rightZoneId: 'up_paramedian_r',
    leftAllZoneIds: ['up_paramedian_l', 'up_paramedian_r'],
    rightAllZoneIds: ['up_paramedian_l', 'up_paramedian_r'],
    fixedSide: 'Orta Hat',
    prior: 0.62,
    coreSpecs: [
      { signId: 'quadriplegia', rel: 'any', boost: 1.65 },
      { signId: 'pinpoint_pupils', rel: 'any', boost: 1.6 },
      { signId: 'horizontal_gaze_limit', rel: 'both', boost: 1.35 },
    ],
    supportiveSpecs: [
      { signId: 'dysarthria', rel: 'any' },
      { signId: 'dysphagia', rel: 'any' },
      { signId: 'somnolence_confusion', rel: 'any' },
      { signId: 'arm_weakness', rel: 'both' },
      { signId: 'leg_weakness', rel: 'both' },
    ],
    titleTemplate: 'Bilateral Ventral Pons (Paramadyan Pontin / Locked-in)',
  },
  {
    id: 'foville',
    syndromeId: 'foville_syndrome',
    leftZoneId: 'up_foville_l',
    rightZoneId: 'up_foville_r',
    leftAllZoneIds: ['up_foville_l'],
    rightAllZoneIds: ['up_foville_r'],
    prior: 0.66,
    coreSpecs: [
      { signId: 'horizontal_gaze_limit', rel: 'ipsi', boost: 1.5 },
      { signId: 'gaze_deviation', rel: 'contra', boost: 1.35 },
      { signId: 'peripheral_facial', rel: 'ipsi', boost: 1.35 },
      { signId: 'arm_weakness', rel: 'contra', boost: 1.15 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.1 },
    ],
    supportiveSpecs: [
      { signId: 'deep_sensory_loss', rel: 'contra' },
      { signId: 'eye_adduction_limit', rel: 'ipsi' },
      { signId: 'central_facial', rel: 'contra', boost: 0.6 },
      { signId: 'diplopia', rel: 'any' },
    ],
    contraSpecs: [
      { signId: 'hearing_loss', rel: 'ipsi' },
      { signId: 'nonfluent_speech', rel: 'any' },
      { signId: 'light_reflex_loss', rel: 'ipsi' },
    ],
    titleTemplate: '{side} Dorsal Pontin Tegmentum (Foville Sendromu)',
  },
  {
    id: 'one_and_a_half',
    syndromeId: 'one_and_a_half_syndrome',
    leftZoneId: 'up_foville_l',
    rightZoneId: 'up_foville_r',
    leftAllZoneIds: ['up_foville_l'],
    rightAllZoneIds: ['up_foville_r'],
    prior: 0.6,
    coreSpecs: [
      { signId: 'horizontal_gaze_limit', rel: 'ipsi', boost: 1.5 },
      { signId: 'eye_adduction_limit', rel: 'ipsi', boost: 1.55 },
    ],
    supportiveSpecs: [
      { signId: 'peripheral_facial', rel: 'ipsi' },
      { signId: 'diplopia', rel: 'any' },
      { signId: 'gaze_deviation', rel: 'contra' },
    ],
    contraSpecs: [
      { signId: 'light_reflex_loss', rel: 'ipsi' },
      { signId: 'ptosis', rel: 'ipsi' },
    ],
    titleTemplate: '{side} Dorsal Pons — PPRF & MLF (Bir Buçuk Sendromu)',
  },
  {
    id: 'millard_gubler',
    syndromeId: 'millard_gubler_syndrome',
    leftZoneId: 'lp_millard_l',
    rightZoneId: 'lp_millard_r',
    leftAllZoneIds: ['lp_millard_l'],
    rightAllZoneIds: ['lp_millard_r'],
    prior: 0.68,
    coreSpecs: [
      { signId: 'eye_abduction_limit', rel: 'ipsi', boost: 1.5 },
      { signId: 'peripheral_facial', rel: 'ipsi', boost: 1.45 },
      { signId: 'arm_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.15 },
    ],
    supportiveSpecs: [{ signId: 'diplopia', rel: 'any' }],
    contraSpecs: [
      { signId: 'hearing_loss', rel: 'ipsi', boost: 1.3 },
      { signId: 'horizontal_gaze_limit', rel: 'ipsi', boost: 1.1 },
      { signId: 'nonfluent_speech', rel: 'any' },
      { signId: 'light_reflex_loss', rel: 'ipsi' },
    ],
    titleTemplate: '{side} Ventral Kaudal Pons (Millard-Gubler Sendromu)',
  },
  {
    id: 'raymond',
    syndromeId: 'raymond_syndrome',
    leftZoneId: 'lp_millard_l',
    rightZoneId: 'lp_millard_r',
    leftAllZoneIds: ['lp_millard_l'],
    rightAllZoneIds: ['lp_millard_r'],
    prior: 0.6,
    coreSpecs: [
      { signId: 'eye_abduction_limit', rel: 'ipsi', boost: 1.55 },
      { signId: 'arm_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.15 },
    ],
    supportiveSpecs: [{ signId: 'diplopia', rel: 'any' }],
    contraSpecs: [
      { signId: 'peripheral_facial', rel: 'ipsi', boost: 1.45 },
      { signId: 'hearing_loss', rel: 'ipsi', boost: 1.3 },
    ],
    titleTemplate: '{side} Ventromedial Kaudal Pons (Raymond Sendromu)',
  },
  {
    id: 'aica',
    syndromeId: 'aica_syndrome',
    leftZoneId: 'lp_aica_l',
    rightZoneId: 'lp_aica_r',
    leftAllZoneIds: ['lp_aica_l', 'lp_aica_cereb_l'],
    rightAllZoneIds: ['lp_aica_r', 'lp_aica_cereb_r'],
    prior: 0.72,
    coreSpecs: [
      { signId: 'peripheral_facial', rel: 'ipsi', boost: 1.45 },
      { signId: 'hearing_loss', rel: 'ipsi', boost: 1.65 },
      { signId: 'limb_ataxia', rel: 'ipsi', boost: 1.25 },
      { signId: 'vertigo_nausea', rel: 'any', boost: 1.1 },
      { signId: 'face_pain_temp_loss', rel: 'ipsi', boost: 1.2 },
      { signId: 'body_pain_temp_loss', rel: 'contra', boost: 1.2 },
    ],
    supportiveSpecs: [
      { signId: 'ptosis', rel: 'ipsi' },
      { signId: 'miosis', rel: 'ipsi' },
      { signId: 'gait_instability', rel: 'any' },
      { signId: 'dysarthria', rel: 'any' },
    ],
    contraSpecs: [
      { signId: 'dysphagia', rel: 'any', boost: 1.1 },
      { signId: 'hoarseness_gag', rel: 'any', boost: 1.2 },
      { signId: 'tongue_deviation', rel: 'ipsi', boost: 1.4 },
      { signId: 'arm_weakness', rel: 'contra', boost: 1.1 },
    ],
    titleTemplate: '{side} Lateral İnferior Pons & CPA (AICA Sendromu)',
  },

  // ================= MEDULLA & CEREBELLUM =================
  {
    id: 'wallenberg',
    syndromeId: 'wallenberg_syndrome',
    leftZoneId: 'med_wallenberg_l',
    rightZoneId: 'med_wallenberg_r',
    leftAllZoneIds: ['med_wallenberg_l', 'lp_pica_cereb_l'],
    rightAllZoneIds: ['med_wallenberg_r', 'lp_pica_cereb_r'],
    prior: 0.8,
    coreSpecs: [
      { signId: 'dysphagia', rel: 'any', boost: 1.3 },
      { signId: 'hoarseness_gag', rel: 'any', boost: 1.4 },
      { signId: 'ptosis', rel: 'ipsi', boost: 1.25 },
      { signId: 'miosis', rel: 'ipsi', boost: 1.45 },
      { signId: 'facial_anhidrosis', rel: 'ipsi', boost: 1.35 },
      { signId: 'face_pain_temp_loss', rel: 'ipsi', boost: 1.4 },
      { signId: 'body_pain_temp_loss', rel: 'contra', boost: 1.4 },
      { signId: 'limb_ataxia', rel: 'ipsi', boost: 1.2 },
      { signId: 'vertigo_nausea', rel: 'any', boost: 1.1 },
      { signId: 'hiccups', rel: 'any', boost: 1.35 },
    ],
    supportiveSpecs: [{ signId: 'gait_instability', rel: 'any' }],
    contraSpecs: [
      { signId: 'arm_weakness', rel: 'contra', boost: 1.35 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.35 },
      { signId: 'tongue_deviation', rel: 'ipsi', boost: 1.4 },
      { signId: 'hearing_loss', rel: 'ipsi', boost: 1.4 },
      { signId: 'peripheral_facial', rel: 'ipsi', boost: 1.3 },
      { signId: 'light_reflex_loss', rel: 'ipsi', boost: 1.4 },
    ],
    titleTemplate: '{side} Lateral Medulla (Wallenberg / PICA Sendromu)',
  },
  {
    id: 'dejerine',
    syndromeId: 'dejerine_syndrome',
    leftZoneId: 'med_dejerine_l',
    rightZoneId: 'med_dejerine_r',
    leftAllZoneIds: ['med_dejerine_l'],
    rightAllZoneIds: ['med_dejerine_r'],
    prior: 0.68,
    coreSpecs: [
      { signId: 'tongue_deviation', rel: 'ipsi', boost: 1.65 },
      { signId: 'arm_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.2 },
      { signId: 'deep_sensory_loss', rel: 'contra', boost: 1.35 },
    ],
    supportiveSpecs: [{ signId: 'dysarthria', rel: 'any' }],
    contraSpecs: [
      { signId: 'central_facial', rel: 'contra', boost: 1.15 },
      { signId: 'peripheral_facial', rel: 'ipsi', boost: 1.3 },
      { signId: 'miosis', rel: 'ipsi', boost: 1.3 },
      { signId: 'face_pain_temp_loss', rel: 'ipsi', boost: 1.3 },
      { signId: 'dysphagia', rel: 'any', boost: 1.1 },
      { signId: 'nonfluent_speech', rel: 'any', boost: 1.3 },
    ],
    titleTemplate: '{side} Medial Medulla (Dejerine Sendromu)',
  },
  {
    id: 'babinski_nageotte',
    syndromeId: 'babinski_nageotte_syndrome',
    leftZoneId: 'med_babinski_l',
    rightZoneId: 'med_babinski_r',
    leftAllZoneIds: ['med_babinski_l'],
    rightAllZoneIds: ['med_babinski_r'],
    prior: 0.56,
    coreSpecs: [
      { signId: 'ptosis', rel: 'ipsi', boost: 1.15 },
      { signId: 'miosis', rel: 'ipsi', boost: 1.3 },
      { signId: 'face_pain_temp_loss', rel: 'ipsi', boost: 1.3 },
      { signId: 'body_pain_temp_loss', rel: 'contra', boost: 1.3 },
      { signId: 'arm_weakness', rel: 'contra', boost: 1.25 },
      { signId: 'leg_weakness', rel: 'contra', boost: 1.25 },
      { signId: 'deep_sensory_loss', rel: 'contra', boost: 1.2 },
      { signId: 'limb_ataxia', rel: 'ipsi', boost: 1.2 },
    ],
    supportiveSpecs: [
      { signId: 'dysphagia', rel: 'any' },
      { signId: 'hoarseness_gag', rel: 'any' },
      { signId: 'tongue_deviation', rel: 'ipsi' },
      { signId: 'hiccups', rel: 'any' },
      { signId: 'vertigo_nausea', rel: 'any' },
    ],
    contraSpecs: [
      { signId: 'central_facial', rel: 'contra' },
      { signId: 'hearing_loss', rel: 'ipsi' },
    ],
    titleTemplate: '{side} Hemimedulla (Babinski-Nageotte Sendromu)',
  },
  {
    id: 'sca',
    syndromeId: 'sca_syndrome',
    leftZoneId: 'mb_sca_l',
    rightZoneId: 'mb_sca_r',
    leftAllZoneIds: ['mb_sca_l', 'up_sca_l'],
    rightAllZoneIds: ['mb_sca_r', 'up_sca_r'],
    prior: 0.68,
    coreSpecs: [
      { signId: 'limb_ataxia', rel: 'ipsi', boost: 1.45 },
      { signId: 'gait_instability', rel: 'any', boost: 1.3 },
      { signId: 'dysarthria', rel: 'any', boost: 1.2 },
      { signId: 'vertigo_nausea', rel: 'any', boost: 1.1 },
    ],
    supportiveSpecs: [
      { signId: 'miosis', rel: 'ipsi' },
      { signId: 'ptosis', rel: 'ipsi' },
      { signId: 'body_pain_temp_loss', rel: 'contra' },
    ],
    contraSpecs: [
      { signId: 'dysphagia', rel: 'any', boost: 1.2 },
      { signId: 'hoarseness_gag', rel: 'any', boost: 1.2 },
      { signId: 'hearing_loss', rel: 'ipsi', boost: 1.4 },
      { signId: 'tongue_deviation', rel: 'ipsi', boost: 1.4 },
      { signId: 'arm_weakness', rel: 'contra', boost: 1.2 },
    ],
    titleTemplate: '{side} Süperior Serebellum & Pedinkül (SCA Sendromu)',
  },
];

/**
 * Resolves a profile's SignSpec on a given lesionSide ('Sol' | 'Sağ' | 'Orta Hat')
 * into concrete atomic sign ID(s) that match patient-side exam selections.
 */
function resolveSpecAtomicIds(
  spec: SignSpec,
  lesionSide: 'Sol' | 'Sağ' | 'Orta Hat',
): string[] {
  const sign = SIGN_BY_ID.get(spec.signId);
  if (!sign) return [];

  if (sign.lateralization === 'none') {
    if (spec.rel === 'L' && lesionSide !== 'Sol') return [];
    if (spec.rel === 'R' && lesionSide !== 'Sağ') return [];
    return [spec.signId];
  }

  if (spec.rel === 'L') return [`${spec.signId}:L`];
  if (spec.rel === 'R') return [`${spec.signId}:R`];
  if (spec.rel === 'both') return [`${spec.signId}:L`, `${spec.signId}:R`];
  if (spec.rel === 'any' || lesionSide === 'Orta Hat') {
    return [`${spec.signId}:L`, `${spec.signId}:R`];
  }

  const ipsiTag = lesionSide === 'Sol' ? 'L' : 'R';
  const contraTag = lesionSide === 'Sol' ? 'R' : 'L';
  return [spec.rel === 'ipsi' ? `${spec.signId}:${ipsiTag}` : `${spec.signId}:${contraTag}`];
}

export interface ReverseDiagnosticCandidate {
  id: string;
  title: string;
  side: 'Sol' | 'Sağ' | 'Orta Hat';
  probabilityPercent: number;
  matchedFindingIds: string[];
  unmatchedSelectedCount: number;
  expectedFindingIds: string[];
  primaryZone: SliceLesionZone;
  affectedZones: SliceLesionZone[];
  affectedSliceLevels: AxialSliceLevel[];
  primarySliceLevel: AxialSliceLevel;
  arteryId: ArteryId;
  artery: ArteryDefinition;
  culpritArtery: CulpritArteryInfo;
  syndrome: VascularSyndrome;
  territoryId: TerritoryId;
  isPerforatorOnly: boolean;
  focalClotT: number | null;
  rawScore: number;
}

/**
 * Given individual bedside clinical signs (with direct Sol/Sağ patient laterality),
 * evaluates both hemispheres and midline vascular lesions to compute a calibrated
 * Bayesian/softmax probability distribution across the most likely arteries & MR infarct zones.
 */
export function inferOcclusionsFromFindings(
  rawSelectedFindingIds: string[],
  sidePreference: SidePreference = 'auto',
): ReverseDiagnosticCandidate[] {
  const selectedIds = normalizeToAtomicSignIds(rawSelectedFindingIds);
  if (selectedIds.length === 0) return [];

  const selectedSet = new Set(selectedIds);
  const zoneById = new Map(SLICE_LESION_ZONES.map((z) => [z.id, z]));
  const sliceById = new Map(AXIAL_SLICE_LEVELS.map((s) => [s.id, s]));
  const arteryById = new Map(ARTERIES.map((a) => [a.id, a]));
  const syndromeById = new Map(VASCULAR_SYNDROMES.map((s) => [s.id, s]));

  const scoredCandidates: ReverseDiagnosticCandidate[] = [];

  for (const profile of ATOMIC_PROFILES) {
    const syndrome = syndromeById.get(profile.syndromeId);
    if (!syndrome) continue;

    const candidateSides: ('Sol' | 'Sağ' | 'Orta Hat')[] = profile.fixedSide
      ? [profile.fixedSide]
      : sidePreference === 'Sol'
        ? ['Sol']
        : sidePreference === 'Sağ'
          ? ['Sağ']
          : ['Sol', 'Sağ'];

    for (const side of candidateSides) {
      const primaryZoneId = side === 'Sağ' ? profile.rightZoneId : profile.leftZoneId;
      const allZoneIds = side === 'Sağ' ? profile.rightAllZoneIds : profile.leftAllZoneIds;
      const primaryZone = zoneById.get(primaryZoneId);
      if (!primaryZone) continue;

      const resolvedArteryId: ArteryId =
        (side === 'Sağ' ? profile.rightArteryId : profile.leftArteryId) ?? primaryZone.arteryId;
      const artery = arteryById.get(resolvedArteryId);
      if (!artery) continue;

      // Resolve concrete atomic IDs for this profile on this specific lesion side
      const coreMap = new Map<string, number>();
      const expectedFindingIds: string[] = [];

      for (const spec of profile.coreSpecs) {
        const sign = SIGN_BY_ID.get(spec.signId);
        if (!sign) continue;
        const ids = resolveSpecAtomicIds(spec, side);
        for (const aid of ids) {
          const w = sign.weight * (spec.boost ?? 1.0);
          coreMap.set(aid, Math.max(coreMap.get(aid) ?? 0, w));
          if (!expectedFindingIds.includes(aid)) expectedFindingIds.push(aid);
        }
      }

      const supportiveMap = new Map<string, number>();
      for (const spec of profile.supportiveSpecs) {
        const sign = SIGN_BY_ID.get(spec.signId);
        if (!sign) continue;
        const ids = resolveSpecAtomicIds(spec, side);
        for (const aid of ids) {
          if (coreMap.has(aid)) continue;
          const w = sign.weight * (spec.boost ?? 1.0);
          supportiveMap.set(aid, Math.max(supportiveMap.get(aid) ?? 0, w));
        }
      }

      const contraMap = new Map<string, number>();
      for (const spec of profile.contraSpecs ?? []) {
        const sign = SIGN_BY_ID.get(spec.signId);
        if (!sign) continue;
        const ids = resolveSpecAtomicIds(spec, side);
        for (const aid of ids) {
          const w = sign.weight * (spec.boost ?? 1.0);
          contraMap.set(aid, Math.max(contraMap.get(aid) ?? 0, w));
        }
      }

      let weightedHits = 0;
      let coreHitCount = 0;
      let contraPenalty = 0;
      const matchedFindingIds: string[] = [];

      for (const sid of selectedIds) {
        if (coreMap.has(sid)) {
          weightedHits += (coreMap.get(sid) ?? 2.5) * 1.3;
          coreHitCount += 1;
          matchedFindingIds.push(sid);
        } else if (supportiveMap.has(sid)) {
          weightedHits += (supportiveMap.get(sid) ?? 2.0) * 0.65;
          matchedFindingIds.push(sid);
        } else if (contraMap.has(sid)) {
          contraPenalty += (contraMap.get(sid) ?? 2.5) * 0.75;
        }
      }

      // Bonus for matching bilateral 'both' requirements (e.g. bilateral horizontal gaze limit)
      for (const spec of profile.coreSpecs) {
        if (spec.rel === 'both') {
          if (selectedSet.has(`${spec.signId}:L`) && selectedSet.has(`${spec.signId}:R`)) {
            weightedHits += 2.5;
          }
        }
      }

      if (matchedFindingIds.length === 0) continue;

      const unmatchedSelectedCount = selectedIds.length - matchedFindingIds.length;
      const recallRatio = matchedFindingIds.length / selectedIds.length;
      const specificityRatio = coreHitCount / Math.max(expectedFindingIds.length, 1);

      // Parsimony + synergy: reward explaining ALL selected bedside signs cleanly without extra unexplained signs
      const synergyBonus = matchedFindingIds.length > 1 ? matchedFindingIds.length * 1.6 : 0;
      const fullExplainBonus = unmatchedSelectedCount === 0 && selectedIds.length >= 2 ? 2.2 : 0;
      const rawScore =
        weightedHits +
        synergyBonus +
        fullExplainBonus +
        recallRatio * 5.2 +
        specificityRatio * 2.4 +
        profile.prior * 1.15 -
        unmatchedSelectedCount * 3.1 -
        contraPenalty;

      const affectedZones = allZoneIds
        .map((zid) => zoneById.get(zid))
        .filter((z): z is SliceLesionZone => Boolean(z));

      const uniqueSliceIds = Array.from(
        new Set<AxialSliceLevelId>(affectedZones.map((z) => z.sliceLevel)),
      );
      const affectedSliceLevels = uniqueSliceIds
        .map((sid) => sliceById.get(sid))
        .filter((s): s is AxialSliceLevel => Boolean(s));

      const primarySliceLevel = sliceById.get(primaryZone.sliceLevel) ?? AXIAL_SLICE_LEVELS[0];
      const singleZoneRes = resolveMultiZoneOcclusion([primaryZone]);
      const culpritArtery =
        profile.leftArteryId || profile.rightArteryId
          ? { name: artery.name, origin: `${artery.circulationLabel} · ${artery.latinName}` }
          : getZoneCulpritArtery(primaryZone, artery.name, artery.latinName);

      const title = profile.titleTemplate.replace('{side}', side);

      scoredCandidates.push({
        id: `${profile.id}_${side}`,
        title,
        side,
        probabilityPercent: 0,
        matchedFindingIds,
        unmatchedSelectedCount,
        expectedFindingIds: expectedFindingIds.slice(0, 8),
        primaryZone,
        affectedZones,
        affectedSliceLevels,
        primarySliceLevel,
        arteryId: resolvedArteryId,
        artery,
        culpritArtery,
        syndrome,
        territoryId: primaryZone.territoryId,
        isPerforatorOnly:
          !(profile.leftArteryId || profile.rightArteryId) &&
          Boolean(singleZoneRes?.isPerforatorOnly),
        focalClotT:
          !(profile.leftArteryId || profile.rightArteryId)
            ? (singleZoneRes?.focalClotT ?? null)
            : null,
        rawScore,
      });
    }
  }

  scoredCandidates.sort((a, b) => {
    if (b.rawScore !== a.rawScore) return b.rawScore - a.rawScore;
    return b.matchedFindingIds.length - a.matchedFindingIds.length;
  });

  // Deduplicate by zone+syndrome and take top 6 distinct probabilistic candidates
  const top = scoredCandidates.slice(0, 6);
  if (top.length === 0) return [];

  // Convert raw scores to calibrated probabilities via temperature-scaled softmax
  const temperature = 3.6;
  const maxScore = top[0].rawScore;
  const exps = top.map((c) => Math.exp((c.rawScore - maxScore) / temperature));
  const expSum = exps.reduce((acc, v) => acc + v, 0);

  // Largest-remainder rounding so percentages always sum cleanly to 100%
  const rawPercents = exps.map((e) => (e / expSum) * 100);
  const floors = rawPercents.map((p) => Math.floor(p));
  let remainder = 100 - floors.reduce((acc, v) => acc + v, 0);

  const remaindersIdx = rawPercents
    .map((p, idx) => ({ idx, frac: p - floors[idx] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remainder && i < remaindersIdx.length; i++) {
    floors[remaindersIdx[i].idx] += 1;
  }

  for (let i = 0; i < floors.length; i++) {
    if (floors[i] === 0 && floors[0] > 2) {
      floors[i] = 1;
      floors[0] -= 1;
    }
  }

  return top.map((c, idx) => ({
    ...c,
    probabilityPercent: floors[idx],
  }));
}
