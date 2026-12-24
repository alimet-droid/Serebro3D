import React, { useMemo, useState } from 'react';
import { Activity, ArrowRight, MapPin, Search } from 'lucide-react';
import {
  ArteryId,
  CirculationGroup,
  VASCULAR_SYNDROMES,
} from '../data/neurovascularData';

interface VascularSyndromesAtlasProps {
  onSimulateSyndromeIn3D: (arteryId: ArteryId, syndromeId?: string) => void;
  onShowSyndromeOnMap: (findingIds: string[], regionId: string | null) => void;
}

type SyndromeFilter = 'all' | 'lacunar' | 'brainstem' | CirculationGroup;
type BrainstemSubFilter = 'all' | 'Mezensefalon' | 'Pons' | 'Medulla' | 'Serebellum';

export const VascularSyndromesAtlas: React.FC<VascularSyndromesAtlasProps> = ({
  onSimulateSyndromeIn3D,
  onShowSyndromeOnMap,
}) => {
  const [filter, setFilter] = useState<SyndromeFilter>('all');
  const [brainstemLevel, setBrainstemLevel] = useState<BrainstemSubFilter>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VASCULAR_SYNDROMES.filter((s) => {
      if (filter === 'lacunar') {
        if (!s.isLacunar) return false;
      } else if (filter === 'brainstem') {
        if (!s.brainstemLevel) return false;
        if (brainstemLevel !== 'all' && s.brainstemLevel !== brainstemLevel) return false;
      } else if (filter !== 'all' && s.circulation !== filter) {
        return false;
      }
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.eponym && s.eponym.toLowerCase().includes(q)) ||
        (s.brainstemLevel && s.brainstemLevel.toLowerCase().includes(q)) ||
        s.arteryName.toLowerCase().includes(q) ||
        s.cardinalFindings.some((f) => f.toLowerCase().includes(q)) ||
        s.affectedStructures.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [filter, brainstemLevel, query]);

  const brainstemCount = useMemo(
    () => VASCULAR_SYNDROMES.filter((s) => Boolean(s.brainstemLevel)).length,
    [],
  );

  const lacunarCount = useMemo(
    () => VASCULAR_SYNDROMES.filter((s) => Boolean(s.isLacunar)).length,
    [],
  );

  const filterOptions: { id: SyndromeFilter; label: string }[] = [
    { id: 'all', label: `Tümü (${VASCULAR_SYNDROMES.length})` },
    { id: 'lacunar', label: `Laküner (${lacunarCount})` },
    { id: 'brainstem', label: `Beyin Sapı (${brainstemCount})` },
    { id: 'anterior', label: 'Ön Dolaşım (Karotid)' },
    { id: 'posterior', label: 'Arka Dolaşım' },
    { id: 'perforating', label: 'Derin Perforan' },
  ];

  const brainstemSubOptions: { id: BrainstemSubFilter; label: string }[] = [
    { id: 'all', label: 'Tüm Seviyeler' },
    { id: 'Mezensefalon', label: 'Mezensefalon' },
    { id: 'Pons', label: 'Pons' },
    { id: 'Medulla', label: 'Medulla (Bulbus)' },
    { id: 'Serebellum', label: 'Serebellum' },
  ];

  return (
    <div className="h-full overflow-y-auto bg-[#090e17]">
      <div className="max-w-[1280px] mx-auto px-6 py-8 space-y-8">
        {/* Editorial Clinical Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-800/90">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium text-cyan-400">
              Serebrovasküler Klinik Özet · {VASCULAR_SYNDROMES.length} Temel Sendrom
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight [text-wrap:balance]">
              Serebral Arter Tıkanıklıkları ve Vasküler Sendromlar
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Her sendromu sorumlu arter, etkilenen anatomik yapılar ve kardinal nörolojik bulgularla
              karşılaştırın; tek tıkla 3D kan akışı modelinde tıkanıklık simülasyonu başlatın veya
              bulguları beyin haritasında lokalize edin.
            </p>
          </div>

          {/* Search & Circulation Filter Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Sendrom, arter veya bulgu ara..."
                className="w-full sm:w-64 pl-9 pr-3 py-2 rounded-md bg-[#0d131f] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-md bg-[#0d131f] border border-slate-800 overflow-x-auto">
              {filterOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setFilter(opt.id);
                    if (opt.id !== 'brainstem') setBrainstemLevel('all');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === opt.id
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Brainstem Anatomical Level Sub-Filter */}
        {filter === 'brainstem' && (
          <div className="flex flex-wrap items-center gap-2 -mt-3">
            <span className="text-xs font-medium text-slate-400 mr-1">Beyin Sapı Seviyesi:</span>
            {brainstemSubOptions.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setBrainstemLevel(sub.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  brainstemLevel === sub.id
                    ? 'bg-rose-500/20 border-rose-400/50 text-rose-100'
                    : 'bg-[#0d131f] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}

        {/* Syndrome Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-400">
            Arama kriterine uyan vasküler sendrom bulunamadı.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((syndrome) => (
              <article
                key={syndrome.id}
                className="rounded-lg bg-[#0d131f] border border-slate-800/90 p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Unboxed Clinical Metadata Header (Zero-Pill Discipline) */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="text-cyan-300 font-medium">{syndrome.arteryName}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {syndrome.isLacunar
                          ? 'Laküner Sendrom'
                          : syndrome.brainstemLevel
                            ? `Beyin Sapı (${syndrome.brainstemLevel})`
                            : syndrome.circulationLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          syndrome.severity === 'Kritik'
                            ? 'text-rose-400 font-medium'
                            : 'text-amber-300 font-medium'
                        }
                      >
                        Klinik Ciddiyet: {syndrome.severity}
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold text-white leading-snug">
                      {syndrome.name}
                    </h2>
                    {syndrome.eponym && (
                      <p className="text-xs text-slate-400">{syndrome.eponym}</p>
                    )}
                  </div>

                  {/* Two-Column Clinical Detail */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-200 mb-2">
                        Etkilenen Beyin Bölgeleri
                      </h3>
                      <ul className="space-y-1.5 text-xs text-slate-400">
                        {syndrome.affectedStructures.map((st) => (
                          <li key={st} className="flex items-start gap-2 leading-relaxed">
                            <span className="text-cyan-400">–</span>
                            <span>{st}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="text-xs font-semibold text-slate-200 mb-2">
                        Kardinal Nörolojik Bulgular
                      </h3>
                      <ul className="space-y-1.5 text-xs text-slate-300">
                        {syndrome.cardinalFindings.map((cf) => (
                          <li key={cf} className="flex items-start gap-2 leading-relaxed">
                            <span className="text-rose-400">•</span>
                            <span>{cf}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Pathophysiology & Clinical Pearl */}
                  <div className="space-y-1.5 pt-3 border-t border-slate-800/80 text-xs">
                    <p className="text-slate-400 leading-relaxed">{syndrome.pathophysiology}</p>
                    <p className="text-slate-200 leading-relaxed">
                      <strong className="text-cyan-300 font-medium">Klinik İpucu: </strong>
                      {syndrome.clinicalPearl}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => onSimulateSyndromeIn3D(syndrome.arteryId, syndrome.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>3D Modelde Tıka ve Simüle Et</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onShowSyndromeOnMap(syndrome.findingIds, syndrome.regionIds[0] ?? null)
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#141e30] hover:bg-[#1c2a42] border border-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Haritada Bulguları Göster</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
