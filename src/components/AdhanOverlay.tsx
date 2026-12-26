import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { ADHAN_PHRASES, FAJR_ADHAN_PHRASES } from '../data/cities';
import type { PrayerKey } from '../types';

interface AdhanOverlayProps {
  prayerKey: PrayerKey;
  prayerNameAr: string;
  formattedTime: string;
  isTest: boolean;
  fallbackUsed: boolean;
  onStop: () => void;
}

export function AdhanOverlay({
  prayerKey,
  prayerNameAr,
  formattedTime,
  isTest,
  fallbackUsed,
  onStop,
}: AdhanOverlayProps) {
  const phrases = prayerKey === 'fajr' ? FAJR_ADHAN_PHRASES : ADHAN_PHRASES;
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [phrases.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        onStop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStop]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`أذان ${prayerNameAr}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/88 backdrop-blur-md animate-gentle-fade"
    >
      {/* Subtle warm radial glow behind Adhan announcement */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_48%,rgba(217,119,6,0.22),transparent_70%)]"
      />

      <div className="relative z-10 w-full max-w-xl flex flex-col items-center text-center gap-7 px-6 py-10">
        {/* Minimal audio wave equalizer */}
        <div className="flex items-end justify-center gap-1.5 h-8" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className="w-1 rounded-full bg-amber-400/90 animate-adhan-bar"
              style={{
                height: i === 2 ? '100%' : i === 1 || i === 3 ? '78%' : '52%',
                animationDelay: `${i * 180}ms`,
              }}
            />
          ))}
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="text-sm text-amber-200/75 font-medium">
            {isTest ? 'تشغيل تجريبي للأذان' : 'حان الآن موعد الأذان'}
          </p>
          <h2 className="text-4xl sm:text-5xl font-bold text-neutral-50 tracking-tight">
            أذان {prayerNameAr}
          </h2>
          <p
            dir="ltr"
            className="font-clock text-2xl sm:text-3xl text-amber-300/90 tabular-nums mt-1"
          >
            {formattedTime}
          </p>
        </div>

        <div className="h-12 flex items-center justify-center">
          <p
            key={phraseIndex}
            className="text-xl sm:text-2xl text-neutral-100/95 font-medium animate-gentle-fade"
          >
            {phrases[phraseIndex]}
          </p>
        </div>

        {fallbackUsed && (
          <p className="text-xs text-neutral-400 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5" />
            <span>تم تشغيل النغمة الهادئة المحلية لعدم توفر بث الصوت الخارجي حالياً.</span>
          </p>
        )}

        <button
          type="button"
          onClick={onStop}
          className="inline-flex items-center gap-2.5 px-7 py-3 rounded-xl bg-amber-500 text-neutral-950 font-semibold text-sm hover:bg-amber-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        >
          <Square className="w-4 h-4 fill-current" />
          <span>إيقاف الأذان</span>
        </button>

        <p className="text-[11px] text-neutral-500">
          اضغط مسافة أو Esc للإيقاف السريع
        </p>
      </div>
    </div>
  );
}
