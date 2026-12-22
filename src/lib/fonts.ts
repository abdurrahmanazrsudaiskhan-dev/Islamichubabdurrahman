export interface FontOption {
  id: string;
  label: string;
  nativeLabel: string;
  cssFamily: string;
  sample: string;
}

export const URDU_FONTS: FontOption[] = [
  {
    id: 'Noto Nastaliq Urdu',
    label: 'Noto Nastaliq Urdu',
    nativeLabel: 'نوٹو نستعلیق اردو',
    cssFamily: '"Noto Nastaliq Urdu", "Noto Naskh Arabic", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
  {
    id: 'Noto Naskh Arabic',
    label: 'Noto Naskh Urdu',
    nativeLabel: 'نوٹو نسخ اردو',
    cssFamily: '"Noto Nastaliq Urdu", "Noto Naskh Arabic", serif',
    sample: 'بِسْمِ اللّٰہِ الرَّحْمٰنِ الرَّحِیْمِ — علم حاصل کرنا فرض ہے',
  },
];

export const ARABIC_FONTS: FontOption[] = [
  {
    id: 'Amiri',
    label: 'Amiri',
    nativeLabel: 'أميري',
    cssFamily: '"Amiri", "Scheherazade New", serif',
    sample: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  },
  {
    id: 'Scheherazade New',
    label: 'Scheherazade New',
    nativeLabel: 'شهرزاد',
    cssFamily: '"Scheherazade New", "Amiri", serif',
    sample: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
  },
];

export const ENGLISH_FONTS: FontOption[] = [
  {
    id: 'Plus Jakarta Sans',
    label: 'Plus Jakarta Sans',
    nativeLabel: 'Modern Clean UI',
    cssFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
    sample: 'Islamic World AI — Authentic Knowledge & Worship',
  },
  {
    id: 'System Sans',
    label: 'System Sans',
    nativeLabel: 'Device Native',
    cssFamily: 'system-ui, -apple-system, sans-serif',
    sample: 'Islamic World AI — Authentic Knowledge & Worship',
  },
];

export function resolveFontFamily(list: FontOption[], id: string): string {
  return list.find((f) => f.id === id)?.cssFamily || list[0].cssFamily;
}
