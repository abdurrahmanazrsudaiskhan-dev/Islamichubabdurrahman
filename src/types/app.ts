export type Language = 'en' | 'ur' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type Madhab = 'Hanafi' | 'Shafi' | 'Maliki' | 'Hanbali';

export type ModuleId =
  | 'dashboard'
  | 'ai-chat'
  | 'prayer'
  | 'quran'
  | 'tahajjud'
  | 'qaza'
  | 'azkar'
  | 'inheritance'
  | 'zakat'
  | 'will'
  | 'hajj'
  | 'calendar'
  | 'library'
  | 'explorer'
  | 'settings';

export type AIMode =
  | 'general'
  | 'hanafi'
  | 'comparative'
  | 'research'
  | 'article'
  | 'khutbah'
  | 'speech'
  | 'translate'
  | 'shamela';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  language: Language;
  mode: AIMode;
  bookmarked?: boolean;
  error?: boolean;
}

export interface ChatThread {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  mode: AIMode;
  language: Language;
  messages: ChatMessage[];
}

export interface PrayerTimesData {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  Midnight?: string;
  Lastthird?: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  hijriDate: string;
  hijriMonth: string;
  hijriYear: string;
  gregorianDate: string;
  methodName: string;
  school: 'hanafi' | 'standard';
  source: 'aladhan' | 'offline-cache';
}

export interface DailyPrayerLog {
  date: string; // YYYY-MM-DD
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  tahajjud?: boolean;
  ishraq?: boolean;
  chasht?: boolean;
  awwabeen?: boolean;
}

export interface QazaPrayerCounts {
  fajr: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
  witr: number;
  completedTotal: number;
  dailyTarget: number;
}

export interface QazaFastRecord {
  missedTotal: number;
  completed: number;
  fidyaDailyCost: number;
  currency: string;
  history: { date: string; note: string; delta: number }[];
}

export interface ZakatHistoryItem {
  id: string;
  date: string;
  totalAssets: number;
  deductions: number;
  netWealth: number;
  nisabType: 'gold' | 'silver';
  nisabValue: number;
  zakatDue: number;
  currency: string;
}

export interface WillData {
  language: Language;
  fullName: string;
  fatherOrSpouse: string;
  location: string;
  debts: string;
  amanat: string;
  wasiyyahBeneficiaries: string;
  funeralInstructions: string;
  witness1: string;
  witness2: string;
  executor: string;
  updatedAt: string;
}

export interface QuranBookmark {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabic: string;
  translation: string;
  note?: string;
  savedAt: string;
}

export interface DashboardWidgets {
  showHeroPrayer: boolean;
  showDailyVerse: boolean;
  showDailyHadith: boolean;
  showNaflTimes: boolean;
  showQuickLaunch: boolean;
  showWorshipSummary: boolean;
}

export interface AppPreferences {
  language: Language;
  theme: ThemeMode;
  madhab: Madhab;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  calcMethod: number; // Aladhan method id (1=Karachi, 2=ISNA, 3=MWL, 4=Makkah, 5=Egypt)
  hijriOffset: number; // -5 to +5
  customHijriDay?: number | null;
  customHijriMonth?: string | null;
  customHijriYear?: number | null;
  quranQari: string;
  quranDailyGoal: number; // pages/ayahs
  quranTranslationLang: 'ur' | 'en';
  prayerNotifications: boolean;
  urduFont: string;
  arabicFont: string;
  englishFont: string;
  widgets: DashboardWidgets;
}
