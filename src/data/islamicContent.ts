export interface DailyVerse {
  surah: string;
  surahArabic: string;
  ayah: number;
  arabic: string;
  en: string;
  ur: string;
  ref: string;
}

export interface DailyHadith {
  arabic: string;
  en: string;
  ur: string;
  source: string;
}

export interface AzkarItem {
  id: string;
  category: 'morning' | 'evening' | 'sleep' | 'waking' | 'travel' | 'eating' | 'sunnah';
  titleEn: string;
  titleUr: string;
  titleAr: string;
  arabic: string;
  transliteration: string;
  en: string;
  ur: string;
  repeat: number;
  reference: string;
}

export interface HajjStep {
  id: string;
  type: 'umrah' | 'hajj';
  dayLabel: string;
  titleEn: string;
  titleUr: string;
  titleAr: string;
  details: string;
  duaArabic?: string;
  duaMeaning?: string;
  reference: string;
}

export interface LibraryBook {
  id: string;
  category: 'quran' | 'hadith' | 'fiqh' | 'seerah' | 'history' | 'grammar' | 'biography';
  titleEn: string;
  titleAr: string;
  author: string;
  era: string;
  description: string;
  licenseNote: string;
  searchQuery: string;
}

export interface BabyName {
  name: string;
  arabic: string;
  gender: 'boy' | 'girl';
  meaningEn: string;
  meaningUr: string;
  origin: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  reference: string;
}

export interface HistoryEvent {
  hijri: string;
  ce: string;
  title: string;
  summary: string;
}

export interface StoryCard {
  id: string;
  group: 'prophet' | 'sahaba';
  name: string;
  arabicName: string;
  summary: string;
  keyLesson: string;
  reference: string;
}

export interface FlashcardItem {
  id: string;
  arabic: string;
  transliteration: string;
  en: string;
  ur: string;
  topic: string;
}

export const DAILY_VERSES: DailyVerse[] = [
  {
    surah: 'Ash-Sharh',
    surahArabic: 'سورة الشرح',
    ayah: 6,
    arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    en: 'Indeed, with hardship comes ease.',
    ur: 'بے شک مشکل کے ساتھ آسانی ہے۔',
    ref: 'Surah Ash-Sharh 94:6',
  },
  {
    surah: 'Al-Baqarah',
    surahArabic: 'سورة البقرة',
    ayah: 152,
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    en: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    ur: 'پس تم مجھے یاد کرو میں تمہیں یاد کروں گا، اور میرا شکر ادا کرو اور ناشکری نہ کرو۔',
    ref: 'Surah Al-Baqarah 2:152',
  },
  {
    surah: 'Al-Baqarah',
    surahArabic: 'سورة البقرة',
    ayah: 286,
    arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    en: 'Allah does not charge a soul except with that within its capacity.',
    ur: 'اللہ کسی جان کو اس کی طاقت سے زیادہ مکلف نہیں کرتا۔',
    ref: 'Surah Al-Baqarah 2:286',
  },
  {
    surah: 'Ar-Ra‘d',
    surahArabic: 'سورة الرعد',
    ayah: 28,
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    en: 'Unquestionably, by the remembrance of Allah hearts are assured.',
    ur: 'خبردار! اللہ کے ذکر ہی سے دلوں کو اطمینان نصیب ہوتا ہے۔',
    ref: 'Surah Ar-Ra‘d 13:28',
  },
  {
    surah: 'Az-Zumar',
    surahArabic: 'سورة الزمر',
    ayah: 53,
    arabic: 'لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا',
    en: 'Do not despair of the mercy of Allah. Indeed, Allah forgives all sins.',
    ur: 'اللہ کی رحمت سے مایوس نہ ہو۔ بے شک اللہ تمام گناہ بخش دیتا ہے۔',
    ref: 'Surah Az-Zumar 39:53',
  },
];

