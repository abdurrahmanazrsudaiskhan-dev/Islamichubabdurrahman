import React, { useEffect, useState } from 'react';
import { Download, Save } from 'lucide-react';
import type { Language, WillData } from '../../types/app';
import { exportWillPdf } from '../../lib/pdfExport';
import { readStorage, writeStorage } from '../../lib/storage';
import { ScholarNotice, SectionHeader } from '../common/UIPrimitives';

const DEFAULT_WILL: WillData = {
  language: 'en',
  fullName: '',
  fatherOrSpouse: '',
  location: '',
  debts: '',
  amanat: '',
  wasiyyahBeneficiaries: '',
  funeralInstructions:
    'Perform ghusl, kafan, janazah prayer, and burial promptly according to the Sunnah.',
  witness1: '',
  witness2: '',
  executor: '',
  updatedAt: new Date().toISOString(),
};

export const WillView: React.FC<{ language: Language }> = ({ language }) => {
  const [will, setWill] = useState<WillData>(() =>
    readStorage<WillData>('islamic_will', { ...DEFAULT_WILL, language }),
  );
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    writeStorage('islamic_will', will);
  }, [will]);

  const update = (patch: Partial<WillData>) =>
    setWill((prev) => ({ ...prev, ...patch, updatedAt: new Date().toISOString() }));

  const handleSave = () => {
    writeStorage('islamic_will', will);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const isRtl = will.language === 'ur' || will.language === 'ar';

  return (
    <div className="space-y-6 animate-fade-up">
      <SectionHeader
        title="Islamic Will (Wasiyyah) Generator"
        subtitle="Privately stored on your device only. Prepare debts, Amanat, witnesses, beneficiaries (max 1/3), and funeral instructions."
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/15 dark:border-[#C89B3C]/20 text-xs font-medium cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedNotice ? 'Saved Locally' : 'Save Draft'}</span>
            </button>
            <button
              onClick={() => exportWillPdf(will)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-medium cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5">
        <section className="rounded-3xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#0F241D] dark:text-white">Will Details</h3>
            <div className="flex gap-1 p-1 rounded-lg bg-[#EBF1EE] dark:bg-[#122925] text-xs">
              {(['en', 'ur', 'ar'] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => update({ language: l })}
                  className={`px-2.5 py-1 rounded-md cursor-pointer ${will.language === l ? 'bg-emerald-700 text-white' : ''}`}
                >
                  {l === 'en' ? 'EN' : l === 'ur' ? 'اردو' : 'عربي'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Full Legal Name</span>
              <input value={will.fullName} onChange={(e) => update({ fullName: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Son/Daughter/Spouse of</span>
              <input value={will.fatherOrSpouse} onChange={(e) => update({ fatherOrSpouse: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#546B62] dark:text-[#93B0A4]">City / Residence</span>
              <input value={will.location} onChange={(e) => update({ location: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Debts & Unpaid Obligations</span>
              <textarea rows={2} value={will.debts} onChange={(e) => update({ debts: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Trusts (Amanat) to Return</span>
              <textarea rows={2} value={will.amanat} onChange={(e) => update({ amanat: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Wasiyyah Beneficiaries (max 1/3 for non-heirs / charity)</span>
              <textarea rows={2} value={will.wasiyyahBeneficiaries} onChange={(e) => update({ wasiyyahBeneficiaries: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Funeral & Burial Instructions</span>
              <textarea rows={2} value={will.funeralInstructions} onChange={(e) => update({ funeralInstructions: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Executor (Wasi)</span>
              <input value={will.executor} onChange={(e) => update({ executor: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Witness 1</span>
              <input value={will.witness1} onChange={(e) => update({ witness1: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
            <label className="space-y-1">
              <span className="text-[#546B62] dark:text-[#93B0A4]">Witness 2</span>
              <input value={will.witness2} onChange={(e) => update({ witness2: e.target.value })} className="w-full rounded-xl bg-[#F4F7F5] dark:bg-[#112622] px-3 py-2" />
            </label>
          </div>
        </section>

        {/* Live Preview */}
        <section
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`rounded-2xl bg-white dark:bg-[#0C1D1A] border border-emerald-900/10 dark:border-[#C89B3C]/15 p-6 space-y-4 text-sm leading-relaxed ${
            will.language === 'ur' ? 'font-urdu text-[15px]' : will.language === 'ar' ? 'font-arabic text-[15px]' : ''
          }`}
        >
          <p className="font-arabic text-center text-xl text-[#C89B3C]">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
          <h3 className="text-center font-semibold text-base text-[#0F241D] dark:text-white">
            {will.language === 'ur' ? 'اسلامی وصیت نامہ (مسودہ)' : will.language === 'ar' ? 'وصية شرعية (مسودة)' : 'Islamic Will (Wasiyyah) Draft'}
          </h3>
          <p>
            {will.language === 'ur'
              ? `میں ${will.fullName || '________'}، ولد/زوجہ ${will.fatherOrSpouse || '________'}، ساکن ${will.location || '________'}، مکمل ہوش و حواس کے ساتھ گواہی دیتا/دیتی ہوں کہ اللہ کے سوا کوئی معبود نہیں اور محمد ﷺ اس کے رسول ہیں۔`
              : will.language === 'ar'
                ? `أنا ${will.fullName || '________'}، ابن/زوج ${will.fatherOrSpouse || '________'}، المقيم في ${will.location || '________'}، أُوصي وأنا بكامل قواي العقلية وأشهد أن لا إله إلا الله وأن محمداً رسول الله ﷺ.`
                : `I, ${will.fullName || '________'}, child/spouse of ${will.fatherOrSpouse || '________'}, residing at ${will.location || '________'}, being of sound mind, bear witness that there is no deity worthy of worship except Allah and Muhammad (ﷺ) is His Messenger.`}
          </p>
          <div>
            <p className="font-semibold text-emerald-800 dark:text-[#E5C267]">Debts & Amanat</p>
            <p className="text-[#395047] dark:text-[#B9CEC5]">{will.debts || 'All verified debts shall be settled first.'} {will.amanat && `· Amanat: ${will.amanat}`}</p>
          </div>
          <div>
            <p className="font-semibold text-emerald-800 dark:text-[#E5C267]">Wasiyyah (Max 1/3)</p>
            <p className="text-[#395047] dark:text-[#B9CEC5]">{will.wasiyyahBeneficiaries || 'Remaining estate to be distributed strictly per Islamic Faraid.'}</p>
          </div>
          <div>
            <p className="font-semibold text-emerald-800 dark:text-[#E5C267]">Funeral Instructions</p>
            <p className="text-[#395047] dark:text-[#B9CEC5]">{will.funeralInstructions}</p>
          </div>
          <div className="pt-3 border-t border-emerald-900/10 dark:border-[#C89B3C]/12 text-xs text-[#546B62] dark:text-[#93B0A4] flex flex-wrap justify-between gap-2">
            <span>Executor: {will.executor || '—'}</span>
            <span>Witnesses: {will.witness1 || '—'}, {will.witness2 || '—'}</span>
          </div>
        </section>
      </div>

      <ScholarNotice text="Your will draft stays privately inside your browser storage. Always have your signed Wasiyyah reviewed by a qualified Islamic scholar and a licensed local attorney to guarantee validity under local law." />
    </div>
  );
};
