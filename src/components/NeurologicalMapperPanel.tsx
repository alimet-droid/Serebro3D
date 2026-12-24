import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Check,
  Crosshair,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  ArteryId,
  BRAIN_REGIONS,
  FindingCategory,
  LocalizationMatch,
  NEUROLOGICAL_FINDINGS,
  localizeFindings,
} from '../data/neurovascularData';
import { NeuroimagingSliceViewer } from './NeuroimagingSliceViewer';

interface NeurologicalMapperPanelProps {
  selectedFindingIds: string[];
  selectedRegionId: string | null;
  occludedArteries: Set<ArteryId>;
  onToggleFinding: (findingId: string) => void;
  onSetFindings: (findingIds: string[]) => void;
  onClearFindings: () => void;
  onSelectRegion: (regionId: string) => void;
  onSimulateArteryOcclusion: (arteryId: ArteryId, syndromeId?: string) => void;
  onOpenFullImaging: () => void;
}

const CATEGORIES: ('Tümü' | FindingCategory)[] = [
  'Tümü',
  'Motor',
  'Dil ve Konuşma',
  'Görme',
  'Duyu',
  'Beyin Sapı / Kraniyal Sinir',
  'Serebellar / Kognitif',
];

const CLINICAL_PRESETS: { label: string; findingIds: string[] }[] = [
  {
    label: 'Broca + Yüz-Kol (Sol MCA)',
    findingIds: ['broca_aphasia', 'contra_face_arm_weakness', 'gaze_deviation'],
  },
  {
    label: 'Wallenberg (Lat. Medulla)',
    findingIds: ['dysarthria_dysphagia', 'ipsi_horner', 'crossed_pain_temp'],
  },
  {
    label: 'Dejerine (Medial Medulla)',
    findingIds: ['ipsi_cn12_tongue', 'contra_body_hemiparesis_face_spared', 'contra_vib_prop_loss'],
  },
  {
    label: 'Millard-Gubler (Kaudal Pons)',
    findingIds: ['ipsi_cn6_abducens', 'ipsi_facial_palsy_only', 'contra_face_arm_weakness'],
  },
  {
    label: 'Foville (Pons Yatay Bakış)',
    findingIds: ['ipsi_horizontal_gaze_palsy', 'ipsi_facial_palsy_only', 'contra_face_arm_weakness'],
  },
  {
    label: 'Benedikt (Mezensefalon)',
    findingIds: ['cn3_palsy_diplopia', 'contra_rubral_tremor_ataxia', 'contra_vib_prop_loss'],
  },
];

