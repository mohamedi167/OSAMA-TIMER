import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MapPin,
  Maximize2,
  Minimize2,
  Moon,
  SlidersHorizontal,
  SunMedium,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AdhanOverlay } from './components/AdhanOverlay';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { AmbientSwitcher } from './components/AmbientSwitcher';
import { FlipDigitCard } from './components/FlipDigitCard';
import { PrayerTimeline } from './components/PrayerTimeline';
import { SettingsDrawer } from './components/SettingsDrawer';
import {
  adhanAudio,
  clearCustomAudioFile,
  saveCustomAudioFile,
} from './utils/adhanAudio';
import { ambientAudio } from './utils/ambientAudio';
import {
  computePrayerSchedule,
  formatDatesAr,
  formatDigits,
  formatPrayerTime,
  getPrayerDayKey,
  pad2,
  resolveLocation,
} from './utils/prayerService';
import type { AdhanPrayerKey, ClockSettings, PrayerKey } from './types';

const STORAGE_KEY = 'adhan_flip_clock_settings_v1';
const PLAYED_KEY = 'adhan_flip_clock_played_v1';

const DEFAULT_SETTINGS: ClockSettings = {
  cityId: 'cairo',
  customLocation: null,
  calculationMethod: 'Egyptian',
  madhab: 'Shafi',
  is24Hour: false,
  digitStyle: 'en',
  ambience: 'classic',
  showSeconds: true,
  adhanEnabled: true,
  adhanVoice: 'makkah',
  customAudioName: null,
  volume: 0.85,
  enabledPrayers: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  notificationsEnabled: false,
  autoFadeControls: true,
  ambientSound: 'none',
  ambientVolume: 0.55,
  ambientMuted: false,
};