export const DAILY_AHADITH: DailyHadith[] = [
  {
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    en: 'Actions are judged only by intentions, and every person will receive what they intended.',
    ur: 'اعمال کا دارومدار نیتوں پر ہے، اور ہر شخص کے لیے وہی ہے جس کی اس نے نیت کی۔',
    source: 'Sahih al-Bukhari · Book of Revelation',
  },
  {
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    en: 'The best among you are those who learn the Quran and teach it.',
    ur: 'تم میں سب سے بہتر وہ ہے جو قرآن سیکھے اور سکھائے۔',
    source: 'Sahih al-Bukhari · Book of Virtues of the Quran',
  },
  {
    arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ طَرِيقًا إِلَى الْجَنَّةِ',
    en: 'Whoever follows a path in pursuit of knowledge, Allah will make easy for him a path to Paradise.',
    ur: 'جو شخص علم کی تلاش میں کسی راستے پر چلے، اللہ اس کے لیے جنت کا راستہ آسان فرما دیتا ہے۔',
    source: 'Sahih Muslim · Book of Remembrance & Supplication',
  },
  {
    arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
    en: 'Your smiling in the face of your brother is charity.',
    ur: 'تمہارا اپنے بھائی کے سامنے مسکرانا بھی صدقہ ہے۔',
    source: 'Jami‘ at-Tirmidhi · Book of Righteousness',
  },
  {
    arabic: 'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
    en: 'The most beloved deeds to Allah are those that are most consistent, even if they are small.',
    ur: 'اللہ کے نزدیک سب سے محبوب عمل وہ ہے جو ہمیشہ کیا جائے خواہ تھوڑا ہی ہو۔',
    source: 'Sahih al-Bukhari & Sahih Muslim',
  },
];

