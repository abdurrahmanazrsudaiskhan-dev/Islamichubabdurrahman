import React, { useEffect, useState } from 'react';
import { BookOpen, CheckCircle2, Circle, Search, Sparkles } from 'lucide-react';
import { HAJJ_UMRAH_STEPS, LIBRARY_CATALOG } from '../../data/islamicContent';
import type { AIMode, AppPreferences, PrayerTimesData } from '../../types/app';
import {
  computeNaflTimes,
  formatHijriDateWithOffset,
  getDisplayHijriDate,
  HIJRI_MONTHS,
} from '../../lib/prayerUtils';
import { readStorage, writeStorage } from '../../lib/storage';
import { SectionHeader } from '../common/UIPrimitives';

const HAJJ_SLIDES = [
  '/src/assets/images/makkah_kaaba_night_1797827578765.jpg',
  '/src/assets/images/makkah_haram_sunrise_1797827579515.jpg',
  '/src/assets/images/madinah_nabawi_dome_1797827579798.jpg',
  '/src/assets/images/madinah_nabawi_umbrellas_1797827580128.jpg',
];

const DEFAULT_CHECKLIST = [
  'Ihram garments (2 unstitched sheets for men)',
  'Passport, visa, Hajj/Umrah permit & printed copies',
  'Unscented soap & toiletries',
  'Comfortable sandals & travel prayer mat',
  'Essential medications & hydration bottle',
  'Small pouch for pebbles (Hajj) & Zamzam plan',
];

