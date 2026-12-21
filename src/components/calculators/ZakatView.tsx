import React, { useEffect, useState } from 'react';
import { Download, Save } from 'lucide-react';
import type { ZakatHistoryItem } from '../../types/app';
import { exportZakatPdf } from '../../lib/pdfExport';
import { readStorage, writeStorage } from '../../lib/storage';
import { ScholarNotice, SectionHeader } from '../common/UIPrimitives';

// Hanafi standard weights (grams)
const GOLD_NISAB_G = 87.48;
const SILVER_NISAB_G = 612.36;

export const ZakatView: React.FC = () => {
  const [currency, setCurrency] = useState('USD');
  const [nisabType, setNisabType] = useState<'silver' | 'gold'>('silver');
  const [goldPerGram, setGoldPerGram] = useState(85);
  const [silverPerGram, setSilverPerGram] = useState(1.05);

  const [goldGrams, setGoldGrams] = useState(0);
  const [silverGrams, setSilverGrams] = useState(0);
  const [cash, setCash] = useState(5000);
  const [investments, setInvestments] = useState(0);
  const [businessInventory, setBusinessInventory] = useState(0);
  const [receivables, setReceivables] = useState(0);
  const [debts, setDebts] = useState(0);

  const [fitrPeople, setFitrPeople] = useState(4);
  const [fitrPerPerson, setFitrPerPerson] = useState(12);

  const [history, setHistory] = useState<ZakatHistoryItem[]>(() =>
    readStorage<ZakatHistoryItem[]>('zakat_history', []),
  );

  useEffect(() => {
    writeStorage('zakat_history', history);
  }, [history]);

  const goldValue = goldGrams * goldPerGram;
  const silverValue = silverGrams * silverPerGram;
  const totalAssets = goldValue + silverValue + cash + investments + businessInventory + receivables;
  const netWealth = Math.max(0, totalAssets - debts);
  const nisabValue = nisabType === 'gold' ? GOLD_NISAB_G * goldPerGram : SILVER_NISAB_G * silverPerGram;
  const eligible = netWealth >= nisabValue;
  const zakatDue = eligible ? netWealth * 0.025 : 0;

  const saveRecord = () => {
    const rec: ZakatHistoryItem = {
      id: String(Date.now()),
      date: new Date().toISOString().slice(0, 10),
      totalAssets,
      deductions: debts,
      netWealth,
      nisabType,
      nisabValue,
      zakatDue,
      currency,
    };
    setHistory((prev) => [rec, ...prev.slice(0, 24)]);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Zakat & Sadaqat al-Fitr Calculator"
        subtitle="Enter local gold/silver rates for accurate Nisab calculation (Gold: 87.48g · Silver: 612.36g in Hanafi fiqh)."
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={saveRecord}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/15 dark:border-[#C89B3C]/20 text-xs font-medium cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save to History</span>
            </button>
            <button
              onClick={() =>
                exportZakatPdf({
                  currency,
                  nisabType: nisabType === 'gold' ? 'Gold (87.48g)' : 'Silver (612.36g)',
                  nisabValue,
                  assets: [
                    { label: `Gold (${goldGrams}g)`, amount: goldValue },
                    { label: `Silver (${silverGrams}g)`, amount: silverValue },
                    { label: 'Cash & Bank Balances', amount: cash },
                    { label: 'Zakatable Investments', amount: investments },
                    { label: 'Business Inventory', amount: businessInventory },
                    { label: 'Expected Receivables', amount: receivables },
                  ],
                  deductions: debts,
                  netWealth,
                  zakatDue,
                  fitrPeople,
                  fitrPerPerson,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
          </div>
        }
      />

      {/* Result Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#064E3B] to-[#0B2538] text-white p-6 grid grid-cols-1 gap-5 islamic-pattern-subtle">
        <div>
          <p className="text-xs text-emerald-100/80">Net Zakatable Wealth</p>
          <p className="mt-1 font-mono-num text-2xl font-semibold">
            {currency} {netWealth.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </p>
        </div>
        <div>
          <p className="text-xs text-emerald-100/80">Nisab ({nisabType})</p>
          <p className="mt-1 font-mono-num text-2xl font-semibold text-[#E5C267]">
            {currency} {nisabValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </p>
        </div>
        <div>
          <p className="text-xs text-emerald-100/80">Zakat Payable (2.5%)</p>
          <p className="mt-1 font-mono-num text-3xl font-semibold text-white">
            {currency} {zakatDue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-[#E5C267] mt-0.5">
            {eligible ? 'Above Nisab threshold' : 'Below Nisab threshold'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[#0F241D] dark:text-white">
              Assets, Liabilities & Rates
            </h3>
            <div className="flex items-center gap-2">
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="rounded-lg bg-[#F4F7F5] dark:bg-[#112622] px-2.5 py-1 text-xs"
              >
                {['USD', 'PKR', 'INR', 'SAR', 'AED', 'GBP', 'EUR'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div className="flex p-1 rounded-lg bg-[#EBF1EE] dark:bg-[#122925] text-xs">
                <button
                  onClick={() => setNisabType('silver')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer ${nisabType === 'silver' ? 'bg-emerald-700 text-white' : ''}`}
                >
                  Silver Nisab
                </button>
                <button
                  onClick={() => setNisabType('gold')}
                  className={`px-2.5 py-1 rounded-md cursor-pointer ${nisabType === 'gold' ? 'bg-emerald-700 text-white' : ''}`}
                >
                  Gold Nisab
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Current Gold Rate ({currency} / gram)</span>
              <input type="number" min={0} step={0.1} value={goldPerGram} onChange={(e) => setGoldPerGram(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Current Silver Rate ({currency} / gram)</span>
              <input type="number" min={0} step={0.01} value={silverPerGram} onChange={(e) => setSilverPerGram(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Gold Owned (grams)</span>
              <input type="number" min={0} value={goldGrams} onChange={(e) => setGoldGrams(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Silver Owned (grams)</span>
              <input type="number" min={0} value={silverGrams} onChange={(e) => setSilverGrams(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Cash & Bank Savings</span>
              <input type="number" min={0} value={cash} onChange={(e) => setCash(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Zakatable Investments / Shares</span>
              <input type="number" min={0} value={investments} onChange={(e) => setInvestments(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Business Inventory (Trade Goods)</span>
              <input type="number" min={0} value={businessInventory} onChange={(e) => setBusinessInventory(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Receivables (Money Owed to You)</span>
              <input type="number" min={0} value={receivables} onChange={(e) => setReceivables(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Immediate Deductible Debts / Liabilities</span>
              <input type="number" min={0} value={debts} onChange={(e) => setDebts(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
          </div>
        </section>

        {/* Sadaqat al-Fitr */}
        <section className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5 space-y-4">
          <h3 className="text-base font-semibold text-[#0F241D] dark:text-white">
            Sadaqat al-Fitr (Fitrana)
          </h3>
          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Household Members</span>
              <input type="number" min={1} value={fitrPeople} onChange={(e) => setFitrPeople(Math.max(1, Number(e.target.value) || 1))} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="block space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Local Fitr Rate per Person ({currency})</span>
              <input type="number" min={0} value={fitrPerPerson} onChange={(e) => setFitrPerPerson(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <div className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] p-4">
              <p className="text-[#546B62] dark:text-[#93B0A4]">Total Fitrana</p>
              <p className="mt-1 font-mono-num text-xl font-semibold text-emerald-700 dark:text-[#E5C267]">
                {currency} {(fitrPeople * fitrPerPerson).toLocaleString()}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-[#5B736A] dark:text-[#86A397] leading-relaxed">
            Use the rate published by your trusted local mosque or scholars before Eid al-Fitr prayer.
          </p>
        </section>
      </div>

      {/* History */}
      {history.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-[#0F241D] dark:text-white">Saved Zakat History</h3>
            <button onClick={() => setHistory([])} className="text-xs text-rose-600 cursor-pointer">
              Clear
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-emerald-900/10 dark:border-[#C89B3C]/15 text-[#546B62] dark:text-[#93B0A4]">
                  <th className="text-left py-2">Date</th>
                  <th className="text-right py-2">Net Wealth</th>
                  <th className="text-right py-2">Nisab</th>
                  <th className="text-right py-2">Zakat Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/6 dark:divide-[#C89B3C]/10">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-2.5">{h.date}</td>
                    <td className="text-right py-2.5 font-mono-num">{h.currency} {h.netWealth.toLocaleString()}</td>
                    <td className="text-right py-2.5 capitalize">{h.nisabType}</td>
                    <td className="text-right py-2.5 font-mono-num font-semibold text-emerald-700 dark:text-[#E5C267]">
                      {h.currency} {h.zakatDue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ScholarNotice text="Gold and silver spot rates fluctuate daily; enter your local market rate before finalizing Zakat. Note that Zakat becomes obligatory after holding wealth above Nisab for one full lunar year (Hawl)." />
    </div>
  );
};
