import React, { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, Columns, Layers } from 'lucide-react';
import {
  ARTERIES,
  ArteryId,
  BRAIN_REGIONS,
  TerritoryId,
  computeOccludedCascade,
} from '../data/neurovascularData';
import {
  AXIAL_SLICE_LEVELS,
  AxialSliceLevelId,
  IMAGING_MODALITIES,
  ImagingModality,
  SLICE_LESION_ZONES,
  SliceLesionZone,
  getPreferredSliceLevel,
} from '../data/neuroimagingData';

interface NeuroimagingSliceViewerProps {
  occludedArteries: Set<ArteryId>;
  selectedArteryId: ArteryId | null;
  highlightedRegionIds: string[];
  compact?: boolean;
  onSelectTerritoryArtery?: (arteryId: ArteryId, regionId: string) => void;
  onSimulateArteryOcclusion?: (arteryId: ArteryId) => void;
  onOpenFullImaging?: () => void;
}

interface ModalityPalette {
  bg: string;
  skullStroke: string;
  skullFill: string;
  parenchymaFill: string;
  whiteMatterFill: string;
  csfFill: string;
  deepNucleiFill: string;
  lesionFill: string;
  lesionStroke: string;
  lesionOpacity: number;
  glowColor: string;
  showHyperdenseVessel: boolean;
}

const MODALITY_PALETTES: Record<ImagingModality, ModalityPalette> = {
  ct: {
    bg: '#05070b',
    skullStroke: '#f1f5f9',
    skullFill: '#d8e0ea',
    parenchymaFill: '#5c6674',
    whiteMatterFill: '#47505d',
    csfFill: '#11161f',
    deepNucleiFill: '#647080',
    lesionFill: '#242b35', // Hypodense ischemic tissue on NCCT
    lesionStroke: '#94a3b8',
    lesionOpacity: 0.84,
    glowColor: '#1e293b',
    showHyperdenseVessel: true,
  },
  dwi: {
    bg: '#04060a',
    skullStroke: '#1e2430',
    skullFill: '#11151d',
    parenchymaFill: '#3b4250',
    whiteMatterFill: '#323845',
    csfFill: '#0b0f16',
    deepNucleiFill: '#404856',
    lesionFill: '#f8fafc', // Bright hyperintense diffusion restriction
    lesionStroke: '#ffffff',
    lesionOpacity: 0.94,
    glowColor: '#e2e8f0',
    showHyperdenseVessel: false,
  },
  adc: {
    bg: '#04060a',
    skullStroke: '#252c38',
    skullFill: '#141923',
    parenchymaFill: '#778190',
    whiteMatterFill: '#687282',
    csfFill: '#d4dce6', // Bright CSF on ADC map
    deepNucleiFill: '#6f7989',
    lesionFill: '#10141c', // Dark hypointense ADC drop
    lesionStroke: '#38bdf8',
    lesionOpacity: 0.9,
    glowColor: '#0f172a',
    showHyperdenseVessel: false,
  },
  flair: {
    bg: '#04060a',
    skullStroke: '#303948',
    skullFill: '#1c2330',
    parenchymaFill: '#556070',
    whiteMatterFill: '#424c5c',
    csfFill: '#0c1018', // Suppressed dark CSF on FLAIR
    deepNucleiFill: '#4b5668',
    lesionFill: '#dbe7f5', // Hyperintense subacute edema on FLAIR
    lesionStroke: '#bae6fd',
    lesionOpacity: 0.82,
    glowColor: '#93c5fd',
    showHyperdenseVessel: false,
  },
};

interface SingleAxialSliceSVGProps {
  level: AxialSliceLevelId;
  modality: ImagingModality;
  activeTerritoryIds: Set<TerritoryId>;
  selectedTerritoryId: TerritoryId | null;
  onClickZone?: (zone: SliceLesionZone) => void;
  compact?: boolean;
}

