import React, { useState } from 'react';
import { ArrowLeftRight, ExternalLink, MapPin } from 'lucide-react';
import {
  BABY_NAMES,
  HISTORY_TIMELINE,
  ISLAMIC_FLASHCARDS,
  QUIZ_QUESTIONS,
  STORIES_LIST,
} from '../../data/islamicContent';
import type { AIMode, AppPreferences } from '../../types/app';
import { apiUrl, fetchJson } from '../../lib/apiBase';
import { SectionHeader } from '../common/UIPrimitives';

interface MosqueResult {
  id: number;
  name: string;
  lat: number;
  lon: number;
}

export const ExplorerView: React.FC<{
  prefs: AppPreferences;
  onAskAI: (prompt: string, mode: AIMode) => void;
}> = ({ prefs, onAskAI }) => {
  const [tab, setTab] = useState<'quiz' | 'names' | 'stories' | 'history' | 'translator' | 'flashcards' | 'mosques'>('quiz');

  // Quiz state
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  // Names state
  const [genderFilter, setGenderFilter] = useState<'all' | 'boy' | 'girl'>('all');

  // Translator state
  const [trText, setTrText] = useState('');
  const [trFrom, setTrFrom] = useState('ar');
  const [trTo, setTrTo] = useState('ur');
  const [trResult, setTrResult] = useState('');
  const [trLoading, setTrLoading] = useState(false);
  const [trErr, setTrErr] = useState<string | null>(null);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Mosque finder state
  const [mosques, setMosques] = useState<MosqueResult[]>([]);
  const [mosqueStatus, setMosqueStatus] = useState<string | null>(null);
  const [findingMosques, setFindingMosques] = useState(false);

  const currentQ = QUIZ_QUESTIONS[qIdx];
  const filteredNames = BABY_NAMES.filter(
    (n) => genderFilter === 'all' || n.gender === genderFilter,
  );
  const currentCard = ISLAMIC_FLASHCARDS[cardIdx];

  const handleTranslate = async () => {
    if (!trText.trim()) return;
    setTrLoading(true);
    setTrErr(null);
    try {
      const result = await fetchJson(apiUrl('/api/ai/translate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trText, fromLang: trFrom, toLang: trTo }),
      });
      if (!result.ok || !result.data) throw new Error(result.message);
      if (typeof result.data.translation !== 'string') throw new Error('Translation failed');
      setTrResult(result.data.translation);
    } catch (e) {
      setTrErr(e instanceof Error ? e.message : 'Translation error');
    } finally {
      setTrLoading(false);
    }
  };

  const findNearbyMosques = async () => {
    setFindingMosques(true);
    setMosqueStatus(null);
    try {
      const lat = prefs.latitude;
      const lon = prefs.longitude;
      const query = `[out:json][timeout:15];node["amenity"="place_of_worship"]["religion"="muslim"](around:5000,${lat},${lon});out 12;`;
      const res = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error('Overpass API busy');
      const json = await res.json();
      const items: MosqueResult[] = (json?.elements || []).map((el: { id: number; lat: number; lon: number; tags?: { name?: string } }) => ({
        id: el.id,
        name: el.tags?.name || 'Local Mosque (Masjid)',
        lat: el.lat,
        lon: el.lon,
      }));
      setMosques(items);
      if (items.length === 0) {
        setMosqueStatus('No mosques found within 5 km via OpenStreetMap. Try opening the map view below.');
      }
    } catch {
      setMosqueStatus('OpenStreetMap Overpass service is temporarily unavailable. Use the direct map link below.');
    } finally {
      setFindingMosques(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Explore Islamic Knowledge"
        subtitle="Quiz, baby names, Prophet & Sahaba stories, history timeline, live AI translator, flashcards, and nearby mosques."
      />

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            ['quiz', 'Quiz'],
            ['names', 'Baby Names'],
            ['stories', 'Stories'],
            ['history', 'Timeline'],
            ['translator', 'Translator'],
            ['flashcards', 'Flashcards'],
            ['mosques', 'Mosque Finder'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              tab === id
                ? 'bg-emerald-700 text-white'
                : 'bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 text-[#395047] dark:text-[#A9C2B8]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'quiz' && (
        <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-6 max-w-2xl space-y-5">
          <div className="flex items-center justify-between text-xs text-[#546B62] dark:text-[#93B0A4]">
            <span>Question {qIdx + 1} of {QUIZ_QUESTIONS.length}</span>
            <span className="font-mono-num">Score: {score}</span>
          </div>
          <h3 className="text-lg font-semibold text-[#0F241D] dark:text-white">{currentQ.question}</h3>
          <div className="space-y-2.5">
            {currentQ.options.map((opt, i) => {
              const isSelected = selectedOpt === i;
              const isCorrect = i === currentQ.answerIndex;
              let cls = 'bg-[#F4F7F5] dark:bg-[#112622] hover:bg-emerald-50 dark:hover:bg-emerald-900/25';
              if (selectedOpt !== null) {
                if (isCorrect) cls = 'bg-emerald-600/20 border border-emerald-600 text-emerald-900 dark:text-emerald-100';
                else if (isSelected) cls = 'bg-rose-500/20 border border-rose-500 text-rose-900 dark:text-rose-100';
              }
              return (
                <button
                  key={opt}
                  disabled={selectedOpt !== null}
                  onClick={() => {
                    setSelectedOpt(i);
                    if (i === currentQ.answerIndex) setScore((s) => s + 1);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {selectedOpt !== null && (
            <div className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] p-4 space-y-2 text-sm">
              <p className="text-[#0F241D] dark:text-white">{currentQ.explanation}</p>
              <p className="text-xs text-[#C89B3C]">{currentQ.reference}</p>
              <button
                onClick={() => {
                  setSelectedOpt(null);
                  if (qIdx + 1 < QUIZ_QUESTIONS.length) setQIdx(qIdx + 1);
                  else {
                    setQIdx(0);
                    setScore(0);
                  }
                }}
                className="mt-2 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-medium cursor-pointer"
              >
                {qIdx + 1 < QUIZ_QUESTIONS.length ? 'Next Question' : 'Restart Quiz'}
              </button>
            </div>
          )}
        </div>
      )}

      {tab === 'names' && (
        <div className="space-y-4">
          <div className="flex gap-1.5">
            {(['all', 'boy', 'girl'] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGenderFilter(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                  genderFilter === g ? 'bg-emerald-700 text-white' : 'bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            {filteredNames.map((n) => (
              <div key={n.name} className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#0F241D] dark:text-white">{n.name}</span>
                  <span className="font-arabic text-base text-[#C89B3C]">{n.arabic}</span>
                </div>
                <p className="text-xs text-[#395047] dark:text-[#B9CEC5]">{n.meaningEn}</p>
                <p dir="rtl" className="font-urdu text-xs text-right text-[#5B736A] dark:text-[#86A397]">{n.meaningUr}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'stories' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STORIES_LIST.map((st) => (
            <article key={st.id} className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-base font-semibold text-[#0F241D] dark:text-white">{st.name}</h3>
                <span className="font-arabic text-base text-[#C89B3C]">{st.arabicName}</span>
              </div>
              <p className="text-sm text-[#395047] dark:text-[#B9CEC5] leading-relaxed">{st.summary}</p>
              <p className="text-xs text-emerald-700 dark:text-[#E5C267]">Lesson: {st.keyLesson}</p>
              <p className="text-[11px] text-[#5B736A] dark:text-[#86A397]">{st.reference}</p>
              <button
                onClick={() => onAskAI(`Share an authentic detailed reflection on the life and lessons of ${st.name}.`, 'research')}
                className="text-xs font-medium text-emerald-700 dark:text-[#E5C267] hover:underline cursor-pointer"
              >
                Read more with AI
              </button>
            </article>
          ))}
        </div>
      )}

      {tab === 'history' && (
        <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 divide-y divide-emerald-900/8 dark:divide-[#C89B3C]/12">
          {HISTORY_TIMELINE.map((ev) => (
            <div key={ev.title} className="p-5 flex flex-col sm:flex-row gap-3 sm:gap-6">
              <div className="sm:w-28 shrink-0">
                <p className="font-mono-num text-sm font-semibold text-emerald-700 dark:text-[#E5C267]">{ev.hijri}</p>
                <p className="text-xs text-[#5B736A] dark:text-[#86A397]">{ev.ce}</p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F241D] dark:text-white">{ev.title}</h3>
                <p className="mt-1 text-sm text-[#395047] dark:text-[#B9CEC5]">{ev.summary}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'translator' && (
        <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <select value={trFrom} onChange={(e) => setTrFrom(e.target.value)} className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 text-xs">
              <option value="ar">Arabic</option>
              <option value="ur">Urdu</option>
              <option value="en">English</option>
            </select>
            <button
              onClick={() => {
                setTrFrom(trTo);
                setTrTo(trFrom);
              }}
              aria-label="Swap languages"
              className="p-2 rounded-xl bg-[#EBF1EE] dark:bg-[#132A26] cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
            <select value={trTo} onChange={(e) => setTrTo(e.target.value)} className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 text-xs">
              <option value="ur">Urdu</option>
              <option value="ar">Arabic</option>
              <option value="en">English</option>
            </select>
          </div>
          <textarea
            rows={4}
            dir={trFrom === 'en' ? 'ltr' : 'rtl'}
            value={trText}
            onChange={(e) => setTrText(e.target.value)}
            placeholder="Enter Arabic, Urdu, or English text to translate..."
            className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] p-3.5 text-sm focus:outline-none"
          />
          <button
            onClick={() => void handleTranslate()}
            disabled={trLoading || !trText.trim()}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-45 text-white text-sm font-medium cursor-pointer"
          >
            {trLoading ? 'Translating...' : 'Translate'}
          </button>
          {trErr && <p className="text-xs text-rose-600">{trErr}</p>}
          {trResult && (
            <div
              dir={trTo === 'en' ? 'ltr' : 'rtl'}
              className={`rounded-xl bg-[#F4F7F5] dark:bg-[#112622] p-4 text-sm leading-relaxed whitespace-pre-wrap ${
                trTo === 'ur' ? 'font-urdu text-[16px]' : trTo === 'ar' ? 'font-arabic text-[16px]' : ''
              }`}
            >
              {trResult}
            </div>
          )}
        </div>
      )}

      {tab === 'flashcards' && (
        <div className="max-w-lg space-y-4">
          <button
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[240px] rounded-3xl bg-gradient-to-br from-[#064E3B] to-[#0B2538] text-white p-8 flex flex-col items-center justify-center text-center cursor-pointer islamic-pattern-subtle shadow-lg"
          >
            <p className="text-xs text-[#E5C267] mb-3">{currentCard.topic} · Tap to flip</p>
            {!flipped ? (
              <>
                <p className="font-quran text-4xl md:text-5xl">{currentCard.arabic}</p>
                <p className="mt-3 text-sm text-emerald-100/80">{currentCard.transliteration}</p>
              </>
            ) : (
              <>
                <p className="text-lg font-medium">{currentCard.en}</p>
                <p dir="rtl" className="mt-3 font-urdu text-lg text-[#E5C267]">{currentCard.ur}</p>
              </>
            )}
          </button>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#546B62] dark:text-[#93B0A4]">
              Card {cardIdx + 1} of {ISLAMIC_FLASHCARDS.length}
            </span>
            <button
              onClick={() => {
                setFlipped(false);
                setCardIdx((i) => (i + 1) % ISLAMIC_FLASHCARDS.length);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-medium cursor-pointer"
            >
              Next Card
            </button>
          </div>
        </div>
      )}

      {tab === 'mosques' && (
        <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#0F241D] dark:text-white">
                Nearby Mosques (OpenStreetMap)
              </h3>
              <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">
                Searching around {prefs.city} ({prefs.latitude.toFixed(3)}, {prefs.longitude.toFixed(3)})
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => void findNearbyMosques()}
                disabled={findingMosques}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-medium cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>{findingMosques ? 'Searching...' : 'Search Nearby'}</span>
              </button>
              <a
                href={`https://www.openstreetmap.org/?mlat=${prefs.latitude}&mlon=${prefs.longitude}#map=14/${prefs.latitude}/${prefs.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EBF1EE] dark:bg-[#132A26] text-xs font-medium"
              >
                <span>Open Map</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {mosqueStatus && <p className="text-xs text-amber-700 dark:text-amber-300">{mosqueStatus}</p>}

          {mosques.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {mosques.map((m) => (
                <a
                  key={m.id}
                  href={`https://www.openstreetmap.org/?mlat=${m.lat}&mlon=${m.lon}#map=17/${m.lat}/${m.lon}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl p-3.5 bg-[#F4F7F5] dark:bg-[#112622] hover:bg-emerald-50 dark:hover:bg-emerald-900/30 flex items-center justify-between gap-2"
                >
                  <span className="text-sm font-medium truncate">{m.name}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
