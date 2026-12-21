import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Copy,
  Pause,
  Play,
  Repeat,
  Search,
  Share2,
} from 'lucide-react';
import type { AppPreferences, QuranBookmark } from '../../types/app';
import { readStorage, writeStorage } from '../../lib/storage';
import { SectionHeader } from '../common/UIPrimitives';

const QURAN_HERO_URL = '/src/assets/images/quran_hero_art_1797826469002.jpg';

interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

interface AyahItem {
  number: number;
  numberInSurah: number;
  juz: number;
  arabic: string;
  translation: string;
  audio?: string;
}

const QARIS = [
  { id: 'ar.alafasy', label: 'Mishary Rashid Alafasy' },
  { id: 'ar.abdurrahmaansudais', label: 'Abdur-Rahman as-Sudais' },
  { id: 'ar.husary', label: 'Mahmoud Khalil Al-Husary' },
  { id: 'ar.mahermuaiqly', label: 'Maher Al-Muaiqly' },
];

const JUZ_START_SURAHS = [
  { juz: 1, surah: 1 }, { juz: 2, surah: 2 }, { juz: 3, surah: 2 }, { juz: 4, surah: 3 },
  { juz: 5, surah: 4 }, { juz: 6, surah: 4 }, { juz: 7, surah: 5 }, { juz: 8, surah: 6 },
  { juz: 9, surah: 7 }, { juz: 10, surah: 8 }, { juz: 11, surah: 9 }, { juz: 12, surah: 11 },
  { juz: 13, surah: 12 }, { juz: 14, surah: 15 }, { juz: 15, surah: 17 }, { juz: 16, surah: 18 },
  { juz: 17, surah: 21 }, { juz: 18, surah: 23 }, { juz: 19, surah: 25 }, { juz: 20, surah: 27 },
  { juz: 21, surah: 29 }, { juz: 22, surah: 33 }, { juz: 23, surah: 36 }, { juz: 24, surah: 39 },
  { juz: 25, surah: 41 }, { juz: 26, surah: 46 }, { juz: 27, surah: 51 }, { juz: 28, surah: 58 },
  { juz: 29, surah: 67 }, { juz: 30, surah: 78 },
];

interface Props {
  prefs: AppPreferences;
  onUpdatePrefs: (patch: Partial<AppPreferences>) => void;
  onAskAI?: (prompt: string) => void;
}

