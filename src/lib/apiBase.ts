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
