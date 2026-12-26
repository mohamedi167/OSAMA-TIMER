import { useEffect, useRef, useState } from 'react';
import type { AmbienceTheme } from '../types';

interface FlipDigitCardProps {
  value: string;
  labelAr?: string;
  periodBadge?: string;
  ambience: AmbienceTheme;
  compact?: boolean;
}

export function FlipDigitCard({
  value,
  labelAr,
  periodBadge,
  ambience,
  compact = false,
}: FlipDigitCardProps) {
  const [current, setCurrent] = useState(value);
  const [previous, setPrevious] = useState(value);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipId, setFlipId] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (value === current) return;

    setPrevious(current);
    setCurrent(value);
    setIsFlipping(true);
    setFlipId((id) => id + 1);

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      setIsFlipping(false);
      setPrevious(value);
    }, 540);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [value, current]);

  const cardSurfaceTop =
    ambience === 'amber'
      ? 'bg-gradient-to-b from-[#1e1812] to-[#15110d]'
      : 'bg-gradient-to-b from-[#191919] to-[#111111]';

  const cardSurfaceBottom =
    ambience === 'amber'
      ? 'bg-gradient-to-b from-[#120e0a] to-[#17120c]'
      : 'bg-gradient-to-b from-[#0e0e0e] to-[#141414]';

  const cardBorder =
    ambience === 'amber'
      ? 'shadow-[0_24px_60px_-18px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,196,120,0.08)]'
      : 'shadow-[0_24px_60px_-18px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.05)]';

  const digitColor = ambience === 'amber' ? 'text-[#f6efe5]' : 'text-[#ececec]';

  // Fluid responsive card dimensions matching Fliqlo proportions
  const sizeClass = compact
    ? 'w-[clamp(5.2rem,24vw,17.5rem)] h-[clamp(5.6rem,26vw,19.5rem)] text-[clamp(3.8rem,18vw,14.5rem)]'
    : 'w-[clamp(5.6rem,27vw,22rem)] h-[clamp(6rem,29vw,24.5rem)] text-[clamp(4.1rem,20.5vw,18rem)]';

  const radiusClass = 'rounded-[16px] sm:rounded-[24px] lg:rounded-[30px]';

  return (
    <div className="flex flex-col items-center gap-3 sm:gap-4">
      <div
        dir="ltr"
        className={`relative flip-perspective select-none ${sizeClass} ${radiusClass} ${cardBorder}`}
      >
        {/* Static Top Half (shows incoming/current value) */}
        <div
          className={`absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-[16px] sm:rounded-t-[24px] lg:rounded-t-[30px] ${cardSurfaceTop}`}
        >
          <div className="w-full h-[200%] flex items-center justify-center">
            <span className={`flip-num ${digitColor} translate-y-[0.02em]`}>{current}</span>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-black/45 to-transparent" />
        </div>

        {/* Static Bottom Half (shows previous while flipping, then current) */}
        <div
          className={`absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-[16px] sm:rounded-b-[24px] lg:rounded-b-[30px] ${cardSurfaceBottom}`}
        >
          <div className="w-full h-[200%] -translate-y-1/2 flex items-center justify-center">
            <span className={`flip-num ${digitColor} translate-y-[0.02em]`}>
              {isFlipping ? previous : current}
            </span>
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-black/50 to-transparent" />
        </div>

        {/* Animated Flipping Top Flap (old value folds down) */}
        {isFlipping && (
          <div
            key={`top-${flipId}`}
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-1/2 overflow-hidden rounded-t-[16px] sm:rounded-t-[24px] lg:rounded-t-[30px] z-10 animate-flap-top ${cardSurfaceTop}`}
          >
            <div className="w-full h-[200%] flex items-center justify-center">
              <span className={`flip-num ${digitColor} translate-y-[0.02em]`}>{previous}</span>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
        )}

        {/* Animated Flipping Bottom Flap (new value unfolds down) */}
        {isFlipping && (
          <div
            key={`bottom-${flipId}`}
            aria-hidden="true"
            className={`absolute inset-x-0 bottom-0 h-1/2 overflow-hidden rounded-b-[16px] sm:rounded-b-[24px] lg:rounded-b-[30px] z-20 animate-flap-bottom ${cardSurfaceBottom}`}
          >
            <div className="w-full h-[200%] -translate-y-1/2 flex items-center justify-center">
              <span className={`flip-num ${digitColor} translate-y-[0.02em]`}>{current}</span>
            </div>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-black/55 to-transparent" />
          </div>
        )}

        {/* AM/PM (ص/م) badge tucked cleanly inside upper-left corner of Hours card */}
        {periodBadge && (
          <span
            className={`absolute z-30 top-[10%] left-[9%] text-[clamp(0.65rem,1.45vw,1.35rem)] font-bold tracking-wider uppercase leading-none ${
              ambience === 'amber' ? 'text-[#e5d9c8]/90' : 'text-[#dcdcdc]/90'
            }`}
          >
            {periodBadge}
          </span>
        )}

        {/* Mechanical horizontal center split seam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] sm:h-[3px] lg:h-[4px] bg-black z-30 shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
        />

        {/* Side hinge notches */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute left-0 top-1/2 -translate-y-1/2 w-[5px] h-5 bg-black/95 rounded-r-sm z-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute right-0 top-1/2 -translate-y-1/2 w-[5px] h-5 bg-black/95 rounded-l-sm z-30"
        />
      </div>

      {labelAr && (
        <span
          className={`text-[11px] sm:text-xs font-medium tracking-wide select-none ${
            ambience === 'amber' ? 'text-amber-100/45' : 'text-neutral-500'
          }`}
        >
          {labelAr}
        </span>
      )}
    </div>
  );
}
