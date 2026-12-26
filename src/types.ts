export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type AdhanPrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type CalculationMethodId =
  | 'Egyptian'
  | 'UmmAlQura'
  | 'MuslimWorldLeague'
  | 'Dubai'
  | 'Kuwait'
  | 'Qatar'
  | 'NorthAmerica'
  | 'Karachi';

export type MadhabId = 'Shafi' | 'Hanafi';

export type AmbienceTheme = 'classic' | 'amber';

export type DigitStyle = 'en' | 'ar';

export type AdhanVoiceId = 'makkah' | 'madinah' | 'cairo' | 'aqsa' | 'chime' | 'custom';

export type AmbientSoundId = 'none' | 'rain' | 'fire' | 'snow' | 'ocean' | 'night';

export interface CityPreset {
  id: string;
  nameAr: string;
  countryAr: string;
  lat: number;
  lng: number;
  method: CalculationMethodId;
  timezone?: string;
}

export interface ClockSettings {
  cityId: string;
  customLocation: {
    nameAr: string;
    lat: number;
    lng: number;
  } | null;
  calculationMethod: CalculationMethodId;
  madhab: MadhabId;
  is24Hour: boolean;
  digitStyle: DigitStyle;
  ambience: AmbienceTheme;
  showSeconds: boolean;
  adhanEnabled: boolean;
  adhanVoice: AdhanVoiceId;
  customAudioName: string | null;
  volume: number;
  enabledPrayers: Record<AdhanPrayerKey, boolean>;
  notificationsEnabled: boolean;
  autoFadeControls: boolean;
  ambientSound: AmbientSoundId;
  ambientVolume: number;
  ambientMuted: boolean;
}

export interface PrayerScheduleItem {
  key: PrayerKey;
  nameAr: string;
  time: Date;
  isAdhan: boolean;
  isNext: boolean;
  isPassed: boolean;
}

export interface PrayerSchedule {
  items: PrayerScheduleItem[];
  nextPrayer: PrayerScheduleItem;
  remainingMs: number;
}
