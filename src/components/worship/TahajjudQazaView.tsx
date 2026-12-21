import React, { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Minus, Plus, RotateCcw } from 'lucide-react';
import type {
  DailyPrayerLog,
  PrayerTimesData,
  QazaFastRecord,
  QazaPrayerCounts,
} from '../../types/app';
import { computeNaflTimes } from '../../lib/prayerUtils';
import { readStorage, writeStorage } from '../../lib/storage';
import { ScholarNotice, SectionHeader } from '../common/UIPrimitives';

export const TahajjudNaflView: React.FC<{
  prayerTimes: PrayerTimesData;
  todayLog: DailyPrayerLog;
  onToggleNafl: (key: 'tahajjud' | 'ishraq' | 'chasht' | 'awwabeen') => void;
}> = ({ prayerTimes, todayLog, onToggleNafl }) => {
  const nafl = computeNaflTimes(prayerTimes);
  const [goals, setGoals] = useState<{ id: string; text: string; done: boolean }[]>(() =>
    readStorage('spiritual_goals', [
      { id: 'g1', text: 'Recite Surah Al-Mulk before sleep', done: false },
      { id: 'g2', text: 'Offer 2 rak‘at Tahajjud before Fajr', done: false },
      { id: 'g3', text: 'Send 100 Salawat upon the Prophet (ﷺ)', done: false },
    ]),
  );
  const [newGoal, setNewGoal] = useState('');

  useEffect(() => {
    writeStorage('spiritual_goals', goals);
  }, [goals]);

  const naflItems: {
    key: 'tahajjud' | 'ishraq' | 'chasht' | 'awwabeen';
    title: string;
    time: string;
    rakat: string;
    note: string;
  }[] = [
    {
      key: 'tahajjud',
      title: 'Tahajjud (Last Third of Night)',
      time: `${nafl.tahajjudStart} – ${nafl.sehriEnd}`,
      rakat: '2 to 8+ rak‘at',
      note: 'Islamic Midnight: ' + nafl.islamicMidnight,
    },
    {
      key: 'ishraq',
      title: 'Ishraq Prayer',
      time: nafl.ishraq,
      rakat: '2 to 4 rak‘at',
      note: 'Performed approx. 15 min after sunrise.',
    },
    {
      key: 'chasht',
      title: 'Chasht (Salat ad-Duha)',
      time: `${nafl.chashtStart} – ${nafl.chashtEnd}`,
      rakat: '2 to 8+ rak‘at',
      note: 'Forenoon voluntary gratitude prayer.',
    },
    {
      key: 'awwabeen',
      title: 'Awwabeen Prayer',
      time: nafl.awwabeen,
      rakat: '6 rak‘at (in pairs)',
      note: 'After Maghrib fard & sunnah before Isha.',
    },
  ];

  const completedGoals = goals.filter((g) => g.done).length;

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Tahajjud & Nafl Worship"
        subtitle="Automatically calculated from your real Maghrib, Fajr, Sunrise, and Dhuhr timings."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {naflItems.map((item) => {
          const done = Boolean(todayLog[item.key]);
          return (
            <div
              key={item.key}
              className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-[#0F241D] dark:text-white">{item.title}</p>
                <p className="mt-1 font-mono-num text-base font-semibold text-emerald-700 dark:text-[#E5C267]">
                  {item.time}
                </p>
                <p className="mt-1.5 text-xs text-[#546B62] dark:text-[#93B0A4]">
                  {item.rakat} · {item.note}
                </p>
              </div>
              <button
                onClick={() => onToggleNafl(item.key)}
                className="shrink-0 p-1 cursor-pointer"
                aria-label={`Log ${item.title}`}
              >
                {done ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                ) : (
                  <Circle className="w-6 h-6 text-[#7A9188]" />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Personal Spiritual Goals */}
      <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#0F241D] dark:text-white">
            Daily Spiritual Goals
          </h3>
          <span className="font-mono-num text-xs text-emerald-700 dark:text-[#E5C267]">
            {completedGoals} / {goals.length} completed
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newGoal.trim()) return;
            setGoals((prev) => [
              ...prev,
              { id: String(Date.now()), text: newGoal.trim(), done: false },
            ]);
            setNewGoal('');
          }}
          className="flex gap-2"
        >
          <input
            value={newGoal}
            onChange={(e) => setNewGoal(e.target.value)}
            placeholder="Add a daily worship goal..."
            className="flex-1 rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3.5 py-2.5 text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-medium cursor-pointer"
          >
            Add
          </button>
        </form>

        <div className="divide-y divide-emerald-900/8 dark:divide-[#C89B3C]/10">
          {goals.map((g) => (
            <div key={g.id} className="flex items-center justify-between py-2.5 gap-3">
              <button
                onClick={() =>
                  setGoals((prev) => prev.map((x) => (x.id === g.id ? { ...x, done: !x.done } : x)))
                }
                className="flex items-center gap-3 text-left flex-1 cursor-pointer"
              >
                {g.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 opacity-45 shrink-0" />
                )}
                <span className={`text-sm ${g.done ? 'line-through opacity-60' : ''}`}>{g.text}</span>
              </button>
              <button
                onClick={() => setGoals((prev) => prev.filter((x) => x.id !== g.id))}
                className="text-xs text-rose-600 cursor-pointer"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const QazaTrackerView: React.FC = () => {
  const [subTab, setSubTab] = useState<'namaz' | 'fasting'>('namaz');
  const [yearsToAdd, setYearsToAdd] = useState(1);
  const [qaza, setQaza] = useState<QazaPrayerCounts>(() =>
    readStorage<QazaPrayerCounts>('qaza_namaz', {
      fajr: 0,
      dhuhr: 0,
      asr: 0,
      maghrib: 0,
      isha: 0,
      witr: 0,
      completedTotal: 0,
      dailyTarget: 5,
    }),
  );

  const [fasts, setFasts] = useState<QazaFastRecord>(() =>
    readStorage<QazaFastRecord>('qaza_fasts', {
      missedTotal: 0,
      completed: 0,
      fidyaDailyCost: 5,
      currency: 'USD',
      history: [],
    }),
  );

  useEffect(() => {
    writeStorage('qaza_namaz', qaza);
  }, [qaza]);

  useEffect(() => {
    writeStorage('qaza_fasts', fasts);
  }, [fasts]);

  const remainingPrayers =
    qaza.fajr + qaza.dhuhr + qaza.asr + qaza.maghrib + qaza.isha + qaza.witr;
  const estDays =
    qaza.dailyTarget > 0 ? Math.ceil(remainingPrayers / (qaza.dailyTarget * 6)) : 0;
  const progressPct =
    qaza.completedTotal + remainingPrayers > 0
      ? Math.round((qaza.completedTotal / (qaza.completedTotal + remainingPrayers)) * 100)
      : 0;

  const applyYearsEstimate = () => {
    const days = Math.round(yearsToAdd * 365);
    setQaza((prev) => ({
      ...prev,
      fajr: prev.fajr + days,
      dhuhr: prev.dhuhr + days,
      asr: prev.asr + days,
      maghrib: prev.maghrib + days,
      isha: prev.isha + days,
      witr: prev.witr + days,
    }));
  };

  const adjustPrayer = (key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'witr', delta: number) => {
    setQaza((prev) => {
      const nextVal = Math.max(0, prev[key] + delta);
      const madeUp = delta < 0 && prev[key] > 0 ? 1 : 0;
      return {
        ...prev,
        [key]: nextVal,
        completedTotal: prev.completedTotal + madeUp,
      };
    });
  };

  const remainingFasts = Math.max(0, fasts.missedTotal - fasts.completed);
  const fidyaTotal = remainingFasts * fasts.fidyaDailyCost;

  const prayerKeys: { key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'witr'; label: string }[] = [
    { key: 'fajr', label: 'Fajr (2 fard)' },
    { key: 'dhuhr', label: 'Dhuhr (4 fard)' },
    { key: 'asr', label: 'Asr (4 fard)' },
    { key: 'maghrib', label: 'Maghrib (3 fard)' },
    { key: 'isha', label: 'Isha (4 fard)' },
    { key: 'witr', label: 'Witr (3 wajib — Hanafi)' },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Qaza Namaz & Fasting Tracker"
        subtitle="Track missed obligatory prayers, Ramadan fasts, Fidya calculations, and daily completion schedules."
        action={
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EBF1EE] dark:bg-[#122925]">
            <button
              onClick={() => setSubTab('namaz')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                subTab === 'namaz' ? 'bg-emerald-700 text-white' : 'text-[#395047] dark:text-[#A9C2B8]'
              }`}
            >
              Qaza Namaz
            </button>
            <button
              onClick={() => setSubTab('fasting')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                subTab === 'fasting' ? 'bg-emerald-700 text-white' : 'text-[#395047] dark:text-[#A9C2B8]'
              }`}
            >
              Qaza Fasting
            </button>
          </div>
        }
      />

      {subTab === 'namaz' ? (
        <div className="space-y-5">
          {/* Summary */}
          <div className="grid grid-cols-1 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5">
              <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">Remaining Prayers</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-[#0F241D] dark:text-white">
                {remainingPrayers.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5">
              <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">Completed Since Start</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-emerald-700 dark:text-[#E5C267]">
                {qaza.completedTotal.toLocaleString()} ({progressPct}%)
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5">
              <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">Est. Days at Daily Pace</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-[#0F241D] dark:text-white">
                {estDays} days
              </p>
            </div>
          </div>

          {/* Calculator */}
          <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label className="block text-xs text-[#546B62] dark:text-[#93B0A4] mb-1">
                  Add missed years (365 days/yr)
                </label>
                <input
                  type="number"
                  min={0.1}
                  step={0.5}
                  value={yearsToAdd}
                  onChange={(e) => setYearsToAdd(Number(e.target.value) || 0)}
                  className="w-28 rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <button
                onClick={applyYearsEstimate}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-medium cursor-pointer"
              >
                Add Estimate
              </button>
              <div>
                <label className="block text-xs text-[#546B62] dark:text-[#93B0A4] mb-1">
                  Daily Qaza sets target
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={qaza.dailyTarget}
                  onChange={(e) =>
                    setQaza((p) => ({ ...p, dailyTarget: Math.max(1, Number(e.target.value) || 1) }))
                  }
                  className="w-24 rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>
            <button
              onClick={() =>
                setQaza({
                  fajr: 0,
                  dhuhr: 0,
                  asr: 0,
                  maghrib: 0,
                  isha: 0,
                  witr: 0,
                  completedTotal: 0,
                  dailyTarget: 1,
                })
              }
              className="inline-flex items-center gap-1.5 text-xs text-rose-600 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All</span>
            </button>
          </div>

          {/* Individual Counters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prayerKeys.map((pk) => (
              <div
                key={pk.key}
                className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">{pk.label}</p>
                  <p className="mt-1 font-mono-num text-2xl font-semibold text-[#0F241D] dark:text-white">
                    {qaza[pk.key]}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => adjustPrayer(pk.key, -1)}
                    className="touch-target rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white inline-flex items-center justify-center cursor-pointer"
                    aria-label={`Complete one ${pk.label}`}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => adjustPrayer(pk.key, 1)}
                    className="touch-target rounded-xl bg-[#EBF1EE] dark:bg-[#132A26] inline-flex items-center justify-center cursor-pointer"
                    aria-label={`Add one ${pk.label}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <ScholarNotice text="In Hanafi jurisprudence, Qaza of Fard prayers and Witr is obligatory. Sincere Tawbah and consistent daily make-up alongside regular prayers are encouraged. Consult a qualified scholar for exact personal guidance." />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5">
              <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">Remaining Missed Fasts</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-[#0F241D] dark:text-white">
                {remainingFasts}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5">
              <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">Fasts Completed</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-emerald-700 dark:text-[#E5C267]">
                {fasts.completed}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5">
              <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">
                Est. Fidya (only if permanently unable)
              </p>
              <p className="mt-1 text-3xl font-semibold tabular-nums text-[#0F241D] dark:text-white">
                {fasts.currency} {fidyaTotal.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-6 grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs text-[#546B62] dark:text-[#93B0A4] mb-1">
                Total Missed Ramadan Fasts
              </label>
              <input
                type="number"
                min={0}
                value={fasts.missedTotal}
                onChange={(e) =>
                  setFasts((f) => ({ ...f, missedTotal: Math.max(0, Number(e.target.value) || 0) }))
                }
                className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs text-[#546B62] dark:text-[#93B0A4] mb-1">
                Daily Fidya / Sadaqat al-Fitr Value
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={fasts.fidyaDailyCost}
                onChange={(e) =>
                  setFasts((f) => ({ ...f, fidyaDailyCost: Math.max(0, Number(e.target.value) || 0) }))
                }
                className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={() =>
                  setFasts((f) => ({
                    ...f,
                    completed: Math.min(f.missedTotal, f.completed + 1),
                    history: [
                      { date: new Date().toISOString().slice(0, 10), note: 'Completed 1 Qaza fast', delta: 1 },
                      ...f.history.slice(0, 15),
                    ],
                  }))
                }
                className="flex-1 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-medium cursor-pointer"
              >
                +1 Fast Completed
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-2 text-sm text-[#395047] dark:text-[#B9CEC5]">
            <h3 className="font-semibold text-[#0F241D] dark:text-white">
              Recommended Voluntary Fasts & Kaffarah Notes
            </h3>
            <p>• Mondays & Thursdays: Sunnah weekly fasting days (Sunan at-Tirmidhi).</p>
            <p>• Ayyam al-Beed: 13th, 14th, and 15th of every Islamic lunar month.</p>
            <p>• Fidya applies solely to those permanently unable to fast due to old age or chronic illness; able individuals must make up missed fasts (Qaza).</p>
            <p>• Kaffarah (for deliberately breaking an obligatory Ramadan fast without valid excuse) requires freeing a slave (historical), fasting 60 consecutive days, or feeding 60 needy persons if unable — always consult a qualified Mufti.</p>
          </div>
        </div>
      )}
    </div>
  );
};
