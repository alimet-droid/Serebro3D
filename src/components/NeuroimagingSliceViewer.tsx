import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Crosshair,
  MapPin,
  Maximize2,
  RotateCcw,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  ARTERIES,
  ArteryId,
  BRAIN_REGIONS,
  TerritoryId,
  VASCULAR_SYNDROMES,
  computeOccludedCascade,
} from '../data/neurovascularData';
import {
  AXIAL_SLICE_LEVELS,
  AxialSliceLevel,
  AxialSliceLevelId,
  SLICE_LESION_ZONES,
  SliceLesionZone,
  areZonesSameArterialTree,
  getPreferredSliceLevel,
  getSuggestedSiblingZones,
  getZoneCulpritArtery,
  resolveMultiZoneOcclusion,
} from '../data/neuroimagingData';
import { CerebralViewport3D } from './CerebralViewport3D';

interface NeuroimagingSliceViewerProps {
  occludedArteries: Set<ArteryId>;
  selectedArteryId: ArteryId | null;
  selectedRegionId?: string | null;
  selectedZoneId?: string | null;
  selectedZones?: SliceLesionZone[];
  activeSyndromeId?: string | null;
  highlightedRegionIds: string[];
  focusedTerritoryId?: TerritoryId | null;
  cameraTargetPreset?: {
    position: [number, number, number];
    target: [number, number, number];
    nonce: number;
  } | null;
  compact?: boolean;
  largeCompact?: boolean;
  onSelectInfarctZone?: (zone: SliceLesionZone) => void;
  onRemoveInfarctZone?: (zoneId: string) => void;
  onSelectTerritoryArtery?: (arteryId: ArteryId, regionId: string) => void;
  onSelectArtery?: (id: ArteryId) => void;
  onSelectRegion?: (regionId: string) => void;
  onSelectSyndrome?: (syndromeId: string | null) => void;
  onClearOcclusion?: () => void;
  onSimulateArteryOcclusion?: (arteryId: ArteryId, syndromeId?: string) => void;
  onInspectFindingsInMap?: (findingIds: string[], regionId: string | null) => void;
  onOpenFullImaging?: () => void;
}

const DWI_PALETTE = {
  bg: '#04060a',
  skullStroke: '#1e2430',
  skullFill: '#11151d',
  parenchymaFill: '#3b4250',
  whiteMatterFill: '#303744',
  csfFill: '#0b0f16',
  deepNucleiFill: '#454e5e',
  tractStroke: '#252c38',
  lesionFill: '#f8fafc',
  lesionStroke: '#ffffff',
  lesionOpacity: 0.96,
  glowColor: '#e2e8f0',
};

interface SingleAxialSliceSVGProps {
  level: AxialSliceLevelId;
  activeTerritoryIds: Set<TerritoryId>;
  selectedTerritoryId: TerritoryId | null;
  selectedZoneIds?: Set<string>;
  hoveredZoneId?: string | null;
  showZonesOverlay?: boolean;
  onHoverZone?: (zone: SliceLesionZone | null) => void;
  onClickZone?: (zone: SliceLesionZone) => void;
  compact?: boolean;
  thumbnail?: boolean;
  idSuffix?: string;
}

