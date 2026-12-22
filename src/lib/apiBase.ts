import type { Language } from '../types/app';

/**
 * Builds backend API URLs so the app works reliably across:
 *  - Web / hosted server (same-origin relative "/api/...")
 *  - Standalone Capacitor Android APK/AAB (set VITE_API_BASE_URL to your live HTTPS server URL)
 */
const RAW_ENV_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
const ENV_NORMALIZED_BASE = RAW_ENV_BASE.trim().replace(/\/+$/, '');
const STORAGE_KEY_API_BASE = 'iw_api_base_url';

export function normalizeAndValidateServerUrl(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === 'https:';
    const isLocalHttp = parsed.protocol === 'http:' && parsed.hostname === 'localhost';
    if (!isHttps && !isLocalHttp) return null;
    if (parsed.username || parsed.password) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function readSavedBase(): string {
  if (typeof window === 'undefined') return '';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY_API_BASE) || '';
    return normalizeAndValidateServerUrl(stored) || '';
  } catch {
    return '';
  }
}

export function saveApiBaseUrl(rawUrl: string): string | null {
  const valid = normalizeAndValidateServerUrl(rawUrl);
  if (!valid) return null;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY_API_BASE, valid);
    } catch {
      // ignore storage errors
    }
  }
  return valid;
}

export function clearSavedApiBaseUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY_API_BASE);
  } catch {
    // ignore storage errors
  }
}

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

export function getApiBaseUrl(): string {
  const saved = readSavedBase();
  if (saved) return saved;
  return normalizeAndValidateServerUrl(ENV_NORMALIZED_BASE) || '';
}

export function isApiBaseConfigured(): boolean {
  const base = getApiBaseUrl();
  if (base) return true;
  return !isNativeAndroidApp();
}

export function apiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  return base ? `${base}${cleanPath}` : cleanPath;
}

export async function testApiHealth(
  rawUrl: string,
  lang: Language = 'en',
): Promise<{ ok: boolean; normalizedUrl?: string; message: string }> {
  const valid = normalizeAndValidateServerUrl(rawUrl);
  if (!valid) {
    return {
      ok: false,
      message:
        lang === 'ur'
          ? 'براہِ کرم درست https:// سرور لنک لکھیں۔'
          : lang === 'ar'
            ? 'يرجى إدخال رابط خادم https:// صحيح.'
            : 'Please enter a valid https:// server URL.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(`${valid}/api/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    const text = (await res.text()).trim();
    if (text.startsWith('<') || !text) {
      return {
        ok: false,
        message:
          lang === 'ur'
            ? 'اس لنک سے AI سرور کا JSON جواب نہیں ملا (یہ پریویو یا لاگ اِن صفحہ ہو سکتا ہے)۔ براہِ کرم پبلش شدہ پبلک HTTPS لنک استعمال کریں۔'
            : lang === 'ar'
              ? 'لم يُرجع هذا الرابط استجابة JSON صالحة (قد يكون رابط معاينة أو تسجيل دخول). استخدم الرابط العام المنشور.'
              : 'This URL returned a web/login page instead of JSON. Please use your published public HTTPS backend URL.',
      };
    }
    const json = JSON.parse(text) as { ok?: boolean; hasGeminiKey?: boolean };
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        message:
          lang === 'ur'
            ? 'سرور آن لائن نہیں ملا یا غلط جواب آیا۔'
            : lang === 'ar'
              ? 'الخادم لم يُرجع حالة جاهزة.'
              : 'Server did not return a healthy status.',
      };
    }
    if (!json.hasGeminiKey) {
      return {
        ok: false,
        message:
          lang === 'ur'
            ? 'سرور مل گیا ہے، لیکن اس سرور پر GEMINI_API_KEY سیٹ نہیں ہے۔'
            : lang === 'ar'
              ? 'تم الاتصال بالخادم، لكن GEMINI_API_KEY غير مضبوط على الخادم.'
              : 'Connected to the server, but GEMINI_API_KEY is not set on the server.',
      };
    }
    return {
      ok: true,
      normalizedUrl: valid,
      message:
        lang === 'ur'
          ? 'ماشاءاللہ! AI سرور کامیابی سے منسلک ہو گیا۔'
          : lang === 'ar'
            ? 'تم الاتصال بخادم الذكاء الاصطناعي بنجاح!'
            : 'Connected to Islamic World AI server successfully!',
    };
  } catch {
    clearTimeout(timer);
    return {
      ok: false,
      message:
        lang === 'ur'
          ? 'اس لنک سے رابطہ نہیں ہو سکا۔ انٹرنیٹ اور لنک دوبارہ چیک کریں۔'
          : lang === 'ar'
            ? 'تعذر الاتصال بهذا الرابط. تحقق من الإنترنت والرابط.'
            : 'Could not reach this server URL. Check your internet connection and URL.',
    };
  }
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
