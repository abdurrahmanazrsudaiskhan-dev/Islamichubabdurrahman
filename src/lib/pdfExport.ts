import { jsPDF } from 'jspdf';

function addHeader(doc: jsPDF, title: string, subtitle: string) {
  doc.setFillColor(6, 78, 59);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Islamic World AI', 16, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(229, 194, 103);
  doc.text(title, 16, 23);
  doc.setFontSize(9);
  doc.setTextColor(220, 235, 230);
  doc.text(subtitle, 194, 15, { align: 'right' });
  doc.text(new Date().toLocaleDateString('en-US', { dateStyle: 'medium' }), 194, 23, { align: 'right' });
  doc.setTextColor(20, 35, 30);
}

function addFooter(doc: jsPDF, notice: string) {
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(210, 220, 215);
    doc.line(16, 275, 194, 275);
    doc.setFontSize(7.5);
    doc.setTextColor(95, 110, 105);
    const wrapped = doc.splitTextToSize(notice, 178);
    doc.text(wrapped, 16, 280);
    doc.text(`Page ${i} of ${pageCount}`, 194, 290, { align: 'right' });
  }
}

export function exportInheritancePdf(params: {
  grossEstate: number;
  funeralExpenses: number;
  debts: number;
  bequest: number;
  netEstate: number;
  currency: string;
  shares: { heir: string; count: number; fractionLabel: string; percent: number; totalAmount: number; perPerson: number; note: string }[];
  notes: string[];
}) {
  const doc = new jsPDF();
  addHeader(doc, 'Hanafi Inheritance Calculation Report (Faraid)', 'Preliminary Educational Summary');

  let y = 44;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Estate Breakdown', 16, y);
  y += 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const summaryRows = [
    ['Gross Estate', `${params.currency} ${params.grossEstate.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
    ['Less: Funeral & Burial Expenses', `${params.currency} ${params.funeralExpenses.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
    ['Less: Verified Debts', `${params.currency} ${params.debts.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
    ['Less: Valid Bequest (Wasiyyah, max 1/3)', `${params.currency} ${params.bequest.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
    ['Net Distributable Estate', `${params.currency} ${params.netEstate.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
  ];
  summaryRows.forEach(([k, v], i) => {
    if (i === summaryRows.length - 1) doc.setFont('helvetica', 'bold');
    doc.text(k, 16, y);
    doc.text(v, 194, y, { align: 'right' });
    y += 6.5;
  });

  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Heir Shares (Hanafi Faraid)', 16, y);
  y += 7;

  doc.setFillColor(235, 241, 238);
  doc.rect(16, y - 4, 178, 8, 'F');
  doc.setFontSize(8.5);
  doc.text('Heir', 18, y + 1);
  doc.text('Qty', 64, y + 1);
  doc.text('Share', 78, y + 1);
  doc.text('%', 108, y + 1);
  doc.text('Each', 132, y + 1);
  doc.text('Total', 192, y + 1, { align: 'right' });
  y += 9;

  doc.setFont('helvetica', 'normal');
  params.shares.forEach((s) => {
    doc.text(s.heir, 18, y);
    doc.text(String(s.count), 64, y);
    doc.text(s.fractionLabel, 78, y);
    doc.text(`${s.percent.toFixed(2)}%`, 108, y);
    doc.text(`${params.currency} ${s.perPerson.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, 132, y);
    doc.text(`${params.currency} ${s.totalAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, 192, y, { align: 'right' });
    y += 5;
    doc.setFontSize(7.5);
    doc.setTextColor(100, 115, 110);
    doc.text(doc.splitTextToSize(s.note, 170), 18, y);
    doc.setTextColor(20, 35, 30);
    doc.setFontSize(8.5);
    y += 6.5;
  });

  if (params.notes.length > 0) {
    y += 4;
    doc.setFont('helvetica', 'bold');
    doc.text('Calculation Notes & References', 16, y);
    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    params.notes.forEach((n) => {
      const lines = doc.splitTextToSize(`- ${n}`, 176);
      doc.text(lines, 16, y);
      y += lines.length * 4.5 + 2;
    });
  }

  addFooter(
    doc,
    'Primary References: Surah An-Nisa 4:11-12, 4:176; As-Sirajiyyah fi al-Mirath (Imam Sajawandi). Scholar Verification Required: Always have a qualified Mufti and legal counsel review exact family circumstances before executing estate distribution.',
  );
  doc.save('islamic-world-ai-inheritance-report.pdf');
}

export function exportZakatPdf(params: {
  currency: string;
  nisabType: string;
  nisabValue: number;
  assets: { label: string; amount: number }[];
  deductions: number;
  netWealth: number;
  zakatDue: number;
  fitrPeople: number;
  fitrPerPerson: number;
}) {
  const doc = new jsPDF();
  addHeader(doc, 'Zakat & Sadaqat al-Fitr Calculation Report', 'Personal Obligation Summary');

  let y = 44;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Zakatable Assets', 16, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  params.assets.forEach((a) => {
    doc.text(a.label, 16, y);
    doc.text(`${params.currency} ${a.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`, 194, y, { align: 'right' });
    y += 6.5;
  });

  y += 3;
  doc.setDrawColor(210, 220, 215);
  doc.line(16, y, 194, y);
  y += 8;

  const totals = [
    ['Deductible Liabilities / Debts', `- ${params.currency} ${params.deductions.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
    ['Net Zakatable Wealth', `${params.currency} ${params.netWealth.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
    [`Nisab Threshold (${params.nisabType})`, `${params.currency} ${params.nisabValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
    ['Zakat Payable (2.5%)', `${params.currency} ${params.zakatDue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`],
  ];
  totals.forEach(([k, v], i) => {
    doc.setFont('helvetica', i === totals.length - 1 ? 'bold' : 'normal');
    doc.text(k, 16, y);
    doc.text(v, 194, y, { align: 'right' });
    y += 7;
  });

  if (params.fitrPeople > 0 && params.fitrPerPerson > 0) {
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Sadaqat al-Fitr', 16, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(
      `${params.fitrPeople} person(s) x ${params.currency} ${params.fitrPerPerson.toLocaleString()} = ${params.currency} ${(params.fitrPeople * params.fitrPerPerson).toLocaleString()}`,
      16,
      y,
    );
  }

  addFooter(
    doc,
    'Reference: Surah At-Tawbah 9:103; Gold Nisab approx. 87.48g (7.5 tola), Silver Nisab approx. 612.36g (52.5 tola) in Hanafi jurisprudence. Consult a qualified scholar for complex investments, retirement funds, or business assets.',
  );
  doc.save('islamic-world-ai-zakat-report.pdf');
}

export function exportWillPdf(params: {
  fullName: string;
  fatherOrSpouse: string;
  location: string;
  executor: string;
  debts: string;
  amanat: string;
  wasiyyahBeneficiaries: string;
  funeralInstructions: string;
  witness1: string;
  witness2: string;
}) {
  const doc = new jsPDF();
  addHeader(doc, 'Islamic Will (Wasiyyah) Draft', 'Shariah-Compliant Preparation Template');

  let y = 44;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Declaration', 16, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const intro = `I, ${params.fullName || '________________'}, child/spouse of ${params.fatherOrSpouse || '________________'}, residing at ${params.location || '________________'}, being of sound mind, declare this as my Islamic Will (Wasiyyah). I affirm that there is no deity worthy of worship except Allah and Muhammad (peace be upon him) is His Messenger.`;
  const introLines = doc.splitTextToSize(intro, 178);
  doc.text(introLines, 16, y);
  y += introLines.length * 5 + 6;

  const sections = [
    ['1. Funeral & Burial Instructions', params.funeralInstructions || 'Perform ghusl, kafan, janazah prayer, and burial strictly according to the Sunnah without unnecessary delay or innovation.'],
    ['2. Debts & Financial Obligations', params.debts || 'All verified debts and unpaid Zakat/obligations shall be settled first from my estate.'],
    ['3. Trusts (Amanat) to Return', params.amanat || 'None recorded.'],
    ['4. Voluntary Bequest (Wasiyyah — Up to 1/3 for Non-Heirs / Charity)', params.wasiyyahBeneficiaries || 'None specified. Remaining estate shall be distributed strictly per Islamic inheritance (Faraid) law.'],
    ['5. Appointed Executor (Wasi)', params.executor || 'Not specified.'],
  ];

  sections.forEach(([title, content]) => {
    if (y > 240) {
      doc.addPage();
      y = 22;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(title, 16, y);
    y += 5.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(content, 178);
    doc.text(lines, 16, y);
    y += lines.length * 4.8 + 6;
  });

  if (y > 225) {
    doc.addPage();
    y = 25;
  }
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.text('Signatures', 16, y);
  y += 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Testator Signature: ________________________', 16, y);
  doc.text('Date: ____________________', 130, y);
  y += 14;
  doc.text(`Witness 1: ${params.witness1 || '________________________'}`, 16, y);
  doc.text(`Witness 2: ${params.witness2 || '________________________'}`, 110, y);

  addFooter(
    doc,
    'Note: This PDF is a draft template prepared in English for universal font compatibility. Always have your final Wasiyyah reviewed by a qualified Islamic scholar and a licensed local attorney to ensure legal enforceability.',
  );
  doc.save('islamic-world-ai-will-draft.pdf');
}
