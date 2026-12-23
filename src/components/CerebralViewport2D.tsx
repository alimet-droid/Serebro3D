import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import {
  ARTERIES,
  ArteryId,
  computeOccludedCascade,
} from '../data/neurovascularData';

export type Vascular2DView = 'lateral' | 'medial' | 'willis';

interface CerebralViewport2DProps {
  selectedArteryId: ArteryId | null;
  occludedArteries: Set<ArteryId>;
  onSelectArtery: (id: ArteryId) => void;
}

interface Pt {
  x: number;
  y: number;
}

interface Artery2DSegment {
  id: ArteryId;
  label: string;
  labelPos: Pt;
  points: Pt[];
  clotT: number;
  width: number;
  territoryArea?: {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    rotate?: number;
  };
}

function samplePolyline(pts: Pt[], t: number): Pt {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1) return pts[0];
  const clamped = Math.max(0, Math.min(0.9999, t));
  const scaled = clamped * (pts.length - 1);
  const idx = Math.min(pts.length - 2, Math.floor(scaled));
  const local = scaled - idx;
  const a = pts[idx];
  const b = pts[idx + 1];
  return {
    x: a.x + (b.x - a.x) * local,
    y: a.y + (b.y - a.y) * local,
  };
}

function toSmoothSvgPath(pts: Pt[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q ${pts[i].x} ${pts[i].y}, ${mx} ${my}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

const LATERAL_ARTERIES: Artery2DSegment[] = [
  {
    id: 'ica_l',
    label: 'Sol İKA',
    labelPos: { x: 248, y: 392 },
    points: [
      { x: 274, y: 432 },
      { x: 272, y: 372 },
      { x: 266, y: 320 },
      { x: 282, y: 286 },
    ],
    clotT: 0.55,
    width: 6.5,
    territoryArea: { cx: 318, cy: 205, rx: 148, ry: 108, rotate: -8 },
  },
  {
    id: 'mca_m1_l',
    label: 'MCA M1',
    labelPos: { x: 266, y: 266 },
    points: [
      { x: 282, y: 286 },
      { x: 300, y: 268 },
      { x: 322, y: 254 },
    ],
    clotT: 0.52,
    width: 6,
    territoryArea: { cx: 342, cy: 215, rx: 126, ry: 90, rotate: -10 },
  },
  {
    id: 'lsa_l',
    label: 'Lentikülostriat',
    labelPos: { x: 340, y: 238 },
    points: [
      { x: 302, y: 268 },
      { x: 310, y: 238 },
      { x: 316, y: 206 },
    ],
    clotT: 0.55,
    width: 3.4,
    territoryArea: { cx: 314, cy: 216, rx: 28, ry: 22 },
  },
  {
    id: 'mca_sup_l',
    label: 'MCA Süperior',
    labelPos: { x: 242, y: 152 },
    points: [
      { x: 322, y: 254 },
      { x: 288, y: 220 },
      { x: 262, y: 178 },
      { x: 296, y: 128 },
      { x: 348, y: 108 },
    ],
    clotT: 0.45,
    width: 4.8,
    territoryArea: { cx: 284, cy: 170, rx: 78, ry: 58, rotate: -18 },
  },
  {
    id: 'mca_inf_l',
    label: 'MCA İnferior',
    labelPos: { x: 432, y: 264 },
    points: [
      { x: 322, y: 254 },
      { x: 368, y: 250 },
      { x: 420, y: 232 },
      { x: 468, y: 196 },
    ],
    clotT: 0.48,
    width: 4.8,
    territoryArea: { cx: 416, cy: 234, rx: 72, ry: 48, rotate: -16 },
  },
  {
    id: 'aca_l',
    label: 'Sol ACA',
    labelPos: { x: 186, y: 118 },
    points: [
      { x: 282, y: 286 },
      { x: 226, y: 242 },
      { x: 176, y: 176 },
      { x: 224, y: 102 },
      { x: 322, y: 84 },
    ],
    clotT: 0.48,
    width: 4.2,
    territoryArea: { cx: 240, cy: 116, rx: 76, ry: 34, rotate: -16 },
  },
  {
    id: 'pca_l',
    label: 'Sol PCA',
    labelPos: { x: 504, y: 292 },
    points: [
      { x: 336, y: 314 },
      { x: 404, y: 296 },
      { x: 472, y: 274 },
      { x: 522, y: 240 },
    ],
    clotT: 0.5,
    width: 4.4,
    territoryArea: { cx: 488, cy: 258, rx: 56, ry: 44, rotate: -12 },
  },
];

const MEDIAL_ARTERIES: Artery2DSegment[] = [
  {
    id: 'ica_l',
    label: 'Sol İKA',
    labelPos: { x: 242, y: 378 },
    points: [
      { x: 274, y: 424 },
      { x: 272, y: 362 },
      { x: 278, y: 306 },
    ],
    clotT: 0.55,
    width: 6,
  },
  {
    id: 'aca_l',
    label: 'Sol ACA (Perikallozal)',
    labelPos: { x: 258, y: 112 },
    points: [
      { x: 278, y: 306 },
      { x: 214, y: 266 },
      { x: 188, y: 196 },
      { x: 250, y: 146 },
      { x: 344, y: 132 },
      { x: 422, y: 158 },
    ],
    clotT: 0.48,
    width: 5.5,
    territoryArea: { cx: 288, cy: 148, rx: 118, ry: 54, rotate: -8 },
  },
  {
    id: 'lsa_l',
    label: 'Lentikülostriat (İnternal Kapsül)',
    labelPos: { x: 292, y: 244 },
    points: [
      { x: 278, y: 306 },
      { x: 294, y: 272 },
      { x: 306, y: 238 },
    ],
    clotT: 0.55,
    width: 3.6,
    territoryArea: { cx: 302, cy: 252, rx: 30, ry: 22 },
  },
  {
    id: 'basilar',
    label: 'Baziler Arter',
    labelPos: { x: 286, y: 392 },
    points: [
      { x: 334, y: 428 },
      { x: 336, y: 370 },
      { x: 340, y: 314 },
    ],
    clotT: 0.52,
    width: 5.5,
    territoryArea: { cx: 356, cy: 368, rx: 30, ry: 38 },
  },
  {
    id: 'pca_l',
    label: 'Sol PCA (Kalkarin)',
    labelPos: { x: 472, y: 296 },
    points: [
      { x: 340, y: 314 },
      { x: 400, y: 292 },
      { x: 468, y: 272 },
      { x: 526, y: 246 },
    ],
    clotT: 0.5,
    width: 5.2,
    territoryArea: { cx: 472, cy: 266, rx: 68, ry: 48, rotate: -14 },
  },
];

const WILLIS_ARTERIES: Artery2DSegment[] = [
  // Anterior Circulation (Top half of Circle of Willis; viewer Right = Patient Left)
  {
    id: 'aca_r',
    label: 'Sağ ACA',
    labelPos: { x: 244, y: 74 },
    points: [
      { x: 268, y: 174 },
      { x: 290, y: 128 },
      { x: 296, y: 66 },
    ],
    clotT: 0.55,
    width: 4.2,
  },
  {
    id: 'aca_l',
    label: 'Sol ACA',
    labelPos: { x: 396, y: 74 },
    points: [
      { x: 372, y: 174 },
      { x: 350, y: 128 },
      { x: 344, y: 66 },
    ],
    clotT: 0.55,
    width: 4.6,
    territoryArea: { cx: 364, cy: 84, rx: 38, ry: 28 },
  },
  {
    id: 'acom',
    label: 'ACom',
    labelPos: { x: 320, y: 112 },
    points: [
      { x: 290, y: 128 },
      { x: 320, y: 126 },
      { x: 350, y: 128 },
    ],
    clotT: 0.5,
    width: 3.4,
  },
  {
    id: 'ica_r',
    label: 'Sağ İKA',
    labelPos: { x: 230, y: 196 },
    points: [
      { x: 256, y: 204 },
      { x: 268, y: 174 },
    ],
    clotT: 0.5,
    width: 6.2,
  },
  {
    id: 'ica_l',
    label: 'Sol İKA',
    labelPos: { x: 412, y: 196 },
    points: [
      { x: 384, y: 204 },
      { x: 372, y: 174 },
    ],
    clotT: 0.5,
    width: 6.2,
  },
  {
    id: 'mca_m1_r',
    label: 'Sağ MCA',
    labelPos: { x: 142, y: 152 },
    points: [
      { x: 268, y: 174 },
      { x: 204, y: 170 },
      { x: 136, y: 178 },
      { x: 96, y: 196 },
    ],
    clotT: 0.48,
    width: 5.4,
    territoryArea: { cx: 146, cy: 190, rx: 58, ry: 44 },
  },
  {
    id: 'mca_m1_l',
    label: 'Sol MCA',
    labelPos: { x: 496, y: 152 },
    points: [
      { x: 372, y: 174 },
      { x: 436, y: 170 },
      { x: 504, y: 178 },
      { x: 544, y: 196 },
    ],
    clotT: 0.48,
    width: 5.4,
    territoryArea: { cx: 494, cy: 190, rx: 58, ry: 44 },
  },
  {
    id: 'pcom_r',
    label: 'Sağ PCom',
    labelPos: { x: 254, y: 234 },
    points: [
      { x: 268, y: 174 },
      { x: 280, y: 214 },
      { x: 294, y: 248 },
    ],
    clotT: 0.5,
    width: 3,
  },
  {
    id: 'pcom_l',
    label: 'Sol PCom',
    labelPos: { x: 386, y: 234 },
    points: [
      { x: 372, y: 174 },
      { x: 360, y: 214 },
      { x: 346, y: 248 },
    ],
    clotT: 0.5,
    width: 3,
  },
  // Posterior Circulation (Vertebrobasilar)
  {
    id: 'va_r',
    label: 'Sağ Vertebral',
    labelPos: { x: 236, y: 438 },
    points: [
      { x: 264, y: 454 },
      { x: 288, y: 416 },
      { x: 320, y: 386 },
    ],
    clotT: 0.5,
    width: 4.8,
  },
  {
    id: 'va_l',
    label: 'Sol Vertebral',
    labelPos: { x: 404, y: 438 },
    points: [
      { x: 376, y: 454 },
      { x: 352, y: 416 },
      { x: 320, y: 386 },
    ],
    clotT: 0.5,
    width: 4.8,
  },
  {
    id: 'basilar',
    label: 'Baziler Arter',
    labelPos: { x: 256, y: 322 },
    points: [
      { x: 320, y: 386 },
      { x: 320, y: 324 },
      { x: 320, y: 256 },
    ],
    clotT: 0.5,
    width: 6.4,
    territoryArea: { cx: 320, cy: 322, rx: 40, ry: 48 },
  },
  {
    id: 'pica_l',
    label: 'Sol PICA',
    labelPos: { x: 446, y: 414 },
    points: [
      { x: 354, y: 418 },
      { x: 404, y: 410 },
      { x: 456, y: 392 },
    ],
    clotT: 0.5,
    width: 4,
    territoryArea: { cx: 418, cy: 402, rx: 46, ry: 30 },
  },
  {
    id: 'aica_l',
    label: 'Sol AICA',
    labelPos: { x: 448, y: 354 },
    points: [
      { x: 320, y: 356 },
      { x: 376, y: 354 },
      { x: 436, y: 344 },
    ],
    clotT: 0.5,
    width: 3.8,
    territoryArea: { cx: 392, cy: 350, rx: 38, ry: 24 },
  },
  {
    id: 'sca_l',
    label: 'Sol SCA',
    labelPos: { x: 454, y: 298 },
    points: [
      { x: 320, y: 278 },
      { x: 382, y: 282 },
      { x: 446, y: 298 },
    ],
    clotT: 0.5,
    width: 4,
    territoryArea: { cx: 418, cy: 294, rx: 46, ry: 28 },
  },
  {
    id: 'pca_r',
    label: 'Sağ PCA',
    labelPos: { x: 184, y: 258 },
    points: [
      { x: 320, y: 256 },
      { x: 268, y: 250 },
      { x: 204, y: 264 },
    ],
    clotT: 0.5,
    width: 4.4,
  },
  {
    id: 'pca_l',
    label: 'Sol PCA',
    labelPos: { x: 462, y: 252 },
    points: [
      { x: 320, y: 256 },
      { x: 372, y: 250 },
      { x: 446, y: 262 },
    ],
    clotT: 0.5,
    width: 4.8,
    territoryArea: { cx: 440, cy: 256, rx: 48, ry: 30 },
  },
];

function preferredViewForArtery(id: ArteryId | null): Vascular2DView {
  if (!id) return 'lateral';
  if (
    id === 'basilar' ||
    id === 'pica_l' ||
    id === 'aica_l' ||
    id === 'sca_l' ||
    id === 'va_l' ||
    id === 'va_r' ||
    id === 'acom' ||
    id === 'pcom_l' ||
    id === 'pcom_r' ||
    id === 'mca_m1_r' ||
    id === 'ica_r' ||
    id === 'aca_r' ||
    id === 'pca_r'
  ) {
    return 'willis';
  }
  if (id === 'aca_l' || id === 'pca_l') return 'medial';
  return 'lateral';
}

export const CerebralViewport2D: React.FC<CerebralViewport2DProps> = ({
  selectedArteryId,
  occludedArteries,
  onSelectArtery,
}) => {
  const [view, setView] = useState<Vascular2DView>('lateral');
  const [flowPlaying, setFlowPlaying] = useState<boolean>(true);
  const [phase, setPhase] = useState<number>(0);

  // Auto-snap to the clearest 2D anatomical projection for the selected artery
  useEffect(() => {
    if (!selectedArteryId) return;
    const currentList =
      view === 'lateral'
        ? LATERAL_ARTERIES
        : view === 'medial'
          ? MEDIAL_ARTERIES
          : WILLIS_ARTERIES;
    const visibleHere = currentList.some((a) => a.id === selectedArteryId);
    if (!visibleHere) {
      setView(preferredViewForArtery(selectedArteryId));
    }
  }, [selectedArteryId, view]);

  // Smooth 60fps SVG blood-flow pulse animation
  useEffect(() => {
    if (!flowPlaying) return;
    let rafId = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhase((p) => (p + dt * 0.42) % 1);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [flowPlaying]);

  const cascade = useMemo(() => computeOccludedCascade(occludedArteries), [occludedArteries]);
  const flowPercent = Math.round(
    (cascade.totalCurrentFlow / cascade.totalNormalFlow) * 100,
  );

  const segments = useMemo(() => {
    if (view === 'lateral') return LATERAL_ARTERIES;
    if (view === 'medial') return MEDIAL_ARTERIES;
    return WILLIS_ARTERIES;
  }, [view]);

  const arteryFlowMap = useMemo(() => {
    const map = new Map<ArteryId, number>();
    ARTERIES.forEach((a) => map.set(a.id, a.normalFlowMlMin));
    return map;
  }, []);

  const hasOcclusion = occludedArteries.size > 0;

  return (
    <div className="w-full h-full flex flex-col bg-[#090e17] overflow-hidden select-none">
      {/* Clean Top View Switcher & Flow Readout */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0b101b] border-b border-slate-800/90">
        <div className="flex items-center gap-1 p-1 bg-[#121a2a] rounded-lg border border-slate-800">
          {(
            [
              { id: 'lateral', label: 'Yan (Lateral)' },
              { id: 'medial', label: 'Medial' },
              { id: 'willis', label: 'Willis & Arka Dolaşım' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setView(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                view === tab.id
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 hidden sm:inline">Perfüzyon:</span>
            <span className="font-mono tabular-nums font-semibold text-slate-100">
              {cascade.totalCurrentFlow} mL/dk
            </span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                flowPercent < 80 ? 'text-rose-400' : 'text-cyan-400'
              }`}
            >
              (%{flowPercent})
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlowPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#131b2c] border border-slate-800 text-xs font-medium text-slate-200 hover:border-slate-700 transition-colors cursor-pointer"
          >
            {flowPlaying ? <Pause className="w-3.5 h-3.5 text-cyan-300" /> : <Play className="w-3.5 h-3.5 text-cyan-300" />}
            <span>{flowPlaying ? 'Akış' : 'Durdu'}</span>
          </button>
        </div>
      </div>

      {/* Main Crisp 2D Cerebral Angiogram Canvas */}
      <div className="flex-1 min-h-0 flex items-center justify-center p-3 sm:p-5 overflow-hidden">
        <div className="w-full h-full max-w-[740px] max-h-[560px] flex items-center justify-center">
          <svg
            viewBox="0 0 640 480"
            className="w-full h-full rounded-2xl border border-slate-800/90 bg-[#0b1220] shadow-2xl"
            role="img"
            aria-label="2D Serebral Arterler ve Kan Akışı Diyagramı"
          >
            <defs>
              <filter id="artery-glow-2d" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="ischemia-blur-2d" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="12" />
              </filter>
            </defs>

            {/* Subtle Clinical Grid */}
            <g stroke="#142033" strokeWidth="1">
              {[80, 160, 240, 320, 400, 480, 560].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="480" />
              ))}
              {[80, 160, 240, 320, 400].map((y) => (
                <line key={y} x1="0" y1={y} x2="640" y2={y} />
              ))}
            </g>

            {/* Anatomical 2D Brain Silhouette per View */}
            {view === 'lateral' && (
              <g>
                {/* Cerebral Hemisphere Lateral Contour */}
                <path
                  d="M 118 266 C 106 146, 198 62, 336 66 C 468 70, 558 148, 548 250 C 540 318, 464 346, 396 330 C 336 338, 224 338, 166 308 C 134 294, 122 284, 118 266 Z"
                  fill="#131f33"
                  stroke="#334155"
                  strokeWidth="2.5"
                />
                {/* Sylvian Fissure & Central Sulcus */}
                <path
                  d="M 226 278 Q 312 252, 412 224"
                  stroke="#27364f"
                  strokeWidth="3.5"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M 334 72 Q 314 150, 294 234"
                  stroke="#27364f"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  fill="none"
                />
                {/* Cerebellum & Brainstem */}
                <ellipse
                  cx="438"
                  cy="366"
                  rx="76"
                  ry="46"
                  fill="#101a2c"
                  stroke="#334155"
                  strokeWidth="2.2"
                />
                <path
                  d="M 314 316 L 368 318 L 362 438 L 320 438 Z"
                  fill="#111d30"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <text x="20" y="28" fill="#64748b" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  ANTERİOR (ÖN)
                </text>
                <text x="620" y="28" textAnchor="end" fill="#64748b" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  POSTERİOR (ARKA)
                </text>
              </g>
            )}

            {view === 'medial' && (
              <g>
                {/* Medial Hemisphere */}
                <path
                  d="M 114 268 C 118 134, 214 66, 344 70 C 476 74, 558 156, 542 276 C 526 336, 444 334, 376 306 C 304 314, 198 320, 146 298 C 122 288, 114 280, 114 268 Z"
                  fill="#131f33"
                  stroke="#334155"
                  strokeWidth="2.5"
                />
                {/* Corpus Callosum Arch */}
                <path
                  d="M 218 242 C 244 176, 366 172, 418 242 C 362 218, 266 218, 218 242 Z"
                  fill="#1e2d47"
                  stroke="#475569"
                  strokeWidth="2"
                />
                {/* Calcarine Sulcus */}
                <path
                  d="M 418 272 L 534 252"
                  stroke="#334155"
                  strokeWidth="2.5"
                  strokeDasharray="5 5"
                />
                {/* Brainstem & Cerebellum */}
                <path
                  d="M 322 288 L 372 292 L 364 434 L 324 434 Z"
                  fill="#111d30"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <ellipse
                  cx="434"
                  cy="366"
                  rx="68"
                  ry="44"
                  fill="#101a2c"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <text x="20" y="28" fill="#64748b" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  MEDİAL YÜZEY (ÖN)
                </text>
                <text x="620" y="28" textAnchor="end" fill="#64748b" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  OKSİPİTAL (ARKA)
                </text>
              </g>
            )}

            {view === 'willis' && (
              <g>
                {/* Ventral Brain Base Silhouette */}
                <ellipse
                  cx="320"
                  cy="226"
                  rx="246"
                  ry="198"
                  fill="#111c2f"
                  stroke="#283750"
                  strokeWidth="2"
                />
                {/* Midbrain, Pons, Medulla & Cerebellum Base */}
                <ellipse cx="320" cy="356" rx="156" ry="74" fill="#0f1829" stroke="#283750" strokeWidth="1.8" />
                <rect
                  x="278"
                  y="246"
                  width="84"
                  height="136"
                  rx="36"
                  fill="#18253d"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <text x="20" y="28" fill="#64748b" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  SAĞ HEMİSFER (R)
                </text>
                <text x="620" y="28" textAnchor="end" fill="#64748b" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  SOL HEMİSFER (L)
                </text>
                <text x="320" y="28" textAnchor="middle" fill="#64748b" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                  WİLLİS POLİGONU & VERTEBROBAZİLER
                </text>
              </g>
            )}

            {/* 1. Affected Ischemic Brain Territory Highlights (Soft Red/Orange) */}
            {segments.map((seg) => {
              const isDirect = cascade.directOccluded.has(seg.id);
              const isDownstream = cascade.downstreamAffected.has(seg.id);
              if ((!isDirect && !isDownstream) || !seg.territoryArea) return null;
              const t = seg.territoryArea;
              return (
                <g key={`area-${seg.id}`}>
                  <ellipse
                    cx={t.cx}
                    cy={t.cy}
                    rx={t.rx}
                    ry={t.ry}
                    transform={t.rotate ? `rotate(${t.rotate} ${t.cx} ${t.cy})` : undefined}
                    fill="#ef4444"
                    fillOpacity="0.28"
                    filter="url(#ischemia-blur-2d)"
                  />
                  <ellipse
                    cx={t.cx}
                    cy={t.cy}
                    rx={t.rx * 0.88}
                    ry={t.ry * 0.88}
                    transform={t.rotate ? `rotate(${t.rotate} ${t.cx} ${t.cy})` : undefined}
                    fill="none"
                    stroke="#f87171"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    strokeOpacity="0.75"
                  />
                </g>
              );
            })}

            {/* 2. Interactive 2D Cerebral Arteries */}
            {segments.map((seg) => {
              const d = toSmoothSvgPath(seg.points);
              const isDirect = cascade.directOccluded.has(seg.id);
              const isDownstream = cascade.downstreamAffected.has(seg.id);
              const isSelected = selectedArteryId === seg.id;

              const strokeColor = isDirect
                ? '#f97316'
                : isDownstream
                  ? '#6b4c7a'
                  : isSelected
                    ? '#38bdf8'
                    : '#e11d48';

              const strokeOpacity =
                isDirect || isSelected ? 1 : isDownstream ? 0.65 : hasOcclusion ? 0.52 : 0.92;

              const flowMl = arteryFlowMap.get(seg.id) ?? 80;
              const speedMul = 0.8 + Math.min(0.9, flowMl / 220);
              const pulseCount = seg.points.length >= 4 ? 5 : 3;
              const clotPt = samplePolyline(seg.points, seg.clotT);

              return (
                <g
                  key={seg.id}
                  onClick={() => onSelectArtery(seg.id)}
                  className="cursor-pointer group"
                >
                  {/* Wide Invisible Hit Target for Easy Touch Selection */}
                  <path d={d} fill="none" stroke="transparent" strokeWidth="24" strokeLinecap="round" />

                  {/* Vessel Outer Glow when Selected or Occluded */}
                  {(isSelected || isDirect) && (
                    <path
                      d={d}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth={seg.width + 6}
                      strokeOpacity="0.32"
                      strokeLinecap="round"
                      filter="url(#artery-glow-2d)"
                    />
                  )}

                  {/* Main Arterial Trunk */}
                  <path
                    d={d}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isSelected || isDirect ? seg.width + 1.5 : seg.width}
                    strokeOpacity={strokeOpacity}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Animated Blood Flow Pulses */}
                  {!isDownstream &&
                    Array.from({ length: pulseCount }).map((_, idx) => {
                      const rawT = (idx / pulseCount + phase * speedMul) % 1;
                      if (isDirect && rawT >= seg.clotT - 0.04) return null;
                      const pt = samplePolyline(seg.points, rawT);
                      return (
                        <circle
                          key={idx}
                          cx={pt.x}
                          cy={pt.y}
                          r={isSelected ? 4.2 : 3.2}
                          fill={isSelected ? '#e0f2fe' : '#fecdd3'}
                          fillOpacity="0.95"
                        />
                      );
                    })}

                  {/* Glowing Thrombus Clot Marker when Directly Occluded */}
                  {isDirect && (
                    <g>
                      <circle
                        cx={clotPt.x}
                        cy={clotPt.y}
                        r="12"
                        fill="#f59e0b"
                        fillOpacity="0.28"
                      />
                      <circle
                        cx={clotPt.x}
                        cy={clotPt.y}
                        r="6.5"
                        fill="#fbbf24"
                        stroke="#dc2626"
                        strokeWidth="2.2"
                      />
                    </g>
                  )}

                  {/* Crisp Vessel Label */}
                  <text
                    x={seg.labelPos.x}
                    y={seg.labelPos.y}
                    textAnchor="middle"
                    fill={
                      isDirect
                        ? '#fde68a'
                        : isSelected
                          ? '#7dd3fc'
                          : '#cbd5e1'
                    }
                    fontSize={isSelected || isDirect ? '12' : '10.5'}
                    fontWeight={isSelected || isDirect ? '700' : '600'}
                    style={{ textShadow: '0 1px 4px rgba(0,0,0,0.95)' }}
                  >
                    {seg.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Minimal Bottom Legend */}
      <div className="shrink-0 flex flex-wrap items-center justify-center gap-4 px-4 py-2 bg-[#0b101b] border-t border-slate-800/90 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          <span>Normal Akım</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
          <span>Seçili Arter</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-rose-600" />
          <span>Trombüs / Tıkanıklık</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/40 border border-rose-400" />
          <span>Etkilenen İskemik Alan</span>
        </span>
      </div>
    </div>
  );
};
