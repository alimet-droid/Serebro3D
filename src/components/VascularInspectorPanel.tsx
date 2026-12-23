import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import {
  ARTERIES,
  ArteryId,
  BRAIN_REGIONS,
  CirculationGroup,
  VASCULAR_SYNDROMES,
  computeOccludedCascade,
} from '../data/neurovascularData';
import { NeuroimagingSliceViewer } from './NeuroimagingSliceViewer';

interface VascularInspectorPanelProps {
  selectedArteryId: ArteryId;
  occludedArteries: Set<ArteryId>;
  onSelectArtery: (id: ArteryId) => void;
  onToggleOcclusion: (id: ArteryId) => void;
  onInspectFindingsInMap: (findingIds: string[], regionId: string | null) => void;
  onOpenFullImaging: () => void;
}

type FilterTab = 'all' | 'anterior' | 'posterior' | 'deep';

export const VascularInspectorPanel: React.FC<VascularInspectorPanelProps> = ({
  selectedArteryId,
  occludedArteries,
  onSelectArtery,
  onToggleOcclusion,
  onInspectFindingsInMap,
  onOpenFullImaging,
}) => {
  const [filter, setFilter] = useState<FilterTab>('all');

  const cascade = useMemo(() => computeOccludedCascade(occludedArteries), [occludedArteries]);
  const selectedArtery = useMemo(
    () => ARTERIES.find((a) => a.id === selectedArteryId) ?? ARTERIES[2],
    [selectedArteryId],
  );
  const linkedSyndrome = useMemo(
    () => VASCULAR_SYNDROMES.find((s) => s.id === selectedArtery.syndromeId) ?? null,
    [selectedArtery],
  );

  const featuredArteries = useMemo(() => {
    return ARTERIES.filter((a) => {
      if (!a.featured && a.id !== selectedArteryId && !occludedArteries.has(a.id)) return false;
      if (filter === 'all') return true;
      if (filter === 'anterior') return a.circulation === 'anterior';
      if (filter === 'posterior') return a.circulation === 'posterior';
      return a.circulation === 'perforating' || a.circulation === 'willis';
    });
  }, [filter, selectedArteryId, occludedArteries]);

  const isSelectedDirectOccluded = cascade.directOccluded.has(selectedArtery.id);
  const isSelectedDownstream = cascade.downstreamAffected.has(selectedArtery.id);
  const affectedRegions = BRAIN_REGIONS.filter((r) =>
    selectedArtery.affectedRegionIds.includes(r.id),
  );

  const getArteryStatusText = (id: ArteryId): { text: string; tone: string } => {
    if (cascade.directOccluded.has(id)) {
      return { text: 'Tıkalı (Trombüs)', tone: 'text-rose-400' };
    }
    if (cascade.downstreamAffected.has(id)) {
      return { text: 'Akım Kesildi', tone: 'text-amber-400' };
    }
    return { text: 'Normal Akım', tone: 'text-emerald-400' };
  };

  const selectedStatus = getArteryStatusText(selectedArtery.id);

  const circulationFilterTabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'Tümü' },
    { id: 'anterior', label: 'Ön Dolaşım' },
    { id: 'posterior', label: 'Arka Dolaşım' },
    { id: 'deep', label: 'Willis / Derin' },
  ];

  const circulationColor = (c: CirculationGroup) => {
    if (c === 'anterior') return 'text-rose-300';
    if (c === 'posterior') return 'text-cyan-300';
    return 'text-amber-300';
  };

  return (
    <aside className="flex flex-col h-full bg-[#0d131f] border-l border-slate-800/90 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-800/90 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-100">
            Serebral Arterler ve Tıkanıklık
          </h2>
          <span className="font-mono tabular-nums text-xs text-slate-400">
            {occludedArteries.size > 0
              ? `${occludedArteries.size} aktif tıkanıklık`
              : 'Normal perfüzyon'}
          </span>
        </div>

        {/* Circulation Filter Segmented Control */}
        <div className="mt-3 flex items-center gap-1 p-1 rounded-md bg-[#090e17] border border-slate-800">
          {circulationFilterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`flex-1 px-2 py-1.5 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                filter === tab.id
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* Artery Selector List */}
        <section className="space-y-1.5">
          {featuredArteries.map((art) => {
            const isSelected = art.id === selectedArtery.id;
            const isOccluded = cascade.directOccluded.has(art.id);
            const isDownstream = cascade.downstreamAffected.has(art.id);
            const st = getArteryStatusText(art.id);

            return (
              <div
                key={art.id}
                className={`rounded-lg border transition-colors flex items-center justify-between gap-2 px-3 py-2.5 ${
                  isSelected
                    ? 'bg-[#142034] border-cyan-500/50'
                    : isOccluded
                      ? 'bg-rose-950/25 border-rose-500/40'
                      : 'bg-[#0b101b] border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectArtery(art.id)}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-100 truncate">
                      {art.name}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                    <span className={circulationColor(art.circulation)}>{art.circulationLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {isOccluded || isDownstream ? '0' : art.normalFlowMlMin} mL/dk
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={st.tone}>{st.text}</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onSelectArtery(art.id);
                    onToggleOcclusion(art.id);
                  }}
                  className={`px-2.5 py-1.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    isOccluded
                      ? 'bg-emerald-600/20 border-emerald-500/40 text-emerald-200 hover:bg-emerald-600/30'
                      : 'bg-rose-600/15 border-rose-500/35 text-rose-200 hover:bg-rose-600/30'
                  }`}
                >
                  {isOccluded ? 'Akışı Aç' : 'Tıka'}
                </button>
              </div>
            );
          })}
        </section>

        {/* Selected Artery Clinical Detail & Occlusion Simulation Card */}
        <section className="pt-4 border-t border-slate-800/90 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
              <span>{selectedArtery.latinName}</span>
              <span className={`font-medium ${selectedStatus.tone}`}>{selectedStatus.text}</span>
            </div>
            <h3 className="text-base font-semibold text-white">{selectedArtery.name}</h3>
            <div className="flex items-center gap-3 text-xs text-slate-400 pt-0.5">
              <span>{selectedArtery.circulationLabel}</span>
              <span aria-hidden="true">·</span>
              <span>
                Bazal Akım:{' '}
                <strong className="font-mono tabular-nums text-slate-200">
                  {selectedArtery.normalFlowMlMin} mL/dk
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Anlık:{' '}
                <strong
                  className={`font-mono tabular-nums ${
                    isSelectedDirectOccluded || isSelectedDownstream
                      ? 'text-rose-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {isSelectedDirectOccluded || isSelectedDownstream
                    ? '0 mL/dk'
                    : `${selectedArtery.normalFlowMlMin} mL/dk`}
                </strong>
              </span>
            </div>
          </div>

          {/* Primary Occlusion Action Button */}
          <button
            type="button"
            onClick={() => onToggleOcclusion(selectedArtery.id)}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              isSelectedDirectOccluded
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-rose-600 hover:bg-rose-500 text-white'
            }`}
          >
            {isSelectedDirectOccluded ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Trombüsü Kaldır ve Reperfüzyon Sağla</span>
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" />
                <span>Bu Arterde Tıkanıklık (İskemi) Simüle Et</span>
              </>
            )}
          </button>

          {/* Downstream Warning if occluded */}
          {(isSelectedDirectOccluded || isSelectedDownstream) && (
            <div className="rounded-lg bg-rose-950/35 border border-rose-500/40 p-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {isSelectedDirectOccluded
                    ? 'Aktif İskemik Tıkanıklık Simülasyonu'
                    : 'Proksimal Tıkanıklığa Bağlı Distal Hipoperfüzyon'}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                3D modelde tıkanıklık distalindeki kan akışı durduruldu ve etkilenen beyin dokusu
                iskemik çekirdek (kırmızı) ile penumbra (turuncu) hacmi olarak işaretlendi.
              </p>
            </div>
          )}

          {/* Synchronized Compact MR / BT Axial Slice Preview */}
          <NeuroimagingSliceViewer
            occludedArteries={occludedArteries}
            selectedArteryId={selectedArtery.id}
            highlightedRegionIds={selectedArtery.affectedRegionIds}
            compact
            onOpenFullImaging={onOpenFullImaging}
          />

          {/* Origin & Supplied Brain Regions */}
          <div className="space-y-3 text-xs">
            <div>
              <h4 className="font-semibold text-slate-200 mb-1">Anatomik Seyir</h4>
              <p className="text-slate-400 leading-relaxed">{selectedArtery.originAndCourse}</p>
            </div>

            <div>
              <h4 className="font-semibold text-slate-200 mb-1.5">
                Etkilenen / Beslenen Beyin Bölgeleri
              </h4>
              <ul className="space-y-1 text-slate-300">
                {selectedArtery.suppliedStructures.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">–</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-slate-200 mb-1">Kollateral ve Hemodinamik Not</h4>
              <p className="text-slate-400 leading-relaxed">{selectedArtery.collateralNote}</p>
            </div>
          </div>

          {/* Linked Vascular Syndrome Summary */}
          {linkedSyndrome && (
            <div className="rounded-lg bg-[#11192a] border border-slate-800 p-4 space-y-3">
              <div>
                <p className="text-[11px] text-slate-400">İlgili Vasküler Sendrom Özeti</p>
                <h4 className="mt-0.5 text-sm font-semibold text-slate-100">
                  {linkedSyndrome.name}
                </h4>
              </div>

              <ul className="space-y-1.5 text-xs text-slate-300">
                {linkedSyndrome.cardinalFindings.map((finding) => (
                  <li key={finding} className="flex items-start gap-2">
                    <span className="text-rose-400 mt-0.5">•</span>
                    <span className="leading-relaxed">{finding}</span>
                  </li>
                ))}
              </ul>

              <p className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-slate-800/80">
                {linkedSyndrome.clinicalPearl}
              </p>

              <button
                type="button"
                onClick={() =>
                  onInspectFindingsInMap(
                    linkedSyndrome.findingIds,
                    affectedRegions[0]?.id ?? linkedSyndrome.regionIds[0] ?? null,
                  )
                }
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-[#18243a] hover:bg-[#1e2d48] border border-slate-700 text-xs font-medium text-cyan-200 transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Bulguları Beyin Haritasında Eşleştir</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </section>
      </div>
    </aside>
  );
};
