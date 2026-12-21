import React, { useEffect, useState } from 'react';
import { CheckCircle2, Download, Moon, Sun, Trash2, Type } from 'lucide-react';
import type { AppPreferences, DashboardWidgets, Language, Madhab } from '../../types/app';
import { clearAllAppStorage, readStorage, writeStorage } from '../../lib/storage';
import {
  ARABIC_FONTS,
  ENGLISH_FONTS,
  type FontOption,
  URDU_FONTS,
} from '../../lib/fonts';
import { getDisplayHijriDate } from '../../lib/prayerUtils';
import { TRANSLATIONS } from '../../i18n/translations';
import {
  BrandEmblem,
  LedIconBadge,
  PWAInstallButton,
  SectionHeader,
} from '../common/UIPrimitives';

interface Props {
  prefs: AppPreferences;
  onUpdatePrefs: (patch: Partial<AppPreferences>) => void;
  onResetApp: () => void;
}

const FontPickerGrid: React.FC<{
  title: string;
  options: FontOption[];
  selectedId: string;
  rtl?: boolean;
  onSelect: (id: string) => void;
}> = ({ title, options, selectedId, rtl = false, onSelect }) => (
  <div className="space-y-2.5">
    <h4 className="text-sm font-bold text-[#0F241D] dark:text-[#F3D587]">{title}</h4>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {options.map((font) => {
        const active = selectedId === font.id;
        return (
          <button
            key={font.id}
            type="button"
            onClick={() => onSelect(font.id)}
            className={`text-start rounded-2xl p-3.5 border transition-all cursor-pointer active:scale-[0.98] ${
              active
                ? 'bg-emerald-700/12 border-emerald-600 dark:bg-[#C89B3C]/18 dark:border-[#F3D587] ring-1 ring-emerald-600/30 dark:ring-[#F3D587]/40'
                : 'bg-[#F4F7F5] dark:bg-[#112622] border-emerald-900/10 dark:border-[#C89B3C]/15 hover:border-emerald-600/40'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0F241D] dark:text-white">
                {font.label}
              </span>
              <span className="text-[11px] text-[#546B62] dark:text-[#93B0A4]">
                {active ? '✓' : font.nativeLabel}
              </span>
            </div>
            <p
              dir={rtl ? 'rtl' : 'ltr'}
              style={{ fontFamily: font.cssFamily }}
              className="mt-2 text-base text-[#1A352C] dark:text-[#E8F3EE] leading-[2]"
            >
              {font.sample}
            </p>
          </button>
        );
      })}
    </div>
  </div>
);

export const SettingsAboutView: React.FC<Props> = ({ prefs, onUpdatePrefs, onResetApp }) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const t = TRANSLATIONS[prefs.language];

  const toggleWidget = (key: keyof DashboardWidgets) => {
    onUpdatePrefs({
      widgets: {
        ...prefs.widgets,
        [key]: !prefs.widgets[key],
      },
    });
  };

  const widgetLabels: { key: keyof DashboardWidgets; label: string }[] = [
    { key: 'showHeroPrayer', label: t.settings.widgetLabels.showHeroPrayer },
    { key: 'showWorshipSummary', label: t.settings.widgetLabels.showWorshipSummary },
    { key: 'showNaflTimes', label: t.settings.widgetLabels.showNaflTimes },
    { key: 'showDailyVerse', label: t.settings.widgetLabels.showDailyVerse },
    { key: 'showDailyHadith', label: t.settings.widgetLabels.showDailyHadith },
    { key: 'showQuickLaunch', label: t.settings.widgetLabels.showQuickLaunch },
  ];

  return (
    <div className="space-y-5 animate-fade-up max-w-4xl">
      <SectionHeader
        title={t.settings.title}
        subtitle={t.settings.subtitle}
        action={<PWAInstallButton label={t.common.installApp} language={prefs.language} />}
      />

      {/* General Settings */}
      <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-5 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#546B62] dark:text-[#93B0A4]">
              {t.settings.appLanguage}
            </label>
            <div className="flex gap-1 p-1 rounded-xl bg-[#EBF1EE] dark:bg-[#122925]">
              {(
                [
                  ['en', 'EN'],
                  ['ur', 'اردو'],
                  ['ar', 'عربي'],
                ] as [Language, string][]
              ).map(([code, lbl]) => (
                <button
                  key={code}
                  onClick={() => onUpdatePrefs({ language: code })}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    prefs.language === code ? 'bg-emerald-700 text-white' : ''
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#546B62] dark:text-[#93B0A4]">
              {t.settings.theme}
            </label>
            <div className="flex gap-1 p-1 rounded-xl bg-[#EBF1EE] dark:bg-[#122925]">
              <button
                onClick={() => onUpdatePrefs({ theme: 'light' })}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  prefs.theme === 'light' ? 'bg-white text-[#0F241D] shadow-sm' : ''
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>{t.common.lightMode}</span>
              </button>
              <button
                onClick={() => onUpdatePrefs({ theme: 'dark' })}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                  prefs.theme === 'dark' ? 'bg-emerald-700 text-white' : ''
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>{t.common.darkMode}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#546B62] dark:text-[#93B0A4]">
              {t.settings.primaryFiqh}
            </label>
            <select
              value={prefs.madhab}
              onChange={(e) => onUpdatePrefs({ madhab: e.target.value as Madhab })}
              className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2.5 text-xs font-semibold"
            >
              <option value="Hanafi">Hanafi / حنفی</option>
              <option value="Shafi">Shafi‘i / شافعی</option>
              <option value="Maliki">Maliki / مالکی</option>
              <option value="Hanbali">Hanbali / حنبلی</option>
            </select>
          </div>
        </div>

        {/* Editable Hijri Date Row */}
        <div className="pt-4 border-t border-emerald-900/10 dark:border-[#C89B3C]/12 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#0F241D] dark:text-white">
              {prefs.language === 'ur'
                ? 'ہجری تاریخ ایڈجسٹ کریں'
                : prefs.language === 'ar'
                  ? 'تعديل التاريخ الهجري'
                  : 'Adjust Hijri Date'}
            </p>
            <p className="text-xs text-emerald-700 dark:text-[#F3D587] mt-0.5">
              {getDisplayHijriDate(prefs)}
            </p>
          </div>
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
              className="w-9 h-9 rounded-xl bg-[#F4F7F5] dark:bg-[#112622] border border-emerald-900/15 font-bold cursor-pointer"
            >
              −
            </button>
            <span dir="ltr" className="font-mono-num text-xs font-bold w-12 text-center">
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
              className="w-9 h-9 rounded-xl bg-[#F4F7F5] dark:bg-[#112622] border border-emerald-900/15 font-bold cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-emerald-900/10 dark:border-[#C89B3C]/12">
          <h3 className="text-sm font-bold text-[#0F241D] dark:text-white mb-3">
            {t.settings.widgetsTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
            {widgetLabels.map((w) => (
              <label key={w.key} className="flex items-center gap-2.5 cursor-pointer py-1">
                <input
                  type="checkbox"
                  checked={prefs.widgets[w.key]}
                  onChange={() => toggleWidget(w.key)}
                />
                <span className="text-xs text-[#223B32] dark:text-[#CFE0D9]">{w.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-emerald-900/10 dark:border-[#C89B3C]/12 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#546B62] dark:text-[#93B0A4] max-w-md leading-relaxed">
            {t.settings.localStorageNote}
          </p>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t.settings.clearData}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  clearAllAppStorage();
                  onResetApp();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs cursor-pointer"
              >
                {t.settings.confirmErase}
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-[#EBF1EE] dark:bg-[#132A26] text-xs cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Font Studio (Urdu, Arabic, English) */}
      <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-6 shadow-sm">
        <div className="flex items-center gap-3">
          <LedIconBadge size="sm" delaySec={1.5}>
            <Type className="w-4 h-4" />
          </LedIconBadge>
          <div>
            <h3 className="text-base font-bold text-[#0F241D] dark:text-white">
              {t.settings.fontStudioTitle}
            </h3>
            <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">
              {t.settings.fontStudioSubtitle}
            </p>
          </div>
        </div>

        <FontPickerGrid
          title={t.settings.urduFontLabel}
          options={URDU_FONTS}
          selectedId={prefs.urduFont}
          rtl
          onSelect={(id) => onUpdatePrefs({ urduFont: id })}
        />

        <FontPickerGrid
          title={t.settings.arabicFontLabel}
          options={ARABIC_FONTS}
          selectedId={prefs.arabicFont}
          rtl
          onSelect={(id) => onUpdatePrefs({ arabicFont: id })}
        />

        <FontPickerGrid
          title={t.settings.englishFontLabel}
          options={ENGLISH_FONTS}
          selectedId={prefs.englishFont}
          onSelect={(id) => onUpdatePrefs({ englishFont: id })}
        />
      </section>

      {/* Offline Mode & Core Quran Pack */}
      <OfflinePackSection language={prefs.language} />

      {/* Android App & APK Guide */}
      <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#0F241D] dark:text-white">
              {prefs.language === 'ur'
                ? 'اینڈرائیڈ ایپ (Chrome Install اور APK)'
                : prefs.language === 'ar'
                  ? 'تطبيق أندرويد (التثبيت المباشر و APK)'
                  : 'Android App (Instant Install & APK Build)'}
            </h3>
            <p className="text-sm text-[#395047] dark:text-[#B9CEC5] leading-relaxed">
              {prefs.language === 'ur'
                ? '1) فوری اینڈرائیڈ ایپ: Chrome میں لنک کھول کر "Install app" دبائیں — یہ فل اسکرین اور آف لائن چلتی ہے۔ 2) حقیقی .apk فائل: Capacitor Android اور GitHub Actions (.github/workflows/android-apk.yml) تیار ہے تاکہ GitHub سے APK ڈاؤن لوڈ ہو سکے۔'
                : prefs.language === 'ar'
                  ? '1) التثبيت الفوري: افتح الرابط في Chrome واضغط Install app للعمل بملء الشاشة ودون إنترنت. 2) ملف APK: إعداد Capacitor وGitHub Actions جاهزان لبناء ملف APK.'
                  : '1) Instant Android App: Open this link in Chrome and tap Install app for fullscreen offline access. 2) Native .apk Build: Ready-to-run Capacitor config and GitHub Actions workflow (.github/workflows/android-apk.yml).'}
            </p>
          </div>
          <PWAInstallButton
            label={prefs.language === 'ur' ? 'ابھی انسٹال کریں' : prefs.language === 'ar' ? 'تثبيت الآن' : 'Install on Android'}
            language={prefs.language}
          />
        </div>
      </section>

      {/* External API & Licensed Fonts Transparency */}
      <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-2 text-xs text-[#395047] dark:text-[#B9CEC5] leading-relaxed">
        <h3 className="text-sm font-bold text-[#0F241D] dark:text-white mb-1">
          {prefs.language === 'ur'
            ? 'مفت سروسز اور لائسنس یافتہ فونٹس'
            : prefs.language === 'ar'
              ? 'الخدمات المجانية والخطوط المرخّصة'
              : 'Free-Tier Services & Licensed Fonts'}
        </h3>
        <p>• <strong>Urdu Web Fonts (SIL OFL):</strong> Noto Nastaliq Urdu, Gulzar, Katibeh, Mirza, Harmattan, Vazirmatn, Lateef, Aref Ruqaa, Noto Naskh Arabic, Amiri, Scheherazade New.</p>
        <p>• <strong>Device Nastaliq Support (*):</strong> Jameel Noori Nastaleeq, Mehr Nastaliq, Nafees Nastaleeq, AlQalam Taj Nastaleeq, Johar Nastaliq &amp; Farsi Nastaliq load automatically if installed on your device, with licensed open-source fallback to Noto Nastaliq Urdu / Gulzar.</p>
        <p>• <strong>Arabic &amp; Quran Fonts (SIL OFL):</strong> Amiri, Scheherazade New, Noto Naskh Arabic, Aref Ruqaa, Katibeh, Cairo, Tajawal, Reem Kufi, Harmattan, Mirza, Lateef.</p>
        <p>• <strong>English Fonts (SIL OFL):</strong> Plus Jakarta Sans, Poppins, Inter, Outfit, Montserrat, Playfair Display, Lora.</p>
        <p>• <strong>APIs:</strong> Aladhan (prayer times), AlQuran Cloud (Quran & audio), Overpass OSM (mosques), server-side AI endpoint.</p>
        <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <a
            href="/privacy.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 dark:text-[#F3D587] hover:underline"
          >
            {prefs.language === 'ur'
              ? 'پرائیویسی پالیسی'
              : prefs.language === 'ar'
                ? 'سياسة الخصوصية'
                : 'Privacy Policy'}
          </a>
          <a
            href="/terms.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 dark:text-[#F3D587] hover:underline"
          >
            {prefs.language === 'ur'
              ? 'شرائطِ استعمال'
              : prefs.language === 'ar'
                ? 'شروط الاستخدام'
                : 'Terms of Service'}
          </a>
          <span dir="ltr" className="font-mono-num text-[#546B62] dark:text-[#93B0A4]">
            ai.islamicworld.app · v1.0.0 (1)
          </span>
        </div>
      </section>

      {/* Developer Credits (Strictly here — never as a watermark) */}
      <section className="rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#07332C] to-[#0B2538] text-white p-6 md:p-8 islamic-pattern-subtle">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
          <BrandEmblem size={68} className="rounded-2xl shadow-lg" />
          <div className="space-y-1">
            <h3 className="text-xl font-bold">Islamic World AI</h3>
            <p className="font-arabic text-xl text-[#F3D587]">عالمِ اسلام AI</p>
            <div className="pt-3 text-sm text-emerald-50/90 space-y-0.5">
              <p className="text-xs uppercase tracking-wider text-[#F3D587]">
                {t.settings.developerHeading}
              </p>
              <p className="font-urdu text-lg">عبدالرحمن دیروی</p>
              <p className="font-semibold">Abdur Rahman Deirvi</p>
              <p className="text-xs text-emerald-100/80">App Developer & Web Designer</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const CORE_OFFLINE_SURAHS = [1, 18, 36, 55, 56, 67, 112, 113, 114];

const OfflinePackSection: React.FC<{ language: Language }> = ({ language }) => {
  const [swReady, setSwReady] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<string>('');
  const [savedCount, setSavedCount] = useState<number>(() =>
    readStorage<number>('offline_surah_pack_count', 0),
  );

  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistration('/')
        .then((reg) => setSwReady(Boolean(reg)))
        .catch(() => setSwReady(false));
    }
  }, []);

  const downloadCoreSurahs = async () => {
    setDownloading(true);
    let okCount = 0;
    try {
      for (const s of CORE_OFFLINE_SURAHS) {
        setProgress(`${s} (${okCount + 1}/${CORE_OFFLINE_SURAHS.length})`);
        const res = await fetch(
          `https://api.alquran.cloud/v1/surah/${s}/editions/quran-uthmani,ur.jalandhry,en.sahih`,
        );
        if (!res.ok) continue;
        const json = await res.json();
        const editions = json?.data;
        if (!Array.isArray(editions) || editions.length < 3) continue;
        const ar = editions[0].ayahs || [];
        const ur = editions[1].ayahs || [];
        const en = editions[2].ayahs || [];

        writeStorage(
          `quran_s_${s}_ur.jalandhry_ar.alafasy`,
          ar.map((a: { number: number; numberInSurah: number; juz: number; text: string }, idx: number) => ({
            number: a.number,
            numberInSurah: a.numberInSurah,
            juz: a.juz,
            arabic: a.text,
            translation: ur[idx]?.text || '',
          })),
        );
        writeStorage(
          `quran_s_${s}_en.sahih_ar.alafasy`,
          ar.map((a: { number: number; numberInSurah: number; juz: number; text: string }, idx: number) => ({
            number: a.number,
            numberInSurah: a.numberInSurah,
            juz: a.juz,
            arabic: a.text,
            translation: en[idx]?.text || '',
          })),
        );
        okCount += 1;
      }
      const listRes = await fetch('https://api.alquran.cloud/v1/surah');
      if (listRes.ok) {
        const listJson = await listRes.json();
        if (Array.isArray(listJson?.data)) {
          writeStorage('quran_surah_list', listJson.data);
        }
      }
      setSavedCount(okCount);
      writeStorage('offline_surah_pack_count', okCount);
      setProgress(
        language === 'ur'
          ? `${okCount} سورتیں آف لائن محفوظ ہو گئیں`
          : language === 'ar'
            ? `تم حفظ ${okCount} سور للقراءة دون إنترنت`
            : `${okCount} core Surahs saved for offline reading`,
      );
    } catch {
      setProgress(
        language === 'ur'
          ? 'انٹرنیٹ کنکشن درکار ہے — دوبارہ کوشش کریں۔'
          : language === 'ar'
            ? 'يتطلب الاتصال بالإنترنت للتحميل.'
            : 'Network required to download the offline pack. Please retry online.',
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#0F241D] dark:text-white flex items-center gap-2">
            {swReady && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            <span>
              {language === 'ur'
                ? 'آف لائن موڈ اور قرآن پیک'
                : language === 'ar'
                  ? 'الوضع غير المتصل وحزمة القرآن'
                  : 'Offline Mode & Core Quran Pack'}
            </span>
          </h3>
          <p className="mt-1 text-xs text-[#546B62] dark:text-[#93B0A4]">
            {swReady
              ? language === 'ur'
                ? 'آف لائن موڈ فعال ہے — مکہ مدینہ تصاویر، اذکار، قضا، تسبیح اور محفوظ شدہ سورتیں انٹرنیٹ کے بغیر چلیں گی۔'
                : language === 'ar'
                  ? 'الوضع غير المتصل مفعّل — تعمل الأذكار والقضاء والمسبحة والسور المحفوظة دون إنترنت.'
                  : 'Service Worker active — App shell, Haramain photos, Azkar, Qaza, Tasbeeh, Calculators & cached Surahs work offline.'
              : language === 'ur'
                ? 'انٹرنیٹ آن کر کے ایک بار ری لوڈ کریں تاکہ آف لائن موڈ محفوظ ہو جائے۔'
                : 'Reload once online so the browser caches the app shell for offline use.'}
          </p>
        </div>

        <button
          onClick={() => void downloadCoreSurahs()}
          disabled={downloading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5" />
          <span>
            {downloading
              ? `${progress}...`
              : language === 'ur'
                ? 'اہم سورتیں آف لائن ڈاؤن لوڈ کریں'
                : language === 'ar'
                  ? 'تحميل السور الرئيسية دون إنترنت'
                  : 'Download 9 Core Surahs Offline'}
          </span>
        </button>
      </div>
      {(progress || savedCount > 0) && (
        <p className="text-xs text-emerald-700 dark:text-[#F3D587]">
          {progress || `${savedCount} core Surahs cached.`}
        </p>
      )}
    </section>
  );
};
