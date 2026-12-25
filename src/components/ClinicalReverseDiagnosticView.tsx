import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  Maximize2,
  RotateCcw,
  Scan,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';
import { ArteryId, TerritoryId } from '../data/neurovascularData';
import { AxialSliceLevelId, SliceLesionZone } from '../data/neuroimagingData';
import {
  BEDSIDE_EXAM_SIGNS,
  BedsideSignCategory,
  ReverseDiagnosticCandidate,
  formatAtomicSignLabel,
  inferOcclusionsFromFindings,
  normalizeToAtomicSignIds,
} from '../data/clinicalReverseEngine';
import { SingleAxialSliceSVG } from './NeuroimagingSliceViewer';
import { CerebralViewport3D } from './CerebralViewport3D';

interface ClinicalReverseDiagnosticViewProps {
  selectedFindingIds: string[];
  onToggleFinding: (findingId: string) => void;
  onSetFindings: (findingIds: string[]) => void;
  onClearFindings: () => void;
  onOpenCandidateInMR: (zone: SliceLesionZone) => void;
  onOpenCandidateIn3D: (arteryId: ArteryId, syndromeId: string, zone: SliceLesionZone) => void;
}

const CATEGORIES: ('Tümü' | BedsideSignCategory)[] = [
  'Tümü',
  'Motor',
  'Göz & Pupil',
  'Yüz & Kraniyal',
  'Duyu',
  'Görme Alanı',
  'Konuşma & Dil',
  'Denge & Bilinç',
];

/**
 * Pure bedside exam combinations without syndrome or artery spoilers,
 * demonstrating probabilistic localization from individual exam signs.
 */
const BEDSIDE_EXAMPLES: { label: string; findingIds: string[] }[] = [
  {
    label: 'Sağ kol felci + Sağ santral yüz felci + Tutuk konuşma',
    findingIds: ['arm_weakness:R', 'central_facial:R', 'nonfluent_speech'],
  },
  {
    label: 'Sağ kol felci + Sol pitoz + Sol ışık refleksi kaybı',
    findingIds: ['arm_weakness:R', 'ptosis:L', 'light_reflex_loss:L', 'eye_adduction_limit:L'],
  },
  {
    label: 'Sola bakışta kısıtlılık + Sol periferik yüz felci + Sağ kol-bacak felci',
    findingIds: ['horizontal_gaze_limit:L', 'peripheral_facial:L', 'arm_weakness:R', 'leg_weakness:R'],
  },
  {
    label: 'Sol pitoz + Sol miyozis + Yutma güçlüğü + Sol yüz / sağ gövde ağrı-ısı kaybı',
    findingIds: ['ptosis:L', 'miosis:L', 'dysphagia', 'face_pain_temp_loss:L', 'body_pain_temp_loss:R'],
  },
  {
    label: 'Sağ kol-bacak felci + Dilin sola sapması + Sağ derin duyu kaybı',
    findingIds: ['arm_weakness:R', 'leg_weakness:R', 'tongue_deviation:L', 'deep_sensory_loss:R'],
  },
  {
    label: 'Sol göz dışa bakış kısıtlılığı + Sol periferik yüz felci + Sağ kol felci',
    findingIds: ['eye_abduction_limit:L', 'peripheral_facial:L', 'arm_weakness:R', 'leg_weakness:R'],
  },
  {
    label: 'Sağ bacak felci + Yeni idrar kaçırma + Durgunluk',
    findingIds: ['leg_weakness:R', 'urinary_incontinence', 'abulia_apathy'],
  },
  {
    label: 'Sağ bacak felci + Sağ kol-bacakta ataksi',
    findingIds: ['leg_weakness:R', 'limb_ataxia:R'],
  },
];

