import type { Language, ModuleId } from '../types/app';

export interface Translations {
  appName: string;
  appNameNative: string;
  tagline: string;
  dir: 'ltr' | 'rtl';
  nav: Record<ModuleId, string>;
  groups: {
    overview: string;
    worship: string;
    knowledge: string;
    calculators: string;
    system: string;
  };
  prayers: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
    tahajjud: string;
    ishraq: string;
    chasht: string;
    awwabeen: string;
    done: string;
    next: string;
    log: string;
    startsIn: string;
  };
  dashboard: {
    askAi: string;
    qibla: string;
    jummahNote: string;
    salahTracker: string;
    completedSuffix: string;
    openSchedule: string;
    naflWindows: string;
    planner: string;
    dailyVerse: string;
    readSurah: string;
    askAboutVerse: string;
    dailyHadith: string;
    exploreExplanation: string;
    coreModules: string;
    hijriCalendar: string;
    moduleDescs: Record<string, string>;
  };
  common: {
    save: string;
    cancel: string;
    reset: string;
    copy: string;
    copied: string;
    share: string;
    bookmark: string;
    bookmarked: string;
    delete: string;
    search: string;
    loading: string;
    offline: string;
    exportPdf: string;
    clear: string;
    close: string;
    installApp: string;
    back: string;
    nextPrayer: string;
    today: string;
    references: string;
    scholarNotice: string;
    lightMode: string;
    darkMode: string;
    skip: string;
    home: string;
    more: string;
    aiTab: string;
    prayerTab: string;
    quranTab: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appLanguage: string;
    theme: string;
    primaryFiqh: string;
    fontStudioTitle: string;
    fontStudioSubtitle: string;
    urduFontLabel: string;
    arabicFontLabel: string;
    englishFontLabel: string;
    widgetsTitle: string;
    widgetLabels: {
      showHeroPrayer: string;
      showWorshipSummary: string;
      showNaflTimes: string;
      showDailyVerse: string;
      showDailyHadith: string;
      showQuickLaunch: string;
    };
    localStorageNote: string;
    clearData: string;
    confirmErase: string;
    developerHeading: string;
  };
  ai: {
    title: string;
    subtitle: string;
    placeholder: string;
    send: string;
    newChat: string;
    history: string;
    bookmarks: string;
    voiceStart: string;
    voiceStop: string;
    speak: string;
    stopSpeak: string;
    thinking: string;
    disclaimer: string;
    noHistory: string;
    modes: Record<string, string>;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Islamic World AI',
    appNameNative: 'عالمِ اسلام AI',
    tagline: 'Authentic Knowledge, Daily Worship & Shariah Tools',
    dir: 'ltr',
    nav: {
      dashboard: 'Dashboard',
      'ai-chat': 'Islamic AI',
      prayer: 'Prayer & Qibla',
      quran: 'Holy Quran',
      tahajjud: 'Tahajjud & Nafl',
      qaza: 'Qaza Tracker',
      azkar: 'Azkar & Tasbeeh',
      inheritance: 'Inheritance',
      zakat: 'Zakat & Fitr',
      will: 'Islamic Will',
      hajj: 'Hajj & Umrah',
      calendar: 'Hijri Calendar',
      library: 'Digital Library',
      explorer: 'Explore',
      settings: 'Settings & About',
    },
    groups: {
      overview: 'Overview',
      worship: 'Daily Worship',
      knowledge: 'Knowledge & AI',
      calculators: 'Shariah Tools',
      system: 'Preferences',
    },
    prayers: {
      fajr: 'Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
      tahajjud: 'Tahajjud (Last 3rd)',
      ishraq: 'Ishraq',
      chasht: 'Chasht (Duha)',
      awwabeen: 'Awwabeen',
      done: 'Done',
      next: 'Next',
      log: 'Log',
      startsIn: 'Starts in',
    },
    dashboard: {
      askAi: 'Ask Islamic AI',
      qibla: 'Qibla',
      jummahNote: 'Jumu‘ah Mubarak — Remember Surah Al-Kahf and abundant Salawat today.',
      salahTracker: 'Daily Salah Tracker',
      completedSuffix: 'completed',
      openSchedule: 'Open prayer schedule & reports',
      naflWindows: 'Tahajjud & Nafl Windows',
      planner: 'Planner',
      dailyVerse: 'Daily Quran Verse',
      readSurah: 'Read Surah',
      askAboutVerse: 'Ask AI about this verse',
      dailyHadith: 'Daily Hadith',
      exploreExplanation: 'Explore explanation',
      coreModules: 'Core Modules',
      hijriCalendar: 'Hijri Calendar',
      moduleDescs: {
        'ai-chat': 'Urdu, Arabic & English Q&A',
        quran: 'Complete text & recitation',
        prayer: 'Timings & Qibla compass',
        azkar: 'Daily duas & Tasbeeh',
        zakat: 'Nisab & Fitr calculator',
        inheritance: 'Hanafi Faraid & PDF',
        will: 'Shariah Wasiyyah draft',
        hajj: 'Pilgrimage steps & checklist',
      },
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      reset: 'Reset',
      copy: 'Copy',
      copied: 'Copied',
      share: 'Share',
      bookmark: 'Bookmark',
      bookmarked: 'Saved',
      delete: 'Delete',
      search: 'Search',
      loading: 'Loading...',
      offline: 'Offline Mode — Using cached data',
      exportPdf: 'Export PDF',
      clear: 'Clear',
      close: 'Close',
      installApp: 'Install',
      back: 'Back',
      nextPrayer: 'Next Prayer',
      today: 'Today',
      references: 'References',
      scholarNotice:
        'Please verify final rulings on personal legal, inheritance, divorce, or financial matters with a qualified local Islamic scholar (Mufti).',
      lightMode: 'Light',
      darkMode: 'Dark',
      skip: 'Skip',
      home: 'Home',
      more: 'More',
      aiTab: 'AI Chat',
      prayerTab: 'Prayer',
      quranTab: 'Quran',
    },
    settings: {
      title: 'Settings, Fonts & About',
      subtitle: 'Customize language, fonts, theme, jurisprudence school, and offline packs.',
      appLanguage: 'App Language (RTL / LTR)',
      theme: 'Theme',
      primaryFiqh: 'Primary Fiqh School',
      fontStudioTitle: 'Font Studio (Urdu, Arabic & English)',
      fontStudioSubtitle: 'Pick your favorite licensed font for each language — changes apply instantly across the app.',
      urduFontLabel: 'Urdu Font',
      arabicFontLabel: 'Arabic & Quran Font',
      englishFontLabel: 'English Font',
      widgetsTitle: 'Dashboard Widgets',
      widgetLabels: {
        showHeroPrayer: 'Hero Prayer Countdown & Haramain Photos',
        showWorshipSummary: 'Daily Salah Progress Ring',
        showNaflTimes: 'Tahajjud & Nafl Windows',
        showDailyVerse: 'Daily Quran Verse',
        showDailyHadith: 'Daily Hadith',
        showQuickLaunch: 'Quick Module Grid',
      },
      localStorageNote:
        'All worship logs, Qaza counters, chat history, Zakat records, and Will drafts are stored locally on this device.',
      clearData: 'Clear Local Data',
      confirmErase: 'Confirm Erase',
      developerHeading: 'Developed & Designed By',
    },
    ai: {
      title: 'Islamic AI Assistant',
      subtitle: 'Grounded in Quran, Sahih Hadith & Classical Scholarship',
      placeholder: 'Ask a question about Quran, Hadith, Fiqh, or request a Khutbah...',
      send: 'Send',
      newChat: 'New Chat',
      history: 'History',
      bookmarks: 'Saved',
      voiceStart: 'Voice Input',
      voiceStop: 'Listening...',
      speak: 'Listen',
      stopSpeak: 'Stop',
      thinking: 'Consulting authentic sources...',
      disclaimer:
        'Responses follow strict anti-fabrication guidelines. Always confirm binding religious rulings with a qualified Mufti or scholar.',
      noHistory: 'No saved conversations yet.',
      modes: {
        general: 'General Q&A',
        hanafi: 'Hanafi Fiqh',
        comparative: 'Comparative Fiqh',
        research: 'Research',
        article: 'Article Writer',
        khutbah: 'Arabic Khutbah',
        speech: 'Speech Prep',
        translate: 'Translator',
        shamela: 'Classical Books',
      },
    },
  },
  ur: {
    appName: 'عالمِ اسلام AI',
    appNameNative: 'Islamic World AI',
    tagline: 'مستند اسلامی علم، روزمرہ عبادات اور شرعی رہنمائی',
    dir: 'rtl',
    nav: {
      dashboard: 'ہوم',
      'ai-chat': 'اسلامی AI',
      prayer: 'نماز اور قبلہ',
      quran: 'قرآنِ مجید',
      tahajjud: 'تہجد اور نوافل',
      qaza: 'قضا ٹریکر',
      azkar: 'اذکار اور تسبیح',
      inheritance: 'وراثت',
      zakat: 'زکوٰۃ و فطرانہ',
      will: 'اسلامی وصیت',
      hajj: 'حج اور عمرہ',
      calendar: 'ہجری کیلنڈر',
      library: 'لائبریری',
      explorer: 'مزید فیچرز',
      settings: 'سیٹنگز اور فونٹس',
    },
    groups: {
      overview: 'مرکز',
      worship: 'روزمرہ عبادات',
      knowledge: 'علم اور AI',
      calculators: 'شرعی کیلکولیٹرز',
      system: 'ترتیبات',
    },
    prayers: {
      fajr: 'فجر',
      sunrise: 'طلوعِ آفتاب',
      dhuhr: 'ظہر',
      asr: 'عصر',
      maghrib: 'مغرب',
      isha: 'عشاء',
      tahajjud: 'تہجد (آخری تہائی)',
      ishraq: 'اشراق',
      chasht: 'چاشت',
      awwabeen: 'اوابین',
      done: 'ادا شدہ',
      next: 'اگلی',
      log: 'نشان لگائیں',
      startsIn: 'باقی وقت',
    },
    dashboard: {
      askAi: 'اسلامی AI سے پوچھیں',
      qibla: 'قبلہ',
      jummahNote: 'جمعہ مبارک — آج سورہ کہف کی تلاوت اور کثرتِ درود شریف کا اہتمام فرمائیں۔',
      salahTracker: 'روزمرہ نماز ٹریکر',
      completedSuffix: 'مکمل',
      openSchedule: 'نماز کا وقت نامہ اور رپورٹس کھولیں',
      naflWindows: 'تہجد اور نوافل کے اوقات',
      planner: 'پلانر',
      dailyVerse: 'آج کی قرآنی آیت',
      readSurah: 'سورت پڑھیں',
      askAboutVerse: 'اس آیت کے بارے میں AI سے پوچھیں',
      dailyHadith: 'آج کی حدیث شریف',
      exploreExplanation: 'مزید تشریح جانیں',
      coreModules: 'اہم سہولیات',
      hijriCalendar: 'ہجری کیلنڈر',
      moduleDescs: {
        'ai-chat': 'اردو، عربی و انگلش رہنمائی',
        quran: 'مکمل متن اور تلاوت',
        prayer: 'اوقات اور قبلہ رخ',
        azkar: 'مسنون دعائیں اور تسبیح',
        zakat: 'نصاب اور فطرانہ حساب',
        inheritance: 'حنفی وراثت اور PDF',
        will: 'شرعی وصیت نامہ',
        hajj: 'حج و عمرہ مکمل رہنمائی',
      },
    },
    common: {
      save: 'محفوظ کریں',
      cancel: 'منسوخ',
      reset: 'ری سیٹ',
      copy: 'کاپی',
      copied: 'کاپی ہوگیا',
      share: 'شیئر کریں',
      bookmark: 'بک مارک',
      bookmarked: 'محفوظ شدہ',
      delete: 'حذف کریں',
      search: 'تلاش کریں',
      loading: 'لوڈ ہو رہا ہے...',
      offline: 'آف لائن موڈ — محفوظ شدہ ڈیٹا استعمال ہو رہا ہے',
      exportPdf: 'PDF ڈاؤن لوڈ',
      clear: 'صاف کریں',
      close: 'بند کریں',
      installApp: 'انسٹال',
      back: 'واپس',
      nextPrayer: 'اگلی نماز',
      today: 'آج',
      references: 'حوالہ جات',
      scholarNotice:
        'ذاتی شرعی مسائل، وراثت کی تقسیم، طلاق یا مالی معاملات پر حتمی عمل سے قبل مستند مفتی یا عالمِ دین سے تصدیق ضرور کروائیں۔',
      lightMode: 'روشن',
      darkMode: 'تاریک',
      skip: 'چھوڑیں',
      home: 'ہوم',
      more: 'مزید',
      aiTab: 'AI چیٹ',
      prayerTab: 'نماز',
      quranTab: 'قرآن',
    },
    settings: {
      title: 'سیٹنگز، فونٹس اور تعارف',
      subtitle: 'زبان، اردو، عربی اور انگلش فونٹس، تھیم اور فقہ کی ترتیب منتخب کریں۔',
      appLanguage: 'ایپ کی زبان',
      theme: 'تھیم / ظاہری انداز',
      primaryFiqh: 'بنیادی فقہ',
      fontStudioTitle: 'فونٹ اسٹوڈیو (اردو، عربی اور انگلش)',
      fontStudioSubtitle: 'ہر زبان کے لیے اپنا پسندیدہ فونٹ منتخب کریں — پوری ایپ فوراً اسی فونٹ میں بدل جائے گی۔',
      urduFontLabel: 'اردو فونٹ',
      arabicFontLabel: 'عربی اور قرآن فونٹ',
      englishFontLabel: 'انگلش فونٹ',
      widgetsTitle: 'ڈیش بورڈ کے حصے',
      widgetLabels: {
        showHeroPrayer: 'نماز کاؤنٹ ڈاؤن اور مکہ مدینہ تصاویر',
        showWorshipSummary: 'روزمرہ نماز ٹریکر',
        showNaflTimes: 'تہجد اور نوافل کے اوقات',
        showDailyVerse: 'آج کی قرآنی آیت',
        showDailyHadith: 'آج کی حدیث شریف',
        showQuickLaunch: 'اہم سہولیات گرڈ',
      },
      localStorageNote:
        'آپ کا نماز ریکارڈ، قضا گنتی، چیٹ ہسٹری، زکوٰۃ حساب اور وصیت صرف آپ کے فون پر محفوظ رہتے ہیں۔',
      clearData: 'مقامی ڈیٹا صاف کریں',
      confirmErase: 'تصدیق کریں',
      developerHeading: 'تیار کردہ و ڈیزائن کردہ',
    },
    ai: {
      title: 'اسلامی AI اسسٹنٹ',
      subtitle: 'قرآن، صحیح احادیث اور مستند فقہی کتب کی روشنی میں',
      placeholder: 'قرآن، حدیث، فقہ حنفی یا خطبہ کے بارے میں اپنا سوال لکھیں...',
      send: 'بھیجیں',
      newChat: 'نئی گفتگو',
      history: 'ہسٹری',
      bookmarks: 'محفوظ',
      voiceStart: 'آواز سے لکھیں',
      voiceStop: 'سن رہا ہے...',
      speak: 'سنیں',
      stopSpeak: 'روکیں',
      thinking: 'مستند حوالہ جات کی روشنی میں جواب تیار ہو رہا ہے...',
      disclaimer:
        'یہ اسسٹنٹ من گھڑت حوالوں سے سختی سے پرہیز کرتا ہے۔ حتمی شرعی فتویٰ کے لیے مستند عالمِ دین سے رجوع فرمائیں۔',
      noHistory: 'ابھی کوئی محفوظ گفتگو موجود نہیں۔',
      modes: {
        general: 'عام سوال و جواب',
        hanafi: 'فقہ حنفی',
        comparative: 'تقابلی فقہ',
        research: 'اسلامی تحقیق',
        article: 'مضمون نگاری',
        khutbah: 'عربی خطبہ',
        speech: 'تقریر / بیان',
        translate: 'ترجمہ',
        shamela: 'کلاسیکی کتب',
      },
    },
  },
  ar: {
    appName: 'عالمِ اسلام AI',
    appNameNative: 'Islamic World AI',
    tagline: 'العلم الشرعي الموثّق والعبادات اليومية والأدوات الإسلامية',
    dir: 'rtl',
    nav: {
      dashboard: 'الرئيسية',
      'ai-chat': 'المساعد الإسلامي',
      prayer: 'الصلاة والقبلة',
      quran: 'القرآن الكريم',
      tahajjud: 'التهجد والنوافل',
      qaza: 'متابعة القضاء',
      azkar: 'الأذكار والتسبيح',
      inheritance: 'المواريث',
      zakat: 'الزكاة والفطر',
      will: 'الوصية الشرعية',
      hajj: 'الحج والعمرة',
      calendar: 'التقويم الهجري',
      library: 'المكتبة الرقمية',
      explorer: 'استكشف المزيد',
      settings: 'الإعدادات والخطوط',
    },
    groups: {
      overview: 'نظرة عامة',
      worship: 'العبادات اليومية',
      knowledge: 'العلم والذكاء',
      calculators: 'الحاسبات الشرعية',
      system: 'التفضيلات',
    },
    prayers: {
      fajr: 'الفجر',
      sunrise: 'الشروق',
      dhuhr: 'الظهر',
      asr: 'العصر',
      maghrib: 'المغرب',
      isha: 'العشاء',
      tahajjud: 'التهجد (الثلث الأخير)',
      ishraq: 'الإشراق',
      chasht: 'الضحى',
      awwabeen: 'الأوابين',
      done: 'تمت',
      next: 'التالية',
      log: 'تسجيل',
      startsIn: 'يتبقى',
    },
    dashboard: {
      askAi: 'اسأل المساعد الإسلامي',
      qibla: 'القبلة',
      jummahNote: 'جمعة مباركة — لا تنسَ قراءة سورة الكهف والإكثار من الصلاة على النبي ﷺ.',
      salahTracker: 'متابعة الصلوات اليومية',
      completedSuffix: 'مكتملة',
      openSchedule: 'فتح جدول الصلاة والتقارير',
      naflWindows: 'أوقات التهجد والنوافل',
      planner: 'المخطط',
      dailyVerse: 'آية اليوم من القرآن الكريم',
      readSurah: 'قراءة السورة',
      askAboutVerse: 'اسأل عن تفسير الآية',
      dailyHadith: 'حديث اليوم',
      exploreExplanation: 'استعراض الشرح',
      coreModules: 'الأقسام الرئيسية',
      hijriCalendar: 'التقويم الهجري',
      moduleDescs: {
        'ai-chat': 'إجابات بالعربية والأردية والإنجليزية',
        quran: 'النص الكامل والتلاوة',
        prayer: 'المواقيت واتجاه القبلة',
        azkar: 'الأذكار اليومية والمسبحة',
        zakat: 'حساب النصاب وزكاة الفطر',
        inheritance: 'المواريث وتقرير PDF',
        will: 'مسودة الوصية الشرعية',
        hajj: 'مناسك الحج والعمرة',
      },
    },
    common: {
      save: 'حفظ',
      cancel: 'إلغاء',
      reset: 'إعادة ضبط',
      copy: 'نسخ',
      copied: 'تم النسخ',
      share: 'مشاركة',
      bookmark: 'حفظ المرجع',
      bookmarked: 'محفوظ',
      delete: 'حذف',
      search: 'بحث',
      loading: 'جارٍ التحميل...',
      offline: 'وضع غير متصل — يتم عرض البيانات المحفوظة',
      exportPdf: 'تصدير PDF',
      clear: 'مسح',
      close: 'إغلاق',
      installApp: 'تثبيت',
      back: 'رجوع',
      nextPrayer: 'الصلاة القادمة',
      today: 'اليوم',
      references: 'المراجع',
      scholarNotice:
        'يُرجى التحقق من الأحكام النهائية في المسائل الشخصية والمواريث والطلاق والمعاملات المالية لدى عالم شرعي مؤهل.',
      lightMode: 'فاتح',
      darkMode: 'داكن',
      skip: 'تخطي',
      home: 'الرئيسية',
      more: 'المزيد',
      aiTab: 'الذكاء',
      prayerTab: 'الصلاة',
      quranTab: 'القرآن',
    },
    settings: {
      title: 'الإعدادات والخطوط والتعريف',
      subtitle: 'اختر اللغة والخطوط العربية والأردية والإنجليزية والمظهر والمذهب.',
      appLanguage: 'لغة التطبيق',
      theme: 'المظهر',
      primaryFiqh: 'المذهب الفقهي الأساسي',
      fontStudioTitle: 'مكتبة الخطوط (العربية والأردية والإنجليزية)',
      fontStudioSubtitle: 'اختر خطك المفضل لكل لغة ليُطبّق فوراً في جميع صفحات التطبيق.',
      urduFontLabel: 'الخط الأردي',
      arabicFontLabel: 'الخط العربي والقرآن',
      englishFontLabel: 'الخط الإنجليزي',
      widgetsTitle: 'أجزاء الصفحة الرئيسية',
      widgetLabels: {
        showHeroPrayer: 'عدّاد الصلاة وصور الحرمين الشريفين',
        showWorshipSummary: 'مؤشر الصلوات اليومية',
        showNaflTimes: 'أوقات التهجد والنوافل',
        showDailyVerse: 'آية اليوم',
        showDailyHadith: 'حديث اليوم',
        showQuickLaunch: 'شبكة الأقسام السريعة',
      },
      localStorageNote:
        'تُحفظ جميع سجلات الصلاة والقضاء والمحادثات والزكاة والوصية محلياً على جهازك فقط.',
      clearData: 'مسح البيانات المحلية',
      confirmErase: 'تأكيد المسح',
      developerHeading: 'تطوير وتصميم',
    },
    ai: {
      title: 'المساعد الإسلامي الذكي',
      subtitle: 'مستند إلى القرآن الكريم والسنة الصحيحة والمصادر الموثوقة',
      placeholder: 'اكتب سؤالك في القرآن أو الحديث أو الفقه أو طلب خطبة...',
      send: 'إرسال',
      newChat: 'محادثة جديدة',
      history: 'السجل',
      bookmarks: 'المحفوظات',
      voiceStart: 'إدخال صوتي',
      voiceStop: 'جارٍ الاستماع...',
      speak: 'استماع',
      stopSpeak: 'إيقاف',
      thinking: 'جارٍ إعداد الإجابة مع المراجع الموثقة...',
      disclaimer:
        'يلتزم المساعد بعدم اختلاق أي نصوص أو مراجع. للفتاوى الخاصة يُرجى مراجعة أهل العلم المعتمدين.',
      noHistory: 'لا توجد محادثات محفوظة بعد.',
      modes: {
        general: 'أسئلة عامة',
        hanafi: 'الفقه الحنفي',
        comparative: 'الفقه المقارن',
        research: 'بحث علمي',
        article: 'كتابة مقال',
        khutbah: 'خطبة جمعة',
        speech: 'إعداد محاضرة',
        translate: 'ترجمة',
        shamela: 'المصادر الكلاسيكية',
      },
    },
  },
};
