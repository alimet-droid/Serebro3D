import React, { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, Eye, Layers, Sparkles } from 'lucide-react';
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
  SLICE_LESION_ZONES,
  SliceLesionZone,
  getPreferredSliceLevel,
} from '../data/neuroimagingData';

type DiffusionDisplayMode = 'combined' | 'dwi' | 'territory';

interface NeuroimagingSliceViewerProps {
  occludedArteries: Set<ArteryId>;
  selectedArteryId: ArteryId | null;
  highlightedRegionIds: string[];
  compact?: boolean;
  onSelectTerritoryArtery?: (arteryId: ArteryId, regionId: string) => void;
  onSimulateArteryOcclusion?: (arteryId: ArteryId) => void;
  onOpenFullImaging?: () => void;
}

const DISPLAY_MODES: { id: DiffusionDisplayMode; label: string }[] = [
  { id: 'combined', label: 'Difüzyon + Alan' },
  { id: 'dwi', label: 'Sadece Difüzyon (DWI)' },
  { id: 'territory', label: 'Etkilenen Alan' },
];

interface HighDetailDiffusionSVGProps {
  level: AxialSliceLevelId;
  displayMode: DiffusionDisplayMode;
  activeTerritoryIds: Set<TerritoryId>;
  occludedTerritoryIds: Set<TerritoryId>;
  selectedTerritoryId: TerritoryId | null;
  showLabels?: boolean;
  onClickZone?: (zone: SliceLesionZone) => void;
}

/**
 * High-Detail Large Axial Diffusion MRI (DWI b1000) + Affected Vascular Territory SVG.
 * Uses a 560x560 coordinate frame for crisp anatomical rendering; existing 360x360 territory
 * paths are scaled smoothly via a transform group (scale 560/360 = 1.5556).
 */