const SingleAxialSliceSVG: React.FC<SingleAxialSliceSVGProps> = ({
  level,
  modality,
  activeTerritoryIds,
  selectedTerritoryId,
  onClickZone,
  compact = false,
}) => {
  const p = MODALITY_PALETTES[modality];
  const levelZones = SLICE_LESION_ZONES.filter((z) => z.sliceLevel === level);
  const filterId = `rad-blur-${modality}-${level}`;

  return (
    <svg
      viewBox="0 0 360 360"
      className="w-full h-full select-none"
      role="img"
      aria-label={`${level} ${modality.toUpperCase()} aksiyel kesit`}
    >
      <defs>
        <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation={modality === 'dwi' ? '4.5' : '2.8'} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="360" height="360" fill={p.bg} rx="8" />

      {/* Outer Cranial Vault / Skull Bone Ring */}
      <ellipse
        cx="180"
        cy="182"
        rx="132"
        ry="146"
        fill={p.skullFill}
        stroke={p.skullStroke}
        strokeWidth={modality === 'ct' ? '8' : '2.5'}
      />

      {/* Subarachnoid CSF Space */}
      <ellipse cx="180" cy="182" rx="124" ry="137" fill={p.csfFill} />

      {/* Brain Parenchyma Contour per Axial Level */}
      {level === 'high_convexity' && (
        <g>
          {/* Cerebral hemispheres */}
          <path
            d="M 176 58 C 118 62, 68 112, 66 182 C 64 246, 108 302, 176 306 Z"
            fill={p.parenchymaFill}
          />
          <path
            d="M 184 58 C 242 62, 292 112, 294 182 C 296 246, 252 302, 184 306 Z"
            fill={p.parenchymaFill}
          />
          {/* Centrum semiovale white matter */}
          <ellipse cx="136" cy="182" rx="34" ry="74" fill={p.whiteMatterFill} opacity="0.85" />
          <ellipse cx="224" cy="182" rx="34" ry="74" fill={p.whiteMatterFill} opacity="0.85" />
          {/* Interhemispheric falx */}
          <line x1="180" y1="54" x2="180" y2="308" stroke={p.csfFill} strokeWidth="4" />
          {/* Cortical sulci */}
          <g stroke={p.csfFill} strokeWidth="2.5" fill="none" strokeLinecap="round">
            <path d="M 88 124 Q 112 132, 122 146" />
            <path d="M 272 124 Q 248 132, 238 146" />
            <path d="M 74 182 Q 100 184, 114 196" />
            <path d="M 286 182 Q 260 184, 246 196" />
            <path d="M 92 246 Q 118 240, 128 228" />
            <path d="M 268 246 Q 242 240, 232 228" />
          </g>
        </g>
      )}

      {level === 'basal_ganglia' && (
        <g>
          {/* Left & Right Hemispheres */}
          <path
            d="M 176 56 C 110 62, 60 116, 58 184 C 58 250, 108 308, 176 308 Z"
            fill={p.parenchymaFill}
          />
          <path
            d="M 184 56 C 250 62, 300 116, 302 184 C 302 250, 252 308, 184 308 Z"
            fill={p.parenchymaFill}
          />
          {/* Deep White Matter */}
          <ellipse cx="128" cy="184" rx="48" ry="86" fill={p.whiteMatterFill} opacity="0.72" />
          <ellipse cx="232" cy="184" rx="48" ry="86" fill={p.whiteMatterFill} opacity="0.72" />
          {/* Interhemispheric Fissure */}
          <line x1="180" y1="54" x2="180" y2="122" stroke={p.csfFill} strokeWidth="3.5" />
          <line x1="180" y1="234" x2="180" y2="310" stroke={p.csfFill} strokeWidth="3.5" />
          {/* Sylvian fissures */}
          <path d="M 68 164 Q 94 168, 102 186" stroke={p.csfFill} strokeWidth="3.5" fill="none" />
          <path d="M 292 164 Q 266 168, 258 186" stroke={p.csfFill} strokeWidth="3.5" fill="none" />
          {/* Lateral Ventricles (Frontal Horns + Occipital Atria) */}
          <path
            d="M 176 126 C 166 124, 152 138, 154 156 C 160 162, 172 158, 176 146 Z"
            fill={p.csfFill}
          />
          <path
            d="M 184 126 C 194 124, 208 138, 206 156 C 200 162, 188 158, 184 146 Z"
            fill={p.csfFill}
          />
          <ellipse cx="150" cy="236" rx="10" ry="18" transform="rotate(24 150 236)" fill={p.csfFill} />
          <ellipse cx="210" cy="236" rx="10" ry="18" transform="rotate(-24 210 236)" fill={p.csfFill} />
          {/* Third Ventricle */}
          <rect x="177.5" y="176" width="5" height="28" rx="2.5" fill={p.csfFill} />
          {/* Caudate Heads */}
          <ellipse cx="164" cy="148" rx="9" ry="14" fill={p.deepNucleiFill} />
          <ellipse cx="196" cy="148" rx="9" ry="14" fill={p.deepNucleiFill} />
          {/* Lentiform Nuclei (Putamen + Globus Pallidus) */}
          <path d="M 148 160 L 122 178 L 146 200 Z" fill={p.deepNucleiFill} />
          <path d="M 212 160 L 238 178 L 214 200 Z" fill={p.deepNucleiFill} />
          {/* Paired Thalami */}
          <ellipse cx="164" cy="198" rx="13" ry="19" fill={p.deepNucleiFill} />
          <ellipse cx="196" cy="198" rx="13" ry="19" fill={p.deepNucleiFill} />
        </g>
      )}

      {level === 'midbrain' && (
        <g>
          {/* Inferior Frontal / Temporal lobes anteriorly */}
          <path
            d="M 176 68 C 118 72, 74 114, 72 174 C 72 204, 88 228, 114 234 L 144 190 L 176 156 Z"
            fill={p.parenchymaFill}
          />
          <path
            d="M 184 68 C 242 72, 286 114, 288 174 C 288 204, 272 228, 246 234 L 216 190 L 184 156 Z"
            fill={p.parenchymaFill}
          />
          {/* Superior Cerebellum posteriorly */}
          <path
            d="M 180 210 C 132 210, 96 236, 98 272 C 106 296, 144 304, 180 296 C 216 304, 254 296, 262 272 C 264 236, 228 210, 180 210 Z"
            fill={p.parenchymaFill}
          />
          {/* Suprasellar & ambient cisterns */}
          <ellipse cx="180" cy="182" rx="46" ry="38" fill={p.csfFill} />
          {/* Classic "Mickey Mouse" Midbrain silhouette */}
          <path
            d="M 180 166 C 166 152, 142 158, 144 176 C 146 194, 162 208, 180 206 C 198 208, 214 194, 216 176 C 218 158, 194 152, 180 166 Z"
            fill={p.deepNucleiFill}
          />
          {/* Cerebral aqueduct */}
          <circle cx="180" cy="193" r="3" fill={p.csfFill} />
        </g>
      )}

      {level === 'pons_medulla' && (
        <g>
          {/* Temporal poles anteriorly */}
          <path
            d="M 88 112 C 110 92, 144 96, 148 124 C 142 146, 114 162, 86 156 C 76 142, 78 124, 88 112 Z"
            fill={p.parenchymaFill}
            opacity="0.82"
          />
          <path
            d="M 272 112 C 250 92, 216 96, 212 124 C 218 146, 246 162, 274 156 C 284 142, 282 124, 272 112 Z"
            fill={p.parenchymaFill}
            opacity="0.82"
          />
          {/* Cerebellar Hemispheres */}
          <path
            d="M 180 214 C 132 214, 90 238, 94 276 C 102 302, 144 308, 180 296 C 216 308, 258 302, 266 276 C 270 238, 228 214, 180 214 Z"
            fill={p.parenchymaFill}
          />
          {/* Cerebellar folia lines */}
          <g stroke={p.csfFill} strokeWidth="1.6" fill="none" opacity="0.65">
            <path d="M 106 254 Q 140 246, 166 256" />
            <path d="M 104 274 Q 140 268, 166 276" />
            <path d="M 254 254 Q 220 246, 194 256" />
            <path d="M 256 274 Q 220 268, 194 276" />
          </g>
          {/* Ventral Pons + Middle Cerebellar Peduncles */}
          <path
            d="M 136 146 C 158 130, 202 130, 224 146 C 244 162, 256 184, 254 214 L 214 214 C 204 202, 194 196, 180 196 C 166 196, 156 202, 146 214 L 106 214 C 104 184, 116 162, 136 146 Z"
            fill={p.deepNucleiFill}
          />
          {/* Medulla core projection (caudal overlay) */}
          <ellipse cx="180" cy="208" rx="28" ry="18" fill={p.whiteMatterFill} opacity="0.7" />
          {/* 4th Ventricle */}
          <path d="M 168 206 L 180 196 L 192 206 L 180 214 Z" fill={p.csfFill} />
          {/* Basilar artery flow void anterior to pons */}
          <circle cx="180" cy="130" r="4.5" fill={modality === 'ct' ? '#94a3b8' : '#020617'} />
        </g>
      )}

      {/* Interactive Territory & Ischemic Lesion Overlays */}
      {levelZones.map((zone) => {
        const isActive = activeTerritoryIds.has(zone.territoryId);
        const isSelected = selectedTerritoryId === zone.territoryId;

        return (
          <g
            key={`${zone.territoryId}-${zone.sliceLevel}`}
            onClick={() => onClickZone?.(zone)}
            className={onClickZone ? 'cursor-pointer' : undefined}
          >
            {isActive ? (
              <>
                <path
                  d={zone.path}
                  fill={p.lesionFill}
                  fillOpacity={p.lesionOpacity}
                  stroke={isSelected ? '#38bdf8' : p.lesionStroke}
                  strokeWidth={isSelected ? 2.2 : 1.3}
                  strokeDasharray={modality === 'ct' ? '4 2' : undefined}
                  filter={`url(#${filterId})`}
                />
                {/* Hyperdense Vessel Sign on Non-Contrast CT */}
                {p.showHyperdenseVessel && zone.hyperdenseVesselPath && (
                  <path
                    d={zone.hyperdenseVesselPath}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="5"
                    strokeLinecap="round"
                    filter={`url(#${filterId})`}
                  />
                )}
              </>
            ) : (
              /* Subtle interactive hit area when not occluded */
              onClickZone && (
                <path
                  d={zone.path}
                  fill="#38bdf8"
                  fillOpacity={isSelected ? 0.22 : 0.03}
                  stroke={isSelected ? '#38bdf8' : '#38bdf8'}
                  strokeOpacity={isSelected ? 0.85 : 0.16}
                  strokeWidth={isSelected ? 1.8 : 0.9}
                  strokeDasharray="3 3"
                />
              )
            )}
          </g>
        );
      })}

      {/* Radiological Orientation Markers (Standard PACS: R on viewer left, L on viewer right) */}
      <g
        fill="#94a3b8"
        fontFamily="IBM Plex Mono, monospace"
        fontSize={compact ? '12' : '11'}
        fontWeight="600"
      >
        <text x="180" y="20" textAnchor="middle">
          A
        </text>
        <text x="180" y="349" textAnchor="middle">
          P
        </text>
        <text x="16" y="186" textAnchor="start">
          R
        </text>
        <text x="344" y="186" textAnchor="end">
          L
        </text>
      </g>

      {/* Top-Left Sequence Watermark Stamp (authentic DICOM corner label) */}
      <text
        x="14"
        y="24"
        fill={modality === 'dwi' ? '#e2e8f0' : '#38bdf8'}
        fontFamily="IBM Plex Mono, monospace"
        fontSize={compact ? '13' : '11'}
        fontWeight="600"
      >
        {modality.toUpperCase()}
      </text>
    </svg>
  );
};