export const AZKAR_LIST: AzkarItem[] = [
  {
    id: 'm1',
    category: 'morning',
    titleEn: 'Ayat al-Kursi',
    titleUr: 'آیت الکرسی',
    titleAr: 'آية الكرسي',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ',
    transliteration:
      'Allahu la ilaha illa Huwa al-Hayyul-Qayyum, la ta’khudhuhu sinatun wa la nawm...',
    en: 'Recited morning and evening for protection. (Complete Surah Al-Baqarah 2:255)',
    ur: 'صبح و شام حفاظت کے لیے پڑھی جاتی ہے۔ (مکمل آیت سورۃ البقرۃ 2:255)',
    repeat: 1,
    reference: 'Surah Al-Baqarah 2:255 · Al-Hakim / An-Nasa‘i',
  },
  {
    id: 'm2',
    category: 'morning',
    titleEn: 'Sayyid al-Istighfar',
    titleUr: 'سید الاستغفار',
    titleAr: 'سيد الاستغفار',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration:
      'Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana abduka, wa ana ala ahdika wa wa‘dika mastata‘tu...',
    en: 'O Allah, You are my Lord; there is no deity worthy of worship except You. You created me and I am Your servant... forgive me, for none forgives sins except You.',
    ur: 'اے اللہ! تو میرا رب ہے، تیرے سوا کوئی معبود نہیں، تو نے مجھے پیدا کیا اور میں تیرا بندہ ہوں... مجھے بخش دے کیونکہ تیرے سوا کوئی گناہ نہیں بخشتا۔',
    repeat: 1,
    reference: 'Sahih al-Bukhari · Book of Invocations',
  },
  {
    id: 'm3',
    category: 'morning',
    titleEn: 'SubhanAllahi wa bihamdihi',
    titleUr: 'سبحان اللہ وبحمدہ',
    titleAr: 'سبحان الله وبحمده',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'SubhanAllahi wa bihamdihi',
    en: 'Glory be to Allah and praise Him.',
    ur: 'اللہ پاک ہے اپنی تعریف کے ساتھ۔',
    repeat: 100,
    reference: 'Sahih Muslim · Book of Remembrance',
  },
  {
    id: 'e1',
    category: 'evening',
    titleEn: 'Evening Remembrance',
    titleUr: 'شام کا ذکر',
    titleAr: 'أمسينا وأمسى الملك لله',
    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    transliteration: 'Amsayna wa amsal-mulku lillah, wal-hamdu lillah, la ilaha illAllahu wahdahu la sharika lah',
    en: 'We have reached the evening and with it all sovereignty belongs to Allah. All praise is for Allah.',
    ur: 'ہم نے شام کی اور تمام بادشاہت اللہ کے لیے ہے، سب تعریفیں اللہ ہی کے لیے ہیں۔',
    repeat: 1,
    reference: 'Sahih Muslim · Book of Remembrance',
  },
  {
    id: 'e2',
    category: 'evening',
    titleEn: 'Protection with Allah’s Perfect Words',
    titleUr: 'اللہ کے کامل کلمات کی پناہ',
    titleAr: 'أعوذ بكلمات الله التامات',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'A‘udhu bikalimatillahit-tammati min sharri ma khalaq',
    en: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    ur: 'میں اللہ کے کامل کلمات کی پناہ مانگتا ہوں ہر اس چیز کے شر سے جو اس نے پیدا کی۔',
    repeat: 3,
    reference: 'Sahih Muslim · Book of Remembrance',
  },
  {
    id: 's1',
    category: 'sleep',
    titleEn: 'Dua Before Sleeping',
    titleUr: 'سونے سے پہلے کی دعا',
    titleAr: 'دعاء النوم',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya',
    en: 'In Your name, O Allah, I die and I live.',
    ur: 'اے اللہ! تیرے ہی نام کے ساتھ میں مرتا اور جیتا ہوں۔',
    repeat: 1,
    reference: 'Sahih al-Bukhari · Book of Invocations',
  },
  {
    id: 'w1',
    category: 'waking',
    titleEn: 'Dua Upon Waking Up',
    titleUr: 'جاگنے کی دعا',
    titleAr: 'دعاء الاستيقاظ',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration: 'Al-hamdu lillahil-ladhi ahyana ba‘da ma amatana wa ilayhin-nushur',
    en: 'All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.',
    ur: 'تمام تعریفیں اللہ کے لیے ہیں جس نے ہمیں موت (نیند) کے بعد زندہ کیا اور اسی کی طرف لوٹ کر جانا ہے۔',
    repeat: 1,
    reference: 'Sahih al-Bukhari · Book of Invocations',
  },
  {
    id: 't1',
    category: 'travel',
    titleEn: 'Dua for Travel',
    titleUr: 'سفر کی دعا',
    titleAr: 'دعاء السفر',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ',
    transliteration: 'Subhanal-ladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila Rabbina lamunqalibun',
    en: 'Glory to Him who has subjected this to us, and we could never have done so ourselves. Surely to our Lord we shall return.',
    ur: 'پاک ہے وہ ذات جس نے اسے ہمارے تابع کر دیا حالانکہ ہم اس کے قابل نہ تھے، اور یقیناً ہمیں اپنے رب ہی کی طرف لوٹنا ہے۔',
    repeat: 1,
    reference: 'Surah Az-Zukhruf 43:13-14 · Sahih Muslim',
  },
  {
    id: 'f1',
    category: 'eating',
    titleEn: 'Before & After Eating',
    titleUr: 'کھانے سے پہلے اور بعد کی دعا',
    titleAr: 'دعاء الطعام',
    arabic: 'بِسْمِ اللَّهِ وَعَلَىٰ بَرَكَةِ اللَّهِ  —  الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ',
    transliteration: 'Bismillah... / Al-hamdu lillahil-ladhi at‘amana wa saqana wa ja‘alana muslimin',
    en: 'Begin with "Bismillah". After finishing, praise Allah who fed us, gave us drink, and made us Muslims.',
    ur: 'کھانے سے پہلے بسم اللہ پڑھیں اور بعد میں اللہ کا شکر ادا کریں جس نے ہمیں کھلایا پلایا اور مسلمان بنایا۔',
    repeat: 1,
    reference: 'Sahih al-Bukhari & Sunan Abi Dawud',
  },
  {
    id: 'su1',
    category: 'sunnah',
    titleEn: 'Salawat (Durood) Ibrahim',
    titleUr: 'درود ابراہیمی',
    titleAr: 'الصلاة الإبراهيمية',
    arabic:
      'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    transliteration: 'Allahumma salli ala Muhammadin wa ala ali Muhammad...',
    en: 'Sending blessings upon the Prophet (ﷺ) — especially encouraged on Fridays and daily.',
    ur: 'نبی کریم ﷺ پر درود بھیجنا — خصوصاً جمعہ کے دن کثرت سے۔',
    repeat: 10,
    reference: 'Sahih al-Bukhari · Book of Prophets',
  },
];

