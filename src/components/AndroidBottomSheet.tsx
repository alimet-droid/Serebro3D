import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export type SheetSnap = 'collapsed' | 'half' | 'expanded';

interface AndroidBottomSheetProps {
  peekTitle: string;
  peekSubtitle: string;
  badgeText?: string;
  autoExpandTrigger?: number;
  children: React.ReactNode;
}

export const AndroidBottomSheet: React.FC<AndroidBottomSheetProps> = ({
  peekTitle,
  peekSubtitle,
  badgeText,
  autoExpandTrigger = 0,
  children,
}) => {
  const [snap, setSnap] = useState<SheetSnap>('half');
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    if (autoExpandTrigger > 0) {
      setSnap((prev) => (prev === 'collapsed' ? 'half' : prev));
    }
  }, [autoExpandTrigger]);

  const cycleSnap = () => {
    setSnap((prev) => {
      if (prev === 'collapsed') return 'half';
      if (prev === 'half') return 'expanded';
      return 'collapsed';
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartY.current = null;

    if (dy < -32) {
      // Swiped up
      setSnap((prev) => (prev === 'collapsed' ? 'half' : 'expanded'));
    } else if (dy > 32) {
      // Swiped down
      setSnap((prev) => (prev === 'expanded' ? 'half' : 'collapsed'));
    }
  };

  const mobileHeightClass =
    snap === 'collapsed'
      ? 'h-[68px]'
      : snap === 'half'
        ? 'h-[45vh]'
        : 'h-[76vh]';

  return (
    <>
      {/* Desktop Material 3 Docked Side Sheet */}
      <div className="hidden lg:block lg:w-[420px] xl:w-[460px] shrink-0 h-full overflow-hidden">
        {children}
      </div>

      {/* Mobile / Tablet Authentic Android Material 3 Draggable Bottom Sheet */}
      <div
        className={`lg:hidden fixed left-0 right-0 bottom-16 z-30 flex flex-col bg-[#0d131f] border-t border-slate-800 rounded-t-3xl shadow-2xl transition-[height] duration-200 ease-out overflow-hidden ${mobileHeightClass}`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {/* Drag Handle & Peek Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={cycleSnap}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              cycleSnap();
            }
          }}
          aria-label="Alt paneli genişlet veya daralt"
          className="shrink-0 px-4 pt-2 pb-2.5 border-b border-slate-800/80 cursor-pointer select-none active:bg-slate-800/30"
        >
          <div className="w-10 h-1 rounded-full bg-slate-600 mx-auto mb-2" />
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-white truncate">{peekTitle}</p>
                {badgeText && (
                  <span className="font-mono text-[10px] text-cyan-300 shrink-0">{badgeText}</span>
                )}
              </div>
              <p className="text-[11px] text-slate-400 truncate">{peekSubtitle}</p>
            </div>
            <span className="min-w-[36px] min-h-[36px] rounded-full bg-[#152033] flex items-center justify-center text-slate-300 shrink-0">
              {snap === 'expanded' ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </span>
          </div>
        </div>

        {/* Sheet Scrollable Content */}
        <div className={`flex-1 min-h-0 overflow-hidden ${snap === 'collapsed' ? 'hidden' : 'block'}`}>
          {children}
        </div>
      </div>
    </>
  );
};