export const NeurologicalMapperPanel: React.FC<NeurologicalMapperPanelProps> = ({
  selectedFindingIds,
  selectedRegionId,
  occludedArteries,
  onToggleFinding,
  onSetFindings,
  onClearFindings,
  onSelectRegion,
  onSimulateArteryOcclusion,
  onOpenFullImaging,
}) => {
  const [activeCategory, setActiveCategory] = useState<'Tümü' | FindingCategory>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');

  const matches: LocalizationMatch[] = useMemo(
    () => localizeFindings(selectedFindingIds),
    [selectedFindingIds],
  );

  const topMatch = matches[0] ?? null;

  const selectedRegion = useMemo(
    () => BRAIN_REGIONS.find((r) => r.id === selectedRegionId) ?? null,
    [selectedRegionId],
  );

  const filteredFindings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return NEUROLOGICAL_FINDINGS.filter((f) => {
      if (activeCategory !== 'Tümü' && f.category !== activeCategory) return false;
      if (!q) return true;
      return (
        f.label.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  const selectedFindingObjects = useMemo(
    () => NEUROLOGICAL_FINDINGS.filter((f) => selectedFindingIds.includes(f.id)),
    [selectedFindingIds],
  );

  return (
    <aside className="flex flex-col h-full bg-[#0d131f] border-l border-slate-800/90 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-800/90 shrink-0">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-100">
            Bulgu Toplayıcı ve Lezyon Eşleştirme
          </h2>
          {selectedFindingIds.length > 0 && (
            <button
              type="button"
              onClick={onClearFindings}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Temizle</span>
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-400 leading-relaxed">
          Nörolojik bulguları tıklayarak toplayın; sistem etkilenen beyin bölgesini ve sorumlu arteri
          harita üzerinde anlık olarak işaretler.
        </p>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* Collected Findings Summary & Live Localization Result */}
        {selectedFindingIds.length > 0 && topMatch ? (
          <section className="space-y-4 pb-5 border-b border-slate-800/90">
            {/* Collected Findings List */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Toplanan Bulgular</span>
                <span className="font-mono tabular-nums text-cyan-300">
                  {selectedFindingIds.length} bulgu seçili
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedFindingObjects.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onToggleFinding(f.id)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/15 border border-cyan-500/35 text-xs font-medium text-cyan-100 hover:bg-cyan-500/25 transition-colors cursor-pointer"
                  >
                    <span>{f.shortLabel}</span>
                    <X className="w-3 h-3 text-cyan-300" />
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Localization Result: Affected Brain Region + Responsible Artery */}
            <div className="rounded-lg bg-[#121b2d] border border-rose-500/35 p-4 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-rose-300 font-medium">
                    En Olası Etkilenen Beyin Bölgesi
                  </p>
                  <h3 className="mt-0.5 text-sm font-semibold text-white">
                    {topMatch.region.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {topMatch.region.hemisphere}
                    {topMatch.region.brodmann ? ` · ${topMatch.region.brodmann}` : ''}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono tabular-nums text-lg font-semibold text-rose-400 leading-none">
                    %{topMatch.confidencePercent}
                  </p>
                  <p className="mt-1 font-mono tabular-nums text-[11px] text-slate-400">
                    {topMatch.matchedFindingIds.length}/{selectedFindingIds.length} bulgu
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/90 space-y-1">
                <p className="text-xs text-slate-400">Sorumlu Arter</p>
                <p className="text-sm font-semibold text-cyan-200">{topMatch.artery.name}</p>
                <p className="text-xs text-slate-400">
                  {topMatch.artery.latinName} · {topMatch.artery.circulationLabel}
                </p>
              </div>

              {topMatch.syndrome && (
                <div className="pt-3 border-t border-slate-800/90 space-y-1">
                  <p className="text-xs text-slate-400">Uyumlu Vasküler Sendrom</p>
                  <p className="text-xs font-semibold text-slate-100">{topMatch.syndrome.name}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {topMatch.syndrome.clinicalPearl}
                  </p>
                </div>
              )}

              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onSimulateArteryOcclusion(topMatch.artery.id, topMatch.syndrome?.id)
                  }
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Sorumlu Arteri 3D&apos;de Tıka ve Simüle Et</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Live Correlated MR / BT Axial Slice Preview for Collected Findings */}
            <NeuroimagingSliceViewer
              occludedArteries={occludedArteries}
              selectedArteryId={topMatch.artery.id}
              highlightedRegionIds={[topMatch.region.id]}
              compact
              onOpenFullImaging={onOpenFullImaging}
            />

            {/* Differential / Alternative Localizations */}
            {matches.length > 1 && (
              <div className="space-y-2">
                <p className="text-xs text-slate-400 font-medium">
                  Diğer Olası Lezyon Yerleşimleri (Ayırıcı Tanı)
                </p>
                <div className="divide-y divide-slate-800/80 border border-slate-800/90 rounded-lg bg-[#0b101b]">
                  {matches.slice(1, 4).map((m) => (
                    <button
                      key={m.region.id}
                      type="button"
                      onClick={() => onSelectRegion(m.region.id)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-800/40 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-200 truncate">
                          {m.region.name}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {m.artery.name} · {m.matchedFindingIds.length}/{selectedFindingIds.length}{' '}
                          bulgu
                        </p>
                      </div>
                      <span className="font-mono tabular-nums text-xs text-amber-300 shrink-0">
                        %{m.confidencePercent}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        ) : (
          /* Quick Clinical Scenario Presets when no findings selected yet */
          <section className="pb-4 border-b border-slate-800/90 space-y-2.5">
            <p className="text-xs text-slate-400 font-medium">
              Hızlı Klinik Kombinasyon Örnekleri
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {CLINICAL_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onSetFindings(preset.findingIds)}
                  className="text-left px-3 py-2 rounded-md bg-[#11192a] border border-slate-800 hover:border-cyan-500/40 text-xs text-slate-200 hover:text-white transition-colors flex items-center justify-between cursor-pointer"
                >
                  <span>{preset.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Clicked Brain Map Region Detail (Bi-directional map -> findings inspection) */}
        {selectedRegion && (
          <section className="pb-4 border-b border-slate-800/90 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-cyan-300">
                <Crosshair className="w-3.5 h-3.5" />
                <span>Haritada Seçilen Bölge</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {selectedRegion.brodmann ?? selectedRegion.hemisphere}
              </span>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-100">{selectedRegion.name}</h4>
              <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                {selectedRegion.functionSummary}
              </p>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                <strong className="text-slate-100 font-medium">Lezyon Etkisi: </strong>
                {selectedRegion.clinicalEffect}
              </p>
              <p className="mt-1.5 text-xs text-cyan-300">
                Besleyen Arter: {selectedRegion.primaryArteryName}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {selectedRegion.findingIds.map((fid) => {
                const f = NEUROLOGICAL_FINDINGS.find((item) => item.id === fid);
                if (!f) return null;
                const active = selectedFindingIds.includes(fid);
                return (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => onToggleFinding(fid)}
                    className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-100'
                        : 'bg-[#11192a] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {f.shortLabel}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Clickable Neurological Findings Selector */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-200">
              Nörolojik Bulguları Seçin ve Toplayın
            </h3>
            <span className="text-[11px] font-mono tabular-nums text-slate-500">
              {filteredFindings.length} bulgu
            </span>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Bulgu ara (afazi, hemianopsi, Horner, ataksi...)"
              className="w-full pl-8 pr-3 py-2 rounded-md bg-[#090e17] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
            />
          </div>

          {/* Category Filter Buttons */}
          <div className="flex flex-wrap gap-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-cyan-500/20 text-cyan-200'
                    : 'bg-[#11192a] text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Findings Checkable List */}
          <div className="space-y-1.5">
            {filteredFindings.map((finding) => {
              const checked = selectedFindingIds.includes(finding.id);
              return (
                <button
                  key={finding.id}
                  type="button"
                  onClick={() => onToggleFinding(finding.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer flex items-start gap-3 ${
                    checked
                      ? 'bg-cyan-500/12 border-cyan-500/45'
                      : 'bg-[#0b101b] border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                      checked
                        ? 'bg-cyan-500 border-cyan-400 text-[#090e17]'
                        : 'border-slate-600 bg-transparent'
                    }`}
                  >
                    {checked && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`text-xs font-medium leading-snug ${
                          checked ? 'text-white' : 'text-slate-200'
                        }`}
                      >
                        {finding.label}
                      </p>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                      {finding.description}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {finding.category} · {finding.lateralizationNote}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
};