export const HAJJ_UMRAH_STEPS: HajjStep[] = [
  {
    id: 'u1',
    type: 'umrah',
    dayLabel: 'Step 1',
    titleEn: 'Ihram & Miqat Intention',
    titleUr: 'احرام اور میقات سے نیت',
    titleAr: 'الإحرام من الميقات',
    details:
      'Perform ghusl, wear Ihram garments (men: two unstitched white sheets; women: modest regular attire), pray two rak‘at nafl if appropriate, and make intention before crossing the Miqat.',
    duaArabic: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
    duaMeaning: 'Here I am, O Allah, here I am. No partner have You. Praise, grace, and sovereignty belong to You.',
    reference: 'Sahih al-Bukhari & Sahih Muslim',
  },
  {
    id: 'u2',
    type: 'umrah',
    dayLabel: 'Step 2',
    titleEn: 'Tawaf of the Ka‘bah (7 Circuits)',
    titleUr: 'طوافِ کعبہ (سات چکر)',
    titleAr: 'طواف الكعبة سبعة أشواط',
    details:
      'Begin at the Black Stone (Hajar al-Aswad) with Istilam (kiss/touch if possible, or gesture from afar saying "Allahu Akbar"). Complete 7 counter-clockwise circuits, then pray 2 rak‘at behind Maqam Ibrahim and drink Zamzam.',
    duaArabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    duaMeaning: 'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the torment of the Fire.',
    reference: 'Surah Al-Baqarah 2:201 · Sunan Abi Dawud',
  },
  {
    id: 'u3',
    type: 'umrah',
    dayLabel: 'Step 3',
    titleEn: 'Sa‘i Between Safa and Marwah',
    titleUr: 'صفا اور مروہ کی سعی',
    titleAr: 'السعي بين الصفا والمروة',
    details:
      'Walk 7 trips starting from Safa and ending at Marwah (Safa to Marwah = 1; Marwah to Safa = 2). Men briskly jog gently between the green markers.',
    duaArabic: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ',
    duaMeaning: 'Indeed, Safa and Marwah are among the symbols of Allah.',
    reference: 'Surah Al-Baqarah 2:158',
  },
  {
    id: 'u4',
    type: 'umrah',
    dayLabel: 'Step 4',
    titleEn: 'Halq or Taqsir (Complete Umrah)',
    titleUr: 'حلق یا قصر (عمرہ کی تکمیل)',
    titleAr: 'الحلق أو التقصير',
    details:
      'Men shave the head (Halq, more virtuous) or trim hair evenly (Taqsir). Women trim approximately a fingertip length from the end of their hair. Ihram restrictions then end.',
    reference: 'Surah Al-Fath 48:27 · Sahih Muslim',
  },
  {
    id: 'h1',
    type: 'hajj',
    dayLabel: '8 Dhul Hijjah',
    titleEn: 'Day of Tarwiyah — Mina',
    titleUr: 'یومِ ترویہ — منیٰ روانگی',
    titleAr: 'يوم التروية — منى',
    details:
      'Enter Ihram for Hajj (if Tamattu‘), proceed to Mina, and offer Dhuhr, Asr, Maghrib, Isha, and Fajr shortened (Qasr) without combining, staying overnight in Mina.',
    reference: 'Sahih Muslim · Book of Pilgrimage',
  },
  {
    id: 'h2',
    type: 'hajj',
    dayLabel: '9 Dhul Hijjah',
    titleEn: 'Day of Arafah & Muzdalifah',
    titleUr: 'وقوفِ عرفہ اور مزدلفہ',
    titleAr: 'الوقوف بعرفة والمبيت بمزدلفة',
    details:
      'Standing at Arafah is the core pillar of Hajj ("Al-Hajju Arafah"). Dedicate the afternoon to dhikr, istighfar, and dua. After sunset, depart calmly for Muzdalifah, pray Maghrib & Isha combined, rest under the open sky, and gather pebbles.',
    duaArabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    duaMeaning: 'Best supplication on the Day of Arafah.',
    reference: 'Jami‘ at-Tirmidhi',
  },
  {
    id: 'h3',
    type: 'hajj',
    dayLabel: '10 Dhul Hijjah',
    titleEn: 'Day of Nahr (Eid al-Adha)',
    titleUr: 'یوم النحر (دس ذوالحجہ)',
    titleAr: 'يوم النحر',
    details:
      'Stone Jamrat al-Aqabah with 7 pebbles, offer sacrificial animal (Hady/Qurbani for Tamattu‘ & Qiran), perform Halq/Taqsir, and perform Tawaf al-Ifadah (and Sa‘i if applicable).',
    reference: 'Sahih al-Bukhari · Book of Hajj',
  },
  {
    id: 'h4',
    type: 'hajj',
    dayLabel: '11–13 Dhul Hijjah',
    titleEn: 'Days of Tashreeq & Farewell Tawaf',
    titleUr: 'ایامِ تشریق اور طوافِ وداع',
    titleAr: 'أيام التشريق وطواف الوداع',
    details:
      'Stone all three Jamarat after solar zenith (Dhuhr) each day in Mina. Before departing Makkah, perform Tawaf al-Wada‘ (Farewell Tawaf) — exempted for menstruating women.',
    reference: 'Sahih al-Bukhari & Sahih Muslim',
  },
];

