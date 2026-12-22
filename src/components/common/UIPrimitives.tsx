import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/usePWAInstall';

const APP_ICON_URL = '/src/assets/images/app_icon_emblem_1797826468359.jpg';
const SPLASH_BACKDROP_URL = '/src/assets/images/makkah_colonnade_dawn_1797940570014.jpg';

export const BrandEmblem: React.FC<{ size?: number; className?: string }> = ({
  size = 38,
  className = '',
}) => {
  const [imgErr, setImgErr] = useState(false);

  if (imgErr) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-xl craft-brass-medallion-solid flex items-center justify-center shrink-0 ${className}`}
      >
        <svg viewBox="0 0 64 64" className="w-3/4 h-3/4" aria-hidden="true">
          <rect x="18" y="18" width="28" height="28" fill="none" stroke="#E8CE8E" strokeWidth="2.6" />
          <rect
            x="18"
            y="18"
            width="28"
            height="28"
            transform="rotate(45 32 32)"
            fill="none"
            stroke="#E8CE8E"
            strokeWidth="2.6"
          />
          <path d="M35 23 A9 9 0 1 0 35 41 A7 7 0 1 1 35 23 Z" fill="#E8CE8E" />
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
      className={`rounded-xl object-cover shrink-0 border border-[#A6833A]/45 shadow-sm ${className}`}
      style={{ width: size, height: size }}
    />
  );
};

/**
 * Tactile carved-stone / arched antique-brass medallion icon badge.
 * Zero neon glow — inspired by handcrafted brass inlay and travertine reliefs.
 */
export const CraftIconBadge: React.FC<{
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  solid?: boolean;
  className?: string;
}> = ({ children, size = 'md', solid = false, className = '' }) => {
  const sizeClass =
    size === 'sm'
      ? 'w-10 h-10 rounded-xl'
      : size === 'lg'
        ? 'w-14 h-14 rounded-2xl'
        : 'w-12 h-12 rounded-2xl';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 transition-transform duration-150 ${
        solid ? 'craft-brass-medallion-solid' : 'craft-brass-medallion'
      } ${sizeClass} ${className}`}
    >
      {children}
    </span>
  );
};

/** Backward-compatible alias so all existing module views inherit the tactile brass style. */
export const LedIconBadge: React.FC<{
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  delaySec?: number;
  className?: string;
}> = ({ children, size = 'md', className = '' }) => (
  <CraftIconBadge size={size} className={className}>
    {children}
  </CraftIconBadge>
);

export const ArchMotifDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center justify-center gap-3 opacity-80 ${className}`} aria-hidden="true">
    <span className="flex-1 h-px bg-[#A6833A]/40 dark:bg-[#C9A75A]/35" />
    <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#A6833A] dark:text-[#C9A75A] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="6" y="6" width="12" height="12" />
      <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" />
    </svg>
    <span className="flex-1 h-px bg-[#A6833A]/40 dark:bg-[#C9A75A]/35" />
  </div>
);

