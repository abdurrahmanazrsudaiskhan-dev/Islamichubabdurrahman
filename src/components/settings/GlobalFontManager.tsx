import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Search,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import type { Language } from '../../types/app';
import {
  FONT_SIZE_PRESETS,
  type FontSizePreset,
  type GlobalFontEntry,
  PREVIEW_SAMPLES,
} from '../../lib/fontCatalog';
import { useFontSystem } from '../../contexts/FontContext';
import { ArchMotifDivider, CraftIconBadge } from '../common/UIPrimitives';

interface Props {
  language: Language;
}

type FilterTab = 'all' | 'installed' | 'missing';

export const GlobalFontManager: React.FC<Props> = ({ language }) => {
  const {
    requestedFonts,
    bonusFonts,
    customFonts,
    selectedFont,
    selectedFontId,
    sizePreset,
    lineSpacingDelta,
    computedLineHeight,
    loadedFontIds,
    importBusy,
    fontNotice,
    clearFontNotice,
    selectFont,
    setSizePreset,
    setLineSpacingDelta,
    resetToDefault,
    importFontFromFile,
    removeImportedFont,
  } = useFontSystem();

  const [query, setQuery] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [pendingTargetId, setPendingTargetId] = useState<string | undefined>(undefined);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isUr = language === 'ur';
  const isAr = language === 'ar';

  const triggerFileImport = (targetRequestedId?: string) => {
    setPendingTargetId(targetRequestedId);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await importFontFromFile(file, pendingTargetId);
    setPendingTargetId(undefined);
  };

  const matchesQuery = (f: GlobalFontEntry, q: string) => {
    if (!q) return true;
    const low = q.toLowerCase();
    return (
      f.name.toLowerCase().includes(low) ||
      f.nativeName.toLowerCase().includes(low) ||
      f.license.toLowerCase().includes(low)
    );
  };

  const matchesFilter = (f: GlobalFontEntry, tab: FilterTab) => {
    if (tab === 'all') return true;
    if (tab === 'installed') return f.status === 'installed' || f.status === 'custom';
    return f.status === 'missing';
  };

  const filteredRequested = useMemo(
    () => requestedFonts.filter((f) => matchesQuery(f, query) && matchesFilter(f, filterTab)),
    [requestedFonts, query, filterTab],
  );

  const filteredCustom = useMemo(
    () => customFonts.filter((f) => matchesQuery(f, query) && matchesFilter(f, filterTab)),
    [customFonts, query, filterTab],
  );

  const filteredBonus = useMemo(
    () => bonusFonts.filter((f) => matchesQuery(f, query) && matchesFilter(f, filterTab)),
    [bonusFonts, query, filterTab],
  );

  const missingRequested = useMemo(
    () => requestedFonts.filter((f) => f.status === 'missing'),
    [requestedFonts],
  );

  const installedCount = useMemo(
    () =>
      requestedFonts.filter((f) => f.status !== 'missing').length +
      bonusFonts.length +
      customFonts.length,
    [requestedFonts, bonusFonts, customFonts],
  );

  const renderFontCard = (font: GlobalFontEntry) => {
    const isSelected = font.id === selectedFontId && font.status !== 'missing';
    const isLoaded = loadedFontIds.has(font.id) || font.status === 'custom';
    const isMissing = font.status === 'missing';

    return (
      <article
        key={font.id}
        className={`rounded-2xl p-4 sm:p-5 border transition-all duration-200 flex flex-col gap-3.5 ${
          isSelected
            ? 'bg-[#F8F3E6] dark:bg-[#1C332B] border-[#A6833A] dark:border-[#C9A75A] shadow-md ring-1 ring-[#A6833A]/35'
            : isMissing
              ? 'bg-[#F4F0E7]/65 dark:bg-[#111F19]/80 border-dashed border-[#A6833A]/40 dark:border-[#C9A75A]/30'
              : 'bg-[#F2EDE2]/80 dark:bg-[#11201A] border-[#163026]/14 dark:border-[#C9A75A]/18 hover:border-[#A6833A]/50'
        }`}
      >
        {/* Card Header: Name, Status, License */}
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <h5 className="text-sm sm:text-[15px] font-bold text-[#163026] dark:text-[#FFFDF8] leading-snug">
              {font.name}
            </h5>
            <p className="text-xs text-[#43574E] dark:text-[#B8B3A6] mt-0.5 leading-relaxed">
              {font.nativeName} · {font.license}
              {font.formats && font.formats.length > 0 ? ` · ${font.formats.join('/')}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isMissing ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-semibold">
                <AlertTriangle className="w-3 h-3 shrink-0" />
                <span>{isUr ? 'فائل درکار ہے' : isAr ? 'الملف غير متوفر' : 'File Needed'}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/14 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                <span>
                  {font.status === 'custom'
                    ? isUr
                      ? 'ڈیوائس سے نصب'
                      : isAr
                        ? 'مستورد'
                        : 'Device'
                    : isLoaded
                      ? isUr
                        ? 'نصب شدہ'
                        : isAr
                          ? 'مثبّت'
                          : 'Loaded'
                      : isUr
                        ? 'دستیاب'
                        : isAr
                          ? 'جاهز'
                          : 'Installed'}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Live Tri-Lingual Preview */}
        {!isMissing ? (
          <div
            data-preserve-font="true"
            style={{
              fontFamily: font.cssFamily,
              fontSynthesis: font.isNastaliq ? 'none' : undefined,
              wordSpacing: font.wordSpacing,
              lineHeight: font.baseLineHeight,
            }}
            className="rounded-xl bg-[#FFFDF8] dark:bg-[#0D1A15] border border-[#163026]/10 dark:border-[#C9A75A]/15 px-3.5 py-3 space-y-1.5 text-[#163026] dark:text-[#EFECE4]"
          >
            <p dir="rtl" className="text-[16px] sm:text-[17px] text-right">
              اردو: {PREVIEW_SAMPLES.urdu}
            </p>
            <p dir="rtl" className="text-[16px] sm:text-[17px] text-right">
              عربی: {PREVIEW_SAMPLES.arabic}
            </p>
            <p
              dir="ltr"
              style={{ lineHeight: 1.45, wordSpacing: 'normal' }}
              className="text-xs sm:text-[13px] text-left text-[#43574E] dark:text-[#C4BFB2] pt-0.5"
            >
              English: {PREVIEW_SAMPLES.english}
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-[#FFFDF8]/65 dark:bg-[#0D1A15]/65 border border-[#A6833A]/20 px-3.5 py-3 text-xs text-[#5A4824] dark:text-[#D8C59B] leading-relaxed">
            {font.missingReason ||
              'Font file is not bundled in this build. Import your licensed .ttf/.otf/.woff/.woff2 file to activate it globally.'}
          </div>
        )}

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          {isMissing ? (
            <button
              type="button"
              disabled={importBusy}
              onClick={() => triggerFileImport(font.id)}
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#1B4D3E] hover:bg-[#143d31] dark:bg-[#26634f] dark:hover:bg-[#2e755e] border border-[#A6833A]/45 text-[#FAF4E4] text-xs sm:text-sm font-semibold cursor-pointer transition-colors disabled:opacity-50"
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span>
                {isUr
                  ? 'ڈیوائس سے فائل امپورٹ کریں'
                  : isAr
                    ? 'استيراد ملف الخط'
                    : 'Import Font File (.ttf/.otf/.woff2)'}
              </span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => selectFont(font.id)}
                className={`flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-all active:scale-[0.98] ${
                  isSelected
                    ? 'bg-[#1B4D3E] dark:bg-[#C9A75A] text-[#FAF4E4] dark:text-[#0E1B16] shadow-sm'
                    : 'craft-tile-active text-[#163026] dark:text-[#EFECE4] hover:border-[#A6833A]'
                }`}
              >
                {isSelected && <Check className="w-4 h-4 shrink-0 stroke-[2.5]" />}
                <span>
                  {isSelected
                    ? isUr
                      ? 'منتخب شدہ (لاگو ہے)'
                      : isAr
                        ? 'مُختار (مُفعّل)'
                        : 'Selected (Active Globally)'
                    : isUr
                      ? 'فونٹ منتخب کریں'
                      : isAr
                        ? 'اختر الخط'
                        : 'Select Font'}
                </span>
              </button>

              {font.status === 'custom' && (
                <button
                  type="button"
                  onClick={() => void removeImportedFont(font.id)}
                  aria-label={`Remove ${font.name}`}
                  className="min-h-[46px] min-w-[46px] inline-flex items-center justify-center rounded-xl border border-rose-600/25 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

              {font.licenseUrl && (
                <a
                  href={font.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`View license for ${font.name}`}
                  className="min-h-[46px] min-w-[46px] inline-flex items-center justify-center rounded-xl craft-stone text-[#43574E] dark:text-[#B8B3A6] hover:text-[#163026] dark:hover:text-[#E6CC8A]"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </>
          )}
        </div>
      </article>
    );
  };

  return (
    <section className="craft-paper rounded-3xl p-5 sm:p-6 space-y-6">
      {/* Hidden File Input for Local Device Font Import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"
        onChange={(e) => void handleFileChange(e)}
        className="hidden"
      />

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4 min-w-0 flex-1">
          <CraftIconBadge size="md" delaySec={1.6}>
            <Type className="w-5 h-5" />
          </CraftIconBadge>
          <div className="min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-[#163026] dark:text-[#FFFDF8] leading-snug">
              {isUr
                ? 'گلوبل فونٹ مینجمنٹ سسٹم'
                : isAr
                  ? 'نظام إدارة الخطوط الشامل'
                  : 'Global Font Management System'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#43574E] dark:text-[#B8B3A6] leading-relaxed">
              {isUr
                ? 'کسی بھی فونٹ کو منتخب کریں — پوری ایپ کی تمام تحریریں، بٹنز، فارمز، مینو اور کارڈز فوراً تبدیل اور مستقل طور پر محفوظ ہو جائیں گے۔'
                : isAr
                  ? 'اختر أي خط لتطبيقه فوراً وبشكل دائم على جميع شاشات وأزرار وحقول التطبيق.'
                  : 'Select any installed font to apply it immediately and permanently across every screen, button, form, menu, table, and dialog.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetToDefault}
          className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2 rounded-xl craft-stone hover:border-[#A6833A]/50 text-xs sm:text-sm font-semibold text-[#163026] dark:text-[#EFECE4] cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 text-[#A6833A] dark:text-[#C9A75A]" />
          <span>{isUr ? 'ڈیفالٹ فونٹ' : isAr ? 'استعادة الافتراضي' : 'Reset Default'}</span>
        </button>
      </div>

      {/* Feedback Notice */}
      {fontNotice && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs sm:text-sm flex items-start justify-between gap-3 border ${
            fontNotice.type === 'ok'
              ? 'bg-emerald-600/10 border-emerald-600/30 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-500/12 border-amber-500/35 text-amber-900 dark:text-amber-200'
          }`}
        >
          <span className="leading-relaxed">{fontNotice.text}</span>
          <button
            type="button"
            onClick={clearFontNotice}
            aria-label="Dismiss"
            className="p-1 opacity-70 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Currently Selected Font & Live Preview Panel */}
      <div className="rounded-2xl bg-[#F2EDE2] dark:bg-[#101F19] border border-[#A6833A]/35 dark:border-[#C9A75A]/30 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C6825] dark:text-[#E6CC8A]">
              {isUr
                ? 'موجودہ فعال گلوبل فونٹ'
                : isAr
                  ? 'الخط العالمي المُفعّل حالياً'
                  : 'Currently Selected Global Font'}
            </p>
            <p className="text-base sm:text-lg font-bold text-[#163026] dark:text-[#FFFDF8] mt-0.5">
              {selectedFont.name}{' '}
              <span className="text-xs font-medium text-[#5A6D64] dark:text-[#A9B2AA]">
                ({selectedFont.license})
              </span>
            </p>
          </div>
          <span className="text-xs font-medium text-[#1B4D3E] dark:text-[#E6CC8A]">
            {installedCount} {isUr ? 'فونٹس نصب شدہ' : isAr ? 'خطوط متاحة' : 'installed'} ·{' '}
            {missingRequested.length} {isUr ? 'فائل درکار' : isAr ? 'مفقودة' : 'missing'}
          </span>
        </div>

        <div
          data-preserve-font="true"
          style={{
            fontFamily: selectedFont.cssFamily,
            fontSynthesis: selectedFont.isNastaliq ? 'none' : undefined,
            wordSpacing: selectedFont.wordSpacing,
            lineHeight: computedLineHeight,
            fontSize: `calc(16px * ${FONT_SIZE_PRESETS[sizePreset].scale})`,
          }}
          className="rounded-xl bg-[#FFFDF8] dark:bg-[#0B1612] border border-[#163026]/12 dark:border-[#C9A75A]/20 p-4 space-y-2 text-[#163026] dark:text-[#EFECE4]"
        >
          <p dir="rtl" className="text-right">
            اردو: {PREVIEW_SAMPLES.urdu}
          </p>
          <p dir="rtl" className="text-right">
            عربی: {PREVIEW_SAMPLES.arabic}
          </p>
          <p
            dir="ltr"
            style={{ lineHeight: 1.5, wordSpacing: 'normal' }}
            className="text-left text-[#43574E] dark:text-[#C4BFB2]"
          >
            English: {PREVIEW_SAMPLES.english}
          </p>
        </div>

        {/* Size & Line Spacing Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#163026] dark:text-[#EFECE4]">
              {isUr
                ? 'فونٹ سائز ایڈجسٹ کریں'
                : isAr
                  ? 'حجم الخط'
                  : 'Font Size Adjustment'}{' '}
              ({FONT_SIZE_PRESETS[sizePreset].px})
            </label>
            <div className="craft-tray grid grid-cols-4 gap-1 p-1 rounded-xl">
              {(['sm', 'md', 'lg', 'xl'] as FontSizePreset[]).map((key) => {
                const p = FONT_SIZE_PRESETS[key];
                const active = sizePreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSizePreset(key)}
                    className={`min-h-[44px] px-1.5 rounded-lg text-[11.5px] font-bold cursor-pointer transition-all ${
                      active
                        ? 'craft-tile-active text-[#163026] dark:text-[#E8CE8E]'
                        : 'text-[#43574E] dark:text-[#B8B3A6]'
                    }`}
                  >
                    {isUr ? p.labelUr : isAr ? p.labelAr : p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#163026] dark:text-[#EFECE4]">
              <label htmlFor="line-spacing-range">
                {isUr
                  ? 'لائنوں کا درمیانی فاصلہ'
                  : isAr
                    ? 'تباعد الأسطر'
                    : 'Line Spacing Adjustment'}
              </label>
              <span dir="ltr" className="font-mono-num text-[#8C6825] dark:text-[#E6CC8A]">
                {computedLineHeight.toFixed(2)}
              </span>
            </div>
            <div className="craft-tray rounded-xl px-3.5 h-[52px] flex items-center gap-3">
              <span className="text-[11px] font-mono-num text-[#5A6D64] dark:text-[#A9B2AA]">−</span>
              <input
                id="line-spacing-range"
                type="range"
                min={0.75}
                max={1.45}
                step={0.05}
                value={lineSpacingDelta}
                onChange={(e) => setLineSpacingDelta(parseFloat(e.target.value))}
                className="flex-1 accent-[#1B4D3E] dark:accent-[#C9A75A] cursor-pointer"
              />
              <span className="text-[11px] font-mono-num text-[#5A6D64] dark:text-[#A9B2AA]">+</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search, Filter Tabs & Import Custom Font Button */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className={`w-4 h-4 text-[#5A6D64] dark:text-[#A9B2AA] absolute top-1/2 -translate-y-1/2 pointer-events-none ${
              isUr || isAr ? 'right-3.5' : 'left-3.5'
            }`}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isUr
                ? 'فونٹ تلاش کریں...'
                : isAr
                  ? 'ابحث عن خط...'
                  : 'Search fonts by name or license...'
            }
            className={`w-full min-h-[48px] rounded-xl bg-[#FFFDF8] dark:bg-[#0D1A15] border border-[#163026]/16 dark:border-[#C9A75A]/24 text-sm text-[#163026] dark:text-[#EFECE4] placeholder:text-[#5A6D64] dark:placeholder:text-[#8E9690] focus:outline-none focus:ring-2 focus:ring-[#A6833A]/45 ${
              isUr || isAr ? 'pr-10 pl-4' : 'pl-10 pr-4'
            }`}
          />
        </div>

        <button
          type="button"
          disabled={importBusy}
          onClick={() => triggerFileImport(undefined)}
          className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 rounded-xl bg-[#1B4D3E] hover:bg-[#143d31] dark:bg-[#26634f] dark:hover:bg-[#2e755e] border border-[#A6833A]/45 text-[#FAF4E4] text-sm font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
        >
          <Upload className="w-4 h-4 shrink-0" />
          <span>
            {importBusy
              ? isUr
                ? 'لوڈ ہو رہا ہے...'
                : 'Importing...'
              : isUr
                ? 'نیا فونٹ امپورٹ کریں'
                : isAr
                  ? 'استيراد خط من الجهاز'
                  : 'Import Custom Font'}
          </span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="craft-tray inline-flex gap-1 p-1 rounded-xl">
        {(
          [
            ['all', isUr ? 'سب فونٹس' : isAr ? 'الكل' : 'All'],
            ['installed', isUr ? 'نصب شدہ' : isAr ? 'المثبّتة' : 'Installed'],
            ['missing', isUr ? 'فائل درکار' : isAr ? 'مفقودة' : 'Missing Files'],
          ] as [FilterTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilterTab(key)}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              filterTab === key
                ? 'craft-tile-active text-[#163026] dark:text-[#E8CE8E]'
                : 'text-[#43574E] dark:text-[#B8B3A6]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Section 1: Requested 13 Fonts */}
      {filteredRequested.length > 0 && (
        <div className="space-y-3.5">
          <h4 className="text-sm font-bold text-[#163026] dark:text-[#E6CC8A]">
            {isUr
              ? 'مطلوبہ فونٹس کی فہرست (13 فونٹس)'
              : isAr
                ? 'قائمة الخطوط المطلوبة (13 خطاً)'
                : 'Requested Font Collection (13 Fonts)'}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredRequested.map(renderFontCard)}
          </div>
        </div>
      )}

      {/* Section 2: User-Imported Custom Fonts */}
      {filteredCustom.length > 0 && (
        <>
          <ArchMotifDivider />
          <div className="space-y-3.5">
            <h4 className="text-sm font-bold text-[#163026] dark:text-[#E6CC8A]">
              {isUr
                ? 'آپ کے ڈیوائس سے امپورٹ شدہ فونٹس'
                : isAr
                  ? 'الخطوط المستوردة من جهازك'
                  : 'Imported from Your Device'}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredCustom.map(renderFontCard)}
            </div>
          </div>
        </>
      )}

      {/* Section 3: Additional Bundled Open-Source Offline Fonts */}
      {filteredBonus.length > 0 && (
        <>
          <ArchMotifDivider />
          <div className="space-y-3.5">
            <h4 className="text-sm font-bold text-[#163026] dark:text-[#E6CC8A]">
              {isUr
                ? 'اضافی مفت اور آف لائن لائسنس یافتہ فونٹس'
                : isAr
                  ? 'خطوط إضافية مجانية ومدمجة دون إنترنت'
                  : 'Additional Bundled Free Offline Fonts (Licensed)'}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredBonus.map(renderFontCard)}
            </div>
          </div>
        </>
      )}

      {filteredRequested.length === 0 &&
        filteredCustom.length === 0 &&
        filteredBonus.length === 0 && (
          <p className="text-center text-sm text-[#5A6D64] dark:text-[#A9B2AA] py-8">
            {isUr
              ? 'اس تلاش کے لیے کوئی فونٹ نہیں ملا۔'
              : isAr
                ? 'لم يتم العثور على خطوط مطابقة.'
                : 'No fonts match your current search or filter.'}
          </p>
        )}
    </section>
  );
};