export const LIBRARY_CATALOG: LibraryBook[] = [
  {
    id: 'b1',
    category: 'quran',
    titleEn: 'Tafsir Ibn Kathir',
    titleAr: 'تفسير القرآن العظيم (تفسير ابن كثير)',
    author: 'Imam Ismail ibn Kathir',
    era: 'd. 774 AH',
    description: 'Renowned classical exegesis interpreting the Quran through the Quran, authentic Hadith, and sayings of the Sahaba.',
    licenseNote: 'Public domain classical Arabic text; translations vary by publisher license.',
    searchQuery: 'Summarize Tafsir Ibn Kathir methodology and main features for studying Surah Al-Fatihah',
  },
  {
    id: 'b2',
    category: 'hadith',
    titleEn: 'Sahih al-Bukhari',
    titleAr: 'الجامع الصحيح (صحيح البخاري)',
    author: 'Imam Muhammad ibn Ismail al-Bukhari',
    era: 'd. 256 AH',
    description: 'Most authentic compiled collection of Prophetic traditions in Sunni Islam.',
    licenseNote: 'Public domain classical text (verified Arabic editions widely accessible).',
    searchQuery: 'Explain Imam al-Bukhari’s criteria of authenticity and key chapter organization',
  },
  {
    id: 'b3',
    category: 'hadith',
    titleEn: 'Sahih Muslim',
    titleAr: 'المسند الصحيح (صحيح مسلم)',
    author: 'Imam Muslim ibn al-Hajjaj',
    era: 'd. 261 AH',
    description: 'Premier Hadith compilation celebrated for grouping chains of transmission together.',
    licenseNote: 'Public domain classical Arabic text.',
    searchQuery: 'Describe the structure and scholarly distinction of Sahih Muslim',
  },
  {
    id: 'b4',
    category: 'fiqh',
    titleEn: 'Al-Hidayah',
    titleAr: 'الهداية في شرح بداية المبتدي',
    author: 'Imam Burhan al-Din al-Marghinani',
    era: 'd. 593 AH',
    description: 'Foundational authoritative manual of Hanafi jurisprudence studied across madaris worldwide.',
    licenseNote: 'Public domain classical Arabic text.',
    searchQuery: 'Introduce Al-Hidayah by Imam al-Marghinani and its significance in Hanafi Fiqh',
  },
  {
    id: 'b5',
    category: 'fiqh',
    titleEn: 'Radd al-Muhtar (Fatawa Shami)',
    titleAr: 'رد المحتار على الدر المختار',
    author: 'Allamah Ibn Abidin al-Shami',
    era: 'd. 1252 AH',
    description: 'Comprehensive encyclopedic Hanafi legal reference widely used for issued rulings.',
    licenseNote: 'Public domain classical Arabic text.',
    searchQuery: 'Give an overview of Radd al-Muhtar by Ibn Abidin and its role in Hanafi fatwa',
  },
  {
    id: 'b6',
    category: 'seerah',
    titleEn: 'Sirat Ibn Hisham',
    titleAr: 'السيرة النبوية لابن هشام',
    author: 'Abdul Malik ibn Hisham',
    era: 'd. 218 AH',
    description: 'Earliest surviving comprehensive biography of Prophet Muhammad (ﷺ).',
    licenseNote: 'Public domain classical Arabic text.',
    searchQuery: 'Summarize the key stages of Seerah covered in Sirat Ibn Hisham',
  },
  {
    id: 'b7',
    category: 'history',
    titleEn: 'Muqaddimah',
    titleAr: 'مقدمة ابن خلدون',
    author: 'Ibn Khaldun',
    era: 'd. 808 AH',
    description: 'Landmark treatise on Islamic historiography, sociology, economics, and civilizations.',
    licenseNote: 'Public domain classical Arabic text.',
    searchQuery: 'Explain the major concepts of history and society in Ibn Khaldun’s Muqaddimah',
  },
  {
    id: 'b8',
    category: 'grammar',
    titleEn: 'Al-Ajurrumiyyah',
    titleAr: 'المقدمة الآجرومية',
    author: 'Ibn Ajurrum',
    era: 'd. 723 AH',
    description: 'Concise classical primer of Arabic syntax (Nahw) taught to beginners for centuries.',
    licenseNote: 'Public domain classical Arabic text.',
    searchQuery: 'Explain the core topics taught in Al-Ajurrumiyyah Arabic grammar primer',
  },
  {
    id: 'b9',
    category: 'biography',
    titleEn: 'Riyadh as-Salihin',
    titleAr: 'رياض الصالحين',
    author: 'Imam Yahya ibn Sharaf al-Nawawi',
    era: 'd. 676 AH',
    description: 'Beloved devotional compilation of Quranic verses and authentic Hadith on ethics and worship.',
    licenseNote: 'Public domain classical Arabic text.',
    searchQuery: 'Summarize the purpose and famous chapters of Riyadh as-Salihin by Imam an-Nawawi',
  },
];

