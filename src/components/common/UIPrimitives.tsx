import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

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
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [phase, setPhase] = useState<'install' | 'salam'>('salam');
  const [showManualSteps, setShowManualSteps] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/`
      : 'https://ais-pre-souum442ken7lwnw56bw7p-1020583351783.asia-southeast1.run.app/';

  // Skip install step automatically if running as already-installed standalone app
  React.useEffect(() => {
    if (isInstalled && phase === 'install') {
      setPhase('salam');
    }
  }, [isInstalled, phase]);

  // Auto-advance gracefully after showing the Arabic Salam greeting
  React.useEffect(() => {
    if (phase !== 'salam') return;
    const timer = setTimeout(() => {
      onDone();
    }, 3000);
    return () => clearTimeout(timer);
  }, [phase, onDone]);

  const handleInstallNow = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setPhase('salam');
        return;
      }
    }
    setShowManualSteps(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
    setTimeout(() => setCopied(false), 2400);
  };

  if (phase === 'salam') {
    return (
      <div
        onClick={onDone}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#04241B] via-[#061210] to-[#081C26] text-white islamic-pattern-subtle px-6 select-none cursor-pointer"
      >
        {/* Subtle emerald radiance */}
        <div className="pointer-events-none absolute w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative flex flex-col items-center text-center animate-fade-up max-w-md w-full">
          <BrandEmblem
            size={84}
            className="rounded-3xl shadow-2xl shadow-emerald-950/90 ring-2 ring-[#E5C267]/35 mb-7"
          />

          {/* Ornamental hairline */}
          <div className="flex items-center gap-3 w-48 mb-6 opacity-80">
            <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#E5C267]" />
            <span className="w-2 h-2 rotate-45 border border-[#E5C267]" />
            <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#E5C267]" />
          </div>

          <h1
            dir="rtl"
            style={{ fontFamily: '"Amiri", "Scheherazade New", serif' }}
            className="text-5xl sm:text-6xl font-bold tracking-normal text-[#F4D688] leading-[1.6] drop-shadow-[0_4px_24px_rgba(229,194,103,0.3)]"
          >
            السَّلَامُ عَلَيْكُمْ
          </h1>
          <p
            dir="rtl"
            style={{ fontFamily: '"Amiri", "Scheherazade New", serif' }}
            className="mt-1 text-2xl sm:text-3xl text-emerald-100/95 leading-[1.7]"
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
            className="mt-9 px-8 py-3.5 text-base font-bold rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-950/60 border border-[#E5C267]/30 transition-all active:scale-95 cursor-pointer"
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
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#04241B] via-[#061210] to-[#081C26] text-white islamic-pattern-subtle px-5 py-8 overflow-y-auto">
      <div className="pointer-events-none absolute w-80 h-80 rounded-full bg-emerald-500/12 blur-3xl" />

      <div className="relative w-full max-w-md flex flex-col items-center text-center animate-fade-up">
        <BrandEmblem
          size={98}
          className="rounded-3xl shadow-2xl shadow-emerald-950/90 ring-2 ring-[#E5C267]/45 mb-5"
        />

        <p
          dir="rtl"
          style={{ fontFamily: '"Amiri", "Scheherazade New", serif' }}
          className="text-3xl sm:text-4xl font-bold text-[#F4D688] leading-snug"
        >
          عالمِ اسلام AI
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-0.5">
          Islamic World AI
        </h1>
        <p
          dir={language === 'en' ? 'ltr' : 'rtl'}
          className={`mt-2.5 text-sm sm:text-base text-emerald-100/80 max-w-xs leading-relaxed ${
            language === 'ur' ? 'font-urdu' : ''
          }`}
        >
          {language === 'ar'
            ? 'ثبّت التطبيق أولاً للعمل السريع وبدون إنترنت على هاتفك'
            : language === 'en'
              ? 'Install first for instant fullscreen & offline access on your phone'
              : 'پہلے ایپ انسٹال کریں تاکہ آپ کے فون میں تیزی سے اور آف لائن چل سکے'}
        </p>

        {/* Big Primary Install Action */}
        <button
          type="button"
          onClick={() => void handleInstallNow()}
          className="mt-7 w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-lg font-bold shadow-xl shadow-emerald-950/70 ring-2 ring-[#E5C267]/75 inline-flex items-center justify-center gap-2.5 transition-all active:scale-95 cursor-pointer"
        >
          <Download className="w-6 h-6 shrink-0" />
          <span>
            {language === 'ar'
              ? 'تثبيت التطبيق الآن'
              : language === 'en'
                ? 'Install App Now'
                : 'ابھی ایپ انسٹال کریں'}
          </span>
        </button>

        {/* Inline simple steps when Chrome menu / Safari / preview iframe is used */}
        {showManualSteps && (
          <div
            dir={language === 'en' ? 'ltr' : 'rtl'}
            className="mt-4 w-full rounded-2xl bg-white/8 backdrop-blur-md border border-[#E5C267]/25 p-4 text-start space-y-2.5 text-sm text-emerald-50 leading-relaxed"
          >
            <p className="font-bold text-[#F4D688]">
              {isIOS
                ? language === 'ur'
                  ? 'آئی فون (Safari):'
                  : 'iPhone / iPad (Safari):'
                : language === 'ur'
                  ? 'اینڈرائیڈ (Chrome) میں آسان طریقہ:'
                  : 'Easy Install in Chrome:'}
            </p>
            <p>
              {isIOS
                ? language === 'ur'
                  ? 'نیچے Share بٹن دبائیں اور "Add to Home Screen" منتخب کریں۔'
                  : 'Tap Share below, then select "Add to Home Screen".'
                : language === 'ur'
                  ? 'Chrome کے اوپر ⋮ (تین نقطے) دبائیں اور "Install app" یا "Add to Home screen" چنیں۔'
                  : 'Tap the ⋮ menu in Chrome, then tap "Install app" or "Add to Home screen".'}
            </p>
            {isInIframe && (
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-2.5 px-3 rounded-xl bg-[#E5C267] text-[#061210] font-bold text-sm"
              >
                {language === 'ur' ? 'Chrome میں کھولیں' : 'Open in Chrome'}
              </a>
            )}
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="w-full py-2.5 rounded-xl bg-white/12 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
            >
              {copied
                ? language === 'ur'
                  ? 'لنک کاپی ہو گیا ✓'
                  : 'Link Copied ✓'
                : language === 'ur'
                  ? 'لنک کاپی کریں'
                  : 'Copy App Link'}
            </button>
          </div>
        )}

        {/* Secondary button moving to the beautiful Assalam-u-Alaikum screen */}
        <button
          type="button"
          onClick={() => setPhase('salam')}
          className="mt-4 w-full py-3.5 px-6 rounded-2xl bg-white/10 hover:bg-white/16 border border-white/15 text-emerald-50 text-base font-semibold transition-all active:scale-95 cursor-pointer"
        >
          {language === 'ar'
            ? 'متابعة إلى التطبيق ←'
            : language === 'en'
              ? 'Continue to App →'
              : 'آگے بڑھیں ←'}
        </button>
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC<{
  label?: string;
  compact?: boolean;
  language?: 'en' | 'ur' | 'ar';
}> = ({ label = 'Install App', compact = false, language = 'en' }) => {
  // Install prompts are intentionally disabled. Native Android builds remain
  // installable only through Google Play; the web app has no in-app prompt.
  return null;
  const { isInstallable, isInstalled, isIOS, isInIframe, swReady, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) return null;

  const isRtl = language === 'ur' || language === 'ar';
  const shareUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/` : 'https://ais-pre-souum442ken7lwnw56bw7p-1020583351783.asia-southeast1.run.app/';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
    setTimeout(() => setCopied(false), 2400);
  };

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const titleText =
    language === 'ur'
      ? 'Islamic World AI انسٹال کریں'
      : language === 'ar'
        ? 'تثبيت تطبيق عالمِ اسلام AI'
        : 'Install Islamic World AI';

  const copy =
    language === 'ur'
      ? {
          openBtn: 'Chrome میں کھول کر انسٹال کریں',
          iframeNote: 'آپ اس وقت پریویو فریم میں ہیں — براؤزر پریویو فریم میں انسٹال بٹن بلاک کر دیتا ہے۔ نیچے بٹن دبا کر Chrome میں کھولیں:',
          androidTitle: 'اینڈرائیڈ (Google Chrome)',
          androidText: 'اوپر دائیں کونے میں ⋮ مینو پر ٹیپ کریں اور "Install app" یا "Add to Home screen" دبائیں۔ ایک کلک پر ایپ فون میں آ جائے گی۔',
          iosTitle: 'آئی فون / آئی پیڈ (Safari)',
          iosText: 'نیچے Share بٹن پر ٹیپ کریں اور "Add to Home Screen" منتخب کریں۔',
          copyBtn: copied ? 'کاپی ہو گیا ✓' : 'لنک کاپی کریں',
          swOk: 'آف لائن موڈ تیار ہے',
          close: 'بند کریں',
        }
      : language === 'ar'
        ? {
            openBtn: 'افتح في Chrome للتثبيت',
            iframeNote: 'أنت حالياً داخل إطار المعاينة. اضغط الزر أدناه لفتح التطبيق مباشرة في Chrome ثم تثبيته:',
            androidTitle: 'أندرويد (Google Chrome)',
            androidText: 'اضغط قائمة ⋮ ثم اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".',
            iosTitle: 'آيفون / آيباد (Safari)',
            iosText: 'اضغط زر المشاركة ثم اختر "إضافة إلى الشاشة الرئيسية".',
            copyBtn: copied ? 'تم النسخ ✓' : 'نسخ الرابط',
            swOk: 'الوضع غير المتصل جاهز',
            close: 'إغلاق',
          }
        : {
            openBtn: 'Open in Chrome to Install',
            iframeNote: 'You are viewing inside a preview frame where browsers block one-tap install. Open directly in Chrome below:',
            androidTitle: 'Android (Google Chrome)',
            androidText: 'Tap the ⋮ menu in the browser corner, then tap "Install app" or "Add to Home screen".',
            iosTitle: 'iPhone / iPad (Safari)',
            iosText: 'Tap the Share button in Safari, then choose "Add to Home Screen".',
            copyBtn: copied ? 'Copied ✓' : 'Copy Link',
            swOk: isIOS ? 'Ready for Home Screen' : 'Offline mode active',
            close: 'Close',
          };

  return (
    <>
      <button
        onClick={() => void handleClick()}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-semibold transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3.5 py-2 text-xs' : 'px-5 py-3 text-sm'
        } ${isInstallable ? 'ring-2 ring-[#E5C267]/80' : ''}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/15 dark:border-[#C89B3C]/25 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <BrandEmblem size={44} />
                <div>
                  <h3 className="text-lg font-bold text-[#0F241D] dark:text-white leading-tight">
                    {titleText}
                  </h3>
                  {swReady && (
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300 mt-0.5">
                      {copy.swOk}
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                aria-label={copy.close}
                className="p-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-900/30 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isInIframe && (
              <div className="rounded-2xl bg-amber-500/12 border border-amber-500/30 p-3.5 text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                {copy.iframeNote}
              </div>
            )}

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-bold transition-all active:scale-95"
            >
              <Download className="w-4.5 h-4.5 shrink-0" />
              <span>{copy.openBtn}</span>
            </a>

            <div className="space-y-2.5 text-sm text-[#2E483F] dark:text-[#C5DBD2] leading-relaxed">
              <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#112622] p-3.5">
                <p className="font-semibold text-emerald-800 dark:text-[#E5C267]">
                  {copy.androidTitle}
                </p>
                <p className="mt-1">{copy.androidText}</p>
              </div>
              <div className="rounded-2xl bg-[#F4F7F5] dark:bg-[#112622] p-3.5">
                <p className="font-semibold text-emerald-800 dark:text-[#E5C267]">
                  {copy.iosTitle}
                </p>
                <p className="mt-1">{copy.iosText}</p>
              </div>
            </div>

            <input
              type="text"
              readOnly
              dir="ltr"
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] border border-emerald-900/15 dark:border-[#C89B3C]/20 px-3 py-2 text-xs text-[#284239] dark:text-[#B9D0C6] select-all"
            />

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => void handleCopy()}
                className="flex-1 py-3 rounded-xl bg-[#EBF1EE] dark:bg-[#132A26] hover:bg-emerald-100 dark:hover:bg-emerald-900/40 text-[#0F241D] dark:text-[#E5C267] text-sm font-semibold cursor-pointer"
              >
                {copy.copyBtn}
              </button>
              <button
                onClick={() => setShowGuide(false)}
                className="flex-1 py-3 rounded-xl bg-emerald-900/10 dark:bg-white/10 text-[#0F241D] dark:text-white text-sm font-semibold cursor-pointer"
              >
                {copy.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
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
