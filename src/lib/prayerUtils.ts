import type { PrayerTimesData } from '../types/app';
import { readStorage, writeStorage } from './storage';

// Exact Kaaba coordinates in Makkah
const KAABA_LAT = 21.422487;
const KAABA_LON = 39.826206;

export function calculateQiblaBearing(lat: number, lon: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);
  const dLon = toRad(KAABA_LON - lon);
  const y = Math.sin(dLon);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLon);
  const bearing = toDeg(Math.atan2(y, x));
  return (bearing + 360) % 360;
}

export function calculateDistanceToKaabaKm(lat: number, lon: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(KAABA_LAT - lat);
  const dLon = toRad(KAABA_LON - lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(KAABA_LAT)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  let diff = ((toDeg - fromDeg + 540) % 360) - 180;
  if (diff < -180) diff += 360;
  return diff;
}

export function getCardinalDirection(deg: number, lang: 'en' | 'ur' | 'ar' = 'en'): string {
  const idx = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
  const en = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const ur = ['شمال', 'شمال شمال مشرق', 'شمال مشرق', 'مشرق شمال مشرق', 'مشرق', 'مشرق جنوب مشرق', 'جنوب مشرق', 'جنوب جنوب مشرق', 'جنوب', 'جنوب جنوب مغرب', 'جنوب مغرب', 'مغرب جنوب مغرب', 'مغرب', 'مغرب شمال مغرب', 'شمال مغرب', 'شمال شمال مغرب'];
  const ar = ['الشمال', 'شمال شمال شرق', 'شمال شرق', 'شرق شمال شرق', 'الشرق', 'شرق جنوب شرق', 'جنوب شرق', 'جنوب جنوب شرق', 'الجنوب', 'جنوب جنوب غرب', 'جنوب غرب', 'غرب جنوب غرب', 'الغرب', 'غرب شمال غرب', 'شمال غرب', 'شمال شمال غرب'];
  return lang === 'ur' ? ur[idx] : lang === 'ar' ? ar[idx] : en[idx];
}

export const HIJRI_MONTHS = [
  { id: 'Muharram', en: 'Muharram', ur: 'محرم الحرام', ar: 'محرم' },
  { id: 'Safar', en: 'Safar', ur: 'صفر المظفر', ar: 'صفر' },
  { id: 'Rabi al-Awwal', en: 'Rabi‘ al-Awwal', ur: 'ربیع الاول', ar: 'ربيع الأول' },
  { id: 'Rabi al-Thani', en: 'Rabi‘ al-Thani', ur: 'ربیع الثانی', ar: 'ربيع الثاني' },
  { id: 'Jumada al-Ula', en: 'Jumada al-Ula', ur: 'جمادی الاول', ar: 'جمادى الأولى' },
  { id: 'Jumada al-Akhirah', en: 'Jumada al-Akhirah', ur: 'جمادی الثانی', ar: 'جمادى الآخرة' },
  { id: 'Rajab', en: 'Rajab', ur: 'رجب المرجب', ar: 'رجب' },
  { id: 'Shaban', en: 'Sha‘ban', ur: 'شعبان المعظم', ar: 'شعبان' },
  { id: 'Ramadan', en: 'Ramadan', ur: 'رمضان المبارک', ar: 'رمضان' },
  { id: 'Shawwal', en: 'Shawwal', ur: 'شوال المکرم', ar: 'شوال' },
  { id: 'Dhul Qadah', en: 'Dhul Qa‘dah', ur: 'ذوالقعدۃ', ar: 'ذو القعدة' },
  { id: 'Dhul Hijjah', en: 'Dhul Hijjah', ur: 'ذوالحجۃ', ar: 'ذو الحجة' },
];

export function parseTimeToMinutes(timeStr: string): number {
  const clean = (timeStr || '00:00').split(' ')[0];
  const [h, m] = clean.split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

export function formatMinutesTo12h(totalMinutes: number): string {
  const norm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatHHMMTo12h(timeStr: string): string {
  return formatMinutesTo12h(parseTimeToMinutes(timeStr));
}

export interface NaflTimes {
  tahajjudStart: string;
  islamicMidnight: string;
  ishraq: string;
  chashtStart: string;
  chashtEnd: string;
  awwabeen: string;
  sehriEnd: string;
  iftar: string;
}

export function computeNaflTimes(times: PrayerTimesData): NaflTimes {
  const fajr = parseTimeToMinutes(times.Fajr);
  const sunrise = parseTimeToMinutes(times.Sunrise);
  const dhuhr = parseTimeToMinutes(times.Dhuhr);
  const maghrib = parseTimeToMinutes(times.Maghrib);

  // Night duration from Maghrib to next Fajr
  const nightDuration = (fajr + 1440 - maghrib) % 1440;
  const islamicMidnight = maghrib + nightDuration / 2;
  const lastThirdStart = maghrib + (nightDuration * 2) / 3;

  return {
    tahajjudStart: formatMinutesTo12h(lastThirdStart),
    islamicMidnight: formatMinutesTo12h(islamicMidnight),
    ishraq: formatMinutesTo12h(sunrise + 15),
    chashtStart: formatMinutesTo12h(sunrise + 25),
    chashtEnd: formatMinutesTo12h(dhuhr - 15),
    awwabeen: formatMinutesTo12h(maghrib + 12),
    sehriEnd: formatMinutesTo12h(fajr - 5),
    iftar: formatMinutesTo12h(maghrib),
  };
}

export interface NextPrayerInfo {
  name: string;
  time: string;
  remainingMs: number;
  countdown: string;
}

export function getNextPrayer(times: PrayerTimesData, now: Date = new Date()): NextPrayerInfo {
  const ordered = [
    { name: 'Fajr', time: times.Fajr },
    { name: 'Sunrise', time: times.Sunrise },
    { name: 'Dhuhr', time: times.Dhuhr },
    { name: 'Asr', time: times.Asr },
    { name: 'Maghrib', time: times.Maghrib },
    { name: 'Isha', time: times.Isha },
  ];

  const nowMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  let target = ordered.find((p) => parseTimeToMinutes(p.time) > nowMinutes);
  let deltaMin = 0;

  if (target) {
    deltaMin = parseTimeToMinutes(target.time) - nowMinutes;
  } else {
    target = ordered[0];
    deltaMin = 1440 - nowMinutes + parseTimeToMinutes(target.time);
  }

  const remainingMs = Math.max(0, Math.round(deltaMin * 60 * 1000));
  const hrs = Math.floor(remainingMs / 3600000);
  const mins = Math.floor((remainingMs % 3600000) / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000);

  return {
    name: target.name,
    time: formatHHMMTo12h(target.time),
    remainingMs,
    countdown: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
  };
}

export const CALCULATION_METHODS = [
  { id: 1, name: 'University of Islamic Sciences, Karachi' },
  { id: 2, name: 'ISNA (North America)' },
  { id: 3, name: 'Muslim World League (MWL)' },
  { id: 4, name: 'Umm Al-Qura University, Makkah' },
  { id: 5, name: 'Egyptian General Authority' },
  { id: 13, name: 'Diyanet, Turkey' },
];

export const POPULAR_CITIES = [
  { city: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lon: 39.8262, method: 4 },
  { city: 'Madinah', country: 'Saudi Arabia', lat: 24.4686, lon: 39.6142, method: 4 },
  { city: 'Karachi', country: 'Pakistan', lat: 24.8607, lon: 67.0011, method: 1 },
  { city: 'Lahore', country: 'Pakistan', lat: 31.5497, lon: 74.3436, method: 1 },
  { city: 'Islamabad', country: 'Pakistan', lat: 33.6844, lon: 73.0479, method: 1 },
  { city: 'Delhi', country: 'India', lat: 28.6139, lon: 77.209, method: 1 },
  { city: 'Mumbai', country: 'India', lat: 19.076, lon: 72.8777, method: 1 },
  { city: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lon: 90.4125, method: 1 },
  { city: 'Istanbul', country: 'Turkey', lat: 41.0082, lon: 28.9784, method: 13 },
  { city: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357, method: 5 },
  { city: 'London', country: 'United Kingdom', lat: 51.5072, lon: -0.1276, method: 3 },
  { city: 'New York', country: 'United States', lat: 40.7128, lon: -74.006, method: 2 },
  { city: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708, method: 4 },
  { city: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lon: 101.6869, method: 3 },
];

export async function fetchPrayerTimes(params: {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  method: number;
  school: 'hanafi' | 'standard';
  hijriOffset: number;
}): Promise<PrayerTimesData> {
  const schoolParam = params.school === 'hanafi' ? 1 : 0;
  const cacheKey = `prayer_${params.latitude.toFixed(2)}_${params.longitude.toFixed(2)}_${params.method}_${schoolParam}_${new Date().toISOString().slice(0, 10)}`;

  try {
    const url = `https://api.aladhan.com/v1/timings?latitude=${params.latitude}&longitude=${params.longitude}&method=${params.method}&school=${schoolParam}&adjustment=${params.hijriOffset}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Aladhan request failed');
    const json = await res.json();
    const t = json.data.timings;
    const h = json.data.date.hijri;
    const g = json.data.date.gregorian;

    const data: PrayerTimesData = {
      Fajr: t.Fajr,
      Sunrise: t.Sunrise,
      Dhuhr: t.Dhuhr,
      Asr: t.Asr,
      Maghrib: t.Maghrib,
      Isha: t.Isha,
      Midnight: t.Midnight,
      Lastthird: t.Lastthird,
      city: params.city,
      country: params.country,
      latitude: params.latitude,
      longitude: params.longitude,
      hijriDate: `${h.day} ${h.month.en} ${h.year} AH`,
      hijriMonth: h.month.en,
      hijriYear: h.year,
      gregorianDate: `${g.weekday.en}, ${g.day} ${g.month.en} ${g.year}`,
      methodName: json.data.meta.method?.name || 'Standard',
      school: params.school,
      source: 'aladhan',
    };
    writeStorage(cacheKey, data);
    writeStorage('prayer_last', data);
    return data;
  } catch {
    const cached =
      readStorage<PrayerTimesData | null>(cacheKey, null) ||
      readStorage<PrayerTimesData | null>('prayer_last', null);
    if (cached) {
      return { ...cached, source: 'offline-cache' };
    }
    // Honest fallback defaults if completely offline on very first load
    return {
      Fajr: '05:18',
      Sunrise: '06:38',
      Dhuhr: '12:22',
      Asr: params.school === 'hanafi' ? '16:12' : '15:30',
      Maghrib: '18:06',
      Isha: '19:36',
      city: params.city,
      country: params.country,
      latitude: params.latitude,
      longitude: params.longitude,
      hijriDate: formatHijriDateWithOffset(new Date(), params.hijriOffset, 'en'),
      hijriMonth: 'Islamic Month',
      hijriYear: '',
      gregorianDate: new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      methodName: 'Offline Reference Estimate',
      school: params.school,
      source: 'offline-cache',
    };
  }
}

/**
 * Pure-JS fallback (Kuwaiti / tabular Islamic calendar) used only if an older
 * Android WebView lacks Intl islamic-umalqura support.
 */
function gregorianToTabularHijri(date: Date): { day: number; monthIndex: number; year: number } {
  const gYear = date.getFullYear();
  const gMonth = date.getMonth() + 1;
  const gDay = date.getDate();

  const a = Math.floor((14 - gMonth) / 12);
  const y = gYear + 4800 - a;
  const m = gMonth + 12 * a - 3;
  const jd =
    gDay +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;

  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * l) / 709);
  const hDay = l - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  return {
    day: Math.max(1, Math.min(30, hDay)),
    monthIndex: Math.max(0, Math.min(11, hMonth - 1)),
    year: hYear,
  };
}

function getHijriEraSuffix(locale: string): string {
  return locale === 'ur' ? 'ہجری' : locale === 'ar' ? 'هـ' : 'AH';
}

function sanitizeHijriString(raw: string, locale: string): string {
  const suffix = getHijriEraSuffix(locale);
  // Strip erroneous "BC", "B.C.", "BCE", "قبل مسیح", "ق.م." labels emitted by some Android WebViews
  return raw
    .replace(/\bB\.?\s?C\.?E?\.?\b/gi, suffix)
    .replace(/قبل\s*مسیح|ق\.?\s*م\.?/g, suffix)
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatHijriDateWithOffset(date: Date, offsetDays: number, locale = 'en'): string {
  const adjusted = new Date(date.getTime() + offsetDays * 86400000);
  const suffix = getHijriEraSuffix(locale);

  try {
    // Extract ONLY day/month/year parts (numeric month) and completely discard Intl's era part
    // to prevent the Chromium/Android ICU bug that labels Hijri dates as "BC".
    const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(adjusted);

    const dayVal = Number(parts.find((p) => p.type === 'day')?.value);
    const monthVal = Number(parts.find((p) => p.type === 'month')?.value);
    const yearVal = Number(parts.find((p) => p.type === 'year')?.value);

    if (
      Number.isFinite(dayVal) &&
      dayVal >= 1 &&
      dayVal <= 30 &&
      Number.isFinite(monthVal) &&
      monthVal >= 1 &&
      monthVal <= 12 &&
      Number.isFinite(yearVal) &&
      yearVal >= 1300
    ) {
      const m = HIJRI_MONTHS[monthVal - 1];
      const mName = locale === 'ur' ? m.ur : locale === 'ar' ? m.ar : m.en;
      return `${dayVal} ${mName} ${yearVal} ${suffix}`;
    }
  } catch {
    // fall through to tabular calculation
  }

  const fb = gregorianToTabularHijri(adjusted);
  const m = HIJRI_MONTHS[fb.monthIndex];
  const mName = locale === 'ur' ? m.ur : locale === 'ar' ? m.ar : m.en;
  return `${fb.day} ${mName} ${fb.year} ${suffix}`;
}

export function getDisplayHijriDate(
  prefs: {
    language: 'en' | 'ur' | 'ar';
    hijriOffset: number;
    customHijriDay?: number | null;
    customHijriMonth?: string | null;
    customHijriYear?: number | null;
  },
  fallbackApiDate?: string,
): string {
  const suffix = getHijriEraSuffix(prefs.language);
  if (prefs.customHijriDay && prefs.customHijriMonth && prefs.customHijriYear) {
    const m = HIJRI_MONTHS.find((x) => x.id === prefs.customHijriMonth);
    const mName = m
      ? prefs.language === 'ur'
        ? m.ur
        : prefs.language === 'ar'
          ? m.ar
          : m.en
      : prefs.customHijriMonth;
    return `${prefs.customHijriDay} ${mName} ${prefs.customHijriYear} ${suffix}`;
  }
  const formatted = formatHijriDateWithOffset(new Date(), prefs.hijriOffset, prefs.language);
  if (formatted) return sanitizeHijriString(formatted, prefs.language);
  return fallbackApiDate ? sanitizeHijriString(fallbackApiDate, prefs.language) : '';
}
