/**
 * Builds backend API URLs so the app works identically on:
 *  - Web / PWA / Play Store TWA (same-origin relative "/api/...")
 *  - Standalone Capacitor Android APK/AAB (set VITE_API_BASE_URL to your live HTTPS server URL)
 */
const RAW_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
const NORMALIZED_BASE = RAW_BASE.trim().replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return NORMALIZED_BASE ? `${NORMALIZED_BASE}${cleanPath}` : cleanPath;
}

export async function fetchJson(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null; message: string }> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    return {
      ok: false,
      status: 0,
      data: null,
      message: 'Could not connect to the AI server. Check your internet connection and backend configuration.',
    };
  }

  const raw = await response.text();
  const contentType = response.headers.get('content-type') || '';
  let data: Record<string, unknown> | null = null;

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') data = parsed as Record<string, unknown>;
    } catch {
      // HTML or non-JSON responses are handled below instead of leaking a JSON parse error.
    }
  }

  if (!response.ok || !data) {
    const serverMessage =
      data && typeof data.error === 'string'
        ? data.error
        : contentType.includes('text/html') || /^\s*</.test(raw)
          ? 'The server returned an invalid response (HTML instead of JSON). Verify VITE_API_BASE_URL and the deployed /api routes.'
          : `The AI server returned status ${response.status}. Please try again later.`;
    return { ok: false, status: response.status, data, message: serverMessage };
  }

  return { ok: true, status: response.status, data, message: '' };
}
