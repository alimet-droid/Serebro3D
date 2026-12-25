import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

function isBundledAndroidApk(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname === 'appassets.androidplatform.net' ||
    navigator.userAgent.includes('SerebroVaskuler3D-APK')
  );
}

export const AndroidInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled || isBundledAndroidApk()) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-full bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-xs font-semibold text-cyan-200 transition-colors active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Uygulamayı Yükle</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#111929] border border-slate-800 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {isIOS ? 'iPhone / iPad Ana Ekrana Ekle' : 'Android Cihaza Uygulama Olarak Yükle'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Tam ekran, çevrimdışı destekli yerel uygulama deneyimi
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-xs text-slate-300 leading-relaxed pl-1">
                <li>
                  <strong className="text-white">1.</strong> Safari alt çubuğundaki{' '}
                  <strong className="text-cyan-300">Paylaş</strong> simgesine dokunun.
                </li>
                <li>
                  <strong className="text-white">2.</strong> Aşağı kaydırıp{' '}
                  <strong className="text-cyan-300">Ana Ekrana Ekle</strong> seçeneğini seçin.
                </li>
                <li>
                  <strong className="text-white">3.</strong> Sağ üstten{' '}
                  <strong className="text-cyan-300">Ekle</strong> butonuna dokunun.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs text-slate-300 leading-relaxed pl-1">
                <li>
                  <strong className="text-white">1.</strong> Uygulamayı Android cihazınızda{' '}
                  <strong className="text-cyan-300">Google Chrome</strong> ile açın.
                </li>
                <li>
                  <strong className="text-white">2.</strong> Sağ üst köşedeki{' '}
                  <strong className="text-cyan-300">⋮ (Üç Nokta)</strong> menüsüne dokunun.
                </li>
                <li>
                  <strong className="text-white">3.</strong>{' '}
                  <strong className="text-cyan-300">"Uygulamayı yükle"</strong> veya{' '}
                  <strong className="text-cyan-300">"Ana ekrana ekle"</strong> seçeneğine dokunun.
                </li>
                <li>
                  <strong className="text-white">4.</strong> SerebroVasküler 3D ana ekranınıza yerel
                  Android uygulaması gibi kurulur ve çevrimdışı çalışır.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[46px] rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-xs font-semibold text-[#090e17] transition-colors active:scale-[0.98] cursor-pointer"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline || isBundledAndroidApk()) return null;

  return (
    <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-[#090e17] shadow-lg">
      <WifiOff className="w-3.5 h-3.5" />
      <span>Çevrimdışı Mod — Önbellek verileri aktif</span>
    </div>
  );
};
