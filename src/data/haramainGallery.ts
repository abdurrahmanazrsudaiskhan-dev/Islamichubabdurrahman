export interface HaramainPhoto {
  id: string;
  src: string;
  city: 'makkah' | 'madinah';
  en: string;
  ur: string;
  ar: string;
  subtitleEn: string;
  subtitleUr: string;
  subtitleAr: string;
}

export const HARAMAIN_PHOTOS: HaramainPhoto[] = [
  {
    id: 'makkah-colonnade-dawn',
    src: '/src/assets/images/makkah_colonnade_dawn_1797940570014.jpg',
    city: 'makkah',
    en: 'Masjid al-Haram Colonnades',
    ur: 'مسجد الحرام کے محرابی برآمدے',
    ar: 'أروقة المسجد الحرام',
    subtitleEn: 'Morning light across marble arches · Makkah',
    subtitleUr: 'سحر کے وقت سنگِ مرمر کے محراب · مکہ مکرمہ',
    subtitleAr: 'نور الفجر على الأروقة الرخامية · مكة المكرمة',
  },
  {
    id: 'madinah-arches-dusk',
    src: '/src/assets/images/madinah_arches_dusk_1797940569403.jpg',
    city: 'madinah',
    en: 'Arches of Al-Masjid an-Nabawi',
    ur: 'مسجد النبوی کے پُرسکون محراب',
    ar: 'أقواس المسجد النبوي الشريف',
    subtitleEn: 'Brass lanterns at twilight · Madinah',
    subtitleUr: 'شام کے وقت فانوس اور سبز گنبد · مدینہ منورہ',
    subtitleAr: 'الفوانيس النحاسية وقت الغسق · المدينة المنورة',
  },
  {
    id: 'makkah-kaaba-courtyard',
    src: '/src/assets/images/makkah_kaaba_courtyard_1797940568096.jpg',
    city: 'makkah',
    en: 'The Holy Kaaba Courtyard',
    ur: 'صحنِ کعبہ مشرفہ',
    ar: 'صحن الكعبة المشرفة',
    subtitleEn: 'Sunlight over Thassos marble · Makkah',
    subtitleUr: 'صبح کی دھوپ اور مطاف · مکہ مکرمہ',
    subtitleAr: 'شروق الصباح في المطاف · مكة المكرمة',
  },
  {
    id: 'madinah-umbrellas-morning',
    src: '/src/assets/images/madinah_umbrellas_morning_1797940571535.jpg',
    city: 'madinah',
    en: 'Courtyard Shading Umbrellas',
    ur: 'صحنِ مسجدِ نبوی کی چھاؤں',
    ar: 'مظلات ساحات المسجد النبوي',
    subtitleEn: 'Serene morning shadows · Madinah',
    subtitleUr: 'صبح کی ٹھنڈی چھاؤں اور سنگِ مرمر · مدینہ منورہ',
    subtitleAr: 'ظلال الصباح الهادئة · المدينة المنورة',
  },
  {
    id: 'makkah-kaaba-night',
    src: '/src/assets/images/makkah_kaaba_night_1797827578765.jpg',
    city: 'makkah',
    en: 'Masjid al-Haram at Night',
    ur: 'مسجد الحرام کی بابرکت رات',
    ar: 'المسجد الحرام ليلاً',
    subtitleEn: 'Peaceful night prayer atmosphere · Makkah',
    subtitleUr: 'تہجد اور سکون کا منظر · مکہ مکرمہ',
    subtitleAr: 'سكينة الليل في الحرم المكي · مكة المكرمة',
  },
  {
    id: 'madinah-nabawi-dome',
    src: '/src/assets/images/madinah_nabawi_dome_1797827579798.jpg',
    city: 'madinah',
    en: 'The Green Dome',
    ur: 'گنبدِ خضرا شریف',
    ar: 'القبة الخضراء الشريفة',
    subtitleEn: 'Beloved landmark · Madinah',
    subtitleUr: 'مدینہ منورہ کی پُرنور پہچان',
    subtitleAr: 'معلم السكينة · المدينة المنورة',
  },
  {
    id: 'makkah-haram-sunrise',
    src: '/src/assets/images/makkah_haram_sunrise_1797827579515.jpg',
    city: 'makkah',
    en: 'Sunrise over Makkah',
    ur: 'مکہ مکرمہ میں طلوعِ آفتاب',
    ar: 'شروق الشمس فوق مكة',
    subtitleEn: 'Golden dawn horizon · Makkah',
    subtitleUr: 'فجر اور اشراق کا منظر · مکہ مکرمہ',
    subtitleAr: 'أفق الفجر الذهبي · مكة المكرمة',
  },
  {
    id: 'madinah-nabawi-umbrellas',
    src: '/src/assets/images/madinah_nabawi_umbrellas_1797827580128.jpg',
    city: 'madinah',
    en: 'Sanctuary Courtyard',
    ur: 'بابرکت صحنِ حرمِ نبوی',
    ar: 'فناء المسجد النبوي المبارك',
    subtitleEn: 'Tranquil courtyard · Madinah',
    subtitleUr: 'زائرین اور عبادت کی پُرسکون فضا · مدینہ منورہ',
    subtitleAr: 'أجواء الطمأنينة · المدينة المنورة',
  },
];

export const HERO_HARAMAIN_SLIDES = HARAMAIN_PHOTOS.slice(0, 4);