export const BABY_NAMES: BabyName[] = [
  { name: 'Muhammad', arabic: 'مُحَمَّد', gender: 'boy', meaningEn: 'Praised, praiseworthy', meaningUr: 'تعریف کیا گیا', origin: 'Arabic' },
  { name: 'Abdur Rahman', arabic: 'عَبْدُ الرَّحْمٰن', gender: 'boy', meaningEn: 'Servant of the Most Merciful', meaningUr: 'نہایت رحم والے کا بندہ', origin: 'Arabic' },
  { name: 'Abdullah', arabic: 'عَبْدُ اللّٰہ', gender: 'boy', meaningEn: 'Servant of Allah', meaningUr: 'اللہ کا بندہ', origin: 'Arabic' },
  { name: 'Zayd', arabic: 'زَيْد', gender: 'boy', meaningEn: 'Growth, abundance', meaningUr: 'اضافہ، کثرت', origin: 'Arabic' },
  { name: 'Hamza', arabic: 'حَمْزَہ', gender: 'boy', meaningEn: 'Strong, steadfast', meaningUr: 'مضبوط، ثابت قدم', origin: 'Arabic' },
  { name: 'Yusuf', arabic: 'يُوْسُف', gender: 'boy', meaningEn: 'God increases in piety/power', meaningUr: 'نیک صفت نبی کا نام', origin: 'Arabic/Prophetic' },
  { name: 'Ibrahim', arabic: 'إِبْرَاهِيم', gender: 'boy', meaningEn: 'Father of many nations', meaningUr: 'خلیل اللہ کا اسمِ گرامی', origin: 'Arabic/Prophetic' },
  { name: 'Bilal', arabic: 'بِلَال', gender: 'boy', meaningEn: 'Moisture, refreshing water', meaningUr: 'تروتازگی، نمی', origin: 'Arabic' },
  { name: 'Aisha', arabic: 'عَائِشَة', gender: 'girl', meaningEn: 'Living, prosperous', meaningUr: 'زندہ، خوشحال', origin: 'Arabic' },
  { name: 'Fatima', arabic: 'فَاطِمَة', gender: 'girl', meaningEn: 'One who abstains', meaningUr: 'پرہیز کرنے والی', origin: 'Arabic' },
  { name: 'Maryam', arabic: 'مَرْيَم', gender: 'girl', meaningEn: 'Devoted worshipper of Allah', meaningUr: 'عبادت گزار، پاک دامن', origin: 'Arabic/Quranic' },
  { name: 'Khadija', arabic: 'خَدِيجَة', gender: 'girl', meaningEn: 'Trustworthy, early born', meaningUr: 'ام المؤمنین کا نام', origin: 'Arabic' },
  { name: 'Amina', arabic: 'آمِنَة', gender: 'girl', meaningEn: 'Safe, faithful, peaceful', meaningUr: 'پرامن، امانت دار', origin: 'Arabic' },
  { name: 'Safiyyah', arabic: 'صَفِيَّة', gender: 'girl', meaningEn: 'Pure, sincere friend', meaningUr: 'پاکیزہ، مخلص', origin: 'Arabic' },
  { name: 'Hafsa', arabic: 'حَفْصَة', gender: 'girl', meaningEn: 'Gathering, young lioness', meaningUr: 'جمع کرنے والی', origin: 'Arabic' },
  { name: 'Zainab', arabic: 'زَيْنَب', gender: 'girl', meaningEn: 'Fragrant flowering tree', meaningUr: 'خوشبودار پودا / زینت', origin: 'Arabic' },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'Which Surah is known as "Umm al-Kitab" (Mother of the Book)?',
    options: ['Surah Al-Baqarah', 'Surah Al-Fatihah', 'Surah Ya-Sin', 'Surah Al-Ikhlas'],
    answerIndex: 1,
    explanation: 'Surah Al-Fatihah summarizes the foundational themes of the entire Quran and is recited in every unit (rak‘ah) of Salah.',
    reference: 'Sahih al-Bukhari · Book of Tafsir',
  },
  {
    id: 'q2',
    question: 'What is the approximate Nisab for Zakat measured in silver according to classical Hanafi fiqh?',
    options: ['100 grams', '250 grams', '612.36 grams (52.5 tola)', '1,000 grams'],
    answerIndex: 2,
    explanation: 'The Prophet (ﷺ) set silver Nisab at 200 dirhams, approximately 612.36 grams in Hanafi calculation.',
    reference: 'Sahih al-Bukhari · Book of Zakat',
  },
  {
    id: 'q3',
    question: 'Which night prayer is performed specifically in the last third of the night after waking from sleep?',
    options: ['Ishraq', 'Chasht (Duha)', 'Tahajjud', 'Awwabeen'],
    answerIndex: 2,
    explanation: 'Tahajjud is the voluntary night vigil prayer, especially recommended in the final third of the night.',
    reference: 'Surah Al-Isra 17:79 · Sahih al-Bukhari',
  },
  {
    id: 'q4',
    question: 'Which companion narrated the largest number of Ahadith?',
    options: ['Umar ibn al-Khattab (RA)', 'Abu Hurairah (RA)', 'Bilal ibn Rabah (RA)', 'Zayd ibn Thabit (RA)'],
    answerIndex: 1,
    explanation: 'Abu Hurairah (RA) dedicated his life to staying close to the Prophet (ﷺ) and preserving Prophetic traditions.',
    reference: 'Sahih al-Bukhari · Book of Knowledge',
  },
  {
    id: 'q5',
    question: 'What is the maximum fraction of a net estate a Muslim may voluntarily bequeath (Wasiyyah) to non-heirs?',
    options: ['One-half (1/2)', 'One-third (1/3)', 'One-quarter (1/4)', 'Unlimited'],
    answerIndex: 1,
    explanation: 'The Prophet (ﷺ) told Sa‘d ibn Abi Waqqas (RA): "One-third, and even one-third is large."',
    reference: 'Sahih al-Bukhari & Sahih Muslim',
  },
];

