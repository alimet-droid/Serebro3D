import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  ChevronDown,
  ChevronUp,
  MapPin,
  Scan,
  Stethoscope,
} from 'lucide-react';
import {
  ARTERIES,
  ArteryId,
  BRAIN_REGIONS,
  CirculationGroup,
  TerritoryId,
  VASCULAR_SYNDROMES,
  computeOccludedCascade,
} from '../data/neurovascularData';
import {
  SLICE_LESION_ZONES,
  SliceLesionZone,
  getZoneCulpritArtery,
  resolveMultiZoneOcclusion,
} from '../data/neuroimagingData';
import { NeuroimagingSliceViewer } from './NeuroimagingSliceViewer';

interface VascularInspectorPanelProps {
  selectedArteryId: ArteryId;
  occludedArteries: Set<ArteryId>;
  activeSyndromeId: string | null;
  focusedTerritoryId?: TerritoryId | null;
  selectedLesionZone?: SliceLesionZone | null;
  selectedLesionZones?: SliceLesionZone[];
  onSelectArtery: (id: ArteryId) => void;
  onSelectSyndrome: (syndromeId: string | null) => void;
  onInspectFindingsInMap: (findingIds: string[], regionId: string | null) => void;
  onOpenFullImaging: () => void;
}

type FilterTab = 'all' | 'anterior' | 'posterior' | 'deep';
type SideFilterTab = 'all' | 'Sol' | 'Sağ' | 'Orta Hat';

