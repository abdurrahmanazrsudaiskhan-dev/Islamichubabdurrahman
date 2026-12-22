import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/usePWAInstall';

const APP_ICON_URL = '/src/assets/images/app_icon_emblem_1797826468359.jpg';

export const BrandEmblem: React.FC<{ size?: number; className?: string }> = ({
  size = 36,
  className = '',
}) => {
  const [imgErr, setImgErr] = useState(false);

  if (imgErr) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-xl bg-gradient-to-br from-emerald-700 to-[#0B2538] flex items-center justify-center border border-[#C89B3C]/40 shrink-0 ${className}`}
      >
        <svg viewBox="0 0 64 64" className="w-3/4 h-3/4">
          <rect x="18" y="18" width="28" height="28" fill="none" stroke="#E5C267" strokeWidth="3" />
          <rect
            x="18"
            y="18"
            width="28"
            height="28"
            transform="rotate(45 32 32)"
            fill="none"
            stroke="#E5C267"
            strokeWidth="3"
          />
          <path d="M35 23 A9 9 0 1 0 35 41 A7 7 0 1 1 35 23 Z" fill="#E5C267" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={APP_ICON_URL}
      alt="Islamic World AI emblem"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setImgErr(true)}
      className={`rounded-xl object-cover shrink-0 shadow-sm ${className}`}
      style={{ width: size, height: size }}
    />
  );
};

export const LedIconBadge: React.FC<{
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  delaySec?: number;
  className?: string;
}> = ({ children, size = 'md', delaySec = 0, className = '' }) => {
  const sizeClass =
    size === 'sm'
      ? 'w-9 h-9 text-white'
      : size === 'lg'
        ? 'w-14 h-14 text-white'
        : 'w-12 h-12 text-white';

  return (
    <span
      style={{ animationDelay: `-${delaySec}s` }}
      className={`led-orb inline-flex items-center justify-center shrink-0 transition-transform duration-200 ${sizeClass} ${className}`}
    >
      {children}
    </span>
  );
};

export const SplashScreen: React.FC<{
  onDone: () => void;
  language?: 'en' | 'ur' | 'ar';
}> = ({ onDone, language = 'ur' }) => {
  // Show authentic Salam splash briefly, then enter the app automatically — zero install prompts
  useEffect(() => {
    const timer = setTimeout(() => {
      onDone();
    }, 2200);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      onClick={onDone}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#04241B] via-[#061210] to-[#081C26] text-white islamic-pattern-subtle px-6 select-none cursor-pointer"
    >
      <div className="pointer-events-none absolute w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl" />

      <div className="relative flex flex-col items-center text-center animate-fade-up max-w-md w-full">
        <BrandEmblem
          size={84}
          className="rounded-3xl shadow-2xl shadow-emerald-950/90 ring-2 ring-[#E5C267]/35 mb-7"
        />

        <div className="flex items-center gap-3 w-48 mb-6 opacity-80">
          <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#E5C267]" />
          <span className="w-2 h-2 rotate-45 border border-[#E5C267]" />
          <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#E5C267]" />
        </div>

        <h1
          dir="rtl"
          className="font-arabic text-5xl sm:text-6xl font-bold tracking-normal text-[#F4D688] leading-[1.6] drop-shadow-[0_4px_24px_rgba(229,194,103,0.3)]"
        >
          السَّلَامُ عَلَيْكُمْ
        </h1>
        <p
          dir="rtl"
          className="font-arabic mt-1 text-2xl sm:text-3xl text-emerald-100/95 leading-[1.7]"
        >
          وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
        </p>

        <p
          dir={language === 'en' ? 'ltr' : 'rtl'}
          className={`mt-5 text-base sm:text-lg text-emerald-100/80 ${language === 'ur' ? 'font-urdu' : ''}`}
        >
          {language === 'ar'
            ? 'أهلاً وسهلاً بكم في عالمِ اسلام AI'
            : language === 'en'
              ? 'Welcome to Islamic World AI'
              : 'عالمِ اسلام AI میں خوش آمدید'}
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDone();
          }}
          className={`mt-9 px-8 py-3.5 text-base font-bold rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-950/60 border border-[#E5C267]/30 transition-all active:scale-95 cursor-pointer ${
            language === 'ur' ? 'font-urdu' : ''
          }`}
        >
          {language === 'ar'
            ? 'وعليكم السلام — دخول'
            : language === 'en'
              ? 'Enter App'
              : 'وعلیکم السلام — داخل ہوں'}
        </button>
      </div>
    </div>
  );
};

export const OfflineIndicator: React.FC<{ message: string }> = ({ message }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-22 left-4 right-4 max-w-sm mx-auto z-40 inline-flex items-center justify-center gap-2 rounded-2xl bg-amber-600 text-white px-4 py-2.5 text-sm font-medium shadow-lg">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
};

export const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => (
  <div className="flex flex-col gap-3 mb-6">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F241D] dark:text-[#F2F7F4]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 text-sm sm:text-base text-[#4A6158] dark:text-[#9BB5AA] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  </div>
);

export const ScholarNotice: React.FC<{ text: string }> = ({ text }) => (
  <div className="mt-6 rounded-2xl bg-amber-500/10 dark:bg-amber-400/12 border border-amber-600/20 dark:border-amber-400/20 px-4 py-3.5 text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
    {text}
  </div>
);
