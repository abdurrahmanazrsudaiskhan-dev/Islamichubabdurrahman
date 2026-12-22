import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  Moon,
  Sun,
  Trash2,
  Type,
} from 'lucide-react';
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
import { isNativeAndroidApp } from '../../lib/apiBase';
import { HARAMAIN_PHOTOS } from '../../data/haramainGallery';
import {
  ArchMotifDivider,
  BrandEmblem,
  CraftIconBadge,
  TactileSwitch,
} from '../common/UIPrimitives';

const SETTINGS_HERO_PHOTO = '/src/assets/images/madinah_arches_dusk_1797940569403.jpg';
const CREDITS_BACKDROP_PHOTO = '/src/assets/images/makkah_colonnade_dawn_1797940570014.jpg';
const PREVIEW_MAKKAH = '/src/assets/images/makkah_kaaba_courtyard_1797940568096.jpg';
const PREVIEW_MADINAH = '/src/assets/images/madinah_umbrellas_morning_1797940571535.jpg';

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
  <div className="space-y-3">
    <h4 className="text-sm font-bold text-[#163026] dark:text-[#E6CC8A] px-0.5">{title}</h4>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {options.map((font) => {
        const active = selectedId === font.id;
        return (
          <button
            key={font.id}
            type="button"
            onClick={() => onSelect(font.id)}
            className={`text-start rounded-2xl p-4 sm:p-5 min-h-[112px] border transition-colors cursor-pointer active:scale-[0.99] flex flex-col justify-between gap-3 ${
              active
                ? 'bg-[#F8F3E6] dark:bg-[#1C332B] border-[#A6833A] dark:border-[#C9A75A] shadow-sm'
                : 'bg-[#F2EDE2]/80 dark:bg-[#11201A] border-[#163026]/12 dark:border-[#C9A75A]/15 hover:border-[#A6833A]/45'
            }`}
          >
            <div className="flex items-start justify-between gap-2.5 w-full">
              <div className="min-w-0">
                <span className="block text-xs font-bold text-[#163026] dark:text-[#EFECE4] leading-snug">
                  {font.label}
                </span>
                <span className="block text-[11px] text-[#5A6D64] dark:text-[#A9B2AA] mt-0.5">
                  {font.nativeLabel} · {font.license}
                </span>
              </div>
              {active && (
                <span className="w-6 h-6 rounded-full bg-[#1B4D3E] dark:bg-[#C9A75A] text-[#FAF4E4] dark:text-[#0E1B16] inline-flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
              )}
            </div>
            <p
              dir={rtl ? 'rtl' : 'ltr'}
              style={{
                fontFamily: font.cssFamily,
                fontSynthesis: font.isNastaliq ? 'none' : undefined,
                wordSpacing: font.isNastaliq ? '0.26em' : rtl ? '0.08em' : undefined,
                lineHeight: font.isNastaliq ? 2.45 : rtl ? 2.0 : 1.55,
              }}
              className={`text-[16.5px] sm:text-[17.5px] text-[#163026] dark:text-[#EFECE4] ${
                rtl ? 'text-right' : 'text-left'
              }`}
            >
              {font.sample}
            </p>
          </button>
        );
      })}
    </div>
  </div>
);

const DualHaramainPreview: React.FC = () => {
  const [errA, setErrA] = useState(false);
  const [errB, setErrB] = useState(false);
  if (errA && errB) return null;
  return (
    <div className="flex items-center -space-x-2 rtl:space-x-reverse" aria-hidden="true">
      {!errA && (
        <img
          src={PREVIEW_MAKKAH}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setErrA(true)}
          className="w-10 h-10 rounded-xl object-cover border-2 border-[#FFFDF8] dark:border-[#14251F] shadow-sm"
        />
      )}
      {!errB && (
        <img
          src={PREVIEW_MADINAH}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setErrB(true)}
          className="w-10 h-10 rounded-xl object-cover border-2 border-[#FFFDF8] dark:border-[#14251F] shadow-sm"
        />
      )}
    </div>
  );
};

