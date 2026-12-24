import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  RotateCcw,
  Scan,
  Stethoscope,
} from 'lucide-react';
import {
  ARTERIES,
  ArteryId,
  BRAIN_REGIONS,
  CAMERA_PRESETS,
  TerritoryId,
  VASCULAR_SYNDROMES,
  localizeFindings,
} from './data/neurovascularData';
import {
  SLICE_LESION_ZONES,
  SliceLesionZone,
  areZonesSameArterialTree,
  getZoneCulpritArtery,
  resolveMultiZoneOcclusion,
} from './data/neuroimagingData';
import {
  inferOcclusionsFromFindings,
  normalizeToAtomicSignIds,
} from './data/clinicalReverseEngine';
import { AndroidBottomSheet } from './components/AndroidBottomSheet';
import { AndroidInstallButton, OfflineIndicator } from './components/AndroidInstallButton';
import { CerebralViewport3D } from './components/CerebralViewport3D';
import { ClinicalReverseDiagnosticView } from './components/ClinicalReverseDiagnosticView';
import { NeuroimagingSliceViewer } from './components/NeuroimagingSliceViewer';
import { OpeningModeSelector } from './components/OpeningModeSelector';
import { VascularInspectorPanel } from './components/VascularInspectorPanel';
import { VascularSyndromesAtlas } from './components/VascularSyndromesAtlas';

type ActiveTab = 'home' | 'imaging' | 'clinical' | 'vascular' | 'syndromes';

interface SnackbarState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const NAV_ITEMS: {
  id: Exclude<ActiveTab, 'home'>;
  label: string;
  shortLabel: string;
  icon: typeof Activity;
}[] = [
  { id: 'imaging', label: 'MR', shortLabel: 'MR', icon: Scan },
  { id: 'clinical', label: 'Klinik', shortLabel: 'Klinik', icon: Stethoscope },
  { id: 'vascular', label: '3D Damar Haritası', shortLabel: '3D Damar', icon: Activity },
  { id: 'syndromes', label: 'Vasküler Sendromlar', shortLabel: 'Sendromlar', icon: BookOpen },
];

