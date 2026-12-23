import type { Language } from '../types/app';

/**
 * Builds backend API URLs so the app works reliably across:
 *  - Web / hosted server (same-origin relative "/api/...")
 *  - Standalone Capacitor Android APK/AAB (set VITE_API_BASE_URL to your live HTTPS server URL)
 */
const RAW_ENV_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
const ENV_NORMALIZED_BASE = RAW_ENV_BASE.trim().replace(/\/+$/, '');
const STORAGE_KEY_API_BASE = 'iw_api_base_url';

export type ApiErrorCode =
  | 'missing-base'
  | 'preview-url'
  | 'html-response'
  | 'network'
  | 'timeout'
  | 'rate-limit'
  | 'server'
  | 'invalid-json'
  | 'aborted';

export class ApiError extends Error {
  code: ApiErrorCode;
  status?: number;

  constructor(code: ApiErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export function isTemporaryPreviewHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower.includes('ais-dev-') || lower.includes('ais-pre-');
}

export function isLocalhostHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === 'localhost' || lower === '127.0.0.1' || lower === '0.0.0.0' || lower === '::1';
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

export function normalizeAndValidateServerUrl(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === 'https:';
    const isLocalHttp = parsed.protocol === 'http:' && parsed.hostname === 'localhost';
    if (!isHttps && !isLocalHttp) return null;
    if (parsed.username || parsed.password) return null;
    if (isTemporaryPreviewHost(parsed.hostname)) return null;
    // Never allow localhost inside a standalone Android APK
    if (isNativeAndroidApp() && isLocalhostHost(parsed.hostname)) return null;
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

export function getApiBaseUrl(): string {
  const saved = readSavedBase();
  if (saved) return saved;
  return normalizeAndValidateServerUrl(ENV_NORMALIZED_BASE) || '';
}

export function getApiBaseSource(): 'saved' | 'env' | 'same-origin' | 'none' {
  if (readSavedBase()) return 'saved';
  if (normalizeAndValidateServerUrl(ENV_NORMALIZED_BASE)) return 'env';
  if (!isNativeAndroidApp()) return 'same-origin';
  return 'none';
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
  const trimmed = rawUrl.trim();
  try {
    const candidate = new URL(trimmed);
    if (isTemporaryPreviewHost(candidate.hostname)) {
      return {
        ok: false,
        message:
          lang === 'ur'
            ? 'یہ عارضی AI Studio پریویو لنک ہے جو لاگ اِن صفحہ واپس کرتا ہے۔ براہِ کرم اپنا پبلک Cloud Run HTTPS لنک درج کریں۔'
            : lang === 'ar'
              ? 'هذا رابط معاينة مؤقت من AI Studio يُرجع صفحة تسجيل دخول. يرجى إدخال رابط خادم Cloud Run العام.'
              : 'This is a temporary AI Studio preview URL (it requires login and returns HTML). Please enter your deployed public HTTPS backend URL.',
      };
    }
    if (isNativeAndroidApp() && isLocalhostHost(candidate.hostname)) {
      return {
        ok: false,
        message:
          lang === 'ur'
            ? 'اینڈرائیڈ APK میں localhost کام نہیں کرتا۔ براہِ کرم لائیو https:// سرور لنک درج کریں۔'
            : lang === 'ar'
              ? 'لا يعمل localhost داخل تطبيق Android. يرجى إدخال رابط https:// عام.'
              : 'localhost cannot be reached from an Android APK. Please enter your live https:// backend URL.',
      };
    }
  } catch {
    // fall through to invalid URL message below
  }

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
  const timer = setTimeout(() => controller.abort(), 12000);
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
  kind: ApiErrorCode,
  lang: Language,
  status?: number,
): string {
  if (kind === 'missing-base') {
    return lang === 'ur'
      ? 'اس اینڈرائیڈ APK میں AI سرور کا لنک (VITE_API_BASE_URL) سیٹ نہیں ہے۔ براہِ کرم APK بناتے وقت اپنا لائیو HTTPS بیک اینڈ URL شامل کریں یا نیچے درج کر کے ٹیسٹ کریں۔'
      : lang === 'ar'
        ? 'لم يتم ضبط رابط خادم الذكاء الاصطناعي (VITE_API_BASE_URL) في ملف APK هذا. يرجى تضمين رابط HTTPS للخادم عند بناء التطبيق أو إدخاله أدناه.'
        : 'AI server URL (VITE_API_BASE_URL) is not configured for this Android APK build. Set your live HTTPS backend URL in GitHub Actions variables and rebuild the APK, or connect it below.';
  }
  if (kind === 'preview-url') {
    return lang === 'ur'
      ? 'عارضی پریویو لنک اینڈرائیڈ APK میں کام نہیں کرتا۔ براہِ کرم اپنا لائیو Cloud Run HTTPS لنک استعمال کریں۔'
      : lang === 'ar'
        ? 'رابط المعاينة المؤقت لا يعمل داخل تطبيق Android. استخدم رابط Cloud Run العام.'
        : 'Temporary preview URLs cannot be used from the Android APK. Please use your deployed public HTTPS backend URL.';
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
  if (kind === 'aborted') {
    return lang === 'ur'
      ? 'درخواست منسوخ کر دی گئی۔'
      : lang === 'ar'
        ? 'تم إلغاء الطلب.'
        : 'Request cancelled.';
  }
  if (kind === 'rate-limit') {
    return lang === 'ur'
      ? 'بہت زیادہ سوالات موصول ہوئے۔ براہِ کرم ایک منٹ انتظار کر کے دوبارہ کوشش کریں۔'
      : lang === 'ar'
        ? 'تم إرسال عدد كبير من الطلبات. يرجى الانتظار دقيقة والمحاولة مرة أخرى.'
        : 'Too many requests right now. Please wait a moment and try again.';
  }
  if (kind === 'network') {
    return lang === 'ur'
      ? 'AI سرور سے رابطہ نہیں ہو سکا۔ براہِ کرم اپنا انٹرنیٹ کنکشن اور سرور لنک چیک کر کے دوبارہ کوشش کریں۔'
      : lang === 'ar'
        ? 'تعذر الاتصال بخادم الذكاء الاصطناعي. يرجى التحقق من اتصالك بالإنترنت ورابط الخادم.'
        : 'Could not connect to the Islamic AI server. Please check your internet connection and backend URL, then try again.';
  }
  return lang === 'ur'
    ? `AI سرور پر عارضی مسئلہ آیا (${status || 500})۔ براہِ کرم تھوڑی دیر بعد دوبارہ کوشش کریں۔`
    : lang === 'ar'
      ? `حدث خطأ مؤقت في خادم الذكاء الاصطناعي (${status || 500}). يرجى المحاولة بعد قليل.`
      : `The AI server encountered an issue (${status || 500}). Please try again shortly.`;
}

async function performSinglePost<T>(
  targetUrl: string,
  body: Record<string, unknown>,
  language: Language,
  timeoutMs: number,
  externalSignal?: AbortSignal,
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      throw new ApiError('aborted', getFriendlyError('aborted', language));
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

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
    if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
    if (externalSignal?.aborted) {
      throw new ApiError('aborted', getFriendlyError('aborted', language));
    }
    if (timedOut || (err instanceof Error && err.name === 'AbortError')) {
      throw new ApiError('timeout', getFriendlyError('timeout', language));
    }
    throw new ApiError('network', getFriendlyError('network', language));
  }
  clearTimeout(timer);
  if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);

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
    throw new ApiError('html-response', getFriendlyError('html-response', language, res.status), res.status);
  }

