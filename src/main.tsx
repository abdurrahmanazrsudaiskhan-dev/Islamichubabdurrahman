import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import '@fontsource/noto-nastaliq-urdu/400.css';
import '@fontsource/noto-nastaliq-urdu/700.css';
import '@fontsource/amiri/400.css';
import '@fontsource/amiri/700.css';
import '@fontsource/scheherazade-new/400.css';
import '@fontsource/scheherazade-new/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unexpected loading error',
    };
  }

  handleRecover = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // ignore cleanup failures
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen flex flex-col items-center justify-center bg-[#061210] text-white p-6 text-center gap-4"
        >
          <h1 className="text-2xl font-bold text-[#F3D587]">ایپ لوڈ کرنے میں مسئلہ آیا</h1>
          <p className="text-sm text-emerald-100/80 max-w-md leading-relaxed">
            پرانے کیش کی وجہ سے اسکرین رک سکتی ہے۔ نیچے بٹن دبا کر صاف کر کے دوبارہ کھولیں۔
          </p>
          <p dir="ltr" className="text-xs text-emerald-200/60 max-w-md break-words">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => void this.handleRecover()}
            className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold cursor-pointer"
          >
            کیش صاف کر کے دوبارہ کھولیں
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Register Service Worker for true offline support & Chrome PWA installability
const isNativeApp =
  typeof window !== 'undefined' &&
  Boolean((window as unknown as { Capacitor?: unknown }).Capacitor);

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && !isNativeApp) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then((reg) => {
        reg.update().catch(() => undefined);
      })
      .catch(() => {
        // Ignore registration error inside restricted contexts
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>,
);