export const ClinicalReverseDiagnosticView: React.FC<ClinicalReverseDiagnosticViewProps> = ({
  selectedFindingIds,
  onToggleFinding,
  onSetFindings,
  onClearFindings,
  onOpenCandidateInMR,
  onOpenCandidateIn3D,
}) => {
  const [activeCategory, setActiveCategory] = useState<'Tümü' | BedsideSignCategory>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);
  const [activeSliceOverride, setActiveSliceOverride] = useState<AxialSliceLevelId | null>(null);
  const [enlargedMRModal, setEnlargedMRModal] = useState(false);
  const [mobilePane, setMobilePane] = useState<'findings' | 'results'>('findings');

  const normalizedSelectedIds = useMemo(
    () => normalizeToAtomicSignIds(selectedFindingIds),
    [selectedFindingIds],
  );

  const normalizedSelectedSet = useMemo(
    () => new Set(normalizedSelectedIds),
    [normalizedSelectedIds],
  );

  const candidates: ReverseDiagnosticCandidate[] = useMemo(
    () => inferOcclusionsFromFindings(normalizedSelectedIds, 'auto'),
    [normalizedSelectedIds],
  );

  const activeCandidate: ReverseDiagnosticCandidate | null = useMemo(() => {
    if (candidates.length === 0) return null;
    if (selectedCandidateId) {
      const found = candidates.find((c) => c.id === selectedCandidateId);
      if (found) return found;
    }
    return candidates[0];
  }, [candidates, selectedCandidateId]);

  // Reset slice override when active candidate changes
  useEffect(() => {
    setActiveSliceOverride(null);
  }, [activeCandidate?.id]);

  // Always return to findings view on mobile when selection is cleared
  useEffect(() => {
    if (normalizedSelectedIds.length === 0) {
      setMobilePane('findings');
    }
  }, [normalizedSelectedIds.length]);

  // Close enlarged MR lightbox on Escape
  useEffect(() => {
    if (!enlargedMRModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEnlargedMRModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enlargedMRModal]);

  const filteredSigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BEDSIDE_EXAM_SIGNS.filter((sign) => {
      if (activeCategory !== 'Tümü' && sign.category !== activeCategory) return false;
      if (!q) return true;
      return (
        sign.label.toLowerCase().includes(q) ||
        sign.shortLabel.toLowerCase().includes(q) ||
        sign.detail.toLowerCase().includes(q) ||
        sign.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  // Active MR slice & zone for the active candidate
  const currentMRSliceLevel: AxialSliceLevelId =
    activeSliceOverride ?? activeCandidate?.primarySliceLevel.id ?? 'basal_ganglia';

  const currentMRZone: SliceLesionZone | null = useMemo(() => {
    if (!activeCandidate) return null;
    return (
      activeCandidate.affectedZones.find((z) => z.sliceLevel === currentMRSliceLevel) ??
      activeCandidate.primaryZone
    );
  }, [activeCandidate, currentMRSliceLevel]);

  const activeZoneIdsForMR = useMemo(() => {
    const set = new Set<string>();
    if (activeCandidate) {
      for (const z of activeCandidate.affectedZones) {
        if (z.sliceLevel === currentMRSliceLevel) set.add(z.id);
      }
      if (set.size === 0 && currentMRZone) set.add(currentMRZone.id);
    }
    return set;
  }, [activeCandidate, currentMRSliceLevel, currentMRZone]);

  const activeTerritoriesForMR = useMemo(() => {
    const set = new Set<TerritoryId>();
    if (currentMRZone) {
      set.add(currentMRZone.territoryId);
    } else if (activeCandidate) {
      set.add(activeCandidate.territoryId);
    }
    return set;
  }, [activeCandidate, currentMRZone]);

  const occludedSetFor3D = useMemo(() => {
    if (!activeCandidate) return new Set<ArteryId>();
    return new Set<ArteryId>([activeCandidate.arteryId]);
  }, [activeCandidate]);

  const cameraPresetFor3D = useMemo(() => {
    if (!activeCandidate) return null;
    return {
      position: activeCandidate.artery.focusCamera.position,
      target: activeCandidate.artery.focusCamera.target,
      nonce: activeCandidate.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 1),
    };
  }, [activeCandidate]);

  const affectedRegionSidesFor3D = useMemo(() => {
    if (!activeCandidate) return undefined;
    return {
      [activeCandidate.primaryZone.regionId]: activeCandidate.primaryZone.side,
    } as Record<string, 'Sol' | 'Sağ' | 'Orta Hat'>;
  }, [activeCandidate]);

  return (
    <div className="h-full flex flex-col lg:flex-row bg-[#090e17] text-[#e6edf7] overflow-hidden">
      {/* LEFT PANEL: Atomic Bedside Neurological Examination Findings */}
      <section
        className={`w-full lg:w-[445px] xl:w-[480px] shrink-0 flex-col bg-[#0d131f] lg:border-r border-slate-800/90 overflow-hidden ${
          mobilePane === 'results' && activeCandidate
            ? 'hidden lg:flex'
            : 'flex flex-1 lg:flex-none h-full'
        }`}
      >
        {/* Header */}
        <div className="px-3 sm:px-4 py-2 sm:py-3 border-b border-slate-800/90 shrink-0 space-y-2 sm:space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Stethoscope className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400 shrink-0" />
                <h2 className="text-xs sm:text-sm font-semibold text-white truncate">
                  Muayene Bulguları
                </h2>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 leading-snug">
                Hastada saptadığınız bulguları ve tarafını tek tek işaretleyin.
              </p>
            </div>
            {normalizedSelectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClearFindings();
                  setSelectedCandidateId(null);
                }}
                className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-[10px] sm:text-[11px] font-medium text-slate-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Temizle</span>
              </button>
            )}
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Bulgu ara (kol felci, yüz felci, bakış, ışık refleksi...)"
              className="w-full pl-8 pr-7 py-1.5 rounded-md bg-[#090e17] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Aramayı temizle"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Bar */}
          <div className="flex flex-wrap gap-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-2 py-1 text-[10px] sm:text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-200'
                    : 'bg-[#121a2a] text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Active Selected Findings Bar */}
          {normalizedSelectedIds.length > 0 && (
            <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400">
                <span>Seçilen Muayene Bulguları</span>
                <span className="font-mono tabular-nums text-cyan-300">
                  {normalizedSelectedIds.length} bulgu
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                {normalizedSelectedIds.map((fid) => (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => onToggleFinding(fid)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/35 text-[10px] sm:text-[11px] font-medium text-rose-100 hover:bg-rose-500/25 transition-colors cursor-pointer"
                  >
                    <span className="truncate max-w-[195px]">
                      {formatAtomicSignLabel(fid, true)}
                    </span>
                    <X className="w-3 h-3 text-rose-300 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Atomic Bedside Signs Checklist */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-3.5 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between px-1 pb-1 text-[10px] sm:text-[11px] text-slate-500">
            <span>Muayene Maddeleri</span>
            <span className="font-mono tabular-nums">{filteredSigns.length} madde</span>
          </div>

          {filteredSigns.map((sign) => {
            if (sign.lateralization !== 'none') {
              const leftId = `${sign.id}:L`;
              const rightId = `${sign.id}:R`;
              const leftChecked = normalizedSelectedSet.has(leftId);
              const rightChecked = normalizedSelectedSet.has(rightId);
              const anyChecked = leftChecked || rightChecked;
              const leftLabel = sign.leftOptionLabel ?? 'Sol';
              const rightLabel = sign.rightOptionLabel ?? 'Sağ';

              return (
                <div
                  key={sign.id}
                  className={`w-full px-2.5 py-2 rounded-lg border transition-colors flex items-center justify-between gap-2.5 ${
                    anyChecked
                      ? 'bg-rose-500/10 border-rose-500/45'
                      : 'bg-[#0b101b] border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[11px] sm:text-xs font-medium leading-snug ${
                        anyChecked ? 'text-white' : 'text-slate-200'
                      }`}
                    >
                      {sign.label}
                    </p>
                    <p className="mt-0.5 text-[10px] sm:text-[11px] text-slate-400 leading-snug">
                      {sign.detail}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      aria-pressed={leftChecked}
                      onClick={() => onToggleFinding(leftId)}
                      className={`px-2 py-1 rounded-md border text-[10px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        leftChecked
                          ? 'bg-rose-500 border-rose-400 text-white'
                          : 'bg-[#121a2a] border-slate-700/80 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {leftLabel}
                    </button>
                    <button
                      type="button"
                      aria-pressed={rightChecked}
                      onClick={() => onToggleFinding(rightId)}
                      className={`px-2 py-1 rounded-md border text-[10px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        rightChecked
                          ? 'bg-rose-500 border-rose-400 text-white'
                          : 'bg-[#121a2a] border-slate-700/80 text-slate-300 hover:border-slate-500 hover:text-white'
                      }`}
                    >
                      {rightLabel}
                    </button>
                  </div>
                </div>
              );
            }

            const checked = normalizedSelectedSet.has(sign.id);
            return (
              <button
                key={sign.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => onToggleFinding(sign.id)}
                className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer flex items-start gap-2.5 ${
                  checked
                    ? 'bg-rose-500/10 border-rose-500/45'
                    : 'bg-[#0b101b] border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                    checked
                      ? 'bg-rose-500 border-rose-400 text-white'
                      : 'border-slate-600 bg-transparent'
                  }`}
                >
                  {checked && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[11px] sm:text-xs font-medium leading-snug ${
                      checked ? 'text-white' : 'text-slate-200'
                    }`}
                  >
                    {sign.label}
                  </p>
                  <p className="mt-0.5 text-[10px] sm:text-[11px] text-slate-400 leading-snug">
                    {sign.detail}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile Live Result Footer Bar (shown only after 1+ findings are selected) */}
        {activeCandidate && (
          <div className="lg:hidden shrink-0 px-3 py-2.5 bg-[#0b1220] border-t border-slate-800/90">
            <button
              type="button"
              onClick={() => setMobilePane('results')}
              className="w-full px-3.5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 active:scale-[0.99] text-white transition-all cursor-pointer flex items-center justify-between gap-3 shadow-lg"
            >
              <div className="min-w-0 text-left">
                <p className="text-[10px] font-medium text-rose-100/90">
                  En Olası Damar · {normalizedSelectedIds.length} bulgu seçili
                </p>
                <p className="text-xs font-semibold text-white truncate">
                  {activeCandidate.culpritArtery.name} (%{activeCandidate.probabilityPercent})
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-white shrink-0 whitespace-nowrap">
                <span>Sonuç</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        )}
      </section>

      {/* RIGHT STAGE: Percentage Probability Ranking + Live MR & 3D Vessel Correlation */}
      <section
        className={`flex-1 min-w-0 min-h-0 overflow-y-auto bg-[#090e17] p-3.5 sm:p-4 lg:p-5 ${
          mobilePane === 'results' && activeCandidate ? 'block' : 'hidden lg:block'
        }`}
      >
        {normalizedSelectedIds.length === 0 || !activeCandidate ? (
          /* Empty State: Clean Guidance + Pure Bedside Exam Combinations */
          <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto py-6 text-center space-y-5">
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-xl bg-[#11192a] border border-slate-800 flex items-center justify-center mx-auto text-rose-300">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white">
                Soldan muayene bulgularını tek tek işaretleyin
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-lg mx-auto">
                Kol felci, santral veya periferik yüz felci, bakış kısıtlılığı ya da ışık refleksi
                kaybı gibi bulguları tarafıyla birlikte seçtiğinizde olası damar ve MR infarkt alanı
                yüzdesel olasılıkla hesaplanır.
              </p>
            </div>

            <div className="w-full space-y-2 text-left">
              <p className="text-xs font-medium text-slate-400">Örnek Muayene Kombinasyonları</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BEDSIDE_EXAMPLES.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      onSetFindings(preset.findingIds);
                      setSelectedCandidateId(null);
                    }}
                    className="px-3 py-2.5 rounded-lg bg-[#0e1523] border border-slate-800 hover:border-rose-500/45 text-left transition-colors flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] sm:text-xs font-medium text-slate-100 leading-snug">
                        {preset.label}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono tabular-nums mt-0.5">
                        {preset.findingIds.length} bulgu
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-[1100px] mx-auto space-y-4 sm:space-y-5">
            {/* Mobile Back-to-Findings Bar */}
            <div className="lg:hidden flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800/90">
              <button
                type="button"
                onClick={() => setMobilePane('findings')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111b2e] border border-slate-700/80 text-xs font-semibold text-slate-100 active:scale-95 transition-transform cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
                <span>Muayene Bulguları ({normalizedSelectedIds.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearFindings();
                  setSelectedCandidateId(null);
                  setMobilePane('findings');
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800/90 text-[11px] font-medium text-slate-200 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Temizle</span>
              </button>
            </div>

            {/* 1. RANKED PROBABILITY LIST: Probable Occluded Vessels & Affected MR Areas */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-semibold text-white">
                    Olası Damar Tıkanıklığı ve MR İnfarkt Alanları
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                    Seçilen{' '}
                    <span className="font-mono tabular-nums text-slate-200">
                      {normalizedSelectedIds.length}
                    </span>{' '}
                    muayene bulgusuna göre olasılık dağılımı — incelemek için bir satıra tıklayın.
                  </p>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-slate-500">
                  Toplam %100 ({candidates.length} olası alan)
                </span>
              </div>

              <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800 bg-[#0d131f] overflow-hidden">
                {candidates.map((cand, index) => {
                  const isActive = cand.id === activeCandidate.id;
                  const barColor =
                    index === 0
                      ? 'bg-rose-500'
                      : index === 1
                        ? 'bg-amber-400'
                        : 'bg-cyan-500/80';
                  const pctColor =
                    index === 0
                      ? 'text-rose-300'
                      : index === 1
                        ? 'text-amber-300'
                        : 'text-cyan-300';

                  return (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => setSelectedCandidateId(cand.id)}
                      className={`w-full text-left px-3.5 sm:px-4 py-2.5 sm:py-3 transition-colors cursor-pointer flex flex-col gap-2 ${
                        isActive ? 'bg-[#131d31]' : 'hover:bg-[#101827]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0 flex-wrap">
                            <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                              {index + 1}.
                            </span>
                            <p className="text-xs sm:text-sm font-semibold text-white truncate">
                              {cand.culpritArtery.name}
                            </p>
                            {cand.isPerforatorOnly && (
                              <span className="text-[10px] font-medium text-emerald-300 bg-emerald-500/12 border border-emerald-500/30 px-1.5 py-0.5 rounded shrink-0">
                                Ana Gövde Açık
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] sm:text-xs text-slate-300 truncate">
                            {cand.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] text-slate-400">
                            <span>Lezyon: {cand.side}</span>
                            <span aria-hidden="true">·</span>
                            <span>MR Kesiti: {cand.primarySliceLevel.shortName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {cand.matchedFindingIds.length}/{normalizedSelectedIds.length} bulgu uyumlu
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`font-mono tabular-nums text-lg sm:text-xl font-bold leading-none ${pctColor}`}
                          >
                            %{cand.probabilityPercent}
                          </span>
                          <p className="text-[10px] text-slate-500 mt-1">Olasılık</p>
                        </div>
                      </div>

                      {/* Calibrated Probability Bar */}
                      <div className="h-1.5 w-full rounded-sm bg-slate-800/90 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-200 ${barColor}`}
                          style={{ width: `${Math.max(cand.probabilityPercent, 2)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. ACTIVE CANDIDATE VISUAL CORRELATION: MR Slice + 3D Occluded Vessel */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
              {/* MR Affected Area Card */}
              <div className="rounded-xl bg-[#0d131f] border border-slate-800 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-cyan-400">
                      MR’da Etkilenen Alan · %{activeCandidate.probabilityPercent} Olasılık
                    </p>
                    <h3 className="text-xs sm:text-sm font-semibold text-white truncate mt-0.5">
                      {currentMRZone?.label ?? activeCandidate.primaryZone.label}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">
                      Kesit:{' '}
                      {activeCandidate.affectedSliceLevels.find((s) => s.id === currentMRSliceLevel)
                        ?.name ?? activeCandidate.primarySliceLevel.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnlargedMRModal(true)}
                    title="MR Kesitini Büyüt"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800/90 hover:bg-slate-700 text-[11px] font-medium text-slate-200 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Maximize2 className="w-3 h-3" />
                    <span>Büyüt</span>
                  </button>
                </div>

                {/* Multi-slice tabs if the probable lesion spans > 1 cortical MR level */}
                {activeCandidate.affectedSliceLevels.length > 1 && (
                  <div className="flex flex-wrap gap-1">
                    {activeCandidate.affectedSliceLevels.map((lvl) => {
                      const active = lvl.id === currentMRSliceLevel;
                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => setActiveSliceOverride(lvl.id)}
                          className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-cyan-500/20 text-cyan-200'
                              : 'bg-[#121a2a] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {lvl.shortName}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="w-full max-w-[290px] aspect-square mx-auto rounded-lg overflow-hidden border border-slate-700/80 bg-[#04060a]">
                  <SingleAxialSliceSVG
                    level={currentMRSliceLevel}
                    activeTerritoryIds={activeTerritoriesForMR}
                    selectedTerritoryId={currentMRZone?.territoryId ?? activeCandidate.territoryId}
                    selectedZoneIds={activeZoneIdsForMR}
                    showZonesOverlay={false}
                    idSuffix={`clinical-rev-${activeCandidate.id}`}
                  />
                </div>

                <div className="space-y-2.5">
                  <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                    {currentMRZone?.dwiSign ?? activeCandidate.primaryZone.dwiSign}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenCandidateInMR(currentMRZone ?? activeCandidate.primaryZone)}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md bg-[#142034] hover:bg-[#1a2a44] border border-cyan-500/35 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                  >
                    <Scan className="w-3.5 h-3.5" />
                    <span>Bu İnfarktı MR Bölümünde Aç</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* 3D Occluded Vessel Preview Card */}
              <div className="rounded-xl bg-[#0d131f] border border-slate-800 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-rose-400">
                    {activeCandidate.isPerforatorOnly
                      ? 'Tıkalı Perforan / Dal · Ana Gövde Açık (3D Harita)'
                      : 'Olası Tıkalı Damar (3D Harita)'}
                  </p>
                  <h3 className="text-xs sm:text-sm font-semibold text-white leading-snug mt-0.5">
                    {activeCandidate.culpritArtery.name}
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">
                    {activeCandidate.culpritArtery.origin || activeCandidate.artery.latinName} ·{' '}
                    {activeCandidate.artery.circulationLabel}
                  </p>
                </div>

                <div className="w-full h-[260px] sm:h-[290px] rounded-lg overflow-hidden border border-slate-800 bg-[#070b12]">
                  <CerebralViewport3D
                    mode="vascular"
                    selectedArteryId={activeCandidate.arteryId}
                    occludedArteries={occludedSetFor3D}
                    selectedRegionId={activeCandidate.primaryZone.regionId}
                    highlightedRegionIds={[activeCandidate.primaryZone.regionId]}
                    highlightedArteryId={activeCandidate.arteryId}
                    focusedTerritoryId={activeCandidate.territoryId}
                    culpritArteryName={activeCandidate.culpritArtery.name}
                    affectedRegionIds={Array.from(
                      new Set([
                        activeCandidate.primaryZone.regionId,
                        ...activeCandidate.syndrome.regionIds,
                      ]),
                    )}
                    affectedRegionSides={affectedRegionSidesFor3D}
                    perforatorOnly={activeCandidate.isPerforatorOnly}
                    focalClotT={activeCandidate.focalClotT}
                    cameraTargetPreset={cameraPresetFor3D}
                    onSelectArtery={() => {}}
                    onSelectRegion={() => {}}
                    compact
                  />
                </div>

                <div className="space-y-2.5">
                  <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
                    <span className="font-semibold text-slate-100">
                      {activeCandidate.syndrome.name}:{' '}
                    </span>
                    {activeCandidate.syndrome.clinicalPearl}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenCandidateIn3D(
                        activeCandidate.arteryId,
                        activeCandidate.syndrome.id,
                        currentMRZone ?? activeCandidate.primaryZone,
                      )
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md bg-rose-600/90 hover:bg-rose-500 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>3D Damar Haritasında İncele</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 3. EXPECTED BEDSIDE EXAM FINDINGS FOR ACTIVE CANDIDATE */}
            <div className="rounded-xl bg-[#0d131f] border border-slate-800 p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-semibold text-white">
                    {activeCandidate.title} — Beklenen Muayene Bulguları
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">
                    Eşleşmeyen beklenen bulguları tıklayarak muayeneye ekleyebilir ve olasılığı
                    güncelleyebilirsiniz.
                  </p>
                </div>
                <span className="font-mono tabular-nums text-[11px] text-slate-400">
                  {activeCandidate.matchedFindingIds.length}/{normalizedSelectedIds.length} seçili
                  bulgu uyumlu
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {activeCandidate.expectedFindingIds.map((fid) => {
                  const isChecked = normalizedSelectedSet.has(fid);
                  return (
                    <button
                      key={fid}
                      type="button"
                      onClick={() => onToggleFinding(fid)}
                      className={`text-left px-3 py-2 rounded-md border text-[11px] sm:text-xs transition-colors cursor-pointer flex items-center gap-2.5 ${
                        isChecked
                          ? 'bg-emerald-500/12 border-emerald-500/40 text-emerald-100'
                          : 'bg-[#0b101b] border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                          isChecked
                            ? 'bg-emerald-500 border-emerald-400 text-[#090e17]'
                            : 'border-slate-600'
                        }`}
                      >
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                      <span className="truncate">{formatAtomicSignLabel(fid)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ENLARGED MR LIGHTBOX MODAL */}
      {enlargedMRModal && activeCandidate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Büyütülmüş MR Kesiti"
          onClick={() => setEnlargedMRModal(false)}
          className="fixed inset-0 z-50 bg-[#04070d]/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[660px] rounded-2xl bg-[#0d131f] border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  MR — {currentMRZone?.label ?? activeCandidate.primaryZone.label}
                </p>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {activeCandidate.culpritArtery.name} · %{activeCandidate.probabilityPercent}{' '}
                  Olasılık
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnlargedMRModal(false)}
                aria-label="Kapat"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex-1 min-h-0 flex items-center justify-center bg-[#060910]">
              <div className="w-full max-w-[min(72vh,580px)] aspect-square rounded-xl overflow-hidden border border-slate-700/80">
                <SingleAxialSliceSVG
                  level={currentMRSliceLevel}
                  activeTerritoryIds={activeTerritoriesForMR}
                  selectedTerritoryId={currentMRZone?.territoryId ?? activeCandidate.territoryId}
                  selectedZoneIds={activeZoneIdsForMR}
                  showZonesOverlay={false}
                  idSuffix={`clinical-modal-${activeCandidate.id}`}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
