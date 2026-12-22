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
import { HARAMAIN_PHOTOS, HERO_HARAMAIN_SLIDES } from '../../data/haramainGallery';
import { TRANSLATIONS } from '../../i18n/translations';
import {
  computeNaflTimes,
  formatHHMMTo12h,
  getDisplayHijriDate,
  getNextPrayer,
} from '../../lib/prayerUtils';
import { ArchMotifDivider, CraftIconBadge } from '../common/UIPrimitives';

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
  const [failedGallery, setFailedGallery] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_HARAMAIN_SLIDES.length);
    }, 6500);
    return () => clearInterval(id);
  }, [autoPlay]);

  const activeSlide = HERO_HARAMAIN_SLIDES[slideIdx];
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

  const galleryHeading =
    prefs.language === 'ur'
      ? 'حرمین شریفین کی تصاویر'
      : prefs.language === 'ar'
        ? 'صور الحرمين الشريفين'
        : 'From the Two Holy Mosques';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Hero Prayer Banner with Authentic Makkah & Madinah Slideshow */}
      {prefs.widgets.showHeroPrayer && (
        <section className="relative rounded-3xl overflow-hidden bg-[#0E1B16] text-[#EFECE4] min-h-[330px] sm:min-h-[360px] flex flex-col justify-between border border-[#A6833A]/35 shadow-lg">
          {HERO_HARAMAIN_SLIDES.map((slide, idx) =>
            !failedSlides[idx] ? (
              <img
                key={slide.id}
                src={slide.src}
                alt={slide.en}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedSlides((prev) => ({ ...prev, [idx]: true }))
                }
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-out ${
                  idx === slideIdx ? 'opacity-78' : 'opacity-0'
                }`}
              />
            ) : null,
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1511]/95 via-[#0E1B16]/58 to-[#0E1B16]/34 islamic-pattern-subtle" />

          <div className="relative z-10 p-5 sm:p-7 flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <p className="text-xs sm:text-sm text-[#E8CE8E] leading-relaxed">
                  {getDisplayHijriDate(prefs, prayerTimes.hijriDate)} · {prayerTimes.city}, {prayerTimes.country}
                </p>
                <p className="text-sm text-[#DED9CB] pt-1">{t.common.nextPrayer}</p>
                <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#FFFDF8] py-0.5">
                    {localizedNextPrayer}
                  </h1>
                  <span dir="ltr" className="font-mono-num text-xl sm:text-2xl font-semibold text-[#E8CE8E]">
                    {next.time}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#DED9CB]">
                  {t.prayers.startsIn}:{' '}
                  <span dir="ltr" className="font-mono-num font-semibold text-[#FFFDF8]">
                    {next.countdown}
                  </span>
                </p>
                {isFriday && (
                  <p className="pt-1.5 text-xs text-[#E8CE8E] leading-relaxed">
                    {t.dashboard.jummahNote}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('ai-chat')}
                  className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#1F5947] hover:bg-[#266B56] border border-[#C9A75A]/55 text-[#FAF4E4] text-sm font-semibold transition-colors active:scale-[0.98] whitespace-nowrap cursor-pointer shadow-md"
                >
                  <Sparkles className="w-4 h-4 shrink-0 text-[#E8CE8E]" />
                  <span>{t.dashboard.askAi}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('prayer')}
                  className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#0E1B16]/60 hover:bg-[#0E1B16]/80 border border-[#E8CE8E]/35 backdrop-blur-sm text-[#FFFDF8] text-sm font-semibold transition-colors active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>{t.dashboard.qibla}</span>
                </button>
              </div>
            </div>

            {/* Subtle Haramain Slide Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#0B1612]/65 border border-[#C9A75A]/25 backdrop-blur-md px-3.5 py-1.5 text-xs text-[#F3EFE4]">
                <span>{slideCaption}</span>
                <span aria-hidden="true" className="opacity-50">·</span>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + HERO_HARAMAIN_SLIDES.length) % HERO_HARAMAIN_SLIDES.length)
                  }
                  aria-label="Previous"
                  className="p-0.5 hover:text-[#E8CE8E] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoPlay((p) => !p)}
                  aria-label={autoPlay ? 'Pause' : 'Play'}
                  className="p-0.5 hover:text-[#E8CE8E] cursor-pointer"
                >
                  {autoPlay ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_HARAMAIN_SLIDES.length)}
                  aria-label="Next"
                  className="p-0.5 hover:text-[#E8CE8E] cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5" dir="ltr">
                {HERO_HARAMAIN_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={s.en}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === slideIdx ? 'w-6 bg-[#E8CE8E]' : 'w-1.5 bg-[#FFFDF8]/45 hover:bg-[#FFFDF8]/75'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Interactive 5-Prayer Strip */}
          <div className="relative z-10 px-4 sm:px-6 pb-5">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {prayerStrip.map((p) => {
                const done = todayLog[p.key];
                const isNext = next.name.toLowerCase() === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => onTogglePrayer(p.key)}
                    className={`text-start rounded-2xl px-3.5 py-3 min-h-[64px] backdrop-blur-md transition-colors cursor-pointer active:scale-[0.98] ${
                      isNext
                        ? 'bg-[#8C6825]/45 border border-[#E8CE8E]/75'
                        : done
                          ? 'bg-[#1F5947]/55 border border-[#C9A75A]/45'
                          : 'bg-[#0E1B16]/50 border border-[#FFFDF8]/18 hover:bg-[#0E1B16]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs text-[#F4EFE4]">
                      <span className="font-bold truncate">{p.label}</span>
                      <span className="text-[11px] opacity-90 shrink-0">
                        {done ? t.prayers.done : isNext ? t.prayers.next : t.prayers.log}
                      </span>
                    </div>
                    <p dir="ltr" className="mt-1 font-mono-num text-sm font-semibold text-[#FFFDF8] text-start">
                      {p.time}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Quick Launch Modules Grid with Tactile Antique-Brass Medallions */}
      {prefs.widgets.showQuickLaunch && (
        <section className="space-y-4">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-lg sm:text-xl font-bold text-[#163026] dark:text-[#EFECE4]">
              {t.dashboard.coreModules}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1B4D3E] dark:text-[#E6CC8A] hover:underline cursor-pointer"
            >
              <CalendarDays className="w-4 h-4" />
              <span>{t.dashboard.hijriCalendar}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
            {quickItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="craft-paper text-start rounded-3xl p-4 sm:p-5 hover:border-[#A6833A]/55 dark:hover:border-[#C9A75A]/55 transition-colors cursor-pointer group active:scale-[0.99]"
              >
                <div className="mb-3.5">
                  <CraftIconBadge size="md" delaySec={idx * 1.35} className="group-hover:scale-110">
                    {item.icon}
                  </CraftIconBadge>
                </div>
                <p className="text-sm sm:text-base font-bold text-[#163026] dark:text-[#EFECE4] leading-[2.05]">
                  {item.label}
                </p>
                <p className="mt-1.5 text-xs text-[#43574E] dark:text-[#B8B3A6] leading-[2.0]">
                  {item.desc}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Worship Summary + Nafl Row */}
      {(prefs.widgets.showWorshipSummary || prefs.widgets.showNaflTimes) && (
        <div className="grid grid-cols-1 gap-5">
          {prefs.widgets.showWorshipSummary && (
            <div className="craft-paper rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-sm font-semibold text-[#43574E] dark:text-[#B8B3A6]">
                    {t.dashboard.salahTracker}
                  </h2>
                  <p className="text-2xl sm:text-3xl font-bold text-[#163026] dark:text-[#EFECE4] tabular-nums">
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
                    className="text-[#E7E0D2] dark:text-[#1B3028]"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="26"
                    fill="none"
                    stroke={prefs.theme === 'dark' ? '#C9A75A' : '#1B4D3E'}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${(completedCount / 5) * 163.36} 163.36`}
                    transform="rotate(-90 32 32)"
                  />
                  <text
                    x="32"
                    y="36"
                    textAnchor="middle"
                    className="fill-[#163026] dark:fill-[#EFECE4] text-[13px] font-bold tabular-nums"
                  >
                    {Math.round((completedCount / 5) * 100)}%
                  </text>
                </svg>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('prayer')}
                className="mt-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1B4D3E] dark:text-[#E6CC8A] hover:underline cursor-pointer w-fit"
              >
                <span>{t.dashboard.openSchedule}</span>
                {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </div>
          )}

          {prefs.widgets.showNaflTimes && (
            <div className="craft-paper rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <CraftIconBadge size="sm" delaySec={2.8}>
                    <Sun className="w-4 h-4" />
                  </CraftIconBadge>
                  <h2 className="text-base font-bold text-[#163026] dark:text-[#EFECE4]">
                    {t.dashboard.naflWindows}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('tahajjud')}
                  className="text-xs sm:text-sm font-semibold text-[#1B4D3E] dark:text-[#E6CC8A] hover:underline cursor-pointer"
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
                  <div key={item.label} className="craft-stone rounded-2xl px-4 py-3.5">
                    <p className="text-xs font-medium text-[#43574E] dark:text-[#B8B3A6]">{item.label}</p>
                    <p dir="ltr" className="mt-1 font-mono-num text-base font-bold text-[#163026] dark:text-[#EFECE4] text-start">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Daily Quran Verse & Hadith */}
      {(prefs.widgets.showDailyVerse || prefs.widgets.showDailyHadith) && (
        <div className="grid grid-cols-1 gap-5">
          {prefs.widgets.showDailyVerse && (
            <article className="craft-paper rounded-3xl p-5 sm:p-7">
              <p className="text-xs sm:text-sm text-[#8C6825] dark:text-[#E6CC8A] font-semibold">
                {t.dashboard.dailyVerse} · {dailyVerse.ref}
              </p>
              <p
                dir="rtl"
                className="mt-4 font-quran text-2xl sm:text-3xl text-right text-[#163026] dark:text-[#FFFDF8] leading-[2.25]"
              >
                {dailyVerse.arabic}
              </p>
              <ArchMotifDivider className="my-4" />
              <p className="text-sm sm:text-base text-[#43574E] dark:text-[#D5D0C3] leading-relaxed">
                {prefs.language === 'ur' ? dailyVerse.ur : dailyVerse.en}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-5 text-xs sm:text-sm font-semibold text-[#1B4D3E] dark:text-[#E6CC8A]">
                <button
                  type="button"
                  onClick={() => onNavigate('quran')}
                  className="hover:underline cursor-pointer"
                >
                  {t.dashboard.readSurah}
                </button>
                <button
                  type="button"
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
            <article className="craft-paper rounded-3xl p-5 sm:p-7">
              <p className="text-xs sm:text-sm text-[#1B4D3E] dark:text-[#E6CC8A] font-semibold">
                {t.dashboard.dailyHadith} · {dailyHadith.source}
              </p>
              <p
                dir="rtl"
                className="mt-4 font-arabic text-xl sm:text-2xl text-right text-[#163026] dark:text-[#FFFDF8] leading-[2.05]"
              >
                {dailyHadith.arabic}
              </p>
              <ArchMotifDivider className="my-4" />
              <p className="text-sm sm:text-base text-[#43574E] dark:text-[#D5D0C3] leading-relaxed">
                {prefs.language === 'ur' ? dailyHadith.ur : dailyHadith.en}
              </p>
              <button
                type="button"
                onClick={() =>
                  onNavigate('ai-chat', {
                    text: `Explain the scholarly lessons of this hadith from ${dailyHadith.source}: "${dailyHadith.en}"`,
                    mode: 'general',
                  })
                }
                className="mt-5 text-xs sm:text-sm font-semibold text-[#1B4D3E] dark:text-[#E6CC8A] hover:underline cursor-pointer w-fit"
              >
                {t.dashboard.exploreExplanation}
              </button>
            </article>
          )}
        </div>
      )}

      {/* Dedicated Makkah & Madinah Photography Gallery Strip */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-lg font-bold text-[#163026] dark:text-[#EFECE4]">
            {galleryHeading}
          </h2>
          <span className="text-xs font-medium text-[#8C6825] dark:text-[#C9A75A]">
            {prefs.language === 'ur' ? 'مکہ و مدینہ' : prefs.language === 'ar' ? 'مكة والمدينة' : 'Makkah · Madinah'}
          </span>
        </div>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 sm:grid sm:grid-cols-4 sm:overflow-visible">
          {HARAMAIN_PHOTOS.slice(0, 8).map((photo) => {
            const title =
              prefs.language === 'ur' ? photo.ur : prefs.language === 'ar' ? photo.ar : photo.en;
            const subtitle =
              prefs.language === 'ur'
                ? photo.subtitleUr
                : prefs.language === 'ar'
                  ? photo.subtitleAr
                  : photo.subtitleEn;
            const failed = Boolean(failedGallery[photo.id]);
            return (
              <figure
                key={photo.id}
                className="relative shrink-0 w-[68vw] sm:w-auto snap-start rounded-2xl overflow-hidden bg-[#14251F] aspect-[4/3] border border-[#A6833A]/30 shadow-sm"
              >
                {!failed && (
                  <img
                    src={photo.src}
                    alt={photo.en}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedGallery((prev) => ({ ...prev, [photo.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1612]/90 via-[#0B1612]/22 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-3 text-[#FFFDF8]">
                  <p className="text-xs sm:text-[13px] font-bold leading-snug line-clamp-1">{title}</p>
                  <p className="text-[11px] text-[#DED9CB] line-clamp-1 mt-0.5">{subtitle}</p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>
    </div>
  );
};
