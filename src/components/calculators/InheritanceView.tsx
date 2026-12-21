import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { exportInheritancePdf } from '../../lib/pdfExport';
import { ScholarNotice, SectionHeader } from '../common/UIPrimitives';

interface ShareRow {
  heir: string;
  count: number;
  fractionLabel: string;
  percent: number;
  totalAmount: number;
  perPerson: number;
  note: string;
}

export const InheritanceView: React.FC = () => {
  const [currency, setCurrency] = useState('USD');
  const [grossEstate, setGrossEstate] = useState(100000);
  const [funeral, setFuneral] = useState(2000);
  const [debts, setDebts] = useState(5000);
  const [bequest, setBequest] = useState(0);

  const [husband, setHusband] = useState(false);
  const [wives, setWives] = useState(1);
  const [father, setFather] = useState(true);
  const [mother, setMother] = useState(true);
  const [sons, setSons] = useState(2);
  const [daughters, setDaughters] = useState(1);
  const [brothers, setBrothers] = useState(0);
  const [sisters, setSisters] = useState(0);

  const result = useMemo(() => {
    const afterImmediate = Math.max(0, grossEstate - funeral - debts);
    const maxBequest = afterImmediate / 3;
    const validBequest = Math.min(Math.max(0, bequest), maxBequest);
    const netEstate = Math.max(0, afterImmediate - validBequest);

    const hasChildren = sons > 0 || daughters > 0;
    const hasMaleAscendantOrDesc = father || sons > 0;
    const numSiblings = brothers + sisters;
    const notes: string[] = [];

    if (bequest > maxBequest) {
      notes.push(
        `Voluntary bequest capped at 1/3 (${currency} ${maxBequest.toLocaleString(undefined, { maximumFractionDigits: 2 })}) per Prophetic guidance (Sahih al-Bukhari).`,
      );
    }

    // Track fixed shares (in fractional form)
    const entries: { key: string; heir: string; count: number; share: number; label: string; note: string; isSpouse?: boolean }[] = [];

    if (husband) {
      const f = hasChildren ? 1 / 4 : 1 / 2;
      entries.push({
        key: 'husband',
        heir: 'Husband',
        count: 1,
        share: f,
        label: hasChildren ? '1/4' : '1/2',
        note: hasChildren ? 'Surah An-Nisa 4:12 (children present)' : 'Surah An-Nisa 4:12 (no children)',
        isSpouse: true,
      });
    } else if (wives > 0) {
      const f = hasChildren ? 1 / 8 : 1 / 4;
      entries.push({
        key: 'wife',
        heir: wives > 1 ? 'Wives (shared)' : 'Wife',
        count: wives,
        share: f,
        label: hasChildren ? '1/8' : '1/4',
        note: hasChildren ? 'Surah An-Nisa 4:12 (children present)' : 'Surah An-Nisa 4:12 (no children)',
        isSpouse: true,
      });
    }

    // Mother
    if (mother) {
      if (hasChildren || numSiblings >= 2) {
        entries.push({
          key: 'mother',
          heir: 'Mother',
          count: 1,
          share: 1 / 6,
          label: '1/6',
          note: 'Surah An-Nisa 4:11 (children or 2+ siblings present)',
        });
      } else if (father && (husband || wives > 0)) {
        // Umariyyatayn (Hanafi): 1/3 of remainder after spouse
        const spouseShare = husband ? 1 / 2 : wives > 0 ? 1 / 4 : 0;
        const remAfterSpouse = 1 - spouseShare;
        entries.push({
          key: 'mother',
          heir: 'Mother',
          count: 1,
          share: remAfterSpouse / 3,
          label: '1/3 of rem.',
          note: 'Umariyyatayn ruling (Hanafi: 1/3 of remainder after spouse)',
        });
      } else {
        entries.push({
          key: 'mother',
          heir: 'Mother',
          count: 1,
          share: 1 / 3,
          label: '1/3',
          note: 'Surah An-Nisa 4:11 (no children, fewer than 2 siblings)',
        });
      }
    }

    // Father fixed share if children exist
    let fatherFixed = 0;
    if (father && hasChildren) {
      fatherFixed = 1 / 6;
      entries.push({
        key: 'father',
        heir: 'Father',
        count: 1,
        share: 1 / 6,
        label: sons > 0 ? '1/6' : '1/6 + Asabah',
        note: 'Surah An-Nisa 4:11',
      });
    }

    // Daughters fixed share if no sons
    if (sons === 0 && daughters > 0) {
      const f = daughters === 1 ? 1 / 2 : 2 / 3;
      entries.push({
        key: 'daughters',
        heir: daughters === 1 ? 'Daughter' : 'Daughters',
        count: daughters,
        share: f,
        label: daughters === 1 ? '1/2' : '2/3',
        note: 'Surah An-Nisa 4:11 (no sons)',
      });
    }

    // Siblings blocked by Father or Son (Hajb)
    if (hasMaleAscendantOrDesc && numSiblings > 0) {
      notes.push('Full brothers and sisters are blocked (Hajb) due to the presence of a father or son (Hanafi Faraid).');
    } else if (!hasMaleAscendantOrDesc && brothers === 0 && sisters > 0 && daughters === 0) {
      const f = sisters === 1 ? 1 / 2 : 2 / 3;
      entries.push({
        key: 'sisters',
        heir: sisters === 1 ? 'Full Sister' : 'Full Sisters',
        count: sisters,
        share: f,
        label: sisters === 1 ? '1/2' : '2/3',
        note: 'Surah An-Nisa 4:176 (Kalalah)',
      });
    }

    let fixedSum = entries.reduce((acc, e) => acc + e.share, 0);
    let residue = Math.max(0, 1 - fixedSum);

    // Assign Asabah (residue)
    if (residue > 0.00001) {
      if (sons > 0) {
        const units = sons * 2 + daughters;
        entries.push({
          key: 'sons',
          heir: sons === 1 ? 'Son (Asabah)' : 'Sons (Asabah)',
          count: sons,
          share: (residue * sons * 2) / units,
          label: 'Asabah (2x)',
          note: 'Surah An-Nisa 4:11 (male receives twice the share of a female)',
        });
        if (daughters > 0) {
          entries.push({
            key: 'daughters_res',
            heir: daughters === 1 ? 'Daughter (Asabah)' : 'Daughters (Asabah)',
            count: daughters,
            share: (residue * daughters) / units,
            label: 'Asabah (1x)',
            note: 'Surah An-Nisa 4:11 (with son as residuary)',
          });
        }
        residue = 0;
      } else if (father) {
        const fEntry = entries.find((e) => e.key === 'father');
        if (fEntry) {
          fEntry.share += residue;
          fEntry.note = '1/6 fixed + remaining residue (Asabah)';
        } else {
          entries.push({
            key: 'father_res',
            heir: 'Father (Asabah)',
            count: 1,
            share: residue,
            label: 'Asabah',
            note: 'Receives remainder as closest male agnate',
          });
        }
        residue = 0;
      } else if (!hasMaleAscendantOrDesc && (brothers > 0 || (daughters > 0 && sisters > 0))) {
        if (brothers > 0) {
          const units = brothers * 2 + sisters;
          entries.push({
            key: 'brothers',
            heir: brothers === 1 ? 'Full Brother' : 'Full Brothers',
            count: brothers,
            share: (residue * brothers * 2) / units,
            label: 'Asabah (2x)',
            note: 'Surah An-Nisa 4:176',
          });
          if (sisters > 0) {
            entries.push({
              key: 'sisters_res',
              heir: sisters === 1 ? 'Full Sister' : 'Full Sisters',
              count: sisters,
              share: (residue * sisters) / units,
              label: 'Asabah (1x)',
              note: 'Surah An-Nisa 4:176 (with brother)',
            });
          }
          residue = 0;
        } else if (sisters > 0) {
          entries.push({
            key: 'sisters_with_d',
            heir: sisters === 1 ? 'Full Sister (Asabah ma‘al-ghair)' : 'Full Sisters (Asabah)',
            count: sisters,
            share: residue,
            label: 'Asabah',
            note: 'Sisters become residuary alongside daughters (Hanafi/majority view)',
          });
          residue = 0;
        }
      }
    }

    // Handle Awl (total > 1)
    const totalShare = entries.reduce((acc, e) => acc + e.share, 0);
    if (totalShare > 1.0001) {
      notes.push(`Total fixed shares (${(totalShare * 100).toFixed(1)}%) exceed 100% — proportional reduction ('Awl) applied.`);
      entries.forEach((e) => {
        e.share = e.share / totalShare;
      });
    } else if (totalShare < 0.9999 && totalShare > 0 && residue > 0.0001) {
      // Handle Radd (return surplus to non-spouse blood heirs in Hanafi fiqh)
      const nonSpouse = entries.filter((e) => !e.isSpouse);
      if (nonSpouse.length > 0) {
        const nonSpouseSum = nonSpouse.reduce((acc, e) => acc + e.share, 0);
        nonSpouse.forEach((e) => {
          e.share += (residue * e.share) / nonSpouseSum;
        });
        notes.push('Surplus redistributed proportionally to non-spouse fixed heirs (Radd — Hanafi jurisprudence).');
      } else {
        notes.push('Only spouse is listed; remaining surplus requires checking distant relatives (Dhawil Arham) or Bayt al-Mal with a scholar.');
      }
    }

    const rows: ShareRow[] = entries.map((e) => ({
      heir: e.heir,
      count: e.count,
      fractionLabel: e.label,
      percent: e.share * 100,
      totalAmount: netEstate * e.share,
      perPerson: (netEstate * e.share) / Math.max(1, e.count),
      note: e.note,
    }));

    return { validBequest, netEstate, rows, notes, fatherFixed };
  }, [grossEstate, funeral, debts, bequest, husband, wives, father, mother, sons, daughters, brothers, sisters, currency]);

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Islamic Inheritance Calculator (Hanafi Faraid)"
        subtitle="Calculates funeral costs, debts, 1/3 bequest cap, fixed shares, Hajb blocking, Asabah residue, 'Awl, and Radd."
        action={
          <button
            onClick={() =>
              exportInheritancePdf({
                grossEstate,
                funeralExpenses: funeral,
                debts,
                bequest: result.validBequest,
                netEstate: result.netEstate,
                currency,
                shares: result.rows,
                notes: result.notes,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF Report</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5">
        {/* Inputs */}
        <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#0F241D] dark:text-white">Estate & Heirs</h3>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="rounded-lg bg-[#F4F7F5] dark:bg-[#112622] px-2.5 py-1 text-xs"
            >
              {['USD', 'PKR', 'INR', 'SAR', 'AED', 'GBP', 'EUR'].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Gross Estate Value</span>
              <input type="number" min={0} value={grossEstate} onChange={(e) => setGrossEstate(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Funeral Expenses</span>
              <input type="number" min={0} value={funeral} onChange={(e) => setFuneral(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Verified Debts</span>
              <input type="number" min={0} value={debts} onChange={(e) => setDebts(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Bequest (max 1/3)</span>
              <input type="number" min={0} value={bequest} onChange={(e) => setBequest(Number(e.target.value) || 0)} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
            </label>
          </div>

          <div className="pt-3 border-t border-emerald-900/10 dark:border-[#C89B3C]/12 space-y-2.5 text-xs">
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={husband}
                  onChange={(e) => {
                    setHusband(e.target.checked);
                    if (e.target.checked) setWives(0);
                  }}
                />
                <span>Husband</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={father} onChange={(e) => setFather(e.target.checked)} />
                <span>Father</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={mother} onChange={(e) => setMother(e.target.checked)} />
                <span>Mother</span>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <label className="space-y-1">
                <span className="text-[#546B62] dark:text-[#93B0A4]">Wives (0–4)</span>
                <input type="number" min={0} max={4} disabled={husband} value={wives} onChange={(e) => setWives(Math.min(4, Math.max(0, Number(e.target.value) || 0)))} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums disabled:opacity-40" />
              </label>
              <label className="space-y-1">
                <span className="text-[#546B62] dark:text-[#93B0A4]">Sons</span>
                <input type="number" min={0} value={sons} onChange={(e) => setSons(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
              </label>
              <label className="space-y-1">
                <span className="text-[#546B62] dark:text-[#93B0A4]">Daughters</span>
                <input type="number" min={0} value={daughters} onChange={(e) => setDaughters(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
              </label>
              <label className="space-y-1">
                <span className="text-[#546B62] dark:text-[#93B0A4]">Full Brothers</span>
                <input type="number" min={0} value={brothers} onChange={(e) => setBrothers(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
              </label>
              <label className="space-y-1">
                <span className="text-[#546B62] dark:text-[#93B0A4]">Full Sisters</span>
                <input type="number" min={0} value={sisters} onChange={(e) => setSisters(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2 tabular-nums" />
              </label>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-emerald-900/10 dark:border-[#C89B3C]/12">
            <div>
              <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">Net Distributable Estate</p>
              <p className="text-2xl font-semibold text-emerald-700 dark:text-[#E5C267] tabular-nums">
                {currency} {result.netEstate.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
            <p className="text-xs text-[#546B62] dark:text-[#93B0A4]">
              References: Surah An-Nisa 4:11–12, 4:176 · As-Sirajiyyah
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-emerald-900/10 dark:border-[#C89B3C]/15 text-xs text-[#546B62] dark:text-[#93B0A4]">
                  <th className="text-left py-2 font-medium">Heir</th>
                  <th className="text-right py-2 font-medium">Qty</th>
                  <th className="text-right py-2 font-medium">Basis</th>
                  <th className="text-right py-2 font-medium">%</th>
                  <th className="text-right py-2 font-medium">Each</th>
                  <th className="text-right py-2 font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/6 dark:divide-[#C89B3C]/10">
                {result.rows.map((r) => (
                  <tr key={r.heir}>
                    <td className="py-3 pr-2">
                      <p className="font-medium text-[#0F241D] dark:text-white">{r.heir}</p>
                      <p className="text-[11px] text-[#5B736A] dark:text-[#86A397]">{r.note}</p>
                    </td>
                    <td className="text-right py-3 tabular-nums">{r.count}</td>
                    <td className="text-right py-3 font-mono-num text-xs">{r.fractionLabel}</td>
                    <td className="text-right py-3 font-mono-num">{r.percent.toFixed(2)}%</td>
                    <td className="text-right py-3 font-mono-num">
                      {r.perPerson.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="text-right py-3 font-mono-num font-semibold text-emerald-700 dark:text-[#E5C267]">
                      {r.totalAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {result.notes.length > 0 && (
            <div className="rounded-xl bg-[#F4F7F5] dark:bg-[#112622] p-3.5 text-xs text-[#395047] dark:text-[#B9CEC5] space-y-1">
              {result.notes.map((n, i) => (
                <p key={i}>• {n}</p>
              ))}
            </div>
          )}
        </section>
      </div>

      <ScholarNotice text="Preliminary Calculation Only: Inheritance law involves nuanced scenarios (grandparents, maternal siblings, grandchildren, pregnancy, etc.). Always have a qualified Mufti and legal counsel verify final distribution before transferring any property or funds." />
    </div>
  );
};
