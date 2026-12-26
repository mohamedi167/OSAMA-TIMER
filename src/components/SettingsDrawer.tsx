import { useMemo, useRef, useState } from 'react';
import {
  Bell,
  CloudRain,
  CloudSnow,
  Flame,
  LocateFixed,
  MoonStar,
  Play,
  Search,
  Trash2,
  Upload,
  Volume2,
  Waves,
  X,
  XCircle,
} from 'lucide-react';
import {
  ADHAN_PRAYER_LABELS,
  ADHAN_VOICES,
  AMBIENT_SOUNDS,
  CALCULATION_METHODS,
  CITY_PRESETS,
} from '../data/cities';
import type {
  AdhanPrayerKey,
  AdhanVoiceId,
  AmbientSoundId,
  CalculationMethodId,
  ClockSettings,
} from '../types';

interface SettingsDrawerProps {
  open: boolean;
  settings: ClockSettings;
  locationStatus: string | null;
  isLocating: boolean;
  onClose: () => void;
  onUpdate: (patch: Partial<ClockSettings>) => void;
  onDetectLocation: () => void;
  onUploadCustomAudio: (file: File) => Promise<void>;
  onClearCustomAudio: () => Promise<void>;
  onTestAdhan: () => void;
  onRequestNotifications: () => Promise<void>;
}

