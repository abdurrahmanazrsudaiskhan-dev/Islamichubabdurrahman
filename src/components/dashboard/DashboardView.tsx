import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileText,
  Landmark,
  MessageSquareText,
  MoonStar,
  Pause,
  Play,
  Scale,
  Sparkles,
  Sun,
  Wallet,
} from 'lucide-react';
import type {
  AppPreferences,
  DailyPrayerLog,
  ModuleId,
  PrayerTimesData,
} from '../../types/app';
import { DAILY_AHADITH, DAILY_VERSES } from '../../data/islamicContent';
import { TRANSLATIONS } from '../../i18n/translations';
import {
  computeNaflTimes,
  formatHHMMTo12h,
  getDisplayHijriDate,
  getNextPrayer,
} from '../../lib/prayerUtils';
import { LedIconBadge } from '../common/UIPrimitives';

const HARAMAIN_SLIDES = [
  {
    src: '/src/assets/images/makkah_kaaba_night_1797827578765.jpg',
    en: 'Masjid al-Haram, Makkah',
    ur: 'مسجد الحرام، مکہ مکرمہ',
    ar: 'المسجد الحرام، مكة المكرمة',
  },
  {
    src: '/src/assets/images/madinah_nabawi_dome_1797827579798.jpg',
    en: 'Masjid an-Nabawi, Madinah',
    ur: 'مسجد النبوی، مدینہ منورہ',
    ar: 'المسجد النبوي، المدينة المنورة',
  },
  {
    src: '/src/assets/images/makkah_haram_sunrise_1797827579515.jpg',
    en: 'Sunrise over Makkah',
    ur: 'مکہ مکرمہ میں طلوعِ آفتاب',
    ar: 'شروق الشمس فوق المسجد الحرام',
  },
  {
    src: '/src/assets/images/madinah_nabawi_umbrellas_1797827580128.jpg',
    en: 'Courtyard of Masjid an-Nabawi',
    ur: 'صحنِ مسجدِ نبوی شریف',
    ar: 'ساحة المسجد النبوي الشريف',
  },
];