export const HISTORY_TIMELINE: HistoryEvent[] = [
  { hijri: '13 BH', ce: '610 CE', title: 'First Revelation in Cave Hira', summary: 'Surah Al-Alaq (96:1–5) was revealed to Prophet Muhammad (ﷺ) through Angel Jibril.' },
  { hijri: '1 AH', ce: '622 CE', title: 'Hijrah to Madinah', summary: 'The migration marking the beginning of the Islamic Hijri calendar and establishment of Masjid an-Nabawi.' },
  { hijri: '2 AH', ce: '624 CE', title: 'Change of Qibla & Fasting Preserved', summary: 'Qibla turned toward the Ka‘bah in Makkah; fasting in Ramadan became obligatory.' },
  { hijri: '8 AH', ce: '630 CE', title: 'Fath Makkah (Opening of Makkah)', summary: 'Makkah entered Islam peacefully with general amnesty granted to its residents.' },
  { hijri: '10 AH', ce: '632 CE', title: 'Farewell Pilgrimage (Hajjatul Wada‘)', summary: 'The Prophet (ﷺ) delivered the landmark sermon affirming equality, brotherhood, and protection of rights.' },
  { hijri: '11–40 AH', ce: '632–661 CE', title: 'Rightly Guided Caliphate', summary: 'Compilation of the Mushaf during Abu Bakr and Uthman (RA) and expansion of justice and scholarship.' },
];