export const VascularInspectorPanel: React.FC<VascularInspectorPanelProps> = ({
  selectedArteryId,
  occludedArteries,
  activeSyndromeId,
  focusedTerritoryId = null,
  selectedLesionZone = null,
  selectedLesionZones = [],
  onSelectArtery,
  onSelectSyndrome,
  onInspectFindingsInMap,
  onOpenFullImaging,
}) => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [sideFilter, setSideFilter] = useState<SideFilterTab>('all');
  const [arteryListExpanded, setArteryListExpanded] = useState<boolean>(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const prevOccludedCountRef = useRef<number>(occludedArteries.size);

  const cascade = useMemo(() => computeOccludedCascade(occludedArteries), [occludedArteries]);
  const selectedArtery = useMemo(
    () => ARTERIES.find((a) => a.id === selectedArteryId) ?? ARTERIES[2],
    [selectedArteryId],
  );

  const hasAnyOcclusion = occludedArteries.size > 0;

  // Resolve the primary occluded artery marked from MR slices
  const occludedArtery = useMemo(() => {
    if (!hasAnyOcclusion) return null;
    if (
      cascade.directOccluded.has(selectedArtery.id) ||
      cascade.downstreamAffected.has(selectedArtery.id)
    ) {
      return selectedArtery;
    }
    const firstOccludedId = Array.from(occludedArteries)[0];
    return ARTERIES.find((a) => a.id === firstOccludedId) ?? selectedArtery;
  }, [hasAnyOcclusion, cascade, selectedArtery, occludedArteries]);

  const activeArtery = occludedArtery ?? selectedArtery;

  const relatedSyndromes = useMemo(() => {
    const list = VASCULAR_SYNDROMES.filter((s) => s.arteryId === activeArtery.id);
    if (list.length > 0) return list;
    const primary = VASCULAR_SYNDROMES.find((s) => s.id === activeArtery.syndromeId);
    return primary ? [primary] : [];
  }, [activeArtery]);

  const activeSyndrome = useMemo(() => {
    if (activeSyndromeId) {
      const exact = relatedSyndromes.find((s) => s.id === activeSyndromeId);
      if (exact) return exact;
      const globalMatch = VASCULAR_SYNDROMES.find((s) => s.id === activeSyndromeId);
      if (globalMatch) return globalMatch;
    }
    return (
      VASCULAR_SYNDROMES.find((s) => s.id === activeArtery.syndromeId) ??
      relatedSyndromes[0] ??
      null
    );
  }, [activeSyndromeId, relatedSyndromes, activeArtery]);

  // Prefer the exact MR-clicked focal territory when available
  const effectiveFocusedTerritoryId: TerritoryId | null = useMemo(() => {
    if (focusedTerritoryId && hasAnyOcclusion) {
      return focusedTerritoryId;
    }
    if (activeSyndrome && activeSyndrome.regionIds.length > 0) {
      const reg = BRAIN_REGIONS.find((r) => r.id === activeSyndrome.regionIds[0]);
      if (reg && activeArtery.territoryIds.includes(reg.territoryId)) {
        return reg.territoryId;
      }
    }
    return activeArtery.territoryIds[0] ?? null;
  }, [focusedTerritoryId, hasAnyOcclusion, activeSyndrome, activeArtery]);

  const resolvedMulti = useMemo(
    () => resolveMultiZoneOcclusion(selectedLesionZones),
    [selectedLesionZones],
  );

  const resolvedLesionZone = useMemo(() => {
    if (selectedLesionZone) return selectedLesionZone;
    if (effectiveFocusedTerritoryId) {
      return SLICE_LESION_ZONES.find((z) => z.territoryId === effectiveFocusedTerritoryId) ?? null;
    }
    return null;
  }, [selectedLesionZone, effectiveFocusedTerritoryId]);

  const culpritArtery = useMemo(() => {
    if (resolvedMulti) return resolvedMulti.culpritArtery;
    return getZoneCulpritArtery(
      resolvedLesionZone,
      activeArtery.name,
      `${activeArtery.circulationLabel} · ${activeArtery.latinName}`,
    );
  }, [resolvedMulti, resolvedLesionZone, activeArtery]);

  const affectedRegions = useMemo(() => {
    const regionIdSet = new Set<string>();
    if (selectedLesionZones.length > 0) {
      for (const z of selectedLesionZones) {
        regionIdSet.add(z.regionId);
      }
      if (activeSyndrome && !resolvedMulti?.isPerforatorOnly) {
        for (const rid of activeSyndrome.regionIds) {
          regionIdSet.add(rid);
        }
      }
    } else {
      for (const rid of activeArtery.affectedRegionIds) {
        regionIdSet.add(rid);
      }
      if (activeSyndrome) {
        for (const rid of activeSyndrome.regionIds) {
          regionIdSet.add(rid);
        }
      }
      if (effectiveFocusedTerritoryId) {
        for (const reg of BRAIN_REGIONS) {
          if (reg.territoryId === effectiveFocusedTerritoryId) {
            regionIdSet.add(reg.id);
          }
        }
      }
    }
    return BRAIN_REGIONS.filter((r) => regionIdSet.has(r.id));
  }, [activeArtery, selectedLesionZones, activeSyndrome, effectiveFocusedTerritoryId, resolvedMulti]);

  const circulationMatchedArteries = useMemo(() => {
    return ARTERIES.filter((a) => {
      if (filter === 'all') return true;
      if (filter === 'anterior') return a.circulation === 'anterior';
      if (filter === 'posterior') return a.circulation === 'posterior';
      return a.circulation === 'perforating' || a.circulation === 'willis';
    });
  }, [filter]);

  const visibleArteries = useMemo(() => {
    if (sideFilter === 'all') return circulationMatchedArteries;
    return circulationMatchedArteries.filter((a) => a.side === sideFilter);
  }, [circulationMatchedArteries, sideFilter]);

  const groupedArterySections = useMemo(() => {
    const order: ('Sol' | 'Sağ' | 'Orta Hat')[] =
      sideFilter === 'all' ? ['Sol', 'Sağ', 'Orta Hat'] : [sideFilter];

    const sectionMeta: Record<
      'Sol' | 'Sağ' | 'Orta Hat',
      { title: string; accent: string }
    > = {
      Sol: { title: 'Sol Hemisfer Arterleri', accent: 'text-cyan-300' },
      Sağ: { title: 'Sağ Hemisfer Arterleri', accent: 'text-amber-300' },
      'Orta Hat': { title: 'Orta Hat Arterleri', accent: 'text-slate-300' },
    };

    return order
      .map((side) => ({
        side,
        ...sectionMeta[side],
        arteries: visibleArteries.filter((a) => a.side === side),
      }))
      .filter((sec) => sec.arteries.length > 0);
  }, [visibleArteries, sideFilter]);

  const sideCounts = useMemo(() => {
    let sol = 0;
    let sag = 0;
    let orta = 0;
    for (const a of circulationMatchedArteries) {
      if (a.side === 'Sol') sol += 1;
      else if (a.side === 'Sağ') sag += 1;
      else orta += 1;
    }
    return { all: circulationMatchedArteries.length, Sol: sol, Sağ: sag, 'Orta Hat': orta };
  }, [circulationMatchedArteries]);

  useEffect(() => {
    if (occludedArteries.size > prevOccludedCountRef.current || (hasAnyOcclusion && activeSyndromeId)) {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
    prevOccludedCountRef.current = occludedArteries.size;
  }, [occludedArteries.size, selectedArteryId, activeSyndromeId, hasAnyOcclusion]);

  const getArteryStatusText = (id: ArteryId): { text: string; tone: string } => {
    if (cascade.directOccluded.has(id)) {
      if (resolvedMulti?.isPerforatorOnly) {
        return { text: 'Perforan Dalı (Gövde Açık)', tone: 'text-cyan-300 font-semibold' };
      }
      return { text: 'Tıkalı (MR)', tone: 'text-rose-400 font-semibold' };
    }
    if (!resolvedMulti?.isPerforatorOnly && cascade.downstreamAffected.has(id)) {
      return { text: 'Distal Etkilenim', tone: 'text-amber-400' };
    }
    return { text: 'Açık', tone: 'text-emerald-400' };
  };

  const selectedStatus = getArteryStatusText(selectedArtery.id);

  const circulationFilterTabs: { id: FilterTab; label: string }[] = [
    { id: 'all', label: 'Tümü' },
    { id: 'anterior', label: 'Ön Dolaşım' },
    { id: 'posterior', label: 'Arka Dolaşım' },
    { id: 'deep', label: 'Willis / Derin' },
  ];

  const sideFilterTabs: { id: SideFilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'Tümü', count: sideCounts.all },
    { id: 'Sol', label: 'Sol', count: sideCounts.Sol },
    { id: 'Sağ', label: 'Sağ', count: sideCounts.Sağ },
    { id: 'Orta Hat', label: 'Orta Hat', count: sideCounts['Orta Hat'] },
  ];

  const circulationColor = (c: CirculationGroup) => {
    if (c === 'anterior') return 'text-rose-300';
    if (c === 'posterior') return 'text-cyan-300';
    return 'text-amber-300';
  };

  const renderSyndromeClinicalCard = (prominent: boolean) => {
    if (!activeSyndrome) return null;

    return (
      <div
        className={`rounded-lg border p-3.5 space-y-3 ${
          prominent
            ? 'bg-[#121a2c] border-rose-500/40'
            : 'bg-[#11192a] border-slate-800'
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-rose-300">
              <Stethoscope className="w-3.5 h-3.5 shrink-0" />
              <span>{prominent ? 'Aktif Klinik Tablo & Bulgular' : 'İlgili Vasküler Sendrom'}</span>
            </div>
            {activeSyndrome.brainstemLevel && (
              <span className="text-[10px] font-mono text-cyan-300">
                Beyin Sapı · {activeSyndrome.brainstemLevel}
              </span>
            )}
          </div>
          <h4 className="text-sm font-semibold text-white leading-snug">{activeSyndrome.name}</h4>
          {activeSyndrome.eponym && (
            <p className="text-[11px] text-slate-400">{activeSyndrome.eponym}</p>
          )}
        </div>

        {relatedSyndromes.length > 1 && (
          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
            <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
              Bu Arterin Sendrom Varyantları ({relatedSyndromes.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {relatedSyndromes.map((syn) => {
                const isActive = syn.id === activeSyndrome.id;
                const shortTitle = syn.name.split('(')[0].replace('Sendromu', '').trim();
                return (
                  <button
                    key={syn.id}
                    type="button"
                    onClick={() => onSelectSyndrome(syn.id)}
                    className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer border ${
                      isActive
                        ? 'bg-rose-500/25 border-rose-400/60 text-white'
                        : 'bg-[#0a101b] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {shortTitle}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-slate-200">Kardinal Klinik Bulgular</p>
          <ul className="space-y-1.5 text-xs text-slate-200">
            {activeSyndrome.cardinalFindings.map((finding) => (
              <li key={finding} className="flex items-start gap-2">
                <span className="text-rose-400 mt-0.5">•</span>
                <span className="leading-relaxed">{finding}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[11px] text-slate-300 leading-relaxed pt-2 border-t border-slate-800/80">
          <strong className="text-cyan-300 font-medium">Klinik İpucu: </strong>
          {activeSyndrome.clinicalPearl}
        </p>

        <button
          type="button"
          onClick={() =>
            onInspectFindingsInMap(
              activeSyndrome.findingIds,
              activeSyndrome.regionIds[0] ?? affectedRegions[0]?.id ?? null,
            )
          }
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-[#18243a] hover:bg-[#1e2d48] border border-slate-700 text-xs font-medium text-cyan-200 transition-colors cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Bulguları Nörolojik Haritada Göster</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  return (
    <aside className="flex flex-col h-full bg-[#0d131f] border-l border-slate-800/90 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-slate-800/90 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-100">
            {hasAnyOcclusion ? 'Tıkalı Damar ve Etkilenen Bölgeler' : '3D Serebral Arter Haritası'}
          </h2>
          <span
            className={`font-mono tabular-nums text-xs ${
              hasAnyOcclusion
                ? resolvedMulti?.isPerforatorOnly
                  ? 'text-cyan-300 font-semibold'
                  : 'text-rose-400 font-semibold'
                : 'text-slate-400'
            }`}
          >
            {hasAnyOcclusion
              ? resolvedMulti?.isPerforatorOnly
                ? 'Perforan dal (gövde açık)'
                : `${occludedArteries.size} tıkalı damar`
              : 'MR seçimi bekleniyor'}
          </span>
        </div>

        {/* Show filters directly when no occlusion, or inside collapsible list when occluded */}
        {!hasAnyOcclusion && (
          <>
            <div className="mt-2.5 flex items-center gap-1 p-1 rounded-md bg-[#090e17] border border-slate-800">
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

            <div className="mt-1.5 flex items-center gap-1 p-1 rounded-md bg-[#090e17] border border-slate-800">
              {sideFilterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSideFilter(tab.id)}
                  className={`flex-1 px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer flex items-center justify-center gap-1 ${
                    sideFilter === tab.id
                      ? 'bg-slate-700/80 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[10px] opacity-75">({tab.count})</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Scrollable Inspector Body */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-4">
        {/* WHEN AN INFARCT ZONE IS MARKED IN MR: Show Occluded Artery + Affected Regions + Clinical + MR */}
        {hasAnyOcclusion && occludedArtery ? (
          <section className="space-y-3.5 pb-4 border-b border-slate-800/90">
            {/* 1. Active Occluded Vessel Header */}
            <div className="rounded-lg bg-blue-950/35 border border-blue-500/45 p-2.5 sm:p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-blue-300">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {resolvedMulti?.isMainTrunkUpgrade
                          ? 'Tıkalı Ana Branş / Kök'
                          : resolvedMulti?.isPerforatorOnly
                            ? 'Tıkalı Perforan / Dal'
                            : 'Tıkalı Sorumlu Arter'}
                      </span>
                    </div>
                    {resolvedMulti?.isPerforatorOnly && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 font-mono text-[9px] font-semibold text-emerald-200 shrink-0">
                        Ana Gövde Açık
                      </span>
                    )}
                  </div>
                  <h3 className="mt-0.5 text-xs sm:text-sm font-bold text-white leading-snug">
                    {culpritArtery.name}
                  </h3>
                  <p className="text-[10px] sm:text-[11px] text-slate-300 mt-0.5">
                    {culpritArtery.origin || `${occludedArtery.circulationLabel} · ${occludedArtery.latinName}`}
                  </p>
                  {resolvedMulti?.trunkExplanation && (
                    <p className="text-[10px] text-blue-200/90 leading-snug mt-1 pt-1 border-t border-blue-500/25">
                      {resolvedMulti.trunkExplanation}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenFullImaging}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-[11px] font-semibold text-cyan-200 transition-colors cursor-pointer"
              >
                <Scan className="w-3.5 h-3.5" />
                <span>MR&apos;dan Bölge İşaretle / Düzenle</span>
              </button>
            </div>

            {/* 2. Dedicated Affected Brain Regions & Anatomical Structures Card */}
            <div className="rounded-lg bg-[#0b111d] border border-cyan-500/30 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                  <Brain className="w-4 h-4 shrink-0" />
                  <span>Etkilenen Beyin Bölgeleri</span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  {occludedArtery.side}
                </span>
              </div>

              {affectedRegions.length > 0 && (
                <div className="space-y-1.5">
                  {affectedRegions.map((reg) => (
                    <div
                      key={reg.id}
                      className="rounded-md bg-[#11192a] border border-slate-800/90 px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-100">
                          {reg.shortName}
                        </span>
                        {reg.brodmann && (
                          <span className="font-mono text-[10px] text-cyan-300 shrink-0">
                            {reg.brodmann}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                        {reg.clinicalEffect}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                <p className="text-[11px] font-semibold text-slate-200">
                  Etkilenen Anatomik Yapılar ve Sulama Alanı
                </p>
                <ul className="space-y-1 text-[11px] text-slate-300">
                  {(activeSyndrome?.affectedStructures ?? occludedArtery.suppliedStructures).map(
                    (item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-rose-400 mt-0.5">•</span>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>

            {/* 3. Active Clinical Findings & Syndrome Card */}
            {renderSyndromeClinicalCard(true)}

            {/* 4. Correlated MR Slice Preview */}
            <NeuroimagingSliceViewer
              occludedArteries={occludedArteries}
              selectedArteryId={occludedArtery.id}
              selectedZoneId={resolvedLesionZone?.id ?? null}
              selectedZones={selectedLesionZones}
              highlightedRegionIds={
                activeSyndrome?.regionIds ?? occludedArtery.affectedRegionIds
              }
              focusedTerritoryId={effectiveFocusedTerritoryId}
              compact
              largeCompact
              onOpenFullImaging={onOpenFullImaging}
            />
          </section>
        ) : (
          /* NO MR REGION MARKED YET: Direct prompt to mark on MR slices (compact on mobile) */
          <section className="rounded-lg bg-[#111a2c] border border-cyan-500/35 p-2.5 sm:p-4 space-y-2 sm:space-y-3">
            <div className="flex items-center gap-1.5 sm:gap-2 text-cyan-300 text-[11px] sm:text-xs font-semibold">
              <Scan className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>MR Kesitinden İnfarkt Bölgesi İşaretleyin</span>
            </div>
            <p className="text-[10px] sm:text-xs text-slate-300 leading-snug sm:leading-relaxed">
              MR kesitlerinde işaretlenen alanlara göre tıkalı damar 3D haritada, etkilenen
              bölgeler ve klinik bulgular burada gösterilir.
            </p>
            <button
              type="button"
              onClick={onOpenFullImaging}
              className="w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 sm:py-2.5 rounded-md bg-cyan-500 hover:bg-cyan-400 text-[#090e17] text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
            >
              <Scan className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>MR Kesitinden Bölge İşaretle</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>
        )}

        {/* Read-only Bilateral Artery Reference List (Camera Focus Only — No Tıka/Aç Buttons) */}
        <section className="space-y-3">
          {hasAnyOcclusion && (
            <button
              type="button"
              onClick={() => setArteryListExpanded((prev) => !prev)}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white py-1 cursor-pointer"
            >
              <span>Tüm Serebral Arterler — 3D Odak ({ARTERIES.length})</span>
              {arteryListExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>
          )}

          {(!hasAnyOcclusion || arteryListExpanded) && (
            <div className="space-y-3">
              {hasAnyOcclusion && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1 p-1 rounded-md bg-[#090e17] border border-slate-800">
                    {circulationFilterTabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setFilter(tab.id)}
                        className={`flex-1 px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                          filter === tab.id
                            ? 'bg-cyan-500/20 text-cyan-200'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-md bg-[#090e17] border border-slate-800">
                    {sideFilterTabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSideFilter(tab.id)}
                        className={`flex-1 px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap cursor-pointer flex items-center justify-center gap-1 ${
                          sideFilter === tab.id
                            ? 'bg-slate-700/80 text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span className="font-mono text-[10px] opacity-75">({tab.count})</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {groupedArterySections.map((section) => (
                  <div key={section.side} className="space-y-1.5">
                    <div className="flex items-center justify-between px-0.5">
                      <h3 className={`text-[11px] font-semibold uppercase tracking-wider ${section.accent}`}>
                        {section.title}
                      </h3>
                      <span className="font-mono text-[10px] text-slate-500">
                        {section.arteries.length} arter
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {section.arteries.map((art) => {
                        const isSelected = art.id === selectedArtery.id;
                        const isOccluded = cascade.directOccluded.has(art.id);
                        const st = getArteryStatusText(art.id);

                        return (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => onSelectArtery(art.id)}
                            className={`w-full text-left rounded-lg border transition-colors flex items-center justify-between gap-2 px-3 py-2 cursor-pointer ${
                              isSelected
                                ? 'bg-[#142034] border-cyan-500/50'
                                : isOccluded
                                  ? 'bg-rose-950/25 border-rose-500/40'
                                  : 'bg-[#0b101b] border-slate-800/80 hover:border-slate-700'
                            }`}
                          >
                            <div className="min-w-0">
                              <span className="block text-xs font-semibold text-slate-100 truncate">
                                {art.name}
                              </span>
                              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                                <span className={circulationColor(art.circulation)}>
                                  {art.circulationLabel}
                                </span>
                              </div>
                            </div>
                            <span className={`text-[11px] whitespace-nowrap shrink-0 ${st.tone}`}>
                              {st.text}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Selected Artery Anatomical Course & Reference Details */}
        <section className="pt-4 border-t border-slate-800/90 space-y-4">
          {!hasAnyOcclusion && (
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span>{selectedArtery.latinName}</span>
                <span className={`font-medium ${selectedStatus.tone}`}>
                  {selectedStatus.text}
                </span>
              </div>
              <h3 className="text-base font-semibold text-white">{selectedArtery.name}</h3>
              <p className="text-xs text-slate-400 pt-0.5">{selectedArtery.circulationLabel}</p>
            </div>
          )}

          <div className="space-y-3 text-xs">
            <div>
              <h4 className="font-semibold text-slate-200 mb-1">Anatomik Seyir</h4>
              <p className="text-slate-400 leading-relaxed">{activeArtery.originAndCourse}</p>
            </div>

            <div>
              <h4 className="font-semibold text-slate-200 mb-1.5">
                Beslenen Beyin Bölgeleri
              </h4>
              <ul className="space-y-1 text-slate-300">
                {activeArtery.suppliedStructures.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">–</span>
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-slate-200 mb-1">Kollateral ve Hemodinamik Not</h4>
              <p className="text-slate-400 leading-relaxed">{activeArtery.collateralNote}</p>
            </div>
          </div>

          {!hasAnyOcclusion && renderSyndromeClinicalCard(false)}
        </section>
      </div>
    </aside>
  );
};