export const SingleAxialSliceSVG: React.FC<SingleAxialSliceSVGProps> = ({
  level,
  activeTerritoryIds,
  selectedTerritoryId,
  selectedZoneIds,
  hoveredZoneId = null,
  showZonesOverlay = true,
  onHoverZone,
  onClickZone,
  compact = false,
  thumbnail = false,
  idSuffix = 'main',
}) => {
  const p = DWI_PALETTE;
  const levelZones = SLICE_LESION_ZONES.filter((z) => z.sliceLevel === level);
  const filterId = `mr-dwi-blur-${level}-${idSuffix}`;
  const useExactZones = Boolean(selectedZoneIds && selectedZoneIds.size > 0);

  return (
    <svg
      viewBox="0 0 360 360"
      className="w-full h-full select-none"
      role="img"
      aria-label={`${level} MR aksiyel kesit`}
    >
      <defs>
        <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation={thumbnail ? '2.5' : '4.2'} result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="360" height="360" fill={p.bg} rx="8" />

      {/* Cranial vault */}
      <ellipse
        cx="180"
        cy="182"
        rx="132"
        ry="146"
        fill={p.skullFill}
        stroke={p.skullStroke}
        strokeWidth="2.5"
      />
      <ellipse cx="180" cy="182" rx="124" ry="137" fill={p.csfFill} />

      {/* 1. HIGH CONVEXITY (+52 mm) */}
      {level === 'high_convexity' && (
        <g>
          <path
            d="M 176 58 C 118 62, 68 112, 66 182 C 64 246, 108 302, 176 306 Z"
            fill={p.parenchymaFill}
          />
          <path
            d="M 184 58 C 242 62, 292 112, 294 182 C 296 246, 252 302, 184 306 Z"
            fill={p.parenchymaFill}
          />
          <ellipse cx="136" cy="182" rx="35" ry="76" fill={p.whiteMatterFill} opacity="0.86" />
          <ellipse cx="224" cy="182" rx="35" ry="76" fill={p.whiteMatterFill} opacity="0.86" />
          <line x1="180" y1="54" x2="180" y2="308" stroke={p.csfFill} strokeWidth="4" />
          <g stroke={p.csfFill} strokeWidth="2.5" fill="none" strokeLinecap="round">
            <path d="M 88 124 Q 112 132, 122 146" />
            <path d="M 272 124 Q 248 132, 238 146" />
            <path d="M 74 176 Q 100 174, 114 188 Q 124 196, 136 192" />
            <path d="M 286 176 Q 260 174, 246 188 Q 236 196, 224 192" />
            <path d="M 92 246 Q 118 240, 128 228" />
            <path d="M 268 246 Q 242 240, 232 228" />
          </g>
        </g>
      )}

      {/* 2. CENTRUM SEMIOVALE & DEEP WHITE MATTER (+38 mm) */}
      {level === 'centrum_semiovale' && (
        <g>
          <path
            d="M 176 54 C 114 58, 62 110, 60 182 C 60 250, 108 306, 176 308 Z"
            fill={p.parenchymaFill}
          />
          <path
            d="M 184 54 C 246 58, 298 110, 300 182 C 300 250, 252 306, 184 308 Z"
            fill={p.parenchymaFill}
          />
          {/* Broad bilateral centrum semiovale white matter */}
          <ellipse cx="132" cy="182" rx="44" ry="88" fill={p.whiteMatterFill} opacity="0.9" />
          <ellipse cx="228" cy="182" rx="44" ry="88" fill={p.whiteMatterFill} opacity="0.9" />
          {/* Internal borderzone medullary white matter core */}
          <ellipse cx="132" cy="178" rx="18" ry="54" fill={p.deepNucleiFill} opacity="0.28" />
          <ellipse cx="228" cy="178" rx="18" ry="54" fill={p.deepNucleiFill} opacity="0.28" />
          {/* Interhemispheric falx */}
          <line x1="180" y1="52" x2="180" y2="310" stroke={p.csfFill} strokeWidth="3.8" />
          {/* Cortical sulci */}
          <g stroke={p.csfFill} strokeWidth="2.4" fill="none" strokeLinecap="round">
            <path d="M 80 116 Q 102 126, 110 142" />
            <path d="M 280 116 Q 258 126, 250 142" />
            <path d="M 68 168 Q 92 170, 104 184" />
            <path d="M 292 168 Q 268 170, 256 184" />
            <path d="M 76 226 Q 98 220, 110 208" />
            <path d="M 284 226 Q 262 220, 250 208" />
            <path d="M 110 274 Q 128 260, 138 248" />
            <path d="M 250 274 Q 232 260, 222 248" />
          </g>
        </g>
      )}

      {/* 3. CORONA RADIATA & VENTRICLE BODY (+26 mm) */}
      {level === 'corona_radiata' && (
        <g>
          <path
            d="M 176 56 C 112 62, 62 114, 60 184 C 60 250, 110 306, 176 308 Z"
            fill={p.parenchymaFill}
          />
          <path
            d="M 184 56 C 248 62, 298 114, 300 184 C 300 250, 250 306, 184 308 Z"
            fill={p.parenchymaFill}
          />
          <ellipse cx="130" cy="184" rx="44" ry="86" fill={p.whiteMatterFill} opacity="0.82" />
          <ellipse cx="230" cy="184" rx="44" ry="86" fill={p.whiteMatterFill} opacity="0.82" />
          {/* Corpus callosum genu & splenium */}
          <path d="M 154 128 Q 180 118, 206 128" stroke={p.deepNucleiFill} strokeWidth="9" fill="none" strokeLinecap="round" />
          <path d="M 154 240 Q 180 250, 206 240" stroke={p.deepNucleiFill} strokeWidth="10" fill="none" strokeLinecap="round" />
          {/* Lateral ventricle bodies */}
          <path d="M 177 132 C 162 134, 152 156, 154 186 C 156 216, 162 234, 177 236 Z" fill={p.csfFill} />
          <path d="M 183 132 C 198 134, 208 156, 206 186 C 204 216, 198 234, 183 236 Z" fill={p.csfFill} />
          <line x1="180" y1="54" x2="180" y2="120" stroke={p.csfFill} strokeWidth="3.5" />
          <line x1="180" y1="248" x2="180" y2="310" stroke={p.csfFill} strokeWidth="3.5" />
          <g stroke={p.csfFill} strokeWidth="2.3" fill="none" strokeLinecap="round">
            <path d="M 74 138 Q 98 144, 108 158" />
            <path d="M 286 138 Q 262 144, 252 158" />
            <path d="M 70 194 Q 94 196, 106 206" />
            <path d="M 290 194 Q 266 196, 254 206" />
          </g>
        </g>
      )}

      {/* 4. BASAL GANGLIA / ASPECTS (+14 mm) */}
      {level === 'basal_ganglia' && (
        <g>
          <path
            d="M 176 56 C 110 62, 60 116, 58 184 C 58 250, 108 308, 176 308 Z"
            fill={p.parenchymaFill}
          />
          <path
            d="M 184 56 C 250 62, 300 116, 302 184 C 302 250, 252 308, 184 308 Z"
            fill={p.parenchymaFill}
          />
          <ellipse cx="128" cy="184" rx="48" ry="86" fill={p.whiteMatterFill} opacity="0.72" />
          <ellipse cx="232" cy="184" rx="48" ry="86" fill={p.whiteMatterFill} opacity="0.72" />
          <line x1="180" y1="54" x2="180" y2="122" stroke={p.csfFill} strokeWidth="3.5" />
          <line x1="180" y1="234" x2="180" y2="310" stroke={p.csfFill} strokeWidth="3.5" />
          <path d="M 68 164 Q 94 168, 102 186" stroke={p.csfFill} strokeWidth="3.5" fill="none" />
          <path d="M 292 164 Q 266 168, 258 186" stroke={p.csfFill} strokeWidth="3.5" fill="none" />
          <path d="M 176 126 C 166 124, 152 138, 154 156 C 160 162, 172 158, 176 146 Z" fill={p.csfFill} />
          <path d="M 184 126 C 194 124, 208 138, 206 156 C 200 162, 188 158, 184 146 Z" fill={p.csfFill} />
          <ellipse cx="150" cy="236" rx="10" ry="18" transform="rotate(24 150 236)" fill={p.csfFill} />
          <ellipse cx="210" cy="236" rx="10" ry="18" transform="rotate(-24 210 236)" fill={p.csfFill} />
          <rect x="177.5" y="176" width="5" height="28" rx="2.5" fill={p.csfFill} />
          <ellipse cx="164" cy="148" rx="9" ry="14" fill={p.deepNucleiFill} />
          <ellipse cx="196" cy="148" rx="9" ry="14" fill={p.deepNucleiFill} />
          <path d="M 148 160 L 122 178 L 146 200 Z" fill={p.deepNucleiFill} />
          <path d="M 212 160 L 238 178 L 214 200 Z" fill={p.deepNucleiFill} />
          <ellipse cx="164" cy="198" rx="13" ry="19" fill={p.deepNucleiFill} />
          <ellipse cx="196" cy="198" rx="13" ry="19" fill={p.deepNucleiFill} />
        </g>
      )}

      {/* 5. THALAMUS, POSTERIOR INTERNAL CAPSULE & INSULAR BASE (+4 mm) */}
      {level === 'thalamus_capsular' && (
        <g>
          <path
            d="M 176 58 C 110 64, 62 118, 60 184 C 60 248, 110 306, 176 306 Z"
            fill={p.parenchymaFill}
          />
          <path
            d="M 184 58 C 250 64, 298 118, 300 184 C 300 248, 250 306, 184 306 Z"
            fill={p.parenchymaFill}
          />
          <ellipse cx="130" cy="184" rx="46" ry="82" fill={p.whiteMatterFill} opacity="0.72" />
          <ellipse cx="230" cy="184" rx="46" ry="82" fill={p.whiteMatterFill} opacity="0.72" />
          {/* Interhemispheric fissure */}
          <line x1="180" y1="56" x2="180" y2="128" stroke={p.csfFill} strokeWidth="3.5" />
          <line x1="180" y1="228" x2="180" y2="308" stroke={p.csfFill} strokeWidth="3.5" />
          {/* Deep Sylvian fissures & Insular ribbons */}
          <path d="M 66 174 Q 98 174, 114 186 Q 112 152, 124 134" stroke={p.csfFill} strokeWidth="3.6" fill="none" strokeLinecap="round" />
          <path d="M 294 174 Q 262 174, 246 186 Q 248 152, 236 134" stroke={p.csfFill} strokeWidth="3.6" fill="none" strokeLinecap="round" />
          {/* Anterior frontal horns (lower tips) */}
          <path d="M 176 132 C 166 134, 158 144, 160 156 C 168 158, 174 152, 176 144 Z" fill={p.csfFill} />
          <path d="M 184 132 C 194 134, 202 144, 200 156 C 192 158, 186 152, 184 144 Z" fill={p.csfFill} />
          {/* Posterior atrial / occipital horns */}
          <ellipse cx="148" cy="238" rx="11" ry="17" transform="rotate(26 148 238)" fill={p.csfFill} />
          <ellipse cx="212" cy="238" rx="11" ry="17" transform="rotate(-26 212 238)" fill={p.csfFill} />
          {/* 3rd Ventricle slit between thalami */}
          <rect x="177.2" y="166" width="5.6" height="44" rx="2.8" fill={p.csfFill} />
          {/* Prominent bilateral Thalami (VPL/VPM & Pulvinar) */}
          <ellipse cx="163" cy="194" rx="14.5" ry="25" fill={p.deepNucleiFill} stroke={p.tractStroke} strokeWidth="1" />
          <ellipse cx="197" cy="194" rx="14.5" ry="25" fill={p.deepNucleiFill} stroke={p.tractStroke} strokeWidth="1" />
          {/* Inferior Lentiform / External capsule lateral to posterior limb of internal capsule */}
          <path d="M 142 152 L 118 172 L 136 196 Z" fill={p.deepNucleiFill} opacity="0.82" />
          <path d="M 218 152 L 242 172 L 224 196 Z" fill={p.deepNucleiFill} opacity="0.82" />
          {/* Posterior limb internal capsule white matter band */}
          <path d="M 152 158 Q 142 176, 134 202" stroke={p.whiteMatterFill} strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M 208 158 Q 218 176, 226 202" stroke={p.whiteMatterFill} strokeWidth="4.5" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* 6. TEMPORAL LOBE, HIPPOCAMPUS & BASAL FRONTAL (-4 mm) */}
      {level === 'temporal_basal' && (
        <g>
          {/* Bilateral Orbitofrontal + Temporal + Inferior Occipital outline */}
          <path
            d="M 176 62 C 118 68, 70 112, 66 178 C 64 238, 108 298, 176 304 Z"
            fill={p.parenchymaFill}
          />
          <path
            d="M 184 62 C 242 68, 290 112, 294 178 C 296 238, 252 298, 184 304 Z"
            fill={p.parenchymaFill}
          />
          <ellipse cx="126" cy="186" rx="40" ry="74" fill={p.whiteMatterFill} opacity="0.74" />
          <ellipse cx="234" cy="186" rx="40" ry="74" fill={p.whiteMatterFill} opacity="0.74" />
          {/* Anterior interhemispheric fissure (Gyrus Rectus) */}
          <line x1="180" y1="60" x2="180" y2="142" stroke={p.csfFill} strokeWidth="3.4" />
          {/* Posterior interhemispheric fissure */}
          <line x1="180" y1="226" x2="180" y2="306" stroke={p.csfFill} strokeWidth="3.4" />
          {/* Suprasellar / Pentagonal & Ambient Cisterns */}
          <path
            d="M 180 140 C 160 142, 146 156, 142 178 C 142 204, 158 224, 180 226 C 202 224, 218 204, 218 178 C 214 156, 200 142, 180 140 Z"
            fill={p.csfFill}
          />
          {/* Sylvian valley clefts separating orbitofrontal from temporal pole */}
          <path d="M 74 154 Q 108 158, 144 166" stroke={p.csfFill} strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M 286 154 Q 252 158, 216 166" stroke={p.csfFill} strokeWidth="4" fill="none" strokeLinecap="round" />
          {/* Upper midbrain / cerebral peduncles in central cistern */}
          <path
            d="M 180 166 C 170 156, 152 160, 152 176 C 154 190, 166 200, 180 198 C 194 200, 206 190, 208 176 C 208 160, 190 156, 180 166 Z"
            fill={p.deepNucleiFill}
            opacity="0.88"
          />
          {/* Bilateral Hippocampus & Parahippocampal Gyrus curving around ambient cistern */}
          <path
            d="M 142 178 C 128 184, 122 202, 128 220 C 136 228, 152 226, 158 214 C 150 202, 146 190, 142 178 Z"
            fill={p.deepNucleiFill}
            stroke={p.tractStroke}
            strokeWidth="1"
          />
          <path
            d="M 218 178 C 232 184, 238 202, 232 220 C 224 228, 208 226, 202 214 C 210 202, 214 190, 218 178 Z"
            fill={p.deepNucleiFill}
            stroke={p.tractStroke}
            strokeWidth="1"
          />
          {/* Temporal horns lateral to hippocampi */}
          <path d="M 122 186 Q 116 202, 122 216" stroke={p.csfFill} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M 238 186 Q 244 202, 238 216" stroke={p.csfFill} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {/* Circle of Willis ICA/PCA flow voids in suprasellar cistern */}
          <circle cx="164" cy="150" r="3" fill="#020617" />
          <circle cx="196" cy="150" r="3" fill="#020617" />
        </g>
      )}

      {/* 4. MIDBRAIN (-12 mm) — DETAILED BRAINSTEM ANATOMY */}
      {level === 'midbrain' && (
        <g>
          {/* Frontal / Inferior Temporal lobes */}
          <path
            d="M 176 66 C 118 70, 72 114, 70 174 C 70 206, 86 230, 114 236 L 136 190 L 176 144 Z"
            fill={p.parenchymaFill}
            opacity="0.88"
          />
          <path
            d="M 184 66 C 242 70, 288 114, 290 174 C 290 206, 274 230, 246 236 L 224 190 L 184 144 Z"
            fill={p.parenchymaFill}
            opacity="0.88"
          />
          {/* Upper Cerebellum & Vermis */}
          <path
            d="M 180 226 C 132 226, 94 246, 96 276 C 104 298, 144 306, 180 296 C 216 306, 256 298, 264 276 C 266 246, 228 226, 180 226 Z"
            fill={p.parenchymaFill}
          />
          <g stroke={p.csfFill} strokeWidth="1.4" fill="none" opacity="0.6">
            <path d="M 110 264 Q 144 256, 174 266" />
            <path d="M 108 282 Q 144 276, 174 284" />
            <path d="M 250 264 Q 216 256, 186 266" />
            <path d="M 252 282 Q 216 276, 186 284" />
          </g>
          {/* Interpeduncular + Ambient + Quadrigeminal Cisterns */}
          <ellipse cx="180" cy="182" rx="58" ry="48" fill={p.csfFill} />
          {/* Classic Midbrain Silhouette (Crus Cerebri + Tegmentum + Tectal Colliculi) */}
          <path
            d="M 180 156 C 166 138, 134 142, 132 164 C 132 182, 144 196, 158 206 C 162 218, 172 224, 180 220 C 188 224, 198 218, 202 206 C 216 196, 228 182, 228 164 C 226 142, 194 138, 180 156 Z"
            fill={p.deepNucleiFill}
            stroke={p.tractStroke}
            strokeWidth="1.2"
          />
          {/* Substantia Nigra dark crescents */}
          <path d="M 142 166 Q 158 174, 172 168" stroke={p.csfFill} strokeWidth="4.5" fill="none" strokeLinecap="round" opacity="0.72" />
          <path d="M 218 166 Q 202 174, 188 168" stroke={p.csfFill} strokeWidth="4.5" fill="none" strokeLinecap="round" opacity="0.72" />
          {/* Paired Red Nuclei (Nukleus Ruber) */}
          <circle cx="166" cy="184" r="7.5" fill={p.whiteMatterFill} stroke={p.csfFill} strokeWidth="1.2" opacity="0.85" />
          <circle cx="194" cy="184" r="7.5" fill={p.whiteMatterFill} stroke={p.csfFill} strokeWidth="1.2" opacity="0.85" />
          {/* Periaqueductal gray & Cerebral Aqueduct */}
          <circle cx="180" cy="202" r="6" fill={p.whiteMatterFill} opacity="0.75" />
          <circle cx="180" cy="202" r="2.6" fill={p.csfFill} />
          {/* Basilar Tip / PCA origin in interpeduncular cistern */}
          <circle cx="180" cy="146" r="3.4" fill="#020617" />
        </g>
      )}

      {/* 5. UPPER / MID PONS (-22 mm) — DETAILED BRAINSTEM ANATOMY */}
      {level === 'upper_pons' && (
        <g>
          {/* Temporal poles anterolaterally */}
          <path
            d="M 86 102 C 108 82, 144 86, 148 114 C 142 138, 114 154, 84 148 C 74 134, 76 114, 86 102 Z"
            fill={p.parenchymaFill}
            opacity="0.75"
          />
          <path
            d="M 274 102 C 252 82, 216 86, 212 114 C 218 138, 246 154, 276 148 C 286 134, 284 114, 274 102 Z"
            fill={p.parenchymaFill}
            opacity="0.75"
          />
          {/* Cerebellar Hemispheres & Superior Vermis */}
          <path
            d="M 180 218 C 128 218, 88 240, 90 276 C 98 302, 144 308, 180 296 C 216 308, 262 302, 270 276 C 272 240, 232 218, 180 218 Z"
            fill={p.parenchymaFill}
          />
          <g stroke={p.csfFill} strokeWidth="1.5" fill="none" opacity="0.62">
            <path d="M 104 256 Q 140 248, 168 258" />
            <path d="M 102 276 Q 140 270, 168 278" />
            <path d="M 256 256 Q 220 248, 192 258" />
            <path d="M 258 276 Q 220 270, 192 278" />
          </g>
          {/* Basis Pontis + Dorsal Tegmentum + Superior Cerebellar Peduncles */}
          <path
            d="M 134 134 C 158 118, 202 118, 226 134 C 242 150, 246 178, 236 204 L 214 226 L 194 212 C 188 202, 172 202, 166 212 L 146 226 L 124 204 C 114 178, 118 150, 134 134 Z"
            fill={p.deepNucleiFill}
            stroke={p.tractStroke}
            strokeWidth="1.3"
          />
          {/* Transverse pontocerebellar fibers & corticospinal fascicles in basis pontis */}
          <g stroke={p.tractStroke} strokeWidth="1.2" opacity="0.65">
            <path d="M 138 148 Q 180 142, 222 148" fill="none" />
            <path d="M 134 162 Q 180 156, 226 162" fill="none" />
            <path d="M 138 174 Q 180 170, 222 174" fill="none" />
          </g>
          {/* Corticospinal bundles */}
          <ellipse cx="160" cy="154" rx="10" ry="7" fill={p.whiteMatterFill} opacity="0.65" />
          <ellipse cx="200" cy="154" rx="10" ry="7" fill={p.whiteMatterFill} opacity="0.65" />
          {/* MLF & PPRF indicators anterior to 4th ventricle */}
          <circle cx="174" cy="196" r="3" fill={p.whiteMatterFill} opacity="0.85" />
          <circle cx="186" cy="196" r="3" fill={p.whiteMatterFill} opacity="0.85" />
          {/* 4th Ventricle */}
          <path d="M 164 214 Q 180 198, 196 214 Q 180 226, 164 214 Z" fill={p.csfFill} />
          {/* Basilar Artery in Prepontine Cistern */}
          <circle cx="180" cy="114" r="5" fill="#020617" stroke="#38bdf8" strokeWidth="0.8" />
        </g>
      )}

      {/* 6. LOWER (CAUDAL) PONS & CPA (-30 mm) — DETAILED BRAINSTEM ANATOMY */}
      {level === 'lower_pons' && (
        <g>
          {/* Petrous temporal ridge / Anterior posterior fossa boundary */}
          <path
            d="M 80 128 L 132 104 M 280 128 L 228 104"
            stroke={p.skullStroke}
            strokeWidth="2.5"
            opacity="0.35"
          />
          {/* Cerebellar Hemispheres */}
          <path
            d="M 180 220 C 126 220, 84 242, 88 278 C 98 304, 144 308, 180 296 C 216 308, 262 304, 272 278 C 276 242, 234 220, 180 220 Z"
            fill={p.parenchymaFill}
          />
          <g stroke={p.csfFill} strokeWidth="1.5" fill="none" opacity="0.65">
            <path d="M 102 256 Q 138 248, 168 258" />
            <path d="M 100 276 Q 138 270, 168 278" />
            <path d="M 258 256 Q 222 248, 192 258" />
            <path d="M 260 276 Q 222 270, 192 278" />
          </g>
          {/* Caudal Pons + Wide Middle Cerebellar Peduncles (Brachium Pontis) */}
          <path
            d="M 136 138 C 160 126, 200 126, 224 138 C 244 154, 266 184, 266 218 L 222 222 C 208 206, 196 198, 180 198 C 164 198, 152 206, 138 222 L 94 218 C 94 184, 116 154, 136 138 Z"
            fill={p.deepNucleiFill}
            stroke={p.tractStroke}
            strokeWidth="1.3"
          />
          {/* Midline raphe */}
          <line x1="180" y1="132" x2="180" y2="198" stroke={p.tractStroke} strokeWidth="1.1" strokeDasharray="2 2" />
          {/* 7th & 8th Cranial Nerve bundles entering Cerebellopontine Angle (CPA) */}
          <path d="M 122 162 L 94 148 M 120 168 L 92 156" stroke="#94a3b8" strokeWidth="1.6" opacity="0.7" />
          <path d="M 238 162 L 266 148 M 240 168 L 268 156" stroke="#94a3b8" strokeWidth="1.6" opacity="0.7" />
          {/* 4th Ventricle Diamond */}
          <path d="M 162 212 L 180 196 L 198 212 L 180 222 Z" fill={p.csfFill} />
          {/* Basilar Artery */}
          <circle cx="180" cy="122" r="4.8" fill="#020617" stroke="#38bdf8" strokeWidth="0.8" />
        </g>
      )}

      {/* 7. MEDULLA OBLONGATA / BULBUS (-42 mm) — DETAILED BRAINSTEM ANATOMY */}
      {level === 'medulla' && (
        <g>
          {/* Inferior Cerebellar Hemispheres & Cerebellar Tonsils */}
          <path
            d="M 180 222 C 128 220, 88 242, 92 276 C 102 300, 144 306, 180 296 C 216 306, 258 300, 268 276 C 272 242, 232 220, 180 222 Z"
            fill={p.parenchymaFill}
          />
          <g stroke={p.csfFill} strokeWidth="1.5" fill="none" opacity="0.65">
            <path d="M 106 258 Q 140 250, 168 260" />
            <path d="M 104 278 Q 140 272, 168 280" />
            <path d="M 254 258 Q 220 250, 192 260" />
            <path d="M 256 278 Q 220 272, 192 280" />
          </g>
          {/* Medulla Oblongata (Heart/Pear shaped with Anterior Pyramids + Bulging Inferior Olives + Restiform Bodies) */}
          <path
            d="M 180 144 C 170 138, 156 142, 156 154 C 142 158, 134 170, 138 184 C 140 198, 152 210, 168 214 L 180 212 L 192 214 C 208 210, 220 198, 222 184 C 226 170, 218 158, 204 154 C 204 142, 190 138, 180 144 Z"
            fill={p.deepNucleiFill}
            stroke={p.tractStroke}
            strokeWidth="1.4"
          />
          {/* Anterior Median Fissure & Midline Raphe */}
          <line x1="180" y1="142" x2="180" y2="212" stroke={p.csfFill} strokeWidth="1.6" opacity="0.7" />
          {/* Anterior Pyramids */}
          <ellipse cx="170" cy="154" rx="7" ry="6" fill={p.whiteMatterFill} opacity="0.72" />
          <ellipse cx="190" cy="154" rx="7" ry="6" fill={p.whiteMatterFill} opacity="0.72" />
          {/* Inferior Olivary Nuclei (crenated pouches) */}
          <ellipse cx="152" cy="168" rx="8" ry="6" transform="rotate(-20 152 168)" fill={p.whiteMatterFill} stroke={p.tractStroke} strokeWidth="1" opacity="0.82" />
          <ellipse cx="208" cy="168" rx="8" ry="6" transform="rotate(20 208 168)" fill={p.whiteMatterFill} stroke={p.tractStroke} strokeWidth="1" opacity="0.82" />
          {/* Bilateral Vertebral Arteries anterolateral to pyramids */}
          <circle cx="154" cy="134" r="4.2" fill="#020617" stroke="#38bdf8" strokeWidth="0.9" />
          <circle cx="206" cy="134" r="4.2" fill="#020617" stroke="#38bdf8" strokeWidth="0.9" />
        </g>
      )}

      {/* Clickable Infarct Territory Zones */}
      {levelZones.map((zone) => {
        const isActive = useExactZones
          ? selectedZoneIds!.has(zone.id)
          : activeTerritoryIds.has(zone.territoryId);
        const isSelected = useExactZones
          ? selectedZoneIds!.has(zone.id)
          : selectedTerritoryId === zone.territoryId;
        const isHovered = hoveredZoneId === zone.id;

        return (
          <g
            key={zone.id}
            onClick={() => onClickZone?.(zone)}
            onMouseEnter={() => onHoverZone?.(zone)}
            onMouseLeave={() => onHoverZone?.(null)}
            className={onClickZone ? 'cursor-pointer' : undefined}
          >
            {isActive ? (
              <path
                d={zone.path}
                fill={p.lesionFill}
                fillOpacity={p.lesionOpacity}
                stroke={isSelected || isHovered ? '#38bdf8' : p.lesionStroke}
                strokeWidth={isSelected || isHovered ? 2.4 : 1.4}
                filter={`url(#${filterId})`}
              />
            ) : (
              onClickZone &&
              showZonesOverlay && (
                <path
                  d={zone.path}
                  fill={isHovered ? '#38bdf8' : zone.side === 'Sağ' ? '#f59e0b' : '#38bdf8'}
                  fillOpacity={isHovered ? 0.34 : isSelected ? 0.24 : 0.08}
                  stroke={isHovered ? '#7dd3fc' : zone.side === 'Sağ' ? '#fbbf24' : '#38bdf8'}
                  strokeOpacity={isHovered ? 0.98 : isSelected ? 0.85 : 0.42}
                  strokeWidth={isHovered ? 2.2 : isSelected ? 1.8 : 1.1}
                  strokeDasharray={isHovered ? undefined : '3 2.5'}
                />
              )
            )}
          </g>
        );
      })}

      {/* Radiological orientation markers (A/P/R/L) */}
      {!thumbnail && (
        <>
          <g
            fill="#94a3b8"
            fontFamily="IBM Plex Mono, monospace"
            fontSize={compact ? '12' : '11'}
            fontWeight="600"
          >
            <text x="180" y="20" textAnchor="middle">A</text>
            <text x="180" y="349" textAnchor="middle">P</text>
            <text x="16" y="186" textAnchor="start">R</text>
            <text x="344" y="186" textAnchor="end">L</text>
          </g>

          <text
            x="14"
            y="24"
            fill="#e2e8f0"
            fontFamily="IBM Plex Mono, monospace"
            fontSize={compact ? '13' : '11'}
            fontWeight="600"
          >
            MR
          </text>
        </>
      )}
    </svg>
  );
};

export const NeuroimagingSliceViewer: React.FC<NeuroimagingSliceViewerProps> = ({
  occludedArteries,
  selectedArteryId,
  selectedRegionId = null,
  selectedZoneId = null,
  selectedZones = [],
  activeSyndromeId = null,
  highlightedRegionIds,
  focusedTerritoryId = null,
  cameraTargetPreset = null,
  compact = false,
  largeCompact = false,
  onSelectInfarctZone,
  onRemoveInfarctZone,
  onSelectTerritoryArtery,
  onSelectArtery,
  onSelectRegion,
  onSelectSyndrome,
  onClearOcclusion,
  onSimulateArteryOcclusion,
  onInspectFindingsInMap,
  onOpenFullImaging,
}) => {
  const [manualSliceLevel, setManualSliceLevel] = useState<AxialSliceLevelId | null>(
    compact || occludedArteries.size > 0 ? null : 'medulla',
  );
  const [hoveredZone, setHoveredZone] = useState<SliceLesionZone | null>(null);
  const [showZonesOverlay, setShowZonesOverlay] = useState<boolean>(true);
  const [zoneListExpanded, setZoneListExpanded] = useState<boolean>(false);
  const [enlargedModalOpen, setEnlargedModalOpen] = useState<boolean>(false);
  const sideScrollRef = useRef<HTMLDivElement | null>(null);
  const mainSliceRef = useRef<HTMLDivElement | null>(null);
  const asideRef = useRef<HTMLElement | null>(null);

  const selectedZoneIds = useMemo(
    () => new Set(selectedZones.map((z) => z.id)),
    [selectedZones],
  );
  const hasMultiSelection = selectedZones.length > 1;
  const hasOcclusion = occludedArteries.size > 0 || selectedZones.length > 0;

  useEffect(() => {
    if (!enlargedModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEnlargedModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enlargedModalOpen]);

  const { activeTerritories, primaryTerritoryId } = useMemo(() => {
    if (selectedZones.length > 0) {
      const territories = new Set<TerritoryId>(selectedZones.map((z) => z.territoryId));
      return {
        activeTerritories: territories,
        primaryTerritoryId: selectedZones[selectedZones.length - 1].territoryId,
      };
    }

    const cascade = computeOccludedCascade(occludedArteries);

    if (focusedTerritoryId && (occludedArteries.size > 0 || compact)) {
      return {
        activeTerritories: new Set<TerritoryId>([focusedTerritoryId]),
        primaryTerritoryId: focusedTerritoryId,
      };
    }

    if (cascade.affectedTerritories.size > 0) {
      const territories = new Set<TerritoryId>(cascade.affectedTerritories);
      return {
        activeTerritories: territories,
        primaryTerritoryId: Array.from(territories)[0],
      };
    }

    if (compact) {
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
          };
        }
      }

      if (selectedArteryId) {
        const art = ARTERIES.find((a) => a.id === selectedArteryId);
        if (art && art.territoryIds.length > 0) {
          return {
            activeTerritories: new Set<TerritoryId>([art.territoryIds[0]]),
            primaryTerritoryId: art.territoryIds[0],
          };
        }
      }
    }

    return {
      activeTerritories: new Set<TerritoryId>(),
      primaryTerritoryId: null,
    };
  }, [selectedZones, occludedArteries, highlightedRegionIds, selectedArteryId, focusedTerritoryId, compact]);

  const autoSliceLevel = useMemo(() => {
    if (selectedZones.length > 0) {
      return selectedZones[selectedZones.length - 1].sliceLevel;
    }
    if (selectedZoneId) {
      const exactZone = SLICE_LESION_ZONES.find((z) => z.id === selectedZoneId);
      if (exactZone) return exactZone.sliceLevel;
    }
    return getPreferredSliceLevel(
      primaryTerritoryId
        ? [primaryTerritoryId, ...Array.from(activeTerritories)]
        : Array.from(activeTerritories),
    );
  }, [selectedZones, selectedZoneId, primaryTerritoryId, activeTerritories]);

  useEffect(() => {
    if (compact && primaryTerritoryId) {
      setManualSliceLevel(null);
    }
  }, [compact, primaryTerritoryId]);

  const currentSliceLevel = manualSliceLevel ?? autoSliceLevel;
  const currentLevelIdx = AXIAL_SLICE_LEVELS.findIndex((l) => l.id === currentSliceLevel);
  const currentLevelObj = AXIAL_SLICE_LEVELS[currentLevelIdx] ?? AXIAL_SLICE_LEVELS[3];

  const zonesOnCurrentSlice = useMemo(
    () => SLICE_LESION_ZONES.filter((z) => z.sliceLevel === currentSliceLevel),
    [currentSliceLevel],
  );

  const primaryZone: SliceLesionZone | null = useMemo(() => {
    if (selectedZones.length > 0) {
      return selectedZones[selectedZones.length - 1];
    }
    if (selectedZoneId) {
      const exact = SLICE_LESION_ZONES.find((z) => z.id === selectedZoneId);
      if (exact) return exact;
    }
    if (!primaryTerritoryId) return null;
    return (
      SLICE_LESION_ZONES.find(
        (z) => z.territoryId === primaryTerritoryId && z.sliceLevel === currentSliceLevel,
      ) ??
      SLICE_LESION_ZONES.find((z) => z.territoryId === primaryTerritoryId) ??
      null
    );
  }, [selectedZones, selectedZoneId, primaryTerritoryId, currentSliceLevel]);

  const resolvedMulti = useMemo(
    () => resolveMultiZoneOcclusion(selectedZones),
    [selectedZones],
  );

  const suggestedSiblingZones = useMemo(
    () => getSuggestedSiblingZones(selectedZones),
    [selectedZones],
  );

  const primaryArtery = useMemo(() => {
    if (resolvedMulti) {
      return ARTERIES.find((a) => a.id === resolvedMulti.primaryArteryId) ?? null;
    }
    if (primaryZone) {
      return ARTERIES.find((a) => a.id === primaryZone.arteryId) ?? null;
    }
    if (hasOcclusion) {
      const targetId =
        selectedArteryId && occludedArteries.has(selectedArteryId)
          ? selectedArteryId
          : Array.from(occludedArteries)[0];
      return ARTERIES.find((a) => a.id === targetId) ?? null;
    }
    return null;
  }, [resolvedMulti, hasOcclusion, selectedArteryId, occludedArteries, primaryZone]);

  const culpritArtery = useMemo(() => {
    if (resolvedMulti) {
      return resolvedMulti.culpritArtery;
    }
    return getZoneCulpritArtery(
      primaryZone,
      primaryArtery?.name,
      primaryArtery ? `${primaryArtery.circulationLabel} · ${primaryArtery.latinName}` : '',
    );
  }, [resolvedMulti, primaryZone, primaryArtery]);

  const culpritArteryNamesMap = useMemo(() => {
    if (resolvedMulti) {
      return resolvedMulti.culpritArteryNames;
    }
    const map: Partial<Record<ArteryId, string>> = {};
    if (primaryArtery) {
      map[primaryArtery.id] = culpritArtery.name;
    }
    return map;
  }, [resolvedMulti, primaryArtery, culpritArtery]);

  const relatedSyndromes = useMemo(() => {
    if (!primaryArtery) return [];
    const list = VASCULAR_SYNDROMES.filter((s) => s.arteryId === primaryArtery.id);
    if (list.length > 0) return list;
    const primary = VASCULAR_SYNDROMES.find(
      (s) => s.id === (resolvedMulti?.syndromeId ?? primaryZone?.syndromeId ?? primaryArtery.syndromeId),
    );
    return primary ? [primary] : [];
  }, [primaryArtery, primaryZone, resolvedMulti]);

  const activeSyndrome = useMemo(() => {
    if (resolvedMulti?.isMainTrunkUpgrade) {
      const trunkMatch = VASCULAR_SYNDROMES.find((s) => s.id === resolvedMulti.syndromeId);
      if (trunkMatch) return trunkMatch;
    }
    if (activeSyndromeId) {
      const match = VASCULAR_SYNDROMES.find((s) => s.id === activeSyndromeId);
      if (match) return match;
    }
    if (primaryZone) {
      const zoneMatch = VASCULAR_SYNDROMES.find((s) => s.id === primaryZone.syndromeId);
      if (zoneMatch) return zoneMatch;
    }
    if (primaryArtery) {
      return VASCULAR_SYNDROMES.find((s) => s.id === primaryArtery.syndromeId) ?? null;
    }
    return null;
  }, [resolvedMulti, activeSyndromeId, primaryZone, primaryArtery]);

  const combinedSyndromes = useMemo(() => {
    if (selectedZones.length === 0) {
      return activeSyndrome ? [activeSyndrome] : [];
    }
    const seen = new Set<string>();
    const list = [];
    if (resolvedMulti?.isMainTrunkUpgrade) {
      const trunkSyn = VASCULAR_SYNDROMES.find((s) => s.id === resolvedMulti.syndromeId);
      if (trunkSyn) {
        seen.add(trunkSyn.id);
        list.push(trunkSyn);
      }
    }
    for (const z of selectedZones) {
      if (seen.has(z.syndromeId)) continue;
      const syn = VASCULAR_SYNDROMES.find((s) => s.id === z.syndromeId);
      if (syn) {
        seen.add(syn.id);
        list.push(syn);
      }
    }
    return list;
  }, [selectedZones, activeSyndrome, resolvedMulti]);

  const combinedFindingIds = useMemo(() => {
    const set = new Set<string>();
    for (const syn of combinedSyndromes) {
      for (const fid of syn.findingIds) set.add(fid);
    }
    return Array.from(set);
  }, [combinedSyndromes]);

  const { combinedAffectedRegionIds, affectedRegionSides } = useMemo(() => {
    const sides: Record<string, 'Sol' | 'Sağ' | 'Orta Hat'> = {};
    if (selectedZones.length > 0) {
      const ids: string[] = [];
      for (const z of selectedZones) {
        if (!ids.includes(z.regionId)) ids.push(z.regionId);
        sides[z.regionId] = z.side;
      }
      return { combinedAffectedRegionIds: ids, affectedRegionSides: sides };
    }
    const fallbackIds = primaryZone
      ? [primaryZone.regionId]
      : activeSyndrome
        ? activeSyndrome.regionIds
        : highlightedRegionIds;
    return { combinedAffectedRegionIds: fallbackIds, affectedRegionSides: sides };
  }, [selectedZones, primaryZone, activeSyndrome, highlightedRegionIds]);

  const handleZoneSelection = (zone: SliceLesionZone) => {
    setManualSliceLevel(zone.sliceLevel);
    if (onSelectInfarctZone) {
      onSelectInfarctZone(zone);
    } else {
      onSelectTerritoryArtery?.(zone.arteryId, zone.regionId);
    }
  };

  const handleSelectThumbnail = (lvl: AxialSliceLevel) => {
    const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 1024;
    if (isMobileViewport) {
      // Mobile: single tap selects the slice and immediately opens the interactive full MR view without scrolling away
      setManualSliceLevel(lvl.id);
      setEnlargedModalOpen(true);
      return;
    }
    if (currentSliceLevel === lvl.id) {
      setEnlargedModalOpen(true);
    } else {
      // Desktop: switch immediately without jumping/hiding the thumbnail strip
      setManualSliceLevel(lvl.id);
    }
  };

  const stepSlice = (dir: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(AXIAL_SLICE_LEVELS.length - 1, currentLevelIdx + dir));
    setManualSliceLevel(AXIAL_SLICE_LEVELS[nextIdx].id);
  };

  // =========================================================================
  // COMPACT MODE (Used inside side panel of 3D Damar Haritası & Nörolojik Harita)
  // =========================================================================
  if (compact) {
    return (
      <div className="rounded-lg bg-[#0a101b] border border-slate-800/90 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] text-cyan-400 font-medium">MR</p>
            <p className="text-xs font-semibold text-slate-100 truncate">
              {currentLevelObj.shortName}
            </p>
          </div>
          <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 font-mono text-[10px] font-semibold text-cyan-200 shrink-0">
            MR
          </span>
        </div>

        {largeCompact ? (
          <div className="space-y-3">
            <div className="w-full max-w-[248px] aspect-square mx-auto rounded-lg overflow-hidden border border-slate-700/80 shadow-lg">
              <SingleAxialSliceSVG
                level={currentSliceLevel}
                activeTerritoryIds={activeTerritories}
                selectedTerritoryId={primaryTerritoryId}
                selectedZoneIds={selectedZoneIds}
                showZonesOverlay={false}
                compact
                idSuffix="compact-lg"
              />
            </div>

            {primaryZone ? (
              <div className="space-y-1.5 text-xs bg-[#0d1524] border border-slate-800/90 rounded-md p-2.5">
                <p className="font-semibold text-slate-100 leading-snug">
                  {hasMultiSelection
                    ? `${selectedZones.length} İşaretli İnfarkt Alanı`
                    : primaryZone.label}
                </p>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {hasMultiSelection
                    ? selectedZones.map((z) => z.shortLabel).join(' · ')
                    : primaryZone.dwiSign}
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 leading-relaxed text-center">
                MR kesitinde bölge işaretlendiğinde difüzyon görüntüsü burada anlık olarak gösterilir.
              </p>
            )}

            {onOpenFullImaging && (
              <button
                type="button"
                onClick={onOpenFullImaging}
                className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-md bg-[#121c2e] hover:bg-[#192740] border border-slate-800 text-[11px] font-medium text-cyan-200 transition-colors cursor-pointer"
              >
                <span>MR Ekranını Aç</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-[120px_1fr] gap-3 items-center">
            <div className="w-[120px] h-[120px] rounded-md overflow-hidden border border-slate-800 shrink-0">
              <SingleAxialSliceSVG
                level={currentSliceLevel}
                activeTerritoryIds={activeTerritories}
                selectedTerritoryId={primaryTerritoryId}
                selectedZoneIds={selectedZoneIds}
                showZonesOverlay={false}
                compact
                idSuffix="compact-sm"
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
                  MR kesitinden infarkt seçildiğinde veya bulgu toplandığında ilgili kesit burada gösterilir.
                </p>
              )}

              {onOpenFullImaging && (
                <button
                  type="button"
                  onClick={onOpenFullImaging}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer pt-0.5"
                >
                  <span>MR Ekranını Aç</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // FULL OPENING LANDING PAGE: Two-Row MR Thumbnail Strip + Large Interactive MR + 3D & Clinic
  // =========================================================================
  const brainstemLevels = AXIAL_SLICE_LEVELS.filter((l) => l.group === 'brainstem');
  const supratentorialLevels = AXIAL_SLICE_LEVELS.filter((l) => l.group === 'supratentorial');

  const renderThumbnailRow = (title: string, levels: AxialSliceLevel[], rowAccent: string) => (
    <div className="space-y-1 sm:space-y-1.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className={`text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider ${rowAccent}`}>
          {title}
        </span>
        <span className="font-mono text-[9px] sm:text-[10px] text-slate-500">{levels.length} kesit</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1.5 sm:gap-2">
        {levels.map((lvl) => {
          const isActive = currentSliceLevel === lvl.id;
          const sliceSelectedCount =
            selectedZoneIds.size > 0
              ? SLICE_LESION_ZONES.filter(
                  (z) => z.sliceLevel === lvl.id && selectedZoneIds.has(z.id),
                ).length
              : 0;
          const hasLesionOnSlice =
            selectedZoneIds.size > 0
              ? sliceSelectedCount > 0
              : SLICE_LESION_ZONES.some(
                  (z) => z.sliceLevel === lvl.id && activeTerritories.has(z.territoryId),
                );
          return (
            <div
              key={lvl.id}
              className={`group relative rounded-lg border p-1 sm:p-1.5 transition-all flex flex-col items-center gap-1 sm:gap-1.5 ${
                isActive
                  ? 'bg-cyan-500/15 border-cyan-400/70 shadow-md shadow-cyan-950/40'
                  : hasLesionOnSlice
                    ? 'bg-rose-950/25 border-rose-500/50 hover:border-rose-400'
                    : 'bg-[#0f1624] border-slate-800/90 hover:border-slate-600'
              }`}
            >
              {sliceSelectedCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] px-1 rounded-full bg-rose-500 text-[9px] sm:text-[10px] font-mono font-bold text-white flex items-center justify-center shadow">
                  {sliceSelectedCount}
                </span>
              )}
              {/* Slice Level Title Above Preview */}
              <button
                type="button"
                onClick={() => handleSelectThumbnail(lvl)}
                className="w-full text-center cursor-pointer focus:outline-none"
              >
                <p
                  className={`text-[10px] sm:text-[11px] font-semibold leading-tight truncate ${
                    isActive ? 'text-cyan-100' : 'text-slate-200 group-hover:text-white'
                  }`}
                >
                  {lvl.shortName}
                </p>
              </button>

              {/* Clickable Miniature MR Preview Below Level Name */}
              <button
                type="button"
                onClick={() => handleSelectThumbnail(lvl)}
                title={`${lvl.shortName} kesitini aç`}
                className="relative w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-md overflow-hidden border border-slate-700/80 bg-[#04060a] cursor-pointer group-hover:border-cyan-400/70 transition-colors"
              >
                <SingleAxialSliceSVG
                  level={lvl.id}
                  activeTerritoryIds={activeTerritories}
                  selectedTerritoryId={primaryTerritoryId}
                  selectedZoneIds={selectedZoneIds}
                  showZonesOverlay={false}
                  compact
                  thumbnail
                  idSuffix={`thumb-${lvl.id}`}
                />
                <span className="absolute bottom-0.5 right-0.5 p-0.5 rounded bg-[#090e17]/80 text-cyan-300 opacity-85 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-2.5 h-2.5" />
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="h-full overflow-y-auto lg:overflow-hidden flex flex-col lg:flex-row bg-[#090e17] pb-20 lg:pb-0">
      {/* LEFT MAIN STAGE: Two-Row MR Thumbnail Strip + Large Interactive Diffusion MR Slice */}
      <div className="lg:flex-1 min-w-0 shrink-0 lg:shrink flex flex-col lg:overflow-hidden">
        {/* Compact Top Bar: MR Header + Stepper + Overlay/Label/Zoom Controls */}
        <div className="shrink-0 sticky top-0 z-20 lg:static px-3 sm:px-4 lg:px-5 py-1.5 sm:py-2 bg-[#0b101b] border-b border-slate-800/90 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="px-1.5 sm:px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-500/40 font-mono text-[10px] sm:text-[11px] font-bold text-cyan-200 shrink-0">
              MR
            </span>
            <span className="text-[11px] sm:text-sm font-semibold text-slate-100 truncate">
              {currentLevelObj.name}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <div className="flex items-center bg-[#121a2a] rounded-md border border-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => stepSlice(-1)}
                disabled={currentLevelIdx <= 0}
                title="Üst Kesite Çık"
                className="p-1 text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <span className="px-1 sm:px-1.5 font-mono text-[10px] text-slate-300">
                {currentLevelIdx + 1}/{AXIAL_SLICE_LEVELS.length}
              </span>
              <button
                type="button"
                onClick={() => stepSlice(1)}
                disabled={currentLevelIdx >= AXIAL_SLICE_LEVELS.length - 1}
                title="Alt Kesite İn"
                className="p-1 text-slate-300 hover:text-white disabled:opacity-35 cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowZonesOverlay((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md border text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                showZonesOverlay
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                  : 'bg-[#121a2a] border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">İnfarkt Alanları</span>
            </button>

            <button
              type="button"
              onClick={() => setEnlargedModalOpen(true)}
              title="MR Kesitini Tam Boyutta Büyüt"
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md border bg-[#121a2a] border-slate-700 text-cyan-200 hover:border-cyan-400/60 hover:bg-cyan-500/15 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Büyüt</span>
            </button>
          </div>
        </div>

        {/* Scrollable Left Body: 2 Dedicated Rows with Preview Thumbnails + Large Interactive MR */}
        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto px-2.5 sm:px-4 lg:px-6 py-2.5 sm:py-4">
          <div className="max-w-[940px] mx-auto space-y-2.5 sm:space-y-4">
            {/* TWO DEDICATED ROWS (Superior-to-Inferior): Kortikal / Derin (Row 1) + Beyin Sapı (Row 2) */}
            <div className="rounded-xl bg-[#0b101b] border border-slate-800/90 p-2.5 sm:p-3 space-y-2.5 sm:space-y-3">
              <p className="lg:hidden text-[11px] text-cyan-200/90 font-medium px-0.5">
                Açmak istediğiniz MR kesitine tek dokunun:
              </p>
              {renderThumbnailRow('Kortikal / Derin', supratentorialLevels, 'text-cyan-300')}
              <div className="border-t border-slate-800/80 pt-2.5 sm:pt-3">
                {renderThumbnailRow('Beyin Sapı', brainstemLevels, 'text-rose-300')}
              </div>
            </div>

            {/* Interactive Hover / Click Instruction Banner */}
            <div
              ref={mainSliceRef}
              className="rounded-lg bg-[#0d1524] border border-slate-800/90 px-2.5 sm:px-3.5 py-1.5 sm:py-2 flex items-center justify-between gap-2 text-[10px] sm:text-xs"
            >
              {hoveredZone ? (
                <>
                  <div className="min-w-0 truncate">
                    <span className="text-cyan-300 font-semibold">{hoveredZone.label}</span>
                    <span className="text-slate-400 ml-1.5 text-[10px] sm:text-[11px]">
                      — {getZoneCulpritArtery(hoveredZone).name}
                    </span>
                  </div>
                  <span className="font-mono text-[9px] sm:text-[10px] text-amber-300 shrink-0">
                    {hoveredZone.side}
                  </span>
                </>
              ) : (
                <p className="text-[10px] sm:text-[11px] text-slate-300 leading-snug">
                  <strong className="text-white">{currentLevelObj.shortName}</strong>:{' '}
                  <span className="text-slate-400">{currentLevelObj.anatomicalLandmark}</span>
                </p>
              )}
            </div>

            {/* Single Compact-Balanced Detailed Interactive MR Slice */}
            <div className="space-y-2 sm:space-y-2.5">
              <div className="relative max-w-[270px] sm:max-w-[360px] lg:max-w-[380px] xl:max-w-[410px] mx-auto aspect-square rounded-xl overflow-hidden border border-slate-700/80 shadow-2xl">
                <SingleAxialSliceSVG
                  level={currentSliceLevel}
                  activeTerritoryIds={activeTerritories}
                  selectedTerritoryId={primaryTerritoryId}
                  selectedZoneIds={selectedZoneIds}
                  hoveredZoneId={hoveredZone?.id ?? null}
                  showZonesOverlay={showZonesOverlay}
                  onHoverZone={setHoveredZone}
                  onClickZone={handleZoneSelection}
                  idSuffix="main-large"
                />
                <button
                  type="button"
                  onClick={() => setEnlargedModalOpen(true)}
                  title="Tam Boyutta Büyüt"
                  className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md bg-[#090e17]/85 hover:bg-cyan-500/25 border border-slate-700/90 text-[10px] font-medium text-cyan-200 transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>Büyüt</span>
                </button>
              </div>

              {/* Quick Clickable Chips for Current Slice Infarct Zones (Same-Artery Multi-select) */}
              <div className="max-w-[680px] mx-auto pt-0.5 sm:pt-1">
                <p className="text-[10px] sm:text-[11px] font-medium text-slate-400 mb-1.5 sm:mb-2 text-center leading-tight">
                  Kesit İnfarkt Alanları ({zonesOnCurrentSlice.length}) · Aynı ana arter dallarını birlikte seçebilirsiniz
                </p>
                <div className="flex flex-wrap items-center justify-center gap-1 sm:gap-1.5">
                  {zonesOnCurrentSlice.map((z) => {
                    const isActive =
                      selectedZoneIds.size > 0
                        ? selectedZoneIds.has(z.id)
                        : activeTerritories.has(z.territoryId);
                    const isSameTreeSibling =
                      !isActive &&
                      selectedZones.length > 0 &&
                      areZonesSameArterialTree(selectedZones, z);
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onMouseEnter={() => setHoveredZone(z)}
                        onMouseLeave={() => setHoveredZone(null)}
                        onClick={() => handleZoneSelection(z)}
                        className={`px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-md text-[11px] sm:text-xs font-medium transition-colors cursor-pointer border ${
                          isActive
                            ? 'bg-rose-500/25 border-rose-400/70 text-white'
                            : isSameTreeSibling
                              ? 'bg-blue-950/35 border-blue-400/45 text-blue-100 hover:border-blue-300'
                              : 'bg-[#0d131f] border-slate-800 text-slate-300 hover:border-cyan-500/50 hover:text-white'
                        }`}
                      >
                        {isSameTreeSibling ? `+ ${z.shortLabel}` : z.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL (Below MR on mobile, Side panel on desktop): 3D Occluded Artery + Full Clinical Picture */}
      <aside
        ref={asideRef}
        className="w-full lg:w-[540px] xl:w-[620px] 2xl:w-[680px] shrink-0 lg:h-full bg-[#0d131f] border-t lg:border-t-0 lg:border-l border-slate-800/90 flex flex-col lg:overflow-hidden"
      >
        <div className="px-3.5 sm:px-5 py-2.5 sm:py-3.5 border-b border-slate-800/90 shrink-0 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-xs sm:text-base font-semibold text-white truncate">
              {hasOcclusion ? '3D Tıkalı Damar ve Klinik Tablo' : '3D Damar ve Klinik Korelasyon'}
            </h2>
            <p className="text-[10px] sm:text-[11px] text-slate-400 truncate mt-0.5">
              {hasMultiSelection && resolvedMulti
                ? `${resolvedMulti.culpritArtery.name} · ${selectedZones.length} alan`
                : hasOcclusion && primaryArtery
                  ? culpritArtery.name
                  : 'Kesitten bir veya aynı arterin birden çok alanını seçin'}
            </p>
          </div>
          {hasOcclusion && onClearOcclusion && (
            <button
              type="button"
              onClick={onClearOcclusion}
              className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-[10px] sm:text-[11px] font-medium text-slate-200 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Temizle</span>
            </button>
          )}
        </div>

        <div ref={sideScrollRef} className="lg:flex-1 lg:overflow-y-auto px-3 sm:px-5 py-2.5 sm:py-4 space-y-2.5 sm:space-y-4">
          {hasOcclusion && primaryArtery ? (
            <>
              {/* 0. MARKED MR AREAS LIST & SAME-ARTERY QUICK ADD */}
              {selectedZones.length > 0 && (
                <section className="rounded-lg bg-[#101829] border border-slate-800/90 p-2.5 sm:p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] sm:text-[11px] font-semibold text-cyan-300">
                      İşaretlenen MR Alanları ({selectedZones.length})
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-slate-400">
                      Ana branş için aynı arterden ekleyin
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 sm:gap-1.5">
                    {selectedZones.map((z) => {
                      const lvl = AXIAL_SLICE_LEVELS.find((l) => l.id === z.sliceLevel);
                      const isViewingSlice = z.sliceLevel === currentSliceLevel;
                      return (
                        <div
                          key={z.id}
                          className={`inline-flex items-center gap-0.5 sm:gap-1 rounded-md border text-[10px] sm:text-[11px] transition-colors ${
                            isViewingSlice
                              ? 'bg-rose-500/20 border-rose-400/60 text-white'
                              : 'bg-[#0b101b] border-slate-700 text-slate-200'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setManualSliceLevel(z.sliceLevel)}
                            title={`${lvl?.shortName ?? ''} kesitine git`}
                            className="pl-1.5 sm:pl-2 pr-1 py-0.5 sm:py-1 text-left cursor-pointer hover:text-cyan-200"
                          >
                            <span className="font-medium">{z.shortLabel}</span>
                            {lvl && (
                              <span className="ml-1 text-[9px] sm:text-[10px] text-slate-400">
                                ({lvl.shortName})
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (onRemoveInfarctZone) {
                                onRemoveInfarctZone(z.id);
                              } else {
                                onSelectInfarctZone?.(z);
                              }
                            }}
                            aria-label={`${z.shortLabel} işaretini kaldır`}
                            className="pr-1.5 pl-0.5 py-0.5 sm:py-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {suggestedSiblingZones.length > 0 && (
                    <div className="pt-1.5 border-t border-slate-800/80 space-y-1">
                      <p className="text-[9px] sm:text-[10px] text-slate-400">
                        Aynı ana arterin diğer dallarını ekle (ör. kök tıkanıklığı):
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {suggestedSiblingZones.map((sib) => (
                          <button
                            key={sib.id}
                            type="button"
                            onClick={() => handleZoneSelection(sib)}
                            className="px-1.5 sm:px-2 py-0.5 rounded bg-blue-950/40 hover:bg-blue-900/50 border border-blue-500/35 text-[10px] font-medium text-blue-200 transition-colors cursor-pointer"
                          >
                            + {sib.shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* 1. LIVE EMBEDDED 3D VIEW OF THE OCCLUDED ARTERY / PROXIMAL MAIN TRUNK */}
              <section className="space-y-2">
                <div className="rounded-lg bg-blue-950/35 border border-blue-500/45 px-2.5 sm:px-3 py-2 sm:py-2.5 space-y-1">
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
                    {resolvedMulti?.isMainTrunkUpgrade ? (
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/20 border border-blue-400/40 font-mono text-[9px] font-semibold text-blue-200 shrink-0">
                        Proksimal Kök
                      </span>
                    ) : resolvedMulti?.isPerforatorOnly ? (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/40 font-mono text-[9px] font-semibold text-emerald-200 shrink-0">
                        Ana Gövde Açık
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                    {culpritArtery.name}
                  </p>
                  {culpritArtery.origin && (
                    <p className="text-[10px] sm:text-[11px] text-slate-300 leading-snug">
                      {culpritArtery.origin}
                    </p>
                  )}
                  {resolvedMulti?.trunkExplanation && (
                    <p className="text-[10px] text-blue-200/90 leading-snug pt-1 border-t border-blue-500/25">
                      {resolvedMulti.trunkExplanation}
                    </p>
                  )}
                </div>

                <div className="relative h-[205px] sm:h-[250px] lg:h-[290px] xl:h-[320px] w-full rounded-xl overflow-hidden border border-slate-700/80 shadow-lg bg-[#090e17]">
                  <CerebralViewport3D
                    mode="vascular"
                    compact
                    selectedArteryId={primaryArtery.id}
                    occludedArteries={occludedArteries}
                    selectedRegionId={selectedRegionId}
                    highlightedRegionIds={highlightedRegionIds}
                    highlightedArteryId={primaryArtery.id}
                    focusedTerritoryId={primaryTerritoryId}
                    focusedTerritoryIds={Array.from(activeTerritories)}
                    culpritArteryName={culpritArtery.name}
                    culpritArteryNames={culpritArteryNamesMap}
                    affectedRegionIds={combinedAffectedRegionIds}
                    affectedRegionSides={affectedRegionSides}
                    perforatorOnly={Boolean(resolvedMulti?.isPerforatorOnly)}
                    focalClotT={resolvedMulti?.focalClotT ?? null}
                    cameraTargetPreset={cameraTargetPreset}
                    onSelectArtery={(id) => onSelectArtery?.(id)}
                    onSelectRegion={(rid) => onSelectRegion?.(rid)}
                  />
                </div>

                {onSimulateArteryOcclusion && (
                  <button
                    type="button"
                    onClick={() =>
                      onSimulateArteryOcclusion(primaryArtery.id, activeSyndrome?.id)
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-md bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-[11px] sm:text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Tam Ekran 3D Damar Haritasında İncele</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </section>

              {/* 2. FULL CLINICAL SYNDROME & CARDINAL FINDINGS (SINGLE OR COMBINED MULTI-AREA) */}
              {hasMultiSelection && combinedSyndromes.length > 0 ? (
                <section className="rounded-lg bg-[#121a2c] border border-rose-500/35 p-2.5 sm:p-3.5 space-y-2.5 sm:space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-rose-300">
                      <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                      <span>Klinik Tablo ve Birleşik Bulgular</span>
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-mono text-cyan-300">
                      {combinedSyndromes.length} sendrom
                    </span>
                  </div>

                  <div className="space-y-2.5 sm:space-y-3">
                    {combinedSyndromes.map((syn, idx) => (
                      <div
                        key={syn.id}
                        className={idx > 0 ? 'pt-2.5 border-t border-slate-800/80 space-y-1' : 'space-y-1'}
                      >
                        <div>
                          <h3 className="text-xs font-bold text-white leading-snug">{syn.name}</h3>
                          {syn.eponym && (
                            <p className="text-[10px] text-slate-400">{syn.eponym}</p>
                          )}
                        </div>
                        <ul className="space-y-0.5 sm:space-y-1 text-[11px] sm:text-xs text-slate-200">
                          {syn.cardinalFindings.map((finding) => (
                            <li key={`${syn.id}-${finding}`} className="flex items-start gap-1.5 sm:gap-2">
                              <span className="text-rose-400 mt-0.5">•</span>
                              <span className="leading-snug sm:leading-relaxed">{finding}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="text-[10px] text-slate-400 leading-snug">
                          <strong className="text-slate-300 font-medium">Yapılar: </strong>
                          {syn.affectedStructures.join(' · ')}
                        </p>
                      </div>
                    ))}
                  </div>

                  {onInspectFindingsInMap && combinedFindingIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onInspectFindingsInMap(
                          combinedFindingIds,
                          combinedAffectedRegionIds[0] ?? null,
                        )
                      }
                      className="w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-md bg-[#18243a] hover:bg-[#1e2d48] border border-slate-700 text-[11px] sm:text-xs font-medium text-cyan-200 transition-colors cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Tüm Bulguları Klinik Bölümünde Göster</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </section>
              ) : (
                activeSyndrome && (
                  <section className="rounded-lg bg-[#121a2c] border border-rose-500/35 p-2.5 sm:p-3.5 space-y-2.5 sm:space-y-3">
                    <div className="space-y-0.5 sm:space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-medium text-rose-300">
                          <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                          <span>Klinik Tablo ve Bulgular</span>
                        </div>
                        {activeSyndrome.brainstemLevel && (
                          <span className="text-[9px] sm:text-[10px] font-mono text-cyan-300">
                            Beyin Sapı · {activeSyndrome.brainstemLevel}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-white leading-snug">
                        {activeSyndrome.name}
                      </h3>
                      {activeSyndrome.eponym && (
                        <p className="text-[10px] sm:text-[11px] text-slate-400">{activeSyndrome.eponym}</p>
                      )}
                    </div>

                    {relatedSyndromes.length > 1 && onSelectSyndrome && (
                      <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
                        <p className="text-[9px] sm:text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                          Sendrom Varyantları ({relatedSyndromes.length})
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
                                className={`px-2 py-0.5 sm:py-1 rounded text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer border ${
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

                    <div className="space-y-1">
                      <p className="text-[10px] sm:text-[11px] font-semibold text-slate-200">
                        Kardinal Klinik Bulgular
                      </p>
                      <ul className="space-y-1 text-[11px] sm:text-xs text-slate-200">
                        {activeSyndrome.cardinalFindings.map((finding) => (
                          <li key={finding} className="flex items-start gap-1.5 sm:gap-2">
                            <span className="text-rose-400 mt-0.5">•</span>
                            <span className="leading-snug sm:leading-relaxed">{finding}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-0.5 sm:space-y-1 pt-2 border-t border-slate-800/80">
                      <p className="text-[10px] sm:text-[11px] font-semibold text-slate-300">
                        Etkilenen Anatomik Yapılar
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-slate-400 leading-snug sm:leading-relaxed">
                        {activeSyndrome.affectedStructures.join(' · ')}
                      </p>
                    </div>

                    <p className="text-[10px] sm:text-[11px] text-slate-300 leading-snug sm:leading-relaxed pt-2 border-t border-slate-800/80">
                      <strong className="text-cyan-300 font-medium">Klinik İpucu: </strong>
                      {activeSyndrome.clinicalPearl}
                    </p>

                    {onInspectFindingsInMap && (
                      <button
                        type="button"
                        onClick={() =>
                          onInspectFindingsInMap(
                            activeSyndrome.findingIds,
                            activeSyndrome.regionIds[0] ?? null,
                          )
                        }
                        className="w-full inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-md bg-[#18243a] hover:bg-[#1e2d48] border border-slate-700 text-[11px] sm:text-xs font-medium text-cyan-200 transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Bulguları Klinik Bölümünde Göster</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </section>
                )
              )}

              {/* 3. DIFFUSION MR FINDING SUMMARY */}
              {hasMultiSelection ? (
                <section className="rounded-lg bg-[#0b101b] border border-slate-800/90 p-2.5 sm:p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-[11px] sm:text-xs font-semibold text-slate-100">
                      MR Difüzyon Bulguları ({selectedZones.length})
                    </h4>
                  </div>
                  <div className="space-y-2">
                    {selectedZones.map((z, idx) => {
                      const lvl = AXIAL_SLICE_LEVELS.find((l) => l.id === z.sliceLevel);
                      return (
                        <div
                          key={z.id}
                          className={idx > 0 ? 'pt-1.5 border-t border-slate-800/70 space-y-0.5' : 'space-y-0.5'}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[10px] sm:text-[11px] font-semibold text-slate-100">{z.label}</p>
                            {lvl && (
                              <span className="font-mono text-[9px] sm:text-[10px] text-cyan-300 shrink-0">
                                {lvl.shortName}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] sm:text-[11px] text-slate-300 leading-snug sm:leading-relaxed">{z.dwiSign}</p>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : (
                primaryZone && (
                  <section className="rounded-lg bg-[#0b101b] border border-slate-800/90 p-2.5 sm:p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-[11px] sm:text-xs font-semibold text-slate-100">MR Difüzyon Bulgusu</h4>
                      <span className="font-mono text-[9px] sm:text-[10px] text-cyan-300">
                        {currentLevelObj.shortName}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] text-slate-200 leading-snug sm:leading-relaxed">{primaryZone.dwiSign}</p>
                    <p className="text-[10px] sm:text-[11px] text-slate-400 leading-snug sm:leading-relaxed pt-1 border-t border-slate-800/70">
                      {primaryZone.timeWindowNote}
                    </p>
                  </section>
                )
              )}
            </>
          ) : (
            /* INITIAL STATE BEFORE CLICKING AN INFARCT ZONE ON THE MR SLICE (COMPACT ON MOBILE) */
            <section className="space-y-2.5 sm:space-y-3.5">
              <div className="rounded-lg bg-[#111a2c] border border-cyan-500/30 p-2.5 sm:p-4 space-y-1 sm:space-y-2">
                <div className="flex items-center gap-1.5 sm:gap-2 text-cyan-300 text-[11px] sm:text-xs font-semibold">
                  <Crosshair className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span>MR Kesitinde İnfarkt Alanlarına Tıklayın</span>
                </div>
                <p className="text-[10px] sm:text-xs text-slate-300 leading-snug sm:leading-relaxed">
                  Kesit seçip tek odak veya aynı ana arterin dallarını (ör. MCA kök) işaretleyin:
                </p>
                <ul className="space-y-0.5 sm:space-y-1 text-[10px] sm:text-xs text-slate-300">
                  <li className="flex items-start gap-1.5">
                    <span className="text-cyan-400">1.</span>
                    <span className="leading-snug">Seçilen odaklar MR&apos;da belirginleşir; ortak dallar ana köke (ör. MCA M1) bağlanır.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-cyan-400">2.</span>
                    <span className="leading-snug">Tıkalı arter adı 3D haritada mavi renkte gösterilir.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-cyan-400">3.</span>
                    <span className="leading-snug">İlgili vasküler sendrom ve klinik bulgular açılır.</span>
                  </li>
                </ul>
              </div>

              {/* Direct clickable list of infarct zones on the currently viewed slice */}
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex items-center justify-between text-[11px] sm:text-xs">
                  <h3 className="font-semibold text-slate-200">
                    {currentLevelObj.shortName} — Olası İnfarkt Alanları
                  </h3>
                  <span className="font-mono text-[9px] sm:text-[10px] text-slate-500">
                    {zonesOnCurrentSlice.length} odak
                  </span>
                </div>
                <div className="space-y-1 sm:space-y-1.5">
                  {zonesOnCurrentSlice.map((zone) => {
                    const art = ARTERIES.find((a) => a.id === zone.arteryId);
                    const zoneCulprit = getZoneCulpritArtery(zone, art?.name);
                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onMouseEnter={() => setHoveredZone(zone)}
                        onMouseLeave={() => setHoveredZone(null)}
                        onClick={() => handleZoneSelection(zone)}
                        className="w-full text-left px-2.5 sm:px-3 py-1.5 sm:py-2.5 rounded-lg border bg-[#0b101b] border-slate-800/90 hover:border-cyan-500/50 hover:bg-[#131e33] transition-colors cursor-pointer flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] sm:text-xs font-semibold text-slate-100 leading-snug">
                            {zone.label}
                          </p>
                          <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 truncate">
                            {zoneCulprit.name}
                          </p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* Collapsible All-Slices Quick Index at Bottom */}
          <section className="pt-3 border-t border-slate-800/90 space-y-2">
            <button
              type="button"
              onClick={() => setZoneListExpanded((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              <span>Tüm 10 Kesitteki İnfarkt Alanları ({SLICE_LESION_ZONES.length})</span>
              {zoneListExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {zoneListExpanded && (
              <div className="space-y-1.5">
                {SLICE_LESION_ZONES.map((zone) => {
                  const lvl = AXIAL_SLICE_LEVELS.find((l) => l.id === zone.sliceLevel);
                  const isSelected =
                    selectedZoneIds.size > 0
                      ? selectedZoneIds.has(zone.id)
                      : primaryZone?.id === zone.id;
                  const zoneCulprit = getZoneCulpritArtery(zone);
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleZoneSelection(zone)}
                      className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'bg-rose-500/15 border-rose-400/60'
                          : 'bg-[#0b101b] border-slate-800/80 hover:border-slate-700'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-100 truncate">{zone.label}</p>
                        <p className="text-[10px] text-slate-400 truncate">
                          {lvl?.shortName} · {zoneCulprit.name}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </aside>

      {/* ENLARGED INTERACTIVE MR LIGHTBOX MODAL */}
      {enlargedModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${currentLevelObj.name} Büyütülmüş MR`}
          onClick={() => setEnlargedModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#04070d]/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[700px] rounded-2xl bg-[#0d131f] border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
          >
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 font-mono text-[10px] font-bold text-cyan-200">
                    MR
                  </span>
                  <h3 className="text-sm font-semibold text-white truncate">
                    {currentLevelObj.name}
                  </h3>
                  {selectedZones.length > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-400/40 font-mono text-[10px] font-semibold text-rose-200 shrink-0">
                      {selectedZones.length} alan işaretli
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 truncate mt-0.5">
                  {hoveredZone
                    ? `${hoveredZone.label} — ${getZoneCulpritArtery(hoveredZone).name}`
                    : 'Birden fazla infarkt alanına tıklayarak ekleyip çıkarabilirsiniz'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnlargedModalOpen(false)}
                aria-label="Kapat"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 sm:p-4 flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-3 bg-[#060910]">
              <div className="w-full max-w-[min(56vh,540px)] aspect-square rounded-xl overflow-hidden border border-slate-700/80 shadow-2xl shrink-0">
                <SingleAxialSliceSVG
                  level={currentSliceLevel}
                  activeTerritoryIds={activeTerritories}
                  selectedTerritoryId={primaryTerritoryId}
                  selectedZoneIds={selectedZoneIds}
                  hoveredZoneId={hoveredZone?.id ?? null}
                  showZonesOverlay={showZonesOverlay}
                  onHoverZone={setHoveredZone}
                  onClickZone={handleZoneSelection}
                  idSuffix="modal-enlarged"
                />
              </div>

              {/* Quick clickable zone chips inside modal for crisp mobile/desktop precision */}
              <div className="w-full max-w-[580px] flex flex-wrap items-center justify-center gap-1.5">
                {zonesOnCurrentSlice.map((z) => {
                  const isActive =
                    selectedZoneIds.size > 0
                      ? selectedZoneIds.has(z.id)
                      : activeTerritories.has(z.territoryId);
                  return (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => handleZoneSelection(z)}
                      className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer border ${
                        isActive
                          ? 'bg-rose-500/25 border-rose-400/70 text-white'
                          : 'bg-[#0d131f] border-slate-800 text-slate-300 hover:border-cyan-500/50 hover:text-white'
                      }`}
                    >
                      {z.shortLabel}
                    </button>
                  );
                })}
              </div>

              {selectedZones.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setEnlargedModalOpen(false);
                    requestAnimationFrame(() => {
                      asideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    });
                  }}
                  className="w-full max-w-[360px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-xs font-semibold text-cyan-100 transition-colors cursor-pointer"
                >
                  <span>3D Damar ve Klinik Sonucu Gör ({selectedZones.length} alan)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
