import type { Language } from '../types/app';

/**
 * Builds backend API URLs cleanly:
 *  - Web / hosted server: same-origin relative "/api/..."
 *  - Standalone Capacitor Android APK/AAB: baked-in build-time VITE_API_BASE_URL (live HTTPS server)
 */
const RAW_ENV_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
const ENV_NORMALIZED_BASE = RAW_ENV_BASE.trim().replace(/\/+$/, '').replace(/\/api$/, '');

export type ApiErrorCode =
  | 'missing-base'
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

function isTemporaryPreviewHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower.includes('ais-dev-') || lower.includes('ais-pre-');
}

function isLocalhostHost(hostname: string): boolean {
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

function normalizeBuildTimeServerUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '').replace(/\/api$/, '');
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === 'https:';
    const isLocalHttp = parsed.protocol === 'http:' && parsed.hostname === 'localhost';
    if (!isHttps && !isLocalHttp) return '';
    if (parsed.username || parsed.password) return '';
    if (isTemporaryPreviewHost(parsed.hostname)) return '';
    if (isNativeAndroidApp() && isLocalhostHost(parsed.hostname)) return '';
    return parsed.origin;
  } catch {
    return '';
  }
}

export function getApiBaseUrl(): string {
  return normalizeBuildTimeServerUrl(ENV_NORMALIZED_BASE);
}

export function isApiBaseConfigured(): boolean {
  if (getApiBaseUrl()) return true;
  return !isNativeAndroidApp();
}

export function apiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  return base ? `${base}${cleanPath}` : cleanPath;
}

function getFriendlyError(kind: ApiErrorCode, lang: Language): string {
  if (kind === 'missing-base' || kind === 'html-response' || kind === 'invalid-json' || kind === 'server') {
    return lang === 'ur'
      ? 'اس وقت اسلامی AI سروس سے رابطہ ممکن نہیں۔ براہِ کرم انٹرنیٹ کنکشن چیک کریں اور تھوڑی دیر بعد دوبارہ کوشش کریں۔'
      : lang === 'ar'
        ? 'خدمة الذكاء الاصطناعي غير متاحة حالياً. يرجى التحقق من اتصال الإنترنت والمحاولة بعد قليل.'
        : 'The Islamic AI service is currently unavailable. Please check your internet connection and try again shortly.';
  }
  if (kind === 'timeout') {
    return lang === 'ur'
      ? 'جواب آنے میں زیادہ وقت لگ گیا۔ براہِ کرم اپنا انٹرنیٹ کنکشن چیک کر کے دوبارہ کوشش کریں۔'
      : lang === 'ar'
        ? 'استغرقت الاستجابة وقتاً طويلاً. يرجى التحقق من اتصال الإنترنت والمحاولة مرة أخرى.'
        : 'The request took too long to respond. Please check your internet connection and try again.';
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
      ? 'آپ نے مختصر وقت میں بہت زیادہ سوالات پوچھ لیے ہیں۔ براہِ کرم ایک منٹ انتظار کر کے دوبارہ کوشش کریں۔'
      : lang === 'ar'
        ? 'تم إرسال عدد كبير من الأسئلة في وقت قصير. يرجى الانتظار دقيقة والمحاولة مرة أخرى.'
        : 'You have sent several questions quickly. Please wait a minute and try again.';
  }
  return lang === 'ur'
    ? 'انٹرنیٹ کنکشن میں مسئلہ ہے۔ براہِ کرم انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔'
    : lang === 'ar'
      ? 'تعذر الاتصال بالإنترنت. يرجى التحقق من الشبكة والمحاولة مرة أخرى.'
      : 'Could not connect right now. Please check your internet connection and try again.';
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
    throw new ApiError('html-response', getFriendlyError('html-response', language), res.status);
  }

  let data: (T & { error?: string }) | null = null;
  if (trimmed) {
    try {
      data = JSON.parse(trimmed) as T & { error?: string };
    } catch {
      throw new ApiError('invalid-json', getFriendlyError('invalid-json', language), res.status);
    }
  }

  if (!res.ok) {
    const rawErr =
      data && typeof data === 'object' && typeof data.error === 'string' ? data.error.trim() : '';
    const isInternalConfigMsg = /GEMINI_API_KEY|VITE_API_BASE_URL|Cloud Run|Secrets|API key/i.test(rawErr);
    if (res.status === 429) {
      throw new ApiError('rate-limit', getFriendlyError('rate-limit', language), res.status);
    }
    if (res.status === 504) {
      throw new ApiError('timeout', getFriendlyError('timeout', language), res.status);
    }
    const friendly =
      rawErr && !isInternalConfigMsg && res.status >= 400 && res.status < 500
        ? rawErr
        : getFriendlyError('server', language);
    throw new ApiError('server', friendly, res.status);
  }

  if (!data || typeof data !== 'object') {
    throw new ApiError('invalid-json', getFriendlyError('invalid-json', language), res.status);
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
  if (!isApiBaseConfigured()) {
    throw new ApiError('missing-base', getFriendlyError('missing-base', language));
  }

  const targetUrl = apiUrl(path);
  try {
    return await performSinglePost<T>(targetUrl, body, language, timeoutMs, externalSignal);
  } catch (err) {
    // One automatic retry for transient 502/503 upstream hiccups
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