export const TactileSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
  preview?: React.ReactNode;
  dir?: 'ltr' | 'rtl';
}> = ({ checked, onChange, label, description, preview, dir }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={onChange}
    dir={dir}
    className={`w-full min-h-[58px] px-4 py-3.5 rounded-2xl border flex items-center justify-between gap-4 text-start transition-colors cursor-pointer ${
      checked
        ? 'bg-[#FBF8F0] dark:bg-[#192F27] border-[#A6833A]/45 dark:border-[#C9A75A]/45'
        : 'bg-[#F2EDE2]/75 dark:bg-[#11201A] border-[#163026]/10 dark:border-[#C9A75A]/14 hover:border-[#A6833A]/30'
    }`}
  >
    <div className="flex items-center gap-3.5 min-w-0 flex-1">
      {preview && <div className="shrink-0">{preview}</div>}
      <div className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-semibold text-[#163026] dark:text-[#EFECE4] leading-[1.9] break-words">
          {label}
        </span>
        {description && (
          <span className="block text-xs text-[#43574E] dark:text-[#B8B3A6] leading-relaxed mt-0.5">
            {description}
          </span>
        )}
      </div>
    </div>

    {/* Physical brass & olive-emerald sliding toggle */}
    <span
      dir="ltr"
      aria-hidden="true"
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border p-1 transition-colors duration-200 ${
        checked
          ? 'bg-[#1B4D3E] dark:bg-[#2A6B55] border-[#A6833A]/60 dark:border-[#C9A75A]/60'
          : 'bg-[#DDD6C6] dark:bg-[#0B1612] border-[#163026]/18 dark:border-[#C9A75A]/22'
      }`}
    >
      <span
        className={`inline-block h-6 w-6 rounded-full transition-transform duration-200 shadow-sm ${
          checked
            ? 'translate-x-6 bg-[#FAF4E4] border border-[#A6833A]/50'
            : 'translate-x-0 bg-[#FFFDF8] dark:bg-[#294037] border border-[#163026]/15 dark:border-[#C9A75A]/25'
        }`}
      />
    </span>
  </button>
);

export const SplashScreen: React.FC<{
  onDone: () => void;
  language?: 'en' | 'ur' | 'ar';
}> = ({ onDone, language = 'ur' }) => {
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      onDone();
    }, 2200);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      onClick={onDone}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0E1B16] text-[#EFECE4] px-6 select-none cursor-pointer overflow-hidden"
    >
      {!imgErr && (
        <img
          src={SPLASH_BACKDROP_URL}
          alt="Masjid al-Haram colonnades at dawn"
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0E1B16]/85 via-[#0E1B16]/72 to-[#0A1410]/95 islamic-pattern-subtle" />

      <div className="relative flex flex-col items-center text-center animate-fade-up max-w-md w-full">
        <BrandEmblem
          size={86}
          className="rounded-3xl shadow-2xl border-2 border-[#C9A75A]/55 mb-7"
        />

        <ArchMotifDivider className="w-48 mb-6" />

        <h1
          dir="rtl"
          className="font-arabic text-5xl sm:text-6xl font-bold tracking-normal text-[#E8CE8E] leading-[1.55]"
        >
          السَّلَامُ عَلَيْكُمْ
        </h1>
        <p
          dir="rtl"
          className="font-arabic mt-1 text-2xl sm:text-3xl text-[#EFECE4]/95 leading-[1.7]"
        >
          وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ
        </p>

        <p
          dir={language === 'en' ? 'ltr' : 'rtl'}
          className={`mt-5 text-base sm:text-lg text-[#D8D3C6] ${language === 'ur' ? 'font-urdu' : ''}`}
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
          className={`mt-9 min-h-[52px] px-9 py-3.5 text-base font-semibold rounded-2xl bg-[#1F5947] hover:bg-[#266B56] text-[#F7F1E2] border border-[#C9A75A]/55 shadow-lg transition-colors active:scale-[0.98] cursor-pointer ${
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
    <div className="fixed bottom-24 left-4 right-4 max-w-sm mx-auto z-40 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#8C6825] text-[#FFFDF8] border border-[#E8CE8E]/40 px-4 py-3 text-sm font-medium shadow-lg">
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
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#163026] dark:text-[#EFECE4] leading-snug">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2 text-sm sm:text-[15px] text-[#43574E] dark:text-[#C4BFB2] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  </div>
);

export const ScholarNotice: React.FC<{ text: string }> = ({ text }) => (
  <div className="mt-6 rounded-2xl bg-[#F2E9D4] dark:bg-[#232018] border border-[#A6833A]/35 dark:border-[#C9A75A]/30 px-5 py-4 text-sm text-[#4A3A18] dark:text-[#E8D5A8] leading-relaxed">
    {text}
  </div>
);
