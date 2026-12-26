import { Volume2, VolumeX } from 'lucide-react';
import { formatCountdown, formatPrayerTime } from '../utils/prayerService';
import type {
  AdhanPrayerKey,
  AmbienceTheme,
  DigitStyle,
  PrayerSchedule,
} from '../types';

interface PrayerTimelineProps {
  schedule: PrayerSchedule;
  is24Hour: boolean;
  digitStyle: DigitStyle;
  ambience: AmbienceTheme;
  adhanEnabled: boolean;
  enabledPrayers: Record<AdhanPrayerKey, boolean>;
  onTogglePrayerAdhan: (key: AdhanPrayerKey) => void;
}

export function PrayerTimeline({
  schedule,
  is24Hour,
  digitStyle,
  ambience,
  adhanEnabled,
  enabledPrayers,
  onTogglePrayerAdhan,
}: PrayerTimelineProps) {
  const countdownText = formatCountdown(schedule.remainingMs, digitStyle);

  const dividerColor =
    ambience === 'amber' ? 'bg-amber-200/12' : 'bg-white/10';
  const mutedText =
    ambience === 'amber' ? 'text-amber-100/45' : 'text-neutral-500';
  const primaryText =
    ambience === 'amber' ? 'text-amber-50/90' : 'text-neutral-200';
  const accentText =
    ambience === 'amber' ? 'text-amber-300' : 'text-amber-400';

  return (
    <section
      aria-label="مواقيت الصلاة اليوم"
      className="w-full max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center gap-4 sm:gap-5"
    >
      {/* Next Prayer Countdown line — unboxed clean typography */}
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm">
        <span className={mutedText}>الصلاة القادمة</span>
        <span className={`font-semibold ${accentText}`}>{schedule.nextPrayer.nameAr}</span>
        <span aria-hidden="true" className={mutedText}>
          ·
        </span>
        <span className={mutedText}>متبقي</span>
        <span
          dir="ltr"
          className={`font-clock text-base sm:text-lg tracking-wider tabular-nums font-semibold ${primaryText}`}
        >
          {countdownText}
        </span>
      </div>

      {/* Hairline horizontal divider */}
      <div className={`w-full max-w-3xl h-px ${dividerColor}`} />

      {/* 6 Prayer times row — clean unboxed typographic strip */}
      <div className="w-full grid grid-cols-3 sm:grid-cols-6 gap-y-4 gap-x-2 sm:gap-x-0">
        {schedule.items.map((item, idx) => {
          const { timeText, period } = formatPrayerTime(item.time, is24Hour, digitStyle);
          const isPrayerMuted =
            item.isAdhan && (!adhanEnabled || !enabledPrayers[item.key as AdhanPrayerKey]);

          return (
            <div
              key={item.key}
              className="relative flex flex-col items-center justify-center gap-1 px-2"
            >
              {/* Subtle vertical hairline between desktop columns */}
              {idx > 0 && (
                <div
                  aria-hidden="true"
                  className={`hidden sm:block absolute right-0 top-1/2 -translate-y-1/2 h-8 w-px ${dividerColor}`}
                />
              )}

              <div className="flex items-center gap-1.5">
                <span
                  className={`text-xs sm:text-[13px] transition-colors ${
                    item.isNext
                      ? `${accentText} font-semibold`
                      : item.isPassed
                      ? `${mutedText} opacity-65`
                      : `${mutedText} font-medium`
                  }`}
                >
                  {item.nameAr}
                </span>

                {item.isAdhan && (
                  <button
                    type="button"
                    onClick={() => onTogglePrayerAdhan(item.key as AdhanPrayerKey)}
                    title={isPrayerMuted ? `تفعيل أذان ${item.nameAr}` : `كتم أذان ${item.nameAr}`}
                    aria-label={isPrayerMuted ? `تفعيل أذان ${item.nameAr}` : `كتم أذان ${item.nameAr}`}
                    className={`p-1 -m-1 rounded transition-opacity focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
                      isPrayerMuted
                        ? 'opacity-30 hover:opacity-75'
                        : item.isNext
                        ? 'text-amber-300 opacity-90 hover:opacity-100'
                        : 'opacity-45 hover:opacity-90'
                    }`}
                  >
                    {isPrayerMuted ? (
                      <VolumeX className="w-3 h-3" strokeWidth={1.8} />
                    ) : (
                      <Volume2 className="w-3 h-3" strokeWidth={1.8} />
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-baseline gap-1" dir="ltr">
                <span
                  className={`font-clock text-xl sm:text-2xl tabular-nums tracking-tight leading-none transition-colors ${
                    item.isNext
                      ? `${accentText} font-bold`
                      : item.isPassed
                      ? 'text-neutral-600'
                      : `${primaryText} font-semibold`
                  }`}
                >
                  {timeText}
                </span>
                {period && (
                  <span
                    className={`text-[10px] font-medium ${
                      item.isNext ? 'text-amber-300/80' : 'text-neutral-500'
                    }`}
                  >
                    {period}
                  </span>
                )}
              </div>

              {/* Subtle underline indicator strictly under the active next prayer */}
              <div
                aria-hidden="true"
                className={`h-[2px] w-6 rounded-full mt-0.5 transition-opacity ${
                  item.isNext
                    ? ambience === 'amber'
                      ? 'bg-amber-300/85 opacity-100'
                      : 'bg-amber-400/80 opacity-100'
                    : 'opacity-0'
                }`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
