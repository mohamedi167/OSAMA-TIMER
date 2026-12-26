import type {
  AdhanPrayerKey,
  AdhanVoiceId,
  AmbientSoundId,
  CalculationMethodId,
  CityPreset,
} from '../types';

export const CITY_PRESETS: CityPreset[] = [
  { id: 'cairo', nameAr: 'القاهرة', countryAr: 'مصر', lat: 30.0444, lng: 31.2357, method: 'Egyptian' },
  { id: 'alexandria', nameAr: 'الإسكندرية', countryAr: 'مصر', lat: 31.2001, lng: 29.9187, method: 'Egyptian' },
  { id: 'giza', nameAr: 'الجيزة', countryAr: 'مصر', lat: 30.0131, lng: 31.2089, method: 'Egyptian' },
  { id: 'mansoura', nameAr: 'المنصورة', countryAr: 'مصر', lat: 31.0409, lng: 31.3785, method: 'Egyptian' },
  { id: 'aswan', nameAr: 'أسوان', countryAr: 'مصر', lat: 24.0889, lng: 32.8998, method: 'Egyptian' },
  { id: 'makkah', nameAr: 'مكة المكرمة', countryAr: 'السعودية', lat: 21.4225, lng: 39.8262, method: 'UmmAlQura' },
  { id: 'madinah', nameAr: 'المدينة المنورة', countryAr: 'السعودية', lat: 24.4672, lng: 39.6111, method: 'UmmAlQura' },
  { id: 'riyadh', nameAr: 'الرياض', countryAr: 'السعودية', lat: 24.7136, lng: 46.6753, method: 'UmmAlQura' },
  { id: 'jeddah', nameAr: 'جدة', countryAr: 'السعودية', lat: 21.4858, lng: 39.1925, method: 'UmmAlQura' },
  { id: 'dubai', nameAr: 'دبي', countryAr: 'الإمارات', lat: 25.2048, lng: 55.2708, method: 'Dubai' },
  { id: 'abudhabi', nameAr: 'أبوظبي', countryAr: 'الإمارات', lat: 24.4539, lng: 54.3773, method: 'Dubai' },
  { id: 'doha', nameAr: 'الدوحة', countryAr: 'قطر', lat: 25.2854, lng: 51.531, method: 'Qatar' },
  { id: 'kuwait', nameAr: 'الكويت', countryAr: 'الكويت', lat: 29.3759, lng: 47.9774, method: 'Kuwait' },
  { id: 'amman', nameAr: 'عمّان', countryAr: 'الأردن', lat: 31.9454, lng: 35.9284, method: 'MuslimWorldLeague' },
  { id: 'jerusalem', nameAr: 'القدس', countryAr: 'فلسطين', lat: 31.7683, lng: 35.2137, method: 'Egyptian' },
  { id: 'beirut', nameAr: 'بيروت', countryAr: 'لبنان', lat: 33.8938, lng: 35.5018, method: 'Egyptian' },
  { id: 'damascus', nameAr: 'دمشق', countryAr: 'سوريا', lat: 33.5138, lng: 36.2765, method: 'Egyptian' },
  { id: 'baghdad', nameAr: 'بغداد', countryAr: 'العراق', lat: 33.3152, lng: 44.3661, method: 'UmmAlQura' },
  { id: 'casablanca', nameAr: 'الدار البيضاء', countryAr: 'المغرب', lat: 33.5731, lng: -7.5898, method: 'MuslimWorldLeague' },
  { id: 'algiers', nameAr: 'الجزائر', countryAr: 'الجزائر', lat: 36.7538, lng: 3.0588, method: 'MuslimWorldLeague' },
  { id: 'tunis', nameAr: 'تونس', countryAr: 'تونس', lat: 36.8065, lng: 10.1815, method: 'MuslimWorldLeague' },
  { id: 'tripoli', nameAr: 'طرابلس', countryAr: 'ليبيا', lat: 32.8872, lng: 13.1913, method: 'Egyptian' },
  { id: 'khartoum', nameAr: 'الخرطوم', countryAr: 'السودان', lat: 15.5007, lng: 32.5599, method: 'Egyptian' },
  { id: 'sanaa', nameAr: 'صنعاء', countryAr: 'اليمن', lat: 15.3694, lng: 44.191, method: 'UmmAlQura' },
  { id: 'muscat', nameAr: 'مسقط', countryAr: 'عُمان', lat: 23.588, lng: 58.3829, method: 'UmmAlQura' },
  { id: 'istanbul', nameAr: 'إسطنبول', countryAr: 'تركيا', lat: 41.0082, lng: 28.9784, method: 'MuslimWorldLeague' },
  { id: 'london', nameAr: 'لندن', countryAr: 'المملكة المتحدة', lat: 51.5072, lng: -0.1276, method: 'MuslimWorldLeague' },
  { id: 'paris', nameAr: 'باريس', countryAr: 'فرنسا', lat: 48.8566, lng: 2.3522, method: 'MuslimWorldLeague' },
  { id: 'newyork', nameAr: 'نيويورك', countryAr: 'أمريكا', lat: 40.7128, lng: -74.006, method: 'NorthAmerica' },
];