export const SettingsAboutView: React.FC<Props> = ({ prefs, onUpdatePrefs, onResetApp }) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [heroErr, setHeroErr] = useState(false);
  const [creditsErr, setCreditsErr] = useState(false);
  const [failedGallery, setFailedGallery] = useState<Record<string, boolean>>({});
  const t = TRANSLATIONS[prefs.language];
  const isRtl = t.dir === 'rtl';

  const toggleWidget = (key: keyof DashboardWidgets) => {
    onUpdatePrefs({
      widgets: {
        ...prefs.widgets,
        [key]: !prefs.widgets[key],
      },
    });
  };

  const widgetLabels: { key: keyof DashboardWidgets; label: string; preview?: React.ReactNode }[] = [
    {
      key: 'showHeroPrayer',
      label: t.settings.widgetLabels.showHeroPrayer,
      preview: <DualHaramainPreview />,
    },
    { key: 'showWorshipSummary', label: t.settings.widgetLabels.showWorshipSummary },
    { key: 'showNaflTimes', label: t.settings.widgetLabels.showNaflTimes },
    { key: 'showDailyVerse', label: t.settings.widgetLabels.showDailyVerse },
    { key: 'showDailyHadith', label: t.settings.widgetLabels.showDailyHadith },
    { key: 'showQuickLaunch', label: t.settings.widgetLabels.showQuickLaunch },
  ];

  const galleryHeading =
    prefs.language === 'ur'
      ? 'مکہ مکرمہ اور مدینہ منورہ کی تصاویر'
      : prefs.language === 'ar'
        ? 'معرض صور الحرمين الشريفين'
        : 'Makkah & Madinah Gallery';

  const gallerySub =
    prefs.language === 'ur'
      ? 'مسجد الحرام اور مسجد النبوی کے پُرسکون مناظر — ایپ میں آف لائن محفوظ'
      : prefs.language === 'ar'
        ? 'لقطات مختارة من المسجد الحرام والمسجد النبوي محفوظة داخل التطبيق'
        : 'Curated documentary photography of the Two Holy Mosques, bundled offline.';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Editorial Haramain Hero Header */}
      <section className="relative rounded-3xl overflow-hidden bg-[#0E1B16] text-[#EFECE4] min-h-[196px] sm:min-h-[214px] flex flex-col justify-end border border-[#A6833A]/35 shadow-md">
        {!heroErr && (
          <img
            src={SETTINGS_HERO_PHOTO}
            alt="Arches of Al-Masjid an-Nabawi at dusk"
            referrerPolicy="no-referrer"
            onError={() => setHeroErr(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-70"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0E1B16]/94 via-[#0E1B16]/62 to-[#0E1B16]/32 islamic-pattern-subtle" />
        <div className="relative z-10 p-5 sm:p-7 space-y-2">
          <p className="text-xs font-medium text-[#E8CE8E]">
            {prefs.language === 'ur'
              ? 'مسجد النبوی کے محراب · مدینہ منورہ'
              : prefs.language === 'ar'
                ? 'أقواس المسجد النبوي · المدينة المنورة'
                : 'Al-Masjid an-Nabawi · Madinah'}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#FFFDF8] leading-snug">
            {t.settings.title}
          </h1>
          <p className="text-sm sm:text-[15px] text-[#DED9CB] max-w-2xl leading-relaxed">
            {t.settings.subtitle}
          </p>
        </div>
      </section>

      {/* General Settings Card */}
      <section className="craft-paper rounded-3xl p-5 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* App Language Tactile Segmented Control */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold text-[#163026] dark:text-[#EFECE4]">
              {t.settings.appLanguage}
            </label>
            <div className="craft-tray flex gap-1.5 p-1.5 rounded-2xl">
              {(
                [
                  ['ar', 'عربي'],
                  ['ur', 'اردو'],
                  ['en', 'EN'],
                ] as [Language, string][]
              ).map(([code, lbl]) => {
                const active = prefs.language === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => onUpdatePrefs({ language: code })}
                    className={`flex-1 min-h-[48px] px-2 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'craft-tile-active text-[#163026] dark:text-[#E8CE8E]'
                        : 'text-[#43574E] dark:text-[#B8B3A6] hover:text-[#163026] dark:hover:text-[#EFECE4]'
                    }`}
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme / Appearance Segmented Control */}
          <div className="space-y-2.5">
            <label className="block text-sm font-semibold text-[#163026] dark:text-[#EFECE4]">
              {t.settings.theme}
            </label>
            <div className="craft-tray flex gap-1.5 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => onUpdatePrefs({ theme: 'light' })}
                className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-3 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  prefs.theme === 'light'
                    ? 'craft-tile-active text-[#163026]'
                    : 'text-[#43574E] dark:text-[#B8B3A6] hover:text-[#163026] dark:hover:text-[#EFECE4]'
                }`}
              >
                <Sun className="w-4 h-4 shrink-0 text-[#A6833A]" />
                <span>{t.common.lightMode}</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdatePrefs({ theme: 'dark' })}
                className={`flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-3 rounded-xl text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                  prefs.theme === 'dark'
                    ? 'craft-tile-active text-[#E8CE8E]'
                    : 'text-[#43574E] dark:text-[#B8B3A6] hover:text-[#163026] dark:hover:text-[#EFECE4]'
                }`}
              >
                <Moon className="w-4 h-4 shrink-0" />
                <span>{t.common.darkMode}</span>
              </button>
            </div>
          </div>

          {/* Primary Fiqh / Madhab Dropdown */}
          <div className="space-y-2.5">
            <label
              htmlFor="madhab-select"
              className="block text-sm font-semibold text-[#163026] dark:text-[#EFECE4]"
            >
              {t.settings.primaryFiqh}
            </label>
            <div className="relative">
              <select
                id="madhab-select"
                value={prefs.madhab}
                onChange={(e) => onUpdatePrefs({ madhab: e.target.value as Madhab })}
                className={`w-full min-h-[58px] appearance-none rounded-2xl bg-[#F2EDE2] dark:bg-[#11201A] border border-[#163026]/16 dark:border-[#C9A75A]/24 text-sm font-bold text-[#163026] dark:text-[#EFECE4] focus:outline-none focus:ring-2 focus:ring-[#A6833A]/45 cursor-pointer ${
                  isRtl ? 'pr-4 pl-10 text-right' : 'pl-4 pr-10 text-left'
                }`}
              >
                <option value="Hanafi">حنفی · Hanafi</option>
                <option value="Shafi">شافعی · Shafi‘i</option>
                <option value="Maliki">مالکی · Maliki</option>
                <option value="Hanbali">حنبلی · Hanbali</option>
              </select>
              <ChevronDown
                className={`w-4 h-4 text-[#A6833A] dark:text-[#C9A75A] pointer-events-none absolute top-1/2 -translate-y-1/2 ${
                  isRtl ? 'left-3.5' : 'right-3.5'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Editable Hijri Date Stepper */}
        <div className="pt-5 border-t border-[#163026]/10 dark:border-[#C9A75A]/16 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <p className="text-sm sm:text-[15px] font-bold text-[#163026] dark:text-[#EFECE4]">
              {prefs.language === 'ur'
                ? 'ہجری تاریخ ایڈجسٹ کریں'
                : prefs.language === 'ar'
                  ? 'تعديل التاريخ الهجري'
                  : 'Adjust Hijri Date'}
            </p>
            <p className="text-sm font-semibold text-[#8C6825] dark:text-[#E6CC8A]">
              {getDisplayHijriDate(prefs)}
            </p>
          </div>
          <div className="craft-tray inline-flex items-center gap-1.5 p-1.5 rounded-2xl" dir="ltr">
            <button
              type="button"
              aria-label="Decrease Hijri date by 1 day"
              onClick={() =>
                onUpdatePrefs({
                  hijriOffset: Math.max(-5, prefs.hijriOffset - 1),
                  customHijriDay: null,
                  customHijriMonth: null,
                  customHijriYear: null,
                })
              }
              className="w-12 h-12 rounded-xl craft-tile-active text-[#163026] dark:text-[#EFECE4] text-xl font-bold inline-flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              −
            </button>
            <span className="font-mono-num text-sm font-bold text-[#163026] dark:text-[#EFECE4] w-16 text-center">
              {prefs.hijriOffset > 0 ? `+${prefs.hijriOffset}` : prefs.hijriOffset} d
            </span>
            <button
              type="button"
              aria-label="Increase Hijri date by 1 day"
              onClick={() =>
                onUpdatePrefs({
                  hijriOffset: Math.min(5, prefs.hijriOffset + 1),
                  customHijriDay: null,
                  customHijriMonth: null,
                  customHijriYear: null,
                })
              }
              className="w-12 h-12 rounded-xl craft-tile-active text-[#163026] dark:text-[#EFECE4] text-xl font-bold inline-flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
            >
              +
            </button>
          </div>
        </div>

        {/* Dashboard Widgets with Spacious Tactile Switches */}
        <div className="pt-5 border-t border-[#163026]/10 dark:border-[#C9A75A]/16 space-y-3.5">
          <h3 className="text-base font-bold text-[#163026] dark:text-[#EFECE4]">
            {t.settings.widgetsTitle}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {widgetLabels.map((w) => (
              <TactileSwitch
                key={w.key}
                checked={prefs.widgets[w.key]}
                onChange={() => toggleWidget(w.key)}
                label={w.label}
                preview={w.preview}
              />
            ))}
          </div>
        </div>

        {/* Storage Privacy & Reset */}
        <div className="pt-5 border-t border-[#163026]/10 dark:border-[#C9A75A]/16 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-[#43574E] dark:text-[#B8B3A6] max-w-lg leading-relaxed">
            {t.settings.localStorageNote}
          </p>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-700/25 dark:border-rose-400/25 bg-rose-500/8 text-sm font-semibold text-rose-800 dark:text-rose-200 hover:bg-rose-500/15 cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>{t.settings.clearData}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  clearAllAppStorage();
                  onResetApp();
                  setConfirmReset(false);
                }}
                className="min-h-[48px] px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-sm font-semibold cursor-pointer"
              >
                {t.settings.confirmErase}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[48px] px-4 py-2.5 rounded-xl craft-stone text-sm font-semibold text-[#163026] dark:text-[#EFECE4] cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Font Studio (Urdu, Arabic, English) */}
      <section className="craft-paper rounded-3xl p-5 sm:p-6 space-y-7">
        <div className="flex items-start gap-4">
          <CraftIconBadge size="md" delaySec={1.6}>
            <Type className="w-5 h-5" />
          </CraftIconBadge>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-[#163026] dark:text-[#EFECE4] leading-snug">
              {t.settings.fontStudioTitle}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#43574E] dark:text-[#B8B3A6] leading-relaxed">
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

        <ArchMotifDivider />

        <FontPickerGrid
          title={t.settings.arabicFontLabel}
          options={ARABIC_FONTS}
          selectedId={prefs.arabicFont}
          rtl
          onSelect={(id) => onUpdatePrefs({ arabicFont: id })}
        />

        <ArchMotifDivider />

        <FontPickerGrid
          title={t.settings.englishFontLabel}
          options={ENGLISH_FONTS}
          selectedId={prefs.englishFont}
          onSelect={(id) => onUpdatePrefs({ englishFont: id })}
        />
      </section>

      {/* Makkah & Madinah Photography Collection */}
      <section className="craft-paper rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-[#163026] dark:text-[#EFECE4] leading-snug">
            {galleryHeading}
          </h3>
          <p className="text-xs sm:text-sm text-[#43574E] dark:text-[#B8B3A6] leading-relaxed">
            {gallerySub}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {HARAMAIN_PHOTOS.slice(0, 4).map((photo) => {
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
                className="relative rounded-2xl overflow-hidden bg-[#14251F] aspect-[4/3] border border-[#A6833A]/30 shadow-sm"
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
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1612]/90 via-[#0B1612]/25 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 p-2.5 text-[#FFFDF8]">
                  <p className="text-xs font-bold leading-snug line-clamp-1">{title}</p>
                  <p className="text-[10.5px] text-[#E6DFCF] line-clamp-1 mt-0.5">{subtitle}</p>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </section>

      {/* Offline Mode & Core Quran Pack */}
      <OfflinePackSection language={prefs.language} />

      {/* External API & Licensed Fonts Transparency */}
      <section className="craft-paper rounded-3xl p-5 sm:p-6 space-y-2.5 text-xs sm:text-sm text-[#43574E] dark:text-[#C4BFB2] leading-relaxed">
        <h3 className="text-base font-bold text-[#163026] dark:text-[#EFECE4] mb-1">
          {prefs.language === 'ur'
            ? 'آف لائن فونٹس اور خدمات'
            : prefs.language === 'ar'
              ? 'الخطوط المدمجة والخدمات'
              : 'Bundled Offline Fonts & Services'}
        </h3>
        <p>• <strong className="text-[#163026] dark:text-[#EFECE4]">Mehr Nastaliq Web v2.00 (Licensed CC BY-SA 4.0):</strong> Muhammad Zeeshan Nasar, following the calligraphy of Nasrullah Mehr — Mehr Type &amp; CSaLT ITU Lahore, Pakistan.</p>
        <p>• <strong className="text-[#163026] dark:text-[#EFECE4]">Nafees Nastaleeq v1.02 (Free Licensed):</strong> Center for Language Engineering (CLE / CRULP), Lahore, Pakistan.</p>
        <p>• <strong className="text-[#163026] dark:text-[#EFECE4]">Free Google Fonts Urdu (SIL OFL 1.1, Offline Bundled):</strong> Noto Nastaliq Urdu, Gulzar Nastaliq, Vazirmatn, IBM Plex Sans Arabic, Lateef, Harmattan, Noto Naskh Arabic.</p>
        <p>• <strong className="text-[#163026] dark:text-[#EFECE4]">Note on Jameel Noori Nastaleeq:</strong> Jameel Noori Nastaleeq is proprietary and cannot be legally redistributed inside this app. Authentic licensed Nastaliq and free Google Urdu fonts are bundled locally for 100% offline use.</p>
        <p>• <strong className="text-[#163026] dark:text-[#EFECE4]">Arabic &amp; English Offline Fonts (SIL OFL 1.1):</strong> Amiri, Scheherazade New, Noto Naskh Arabic, Plus Jakarta Sans, Inter.</p>
        <p>• <strong className="text-[#163026] dark:text-[#EFECE4]">APIs:</strong> Aladhan (prayer times), AlQuran Cloud (Quran &amp; audio), Overpass OSM (mosques), server-side AI endpoint.</p>
        <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <a
            href="/fonts/MEHR-NASTALIQ-LICENSE.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1B4D3E] dark:text-[#E6CC8A] hover:underline"
          >
            Mehr Nastaliq License (CC BY-SA 4.0)
          </a>
          <a
            href="/fonts/OFL-LICENSES.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1B4D3E] dark:text-[#E6CC8A] hover:underline"
          >
            All Font Licenses (OFL 1.1)
          </a>
        </div>
        <div className="pt-3 flex flex-wrap items-center gap-5 text-xs sm:text-sm font-semibold">
          <a
            href="/privacy.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1B4D3E] dark:text-[#E6CC8A] hover:underline"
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
            className="text-[#1B4D3E] dark:text-[#E6CC8A] hover:underline"
          >
            {prefs.language === 'ur'
              ? 'شرائطِ استعمال'
              : prefs.language === 'ar'
                ? 'شروط الاستخدام'
                : 'Terms of Service'}
          </a>
          <span dir="ltr" className="font-mono-num text-[#5A6D64] dark:text-[#9DA69E]">
            ai.islamicworld.app · v1.0.0 (1)
          </span>
        </div>
      </section>

      {/* Developer Credits (Strictly here — never as a watermark) */}
      <section className="relative rounded-3xl overflow-hidden bg-[#0E1B16] text-[#EFECE4] p-6 sm:p-8 border border-[#A6833A]/40 shadow-md">
        {!creditsErr && (
          <img
            src={CREDITS_BACKDROP_PHOTO}
            alt="Masjid al-Haram colonnades"
            referrerPolicy="no-referrer"
            onError={() => setCreditsErr(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0E1B16]/94 via-[#0E1B16]/82 to-[#132922]/74 islamic-pattern-subtle" />

        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-start">
          <BrandEmblem size={74} className="rounded-2xl shadow-xl border-2 border-[#C9A75A]/50" />
          <div className="space-y-1.5 flex-1">
            <h3 className="text-xl sm:text-2xl font-bold text-[#FFFDF8]">Islamic World AI</h3>
            <p className="font-arabic text-xl text-[#E8CE8E]">عالمِ اسلام AI</p>
            <ArchMotifDivider className="max-w-xs mx-auto sm:mx-0 my-3" />
            <div className="text-sm text-[#DED9CB] space-y-1">
              <p className="text-xs tracking-wider text-[#E8CE8E] font-semibold">
                {t.settings.developerHeading}
              </p>
              <p className="font-urdu text-lg text-[#FFFDF8]">عبدالرحمن دیروی</p>
              <p className="font-semibold text-[#FFFDF8]">Abdur Rahman Deirvi</p>
              <p className="text-xs text-[#C4BFB2]">App Developer &amp; Web Designer</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const CORE_OFFLINE_SURAHS = [1, 18, 36, 55, 56, 67, 112, 113, 114];

const OfflinePackSection: React.FC<{ language: Language }> = ({ language }) => {
  const [swReady, setSwReady] = useState(() => isNativeAndroidApp());
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<string>('');
  const [savedCount, setSavedCount] = useState<number>(() =>
    readStorage<number>('offline_surah_pack_count', 0),
  );

  useEffect(() => {
    if (isNativeAndroidApp()) {
      setSwReady(true);
      return;
    }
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
    <section className="craft-paper rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-base font-bold text-[#163026] dark:text-[#EFECE4] flex items-center gap-2">
            {swReady && <CheckCircle2 className="w-4 h-4 text-[#1B4D3E] dark:text-[#C9A75A] shrink-0" />}
            <span>
              {language === 'ur'
                ? 'آف لائن موڈ اور قرآن پیک'
                : language === 'ar'
                  ? 'الوضع غير المتصل وحزمة القرآن'
                  : 'Offline Mode & Core Quran Pack'}
            </span>
          </h3>
          <p className="text-xs sm:text-sm text-[#43574E] dark:text-[#B8B3A6] leading-relaxed">
            {isNativeAndroidApp()
              ? language === 'ur'
                ? 'آف لائن موڈ فعال ہے — فونٹس، تصاویر، اذکار، قضا، تسبیح اور محفوظ شدہ سورتیں انٹرنیٹ کے بغیر چلیں گی۔'
                : language === 'ar'
                  ? 'الوضع غير المتصل مفعّل — تعمل الخطوط والأذكار والقضاء والمسبحة والسور المحفوظة دون إنترنت.'
                  : 'Bundled on device — Offline fonts, Haramain photos, Azkar, Qaza, Tasbeeh, Calculators & cached Surahs work offline.'
              : swReady
                ? language === 'ur'
                  ? 'آف لائن موڈ فعال ہے — مکہ مدینہ تصاویر، فونٹس، اذکار، قضا، تسبیح اور محفوظ شدہ سورتیں انٹرنیٹ کے بغیر چلیں گی۔'
                  : language === 'ar'
                    ? 'الوضع غير المتصل مفعّل — تعمل الخطوط والأذكار والقضاء والمسبحة والسور المحفوظة دون إنترنت.'
                    : 'Offline cache active — App shell, fonts, Haramain photos, Azkar, Qaza, Tasbeeh, Calculators & cached Surahs work offline.'
                : language === 'ur'
                  ? 'انٹرنیٹ آن کر کے ایک بار ری لوڈ کریں تاکہ آف لائن موڈ محفوظ ہو جائے۔'
                  : 'Reload once online so the browser caches the app shell for offline use.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void downloadCoreSurahs()}
          disabled={downloading}
          className="min-h-[48px] inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#1B4D3E] hover:bg-[#143d31] dark:bg-[#26634f] dark:hover:bg-[#2e755e] border border-[#A6833A]/45 disabled:opacity-50 text-[#FAF4E4] text-sm font-semibold cursor-pointer whitespace-nowrap transition-colors"
        >
          <Download className="w-4 h-4 shrink-0" />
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
        <p className="text-xs sm:text-sm font-medium text-[#1B4D3E] dark:text-[#E6CC8A]">
          {progress || `${savedCount} core Surahs cached.`}
        </p>
      )}
    </section>
  );
};