const HighDetailDiffusionSVG: React.FC<HighDetailDiffusionSVGProps> = ({
  level,
  displayMode,
  activeTerritoryIds,
  occludedTerritoryIds,
  selectedTerritoryId,
  showLabels = true,
  onClickZone,
}) => {
  const levelZones = SLICE_LESION_ZONES.filter((z) => z.sliceLevel === level);
  const dwiGlowId = `dwi-glow-${level}`;
  const areaGlowId = `area-glow-${level}`;
  const showDwi = displayMode === 'combined' || displayMode === 'dwi';
  const showTerritory = displayMode === 'combined' || displayMode === 'territory';

  return (
    <svg
      viewBox="0 0 560 560"
      className="w-full h-full select-none"
      role="img"
      aria-label={`${level} yüksek çözünürlüklü Difüzyon MR kesiti`}
    >
      <defs>
        <filter id={dwiGlowId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="8" result="blurOuter" />
          <feGaussianBlur stdDeviation="3" result="blurInner" />
          <feMerge>
            <feMergeNode in="blurOuter" />
            <feMergeNode in="blurInner" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={areaGlowId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="dwi-brain-vignette" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#141b28" />
          <stop offset="82%" stopColor="#070b12" />
          <stop offset="100%" stopColor="#030509" />
        </radialGradient>
        <radialGradient id="cortex-grad" cx="50%" cy="48%" r="52%">
          <stop offset="0%" stopColor="#525d70" />
          <stop offset="78%" stopColor="#465062" />
          <stop offset="100%" stopColor="#3c4556" />
        </radialGradient>
      </defs>

      {/* Deep Radiologic Background */}
      <rect width="560" height="560" fill="url(#dwi-brain-vignette)" rx="14" />

      {/* Outer Cranium / Scalp Soft Tissue Contour */}
      <ellipse
        cx="280"
        cy="284"
        rx="212"
        ry="232"
        fill="#0d131e"
        stroke="#222d3f"
        strokeWidth="4"
      />
      <ellipse
        cx="280"
        cy="284"
        rx="202"
        ry="221"
        fill="#070b12"
        stroke="#182131"
        strokeWidth="2"
      />

      {/* Detailed Axial Brain Parenchyma per Anatomical Level */}
      {level === 'high_convexity' && (
        <g>
          {/* Left & Right Hemispheres Cortical Ribbon */}
          <path
            d="M 274 84 C 180 90, 102 168, 98 282 C 95 384, 166 474, 274 480 Z"
            fill="url(#cortex-grad)"
          />
          <path
            d="M 286 84 C 380 90, 458 168, 462 282 C 465 384, 394 474, 286 480 Z"
            fill="url(#cortex-grad)"
          />
          {/* Centrum Semiovale Deep White Matter */}
          <ellipse cx="206" cy="282" rx="64" ry="128" fill="#323a48" opacity="0.92" />
          <ellipse cx="354" cy="282" rx="64" ry="128" fill="#323a48" opacity="0.92" />
          {/* Interhemispheric Falx Cerebri */}
          <line x1="280" y1="78" x2="280" y2="486" stroke="#060910" strokeWidth="6" />
          <line x1="280" y1="86" x2="280" y2="478" stroke="#1e293b" strokeWidth="1.2" />

          {/* Detailed Gyral / Sulcal Foldings & Central Sulcus (Hand Knob Omega) */}
          <g stroke="#0b101b" strokeWidth="4.2" fill="none" strokeLinecap="round">
            {/* Superior & Middle Frontal Sulci */}
            <path d="M 136 168 Q 176 182, 198 212" />
            <path d="M 424 168 Q 384 182, 362 212" />
            <path d="M 164 126 Q 198 150, 214 176" />
            <path d="M 396 126 Q 362 150, 346 176" />
            {/* Central Sulcus (Prominent with Omega Hand-Knob) */}
            <path d="M 106 276 Q 152 278, 174 294 Q 194 310, 224 298" strokeWidth="5.2" />
            <path d="M 454 276 Q 408 278, 386 294 Q 366 310, 336 298" strokeWidth="5.2" />
            {/* Postcentral & Parietal Sulci */}
            <path d="M 122 364 Q 168 358, 196 340" />
            <path d="M 438 364 Q 392 358, 364 340" />
            <path d="M 162 426 Q 196 408, 218 386" />
            <path d="M 398 426 Q 364 408, 342 386" />
            {/* Paracentral Lobule Medial Sulci */}
            <path d="M 274 286 Q 250 288, 236 300" strokeWidth="3.2" />
            <path d="M 286 286 Q 310 288, 324 300" strokeWidth="3.2" />
          </g>
        </g>
      )}

      {level === 'basal_ganglia' && (
        <g>
          {/* Full Cerebral Hemispheres Cortical Gray Ribbon */}
          <path
            d="M 274 82 C 168 90, 90 174, 88 284 C 88 390, 166 482, 274 484 Z"
            fill="url(#cortex-grad)"
          />
          <path
            d="M 286 82 C 392 90, 470 174, 472 284 C 472 390, 394 482, 286 484 Z"
            fill="url(#cortex-grad)"
          />
          {/* Subcortical White Matter */}
          <ellipse cx="196" cy="284" rx="82" ry="144" fill="#323b4a" opacity="0.86" />
          <ellipse cx="364" cy="284" rx="82" ry="144" fill="#323b4a" opacity="0.86" />

          {/* Cortical Sulcal Indentations around Perimeter */}
          <g stroke="#0b101b" strokeWidth="3.8" fill="none" strokeLinecap="round">
            <path d="M 134 148 Q 164 160, 178 178" />
            <path d="M 426 148 Q 396 160, 382 178" />
            <path d="M 102 204 Q 128 214, 144 226" />
            <path d="M 458 204 Q 432 214, 416 226" />
            <path d="M 108 358 Q 140 352, 160 342" />
            <path d="M 452 358 Q 420 352, 400 342" />
            <path d="M 148 428 Q 178 410, 198 394" />
            <path d="M 412 428 Q 382 410, 362 394" />
          </g>

          {/* Interhemispheric Fissure Anterior & Posterior */}
          <line x1="280" y1="78" x2="280" y2="188" stroke="#060910" strokeWidth="5.5" />
          <line x1="280" y1="364" x2="280" y2="486" stroke="#060910" strokeWidth="5.5" />

          {/* Sylvian Fissures & Insular Cortex Ribbon */}
          <path
            d="M 96 254 Q 142 260, 158 292 Q 160 314, 148 326"
            stroke="#060910"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M 464 254 Q 418 260, 402 292 Q 400 314, 412 326"
            stroke="#060910"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
          />
          {/* Insular Gray Ribbon */}
          <path d="M 164 258 Q 174 288, 164 318" stroke="#5a667a" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 396 258 Q 386 288, 396 318" stroke="#5a667a" strokeWidth="5" fill="none" strokeLinecap="round" />

          {/* Corpus Callosum Genu & Splenium */}
          <path
            d="M 228 196 Q 280 174, 332 196 Q 280 198, 228 196 Z"
            fill="#475368"
          />
          <path
            d="M 226 356 Q 280 374, 334 356 Q 280 350, 226 356 Z"
            fill="#475368"
          />

          {/* Lateral Ventricles (Frontal Horns + Occipital Atria) */}
          <path
            d="M 276 196 C 258 192, 236 216, 240 246 C 250 254, 270 246, 276 226 Z"
            fill="#060910"
          />
          <path
            d="M 284 196 C 302 192, 324 216, 320 246 C 310 254, 290 246, 284 226 Z"
            fill="#060910"
          />
          <ellipse cx="232" cy="370" rx="16" ry="28" transform="rotate(24 232 370)" fill="#060910" />
          <ellipse cx="328" cy="370" rx="16" ry="28" transform="rotate(-24 328 370)" fill="#060910" />

          {/* Third Ventricle */}
          <rect x="276" y="274" width="8" height="44" rx="4" fill="#060910" />

          {/* Caudate Heads */}
          <ellipse cx="252" cy="230" rx="14" ry="22" fill="#576478" />
          <ellipse cx="308" cy="230" rx="14" ry="22" fill="#576478" />

          {/* Lentiform Nuclei (Putamen + Globus Pallidus) */}
          <path d="M 228 248 L 184 280 L 226 316 Z" fill="#566378" />
          <path d="M 332 248 L 376 280 L 334 316 Z" fill="#566378" />
          <path d="M 228 262 L 204 282 L 226 304 Z" fill="#4b5669" />
          <path d="M 332 262 L 356 282 L 334 304 Z" fill="#4b5669" />

          {/* Paired Thalami */}
          <ellipse cx="254" cy="312" rx="20" ry="30" fill="#59667a" />
          <ellipse cx="306" cy="312" rx="20" ry="30" fill="#59667a" />

          {/* Internal Capsule V-Shaped White Matter Tracts (Anterior Limb, Genu, Posterior Limb) */}
          <path
            d="M 222 232 L 238 268 L 222 326"
            stroke="#262f3e"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 338 232 L 322 268 L 338 326"
            stroke="#262f3e"
            strokeWidth="7"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Calcarine Sulcus Occipital Landmarks */}
          <path d="M 274 426 Q 252 432, 236 446" stroke="#0b101b" strokeWidth="3.2" fill="none" />
          <path d="M 286 426 Q 308 432, 324 446" stroke="#0b101b" strokeWidth="3.2" fill="none" />
        </g>
      )}

      {level === 'midbrain' && (
        <g>
          {/* Inferior Frontal & Temporal Lobes */}
          <path
            d="M 274 102 C 180 110, 112 178, 110 272 C 110 318, 136 356, 178 366 L 224 296 L 274 242 Z"
            fill="url(#cortex-grad)"
          />
          <path
            d="M 286 102 C 380 110, 448 178, 450 272 C 450 318, 424 356, 382 366 L 336 296 L 286 242 Z"
            fill="url(#cortex-grad)"
          />
          {/* Temporal White Matter */}
          <ellipse cx="176" cy="242" rx="46" ry="74" fill="#323a48" opacity="0.82" />
          <ellipse cx="384" cy="242" rx="46" ry="74" fill="#323a48" opacity="0.82" />

          {/* Superior Cerebellum Posteriorly with Fine Folia */}
          <path
            d="M 280 326 C 202 326, 146 368, 150 426 C 164 464, 224 476, 280 462 C 336 476, 396 464, 410 426 C 414 368, 358 326, 280 326 Z"
            fill="url(#cortex-grad)"
          />
          <g stroke="#111827" strokeWidth="2.4" fill="none" opacity="0.72">
            <path d="M 168 386 Q 224 374, 272 388" />
            <path d="M 164 414 Q 224 402, 272 416" />
            <path d="M 176 440 Q 228 430, 272 440" />
            <path d="M 392 386 Q 336 374, 288 388" />
            <path d="M 396 414 Q 336 402, 288 416" />
            <path d="M 384 440 Q 332 430, 288 440" />
          </g>

          {/* Suprasellar & Ambient Cisterns */}
          <ellipse cx="280" cy="284" rx="74" ry="60" fill="#060910" />

          {/* Classic "Mickey Mouse" Midbrain Peduncles + Substantia Nigra + Red Nuclei */}
          <path
            d="M 280 258 C 258 236, 220 246, 224 274 C 228 302, 252 324, 280 320 C 308 324, 332 302, 336 274 C 340 246, 302 236, 280 258 Z"
            fill="#57657a"
          />
          {/* Substantia Nigra Dark Bands */}
          <path d="M 234 268 Q 254 276, 270 272" stroke="#2c3545" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M 326 268 Q 306 276, 290 272" stroke="#2c3545" strokeWidth="5" fill="none" strokeLinecap="round" />
          {/* Red Nuclei */}
          <circle cx="264" cy="286" r="10" fill="#424d5f" />
          <circle cx="296" cy="286" r="10" fill="#424d5f" />
          {/* Cerebral Aqueduct */}
          <circle cx="280" cy="303" r="4.5" fill="#060910" />
        </g>
      )}

      {level === 'pons_medulla' && (
        <g>
          {/* Temporal Poles Anteriorly */}
          <path
            d="M 136 172 C 172 142, 224 148, 230 192 C 220 226, 178 252, 134 242 C 118 220, 120 192, 136 172 Z"
            fill="url(#cortex-grad)"
            opacity="0.82"
          />
          <path
            d="M 424 172 C 388 142, 336 148, 330 192 C 340 226, 382 252, 426 242 C 442 220, 440 192, 424 172 Z"
            fill="url(#cortex-grad)"
            opacity="0.82"
          />

          {/* Cerebellar Hemispheres with Folia & Dentate Nuclei */}
          <path
            d="M 280 332 C 204 332, 138 370, 144 430 C 158 470, 224 480, 280 462 C 336 480, 402 470, 416 430 C 422 370, 356 332, 280 332 Z"
            fill="url(#cortex-grad)"
          />
          <g stroke="#0e1524" strokeWidth="2.4" fill="none" opacity="0.72">
            <path d="M 164 388 Q 218 376, 260 390" />
            <path d="M 160 416 Q 218 406, 260 418" />
            <path d="M 172 444 Q 222 436, 260 446" />
            <path d="M 396 388 Q 342 376, 300 390" />
            <path d="M 400 416 Q 342 406, 300 418" />
            <path d="M 388 444 Q 338 436, 300 446" />
          </g>
          {/* Dentate Nuclei */}
          <ellipse cx="236" cy="396" rx="14" ry="9" fill="#3b4557" />
          <ellipse cx="324" cy="396" rx="14" ry="9" fill="#3b4557" />

          {/* Ventral Pons & Middle Cerebellar Peduncles */}
          <path
            d="M 210 226 C 246 202, 314 202, 350 226 C 382 252, 400 286, 396 334 L 334 334 C 318 314, 302 304, 280 304 C 258 304, 242 314, 226 334 L 164 334 C 160 286, 178 252, 210 226 Z"
            fill="#566377"
          />
          {/* Basis Pontis Transverse Fibers */}
          <path d="M 224 252 Q 280 242, 336 252" stroke="#445063" strokeWidth="2.5" fill="none" />
          <path d="M 218 272 Q 280 264, 342 272" stroke="#445063" strokeWidth="2.5" fill="none" />

          {/* Medulla Caudal Projection */}
          <ellipse cx="280" cy="324" rx="44" ry="28" fill="#3c4657" opacity="0.78" />
          {/* 4th Ventricle */}
          <path d="M 260 322 L 280 304 L 300 322 L 280 336 Z" fill="#060910" />
          {/* Basilar Artery Flow Void */}
          <circle cx="280" cy="201" r="7" fill="#02050c" stroke="#1e293b" strokeWidth="1.5" />
        </g>
      )}

      {/* Affected Vascular Territory & Diffusion Restriction Overlays (mapped cleanly from 360 -> 560) */}
      <g transform="scale(1.555556)">
        {levelZones.map((zone) => {
          const isActive = activeTerritoryIds.has(zone.territoryId);
          const isOccluded = occludedTerritoryIds.has(zone.territoryId);
          const isSelected = selectedTerritoryId === zone.territoryId;

          return (
            <g
              key={`${zone.territoryId}-${zone.sliceLevel}`}
              onClick={() => onClickZone?.(zone)}
              className={onClickZone ? 'cursor-pointer' : undefined}
            >
              {isActive ? (
                <>
                  {/* Affected Vascular Territory Contour & Soft Color Wash */}
                  {showTerritory && (
                    <path
                      d={zone.path}
                      fill={isOccluded ? '#ef4444' : '#38bdf8'}
                      fillOpacity={displayMode === 'territory' ? 0.42 : 0.24}
                      stroke={isOccluded ? '#f87171' : '#38bdf8'}
                      strokeWidth={isSelected ? 2.4 : 1.8}
                      strokeDasharray={isOccluded ? undefined : '4 3'}
                      filter={`url(#${areaGlowId})`}
                    />
                  )}

                  {/* Vivid White b1000 Diffusion Restriction (DWI) Signal */}
                  {showDwi && (
                    <path
                      d={zone.path}
                      fill="#f8fafc"
                      fillOpacity={isOccluded ? 0.94 : 0.72}
                      stroke="#ffffff"
                      strokeWidth={isSelected ? 1.5 : 0.9}
                      filter={`url(#${dwiGlowId})`}
                    />
                  )}
                </>
              ) : (
                /* Subtle Clickable Hit Area for Unselected Territories */
                onClickZone && (
                  <path
                    d={zone.path}
                    fill="#38bdf8"
                    fillOpacity={isSelected ? 0.2 : 0.025}
                    stroke="#38bdf8"
                    strokeOpacity={isSelected ? 0.85 : 0.14}
                    strokeWidth={isSelected ? 1.6 : 0.75}
                    strokeDasharray="3 3"
                  />
                )
              )}
            </g>
          );
        })}
      </g>

      {/* Crisp Anatomical Micro-Landmarks (only on large view) */}
      {showLabels && (
        <g
          fill="#cbd5e1"
          fillOpacity="0.72"
          fontFamily="IBM Plex Sans, sans-serif"
          fontSize="11"
          fontWeight="500"
          textAnchor="middle"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
        >
          {level === 'basal_ganglia' && (
            <>
              <text x="280" y="185">Korpus Kallozum</text>
              <text x="206" y="284">Lentiform</text>
              <text x="228" y="344">İnternal Kapsül</text>
              <text x="280" y="330">Talamus</text>
              <text x="148" y="250">İnsula</text>
              <text x="280" y="456">Kalkarin Korteks</text>
            </>
          )}
          {level === 'high_convexity' && (
            <>
              <text x="280" y="274">Parasantral Lobül</text>
              <text x="164" y="268">Santral Sulkus</text>
              <text x="364" y="218">Presentral Motor</text>
            </>
          )}
          {level === 'midbrain' && (
            <>
              <text x="280" y="236">Mezensefalon</text>
              <text x="280" y="418">Süperior Serebellum</text>
            </>
          )}
          {level === 'pons_medulla' && (
            <>
              <text x="280" y="244">Ventral Pons</text>
              <text x="280" y="352">4. Ventrikül / Medulla</text>
              <text x="206" y="424">Serebellum</text>
            </>
          )}
        </g>
      )}

      {/* Standard Radiological Orientation Markers (R on viewer left, L on viewer right) */}
      <g
        fill="#94a3b8"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="14"
        fontWeight="700"
      >
        <text x="280" y="26" textAnchor="middle">A</text>
        <text x="280" y="548" textAnchor="middle">P</text>
        <text x="18" y="288" textAnchor="start">R</text>
        <text x="542" y="288" textAnchor="end">L</text>
      </g>

      {/* Top-Left Clinical Mode Stamp */}
      <text
        x="18"
        y="30"
        fill="#38bdf8"
        fontFamily="IBM Plex Mono, monospace"
        fontSize="13"
        fontWeight="700"
      >
        {displayMode === 'combined'
          ? 'DWI b1000 + ETKİLENEN ALAN'
          : displayMode === 'dwi'
            ? 'DİFÜZYON MR (DWI b1000)'
            : 'VASKÜLER SULAMA ALANI'}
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
  const [displayMode, setDisplayMode] = useState<DiffusionDisplayMode>('combined');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [manualSliceLevel, setManualSliceLevel] = useState<AxialSliceLevelId | null>(null);

  const { activeTerritories, occludedTerritories, primaryTerritoryId, sourceLabel } = useMemo(() => {
    const cascade = computeOccludedCascade(occludedArteries);
    if (cascade.affectedTerritories.size > 0) {
      const first = Array.from(cascade.affectedTerritories)[0];
      return {
        activeTerritories: cascade.affectedTerritories,
        occludedTerritories: cascade.affectedTerritories,
        primaryTerritoryId: first,
        sourceLabel: 'Aktif Tıkanıklık (Akut İskemi)',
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
          occludedTerritories: new Set<TerritoryId>(),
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
          occludedTerritories: new Set<TerritoryId>(),
          primaryTerritoryId: art.territoryIds[0],
          sourceLabel: `Seçili Arter: ${art.code}`,
        };
      }
    }

    return {
      activeTerritories: new Set<TerritoryId>(),
      occludedTerritories: new Set<TerritoryId>(),
      primaryTerritoryId: null,
      sourceLabel: 'Normal Beyin Parankimi',
    };
  }, [occludedArteries, highlightedRegionIds, selectedArteryId]);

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

  const primaryArtery = primaryZone
    ? ARTERIES.find((a) => a.id === primaryZone.arteryId) ?? null
    : null;

  // COMPACT EMBEDDED PREVIEW (inside sidebars) — Diffusion + Affected Area ONLY
  if (compact) {
    return (
      <div className="rounded-xl bg-[#0a101b] border border-slate-800/90 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] text-cyan-400 font-medium">Difüzyon MR & Etkilenen Alan</p>
            <p className="text-xs font-semibold text-slate-100">{currentLevelObj.shortName}</p>
          </div>
          <span className="font-mono text-[10px] text-slate-400">DWI b1000</span>
        </div>

        <div className="grid grid-cols-[132px_1fr] gap-3 items-center">
          <div className="w-[132px] h-[132px] rounded-lg overflow-hidden border border-slate-800 shrink-0">
            <HighDetailDiffusionSVG
              level={currentSliceLevel}
              displayMode="combined"
              activeTerritoryIds={activeTerritories}
              occludedTerritoryIds={occludedTerritories}
              selectedTerritoryId={primaryTerritoryId}
              showLabels={false}
            />
          </div>

          <div className="min-w-0 space-y-1.5 text-xs">
            {primaryZone ? (
              <>
                <p className="font-semibold text-slate-100 leading-snug">{primaryZone.label}</p>
                <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-3">
                  {primaryZone.dwiSign}
                </p>
              </>
            ) : (
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Bir arter tıkandığında veya bulgu seçildiğinde Difüzyon MR ve etkilenen alan
                burada gösterilir.
              </p>
            )}

            {onOpenFullImaging && (
              <button
                type="button"
                onClick={onOpenFullImaging}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer pt-0.5"
              >
                <span>Büyük Difüzyon Görüntüsünü Aç</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // FULL WORKSPACE VIEW — Large, High-Detail Diffusion MRI + Affected Area
  return (
    <div className="h-full flex flex-col lg:flex-row bg-[#090e17] overflow-hidden">
      {/* Main Large Diffusion MRI Stage */}
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        {/* Clean Slice Level & Overlay Mode Toolbar */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 px-4 lg:px-6 py-3 bg-[#0b101b] border-b border-slate-800/90">
          <div className="flex items-center gap-1 p-1 bg-[#121a2a] rounded-lg border border-slate-800 overflow-x-auto">
            {AXIAL_SLICE_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setManualSliceLevel(lvl.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  currentSliceLevel === lvl.id
                    ? 'bg-cyan-500/20 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {lvl.shortName}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1 p-1 bg-[#121a2a] rounded-lg border border-slate-800">
              {DISPLAY_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setDisplayMode(m.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    displayMode === m.id
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                showLabels
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                  : 'bg-[#121a2a] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Anatomi Etiketleri</span>
            </button>
          </div>
        </div>

        {/* Large Centerpiece Axial Slice Viewport */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 lg:p-6 flex flex-col items-center justify-start">
          <div className="w-full max-w-[660px] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <div>
                <span className="text-slate-100 font-semibold">{currentLevelObj.name}</span>
                <span className="mx-2 text-slate-600">·</span>
                <span>{currentLevelObj.anatomicalLandmark}</span>
              </div>
              <span className="font-mono text-[11px] text-cyan-300">{sourceLabel}</span>
            </div>

            {/* Extra-Large Detailed Axial Diffusion MRI Canvas */}
            <div className="w-full aspect-square rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
              <HighDetailDiffusionSVG
                level={currentSliceLevel}
                displayMode={displayMode}
                activeTerritoryIds={activeTerritories}
                occludedTerritoryIds={occludedTerritories}
                selectedTerritoryId={primaryTerritoryId}
                showLabels={showLabels}
                onClickZone={(z) => onSelectTerritoryArtery?.(z.arteryId, z.regionId)}
              />
            </div>

            {/* Compact Legend Under Large Image */}
            <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-slate-400 pt-1">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-white shadow-[0_0_8px_#ffffff]" />
                <span>Difüzyon Kısıtlanması (DWI Parlak)</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-full border-2 border-rose-400 bg-rose-500/30" />
                <span>Etkilenen İskemik Alan</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Focused Panel: ONLY Affected Brain Area + Diffusion MRI Finding */}
      <aside className="w-full lg:w-[380px] xl:w-[400px] shrink-0 h-[40vh] lg:h-full bg-[#0d131f] border-t lg:border-t-0 lg:border-l border-slate-800/90 flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/90 shrink-0">
          <h2 className="text-base font-semibold text-white">
            Etkilenen Alan & Difüzyon MR
          </h2>
          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
            Kesit üzerindeki vasküler alanlara dokunarak veya aşağıdan arter seçerek Difüzyon
            kısıtlanmasını inceleyin.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {primaryZone ? (
            <section className="rounded-xl bg-[#121b2d] border border-cyan-500/35 p-4 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-cyan-300 font-medium">{sourceLabel}</p>
                <h3 className="text-sm font-semibold text-white">{primaryZone.label}</h3>
                {primaryArtery && (
                  <p className="text-xs text-slate-400">
                    Sorumlu Arter: <strong className="text-slate-100">{primaryArtery.name}</strong>
                  </p>
                )}
              </div>

              {/* Affected Brain Area */}
              {primaryArtery && (
                <div className="space-y-1.5 pt-3 border-t border-slate-800/90 text-xs">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-rose-300">
                    <Layers className="w-3.5 h-3.5" />
                    <span>ETKİLENEN BEYİN ALANI</span>
                  </div>
                  <ul className="space-y-1 text-slate-200 leading-relaxed">
                    {primaryArtery.suppliedStructures.map((st) => (
                      <li key={st} className="flex items-start gap-2">
                        <span className="text-rose-400">•</span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Diffusion MRI Finding */}
              <div className="space-y-1.5 pt-3 border-t border-slate-800/90 text-xs">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-cyan-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>DİFÜZYON MR (DWI b1000) BULGUSU</span>
                </div>
                <p className="text-slate-100 leading-relaxed">{primaryZone.dwiSign}</p>
              </div>

              {primaryArtery && onSimulateArteryOcclusion && (
                <button
                  type="button"
                  onClick={() => onSimulateArteryOcclusion(primaryArtery.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Bu Arteri 2D Akışta Tıka</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </section>
          ) : (
            <section className="rounded-xl bg-[#0b101b] border border-slate-800 p-4 text-xs text-slate-400 leading-relaxed">
              Normal beyin parankimi görüntüleniyor. Aşağıdan bir arter sulama alanı seçerek
              etkilenen bölgeyi ve Difüzyon MR görüntüsünü büyük boyutta inceleyebilirsiniz.
            </section>
          )}

          {/* Quick Vascular Territory Selector */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-200">Vasküler Sulama Alanı Seç</h3>
            <div className="space-y-1.5">
              {SLICE_LESION_ZONES.filter(
                (z) => !z.territoryId.endsWith('_r') || z.territoryId === 'mca_full_r',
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
