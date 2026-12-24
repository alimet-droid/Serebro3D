import React, { useEffect, useState } from 'react';
import {
  ARTERIES,
  ArteryId,
  BRAIN_REGIONS,
  BrainRegion,
} from '../data/neurovascularData';

interface InteractiveBrainMap2DProps {
  selectedRegionId: string | null;
  highlightedRegionIds: string[];
  responsibleArteryId: ArteryId | null;
  onSelectRegion: (regionId: string) => void;
}

type MapView = 'lateral' | 'medial' | 'brainstem';

const VIEW_TABS: { id: MapView; label: string; subtitle: string }[] = [
  { id: 'lateral', label: 'Lateral Korteks', subtitle: 'MCA Alanı · Konuşma ve Yüz/Kol Motor-Duyu' },
  { id: 'medial', label: 'Medial & Derin', subtitle: 'ACA / PCA / Lentikülostriat · Bacak, Görme, Kapsül' },
  {
    id: 'brainstem',
    label: 'Beyin Sapı & Serebellum',
    subtitle: 'Mezensefalon (Weber/Benedikt/Parinaud) · Pons (Locked-in/Millard-Gubler/Foville/AICA) · Medulla (Dejerine/Wallenberg)',
  },
];

export const InteractiveBrainMap2D: React.FC<InteractiveBrainMap2DProps> = ({
  selectedRegionId,
  highlightedRegionIds,
  responsibleArteryId,
  onSelectRegion,
}) => {
  const [activeView, setActiveView] = useState<MapView>('lateral');
  const [hoveredRegion, setHoveredRegion] = useState<BrainRegion | null>(null);

  // Auto-switch 2D map view when a localized top lesion or clicked 3D region belongs to another view
  useEffect(() => {
    const focusId = selectedRegionId ?? highlightedRegionIds[0] ?? null;
    if (!focusId) return;
    const region = BRAIN_REGIONS.find((r) => r.id === focusId);
    if (region && region.svgView !== activeView) {
      setActiveView(region.svgView);
    }
  }, [selectedRegionId, highlightedRegionIds]);

  const viewRegions = BRAIN_REGIONS.filter((r) => r.svgView === activeView);
  const responsibleArtery = responsibleArteryId
    ? ARTERIES.find((a) => a.id === responsibleArteryId)
    : null;

  // Count how many highlighted regions live in each view so user sees cues across views
  const countInView = (v: MapView) =>
    BRAIN_REGIONS.filter((r) => r.svgView === v && highlightedRegionIds.includes(r.id)).length;

  return (
    <div className="flex flex-col h-full bg-[#090e17] p-4 sm:p-5 overflow-hidden">
      {/* View Switcher & Context */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800/90">
        <div className="flex items-center gap-1 p-1 bg-[#0f172a] rounded-md border border-slate-800">
          {VIEW_TABS.map((tab) => {
            const hits = countInView(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  activeView === tab.id
                    ? 'bg-cyan-500/20 text-cyan-200'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                <span>{tab.label}</span>
                {hits > 0 && (
                  <span className="font-mono tabular-nums text-[11px] text-rose-400">
                    ({hits})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-400">
          {VIEW_TABS.find((t) => t.id === activeView)?.subtitle}
        </p>
      </div>

      {/* Interactive Anatomical SVG Canvas */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center py-2">
        <svg
          viewBox="0 0 520 340"
          className="w-full h-full max-h-[540px] max-w-[780px]"
          role="img"
          aria-label="Tıklanabilir anatomik beyin haritası"
        >
          <defs>
            <radialGradient id="brainBaseGrad" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
            <filter id="lesionGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle calibrated grid background */}
          <g stroke="#1e293b" strokeWidth="0.6" opacity="0.5">
            {[60, 120, 180, 240, 300, 360, 420, 460].map((x) => (
              <line key={`vx-${x}`} x1={x} y1={20} x2={x} y2={320} />
            ))}
            {[60, 120, 180, 240, 300].map((y) => (
              <line key={`hy-${y}`} x1={30} y1={y} x2={490} y2={y} />
            ))}
          </g>

          {/* Anatomical Base Silhouette per View */}
          {activeView === 'lateral' && (
            <g>
              {/* Cerebrum Lateral Silhouette */}
              <path
                d="M 96 190 C 82 145, 108 78, 178 58 C 245 40, 338 50, 392 94 C 436 130, 444 196, 412 232 C 386 260, 344 256, 306 250 C 264 256, 208 260, 178 242 C 154 228, 114 234, 96 190 Z"
                fill="url(#brainBaseGrad)"
                stroke="#334155"
                strokeWidth="2"
              />
              {/* Cerebellum silhouette */}
              <path
                d="M 320 250 C 354 246, 396 258, 398 286 C 394 312, 346 318, 314 300 C 298 288, 300 256, 320 250 Z"
                fill="#111a2c"
                stroke="#334155"
                strokeWidth="1.5"
              />
              {/* Brainstem silhouette */}
              <path
                d="M 272 252 L 306 252 L 314 324 L 278 324 Z"
                fill="#111a2c"
                stroke="#334155"
                strokeWidth="1.5"
              />
              {/* Central Sulcus & Sylvian Fissure anatomical landmarks */}
              <path
                d="M 248 56 C 244 96, 236 138, 224 176"
                fill="none"
                stroke="#475569"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              <path
                d="M 188 196 C 232 184, 286 172, 332 152"
                fill="none"
                stroke="#475569"
                strokeWidth="1.8"
              />
              {/* MCA Arterial overlay trace */}
              <path
                d="M 218 228 C 216 196, 224 166, 240 132 M 224 188 C 258 182, 302 174, 344 164 M 222 184 C 194 166, 172 146, 152 122"
                fill="none"
                stroke={
                  responsibleArteryId && responsibleArteryId.startsWith('mca')
                    ? '#ef4444'
                    : '#7f1d1d'
                }
                strokeWidth={
                  responsibleArteryId && responsibleArteryId.startsWith('mca') ? '3.2' : '1.6'
                }
                strokeLinecap="round"
                opacity="0.8"
              />
              {/* Orientation labels */}
              <text x="72" y="182" fill="#64748b" fontSize="10" fontFamily="IBM Plex Mono">
                FRONTAL
              </text>
              <text x="424" y="182" fill="#64748b" fontSize="10" fontFamily="IBM Plex Mono">
                OKSİPİTAL
              </text>
              <text x="234" y="42" fill="#64748b" fontSize="10" fontFamily="IBM Plex Mono">
                SANT. SULKUS
              </text>
            </g>
          )}

          {activeView === 'medial' && (
            <g>
              {/* Medial Hemisphere Silhouette */}
              <path
                d="M 92 186 C 84 128, 126 62, 206 50 C 292 38, 386 68, 424 134 C 446 176, 434 226, 392 242 C 350 256, 308 232, 276 226 C 232 232, 182 238, 144 228 C 110 220, 96 208, 92 186 Z"
                fill="url(#brainBaseGrad)"
                stroke="#334155"
                strokeWidth="2"
              />
              {/* Corpus Callosum arch */}
              <path
                d="M 164 176 C 166 138, 224 126, 286 136 C 324 144, 336 164, 326 178 C 304 166, 246 156, 194 168 C 178 172, 174 184, 164 176 Z"
                fill="#1e293b"
                stroke="#475569"
                strokeWidth="1.5"
              />
              {/* ACA Pericallosal Trace */}
              <path
                d="M 164 216 C 154 182, 152 138, 190 120 C 236 106, 294 114, 334 134"
                fill="none"
                stroke={responsibleArteryId === 'aca_l' ? '#ef4444' : '#7f1d1d'}
                strokeWidth={responsibleArteryId === 'aca_l' ? '3.2' : '1.6'}
                strokeLinecap="round"
              />
              {/* PCA Calcarine Trace */}
              <path
                d="M 264 218 C 298 206, 344 196, 404 186"
                fill="none"
                stroke={responsibleArteryId === 'pca_l' ? '#ef4444' : '#7f1d1d'}
                strokeWidth={responsibleArteryId === 'pca_l' ? '3.2' : '1.6'}
                strokeLinecap="round"
              />
              <text x="72" y="114" fill="#64748b" fontSize="10" fontFamily="IBM Plex Mono">
                MEDİAL FRONTAL
              </text>
              <text x="394" y="118" fill="#64748b" fontSize="10" fontFamily="IBM Plex Mono">
                KALKARİN
              </text>
            </g>
          )}

          {activeView === 'brainstem' && (
            <g>
              {/* Structured Brainstem Cross-Level Anatomy Frame */}
              <rect
                x="108"
                y="34"
                width="304"
                height="72"
                rx="16"
                fill="url(#brainBaseGrad)"
                stroke="#334155"
                strokeWidth="1.6"
              />
              <rect
                x="94"
                y="110"
                width="340"
                height="92"
                rx="18"
                fill="url(#brainBaseGrad)"
                stroke="#334155"
                strokeWidth="1.6"
              />
              <rect
                x="126"
                y="206"
                width="274"
                height="90"
                rx="16"
                fill="url(#brainBaseGrad)"
                stroke="#334155"
                strokeWidth="1.6"
              />

              {/* Column Orientation Guide Headers */}
              <text x="160" y="25" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono">
                VENTRAL / MEDİAL
              </text>
              <text x="260" y="25" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono">
                PARAMADYAN / TEGMENTUM
              </text>
              <text x="366" y="25" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono">
                DORSAL / LATERAL
              </text>
              <text x="472" y="108" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="IBM Plex Mono">
                SEREBELLUM
              </text>

              {/* Level Labels on Left */}
              <text x="14" y="68" fill="#94a3b8" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono">
                MEZENSEFALON
              </text>
              <text x="14" y="81" fill="#64748b" fontSize="8.5" fontFamily="IBM Plex Mono">
                (3. KS · PCA P1)
              </text>

              <text x="14" y="152" fill="#94a3b8" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono">
                PONS
              </text>
              <text x="14" y="165" fill="#64748b" fontSize="8.5" fontFamily="IBM Plex Mono">
                (6–8. KS · Baziler)
              </text>

              <text x="14" y="248" fill="#94a3b8" fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono">
                MEDULLA
              </text>
              <text x="14" y="261" fill="#64748b" fontSize="8.5" fontFamily="IBM Plex Mono">
                (9–12. KS · VA/PICA)
              </text>
            </g>
          )}

          {/* Clickable Brain Regions */}
          {viewRegions.map((region) => {
            const isSelected = selectedRegionId === region.id;
            const isHighlighted = highlightedRegionIds.includes(region.id);
            const isTopMatch = highlightedRegionIds[0] === region.id;
            const isHovered = hoveredRegion?.id === region.id;

            const fillColor = isTopMatch
              ? '#ef4444'
              : isHighlighted
                ? '#f59e0b'
                : region.color;
            const fillOpacity = isTopMatch
              ? 0.56
              : isSelected
                ? 0.48
                : isHighlighted
                  ? 0.4
                  : isHovered
                    ? 0.34
                    : 0.16;

            return (
              <g
                key={region.id}
                onClick={() => onSelectRegion(region.id)}
                onMouseEnter={() => setHoveredRegion(region)}
                onMouseLeave={() => setHoveredRegion(null)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRegion(region.id);
                  }
                }}
                aria-label={`${region.name} (${region.primaryArteryName})`}
              >
                <path
                  d={region.svgPath}
                  fill={fillColor}
                  fillOpacity={fillOpacity}
                  stroke={isSelected || isTopMatch ? '#f8fafc' : fillColor}
                  strokeWidth={isSelected || isTopMatch ? 2.4 : isHovered ? 2 : 1.3}
                  filter={isTopMatch || isSelected ? 'url(#lesionGlow)' : undefined}
                  style={{ transition: 'fill-opacity 150ms ease, stroke-width 150ms ease' }}
                />
                <circle
                  cx={region.svgLabelPos[0]}
                  cy={region.svgLabelPos[1] - 11}
                  r={isTopMatch || isSelected ? 4.5 : 3}
                  fill={isTopMatch ? '#fecaca' : '#e2e8f0'}
                />
                <text
                  x={region.svgLabelPos[0]}
                  y={region.svgLabelPos[1] + 4}
                  textAnchor="middle"
                  fill={isSelected || isTopMatch || isHovered ? '#ffffff' : '#cbd5e1'}
                  fontSize={activeView === 'brainstem' ? '9.5' : '10.5'}
                  fontWeight={isSelected || isTopMatch ? '700' : '500'}
                  style={{ pointerEvents: 'none' }}
                >
                  {region.shortName}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Subtle Bottom Legend / Hover Readout */}
        <div className="absolute bottom-1 left-2 right-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div>
            {hoveredRegion ? (
              <span>
                <strong className="text-slate-100 font-semibold">{hoveredRegion.name}</strong>
                <span className="mx-2 text-slate-600">·</span>
                <span className="text-cyan-300">{hoveredRegion.primaryArteryName}</span>
              </span>
            ) : responsibleArtery ? (
              <span>
                Sorumlu Arter:{' '}
                <strong className="text-rose-300 font-semibold">{responsibleArtery.name}</strong>
              </span>
            ) : (
              <span>Herhangi bir kortikal veya beyin sapı bölgesine tıklayın</span>
            )}
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-rose-500/80 border border-rose-200" />
              Olası Lezyon
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber-500/60 border border-amber-300" />
              Ayırıcı Bölge
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
