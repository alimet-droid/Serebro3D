import React from 'react';
import { ArrowRight, Scan, Stethoscope } from 'lucide-react';
import { NEUROLOGICAL_FINDINGS } from '../data/neurovascularData';
import { AXIAL_SLICE_LEVELS, SLICE_LESION_ZONES } from '../data/neuroimagingData';

interface OpeningModeSelectorProps {
  onSelectMR: () => void;
  onSelectClinical: () => void;
}

export const OpeningModeSelector: React.FC<OpeningModeSelectorProps> = ({
  onSelectMR,
  onSelectClinical,
}) => {
  return (
    <div className="flex-1 min-h-0 h-full overflow-y-auto bg-[#090e17] text-[#e6edf7] flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-3.5 sm:px-8 lg:px-12 py-4 sm:py-8 lg:py-12 max-w-[1160px] w-full mx-auto">
        {/* Clean Editorial Title Block */}
        <div className="text-center max-w-2xl mx-auto mb-4 sm:mb-8 lg:mb-10">
          <p className="text-[10px] sm:text-xs font-medium tracking-wide text-cyan-400">
            Serebrovasküler Nöroanatomi ve İnme Değerlendirme Sistemi
          </p>
          <h1
            className="mt-1 sm:mt-2.5 text-lg sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            Değerlendirme yönünü seçin
          </h1>
          <p className="mt-1 sm:mt-2.5 text-[11px] sm:text-sm text-slate-400 leading-snug sm:leading-relaxed">
            Görüntülemeden damar ve kliniğe ya da klinik bulgulardan olası tıkalı damar ve MR
            infarkt alanına geçin.
          </p>
        </div>

        {/* Two Equal-Height Primary Entry Cards: MR vs Klinik */}
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-6 items-stretch">
          {/* ENTRY 1: MR */}
          <button
            type="button"
            onClick={onSelectMR}
            className="group text-left rounded-xl bg-[#0e1523] border border-slate-800 hover:border-cyan-500/60 p-4 sm:p-6 lg:p-7 transition-colors flex flex-col justify-between gap-3.5 sm:gap-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <div className="space-y-3 sm:space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] sm:text-xs text-slate-400">Görüntülemeden Kliniğe</p>
                  <h2 className="mt-0.5 sm:mt-1 text-xl sm:text-2xl lg:text-[28px] font-semibold tracking-tight text-white">
                    MR
                  </h2>
                </div>
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-300 shrink-0 group-hover:bg-cyan-500/20 transition-colors">
                  <Scan className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>

              {/* Clean Axial MR Schematic Preview */}
              <div className="rounded-lg bg-[#070b12] border border-slate-800/90 p-2.5 sm:p-4 flex items-center justify-between gap-3 sm:gap-4">
                <svg
                  viewBox="0 0 120 120"
                  className="w-16 h-16 sm:w-24 sm:h-24 shrink-0"
                  aria-hidden="true"
                >
                  <defs>
                    <filter id="open-mr-glow" x="-30%" y="-30%" width="160%" height="160%">
                      <feGaussianBlur stdDeviation="2.5" result="b" />
                      <feMerge>
                        <feMergeNode in="b" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <rect width="120" height="120" rx="10" fill="#04060a" />
                  <ellipse cx="60" cy="60" rx="44" ry="50" fill="#18202c" stroke="#2c3648" strokeWidth="1.5" />
                  <ellipse cx="60" cy="60" rx="39" ry="44" fill="#2f3746" />
                  <line x1="60" y1="16" x2="60" y2="104" stroke="#141a24" strokeWidth="1.4" />
                  <path d="M 52 44 Q 56 58 53 72" fill="none" stroke="#0c1018" strokeWidth="4" strokeLinecap="round" />
                  <path d="M 68 44 Q 64 58 67 72" fill="none" stroke="#0c1018" strokeWidth="4" strokeLinecap="round" />
                  {/* Highlighted Acute Diffusion Infarct */}
                  <path
                    d="M 72 34 C 89 40, 96 54, 94 70 C 90 77, 80 76, 73 68 C 70 57, 70 45, 72 34 Z"
                    fill="#f8fafc"
                    filter="url(#open-mr-glow)"
                  />
                  <text x="10" y="18" fill="#64748b" fontSize="9" fontFamily="monospace">
                    MR
                  </text>
                </svg>

                <div className="min-w-0 flex-1 space-y-1 sm:space-y-2">
                  <p className="text-[11px] sm:text-xs font-medium text-slate-200 leading-snug">
                    Aksiyel difüzyon kesiti üzerinde infarkt bölgesine tıklayın
                  </p>
                  <div className="space-y-0.5 sm:space-y-1 text-[10px] sm:text-[11px] text-slate-400 leading-snug">
                    <p>1. Beyin sapı veya kortikal/derin kesit seçin</p>
                    <p>2. Tek veya aynı arterin dallarını işaretleyin</p>
                    <p>3. Tıkalı damarı 3D haritada ve kliniği görün</p>
                  </div>
                </div>
              </div>

              <p className="text-[11px] sm:text-sm text-slate-300 leading-snug sm:leading-relaxed">
                Difüzyon MR kesitlerinden lezyon alanını seçerek doğrudan tıkanan spesifik arteri,
                3D damar yerleşimini ve beklenen nörolojik sendromu inceleyin.
              </p>
            </div>

            <div className="pt-2.5 sm:pt-4 border-t border-slate-800/90 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[10px] sm:text-xs text-slate-400 min-w-0 truncate">
                <span className="font-mono tabular-nums">{AXIAL_SLICE_LEVELS.length} Kesit</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{SLICE_LESION_ZONES.length} Bölge</span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-cyan-300 group-hover:text-cyan-200 whitespace-nowrap shrink-0">
                <span>MR ile İlerle</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </button>

          {/* ENTRY 2: KLİNİK */}
          <button
            type="button"
            onClick={onSelectClinical}
            className="group text-left rounded-xl bg-[#0e1523] border border-slate-800 hover:border-rose-500/60 p-4 sm:p-6 lg:p-7 transition-colors flex flex-col justify-between gap-3.5 sm:gap-6 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <div className="space-y-3 sm:space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] sm:text-xs text-slate-400">Bulgudan Damar ve MR’a</p>
                  <h2 className="mt-0.5 sm:mt-1 text-xl sm:text-2xl lg:text-[28px] font-semibold tracking-tight text-white">
                    Klinik
                  </h2>
                </div>
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-300 shrink-0 group-hover:bg-rose-500/20 transition-colors">
                  <Stethoscope className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
              </div>

              {/* Clean Clinical Findings -> Probability Bars Schematic */}
              <div className="rounded-lg bg-[#070b12] border border-slate-800/90 p-2.5 sm:p-4 flex items-center justify-between gap-3 sm:gap-4">
                <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-lg bg-[#0c1320] border border-slate-800/80 p-1.5 sm:p-2.5 flex flex-col justify-between shrink-0">
                  <div className="space-y-0.5 sm:space-y-1.5">
                    <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono tabular-nums">
                      <span className="text-rose-300">PICA</span>
                      <span className="text-white font-semibold">%68</span>
                    </div>
                    <div className="h-1 sm:h-1.5 rounded-sm bg-slate-800 overflow-hidden">
                      <div className="h-full w-[68%] bg-rose-500" />
                    </div>
                  </div>
                  <div className="space-y-0.5 sm:space-y-1.5">
                    <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono tabular-nums">
                      <span className="text-amber-300">VA</span>
                      <span className="text-slate-200">%21</span>
                    </div>
                    <div className="h-1 sm:h-1.5 rounded-sm bg-slate-800 overflow-hidden">
                      <div className="h-full w-[21%] bg-amber-400" />
                    </div>
                  </div>
                  <div className="space-y-0.5 sm:space-y-1.5">
                    <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono tabular-nums">
                      <span className="text-cyan-300">AICA</span>
                      <span className="text-slate-300">%11</span>
                    </div>
                    <div className="h-1 sm:h-1.5 rounded-sm bg-slate-800 overflow-hidden">
                      <div className="h-full w-[11%] bg-cyan-400" />
                    </div>
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-1 sm:space-y-2">
                  <p className="text-[11px] sm:text-xs font-medium text-slate-200 leading-snug">
                    Hastanın klinik belirti ve bulgularını işaretleyin
                  </p>
                  <div className="space-y-0.5 sm:space-y-1 text-[10px] sm:text-[11px] text-slate-400 leading-snug">
                    <p>1. Mevcut belirti ve bulguların yanını tıklayın</p>
                    <p>2. Olası tıkalı damarları yüzdesel oranla görün</p>
                    <p>3. Etkilenen MR kesitini ve 3D damarı inceleyin</p>
                  </div>
                </div>
              </div>

              <p className="text-[11px] sm:text-sm text-slate-300 leading-snug sm:leading-relaxed">
                Motor, duyu, dil, görme, kraniyal sinir ve beyin sapı bulgularını işaretleyerek
                olası damar tıkanıklığı ve MR infarkt alanlarını olasılık sırasıyla değerlendirin.
              </p>
            </div>

            <div className="pt-2.5 sm:pt-4 border-t border-slate-800/90 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[10px] sm:text-xs text-slate-400 min-w-0 truncate">
                <span className="font-mono tabular-nums">{NEUROLOGICAL_FINDINGS.length} Klinik Bulgu</span>
                <span aria-hidden="true">·</span>
                <span>Yüzdesel Olasılık</span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-rose-300 group-hover:text-rose-200 whitespace-nowrap shrink-0">
                <span>Klinik ile İlerle</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