export const QuranView: React.FC<Props> = ({ prefs, onUpdatePrefs, onAskAI }) => {
  const [surahs, setSurahs] = useState<SurahMeta[]>(() =>
    readStorage<SurahMeta[]>('quran_surah_list', []),
  );
  const [selectedSurah, setSelectedSurah] = useState<number>(() =>
    readStorage<number>('quran_last_surah', 1),
  );
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [verseSearch, setVerseSearch] = useState('');
  const [tab, setTab] = useState<'read' | 'bookmarks'>('read');
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>(() =>
    readStorage<QuranBookmark[]>('quran_bookmarks', []),
  );
  const [dailyReadCount, setDailyReadCount] = useState<number>(() =>
    readStorage<number>(`quran_read_${new Date().toISOString().slice(0, 10)}`, 0),
  );
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [repeatMode, setRepeatMode] = useState(false);
  const [shareCardAyah, setShareCardAyah] = useState<AyahItem | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [heroErr, setHeroErr] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    writeStorage('quran_bookmarks', bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    writeStorage('quran_last_surah', selectedSurah);
  }, [selectedSurah]);

  useEffect(() => {
    writeStorage(`quran_read_${new Date().toISOString().slice(0, 10)}`, dailyReadCount);
  }, [dailyReadCount]);

  // Fetch Surah index from AlQuran Cloud
  useEffect(() => {
    if (surahs.length >= 114) return;
    fetch('https://api.alquran.cloud/v1/surah')
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json?.data)) {
          setSurahs(json.data);
          writeStorage('quran_surah_list', json.data);
        }
      })
      .catch(() => {
        // Offline fallback handled gracefully
      });
  }, [surahs.length]);

  // Fetch selected Surah Arabic + Translation + Audio
  useEffect(() => {
    const transEdition = prefs.quranTranslationLang === 'ur' ? 'ur.jalandhry' : 'en.sahih';
    const cacheKey = `quran_s_${selectedSurah}_${transEdition}_${prefs.quranQari}`;
    const offlinePackKey = `quran_s_${selectedSurah}_${transEdition}_ar.alafasy`;
    const cached =
      readStorage<AyahItem[] | null>(cacheKey, null) ||
      (!navigator.onLine ? readStorage<AyahItem[] | null>(offlinePackKey, null) : null);
    if (cached && cached.length > 0) {
      setAyahs(cached);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetch(
      `https://api.alquran.cloud/v1/surah/${selectedSurah}/editions/quran-uthmani,${transEdition},${prefs.quranQari}`,
    )
      .then((r) => {
        if (!r.ok) throw new Error('Unable to load Surah');
        return r.json();
      })
      .then((json) => {
        const editions = json?.data;
        if (!Array.isArray(editions) || editions.length < 2) throw new Error('Invalid Quran response');
        const arAyahs = editions[0].ayahs || [];
        const trAyahs = editions[1].ayahs || [];
        const auAyahs = editions[2]?.ayahs || [];
        const merged: AyahItem[] = arAyahs.map((a: { number: number; numberInSurah: number; juz: number; text: string }, idx: number) => ({
          number: a.number,
          numberInSurah: a.numberInSurah,
          juz: a.juz,
          arabic: a.text,
          translation: trAyahs[idx]?.text || '',
          audio: auAyahs[idx]?.audio || undefined,
        }));
        setAyahs(merged);
        writeStorage(cacheKey, merged);
      })
      .catch(() => {
        setError('Could not load this Surah right now. Connect to the internet once to cache it for offline reading.');
      })
      .finally(() => setLoading(false));
  }, [selectedSurah, prefs.quranTranslationLang, prefs.quranQari]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const currentMeta = useMemo(
    () => surahs.find((s) => s.number === selectedSurah),
    [surahs, selectedSurah],
  );

  const filteredSurahs = useMemo(
    () =>
      surahs.filter(
        (s) =>
          `${s.number} ${s.englishName} ${s.name} ${s.englishNameTranslation}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [surahs, search],
  );

  const visibleAyahs = useMemo(() => {
    const q = verseSearch.trim().toLowerCase();
    if (!q) return ayahs;
    return ayahs.filter(
      (a) =>
        String(a.numberInSurah) === q ||
        a.arabic.includes(verseSearch.trim()) ||
        a.translation.toLowerCase().includes(q),
    );
  }, [ayahs, verseSearch]);

  const togglePlay = (ayah: AyahItem) => {
    if (!ayah.audio) return;
    if (playingAyah === ayah.numberInSurah) {
      audioRef.current?.pause();
      setPlayingAyah(null);
      return;
    }
    if (audioRef.current) audioRef.current.pause();
    const audio = new Audio(ayah.audio);
    audio.loop = repeatMode;
    audio.onended = () => {
      if (!repeatMode) {
        setPlayingAyah(null);
        const nextIdx = ayahs.findIndex((x) => x.numberInSurah === ayah.numberInSurah) + 1;
        if (nextIdx > 0 && nextIdx < ayahs.length) {
          setTimeout(() => togglePlay(ayahs[nextIdx]), 120);
        }
      }
    };
    audio.onerror = () => setPlayingAyah(null);
    audioRef.current = audio;
    setPlayingAyah(ayah.numberInSurah);
    void audio.play().catch(() => setPlayingAyah(null));
  };

  const isBookmarked = (ayahNum: number) =>
    bookmarks.some((b) => b.surahNumber === selectedSurah && b.ayahNumber === ayahNum);

  const toggleBookmark = (ayah: AyahItem) => {
    setBookmarks((prev) => {
      const exists = prev.some(
        (b) => b.surahNumber === selectedSurah && b.ayahNumber === ayah.numberInSurah,
      );
      if (exists) {
        return prev.filter(
          (b) => !(b.surahNumber === selectedSurah && b.ayahNumber === ayah.numberInSurah),
        );
      }
      return [
        {
          surahNumber: selectedSurah,
          surahName: currentMeta?.englishName || `Surah ${selectedSurah}`,
          ayahNumber: ayah.numberInSurah,
          arabic: ayah.arabic,
          translation: ayah.translation,
          savedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const copyVerse = async (ayah: AyahItem) => {
    const label = `${currentMeta?.englishName || `Surah ${selectedSurah}`} ${selectedSurah}:${ayah.numberInSurah}`;
    try {
      await navigator.clipboard.writeText(`${ayah.arabic}\n\n"${ayah.translation}"\n— ${label}`);
      setCopiedKey(label);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <SectionHeader
        title="Holy Quran"
        subtitle="Uthmani script, Urdu & English translations, multiple Qaris, memorization repeat mode, and offline caching."
        action={
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF1EE] dark:bg-[#122925]">
            <button
              onClick={() => setTab('read')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                tab === 'read' ? 'bg-emerald-700 text-white' : 'text-[#395047] dark:text-[#A9C2B8]'
              }`}
            >
              Read
            </button>
            <button
              onClick={() => setTab('bookmarks')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                tab === 'bookmarks' ? 'bg-emerald-700 text-white' : 'text-[#395047] dark:text-[#A9C2B8]'
              }`}
            >
              Bookmarks ({bookmarks.length})
            </button>
          </div>
        }
      />

      {/* Compact Banner with Daily Goal */}
      <div className="relative rounded-2xl overflow-hidden bg-[#06221C] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {!heroErr && (
          <img
            src={QURAN_HERO_URL}
            alt="Quran study stand and brass lantern"
            referrerPolicy="no-referrer"
            onError={() => setHeroErr(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#06221C]/95 via-[#062B23]/80 to-[#06221C]/50" />
        <div className="relative z-10">
          <p className="text-xs text-[#E5C267]">Daily Reading Progress</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">
            {dailyReadCount} / {prefs.quranDailyGoal} ayahs logged today
          </p>
          <div className="mt-2 h-1.5 w-52 max-w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[#E5C267] rounded-full transition-all"
              style={{ width: `${Math.min(100, (dailyReadCount / Math.max(1, prefs.quranDailyGoal)) * 100)}%` }}
            />
          </div>
        </div>
        <div className="relative z-10 flex items-center gap-2">
          <button
            onClick={() => setDailyReadCount((n) => n + 5)}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            +5 Ayahs Read
          </button>
          <button
            onClick={() => setRepeatMode((r) => !r)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap ${
              repeatMode ? 'bg-[#C89B3C] text-[#061210]' : 'bg-white/15 text-white hover:bg-white/25'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{repeatMode ? 'Repeat On' : 'Memorize'}</span>
          </button>
        </div>
      </div>

      {tab === 'bookmarks' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookmarks.length === 0 ? (
            <div className="col-span-full rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-10 text-center text-sm text-[#546B62] dark:text-[#93B0A4]">
              No bookmarked verses yet. Tap the bookmark icon beside any ayah to save it here.
            </div>
          ) : (
            bookmarks.map((bm) => (
              <div
                key={`${bm.surahNumber}:${bm.ayahNumber}`}
                className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => {
                      setSelectedSurah(bm.surahNumber);
                      setTab('read');
                    }}
                    className="text-xs font-semibold text-emerald-700 dark:text-[#E5C267] hover:underline cursor-pointer"
                  >
                    {bm.surahName} {bm.surahNumber}:{bm.ayahNumber}
                  </button>
                  <button
                    onClick={() =>
                      setBookmarks((prev) =>
                        prev.filter(
                          (x) => !(x.surahNumber === bm.surahNumber && x.ayahNumber === bm.ayahNumber),
                        ),
                      )
                    }
                    className="text-xs text-rose-600 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <p dir="rtl" className="font-quran text-2xl text-right text-[#0F241D] dark:text-white">
                  {bm.arabic}
                </p>
                <p className="text-sm text-[#395047] dark:text-[#B9CEC5]">{bm.translation}</p>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {/* Surah Selector */}
          <aside className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 overflow-hidden flex flex-col max-h-[340px]">
            <div className="p-4 border-b border-emerald-900/10 dark:border-[#C89B3C]/15 space-y-3">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B8279]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search Surah..."
                  className="w-full rounded-2xl bg-[#F4F7F5] dark:bg-[#112622] pl-11 pr-4 py-3 text-base text-[#0F241D] dark:text-white focus:outline-none"
                />
              </div>
              <select
                onChange={(e) => setSelectedSurah(Number(e.target.value))}
                defaultValue=""
                className="w-full rounded-2xl bg-[#F4F7F5] dark:bg-[#112622] px-4 py-2.5 text-sm text-[#0F241D] dark:text-white"
              >
                <option value="" disabled>
                  Jump to Juz (1–30)...
                </option>
                {JUZ_START_SURAHS.map((j) => (
                  <option key={j.juz} value={j.surah}>
                    Juz {j.juz} (starts Surah {j.surah})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-emerald-900/6 dark:divide-[#C89B3C]/10">
              {filteredSurahs.length === 0 ? (
                <div className="p-4 space-y-2">
                  <p className="text-sm text-[#546B62] dark:text-[#93B0A4]">
                    {surahs.length === 0 ? 'Loading 114 Surahs...' : 'No matching Surahs.'}
                  </p>
                </div>
              ) : (
                filteredSurahs.map((s) => (
                  <button
                    key={s.number}
                    onClick={() => setSelectedSurah(s.number)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer ${
                      s.number === selectedSurah
                        ? 'bg-emerald-700/12 dark:bg-emerald-500/20'
                        : 'hover:bg-[#F4F7F5] dark:hover:bg-[#112622]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-num text-sm font-semibold text-[#566D64] dark:text-[#91AEA2] w-7 shrink-0">
                        {s.number}.
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-[#0F241D] dark:text-white truncate">
                          {s.englishName}
                        </p>
                        <p className="text-xs text-[#5B736A] dark:text-[#86A397] truncate">
                          {s.revelationType} · {s.numberOfAyahs} ayahs
                        </p>
                      </div>
                    </div>
                    <span className="font-arabic text-xl text-[#0F241D] dark:text-[#E5C267] shrink-0">
                      {s.name}
                    </span>
                  </button>
                ))
              )}
            </div>
          </aside>

          {/* Verses Reader */}
          <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 overflow-hidden flex flex-col">
            <div className="p-4 sm:p-5 border-b border-emerald-900/10 dark:border-[#C89B3C]/15 flex flex-wrap items-center justify-between gap-3 bg-[#F9FBFA] dark:bg-[#0A1916]">
              <div>
                <h3 className="text-xl font-bold text-[#0F241D] dark:text-white">
                  {currentMeta ? `${currentMeta.number}. ${currentMeta.englishName}` : `Surah ${selectedSurah}`}
                </h3>
                <p className="text-sm text-[#566D64] dark:text-[#91AEA2]">
                  {currentMeta?.englishNameTranslation || 'Loading metadata'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={prefs.quranTranslationLang}
                  onChange={(e) =>
                    onUpdatePrefs({ quranTranslationLang: e.target.value as 'ur' | 'en' })
                  }
                  className="rounded-xl bg-white dark:bg-[#112622] border border-emerald-900/15 dark:border-[#C89B3C]/20 px-3 py-2 text-sm"
                >
                  <option value="en">English (Sahih Int.)</option>
                  <option value="ur">اردو (جالندھری)</option>
                </select>
                <select
                  value={prefs.quranQari}
                  onChange={(e) => onUpdatePrefs({ quranQari: e.target.value })}
                  className="rounded-xl bg-white dark:bg-[#112622] border border-emerald-900/15 dark:border-[#C89B3C]/20 px-3 py-2 text-sm"
                >
                  {QARIS.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="px-4 py-2 border-b border-emerald-900/8 dark:border-[#C89B3C]/10">
              <input
                value={verseSearch}
                onChange={(e) => setVerseSearch(e.target.value)}
                placeholder="Search ayah number or text inside this Surah..."
                className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 text-xs focus:outline-none"
              />
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:p-6 divide-y divide-emerald-900/8 dark:divide-[#C89B3C]/12">
              {loading ? (
                <p className="py-12 text-center text-sm text-[#546B62] dark:text-[#93B0A4]">
                  Loading Surah {selectedSurah}...
                </p>
              ) : error ? (
                <p className="py-12 text-center text-sm text-amber-700 dark:text-amber-300">
                  {error}
                </p>
              ) : (
                visibleAyahs.map((ayah) => (
                  <div key={ayah.number} className="py-5 first:pt-1 space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#5B736A] dark:text-[#8FAA9F]">
                      <span className="font-mono-num">
                        {selectedSurah}:{ayah.numberInSurah} · Juz {ayah.juz}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {ayah.audio && (
                          <button
                            onClick={() => togglePlay(ayah)}
                            className="p-1.5 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 cursor-pointer"
                            aria-label="Play audio recitation"
                          >
                            {playingAyah === ayah.numberInSurah ? (
                              <Pause className="w-4 h-4 text-[#C89B3C]" />
                            ) : (
                              <Play className="w-4 h-4" />
                            )}
                          </button>
                        )}
                        <button
                          onClick={() => toggleBookmark(ayah)}
                          className="p-1.5 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 cursor-pointer"
                          aria-label="Bookmark ayah"
                        >
                          {isBookmarked(ayah.numberInSurah) ? (
                            <BookmarkCheck className="w-4 h-4 text-[#C89B3C]" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => void copyVerse(ayah)}
                          className="p-1.5 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 cursor-pointer"
                          aria-label="Copy ayah"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setShareCardAyah(ayah)}
                          className="p-1.5 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 cursor-pointer"
                          aria-label="Share verse card"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p
                      dir="rtl"
                      className="font-quran text-2xl md:text-[28px] text-right text-[#0F241D] dark:text-[#F4F8F6] leading-[2.3]"
                    >
                      {ayah.arabic}
                    </p>
                    <p
                      dir={prefs.quranTranslationLang === 'ur' ? 'rtl' : 'ltr'}
                      className={`text-sm md:text-[15px] text-[#354E45] dark:text-[#BDD2C9] leading-relaxed ${
                        prefs.quranTranslationLang === 'ur' ? 'font-urdu text-right text-[16px]' : ''
                      }`}
                    >
                      {ayah.translation}
                    </p>
                    {onAskAI && (
                      <button
                        onClick={() =>
                          onAskAI(
                            `Provide authentic classical Tafsir summary for Surah ${currentMeta?.englishName || selectedSurah} (${selectedSurah}:${ayah.numberInSurah}).`,
                          )
                        }
                        className="text-xs font-medium text-emerald-700 dark:text-[#E5C267] hover:underline cursor-pointer"
                      >
                        Ask AI for Tafsir context
                      </button>
                    )}
                    {copiedKey === `${currentMeta?.englishName || `Surah ${selectedSurah}`} ${selectedSurah}:${ayah.numberInSurah}` && (
                      <span className="text-[11px] text-emerald-600 ml-2">Copied</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* Shareable Verse Card Modal */}
      {shareCardAyah && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          onClick={() => setShareCardAyah(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#07332C] to-[#0B2538] text-white p-8 islamic-pattern-subtle border border-[#C89B3C]/35 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs text-[#E5C267] tracking-wide mb-5">
              {currentMeta?.englishName || `Surah ${selectedSurah}`} · {selectedSurah}:{shareCardAyah.numberInSurah}
            </p>
            <p dir="rtl" className="font-quran text-2xl md:text-3xl text-right leading-[2.3]">
              {shareCardAyah.arabic}
            </p>
            <p
              dir={prefs.quranTranslationLang === 'ur' ? 'rtl' : 'ltr'}
              className={`mt-5 text-sm md:text-base text-emerald-50/90 leading-relaxed ${
                prefs.quranTranslationLang === 'ur' ? 'font-urdu text-right' : ''
              }`}
            >
              {shareCardAyah.translation}
            </p>
            <div className="mt-7 flex items-center justify-between text-xs text-emerald-200/75">
              <span>Islamic World AI</span>
              <div className="flex gap-2">
                <button
                  onClick={() => void copyVerse(shareCardAyah)}
                  className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  Copy Text
                </button>
                <button
                  onClick={() => setShareCardAyah(null)}
                  className="px-3.5 py-2 rounded-xl bg-[#C89B3C] text-[#061210] font-medium cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
