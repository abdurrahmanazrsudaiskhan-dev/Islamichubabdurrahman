export interface FontOption {
  id: string;
  label: string;
  nativeLabel: string;
  cssFamily: string;
  sample: string;
}

// Clean, curated, 100% locally bundled offline fonts (zero external CDN required)
export const URDU_FONTS: FontOption[] = [
  {
    id: 'Mehr Nastaliq Web',
    label: 'Mehr Nastaliq Web',
    nativeLabel: 'مہر نستعلیق (لاہوری)',
    cssFamily: '"Mehr Nastaliq Web", "Nafees Nastaleeq", "Noto Nastaliq Urdu", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Nafees Nastaleeq',
    label: 'Nafees Nastaleeq',
    nativeLabel: 'نفیس نستعلیق (خوشخط)',
    cssFamily: '"Nafees Nastaleeq", "Mehr Nastaliq Web", "Noto Nastaliq Urdu", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Noto Nastaliq Urdu',
    label: 'Noto Nastaliq Urdu',
    nativeLabel: 'نوٹو نستعلیق اردو',
    cssFamily: '"Noto Nastaliq Urdu", "Mehr Nastaliq Web", "Noto Naskh Arabic", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Gulzar',
    label: 'Gulzar Nastaliq',
    nativeLabel: 'گلزار نستعلیق',
    cssFamily: '"Gulzar", "Mehr Nastaliq Web", "Noto Nastaliq Urdu", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Noto Naskh Arabic',
    label: 'Noto Naskh (Clear)',
    nativeLabel: 'نوٹو نسخ (واضح اور صاف)',
    cssFamily: '"Noto Naskh Arabic", "Amiri", sans-serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
];

export const ARABIC_FONTS: FontOption[] = [
  {
    id: 'Amiri',
    label: 'Amiri',
    nativeLabel: 'أميري (كلاسيكي)',
    cssFamily: '"Amiri", "Scheherazade New", "Noto Naskh Arabic", serif',
    sample: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  },
  {
    id: 'Scheherazade New',
    label: 'Scheherazade New',
    nativeLabel: 'شهرزاد (مصاحف)',
    cssFamily: '"Scheherazade New", "Amiri", "Noto Naskh Arabic", serif',
    sample: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  },
  {
    id: 'Noto Naskh Arabic',
    label: 'Noto Naskh Arabic',
    nativeLabel: 'نوتو نسخ عربي',
    cssFamily: '"Noto Naskh Arabic", "Amiri", sans-serif',
    sample: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  },
];

export const ENGLISH_FONTS: FontOption[] = [
  {
    id: 'Plus Jakarta Sans',
    label: 'Plus Jakarta Sans',
    nativeLabel: 'Clean Modern UI',
    cssFamily: '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif',
    sample: 'Islamic World AI — Authentic Knowledge & Worship',
  },
  {
    id: 'Inter',
    label: 'Inter',
    nativeLabel: 'Crisp Readable Sans',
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
