import type { Language } from '../types/app';

/**
 * Builds backend API URLs so the app works reliably across:
 *  - Web / hosted server (same-origin relative "/api/...")
 *  - Standalone Capacitor Android APK/AAB (set VITE_API_BASE_URL to your live HTTPS server URL)
 */
const RAW_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
const NORMALIZED_BASE = RAW_BASE.trim().replace(/\/+$/, '');

export function isNativeAndroidApp(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string };
  };
  if (typeof win.Capacitor?.isNativePlatform === 'function' && win.Capacitor.isNativePlatform()) {
    return true;
  }
  const { protocol, hostname } = window.location;
  return (
    protocol === 'capacitor:' ||
    protocol === 'ionic:' ||
    hostname === 'app.islamicworld.ai'
  );
}

export function isApiBaseConfigured(): boolean {
  if (NORMALIZED_BASE) {
    return NORMALIZED_BASE.startsWith('https://') || NORMALIZED_BASE.startsWith('http://localhost');
  }
  return !isNativeAndroidApp();
}

export function getApiBaseUrl(): string {
  return NORMALIZED_BASE;
}

export function apiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return NORMALIZED_BASE ? `${NORMALIZED_BASE}${cleanPath}` : cleanPath;
}

function getFriendlyError(
  kind: 'missing-base' | 'html-response' | 'network' | 'timeout' | 'server' | 'invalid-json',
  lang: Language,
  status?: number,
): string {
  if (kind === 'missing-base') {
    return lang === 'ur'
      ? 'اس اینڈرائیڈ APK میں AI سرور کا لنک (VITE_API_BASE_URL) سیٹ نہیں ہے۔ براہِ کرم APK بناتے وقت اپنا لائیو HTTPS بیک اینڈ URL شامل کریں۔'
      : lang === 'ar'
        ? 'لم يتم ضبط رابط خادم الذكاء الاصطناعي (VITE_API_BASE_URL) في ملف APK هذا. يرجى تضمين رابط HTTPS للخادم عند بناء التطبيق.'
        : 'AI server URL (VITE_API_BASE_URL) is not configured for this Android APK build. Please set your live HTTPS backend URL in GitHub Actions variables and rebuild the APK.';
  }
  if (kind === 'html-response' || kind === 'invalid-json') {
    return lang === 'ur'
      ? 'AI سرور سے JSON کے بجائے ویب صفحہ موصول ہوا۔ براہِ کرم چیک کریں کہ بیک اینڈ سرور آن لائن ہے اور API لنک درست ہے۔'
      : lang === 'ar'
        ? 'أعاد الخادم صفحة ويب بدلاً من استجابة JSON. يرجى التحقق من أن خادم الـ API يعمل وأن الرابط صحيح.'
        : 'The AI server returned a web page instead of a valid JSON response. Please verify the backend API URL is live and reachable.';
  }
  if (kind === 'timeout') {
    return lang === 'ur'
      ? 'سرور سے جواب آنے میں زیادہ وقت لگ گیا۔ براہِ کرم انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔'
      : lang === 'ar'
        ? 'استغرقت الاستجابة وقتاً طويلاً. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
        : 'The AI request timed out. Please check your internet connection and try again.';
  }
  if (kind === 'network') {
    return lang === 'ur'
      ? 'AI سرور سے رابطہ نہیں ہو سکا۔ براہِ کرم اپنا انٹرنیٹ کنکشن چیک کریں اور دوبارہ کوشش کریں۔'
      : lang === 'ar'
        ? 'تعذر الاتصال بخادم الذكاء الاصطناعي. يرجى التحقق من اتصالك بالإنترنت.'
        : 'Could not connect to the Islamic AI server. Please check your internet connection and try again.';
  }
  return lang === 'ur'
    ? `AI سرور پر عارضی مسئلہ آیا (${status || 500})۔ براہِ کرم تھوڑی دیر بعد دوبارہ کوشش کریں۔`
    : lang === 'ar'
      ? `حدث خطأ مؤقت في خادم الذكاء الاصطناعي (${status || 500}). يرجى المحاولة بعد قليل.`
      : `The AI server encountered an issue (${status || 500}). Please try again shortly.`;
}

export async function postApiJson<T>(
  path: string,
  body: Record<string, unknown>,
  language: Language = 'en',
  timeoutMs = 45000,
): Promise<T> {
  // Never fetch relative "/api/..." inside a local Capacitor Android shell where it resolves to index.html
  if (!isApiBaseConfigured()) {
    throw new Error(getFriendlyError('missing-base', language));
  }

  const targetUrl = apiUrl(path);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(getFriendlyError('timeout', language));
    }
    throw new Error(getFriendlyError('network', language));
  }
  clearTimeout(timer);

  const rawText = await res.text();
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const trimmed = rawText.trim();
  const looksLikeHtml =
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<HTML') ||
    contentType.includes('text/html');

  if (looksLikeHtml) {
    throw new Error(getFriendlyError('html-response', language, res.status));
  }

  let data: (T & { error?: string }) | null = null;
  if (trimmed) {
    try {
      data = JSON.parse(trimmed) as T & { error?: string };
    } catch {
      throw new Error(getFriendlyError('invalid-json', language, res.status));
    }
  }

  if (!res.ok) {
    const serverMsg =
      data && typeof data === 'object' && typeof data.error === 'string' && data.error.trim()
        ? data.error.trim()
        : getFriendlyError('server', language, res.status);
    throw new Error(serverMsg);
  }

  if (!data || typeof data !== 'object') {
    throw new Error(getFriendlyError('invalid-json', language, res.status));
  }

  return data;
}