  let data: (T & { error?: string }) | null = null;
  if (trimmed) {
    try {
      data = JSON.parse(trimmed) as T & { error?: string };
    } catch {
      throw new ApiError('invalid-json', getFriendlyError('invalid-json', language, res.status), res.status);
    }
  }

  if (!res.ok) {
    const serverMsg =
      data && typeof data === 'object' && typeof data.error === 'string' && data.error.trim()
        ? data.error.trim()
        : getFriendlyError(res.status === 429 ? 'rate-limit' : 'server', language, res.status);
    const code: ApiErrorCode =
      res.status === 429 ? 'rate-limit' : res.status === 504 ? 'timeout' : 'server';
    throw new ApiError(code, serverMsg, res.status);
  }

  if (!data || typeof data !== 'object') {
    throw new ApiError('invalid-json', getFriendlyError('invalid-json', language, res.status), res.status);
  }

  return data;
}

export async function postApiJson<T>(
  path: string,
  body: Record<string, unknown>,
  language: Language = 'en',
  timeoutMs = 55000,
  externalSignal?: AbortSignal,
): Promise<T> {
  // Never fetch relative "/api/..." inside a local Capacitor Android shell where it resolves to index.html
  if (!isApiBaseConfigured()) {
    throw new ApiError('missing-base', getFriendlyError('missing-base', language));
  }

  const targetUrl = apiUrl(path);
  try {
    return await performSinglePost<T>(targetUrl, body, language, timeoutMs, externalSignal);
  } catch (err) {
    // One automatic retry for transient 502/503 upstream blips (never retries 4xx, rate limits, or aborts)
    if (
      err instanceof ApiError &&
      err.code === 'server' &&
      (err.status === 502 || err.status === 503) &&
      !externalSignal?.aborted
    ) {
      await new Promise((resolve) => setTimeout(resolve, 900));
      if (!externalSignal?.aborted) {
        return performSinglePost<T>(targetUrl, body, language, timeoutMs, externalSignal);
      }
    }
    throw err;
  }
}
