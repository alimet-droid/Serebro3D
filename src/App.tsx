import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  Brain,
  RotateCcw,
  Scan,
} from 'lucide-react';
import {
  ARTERIES,
  ArteryId,
  BRAIN_REGIONS,
  CAMERA_PRESETS,
  localizeFindings,
} from './data/neurovascularData';
import { AndroidBottomSheet } from './components/AndroidBottomSheet';
import { AndroidInstallButton, OfflineIndicator } from './components/AndroidInstallButton';
import { CerebralViewport3D } from './components/CerebralViewport3D';
import { InteractiveBrainMap2D } from './components/InteractiveBrainMap2D';
import { NeurologicalMapperPanel } from './components/NeurologicalMapperPanel';
import { NeuroimagingSliceViewer } from './components/NeuroimagingSliceViewer';
import { VascularInspectorPanel } from './components/VascularInspectorPanel';
import { VascularSyndromesAtlas } from './components/VascularSyndromesAtlas';

type ActiveTab = 'vascular' | 'map' | 'imaging' | 'syndromes';
type MapDisplayMode = 'split' | '2d' | '3d';

interface SnackbarState {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  shortLabel: string;
  icon: typeof Activity;
}[] = [
  { id: 'vascular', label: '3D Damar ve Akış', shortLabel: '3D Akış', icon: Activity },
  { id: 'map', label: 'Nörolojik Harita', shortLabel: 'Harita', icon: Brain },
  { id: 'imaging', label: 'MR ve BT Kesitler', shortLabel: 'MR / BT', icon: Scan },
  { id: 'syndromes', label: 'Vasküler Sendromlar', shortLabel: 'Sendromlar', icon: BookOpen },
];