const ADHAN_PRAYER_ORDER: AdhanPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function SettingsDrawer({
  open,
  settings,
  locationStatus,
  isLocating,
  onClose,
  onUpdate,
  onDetectLocation,
  onUploadCustomAudio,
  onClearCustomAudio,
  onTestAdhan,
  onRequestNotifications,
}: SettingsDrawerProps) {
  const [cityQuery, setCityQuery] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return CITY_PRESETS;
    return CITY_PRESETS.filter(
      (c) =>
        c.nameAr.toLowerCase().includes(q) ||
        c.countryAr.toLowerCase().includes(q)
    );
  }, [cityQuery]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('audio/')) {
      setUploadError('يرجى اختيار ملف صوتي (MP3 أو WAV أو M4A).');
      return;
    }
    try {
      await onUploadCustomAudio(file);
    } catch {
      setUploadError('تعذر حفظ الملف الصوتي على جهازك.');
    }
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات الساعة والأذان"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Slide-over panel (anchored to left edge in RTL via justify-end) */}
      <aside className="relative z-10 w-full max-w-md h-full bg-[#111111] text-neutral-100 border-r border-white/10 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 shrink-0">
          <h2 className="text-lg font-semibold tracking-tight">الإعدادات والموقع</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإعدادات"
            className="p-2 -m-2 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto drawer-scroll px-6 py-6 space-y-8">
          {/* 1. Location Section */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-neutral-200">المدينة والموقع</h3>
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={isLocating}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LocateFixed className="w-3.5 h-3.5" />
                <span>{isLocating ? 'جاري التحديد...' : 'تحديد موقعي تلقائياً'}</span>
              </button>
            </div>

            {locationStatus && (
              <p className="text-xs text-amber-200/80">{locationStatus}</p>
            )}

            <div className="relative">
              <Search className="w-4 h-4 text-neutral-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder="ابحث عن مدينتك..."
                className="w-full pr-9 pl-3 py-2.5 text-sm rounded-lg bg-[#191919] border border-white/10 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-amber-400/60 transition-colors"
              />
            </div>

            <div className="max-h-44 overflow-y-auto drawer-scroll rounded-lg border border-white/10 bg-[#151515] divide-y divide-white/5">
              {filteredCities.map((city) => {
                const isSelected = !settings.customLocation && settings.cityId === city.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() =>
                      onUpdate({
                        cityId: city.id,
                        customLocation: null,
                        calculationMethod: city.method,
                      })
                    }
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm text-right transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/15 text-amber-300 font-semibold'
                        : 'text-neutral-300 hover:bg-white/5'
                    }`}
                  >
                    <span>{city.nameAr}</span>
                    <span className="text-xs text-neutral-500">{city.countryAr}</span>
                  </button>
                );
              })}
              {filteredCities.length === 0 && (
                <p className="px-3.5 py-4 text-xs text-neutral-500 text-center">
                  لا توجد مدينة مطابقة — يمكنك استخدام تحديد الموقع تلقائياً.
                </p>
              )}
            </div>
          </section>

          <hr className="border-white/10" />

          {/* 2. Clock Display Settings */}
          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-neutral-200">مظهر الساعة</h3>

            {/* 12h / 24h */}
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-neutral-400">نظام الوقت</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#191919]">
                <button
                  type="button"
                  onClick={() => onUpdate({ is24Hour: false })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    !settings.is24Hour
                      ? 'bg-[#2a2a2a] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  12 ساعة
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate({ is24Hour: true })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    settings.is24Hour
                      ? 'bg-[#2a2a2a] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  24 ساعة
                </button>
              </div>
            </div>

            {/* Seconds visibility */}
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-neutral-400">إظهار الثواني</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showSeconds}
                onClick={() => onUpdate({ showSeconds: !settings.showSeconds })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  settings.showSeconds ? 'bg-amber-500' : 'bg-white/15'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                    settings.showSeconds ? '-translate-x-6' : '-translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Ambience */}
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-neutral-400">الإضاءة الخلفية</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#191919]">
                <button
                  type="button"
                  onClick={() => onUpdate({ ambience: 'classic' })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    settings.ambience === 'classic'
                      ? 'bg-[#2a2a2a] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  أسود كلاسيكي
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate({ ambience: 'amber' })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    settings.ambience === 'amber'
                      ? 'bg-amber-500/25 text-amber-200'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  وهج دافئ
                </button>
              </div>
            </div>

            {/* Digit style */}
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-neutral-400">شكل الأرقام</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#191919]">
                <button
                  type="button"
                  onClick={() => onUpdate({ digitStyle: 'en' })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    settings.digitStyle === 'en'
                      ? 'bg-[#2a2a2a] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  123456
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate({ digitStyle: 'ar' })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    settings.digitStyle === 'ar'
                      ? 'bg-[#2a2a2a] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  ١٢٣٤٥٦
                </button>
              </div>
            </div>

            {/* Auto-fade controls */}
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-neutral-400">إخفاء الأزرار تلقائياً عند السكون</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoFadeControls}
                onClick={() => onUpdate({ autoFadeControls: !settings.autoFadeControls })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  settings.autoFadeControls ? 'bg-amber-500' : 'bg-white/15'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                    settings.autoFadeControls ? '-translate-x-6' : '-translate-x-1'
                  }`}
                />
              </button>
            </div>
          </section>

          <hr className="border-white/10" />

          {/* 3. Ambient Sounds & Visual Backdrops */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-neutral-200">أصوات وأجواء الخلفية</h3>
              {settings.ambientSound !== 'none' && (
                <button
                  type="button"
                  onClick={() => onUpdate({ ambientMuted: !settings.ambientMuted })}
                  className="text-xs text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
                >
                  {settings.ambientMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {AMBIENT_SOUNDS.map((sound) => {
                const active = settings.ambientSound === sound.id;
                const Icon =
                  sound.id === 'rain'
                    ? CloudRain
                    : sound.id === 'fire'
                    ? Flame
                    : sound.id === 'snow'
                    ? CloudSnow
                    : sound.id === 'ocean'
                    ? Waves
                    : sound.id === 'night'
                    ? MoonStar
                    : XCircle;
                return (
                  <button
                    key={sound.id}
                    type="button"
                    onClick={() =>
                      onUpdate({
                        ambientSound: sound.id as AmbientSoundId,
                        ambientMuted: false,
                      })
                    }
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-right transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                        : 'bg-[#171717] border-white/5 text-neutral-300 hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-tight">{sound.labelAr}</div>
                      <div className="text-[10px] text-neutral-500 truncate mt-0.5">
                        {sound.subtitleAr}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {settings.ambientSound !== 'none' && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs text-neutral-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5" />
                    مستوى صوت الخلفية
                  </span>
                  <span className="tabular-nums">
                    {settings.ambientMuted ? 'مكتوم' : `${Math.round(settings.ambientVolume * 100)}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={settings.ambientVolume}
                  onChange={(e) =>
                    onUpdate({ ambientVolume: Number(e.target.value), ambientMuted: false })
                  }
                  className="w-full clean-range"
                />
              </div>
            )}
          </section>

          <hr className="border-white/10" />

          {/* 4. Adhan Audio & Prayers */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-neutral-200">الأذان والتنبيهات</h3>
              <button
                type="button"
                role="switch"
                aria-checked={settings.adhanEnabled}
                onClick={() => onUpdate({ adhanEnabled: !settings.adhanEnabled })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  settings.adhanEnabled ? 'bg-amber-500' : 'bg-white/15'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                    settings.adhanEnabled ? '-translate-x-6' : '-translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Volume slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5" />
                  مستوى الصوت
                </span>
                <span className="tabular-nums">{Math.round(settings.volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={settings.volume}
                onChange={(e) => onUpdate({ volume: Number(e.target.value) })}
                className="w-full clean-range"
              />
            </div>

            {/* Voice selection */}
            <div className="space-y-2">
              <span className="text-xs text-neutral-400">صوت الأذان</span>
              <div className="space-y-1.5">
                {ADHAN_VOICES.map((voice) => {
                  const active = settings.adhanVoice === voice.id;
                  return (
                    <button
                      key={voice.id}
                      type="button"
                      onClick={() => onUpdate({ adhanVoice: voice.id as AdhanVoiceId })}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-right transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/12 border-amber-400/50 text-amber-200'
                          : 'bg-[#171717] border-white/5 text-neutral-300 hover:bg-white/5'
                      }`}
                    >
                      <span className="text-sm font-medium">{voice.labelAr}</span>
                      <span className="text-xs text-neutral-500">
                        {voice.id === 'custom' && settings.customAudioName
                          ? settings.customAudioName
                          : voice.subtitleAr}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Upload custom MP3 */}
              <div className="pt-1 flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-white/10 bg-[#191919] text-neutral-200 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>رفع ملف أذان من جهازك</span>
                </button>
                {settings.customAudioName && (
                  <button
                    type="button"
                    onClick={() => void onClearCustomAudio()}
                    aria-label="حذف الملف الصوتي الخاص"
                    className="p-2 rounded-lg border border-white/10 text-neutral-400 hover:text-red-400 hover:border-red-400/30 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}
            </div>

            {/* Per-prayer toggles */}
            <div className="space-y-2 pt-1">
              <span className="text-xs text-neutral-400">تشغيل الأذان عند الصلوات</span>
              <div className="grid grid-cols-5 gap-1.5">
                {ADHAN_PRAYER_ORDER.map((key) => {
                  const enabled = settings.enabledPrayers[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        onUpdate({
                          enabledPrayers: {
                            ...settings.enabledPrayers,
                            [key]: !enabled,
                          },
                        })
                      }
                      className={`py-2 px-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        enabled
                          ? 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                          : 'bg-[#171717] border-white/5 text-neutral-500 hover:text-neutral-300'
                      }`}
                    >
                      {ADHAN_PRAYER_LABELS[key]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notifications & Test Adhan buttons */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={onTestAdhan}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-amber-500 text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>تجربة الأذان الآن</span>
              </button>
              <button
                type="button"
                onClick={() => void onRequestNotifications()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border border-white/10 bg-[#191919] text-neutral-200 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{settings.notificationsEnabled ? 'الإشعارات مفعّلة' : 'تفعيل الإشعارات'}</span>
              </button>
            </div>
          </section>

          <hr className="border-white/10" />

          {/* 4. Prayer Calculation Method */}
          <section className="space-y-3.5 pb-4">
            <h3 className="text-sm font-semibold text-neutral-200">طريقة الحساب والمذهب</h3>

            <div className="space-y-1.5">
              <label htmlFor="calc-method" className="text-xs text-neutral-400">
                الهيئة الفلكية
              </label>
              <select
                id="calc-method"
                value={settings.calculationMethod}
                onChange={(e) =>
                  onUpdate({ calculationMethod: e.target.value as CalculationMethodId })
                }
                className="w-full px-3 py-2.5 text-sm rounded-lg bg-[#191919] border border-white/10 text-neutral-100 focus:outline-none focus:border-amber-400/60"
              >
                {CALCULATION_METHODS.map((m) => (
                  <option key={m.id} value={m.id} className="bg-[#191919] text-neutral-100">
                    {m.labelAr}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-4 pt-1">
              <span className="text-sm text-neutral-400">مذهب صلاة العصر</span>
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#191919]">
                <button
                  type="button"
                  onClick={() => onUpdate({ madhab: 'Shafi' })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    settings.madhab === 'Shafi'
                      ? 'bg-[#2a2a2a] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  الجمهور
                </button>
                <button
                  type="button"
                  onClick={() => onUpdate({ madhab: 'Hanafi' })}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    settings.madhab === 'Hanafi'
                      ? 'bg-[#2a2a2a] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  الحنفي
                </button>
              </div>
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
}
