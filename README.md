# Islamic World AI — عالمِ اسلام AI

A complete, modular, multilingual Islamic Super App for **Web (PWA)** and **Android (Capacitor)** built with free, open-source technologies.

Developed & Designed By **عبدالرحمن دیروی (Abdur Rahman Deirvi)** — App Developer & Web Designer.

## Key Features

- **Islamic AI Assistant (`عالمِ اسلام AI`)**: Urdu, Arabic, and English conversations (full RTL/LTR), multi-turn chat history, bookmarks, Voice Input (Web Speech API), Text-to-Speech, modes for Hanafi Fiqh, Comparative Fiqh, Islamic Research, Arabic Khutbah, Article & Speech prep, and strict anti-fabrication reference rules. Powered by server-side Gemini API.
- **Prayer Times & Qibla Compass**: Live times via Aladhan public API with GPS or manual city selection, Hanafi vs Standard Asr calculation, device compass bearing to the Ka‘bah, reminders, and 7/30-day prayer consistency stats.
- **Tahajjud & Nafl Worship**: Calculated last-third Tahajjud, Islamic Midnight, Ishraq, Chasht (Duha), Awwabeen, and daily spiritual goals.
- **Holy Quran Reader**: Complete 114 Surahs (AlQuran Cloud public API + offline caching), Uthmani script, Urdu (`ur.jalandhry`) & English (`en.sahih`) translations, multi-Qari audio recitation, repeat/memorization mode, bookmarks, daily goal, and shareable verse card.
- **Qaza Namaz & Fasting Tracker**: Years estimator, separate counters for Fajr/Zuhr/Asr/Maghrib/Isha/Witr, Qaza fast counter, Fidya calculator, and Kaffarah guidance.
- **Islamic Inheritance Calculator (Hanafi Faraid)**: Debts, funeral costs, 1/3 bequest cap, spouse/parents/children/siblings shares, Hajb, Asabah, ‘Awl, Radd, and downloadable PDF report.
- **Zakat & Sadaqat al-Fitr Calculator**: Gold/Silver/Cash/Investments/Inventory/Debts, Gold vs Silver Nisab, saved history, Fitrana calculator, and PDF export.
- **Islamic Will (Wasiyyah) Generator**: Urdu/Arabic/English draft stored privately on device with PDF export.
- **Daily Azkar & Digital Tasbeeh**: Authentic morning/evening/sleep/waking/travel/eating duas with audio pronunciation, Durood & Istighfar counters.
- **Hajj & Umrah Guide**: Ihram, Miqat, Tawaf, Sa‘i, Mina/Arafat/Muzdalifah steps, duas, and interactive checklist.
- **Hijri Calendar**: Local moon-sighting offset (`-2` to `+2` days), Ramadan Sehri/Iftar times, and Islamic events.
- **Digital Library & Maktaba Hub**: Public-domain classical Islamic catalog, reading notes, and AI research hand-off.
- **Explore**: Quiz, baby names, Prophet & Sahaba stories, history timeline, live AI translator, flashcards, and OpenStreetMap Mosque Finder.
- **PWA & Offline-First**: Installable web app with service worker caching and local persistence.

## Installation & Local Development

```bash
git clone https://github.com/<your-username>/islamic-world-ai.git
cd islamic-world-ai
npm install
cp .env.example .env
# Add your GEMINI_API_KEY inside .env
npm run dev
```

Visit `http://localhost:3000`.

## Build & Production Run

```bash
npm run build
npm run start
```

## Android Packaging (Capacitor)

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npm run build
npx cap sync android
npx cap open android
```

See `capacitor.config.ts` for app ID and configuration. Note: server-side `/api/ai/*` routes should be hosted on a free/low-cost Node.js service (Render, Railway, Fly.io, or Cloud Run) and pointed to by your Android build.

## Free Deployment Guide

- **Frontend / Full-Stack**: Deploy to Google Cloud Run, Render, Railway, or Fly.io with `GEMINI_API_KEY` configured as a secret environment variable.
- **Optional Database (Supabase Free Tier)**: Use `supabase/schema.sql` if you enable optional user accounts and cloud sync.

## Service & Cost Transparency

| Feature | Service | Cost |
| --- | --- | --- |
| Prayer Times & Hijri | Aladhan Public API | Free |
| Holy Quran & Audio | AlQuran Cloud Public API | Free |
| Mosque Finder | OpenStreetMap Overpass API | Free |
| Local Offline Storage | Browser `localStorage` | Free |
| Islamic AI & Translation | Gemini API (server-side) | Free tier quota; higher volume requires paid billing |
| Cloud Sync (Optional) | Supabase | Free tier available |

## Licensing

- Source code: MIT License (`LICENSE`).
- Fonts: SIL Open Font License 1.1 (`docs/FONT_LICENSES.md`).
- Privacy Policy: `PRIVACY.md` · Terms of Service: `TERMS.md` · Security: `SECURITY.md`.