export const HajjUmrahView: React.FC = () => {
  const [tab, setTab] = useState<'umrah' | 'hajj' | 'checklist'>('umrah');
  const [slideIdx, setSlideIdx] = useState(0);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>('hajj_checklist', {}),
  );

  useEffect(() => {
    writeStorage('hajj_checklist', checked);
  }, [checked]);

  useEffect(() => {
    const id = setInterval(() => setSlideIdx((i) => (i + 1) % HAJJ_SLIDES.length), 5500);
    return () => clearInterval(id);
  }, []);

  const steps = HAJJ_UMRAH_STEPS.filter((s) => s.type === tab);

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Hajj & Umrah Guide"
        subtitle="Authentic step-by-step pilgrimage guide with Ihram, Miqat, Tawaf, Sa‘i, Arafah, Mina, Muzdalifah, and checklist."
        action={
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF1EE] dark:bg-[#122925]">
            {(
              [
                ['umrah', 'Umrah'],
                ['hajj', 'Hajj'],
                ['checklist', 'Checklist'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  tab === k ? 'bg-emerald-700 text-white' : 'text-[#395047] dark:text-[#A9C2B8]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        }
      />

      <div className="relative rounded-3xl overflow-hidden bg-[#06221C] h-52 md:h-60 flex items-end">
        {HAJJ_SLIDES.map((src, idx) =>
          !failed[idx] ? (
            <img
              key={src}
              src={src}
              alt="Makkah and Madinah sacred mosques"
              referrerPolicy="no-referrer"
              onError={() => setFailed((p) => ({ ...p, [idx]: true }))}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                idx === slideIdx ? 'opacity-75' : 'opacity-0'
              }`}
            />
          ) : null,
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#051B16]/92 via-[#051B16]/35 to-transparent" />
        <div className="relative z-10 p-6 text-white">
          <p className="font-arabic text-xl text-[#F0D384]">
            لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ
          </p>
          <p className="mt-1 text-xs md:text-sm text-emerald-50/85">
            Talbiyah recited upon entering Ihram — Sahih al-Bukhari & Sahih Muslim
          </p>
        </div>
      </div>

      {tab === 'checklist' ? (
        <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 divide-y divide-emerald-900/8 dark:divide-[#C89B3C]/12">
          {DEFAULT_CHECKLIST.map((item) => {
            const done = Boolean(checked[item]);
            return (
              <button
                key={item}
                onClick={() => setChecked((prev) => ({ ...prev, [item]: !prev[item] }))}
                className="w-full flex items-center gap-3 px-5 py-4 text-left hover:bg-[#F4F7F5] dark:hover:bg-[#112622] cursor-pointer"
              >
                {done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 opacity-45 shrink-0" />
                )}
                <span className={`text-sm ${done ? 'line-through opacity-60' : ''}`}>{item}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {steps.map((s) => (
            <article
              key={s.id}
              className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-[#0F241D] dark:text-white">
                  {s.dayLabel} · {s.titleEn}
                </h3>
                <span className="font-arabic text-base text-[#C89B3C]">{s.titleAr}</span>
              </div>
              <p className="text-sm text-[#395047] dark:text-[#B9CEC5] leading-relaxed">{s.details}</p>
              {s.duaArabic && (
                <div className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] p-4 space-y-2">
                  <p dir="rtl" className="font-quran text-xl md:text-2xl text-right text-[#0F241D] dark:text-white leading-loose">
                    {s.duaArabic}
                  </p>
                  {s.duaMeaning && (
                    <p className="text-xs text-[#4E655C] dark:text-[#9AB5AA]">{s.duaMeaning}</p>
                  )}
                </div>
              )}
              <p className="text-[11px] text-[#5B736A] dark:text-[#86A397]">{s.reference}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export const CalendarView: React.FC<{
  prefs: AppPreferences;
  prayerTimes: PrayerTimesData;
  onUpdatePrefs: (patch: Partial<AppPreferences>) => void;
}> = ({ prefs, prayerTimes, onUpdatePrefs }) => {
  const today = new Date();
  const isUr = prefs.language === 'ur';
  const isAr = prefs.language === 'ar';
  const hijriStr = getDisplayHijriDate(prefs, prayerTimes.hijriDate);
  const nafl = computeNaflTimes(prayerTimes);

  const [editDay, setEditDay] = useState<number>(prefs.customHijriDay || 1);
  const [editMonth, setEditMonth] = useState<string>(prefs.customHijriMonth || 'Rajab');
  const [editYear, setEditYear] = useState<number>(prefs.customHijriYear || 1448);

  const events = [
    { date: '1 Muharram', name: isUr ? 'اسلامی نیا سال' : isAr ? 'رأس السنة الهجرية' : 'Islamic New Year (Hijri)' },
    { date: '10 Muharram', name: isUr ? 'یومِ عاشورہ' : isAr ? 'يوم عاشوراء' : 'Day of Ashura' },
    { date: '12 Rabi‘ al-Awwal', name: isUr ? 'ربیع الاول (تاریخی دن)' : isAr ? 'ذكرى المولد النبوي' : 'Mawlid / Prophetic Birth Commemoration' },
    { date: '27 Rajab', name: isUr ? 'شبِ معراج (تاریخی)' : isAr ? 'الإسراء والمعراج' : 'Isra and Mi‘raj' },
    { date: '15 Sha‘ban', name: isUr ? 'شبِ برات' : isAr ? 'ليلة النصف من شعبان' : 'Mid-Sha‘ban (Laylatul Bara‘ah)' },
    { date: '1 Ramadan', name: isUr ? 'آغازِ رمضان المبارک' : isAr ? 'بداية شهر رمضان' : 'Start of Blessed Month of Ramadan' },
    { date: 'Last 10 Nights', name: isUr ? 'شبِ قدر (طاق راتیں)' : isAr ? 'ليلة القدر (العشر الأواخر)' : 'Seek Laylatul Qadr (odd nights)' },
    { date: '1 Shawwal', name: isUr ? 'عید الفطر' : isAr ? 'عيد الفطر' : 'Eid al-Fitr' },
    { date: '9 Dhul Hijjah', name: isUr ? 'یومِ عرفہ' : isAr ? 'يوم عرفة' : 'Day of Arafah' },
    { date: '10 Dhul Hijjah', name: isUr ? 'عید الاضحیٰ' : isAr ? 'عيد الأضحى' : 'Eid al-Adha' },
  ];

  // Upcoming 7 days preview with moon sighting offset
  const upcomingDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() + i * 86400000);
    const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
    return {
      greg: d.toLocaleDateString(isUr ? 'ur-PK' : isAr ? 'ar-SA' : 'en-US', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
      hijri: formatHijriDateWithOffset(d, prefs.hijriOffset, prefs.language),
      tag:
        weekday === 'Fri'
          ? isUr
            ? 'جمعہ مبارک'
            : isAr
              ? 'الجمعة'
              : 'Jumu‘ah'
          : weekday === 'Mon' || weekday === 'Thu'
            ? isUr
              ? 'سنت روزہ'
              : isAr
                ? 'صيام سنة'
                : 'Sunnah Fast'
            : '',
    };
  });

  const applyCustomDate = () => {
    onUpdatePrefs({
      customHijriDay: Math.min(30, Math.max(1, editDay)),
      customHijriMonth: editMonth,
      customHijriYear: Math.max(1400, Math.min(1550, editYear)),
    });
  };

  const resetCustomDate = () => {
    onUpdatePrefs({
      customHijriDay: null,
      customHijriMonth: null,
      customHijriYear: null,
      hijriOffset: 0,
    });
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <SectionHeader
        title={isUr ? 'ہجری کیلنڈر اور تاریخ ایڈجسٹمنٹ' : isAr ? 'التقويم الهجري وتعديل التاريخ' : 'Islamic Hijri Calendar'}
        subtitle={
          isUr
            ? 'رویتِ ہلال کے مطابق دن آگے پیچھے کریں یا اپنی مرضی کی ہجری تاریخ خود سیٹ کریں۔'
            : isAr
              ? 'عدّل التاريخ الهجري حسب رؤية الهلال أو أدخل التاريخ يدوياً.'
              : 'Adjust local moon-sighting offset (-5 to +5 days) or set a custom Hijri date manually.'
        }
      />

      <div className="grid grid-cols-1 gap-5">
        <div className="rounded-3xl bg-gradient-to-br from-[#064E3B] to-[#0B2538] text-white p-6 islamic-pattern-subtle">
          <p className="text-xs text-[#F3D587]">
            {prefs.customHijriDay
              ? isUr
                ? 'آپ کی سیٹ کردہ تاریخ'
                : isAr
                  ? 'التاريخ الهجري اليدوي'
                  : 'Custom Hijri Date (Manual)'
              : isUr
                ? 'آج کی ہجری تاریخ'
                : isAr
                  ? 'التاريخ الهجري اليوم'
                  : 'Today’s Hijri Date (Adjusted)'}
          </p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-bold">{hijriStr}</p>
          <p className="mt-1 text-sm text-emerald-100/85">{prayerTimes.gregorianDate}</p>
        </div>

        {/* Manual Date Adjuster Card */}
        <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/20 p-5 space-y-4 shadow-sm">
          <h3 className="text-base font-bold text-[#0F241D] dark:text-white">
            {isUr ? 'تاریخ خود تبدیل کریں' : isAr ? 'تعديل التاريخ يدوياً' : 'Edit / Adjust Hijri Date'}
          </h3>

          {/* Quick Day Offset Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F4F7F5] dark:bg-[#112622] p-3.5">
            <span className="text-xs font-semibold text-[#395047] dark:text-[#B9CEC5]">
              {isUr ? 'چاند کے مطابق دن بدلیں:' : isAr ? 'تعديل الأيام (±):' : 'Moon-sighting Day Offset:'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onUpdatePrefs({
                    hijriOffset: Math.max(-5, prefs.hijriOffset - 1),
                    customHijriDay: null,
                    customHijriMonth: null,
                    customHijriYear: null,
                  })
                }
                className="w-9 h-9 rounded-xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/15 font-bold text-lg cursor-pointer"
              >
                −
              </button>
              <span dir="ltr" className="font-mono-num text-sm font-bold w-14 text-center">
                {prefs.hijriOffset > 0 ? `+${prefs.hijriOffset}` : prefs.hijriOffset} d
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdatePrefs({
                    hijriOffset: Math.min(5, prefs.hijriOffset + 1),
                    customHijriDay: null,
                    customHijriMonth: null,
                    customHijriYear: null,
                  })
                }
                className="w-9 h-9 rounded-xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/15 font-bold text-lg cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Exact Custom Date Override */}
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#546B62] dark:text-[#93B0A4]">
              {isUr ? 'یا اپنی مرضی کی درست تاریخ لکھیں:' : isAr ? 'أو حدد التاريخ المخصص:' : 'Or set exact custom Hijri date:'}
            </p>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="text-[#546B62] dark:text-[#93B0A4]">{isUr ? 'دن' : isAr ? 'اليوم' : 'Day'}</span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={editDay}
                  onChange={(e) => setEditDay(Number(e.target.value) || 1)}
                  className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2.5 text-sm font-bold"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#546B62] dark:text-[#93B0A4]">{isUr ? 'مہینہ' : isAr ? 'الشهر' : 'Month'}</span>
                <select
                  value={editMonth}
                  onChange={(e) => setEditMonth(e.target.value)}
                  className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-2 py-2.5 text-xs font-semibold"
                >
                  {HIJRI_MONTHS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {isUr ? m.ur : isAr ? m.ar : m.en}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[#546B62] dark:text-[#93B0A4]">{isUr ? 'سال' : isAr ? 'السنة' : 'Year'}</span>
                <input
                  type="number"
                  min={1400}
                  max={1550}
                  value={editYear}
                  onChange={(e) => setEditYear(Number(e.target.value) || 1448)}
                  className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2.5 text-sm font-bold"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={applyCustomDate}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {isUr ? 'تاریخ محفوظ کریں' : isAr ? 'حفظ التاريخ' : 'Save Custom Date'}
              </button>
              <button
                type="button"
                onClick={resetCustomDate}
                className="py-2.5 px-4 rounded-xl bg-[#EBF1EE] dark:bg-[#132A26] text-[#0F241D] dark:text-[#F3D587] text-xs sm:text-sm font-semibold cursor-pointer"
              >
                {isUr ? 'آٹو تاریخ' : isAr ? 'إعادة للتلقائي' : 'Reset Auto'}
              </button>
            </div>
          </div>
        </section>

        <div className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 flex items-center justify-between gap-4 shadow-sm">
          <div>
            <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">
              {isUr ? 'سحری کا اختتام' : isAr ? 'نهاية السحور' : 'Sehri Ends (Suhoor)'}
            </p>
            <p dir="ltr" className="font-mono-num text-xl font-bold text-[#0F241D] dark:text-white mt-0.5 text-start">
              {nafl.sehriEnd}
            </p>
          </div>
          <div className="text-end">
            <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">
              {isUr ? 'افطار (مغرب)' : isAr ? 'الإفطار (المغرب)' : 'Iftar (Maghrib)'}
            </p>
            <p dir="ltr" className="font-mono-num text-xl font-bold text-emerald-700 dark:text-[#F3D587] mt-0.5">
              {nafl.iftar}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <section className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5">
          <h3 className="text-base font-semibold text-[#0F241D] dark:text-white mb-3">
            Upcoming 7 Days & Sunnah Reminders
          </h3>
          <div className="divide-y divide-emerald-900/6 dark:divide-[#C89B3C]/10 text-sm">
            {upcomingDays.map((d) => (
              <div key={d.greg} className="flex items-center justify-between py-2.5 gap-2">
                <div>
                  <p className="font-medium text-[#0F241D] dark:text-white">{d.greg}</p>
                  <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">{d.hijri}</p>
                </div>
                {d.tag && (
                  <span className="text-xs font-medium text-emerald-700 dark:text-[#E5C267]">
                    {d.tag}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5">
          <h3 className="text-base font-semibold text-[#0F241D] dark:text-white mb-3">
            Notable Islamic Dates
          </h3>
          <div className="divide-y divide-emerald-900/6 dark:divide-[#C89B3C]/10 text-sm">
            {events.map((ev) => (
              <div key={ev.name} className="flex items-center justify-between py-2.5 gap-3">
                <span className="text-[#0F241D] dark:text-white">{ev.name}</span>
                <span className="text-xs text-[#C89B3C] font-medium whitespace-nowrap">
                  {ev.date}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export const LibraryShamelaView: React.FC<{
  onAskAI: (text: string, mode: AIMode) => void;
}> = ({ onAskAI }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [notes, setNotes] = useState<Record<string, string>>(() =>
    readStorage<Record<string, string>>('library_notes', {}),
  );

  useEffect(() => {
    writeStorage('library_notes', notes);
  }, [notes]);

  const filtered = LIBRARY_CATALOG.filter((b) => {
    const matchCat = category === 'all' || b.category === category;
    const matchQ = `${b.titleEn} ${b.titleAr} ${b.author} ${b.description}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Digital Library & Maktaba Reference Hub"
        subtitle="Verified catalog of classical public-domain Islamic works across Tafsir, Hadith, Fiqh, Seerah, History, and Arabic Grammar."
      />

      <div className="rounded-xl bg-emerald-500/8 dark:bg-emerald-400/10 border border-emerald-700/15 dark:border-[#C89B3C]/20 px-4 py-3 text-xs text-[#284239] dark:text-emerald-100 leading-relaxed">
        <strong>Licensing & Data Transparency:</strong> Maktaba Shamela’s full proprietary desktop database is not shipped inside this browser bundle to respect copyrights and keep the app fast. Below are verified public-domain classical titles you can research with Islamic AI or connect to your own legally licensed API/dataset later.
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B8279]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search book title, Arabic title, or author..."
            className="w-full rounded-xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/12 dark:border-[#C89B3C]/20 pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/12 dark:border-[#C89B3C]/20 px-3.5 py-2.5 text-sm"
        >
          <option value="all">All Collections</option>
          <option value="quran">Quran & Tafsir</option>
          <option value="hadith">Hadith Collections</option>
          <option value="fiqh">Fiqh (Jurisprudence)</option>
          <option value="seerah">Seerah</option>
          <option value="history">Islamic History</option>
          <option value="grammar">Arabic Grammar</option>
          <option value="biography">Ethics & Biographies</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-5">
        {filtered.map((book) => (
          <article
            key={book.id}
            className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <BookOpen className="w-4 h-4 text-[#C89B3C] shrink-0 mt-0.5" />
                <span className="text-[11px] text-[#5B736A] dark:text-[#86A397]">{book.era}</span>
              </div>
              <p dir="rtl" className="font-arabic text-base text-right text-emerald-800 dark:text-[#E5C267]">
                {book.titleAr}
              </p>
              <h3 className="text-sm font-semibold text-[#0F241D] dark:text-white">{book.titleEn}</h3>
              <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">{book.author}</p>
              <p className="text-xs text-[#395047] dark:text-[#B9CEC5] leading-relaxed">
                {book.description}
              </p>
              <textarea
                rows={2}
                value={notes[book.id] || ''}
                onChange={(e) => setNotes((prev) => ({ ...prev, [book.id]: e.target.value }))}
                placeholder="Personal reading note..."
                className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 text-xs mt-1"
              />
            </div>

            <button
              onClick={() => onAskAI(book.searchQuery, 'shamela')}
              className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Research with Islamic AI</span>
            </button>
          </article>
        ))}
      </div>
    </div>
  );
};
