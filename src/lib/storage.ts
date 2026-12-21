import type { AppPreferences } from '../types/app';

const PREFIX = 'islamic_world_ai_v1_';

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Storage quota full or blocked — fail silently
  }
}

export function clearAllAppStorage(): void {
  try {
    const keys: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // ignore
  }
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  language: 'en',
  theme: 'dark',
  madhab: 'Hanafi',
  city: 'Makkah',
  country: 'Saudi Arabia',
  latitude: 21.4225,
  longitude: 39.8262,
  calcMethod: 4, // Umm al-Qura
  hijriOffset: 0,
  quranQari: 'ar.alafasy',
  quranDailyGoal: 20,
  quranTranslationLang: 'en',
  prayerNotifications: false,
  urduFont: 'Noto Nastaliq Urdu',
  arabicFont: 'Amiri',
  englishFont: 'Plus Jakarta Sans',
  widgets: {
    showHeroPrayer: true,
    showDailyVerse: true,
    showDailyHadith: true,
    showNaflTimes: true,
    showQuickLaunch: true,
    showWorshipSummary: true,
  },
};

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