export const NeuroimagingSliceViewer: React.FC<NeuroimagingSliceViewerProps> = ({
  occludedArteries,
  selectedArteryId,
  highlightedRegionIds,
  compact = false,
  onSelectTerritoryArtery,
  onSimulateArteryOcclusion,
  onOpenFullImaging,
}) => {
  const [modality, setModality] = useState<ImagingModality>('dwi');
  const [compareAll, setCompareAll] = useState<boolean>(!compact);
  const [manualSliceLevel, setManualSliceLevel] = useState<AxialSliceLevelId | null>(null);

  // Determine active territories from occlusions, localized regions, or selected artery
  const { activeTerritories, primaryTerritoryId, sourceLabel } = useMemo(() => {
    const cascade = computeOccludedCascade(occludedArteries);
    if (cascade.affectedTerritories.size > 0) {
      const first = Array.from(cascade.affectedTerritories)[0];
      return {
        activeTerritories: cascade.affectedTerritories,
        primaryTerritoryId: first,
        sourceLabel: 'Aktif Tıkanıklık Simülasyonu',
      };
    }

    if (highlightedRegionIds.length > 0) {
      const set = new Set<TerritoryId>();
      for (const rid of highlightedRegionIds) {
        const reg = BRAIN_REGIONS.find((r) => r.id === rid);
        if (reg) set.add(reg.territoryId);
      }
      if (set.size > 0) {
        return {
          activeTerritories: set,
          primaryTerritoryId: Array.from(set)[0],
          sourceLabel: 'Toplanan Nörolojik Bulgular',
        };
      }
    }

    if (selectedArteryId) {
      const art = ARTERIES.find((a) => a.id === selectedArteryId);
      if (art && art.territoryIds.length > 0) {
        return {
          activeTerritories: new Set<TerritoryId>(art.territoryIds),
          primaryTerritoryId: art.territoryIds[0],
          sourceLabel: `Seçili Arter: ${art.code}`,
        };
      }
    }

    return {
      activeTerritories: new Set<TerritoryId>(),
      primaryTerritoryId: null,
      sourceLabel: 'Normal Beyin Parankimi',
    };
  }, [occludedArteries, highlightedRegionIds, selectedArteryId]);

  // Auto-snap axial level when active territory changes
  const autoSliceLevel = useMemo(
    () => getPreferredSliceLevel(Array.from(activeTerritories)),
    [activeTerritories],
  );

  useEffect(() => {
    setManualSliceLevel(null);
  }, [primaryTerritoryId]);

  const currentSliceLevel = manualSliceLevel ?? autoSliceLevel;
  const currentLevelObj =
    AXIAL_SLICE_LEVELS.find((l) => l.id === currentSliceLevel) ?? AXIAL_SLICE_LEVELS[1];

  const primaryZone: SliceLesionZone | null = useMemo(() => {
    if (!primaryTerritoryId) return null;
    return (
      SLICE_LESION_ZONES.find(
        (z) => z.territoryId === primaryTerritoryId && z.sliceLevel === currentSliceLevel,
      ) ??
      SLICE_LESION_ZONES.find((z) => z.territoryId === primaryTerritoryId) ??
      null
    );
  }, [primaryTerritoryId, currentSliceLevel]);

  const activeZonesOnSlice = useMemo(
    () =>
      SLICE_LESION_ZONES.filter(
        (z) => z.sliceLevel === currentSliceLevel && activeTerritories.has(z.territoryId),
      ),
    [currentSliceLevel, activeTerritories],
  );

  const primaryArtery = primaryZone
    ? ARTERIES.find((a) => a.id === primaryZone.arteryId) ?? null
    : null;

  const activeModalityObj =
    IMAGING_MODALITIES.find((m) => m.id === modality) ?? IMAGING_MODALITIES[1];

  // COMPACT EMBEDDED PREVIEW (used inside Vascular Inspector & Neurological Mapper sidebars)
  if (compact) {
    return (
      <div className="rounded-lg bg-[#0a101b] border border-slate-800/90 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] text-cyan-400 font-medium">MR / BT Kesit Korelasyonu</p>
            <p className="text-xs font-semibold text-slate-100">{currentLevelObj.shortName}</p>
          </div>
          <div className="flex items-center gap-0.5 bg-[#121a2a] p-0.5 rounded border border-slate-800">
            {IMAGING_MODALITIES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModality(m.id)}
                className={`px-2 py-1 text-[10px] font-mono font-medium rounded transition-colors cursor-pointer ${
                  modality === m.id
                    ? 'bg-cyan-500/25 text-cyan-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {m.id.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-[120px_1fr] gap-3 items-center">
          <div className="w-[120px] h-[120px] rounded-md overflow-hidden border border-slate-800 shrink-0">
            <SingleAxialSliceSVG
              level={currentSliceLevel}
              modality={modality}
              activeTerritoryIds={activeTerritories}
              selectedTerritoryId={primaryTerritoryId}
              compact
            />
          </div>

          <div className="min-w-0 space-y-1.5 text-xs">
            {primaryZone ? (
              <>
                <p className="font-semibold text-slate-100 leading-snug">{primaryZone.label}</p>
                <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-3">
                  {modality === 'ct'
                    ? primaryZone.ctSign
                    : modality === 'dwi'
                      ? primaryZone.dwiSign
                      : modality === 'adc'
                        ? primaryZone.adcSign
                        : primaryZone.flairSign}
                </p>
              </>
            ) : (
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Bir arter tıkandığında veya bulgu toplandığında ilgili BT/MR kesiti burada otomatik
                gösterilir.
              </p>
            )}

            {onOpenFullImaging && (
              <button
                type="button"
                onClick={onOpenFullImaging}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer pt-0.5"
              >
                <span>4'lü MR / BT Karşılaştırmasını Aç</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // FULL WORKSPACE VIEW (MR ve BT Kesitler Tab)
  return (
    <div className="h-full flex flex-col lg:flex-row bg-[#090e17] overflow-hidden">
      {/* Main Radiological Viewport Stage */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Slice Level & View Mode Toolbar */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-6 py-3 bg-[#0b101b] border-b border-slate-800/90">
          <div className="flex items-center gap-1 p-1 bg-[#121a2a] rounded-md border border-slate-800 overflow-x-auto">
            {AXIAL_SLICE_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setManualSliceLevel(lvl.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentSliceLevel === lvl.id
                    ? 'bg-cyan-500/20 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {lvl.shortName}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#121a2a] rounded-md border border-slate-800">
              <button
                type="button"
                onClick={() => setCompareAll(true)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  compareAll ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>4 Sekans Karşılaştır</span>
              </button>
              <button
                type="button"
                onClick={() => setCompareAll(false)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                  !compareAll
                    ? 'bg-cyan-500/20 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Tek Büyük Kesit</span>
              </button>
            </div>
          </div>
        </div>

        {/* Axial Slice Canvas Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6">
          <div className="max-w-[980px] mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <div>
                <span className="text-slate-200 font-semibold">{currentLevelObj.name}</span>
                <span className="mx-2 text-slate-600">·</span>
                <span>{currentLevelObj.anatomicalLandmark}</span>
              </div>
              <div className="font-mono tabular-nums text-slate-400">
                Kesit Seviyesi: {currentLevelObj.zHeightMm} · Kaynak: {sourceLabel}
              </div>
            </div>

            {compareAll ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {IMAGING_MODALITIES.map((mod) => (
                  <div
                    key={mod.id}
                    className={`rounded-lg bg-[#0d131f] border p-3.5 space-y-2.5 transition-colors ${
                      modality === mod.id ? 'border-cyan-500/50' : 'border-slate-800/90'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setModality(mod.id)}
                        className="text-left cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-white">{mod.fullName}</p>
                        <p className="text-[11px] text-slate-400">{mod.acuteSensitivity}</p>
                      </button>
                      <span className="font-mono text-[11px] text-cyan-300 shrink-0">
                        {mod.label}
                      </span>
                    </div>

                    <div className="aspect-square max-h-[300px] mx-auto rounded-md overflow-hidden border border-slate-800">
                      <SingleAxialSliceSVG
                        level={currentSliceLevel}
                        modality={mod.id}
                        activeTerritoryIds={activeTerritories}
                        selectedTerritoryId={primaryTerritoryId}
                        onClickZone={(z) => {
                          setModality(mod.id);
                          onSelectTerritoryArtery?.(z.arteryId, z.regionId);
                        }}
                      />
                    </div>

                    {primaryZone && (
                      <p className="text-[11px] text-slate-300 leading-relaxed pt-1 border-t border-slate-800/80">
                        {mod.id === 'ct'
                          ? primaryZone.ctSign
                          : mod.id === 'dwi'
                            ? primaryZone.dwiSign
                            : mod.id === 'adc'
                              ? primaryZone.adcSign
                              : primaryZone.flairSign}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-1 p-1 bg-[#0d131f] border border-slate-800 rounded-md w-fit mx-auto">
                  {IMAGING_MODALITIES.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => setModality(mod.id)}
                      className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                        modality === mod.id
                          ? 'bg-cyan-500/20 text-cyan-200'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {mod.label}
                    </button>
                  ))}
                </div>

                <div className="max-w-[520px] mx-auto aspect-square rounded-lg overflow-hidden border border-slate-800">
                  <SingleAxialSliceSVG
                    level={currentSliceLevel}
                    modality={modality}
                    activeTerritoryIds={activeTerritories}
                    selectedTerritoryId={primaryTerritoryId}
                    onClickZone={(z) => onSelectTerritoryArtery?.(z.arteryId, z.regionId)}
                  />
                </div>
                <p className="text-center text-xs text-slate-400">
                  {activeModalityObj.fullName} — {activeModalityObj.acuteSensitivity}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Radiological Report & Territory Selector Column */}
      <aside className="w-full lg:w-[400px] xl:w-[420px] shrink-0 h-[42vh] lg:h-full bg-[#0d131f] border-t lg:border-t-0 lg:border-l border-slate-800/90 flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/90 shrink-0">
          <h2 className="text-base font-semibold text-white">
            Radyolojik Kesit Eşleştirme Raporu
          </h2>
          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
            Kesit üzerindeki vasküler alanlara tıklayarak veya aşağıdan arter seçerek BT, MR-DWI,
            ADC ve FLAIR görünümünü karşılaştırın.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Active Radiological Findings Card */}
          {primaryZone ? (
            <section className="rounded-lg bg-[#121b2d] border border-cyan-500/35 p-4 space-y-3.5">
              <div className="space-y-1">
                <p className="text-xs text-cyan-300 font-medium">{sourceLabel}</p>
                <h3 className="text-sm font-semibold text-white">{primaryZone.label}</h3>
                {primaryArtery && (
                  <p className="text-xs text-slate-400">
                    Sorumlu Arter: <strong className="text-slate-200">{primaryArtery.name}</strong>
                  </p>
                )}
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-800/90 text-xs">
                <div>
                  <p className="font-mono text-[11px] text-slate-400">KONTRASTSIZ BT (NCCT)</p>
                  <p className="mt-0.5 text-slate-200 leading-relaxed">{primaryZone.ctSign}</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-cyan-300">MR — DWI (b1000)</p>
                  <p className="mt-0.5 text-slate-200 leading-relaxed">{primaryZone.dwiSign}</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-amber-300">MR — ADC HARİTASI</p>
                  <p className="mt-0.5 text-slate-200 leading-relaxed">{primaryZone.adcSign}</p>
                </div>
                <div>
                  <p className="font-mono text-[11px] text-slate-400">MR — T2 / FLAIR</p>
                  <p className="mt-0.5 text-slate-300 leading-relaxed">{primaryZone.flairSign}</p>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed pt-3 border-t border-slate-800/90">
                <strong className="text-slate-200 font-medium">Nöroradyoloji Notu: </strong>
                {primaryZone.timeWindowNote}
              </p>

              {primaryZone.hyperdenseVesselLabel && (
                <p className="text-xs text-amber-300 font-medium">
                  Erken BT İşareti: {primaryZone.hyperdenseVesselLabel}
                </p>
              )}

              {primaryArtery && onSimulateArteryOcclusion && (
                <button
                  type="button"
                  onClick={() => onSimulateArteryOcclusion(primaryArtery.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-md bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Bu Lezyonu 3D Akış Modelinde Simüle Et</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </section>
          ) : (
            <section className="rounded-lg bg-[#0b101b] border border-slate-800 p-4 text-xs text-slate-400 leading-relaxed">
              Şu anda normal beyin kesitleri görüntüleniyor. Aşağıdaki vasküler sulama alanlarından
              birini seçerek BT ve MR (DWI / ADC / FLAIR) lezyon karşılığını inceleyebilirsiniz.
            </section>
          )}

          {/* Quick Vascular Territory Selector for Axial Slice Correlation */}
          <section className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <h3 className="font-semibold text-slate-200">Vasküler Sulama Alanı Seç</h3>
              <span className="font-mono tabular-nums text-[11px] text-slate-500">
                {activeZonesOnSlice.length > 0
                  ? `${activeZonesOnSlice.length} aktif odak`
                  : 'Tümü'}
              </span>
            </div>
            <div className="space-y-1.5">
              {SLICE_LESION_ZONES.filter(
                (z) =>
                  !z.territoryId.endsWith('_r') ||
                  z.territoryId === 'mca_full_r',
              ).map((zone) => {
                const isSelected = primaryTerritoryId === zone.territoryId;
                const lvl = AXIAL_SLICE_LEVELS.find((l) => l.id === zone.sliceLevel);
                return (
                  <button
                    key={`${zone.territoryId}-${zone.sliceLevel}`}
                    type="button"
                    onClick={() => {
                      setManualSliceLevel(zone.sliceLevel);
                      onSelectTerritoryArtery?.(zone.arteryId, zone.regionId);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#142034] border-cyan-500/50'
                        : 'bg-[#0b101b] border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-100 truncate">{zone.label}</p>
                      <p className="text-[11px] text-slate-400 truncate">
                        Kesit: {lvl?.shortName}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
};