function loadInitialSettings(): ClockSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ClockSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      enabledPrayers: {
        ...DEFAULT_SETTINGS.enabledPrayers,
        ...(parsed.enabledPrayers ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface ActiveAdhan {
  prayerKey: PrayerKey;
  prayerNameAr: string;
  formattedTime: string;
  isTest: boolean;
  fallbackUsed: boolean;
}

export default function App() {
  const [settings, setSettings] = useState<ClockSettings>(loadInitialSettings);
  const [now, setNow] = useState<Date>(() => new Date());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsIdle, setControlsIdle] = useState(false);
  const [activeAdhan, setActiveAdhan] = useState<ActiveAdhan | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const idleTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const playedKeysRef = useRef<Set<string>>(new Set());

  // Load previously triggered prayer keys for today so reloads don't replay Adhan
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PLAYED_KEY);
      if (raw) {
        const arr = JSON.parse(raw) as string[];
        if (Array.isArray(arr)) {
          playedKeysRef.current = new Set(arr.slice(-20));
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Persist settings
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Sync live volume to Adhan audio controller
  useEffect(() => {
    adhanAudio.setVolume(settings.volume);
  }, [settings.volume]);

  // Sync ambient soundscape playback, volume, and mute
  useEffect(() => {
    ambientAudio.start(
      settings.ambientSound,
      settings.ambientVolume,
      settings.ambientMuted
    );
  }, [settings.ambientSound]);

  useEffect(() => {
    ambientAudio.setVolume(settings.ambientVolume);
  }, [settings.ambientVolume]);

  useEffect(() => {
    ambientAudio.setMuted(settings.ambientMuted);
  }, [settings.ambientMuted]);

  // Duck ambient background sound gently while Adhan is playing
  useEffect(() => {
    ambientAudio.setDucked(Boolean(activeAdhan));
  }, [activeAdhan]);

  // Resume Web Audio on first user interaction after reload if an ambient sound was saved
  useEffect(() => {
    const resume = () => ambientAudio.resumeIfNeeded();
    window.addEventListener('pointerdown', resume, { passive: true });
    window.addEventListener('keydown', resume, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('keydown', resume);
    };
  }, []);

  // Stop ambient audio on unmount
  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  // Accurate second-aligned clock ticker
  useEffect(() => {
    let timeoutId: number;
    const tick = () => {
      const current = new Date();
      setNow(current);
      const msToNextSecond = 1000 - current.getMilliseconds();
      timeoutId = window.setTimeout(tick, Math.max(20, msToNextSecond + 5));
    };
    tick();
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Fullscreen status tracking
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Auto-fade quiet chrome when idle (true Fliqlo desk-clock feel)
  useEffect(() => {
    if (!settings.autoFadeControls || settingsOpen || activeAdhan) {
      setControlsIdle(false);
      return;
    }

    const resetIdle = () => {
      setControlsIdle(false);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        setControlsIdle(true);
      }, 4500);
    };

    resetIdle();
    const events = ['mousemove', 'mousedown', 'touchstart', 'keydown'];
    events.forEach((evt) => window.addEventListener(evt, resetIdle, { passive: true }));

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, resetIdle));
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [settings.autoFadeControls, settingsOpen, activeAdhan]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const updateSettings = useCallback((patch: Partial<ClockSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const location = useMemo(() => resolveLocation(settings), [settings]);

  const schedule = useMemo(
    () => computePrayerSchedule(now, settings),
    [now, settings]
  );

  const dates = useMemo(
    () => formatDatesAr(now, settings.digitStyle),
    [now.toDateString(), settings.digitStyle]
  );

  const stopAdhan = useCallback(() => {
    adhanAudio.stop();
    setActiveAdhan(null);
  }, []);

  const triggerAdhan = useCallback(
    async (
      prayerKey: PrayerKey,
      prayerNameAr: string,
      prayerTime: Date,
      isTest: boolean
    ) => {
      const { timeText, period } = formatPrayerTime(
        prayerTime,
        settings.is24Hour,
        settings.digitStyle
      );
      const formattedTime = period ? `${timeText} ${period}` : timeText;

      setActiveAdhan({
        prayerKey,
        prayerNameAr,
        formattedTime,
        isTest,
        fallbackUsed: false,
      });

      if (!isTest && settings.notificationsEnabled && 'Notification' in window) {
        if (Notification.permission === 'granted') {
          try {
            new Notification(`حان الآن موعد أذان ${prayerNameAr}`, {
              body: `${location.nameAr} · ${formattedTime}`,
              dir: 'rtl',
              lang: 'ar',
            });
          } catch {
            // ignore
          }
        }
      }

      const result = await adhanAudio.play(settings.adhanVoice, settings.volume, () => {
        setActiveAdhan(null);
      });

      if (result.fallbackUsed) {
        setActiveAdhan((prev) => (prev ? { ...prev, fallbackUsed: true } : null));
      }
    },
    [
      location.nameAr,
      settings.adhanVoice,
      settings.digitStyle,
      settings.is24Hour,
      settings.notificationsEnabled,
      settings.volume,
    ]
  );

  // Automatic precision Adhan trigger
  useEffect(() => {
    if (!settings.adhanEnabled || activeAdhan) return;
    const nowMs = now.getTime();

    for (const item of schedule.items) {
      if (!item.isAdhan) continue;
      const adhanKey = item.key as AdhanPrayerKey;
      if (!settings.enabledPrayers[adhanKey]) continue;

      const diffMs = nowMs - item.time.getTime();
      if (diffMs >= 0 && diffMs < 60_000) {
        const dayKey = getPrayerDayKey(now, item.key);
        if (!playedKeysRef.current.has(dayKey)) {
          playedKeysRef.current.add(dayKey);
          try {
            window.localStorage.setItem(
              PLAYED_KEY,
              JSON.stringify(Array.from(playedKeysRef.current).slice(-20))
            );
          } catch {
            // ignore
          }
          void triggerAdhan(item.key, item.nameAr, item.time, false);
          break;
        }
      }
    }
  }, [now, schedule.items, settings.adhanEnabled, settings.enabledPrayers, activeAdhan, triggerAdhan]);

  const handleToggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('تعذر تفعيل وضع ملء الشاشة في هذا المتصفح.');
    }
  };

  const handleTogglePrayerAdhan = (key: AdhanPrayerKey) => {
    const nextEnabled = !settings.enabledPrayers[key];
    updateSettings({
      enabledPrayers: {
        ...settings.enabledPrayers,
        [key]: nextEnabled,
      },
    });
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('متصفحك لا يدعم تحديد الموقع الجغرافي.');
      return;
    }

    setIsLocating(true);
    setLocationStatus('جاري تحديد موقعك بدقة...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        updateSettings({
          customLocation: {
            nameAr: 'موقعي الحالي',
            lat: Number(latitude.toFixed(4)),
            lng: Number(longitude.toFixed(4)),
          },
        });
        setLocationStatus(
          `تم تحديد الموقع بنجاح (${latitude.toFixed(2)}، ${longitude.toFixed(2)})`
        );
        setIsLocating(false);
        showToast('تم تحديث مواقيت الصلاة حسب موقعك الحالي.');
      },
      () => {
        setLocationStatus('لم يتم السماح بالوصول للموقع — يمكنك اختيار مدينتك يدوياً.');
        setIsLocating(false);
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const handleUploadCustomAudio = async (file: File) => {
    await saveCustomAudioFile(file);
    updateSettings({
      adhanVoice: 'custom',
      customAudioName: file.name,
    });
    showToast('تم حفظ ملف الأذان الخاص بك.');
  };

  const handleClearCustomAudio = async () => {
    await clearCustomAudioFile();
    updateSettings({
      adhanVoice: settings.adhanVoice === 'custom' ? 'makkah' : settings.adhanVoice,
      customAudioName: null,
    });
    showToast('تم حذف الملف الصوتي الخاص.');
  };

  const handleRequestNotifications = async () => {
    if (!('Notification' in window)) {
      showToast('متصفحك لا يدعم إشعارات سطح المكتب.');
      return;
    }

    if (Notification.permission === 'granted') {
      updateSettings({ notificationsEnabled: !settings.notificationsEnabled });
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      updateSettings({ notificationsEnabled: true });
      showToast('تم تفعيل إشعارات مواقيت الصلاة.');
    } else {
      updateSettings({ notificationsEnabled: false });
      showToast('تم رفض إذن الإشعارات من المتصفح.');
    }
  };

  const handleTestAdhan = () => {
    setSettingsOpen(false);
    const next = schedule.nextPrayer;
    void triggerAdhan(next.key, next.nameAr, now, true);
  };

  // Compute flip clock display values
  const hours24 = now.getHours();
  const displayHour = settings.is24Hour ? hours24 : hours24 % 12 || 12;
  const periodLabel = settings.is24Hour
    ? undefined
    : settings.digitStyle === 'ar'
    ? hours24 >= 12
      ? 'م'
      : 'ص'
    : hours24 >= 12
    ? 'PM'
    : 'AM';

  const hoursText = formatDigits(pad2(displayHour), settings.digitStyle);
  const minutesText = formatDigits(pad2(now.getMinutes()), settings.digitStyle);
  const secondsText = formatDigits(pad2(now.getSeconds()), settings.digitStyle);

  const isAmber = settings.ambience === 'amber';
  const isFire = settings.ambientSound === 'fire';

  return (
    <div className="min-h-screen w-full flex flex-col justify-between relative overflow-hidden bg-black">
      {/* Dynamic Atmospheric Background (Rain, Burning Firewood, Falling Snow, Ocean, Night) */}
      <AmbientBackdrop sound={settings.ambientSound} ambience={settings.ambience} />

      {/* Top quiet header bar */}
      <header
        className={`relative z-20 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-5 sm:pt-7 pb-2 flex items-center justify-between gap-4 transition-opacity duration-500 ${
          controlsIdle ? 'opacity-15' : 'opacity-100'
        }`}
      >
        {/* Right side: City & Arabic Date (unboxed clean metadata) */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm min-w-0">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className={`inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 rounded ${
              isAmber
                ? 'text-amber-200/85 hover:text-amber-100'
                : 'text-neutral-300 hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 opacity-80" strokeWidth={1.8} />
            <span>{location.nameAr}</span>
          </button>

          <span
            aria-hidden="true"
            className={`hidden sm:inline ${isAmber ? 'text-amber-100/25' : 'text-neutral-700'}`}
          >
            ·
          </span>

          <span
            className={`hidden sm:inline whitespace-nowrap ${
              isAmber ? 'text-amber-100/50' : 'text-neutral-500'
            }`}
          >
            {dates.weekday}
            {dates.hijri ? ` · ${dates.hijri}` : ''}
          </span>
        </div>

        {/* Left side: Minimal action buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => updateSettings({ ambience: isAmber ? 'classic' : 'amber' })}
            title={isAmber ? 'وضع أسود كلاسيكي' : 'وضع وهج دافئ'}
            aria-label={isAmber ? 'تبديل إلى الوضع الأسود الكلاسيكي' : 'تبديل إلى الوهج الدافئ'}
            className={`p-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
              isAmber
                ? 'text-amber-300 hover:bg-amber-400/10'
                : 'text-neutral-400 hover:text-neutral-100 hover:bg-white/5'
            }`}
          >
            {isAmber ? <SunMedium className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ adhanEnabled: !settings.adhanEnabled })}
            title={settings.adhanEnabled ? 'كتم الأذان التلقائي' : 'تفعيل الأذان التلقائي'}
            aria-label={settings.adhanEnabled ? 'كتم الأذان التلقائي' : 'تفعيل الأذان التلقائي'}
            className={`p-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
              settings.adhanEnabled
                ? isAmber
                  ? 'text-amber-200/80 hover:bg-amber-400/10'
                  : 'text-neutral-300 hover:bg-white/5'
                : 'text-neutral-600 hover:text-neutral-300 hover:bg-white/5'
            }`}
          >
            {settings.adhanEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleToggleFullscreen()}
            title={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
            aria-label={isFullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}
            className={`hidden sm:inline-flex p-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
              isAmber
                ? 'text-amber-200/70 hover:text-amber-100 hover:bg-amber-400/10'
                : 'text-neutral-400 hover:text-neutral-100 hover:bg-white/5'
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="الإعدادات"
            aria-label="فتح الإعدادات"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400 ${
              isAmber
                ? 'text-amber-100/85 hover:text-amber-50 hover:bg-amber-400/10'
                : 'text-neutral-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>الإعدادات</span>
          </button>
        </div>
      </header>

      {/* Center Stage: Authentic Split-Flap Hours · Minutes · Seconds Clock */}
      <main className="relative z-10 flex-1 w-full flex flex-col items-center justify-center px-3 sm:px-6 py-4 sm:py-6">
        <div
          dir="ltr"
          aria-live="off"
          aria-label={`الوقت الآن ${hoursText}:${minutesText}${settings.showSeconds ? `:${secondsText}` : ''}`}
          className={`flex items-center justify-center ${
            settings.showSeconds ? 'gap-2.5 sm:gap-5 lg:gap-7' : 'gap-4 sm:gap-8 lg:gap-10'
          }`}
        >
          <FlipDigitCard
            value={hoursText}
            labelAr="ساعات"
            periodBadge={periodLabel}
            ambience={isFire ? 'amber' : settings.ambience}
            compact={settings.showSeconds}
          />
          <FlipDigitCard
            value={minutesText}
            labelAr="دقائق"
            ambience={isFire ? 'amber' : settings.ambience}
            compact={settings.showSeconds}
          />
          {settings.showSeconds && (
            <FlipDigitCard
              value={secondsText}
              labelAr="ثواني"
              ambience={isFire ? 'amber' : settings.ambience}
              compact
            />
          )}
        </div>

        {/* Mobile-only quiet Hijri date right beneath clock */}
        <p
          className={`sm:hidden mt-4 text-xs text-center ${
            isAmber || isFire ? 'text-amber-100/55' : 'text-neutral-500'
          }`}
        >
          {dates.weekday}
          {dates.hijri ? ` · ${dates.hijri}` : ''}
        </p>

        {/* Quick 1-click Ambient Background & Soundscape Selector */}
        <div
          className={`mt-5 sm:mt-7 transition-opacity duration-500 ${
            controlsIdle ? 'opacity-20 hover:opacity-100' : 'opacity-100'
          }`}
        >
          <AmbientSwitcher
            activeSound={settings.ambientSound}
            volume={settings.ambientVolume}
            muted={settings.ambientMuted}
            onSelect={(id) =>
              updateSettings({ ambientSound: id, ambientMuted: false })
            }
            onVolumeChange={(v) =>
              updateSettings({ ambientVolume: v, ambientMuted: false })
            }
            onToggleMute={() =>
              updateSettings({ ambientMuted: !settings.ambientMuted })
            }
          />
        </div>
      </main>

      {/* Bottom Whisper-Quiet Prayer Times & Countdown Strip */}
      <footer
        className={`relative z-10 w-full pt-1 transition-all duration-500 ${
          isFire ? 'pb-44 sm:pb-52 lg:pb-56' : 'pb-6 sm:pb-9'
        } ${controlsIdle ? 'opacity-55' : 'opacity-100'}`}
      >
        <PrayerTimeline
          schedule={schedule}
          is24Hour={settings.is24Hour}
          digitStyle={settings.digitStyle}
          ambience={isFire ? 'amber' : settings.ambience}
          adhanEnabled={settings.adhanEnabled}
          enabledPrayers={settings.enabledPrayers}
          onTogglePrayerAdhan={handleTogglePrayerAdhan}
        />

        {/* Quiet discrete Gregorian date & test trigger line */}
        <div
          className={`mt-4 flex items-center justify-center gap-3 text-[11px] transition-opacity duration-500 ${
            controlsIdle ? 'opacity-0 pointer-events-none' : 'opacity-100'
          } ${isAmber || isFire ? 'text-amber-100/50' : 'text-neutral-500'}`}
        >
          <span>{dates.gregorian}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={handleTestAdhan}
            className="hover:text-amber-300 transition-colors cursor-pointer underline-offset-4 hover:underline whitespace-nowrap"
          >
            تجربة الأذان
          </button>
        </div>
      </footer>

      {/* Subtle transient feedback toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[#1c1c1c] border border-white/10 text-xs text-neutral-100 shadow-xl animate-gentle-fade whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Slide-over Settings Drawer */}
      <SettingsDrawer
        open={settingsOpen}
        settings={settings}
        locationStatus={locationStatus}
        isLocating={isLocating}
        onClose={() => setSettingsOpen(false)}
        onUpdate={updateSettings}
        onDetectLocation={handleDetectLocation}
        onUploadCustomAudio={handleUploadCustomAudio}
        onClearCustomAudio={handleClearCustomAudio}
        onTestAdhan={handleTestAdhan}
        onRequestNotifications={handleRequestNotifications}
      />

      {/* Active Adhan Call-to-Prayer Overlay */}
      {activeAdhan && (
        <AdhanOverlay
          prayerKey={activeAdhan.prayerKey}
          prayerNameAr={activeAdhan.prayerNameAr}
          formattedTime={activeAdhan.formattedTime}
          isTest={activeAdhan.isTest}
          fallbackUsed={activeAdhan.fallbackUsed}
          onStop={stopAdhan}
        />
      )}
    </div>
  );
}