function getInitialTab(): ActiveTab {
  if (typeof window === 'undefined') return 'home';
  const tab = new URLSearchParams(window.location.search).get('tab');
  if (tab === 'clinical' || tab === 'imaging' || tab === 'syndromes' || tab === 'vascular') {
    return tab;
  }
  if (tab === 'map') return 'clinical';
  return 'home';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(getInitialTab);

  // Vascular Simulation State
  const [selectedArteryId, setSelectedArteryId] = useState<ArteryId>('mca_m1_l');
  const [occludedArteries, setOccludedArteries] = useState<Set<ArteryId>>(() => new Set());
  const [activeSyndromeId, setActiveSyndromeId] = useState<string | null>(null);
  const [focusedImagingTerritoryId, setFocusedImagingTerritoryId] = useState<TerritoryId | null>(null);
  const [selectedLesionZones, setSelectedLesionZones] = useState<SliceLesionZone[]>([]);
  const [occlusionSheetTrigger, setOcclusionSheetTrigger] = useState<number>(0);

  const selectedLesionZone = selectedLesionZones[selectedLesionZones.length - 1] ?? null;
  const resolvedMultiOcclusion = useMemo(
    () => resolveMultiZoneOcclusion(selectedLesionZones),
    [selectedLesionZones],
  );

  // Neurological Brain Map & Findings Collector State
  const [selectedFindingIds, setSelectedFindingIds] = useState<string[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);

  // Camera Target Preset (with nonce to allow re-focusing same preset)
  const [cameraTargetPreset, setCameraTargetPreset] = useState<{
    position: [number, number, number];
    target: [number, number, number];
    nonce: number;
  } | null>(null);
  const cameraNonceRef = useRef(1);

  // Snackbar Toast
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);
  const snackbarTimerRef = useRef<number | null>(null);

  const showSnackbar = useCallback((next: SnackbarState) => {
    setSnackbar(next);
    if (snackbarTimerRef.current) {
      window.clearTimeout(snackbarTimerRef.current);
    }
    snackbarTimerRef.current = window.setTimeout(() => {
      setSnackbar(null);
    }, 4200);
  }, []);

  useEffect(() => {
    return () => {
      if (snackbarTimerRef.current) window.clearTimeout(snackbarTimerRef.current);
    };
  }, []);

  const focusCamera = useCallback(
    (position: [number, number, number], target: [number, number, number]) => {
      cameraNonceRef.current += 1;
      setCameraTargetPreset({
        position,
        target,
        nonce: cameraNonceRef.current,
      });
    },
    [],
  );

  const focusCameraOnArtery = useCallback(
    (arteryId: ArteryId) => {
      const art = ARTERIES.find((a) => a.id === arteryId);
      if (art) {
        focusCamera(art.focusCamera.position, art.focusCamera.target);
      }
    },
    [focusCamera],
  );

  const clinicalCandidates = useMemo(
    () => inferOcclusionsFromFindings(selectedFindingIds, 'auto'),
    [selectedFindingIds],
  );

  const topClinicalCandidate = clinicalCandidates[0] ?? null;

  const localizationMatches = useMemo(
    () => localizeFindings(selectedFindingIds),
    [selectedFindingIds],
  );

  const topLocalizedMatch = localizationMatches[0] ?? null;

  const selectedArteryObj = useMemo(
    () => ARTERIES.find((a) => a.id === selectedArteryId) ?? ARTERIES[2],
    [selectedArteryId],
  );

  const highlightedRegionIds = useMemo(() => {
    if (clinicalCandidates.length > 0) {
      return clinicalCandidates.slice(0, 3).map((c) => c.primaryZone.regionId);
    }
    if (localizationMatches.length > 0) {
      return localizationMatches.slice(0, 3).map((m) => m.region.id);
    }
    if (selectedRegionId) return [selectedRegionId];
    return [];
  }, [clinicalCandidates, localizationMatches, selectedRegionId]);

  const highlightedArteryId: ArteryId | null = useMemo(() => {
    if (activeTab === 'clinical') {
      if (topClinicalCandidate) return topClinicalCandidate.arteryId;
      if (topLocalizedMatch) return topLocalizedMatch.artery.id;
      if (selectedRegionId) {
        const reg = BRAIN_REGIONS.find((r) => r.id === selectedRegionId);
        return reg ? reg.primaryArteryId : null;
      }
      return null;
    }
    return selectedArteryId;
  }, [activeTab, topClinicalCandidate, topLocalizedMatch, selectedRegionId, selectedArteryId]);

  const handleSelectArtery = useCallback(
    (id: ArteryId) => {
      setSelectedArteryId(id);
      if (occludedArteries.size === 0) {
        const art = ARTERIES.find((a) => a.id === id);
        setActiveSyndromeId(art?.syndromeId ?? null);
        setFocusedImagingTerritoryId(null);
      }
      focusCameraOnArtery(id);
    },
    [focusCameraOnArtery, occludedArteries.size],
  );

  const handleSelectRegion = useCallback(
    (regionId: string) => {
      setSelectedRegionId(regionId);
      const region = BRAIN_REGIONS.find((r) => r.id === regionId);
      if (region) {
        setSelectedArteryId(region.primaryArteryId);
        setActiveSyndromeId(region.syndromeId ?? null);
        focusCameraOnArtery(region.primaryArteryId);
      }
    },
    [focusCameraOnArtery],
  );

  const handleToggleFinding = useCallback((findingId: string) => {
    setSelectedFindingIds((prev) => {
      const normalized = normalizeToAtomicSignIds(prev);
      return normalized.includes(findingId)
        ? normalized.filter((id) => id !== findingId)
        : [...normalized, findingId];
    });
  }, []);

  const handleSetFindings = useCallback((findingIds: string[]) => {
    setSelectedFindingIds(normalizeToAtomicSignIds(findingIds));
  }, []);

  const applyZonesToSimulation = useCallback(
    (nextZones: SliceLesionZone[], notifyMessage?: string) => {
      setSelectedLesionZones(nextZones);
      if (nextZones.length === 0) {
        setOccludedArteries(new Set());
        setSelectedRegionId(null);
        setActiveSyndromeId(null);
        setFocusedImagingTerritoryId(null);
        if (notifyMessage) showSnackbar({ message: notifyMessage });
        return;
      }

      const resolved = resolveMultiZoneOcclusion(nextZones);
      const latest = nextZones[nextZones.length - 1];
      const primaryArteryId = resolved?.primaryArteryId ?? latest.arteryId;
      const occludedIds = resolved?.occludedArteryIds ?? [latest.arteryId];

      setSelectedArteryId(primaryArteryId);
      setSelectedRegionId(latest.regionId);
      setActiveSyndromeId(resolved?.syndromeId ?? latest.syndromeId);
      setFocusedImagingTerritoryId(latest.territoryId);
      setOccludedArteries(new Set(occludedIds));
      focusCameraOnArtery(primaryArteryId);

      if (notifyMessage) {
        showSnackbar({ message: notifyMessage });
      }
    },
    [focusCameraOnArtery, showSnackbar],
  );

  const handleSimulateArteryOcclusion = useCallback(
    (arteryId: ArteryId, syndromeId?: string) => {
      // Preserve active multi-zone selection when opening Full 3D Map from MR
      if (selectedLesionZones.length > 1 && resolvedMultiOcclusion?.primaryArteryId === arteryId) {
        setSelectedArteryId(arteryId);
        setActiveSyndromeId(syndromeId ?? resolvedMultiOcclusion.syndromeId);
        setOccludedArteries(new Set(resolvedMultiOcclusion.occludedArteryIds));
        setOcclusionSheetTrigger((c) => c + 1);
        setActiveTab('vascular');
        focusCameraOnArtery(arteryId);
        showSnackbar({
          message: `${resolvedMultiOcclusion.culpritArtery.name} — ${selectedLesionZones.length} MR alanı 3D haritada`,
          actionLabel: 'MR Gör',
          onAction: () => setActiveTab('imaging'),
        });
        return;
      }

      const art = ARTERIES.find((a) => a.id === arteryId);
      const syn = syndromeId ? VASCULAR_SYNDROMES.find((s) => s.id === syndromeId) : null;
      const matchedZone =
        (selectedLesionZone &&
        selectedLesionZone.arteryId === arteryId &&
        (!syndromeId || selectedLesionZone.syndromeId === syndromeId)
          ? selectedLesionZone
          : null) ??
        SLICE_LESION_ZONES.find(
          (z) => z.arteryId === arteryId && (!syndromeId || z.syndromeId === syndromeId),
        ) ??
        (syndromeId ? SLICE_LESION_ZONES.find((z) => z.syndromeId === syndromeId) : null) ??
        null;

      setSelectedArteryId(arteryId);
      setActiveSyndromeId(syndromeId ?? art?.syndromeId ?? null);
      if (matchedZone) {
        setSelectedLesionZones([matchedZone]);
        setFocusedImagingTerritoryId(matchedZone.territoryId);
        setSelectedRegionId(matchedZone.regionId);
      } else if (syn && syn.regionIds.length > 0) {
        setSelectedLesionZones([]);
        setSelectedRegionId(syn.regionIds[0]);
        const reg = BRAIN_REGIONS.find((r) => r.id === syn.regionIds[0]);
        setFocusedImagingTerritoryId(reg?.territoryId ?? null);
      } else {
        setSelectedLesionZones([]);
        setFocusedImagingTerritoryId(null);
      }
      setOccludedArteries(new Set([arteryId]));
      setOcclusionSheetTrigger((c) => c + 1);
      setActiveTab('vascular');
      focusCameraOnArtery(arteryId);
      const culprit = getZoneCulpritArtery(matchedZone, syn?.arteryName ?? art?.name);
      showSnackbar({
        message: `${culprit.name} — 3D tıkanma ve etkilenen bölgeler yan panelde`,
        actionLabel: 'MR Gör',
        onAction: () => setActiveTab('imaging'),
      });
    },
    [focusCameraOnArtery, resolvedMultiOcclusion, selectedLesionZone, selectedLesionZones.length, showSnackbar],
  );

  const handleInspectFindingsInMap = useCallback(
    (findingIds: string[], regionId: string | null) => {
      const atomicIds = normalizeToAtomicSignIds(findingIds);
      setSelectedFindingIds(atomicIds);
      setSelectedRegionId(regionId);
      setActiveTab('clinical');
      const candidates = inferOcclusionsFromFindings(atomicIds, 'auto');
      if (candidates.length > 0) {
        setSelectedArteryId(candidates[0].arteryId);
        setActiveSyndromeId(candidates[0].syndrome.id);
        focusCameraOnArtery(candidates[0].arteryId);
        return;
      }
      const ranked = localizeFindings(findingIds);
      if (ranked.length > 0) {
        setSelectedArteryId(ranked[0].artery.id);
        setActiveSyndromeId(ranked[0].syndrome?.id ?? null);
        focusCameraOnArtery(ranked[0].artery.id);
      }
    },
    [focusCameraOnArtery],
  );

  const handleSelectSingleInfarctZone = useCallback(
    (zone: SliceLesionZone) => {
      const art = ARTERIES.find((a) => a.id === zone.arteryId);
      const culprit = getZoneCulpritArtery(zone, art?.name);
      applyZonesToSimulation([zone], `${zone.shortLabel} → ${culprit.name}`);
    },
    [applyZonesToSimulation],
  );

  const handleSelectInfarctZone = useCallback(
    (zone: SliceLesionZone) => {
      const exists = selectedLesionZones.some((z) => z.id === zone.id);
      if (exists) {
        const remaining = selectedLesionZones.filter((z) => z.id !== zone.id);
        const resolved = resolveMultiZoneOcclusion(remaining);
        applyZonesToSimulation(
          remaining,
          resolved
            ? `${zone.shortLabel} kaldırıldı · ${resolved.culpritArtery.name}`
            : `${zone.shortLabel} işareti kaldırıldı`,
        );
        return;
      }

      // Multi-area selection groups branches of the same arterial tree (e.g. MCA M1 trunk, ICA, PCA, Basilar)
      if (selectedLesionZones.length > 0 && areZonesSameArterialTree(selectedLesionZones, zone)) {
        const nextZones = [...selectedLesionZones, zone];
        const resolved = resolveMultiZoneOcclusion(nextZones);
        applyZonesToSimulation(
          nextZones,
          resolved
            ? `${nextZones.length} alan → ${resolved.culpritArtery.name}`
            : `${zone.shortLabel} eklendi`,
        );
        return;
      }

      // Clicking a zone in an unrelated arterial tree switches cleanly to that territory
      const art = ARTERIES.find((a) => a.id === zone.arteryId);
      const culprit = getZoneCulpritArtery(zone, art?.name);
      applyZonesToSimulation([zone], `${zone.shortLabel} → ${culprit.name}`);
    },
    [applyZonesToSimulation, selectedLesionZones],
  );

  const handleRemoveInfarctZone = useCallback(
    (zoneId: string) => {
      const target = selectedLesionZones.find((z) => z.id === zoneId);
      const remaining = selectedLesionZones.filter((z) => z.id !== zoneId);
      const resolved = resolveMultiZoneOcclusion(remaining);
      applyZonesToSimulation(
        remaining,
        target
          ? resolved
            ? `${target.shortLabel} kaldırıldı · ${resolved.culpritArtery.name}`
            : `${target.shortLabel} kaldırıldı`
          : undefined,
      );
    },
    [applyZonesToSimulation, selectedLesionZones],
  );

  const handleResetAll = useCallback(() => {
    setOccludedArteries(new Set());
    setSelectedFindingIds([]);
    setSelectedRegionId(null);
    setActiveSyndromeId(null);
    setFocusedImagingTerritoryId(null);
    setSelectedLesionZones([]);
    setSelectedArteryId('mca_m1_l');
    const defaultPreset = CAMERA_PRESETS[0];
    focusCamera(defaultPreset.position, defaultPreset.target);
    showSnackbar({ message: 'Tüm tıkanıklık ve bulgu seçimleri sıfırlandı' });
  }, [focusCamera, showSnackbar]);

  const hasActiveState = occludedArteries.size > 0 || selectedFindingIds.length > 0;
  const currentNavMeta =
    activeTab === 'home'
      ? { label: 'MR · Klinik' }
      : (NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0]);

  const getTabBadgeCount = (id: Exclude<ActiveTab, 'home'>): number => {
    if (id === 'vascular') return occludedArteries.size;
    if (id === 'clinical') return selectedFindingIds.length;
    return 0;
  };

  return (
    <div
      className="flex flex-col h-[100dvh] w-screen overflow-hidden bg-[#090e17] text-[#e6edf7]"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <OfflineIndicator />

      {/* Top App Bar */}
      <header className="h-[52px] lg:h-14 shrink-0 flex items-center justify-between gap-4 px-4 lg:px-5 bg-[#0d131f] border-b border-slate-800/90 z-30">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          title="MR / Klinik Başlangıç Seçimine Dön"
          className="flex items-center gap-2.5 min-w-0 cursor-pointer"
        >
          <img
            src="/icon.svg"
            alt="SerebroVasküler 3D"
            className="w-7 h-7 rounded-lg shrink-0"
          />
          <span className="text-[15px] lg:text-base font-bold tracking-tight text-white whitespace-nowrap truncate">
            SerebroVasküler 3D
          </span>
        </button>

        <span className="hidden md:block text-xs font-medium text-slate-400 whitespace-nowrap shrink-0">
          {currentNavMeta.label}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <AndroidInstallButton />
          <button
            type="button"
            onClick={handleResetAll}
            title="Simülasyonu Sıfırla"
            className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 lg:px-3.5 rounded-full text-xs font-semibold transition-colors active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
              hasActiveState
                ? 'bg-cyan-500 hover:bg-cyan-400 text-[#090e17]'
                : 'bg-[#172235] hover:bg-[#1e2d45] text-slate-200 border border-slate-700/80'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sıfırla</span>
          </button>
        </div>
      </header>

      {/* Adaptive Body */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* Desktop Navigation Rail (shown after choosing MR or Klinik) */}
        {activeTab !== 'home' && (
          <nav
            aria-label="Ana gezinme"
            className="hidden lg:flex flex-col items-center justify-start gap-2 w-[84px] shrink-0 py-4 bg-[#0d131f] border-r border-slate-800/90 z-20"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const count = getTabBadgeCount(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className="w-full py-1.5 flex flex-col items-center gap-1 group cursor-pointer active:scale-95 transition-transform"
                >
                  <div
                    className={`relative w-14 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-200'
                        : 'text-slate-400 group-hover:bg-slate-800/70 group-hover:text-slate-100'
                    }`}
                  >
                    <Icon className="w-[20px] h-[20px]" />
                    {count > 0 && (
                      <span className="absolute -top-1 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-[10px] font-mono font-bold text-white flex items-center justify-center">
                        {count}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-medium leading-tight whitespace-nowrap ${
                      isActive ? 'text-white font-semibold' : 'text-slate-400'
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Main Workspace Stage */}
        <main
          className={`flex-1 min-w-0 min-h-0 flex overflow-hidden ${
            activeTab === 'home' ? 'pb-0' : 'pb-16 lg:pb-0'
          }`}
        >
          {activeTab === 'home' ? (
            <OpeningModeSelector
              onSelectMR={() => setActiveTab('imaging')}
              onSelectClinical={() => setActiveTab('clinical')}
            />
          ) : activeTab === 'clinical' ? (
            <div className="flex-1 min-w-0 h-full">
              <ClinicalReverseDiagnosticView
                selectedFindingIds={selectedFindingIds}
                onToggleFinding={handleToggleFinding}
                onSetFindings={handleSetFindings}
                onClearFindings={() => {
                  setSelectedFindingIds([]);
                  setSelectedRegionId(null);
                }}
                onOpenCandidateInMR={(zone) => {
                  handleSelectSingleInfarctZone(zone);
                  setActiveTab('imaging');
                }}
                onOpenCandidateIn3D={(arteryId, syndromeId, zone) => {
                  setSelectedLesionZones([zone]);
                  setSelectedArteryId(arteryId);
                  setSelectedRegionId(zone.regionId);
                  setActiveSyndromeId(syndromeId);
                  setFocusedImagingTerritoryId(zone.territoryId);
                  setOccludedArteries(new Set([arteryId]));
                  setOcclusionSheetTrigger((c) => c + 1);
                  setActiveTab('vascular');
                  focusCameraOnArtery(arteryId);
                }}
              />
            </div>
          ) : activeTab === 'syndromes' ? (
            <div className="flex-1 min-w-0 h-full">
              <VascularSyndromesAtlas
                onSimulateSyndromeIn3D={handleSimulateArteryOcclusion}
                onShowSyndromeOnMap={handleInspectFindingsInMap}
              />
            </div>
          ) : activeTab === 'imaging' ? (
            <div className="flex-1 min-w-0 h-full">
              <NeuroimagingSliceViewer
                occludedArteries={occludedArteries}
                selectedArteryId={selectedArteryId}
                selectedRegionId={selectedRegionId}
                selectedZoneId={selectedLesionZone?.id ?? null}
                selectedZones={selectedLesionZones}
                activeSyndromeId={activeSyndromeId}
                highlightedRegionIds={highlightedRegionIds}
                focusedTerritoryId={focusedImagingTerritoryId}
                cameraTargetPreset={cameraTargetPreset}
                onSelectInfarctZone={handleSelectInfarctZone}
                onRemoveInfarctZone={handleRemoveInfarctZone}
                onSelectTerritoryArtery={(arteryId, regionId) => {
                  setSelectedArteryId(arteryId);
                  setSelectedRegionId(regionId);
                  setOccludedArteries(new Set([arteryId]));
                  focusCameraOnArtery(arteryId);
                }}
                onSelectArtery={handleSelectArtery}
                onSelectRegion={handleSelectRegion}
                onSelectSyndrome={(synId) => {
                  setActiveSyndromeId(synId);
                  if (synId) {
                    const syn = VASCULAR_SYNDROMES.find((s) => s.id === synId);
                    const matched = SLICE_LESION_ZONES.find((z) => z.syndromeId === synId) ?? null;
                    if (matched) {
                      setSelectedLesionZones([matched]);
                      setFocusedImagingTerritoryId(matched.territoryId);
                    } else {
                      const reg = syn?.regionIds[0]
                        ? BRAIN_REGIONS.find((r) => r.id === syn.regionIds[0])
                        : null;
                      if (reg) setFocusedImagingTerritoryId(reg.territoryId);
                    }
                  }
                }}
                onClearOcclusion={() => {
                  setOccludedArteries(new Set());
                  setActiveSyndromeId(null);
                  setFocusedImagingTerritoryId(null);
                  setSelectedLesionZones([]);
                }}
                onSimulateArteryOcclusion={handleSimulateArteryOcclusion}
                onInspectFindingsInMap={handleInspectFindingsInMap}
              />
            </div>
          ) : (
            <div className="flex-1 min-w-0 h-full flex flex-col lg:flex-row overflow-hidden">
              {/* Primary 3D Vascular Stage */}
              <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden relative pb-[68px] lg:pb-0">
                <CerebralViewport3D
                  mode="vascular"
                  selectedArteryId={selectedArteryId}
                  occludedArteries={occludedArteries}
                  selectedRegionId={selectedRegionId}
                  highlightedRegionIds={highlightedRegionIds}
                  highlightedArteryId={highlightedArteryId}
                  focusedTerritoryId={focusedImagingTerritoryId}
                  focusedTerritoryIds={
                    selectedLesionZones.length > 0
                      ? Array.from(new Set(selectedLesionZones.map((z) => z.territoryId)))
                      : undefined
                  }
                  culpritArteryName={
                    occludedArteries.size > 0
                      ? (resolvedMultiOcclusion?.culpritArtery.name ??
                        getZoneCulpritArtery(selectedLesionZone, selectedArteryObj.name).name)
                      : null
                  }
                  culpritArteryNames={resolvedMultiOcclusion?.culpritArteryNames}
                  affectedRegionIds={
                    occludedArteries.size > 0
                      ? Array.from(
                          new Set([
                            ...selectedLesionZones.map((z) => z.regionId),
                            ...(activeSyndromeId
                              ? (VASCULAR_SYNDROMES.find((s) => s.id === activeSyndromeId)?.regionIds ?? [])
                              : []),
                            ...(selectedRegionId ? [selectedRegionId] : []),
                          ]),
                        )
                      : []
                  }
                  affectedRegionSides={Object.fromEntries(
                    selectedLesionZones.map((z) => [z.regionId, z.side]),
                  )}
                  perforatorOnly={Boolean(resolvedMultiOcclusion?.isPerforatorOnly)}
                  focalClotT={resolvedMultiOcclusion?.focalClotT ?? null}
                  cameraTargetPreset={cameraTargetPreset}
                  onSelectArtery={handleSelectArtery}
                  onSelectRegion={handleSelectRegion}
                />
              </div>

              {/* Adaptive Bottom Sheet / Side Sheet */}
              <AndroidBottomSheet
                peekTitle={
                  occludedArteries.size > 0 && resolvedMultiOcclusion
                    ? resolvedMultiOcclusion.culpritArtery.name
                    : selectedArteryObj.name
                }
                peekSubtitle={
                  occludedArteries.size > 0
                    ? resolvedMultiOcclusion?.isPerforatorOnly
                      ? 'Perforan / dal tıkanıklığı · Ana gövde açık'
                      : selectedLesionZones.length > 1
                        ? resolvedMultiOcclusion?.isMainTrunkUpgrade
                          ? `${selectedLesionZones.length} MR alanı · Ana branş tıkanıklığı`
                          : `${selectedLesionZones.length} MR alanı · Çoklu dal tutulumu`
                        : 'Tıkalı · Etkilenen bölgeler ve MR görüntüsü hazır'
                    : `${selectedArteryObj.circulationLabel} · MR kesitinden bölge işaretleyin`
                }
                badgeText={
                  occludedArteries.size > 0
                    ? resolvedMultiOcclusion?.isPerforatorOnly
                      ? selectedLesionZones.length > 1
                        ? `${selectedLesionZones.length} Perforan`
                        : 'Perforan'
                      : selectedLesionZones.length > 1
                        ? `${selectedLesionZones.length} Alan`
                        : `${occludedArteries.size} Tıkalı`
                    : undefined
                }
                autoExpandTrigger={occlusionSheetTrigger}
              >
                <VascularInspectorPanel
                  selectedArteryId={selectedArteryId}
                  occludedArteries={occludedArteries}
                  activeSyndromeId={activeSyndromeId}
                  focusedTerritoryId={focusedImagingTerritoryId}
                  selectedLesionZone={selectedLesionZone}
                  selectedLesionZones={selectedLesionZones}
                  onSelectArtery={handleSelectArtery}
                  onSelectSyndrome={setActiveSyndromeId}
                  onInspectFindingsInMap={handleInspectFindingsInMap}
                  onOpenFullImaging={() => setActiveTab('imaging')}
                />
              </AndroidBottomSheet>
            </div>
          )}
        </main>
      </div>

      {/* Snackbar Notification */}
      {snackbar && (
        <div
          role="status"
          className="fixed bottom-[140px] lg:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] sm:max-w-lg rounded-2xl bg-[#182235] border border-slate-700 px-4 py-3 shadow-2xl flex items-center gap-3"
        >
          <span className="text-xs font-medium text-slate-100 leading-snug">
            {snackbar.message}
          </span>
          {snackbar.actionLabel && snackbar.onAction && (
            <button
              type="button"
              onClick={() => {
                snackbar.onAction?.();
                setSnackbar(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/30 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {snackbar.actionLabel}
            </button>
          )}
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation Bar (shown after choosing MR or Klinik) */}
      {activeTab !== 'home' && (
        <nav
          aria-label="Alt uygulama çubuğu"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#0d131f] border-t border-slate-800/90 grid grid-cols-4 items-center px-1"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const count = getTabBadgeCount(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="min-h-[52px] flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition-transform"
              >
                <div
                  className={`relative w-14 h-7 rounded-full flex items-center justify-center transition-colors ${
                    isActive ? 'bg-cyan-500/22 text-cyan-200' : 'text-slate-400'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px]" />
                  {count > 0 && (
                    <span className="absolute -top-1 right-0 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-[10px] font-mono font-bold text-white flex items-center justify-center">
                      {count}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[11px] leading-none whitespace-nowrap ${
                    isActive ? 'text-white font-semibold' : 'text-slate-400 font-medium'
                  }`}
                >
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
