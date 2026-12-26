import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';
import { CITY_PRESETS } from '../data/cities';
import type {
  CalculationMethodId,
  ClockSettings,
  DigitStyle,
  MadhabId,
  PrayerKey,
  PrayerSchedule,
  PrayerScheduleItem,
} from '../types';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function formatDigits(value: string | number, style: DigitStyle): string {
  const str = String(value);
  if (style === 'en') return str;
  return str.replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

export function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0');
}

function resolveCalculationMethod(id: CalculationMethodId) {
  switch (id) {
    case 'Egyptian':
      return CalculationMethod.Egyptian();
    case 'UmmAlQura':
      return CalculationMethod.UmmAlQura();
    case 'MuslimWorldLeague':
      return CalculationMethod.MuslimWorldLeague();
    case 'Dubai':
      return CalculationMethod.Dubai();
    case 'Kuwait':
      return CalculationMethod.Kuwait();
    case 'Qatar':
      return CalculationMethod.Qatar();
    case 'NorthAmerica':
      return CalculationMethod.NorthAmerica();
    case 'Karachi':
      return CalculationMethod.Karachi();
    default:
      return CalculationMethod.Egyptian();
  }
}

function resolveMadhab(madhab: MadhabId) {
  return madhab === 'Hanafi' ? Madhab.Hanafi : Madhab.Shafi;
}

export function resolveLocation(settings: ClockSettings): {
  nameAr: string;
  lat: number;
  lng: number;
} {
  if (settings.customLocation) {
    return settings.customLocation;
  }
  const preset = CITY_PRESETS.find((c) => c.id === settings.cityId) ?? CITY_PRESETS[0];
  return {
    nameAr: preset.nameAr,
    lat: preset.lat,
    lng: preset.lng,
  };
}

const PRAYER_NAMES: Record<PrayerKey, string> = {
  fajr: 'الفجر',
  sunrise: 'الشروق',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

export function computePrayerSchedule(now: Date, settings: ClockSettings): PrayerSchedule {
  const location = resolveLocation(settings);
  const coordinates = new Coordinates(location.lat, location.lng);
  const params = resolveCalculationMethod(settings.calculationMethod);
  params.madhab = resolveMadhab(settings.madhab);

  const todayTimes = new PrayerTimes(coordinates, now, params);

  const rawItems: { key: PrayerKey; time: Date; isAdhan: boolean }[] = [
    { key: 'fajr', time: todayTimes.fajr, isAdhan: true },
    { key: 'sunrise', time: todayTimes.sunrise, isAdhan: false },
    { key: 'dhuhr', time: todayTimes.dhuhr, isAdhan: true },
    { key: 'asr', time: todayTimes.asr, isAdhan: true },
    { key: 'maghrib', time: todayTimes.maghrib, isAdhan: true },
    { key: 'isha', time: todayTimes.isha, isAdhan: true },
  ];

  const nowMs = now.getTime();
  // Next adhan prayer (skipping sunrise for next adhan focus, or show sunrise if before sunrise)
  let nextIdx = rawItems.findIndex((item) => item.isAdhan && item.time.getTime() > nowMs);

  let nextPrayer: PrayerScheduleItem;
  if (nextIdx === -1) {
    // After Isha — next prayer is tomorrow's Fajr
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
    nextPrayer = {
      key: 'fajr',
      nameAr: PRAYER_NAMES.fajr,
      time: tomorrowTimes.fajr,
      isAdhan: true,
      isNext: true,
      isPassed: false,
    };
  } else {
    nextPrayer = {
      key: rawItems[nextIdx].key,
      nameAr: PRAYER_NAMES[rawItems[nextIdx].key],
      time: rawItems[nextIdx].time,
      isAdhan: true,
      isNext: true,
      isPassed: false,
    };
  }

  const items: PrayerScheduleItem[] = rawItems.map((item, idx) => ({
    key: item.key,
    nameAr: PRAYER_NAMES[item.key],
    time: item.time,
    isAdhan: item.isAdhan,
    isNext: nextIdx === idx,
    isPassed: item.time.getTime() <= nowMs,
  }));

  const remainingMs = Math.max(0, nextPrayer.time.getTime() - nowMs);

  return {
    items,
    nextPrayer,
    remainingMs,
  };
}

export function formatPrayerTime(
  date: Date,
  is24Hour: boolean,
  digitStyle: DigitStyle
): { timeText: string; period?: string } {
  const hours24 = date.getHours();
  const minutes = date.getMinutes();

  if (is24Hour) {
    return {
      timeText: formatDigits(`${pad2(hours24)}:${pad2(minutes)}`, digitStyle),
    };
  }

  const period = hours24 >= 12 ? 'م' : 'ص';
  const hours12 = hours24 % 12 || 12;
  return {
    timeText: formatDigits(`${hours12}:${pad2(minutes)}`, digitStyle),
    period,
  };
}

export function formatCountdown(remainingMs: number, digitStyle: DigitStyle): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return formatDigits(`${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`, digitStyle);
}

export function formatDatesAr(date: Date, digitStyle: DigitStyle): {
  hijri: string;
  gregorian: string;
  weekday: string;
} {
  let weekday = '';
  let gregorian = '';
  let hijri = '';

  try {
    weekday = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(date);
    gregorian = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    weekday = '';
    gregorian = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  }

  try {
    hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    hijri = '';
  }

  return {
    weekday,
    gregorian: formatDigits(gregorian, digitStyle),
    hijri: formatDigits(hijri, digitStyle),
  };
}

export function getPrayerDayKey(date: Date, key: PrayerKey): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}-${key}`;
}
