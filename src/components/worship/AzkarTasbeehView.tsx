import React, { useEffect, useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import { AZKAR_LIST, type AzkarItem } from '../../data/islamicContent';
import type { Language } from '../../types/app';
import { readStorage, writeStorage } from '../../lib/storage';
import { SectionHeader } from '../common/UIPrimitives';

const CATEGORIES: { id: 'all' | AzkarItem['category']; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'morning', label: 'Morning' },
  { id: 'evening', label: 'Evening' },
  { id: 'sleep', label: 'Sleeping' },
  { id: 'waking', label: 'Waking' },
  { id: 'travel', label: 'Travel' },
  { id: 'eating', label: 'Eating' },
  { id: 'sunnah', label: 'Sunnah' },
];

const TASBEEH_PRESETS = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللَّهِ', label: 'SubhanAllah', target: 33 },
  { id: 'alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', label: 'Alhamdulillah', target: 33 },
  { id: 'allahuakbar', arabic: 'اللَّهُ أَكْبَرُ', label: 'Allahu Akbar', target: 34 },
  { id: 'istighfar', arabic: 'أَسْتَغْفِرُ اللَّهَ', label: 'Astaghfirullah', target: 100 },
  { id: 'durood', arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ', label: 'Durood Sharif', target: 100 },
];

export const AzkarTasbeehView: React.FC<{ language: Language }> = ({ language }) => {
  const [category, setCategory] = useState<'all' | AzkarItem['category']>('all');
  const [presetIdx, setPresetIdx] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    readStorage<Record<string, number>>('tasbeeh_counts', {}),
  );
  const [totalEver, setTotalEver] = useState<number>(() =>
    readStorage<number>('tasbeeh_total_ever', 0),
  );

  useEffect(() => {
    writeStorage('tasbeeh_counts', counts);
  }, [counts]);

  useEffect(() => {
    writeStorage('tasbeeh_total_ever', totalEver);
  }, [totalEver]);

  const preset = TASBEEH_PRESETS[presetIdx];
  const currentCount = counts[preset.id] || 0;

  const tapTasbeeh = () => {
    if (navigator.vibrate) navigator.vibrate(15);
    setCounts((prev) => ({ ...prev, [preset.id]: (prev[preset.id] || 0) + 1 }));
    setTotalEver((t) => t + 1);
  };

  const speakArabic = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-SA';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  const items = category === 'all' ? AZKAR_LIST : AZKAR_LIST.filter((a) => a.category === category);

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Daily Azkar & Digital Tasbeeh"
        subtitle="Authentic morning & evening remembrances, Masnoon duas, Durood Sharif, and Istighfar counter."
      />

      {/* Digital Tasbeeh Focal Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#07332C] to-[#0B2538] text-white p-6 md:p-8 islamic-pattern-subtle flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-4 w-full md:w-1/2">
          <div className="flex flex-wrap gap-1.5">
            {TASBEEH_PRESETS.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => setPresetIdx(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                  idx === presetIdx
                    ? 'bg-[#C89B3C] text-[#061210]'
                    : 'bg-white/10 hover:bg-white/20 text-emerald-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p dir="rtl" className="font-quran text-3xl md:text-4xl text-right md:text-left text-[#F4E0A0]">
            {preset.arabic}
          </p>
          <p className="text-xs text-emerald-100/80 tabular-nums">
            Target: {preset.target} · Lifetime total: {totalEver.toLocaleString()}
          </p>
          <button
            onClick={() => setCounts((prev) => ({ ...prev, [preset.id]: 0 }))}
            className="inline-flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset counter</span>
          </button>
        </div>

        <button
          onClick={tapTasbeeh}
          className="w-40 h-40 md:w-44 md:h-44 rounded-full bg-white/10 hover:bg-white/16 active:scale-95 border-2 border-[#E5C267]/65 backdrop-blur-md flex flex-col items-center justify-center transition-transform cursor-pointer shrink-0 shadow-2xl"
        >
          <span className="font-mono-num text-5xl font-semibold text-white">{currentCount}</span>
          <span className="mt-1 text-xs text-[#E5C267]">Tap to count</span>
        </button>
      </section>

      {/* Azkar Category Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              category === c.id
                ? 'bg-emerald-700 text-white'
                : 'bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 text-[#395047] dark:text-[#A9C2B8]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Azkar Cards */}
      <div className="grid grid-cols-1 gap-5">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-6 flex flex-col justify-between gap-3.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-[#0F241D] dark:text-white">
                  {language === 'ur' ? item.titleUr : language === 'ar' ? item.titleAr : item.titleEn}
                </h3>
                <p className="text-[11px] text-[#5B736A] dark:text-[#8FAA9F]">
                  Recite {item.repeat}x · {item.reference}
                </p>
              </div>
              <button
                onClick={() => speakArabic(item.arabic)}
                aria-label="Listen pronunciation"
                className="p-2 rounded-lg bg-[#F4F7F5] dark:bg-[#112622] hover:bg-emerald-100 dark:hover:bg-emerald-900/30 cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4 text-emerald-700 dark:text-[#E5C267]" />
              </button>
            </div>
            <p dir="rtl" className="font-quran text-2xl text-right text-[#0F241D] dark:text-[#F4F8F6] leading-[2.2]">
              {item.arabic}
            </p>
            <p className="text-xs italic text-[#546B62] dark:text-[#93B0A4]">{item.transliteration}</p>
            <p
              dir={language === 'ur' ? 'rtl' : 'ltr'}
              className={`text-sm text-[#314A41] dark:text-[#C0D5CC] leading-relaxed ${
                language === 'ur' ? 'font-urdu text-right text-[15px]' : ''
              }`}
            >
              {language === 'ur' ? item.ur : item.en}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
};