function getInitialTab(): ActiveTab {
  if (typeof window === 'undefined') return 'vascular';
  const tab = new URLSearchParams(window.location.search).get('tab');
  if (tab === 'map' || tab === 'imaging' || tab === 'syndromes' || tab === 'vascular') {
    return tab;
  }
  return 'vascular';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>(getInitialTab);
  const [mapDisplayMode, setMapDisplayMode] = useState<MapDisplayMode>('2d');

  // Vascular Simulation State
  const [selectedArteryId, setSelectedArteryId] = useState<ArteryId>('mca_m1_l');
  const [occludedArteries, setOccludedArteries] = useState<Set<ArteryId>>(() => new Set());

  // Neurological Brain Map & Findings Collector State
  const [selectedFindingIds, setSelectedFindingIds] = useState<string[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null);

  // Android Snackbar Toast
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
    // Use split 3D + 2D on wide desktop screens, crisp 2D/3D toggle on Android mobile
    if (typeof window !== 'undefined' && window.innerWidth >= 1280) {
      setMapDisplayMode('split');
    }
    return () => {
      if (snackbarTimerRef.current) window.clearTimeout(snackbarTimerRef.current);
    };
  }, []);

  // Camera focus trigger for smooth damped 3D orbit
  const [cameraTargetPreset, setCameraTargetPreset] = useState<{
    position: [number, number, number];
    target: [number, number, number];
    nonce: number;
  } | null>(null);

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
    if (localizationMatches.length > 0) {
      return localizationMatches.slice(0, 3).map((m) => m.region.id);
    }
    if (selectedRegionId) return [selectedRegionId];
    return [];
  }, [localizationMatches, selectedRegionId]);

  const highlightedArteryId: ArteryId | null = useMemo(() => {
    if (activeTab === 'map') {
      if (topLocalizedMatch) return topLocalizedMatch.artery.id;
      if (selectedRegionId) {
        const reg = BRAIN_REGIONS.find((r) => r.id === selectedRegionId);
        return reg ? reg.primaryArteryId : null;
      }
      return null;
    }
    return selectedArteryId;
  }, [activeTab, topLocalizedMatch, selectedRegionId, selectedArteryId]);

  const focusCameraOnArtery = useCallback((id: ArteryId) => {
    const art = ARTERIES.find((a) => a.id === id);
    if (!art) return;
    setCameraTargetPreset({
      position: art.focusCamera.position,
      target: art.focusCamera.target,
      nonce: Date.now(),
    });
  }, []);

  const handleSelectArtery = useCallback(
    (id: ArteryId) => {
      setSelectedArteryId(id);
      focusCameraOnArtery(id);
    },
    [focusCameraOnArtery],
  );

  const handleToggleOcclusion = useCallback(
    (id: ArteryId) => {
      const art = ARTERIES.find((a) => a.id === id);
      setOccludedArteries((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
          showSnackbar({
            message: `${art?.code ?? 'Arter'} reperfüze edildi`,
          });
        } else {
          next.add(id);
          showSnackbar({
            message: `${art?.code ?? 'Arter'} tıkandı — İskemik alan ve MR/BT güncellendi`,
            actionLabel: 'MR / BT Gör',
            onAction: () => setActiveTab('imaging'),
          });
        }
        return next;
      });
    },
    [showSnackbar],
  );

  const handleSelectRegion = useCallback((regionId: string) => {
    setSelectedRegionId(regionId);
    const region = BRAIN_REGIONS.find((r) => r.id === regionId);
    if (region) {
      setSelectedArteryId(region.primaryArteryId);
      const art = ARTERIES.find((a) => a.id === region.primaryArteryId);
      if (art) {
        setCameraTargetPreset({
          position: art.focusCamera.position,
          target: region.pos3D,
          nonce: Date.now(),
        });
      }
    }
  }, []);

  const handleToggleFinding = useCallback(
    (findingId: string) => {
      setSelectedFindingIds((prev) => {
        const next = prev.includes(findingId)
          ? prev.filter((id) => id !== findingId)
          : [...prev, findingId];

        const ranked = localizeFindings(next);
        if (ranked.length > 0) {
          const top = ranked[0];
          setSelectedRegionId(top.region.id);
          setSelectedArteryId(top.artery.id);
          setCameraTargetPreset({
            position: top.artery.focusCamera.position,
            target: top.region.pos3D,
            nonce: Date.now(),
          });
          if (!prev.includes(findingId)) {
            showSnackbar({
              message: `Olası Lezyon: ${top.region.shortName} · ${top.artery.code}`,
              actionLabel: '3D Tıka',
              onAction: () => {
                setOccludedArteries(new Set([top.artery.id]));
                setActiveTab('vascular');
              },
            });
          }
        }
        return next;
      });
    },
    [showSnackbar],
  );

  const handleSetFindings = useCallback(
    (findingIds: string[]) => {
      setSelectedFindingIds(findingIds);
      const ranked = localizeFindings(findingIds);
      if (ranked.length > 0) {
        const top = ranked[0];
        setSelectedRegionId(top.region.id);
        setSelectedArteryId(top.artery.id);
        setCameraTargetPreset({
          position: top.artery.focusCamera.position,
          target: top.region.pos3D,
          nonce: Date.now(),
        });
        showSnackbar({
          message: `${findingIds.length} bulgu eşleşti: ${top.region.shortName} (${top.artery.code})`,
          actionLabel: 'MR / BT',
          onAction: () => setActiveTab('imaging'),
        });
      }
    },
    [showSnackbar],
  );

  const handleSimulateArteryOcclusion = useCallback(
    (arteryId: ArteryId) => {
      const art = ARTERIES.find((a) => a.id === arteryId);
      setSelectedArteryId(arteryId);
      setOccludedArteries(new Set([arteryId]));
      setActiveTab('vascular');
      focusCameraOnArtery(arteryId);
      showSnackbar({
        message: `${art?.name ?? 'Arter'} tıkanıklık simülasyonu aktif`,
        actionLabel: 'MR / BT Gör',
        onAction: () => setActiveTab('imaging'),
      });
    },
    [focusCameraOnArtery, showSnackbar],
  );

  const handleInspectFindingsInMap = useCallback(
    (findingIds: string[], regionId: string | null) => {
      setSelectedFindingIds(findingIds);
      setSelectedRegionId(regionId);
      setActiveTab('map');
      const ranked = localizeFindings(findingIds);
      if (ranked.length > 0) {
        const top = ranked[0];
        setSelectedArteryId(top.artery.id);
        setCameraTargetPreset({
          position: top.artery.focusCamera.position,
          target: top.region.pos3D,
          nonce: Date.now(),
        });
      }
    },
    [],
  );

  const handleResetAll = useCallback(() => {
    setOccludedArteries(new Set());
    setSelectedFindingIds([]);
    setSelectedRegionId(null);
    setSelectedArteryId('mca_m1_l');
    setCameraTargetPreset({
      position: CAMERA_PRESETS[0].position,
      target: CAMERA_PRESETS[0].target,
      nonce: Date.now(),
    });
    showSnackbar({ message: 'Tüm tıkanıklık ve bulgu seçimleri sıfırlandı' });
  }, [showSnackbar]);

  const hasActiveState = occludedArteries.size > 0 || selectedFindingIds.length > 0;

  const currentNavMeta = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const getTabBadgeCount = (id: ActiveTab): number => {
    if (id === 'vascular') return occludedArteries.size;
    if (id === 'map') return selectedFindingIds.length;
    return 0;
  };

  return (
    <div
      className="flex flex-col h-[100dvh] w-screen overflow-hidden bg-[#090e17] text-[#e6edf7]"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <OfflineIndicator />

      {/* Android Material 3 Top App Bar (Compact 52px on mobile, 56px on desktop) */}
      <header className="h-[52px] lg:h-14 shrink-0 flex items-center justify-between gap-4 px-4 lg:px-5 bg-[#0d131f] border-b border-slate-800/90 z-30">
        {/* Left: App Icon + Single-line Title */}
        <button
          type="button"
          onClick={() => setActiveTab('vascular')}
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

        {/* Center Context Title on Desktop */}
        <span className="hidden md:block text-xs font-medium text-slate-400 whitespace-nowrap shrink-0">
          {currentNavMeta.label}
        </span>

        {/* Right: Install PWA + Reset Action */}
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

      {/* Material 3 Adaptive Body: Left Navigation Rail on Desktop + Main Stage + Mobile Bottom Bar */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* Desktop Android Material 3 Navigation Rail */}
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

        {/* Main Workspace Stage (extra bottom padding on mobile for 64px Android Bottom Bar) */}
        <main className="flex-1 min-w-0 min-h-0 flex overflow-hidden pb-16 lg:pb-0">
          {activeTab === 'syndromes' ? (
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
                highlightedRegionIds={highlightedRegionIds}
                onSelectTerritoryArtery={(arteryId, regionId) => {
                  setSelectedArteryId(arteryId);
                  setSelectedRegionId(regionId);
                  setOccludedArteries(new Set([arteryId]));
                }}
                onSimulateArteryOcclusion={handleSimulateArteryOcclusion}
              />
            </div>
          ) : (
            <div className="flex-1 min-w-0 h-full flex flex-col lg:flex-row overflow-hidden">
              {/* Primary Spatial Stage (3D Viewport and/or 2D Clickable Brain Map) */}
              <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden relative pb-[68px] lg:pb-0">
                {activeTab === 'map' && (
                  <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#0b101b] border-b border-slate-800/90">
                    <span className="text-xs font-medium text-slate-300 truncate max-w-[55%] sm:max-w-none">
                      {topLocalizedMatch
                        ? `${topLocalizedMatch.region.shortName} · ${topLocalizedMatch.artery.code}`
                        : 'Bulguları toplayın veya haritadan seçin'}
                    </span>
                    <div className="flex items-center gap-1 p-0.5 bg-[#121a2a] rounded-full border border-slate-800 shrink-0">
                      {(
                        [
                          { id: '2d', label: '2D Harita' },
                          { id: '3d', label: '3D Beyin' },
                          { id: 'split', label: '3D + 2D' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setMapDisplayMode(opt.id)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            mapDisplayMode === opt.id
                              ? 'bg-cyan-500/20 text-cyan-200'
                              : 'text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Spatial Canvas Container */}
                <div className="flex-1 min-h-0 flex flex-col xl:flex-row overflow-hidden">
                  {(activeTab === 'vascular' || mapDisplayMode !== '2d') && (
                    <div
                      className={`min-w-0 min-h-0 relative ${
                        activeTab === 'map' && mapDisplayMode === 'split'
                          ? 'flex-1 border-b xl:border-b-0 xl:border-r border-slate-800/90'
                          : 'flex-1'
                      }`}
                    >
                      <CerebralViewport3D
                        mode={activeTab === 'map' ? 'map' : 'vascular'}
                        selectedArteryId={selectedArteryId}
                        occludedArteries={occludedArteries}
                        selectedRegionId={selectedRegionId}
                        highlightedRegionIds={highlightedRegionIds}
                        highlightedArteryId={highlightedArteryId}
                        cameraTargetPreset={cameraTargetPreset}
                        onSelectArtery={handleSelectArtery}
                        onSelectRegion={handleSelectRegion}
                      />
                    </div>
                  )}

                  {activeTab === 'map' && mapDisplayMode !== '3d' && (
                    <div className="flex-1 min-w-0 min-h-0">
                      <InteractiveBrainMap2D
                        selectedRegionId={selectedRegionId}
                        highlightedRegionIds={highlightedRegionIds}
                        responsibleArteryId={highlightedArteryId}
                        onSelectRegion={handleSelectRegion}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Material 3 Adaptive Sheet: Draggable Bottom Sheet on Android/Mobile, Side Sheet on Desktop */}
              <AndroidBottomSheet
                peekTitle={
                  activeTab === 'vascular'
                    ? selectedArteryObj.name
                    : topLocalizedMatch
                      ? `Lezyon: ${topLocalizedMatch.region.shortName}`
                      : 'Nörolojik Bulgu Toplayıcı'
                }
                peekSubtitle={
                  activeTab === 'vascular'
                    ? occludedArteries.has(selectedArteryObj.id)
                      ? 'Tıkalı (İskemi Aktif) · Yukarı kaydırın'
                      : `${selectedArteryObj.normalFlowMlMin} mL/dk · Tıkanıklık simüle etmek için açın`
                    : topLocalizedMatch
                      ? `Sorumlu Arter: ${topLocalizedMatch.artery.name}`
                      : 'Bulguları seçmek için yukarı kaydırın'
                }
                badgeText={
                  activeTab === 'vascular' && occludedArteries.size > 0
                    ? `${occludedArteries.size} Tıkalı`
                    : activeTab === 'map' && selectedFindingIds.length > 0
                      ? `${selectedFindingIds.length} Bulgu`
                      : undefined
                }
              >
                {activeTab === 'vascular' ? (
                  <VascularInspectorPanel
                    selectedArteryId={selectedArteryId}
                    occludedArteries={occludedArteries}
                    onSelectArtery={handleSelectArtery}
                    onToggleOcclusion={handleToggleOcclusion}
                    onInspectFindingsInMap={handleInspectFindingsInMap}
                    onOpenFullImaging={() => setActiveTab('imaging')}
                  />
                ) : (
                  <NeurologicalMapperPanel
                    selectedFindingIds={selectedFindingIds}
                    selectedRegionId={selectedRegionId}
                    occludedArteries={occludedArteries}
                    onToggleFinding={handleToggleFinding}
                    onSetFindings={handleSetFindings}
                    onClearFindings={() => {
                      setSelectedFindingIds([]);
                      setSelectedRegionId(null);
                    }}
                    onSelectRegion={handleSelectRegion}
                    onSimulateArteryOcclusion={handleSimulateArteryOcclusion}
                    onOpenFullImaging={() => setActiveTab('imaging')}
                  />
                )}
              </AndroidBottomSheet>
            </div>
          )}
        </main>
      </div>

      {/* Android Material 3 Snackbar Notification */}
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

      {/* Android Material 3 Fixed Bottom Navigation Bar (Mobile & Tablet < lg) */}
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
    </div>
  );
}