interface Props {
  prefs: AppPreferences;
  prayerTimes: PrayerTimesData;
  todayLog: DailyPrayerLog;
  onTogglePrayer: (key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha') => void;
  onNavigate: (module: ModuleId, prompt?: { text: string; mode?: 'general' | 'hanafi' | 'khutbah' }) => void;
}

export const DashboardView: React.FC<Props> = ({
  prefs,
  prayerTimes,
  todayLog,
  onTogglePrayer,
  onNavigate,
}) => {
  const t = TRANSLATIONS[prefs.language];
  const isRtl = t.dir === 'rtl';
  const [now, setNow] = useState(new Date());
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HARAMAIN_SLIDES.length);
    }, 6000);
    return () => clearInterval(id);
  }, [autoPlay]);

  const activeSlide = HARAMAIN_SLIDES[slideIdx];
  const slideCaption =
    prefs.language === 'ur'
      ? activeSlide.ur
      : prefs.language === 'ar'
        ? activeSlide.ar
        : activeSlide.en;

  const next = getNextPrayer(prayerTimes, now);
  const nextPrayerKey = next.name.toLowerCase() as keyof typeof t.prayers;
  const localizedNextPrayer = t.prayers[nextPrayerKey] || next.name;
  const nafl = computeNaflTimes(prayerTimes);
  const dayIdx = Math.floor(Date.now() / 86400000);
  const dailyVerse = DAILY_VERSES[dayIdx % DAILY_VERSES.length];
  const dailyHadith = DAILY_AHADITH[dayIdx % DAILY_AHADITH.length];

  const completedCount = [
    todayLog.fajr,
    todayLog.dhuhr,
    todayLog.asr,
    todayLog.maghrib,
    todayLog.isha,
  ].filter(Boolean).length;

  const isFriday = now.getDay() === 5;

  const quickItems: { id: ModuleId; label: string; desc: string; icon: React.ReactNode }[] = [
    {
      id: 'ai-chat',
      label: t.nav['ai-chat'],
      desc: t.dashboard.moduleDescs['ai-chat'],
      icon: <MessageSquareText className="w-5 h-5" />,
    },
    {
      id: 'quran',
      label: t.nav.quran,
      desc: t.dashboard.moduleDescs.quran,
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      id: 'prayer',
      label: t.nav.prayer,
      desc: t.dashboard.moduleDescs.prayer,
      icon: <Compass className="w-5 h-5" />,
    },
    {
      id: 'azkar',
      label: t.nav.azkar,
      desc: t.dashboard.moduleDescs.azkar,
      icon: <MoonStar className="w-5 h-5" />,
    },
    {
      id: 'zakat',
      label: t.nav.zakat,
      desc: t.dashboard.moduleDescs.zakat,
      icon: <Wallet className="w-5 h-5" />,
    },
    {
      id: 'inheritance',
      label: t.nav.inheritance,
      desc: t.dashboard.moduleDescs.inheritance,
      icon: <Scale className="w-5 h-5" />,
    },
    {
      id: 'will',
      label: t.nav.will,
      desc: t.dashboard.moduleDescs.will,
      icon: <FileText className="w-5 h-5" />,
    },
    {
      id: 'hajj',
      label: t.nav.hajj,
      desc: t.dashboard.moduleDescs.hajj,
      icon: <Landmark className="w-5 h-5" />,
    },
  ];

  const prayerStrip: { key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; label: string; time: string }[] = [
    { key: 'fajr', label: t.prayers.fajr, time: formatHHMMTo12h(prayerTimes.Fajr) },
    { key: 'dhuhr', label: t.prayers.dhuhr, time: formatHHMMTo12h(prayerTimes.Dhuhr) },
    { key: 'asr', label: t.prayers.asr, time: formatHHMMTo12h(prayerTimes.Asr) },
    { key: 'maghrib', label: t.prayers.maghrib, time: formatHHMMTo12h(prayerTimes.Maghrib) },
    { key: 'isha', label: t.prayers.isha, time: formatHHMMTo12h(prayerTimes.Isha) },
  ];

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Hero Prayer Banner with Auto-Rotating Makkah & Madinah Slideshow */}
      {prefs.widgets.showHeroPrayer && (
        <section className="relative rounded-3xl overflow-hidden bg-[#06221C] text-white min-h-[300px] sm:min-h-[330px] flex flex-col justify-between shadow-lg">
          {HARAMAIN_SLIDES.map((slide, idx) =>
            !failedSlides[idx] ? (
              <img
                key={slide.src}
                src={slide.src}
                alt={slide.en}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedSlides((prev) => ({ ...prev, [idx]: true }))
                }
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-out ${
                  idx === slideIdx ? 'opacity-72' : 'opacity-0'
                }`}
              />
            ) : null,
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#051B16]/95 via-[#062B23]/55 to-[#0B2538]/40 islamic-pattern-subtle" />

          <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-[#F3D587] leading-relaxed">
                  {getDisplayHijriDate(prefs, prayerTimes.hijriDate)} · {prayerTimes.city}, {prayerTimes.country}
                </p>
                <p className="mt-1.5 text-sm text-emerald-100/90">{t.common.nextPrayer}</p>
                <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white py-0.5">
                    {localizedNextPrayer}
                  </h1>
                  <span dir="ltr" className="font-mono-num text-xl sm:text-2xl font-semibold text-[#F3D587]">
                    {next.time}
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-emerald-100/90">
                  {t.prayers.startsIn}:{' '}
                  <span dir="ltr" className="font-mono-num font-semibold text-white">
                    {next.countdown}
                  </span>
                </p>
                {isFriday && (
                  <p className="mt-2.5 text-xs text-[#F3D587] leading-relaxed">
                    {t.dashboard.jummahNote}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => onNavigate('ai-chat')}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600/95 hover:bg-emerald-500 text-white text-xs sm:text-sm font-semibold transition-all active:scale-95 whitespace-nowrap cursor-pointer shadow-md"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{t.dashboard.askAi}</span>
                </button>
                <button
                  onClick={() => onNavigate('prayer')}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-xs sm:text-sm font-semibold transition-all active:scale-95 whitespace-nowrap cursor-pointer"
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>{t.dashboard.qibla}</span>
                </button>
              </div>
            </div>

            {/* Subtle Haramain Slide Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-black/35 backdrop-blur-md px-3 py-1 text-xs text-emerald-50/95">
                <span>{slideCaption}</span>
                <span aria-hidden="true">·</span>
                <button
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + HARAMAIN_SLIDES.length) % HARAMAIN_SLIDES.length)
                  }
                  aria-label="Previous"
                  className="p-0.5 hover:text-[#E5C267] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Pause' : 'Play'}
                  className="p-0.5 hover:text-[#E5C267] cursor-pointer"
                >
                  {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
                <button
                  onClick={() => setSlideIdx((prev) => (prev + 1) % HARAMAIN_SLIDES.length)}
                  aria-label="Next"
                  className="p-0.5 hover:text-[#E5C267] cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {HARAMAIN_SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    onClick={() => setSlideIdx(idx)}
                    aria-label={s.en}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-6 bg-[#E5C267]' : 'w-1.5 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Interactive 5-Prayer Strip */}
          <div className="relative z-10 px-4 sm:px-6 pb-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {prayerStrip.map((p) => {
                const done = todayLog[p.key];
                const isNext = next.name.toLowerCase() === p.key;
                return (
                  <button
                    key={p.key}
                    onClick={() => onTogglePrayer(p.key)}
                    className={`text-start rounded-2xl px-3 py-2.5 backdrop-blur-md transition-all cursor-pointer active:scale-95 ${
                      isNext
                        ? 'bg-[#C89B3C]/32 border border-[#F3D587]/70'
                        : done
                          ? 'bg-emerald-500/25 border border-emerald-300/45'
                          : 'bg-white/10 border border-white/15 hover:bg-white/18'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs text-emerald-50/95">
                      <span className="font-semibold">{p.label}</span>
                      <span className="text-[11px] opacity-85">
                        {done ? t.prayers.done : isNext ? t.prayers.next : t.prayers.log}
                      </span>
                    </div>
                    <p dir="ltr" className="mt-1 font-mono-num text-sm font-semibold text-white text-start">
                      {p.time}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Quick Launch Modules Grid with Glowing Circular LED Icons */}
      {prefs.widgets.showQuickLaunch && (
        <section>
          <div className="flex items-center justify-between mb-3.5 px-1">
            <h2 className="text-base sm:text-lg font-bold text-[#0F241D] dark:text-white">
              {t.dashboard.coreModules}
            </h2>
            <button
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-[#F3D587] hover:underline cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" />
              <span>{t.dashboard.hijriCalendar}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            {quickItems.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className="text-start rounded-3xl p-4 sm:p-5 bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/18 hover:border-emerald-600/40 dark:hover:border-[#E5C267]/50 transition-all cursor-pointer group active:scale-[0.98] shadow-sm"
              >
                <div className="mb-3">
                  <LedIconBadge size="md" delaySec={idx * 1.25} className="group-hover:scale-110">
                    {item.icon}
                  </LedIconBadge>
                </div>
                <p className="text-sm sm:text-base font-bold text-[#0F241D] dark:text-white leading-snug">
                  {item.label}
                </p>
                <p className="mt-1 text-xs text-[#546B62] dark:text-[#93B0A4] leading-relaxed">
                  {item.desc}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Worship Summary + Nafl Row */}
      <div className="grid grid-cols-1 gap-4">
        {prefs.widgets.showWorshipSummary && (
          <div className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-[#4A6158] dark:text-[#9BB5AA]">
                  {t.dashboard.salahTracker}
                </h2>
                <p className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F241D] dark:text-white tabular-nums">
                  {completedCount} / 5 {t.dashboard.completedSuffix}
                </p>
              </div>
              <svg viewBox="0 0 64 64" className="w-16 h-16 shrink-0">
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  className="text-emerald-900/10 dark:text-emerald-100/10"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${(completedCount / 5) * 163.36} 163.36`}
                  transform="rotate(-90 32 32)"
                />
                <text
                  x="32"
                  y="36"
                  textAnchor="middle"
                  className="fill-[#0F241D] dark:fill-white text-[13px] font-semibold tabular-nums"
                >
                  {Math.round((completedCount / 5) * 100)}%
                </text>
              </svg>
            </div>
            <button
              onClick={() => onNavigate('prayer')}
              className="mt-3.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-[#F3D587] hover:underline cursor-pointer w-fit"
            >
              <span>{t.dashboard.openSchedule}</span>
              {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}

        {prefs.widgets.showNaflTimes && (
          <div className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2.5">
                <LedIconBadge size="sm" delaySec={2}>
                  <Sun className="w-4 h-4" />
                </LedIconBadge>
                <h2 className="text-sm sm:text-base font-bold text-[#0F241D] dark:text-white">
                  {t.dashboard.naflWindows}
                </h2>
              </div>
              <button
                onClick={() => onNavigate('tahajjud')}
                className="text-xs sm:text-sm font-semibold text-emerald-700 dark:text-[#F3D587] hover:underline cursor-pointer"
              >
                {t.dashboard.planner}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: t.prayers.tahajjud, value: nafl.tahajjudStart },
                { label: t.prayers.ishraq, value: nafl.ishraq },
                { label: t.prayers.chasht, value: nafl.chashtStart },
                { label: t.prayers.awwabeen, value: nafl.awwabeen },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-[#F4F7F5] dark:bg-[#112622] px-3.5 py-3">
                  <p className="text-xs text-[#566D64] dark:text-[#8FAA9F]">{item.label}</p>
                  <p dir="ltr" className="mt-1 font-mono-num text-base font-bold text-[#0F241D] dark:text-white text-start">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Daily Quran Verse & Hadith */}
      {(prefs.widgets.showDailyVerse || prefs.widgets.showDailyHadith) && (
        <div className="grid grid-cols-1 gap-4">
          {prefs.widgets.showDailyVerse && (
            <article className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 sm:p-6 shadow-sm">
              <p className="text-xs sm:text-sm text-[#C89B3C] font-semibold">
                {t.dashboard.dailyVerse} · {dailyVerse.ref}
              </p>
              <p
                dir="rtl"
                className="mt-4 font-quran text-2xl sm:text-3xl text-right text-[#0F241D] dark:text-[#F4F8F6] leading-[2.2]"
              >
                {dailyVerse.arabic}
              </p>
              <p className="mt-3 text-sm sm:text-base text-[#395047] dark:text-[#B9CEC5] leading-relaxed">
                {prefs.language === 'ur' ? dailyVerse.ur : dailyVerse.en}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-[#F3D587]">
                <button
                  onClick={() => onNavigate('quran')}
                  className="hover:underline cursor-pointer"
                >
                  {t.dashboard.readSurah}
                </button>
                <button
                  onClick={() =>
                    onNavigate('ai-chat', {
                      text: `Explain the tafsir and practical lessons of ${dailyVerse.ref} using authentic classical tafsir references.`,
                      mode: 'general',
                    })
                  }
                  className="hover:underline cursor-pointer"
                >
                  {t.dashboard.askAboutVerse}
                </button>
              </div>
            </article>
          )}

          {prefs.widgets.showDailyHadith && (
            <article className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 sm:p-6 shadow-sm">
              <p className="text-xs sm:text-sm text-teal-700 dark:text-teal-300 font-semibold">
                {t.dashboard.dailyHadith} · {dailyHadith.source}
              </p>
              <p
                dir="rtl"
                className="mt-4 font-arabic text-xl sm:text-2xl text-right text-[#0F241D] dark:text-[#F4F8F6] leading-[2]"
              >
                {dailyHadith.arabic}
              </p>
              <p className="mt-3 text-sm sm:text-base text-[#395047] dark:text-[#B9CEC5] leading-relaxed">
                {prefs.language === 'ur' ? dailyHadith.ur : dailyHadith.en}
              </p>
              <button
                onClick={() =>
                  onNavigate('ai-chat', {
                    text: `Explain the scholarly lessons of this hadith from ${dailyHadith.source}: "${dailyHadith.en}"`,
                    mode: 'general',
                  })
                }
                className="mt-4 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-[#F3D587] hover:underline cursor-pointer w-fit"
              >
                {t.dashboard.exploreExplanation}
              </button>
            </article>
          )}
        </div>
      )}
    </div>
  );
};