export const CALCULATION_METHODS: { id: CalculationMethodId; labelAr: string }[] = [
  { id: 'Egyptian', labelAr: 'الهيئة المصرية العامة للمساحة' },
  { id: 'UmmAlQura', labelAr: 'أم القرى (مكة المكرمة)' },
  { id: 'MuslimWorldLeague', labelAr: 'رابطة العالم الإسلامي' },
  { id: 'Dubai', labelAr: 'دائرة الشؤون الإسلامية بدبي' },
  { id: 'Kuwait', labelAr: 'وزارة الأوقاف الكويتية' },
  { id: 'Qatar', labelAr: 'تقويم قطر' },
  { id: 'NorthAmerica', labelAr: 'جمعية أمريكا الشمالية (ISNA)' },
  { id: 'Karachi', labelAr: 'جامعة العلوم الإسلامية بكراتشي' },
];

export const ADHAN_PRAYER_LABELS: Record<AdhanPrayerKey, string> = {
  fajr: 'الفجر',
  dhuhr: 'الظهر',
  asr: 'العصر',
  maghrib: 'المغرب',
  isha: 'العشاء',
};

export const ADHAN_VOICES: {
  id: AdhanVoiceId;
  labelAr: string;
  subtitleAr: string;
  url?: string;
}[] = [
  {
    id: 'makkah',
    labelAr: 'أذان مكة المكرمة',
    subtitleAr: 'الحرم المكي الشريف',
    url: 'https://www.islamcan.com/audio/adhan/azan1.mp3',
  },
  {
    id: 'madinah',
    labelAr: 'أذان المدينة المنورة',
    subtitleAr: 'المسجد النبوي الشريف',
    url: 'https://www.islamcan.com/audio/adhan/azan2.mp3',
  },
  {
    id: 'cairo',
    labelAr: 'الأذان المصري',
    subtitleAr: 'مقام حجاز تقليدي',
    url: 'https://www.islamcan.com/audio/adhan/azan15.mp3',
  },
  {
    id: 'aqsa',
    labelAr: 'أذان المسجد الأقصى',
    subtitleAr: 'نبرة هادئة خاشعة',
    url: 'https://www.islamcan.com/audio/adhan/azan6.mp3',
  },
  {
    id: 'chime',
    labelAr: 'نغمة تنبيه هادئة',
    subtitleAr: 'تعمل بدون إنترنت',
  },
  {
    id: 'custom',
    labelAr: 'ملف صوتي خاص',
    subtitleAr: 'ارفع ملف الأذان من جهازك',
  },
];

export const ADHAN_PHRASES: string[] = [
  'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
  'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'حَيَّ عَلَى الصَّلَاةِ ، حَيَّ عَلَى الْفَلَاحِ',
  'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
  'لَا إِلَهَ إِلَّا اللَّهُ',
];

export const FAJR_ADHAN_PHRASES: string[] = [
  'اللَّهُ أَكْبَرُ ، اللَّهُ أَكْبَرُ',
  'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
  'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
  'حَيَّ عَلَى الصَّلَاةِ ، حَيَّ عَلَى الْفَلَاحِ',
  'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
  'اللَّهُ أَكْبَرُ ، لَا إِلَهَ إِلَّا اللَّهُ',
];

export const AMBIENT_SOUNDS: {
  id: AmbientSoundId;
  labelAr: string;
  subtitleAr: string;
}[] = [
  { id: 'none', labelAr: 'بدون', subtitleAr: 'خلفية سوداء هادئة' },
  { id: 'rain', labelAr: 'مطر', subtitleAr: 'قطرات مطر متواصلة' },
  { id: 'fire', labelAr: 'نار وحطب', subtitleAr: 'خشب مولع وطقطقة دافئة' },
  { id: 'snow', labelAr: 'ثلج', subtitleAr: 'تساقط ثلج ونسيم شتوي' },
  { id: 'ocean', labelAr: 'بحر', subtitleAr: 'أمواج هادئة ليلاً' },
  { id: 'night', labelAr: 'ليل هادئ', subtitleAr: 'نجوم ونسيم المساء' },
];
