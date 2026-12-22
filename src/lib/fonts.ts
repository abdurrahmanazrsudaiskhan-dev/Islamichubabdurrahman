export interface FontOption {
  id: string;
  label: string;
  nativeLabel: string;
  license: string;
  cssFamily: string;
  isNastaliq?: boolean;
  sample: string;
}

// Clean, curated, 100% locally bundled offline fonts (zero external CDN required)
export const URDU_FONTS: FontOption[] = [
  {
    id: 'Mehr Nastaliq Web',
    label: 'Mehr Nastaliq Web',
    nativeLabel: 'مہر نستعلیق (لاہوری)',
    license: 'CC BY-SA 4.0',
    isNastaliq: true,
    cssFamily: '"Mehr Nastaliq Web", "Nafees Nastaleeq", "Noto Nastaliq Urdu", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Nafees Nastaleeq',
    label: 'Nafees Nastaleeq',
    nativeLabel: 'نفیس نستعلیق (خوشخط)',
    license: 'CLE / CRULP Free',
    isNastaliq: true,
    cssFamily: '"Nafees Nastaleeq", "Mehr Nastaliq Web", "Noto Nastaliq Urdu", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Noto Nastaliq Urdu',
    label: 'Noto Nastaliq Urdu',
    nativeLabel: 'نوٹو نستعلیق (گوگل فونٹ)',
    license: 'SIL OFL 1.1',
    isNastaliq: true,
    cssFamily: '"Noto Nastaliq Urdu", "Mehr Nastaliq Web", "Noto Naskh Arabic", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Gulzar',
    label: 'Gulzar Nastaliq',
    nativeLabel: 'گلزار نستعلیق (گوگل فونٹ)',
    license: 'SIL OFL 1.1',
    isNastaliq: true,
    cssFamily: '"Gulzar", "Mehr Nastaliq Web", "Noto Nastaliq Urdu", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Vazirmatn',
    label: 'Vazirmatn',
    nativeLabel: 'وزیرمتن (نہایت واضح)',
    license: 'Google · OFL 1.1',
    cssFamily: '"Vazirmatn", "IBM Plex Sans Arabic", "Noto Naskh Arabic", sans-serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'IBM Plex Sans Arabic',
    label: 'IBM Plex Urdu',
    nativeLabel: 'آئی بی ایم پلیکس (صاف جدید)',
    license: 'Google · OFL 1.1',
    cssFamily: '"IBM Plex Sans Arabic", "Vazirmatn", "Noto Naskh Arabic", sans-serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Lateef',
    label: 'Lateef',
    nativeLabel: 'لطیف (خوشخط کلاسیکی)',
    license: 'Google · OFL 1.1',
    cssFamily: '"Lateef", "Noto Naskh Arabic", "Amiri", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Harmattan',
    label: 'Harmattan',
    nativeLabel: 'ہارماٹن (کھلے اور صاف حروف)',
    license: 'Google · OFL 1.1',
    cssFamily: '"Harmattan", "Noto Naskh Arabic", "Vazirmatn", sans-serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Noto Naskh Arabic',
    label: 'Noto Naskh Arabic',
    nativeLabel: 'نوٹو نسخ (واضح اور صاف)',
    license: 'Google · OFL 1.1',
    cssFamily: '"Noto Naskh Arabic", "Amiri", sans-serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
];

export const ARABIC_FONTS: FontOption[] = [
  {
    id: 'Amiri',
    label: 'Amiri',
    nativeLabel: 'أميري (كلاسيكي)',
    license: 'SIL OFL 1.1',
    cssFamily: '"Amiri", "Scheherazade New", "Noto Naskh Arabic", serif',
    sample: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  },
  {
    id: 'Scheherazade New',
    label: 'Scheherazade New',
    nativeLabel: 'شهرزاد (مصاحف)',
    license: 'SIL OFL 1.1',
    cssFamily: '"Scheherazade New", "Amiri", "Noto Naskh Arabic", serif',
    sample: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  },
  {
    id: 'Noto Naskh Arabic',
    label: 'Noto Naskh Arabic',
    nativeLabel: 'نوتو نسخ عربي',
    license: 'Google · OFL 1.1',
    cssFamily: '"Noto Naskh Arabic", "Amiri", sans-serif',
    sample: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  },
];

export const ENGLISH_FONTS: FontOption[] = [
  {
    id: 'Plus Jakarta Sans',
    label: 'Plus Jakarta Sans',
    nativeLabel: 'Clean Modern UI',
    license: 'Google · OFL 1.1',
    cssFamily: '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif',
    sample: 'Islamic World AI — Authentic Knowledge & Worship',
  },
  {
    id: 'Inter',
    label: 'Inter',
    nativeLabel: 'Crisp Readable Sans',
    license: 'Google · OFL 1.1',
    cssFamily: '"Inter", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
    sample: 'Islamic World AI — Authentic Knowledge & Worship',
  },
];

export function resolveFontFamily(list: FontOption[], id: string): string {
  return list.find((f) => f.id === id)?.cssFamily || list[0].cssFamily;
}

export function sanitizeFontId(list: FontOption[], id: string | undefined): string {
  return id && list.some((f) => f.id === id) ? id : list[0].id;
}