export const STORIES_LIST: StoryCard[] = [
  {
    id: 'st1',
    group: 'prophet',
    name: 'Prophet Ibrahim (AS)',
    arabicName: 'إبراهيم عليه السلام',
    summary: 'Known as Khalilullah (Friend of Allah), Ibrahim (AS) stood unwaveringly for pure monotheism and rebuilt the Ka‘bah with his son Ismail (AS).',
    keyLesson: 'Complete trust (tawakkul) and willingness to sacrifice personal comfort for the command of Allah.',
    reference: 'Surah Al-Baqarah 2:124–129 · Surah As-Saffat',
  },
  {
    id: 'st2',
    group: 'prophet',
    name: 'Prophet Yusuf (AS)',
    arabicName: 'يوسف عليه السلام',
    summary: 'Tested with jealousy, separation, and unjust imprisonment, Yusuf (AS) maintained integrity and forgave his brothers generously.',
    keyLesson: 'Patience (sabr) combined with ethical excellence transforms hardship into blessing.',
    reference: 'Surah Yusuf 12:1–111',
  },
  {
    id: 'st3',
    group: 'sahaba',
    name: 'Abu Bakr as-Siddiq (RA)',
    arabicName: 'أبو بكر الصديق رضي الله عنه',
    summary: 'Closest companion of the Prophet (ﷺ), first adult male believer, companion in the Hijrah cave, and first Caliph who oversaw the Quran’s preservation.',
    keyLesson: 'Unhesitating faith, gentle humility, and sacrificial generosity for the community.',
    reference: 'Surah At-Tawbah 9:40 · Sahih al-Bukhari',
  },
  {
    id: 'st4',
    group: 'sahaba',
    name: 'Bilal ibn Rabah (RA)',
    arabicName: 'بلال بن رباح رضي الله عنه',
    summary: 'Endured severe persecution chanting "Ahad! Ahad!" and became the first Mu’adhin of Islam, calling prayer from atop the Ka‘bah.',
    keyLesson: 'Human dignity in Islam is measured solely by taqwa (God-consciousness), never lineage or wealth.',
    reference: 'Surah Al-Hujurat 49:13 · Sirat Ibn Hisham',
  },
];

export const ISLAMIC_FLASHCARDS: FlashcardItem[] = [
  { id: 'fc1', arabic: 'إِخْلَاص', transliteration: 'Ikhlas', en: 'Sincerity exclusively for Allah', ur: 'خالص اللہ کے لیے نیت', topic: 'Spirituality' },
  { id: 'fc2', arabic: 'تَوَكُّل', transliteration: 'Tawakkul', en: 'Reliance on Allah after taking means', ur: 'اسباب اختیار کر کے اللہ پر بھروسہ', topic: 'Faith' },
  { id: 'fc3', arabic: 'فِقْه', transliteration: 'Fiqh', en: 'Deep understanding of Islamic jurisprudence', ur: 'اسلامی قوانین کی گہری سمجھ', topic: 'Law' },
  { id: 'fc4', arabic: 'نِصَاب', transliteration: 'Nisab', en: 'Minimum wealth threshold for Zakat', ur: 'زکوٰۃ کے لیے کم از کم مال کی حد', topic: 'Zakat' },
  { id: 'fc5', arabic: 'فَرَائِض', transliteration: 'Faraid', en: 'Fixed obligatory duties / inheritance shares', ur: 'فرض عبادات / وراثت کے حصے', topic: 'Inheritance' },
  { id: 'fc6', arabic: 'صَدَقَة جَارِيَة', transliteration: 'Sadaqah Jariyah', en: 'Ongoing continuous charity', ur: 'مسلسل جاری رہنے والا صدقہ', topic: 'Charity' },
];
