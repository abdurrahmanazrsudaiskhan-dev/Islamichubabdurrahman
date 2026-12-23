# Google Play Store Publication Guide — Islamic World AI

## Release Configuration Summary
| Field | Value |
| --- | --- |
| **App Name** | Islamic World AI (`عالمِ اسلام AI`) |
| **Package Name (Application ID)** | `ai.islamicworld.app` |
| **Version Name** | `1.0.0` |
| **Version Code** | `1` |
| **Compile SDK / Target SDK** | **Android 16 (API 36)** |
| **Minimum SDK** | Android 7.0 (API 24) |
| **Release Output** | Signed Android App Bundle (`app-release.aab`) + R8 `mapping.txt` |
| **App Signing** | Google Play App Signing (upload key via GitHub Secrets) |
| **Minification** | R8 enabled (`minifyEnabled true`, `shrinkResources true`) |
| **Privacy Policy URL (after Publish)** | `https://<your-live-domain>/privacy.html` |
| **Terms of Service URL (after Publish)** | `https://<your-live-domain>/terms.html` |

---

## Step 1: Deploy the Public HTTPS Backend
1. Deploy `server.ts` using [`render.yaml`](../render.yaml) (free Docker plan on Render) or Google Cloud Run — see [`docs/CLOUD_RUN_DEPLOY.md`](./CLOUD_RUN_DEPLOY.md) for step-by-step mobile instructions.
2. Verify `/privacy.html`, `/terms.html`, and `/api/health` (`"ok":true`, `"hasGeminiKey":true`) open cleanly on that live HTTPS URL.

## Step 2: Build the Signed `.aab` via GitHub Actions
*(Note: The Android SDK & Java toolchain are not installed in the web editor container, so GitHub Actions builds and signs the real `.aab` cleanly on Ubuntu runners.)*

1. Click **GitHub** in AI Studio to push this source code to your GitHub repository.
2. Add the repository **Variable** `VITE_API_BASE_URL` = your live `https://` backend URL (no trailing slash).
3. Follow [`docs/KEYSTORE_SECURITY.md`](./KEYSTORE_SECURITY.md) to generate your private `upload-keystore.jks` and add the 4 signing secrets for a Play Store–signed `.aab`.
4. Open **GitHub → Actions → Build Android APK & Signed Play Store AAB (API 36) → Run workflow**.
5. Download these artifacts:
   - `Islamic-World-AI-v1.0.0-API36-PlayStore-AAB` (`app-release.aab`)
   - `Islamic-World-AI-v1.0.0-R8-Mapping` (`mapping.txt`)
   - `Islamic-World-AI-v1.0.0-Android-APK` (`app-debug.apk` for direct phone testing)

### Local Build Alternative (Android Studio — Node.js 24 & Java 21)
```bash
npm ci
VITE_API_BASE_URL="https://<your-live-domain>" npm run build
npx cap add android
npx cap sync android
node scripts/configure-android-release.mjs
cd android && ./gradlew bundleRelease
```

---

## Step 3: Minimal Permissions Audit
Declared in `scripts/configure-android-release.mjs`:
- `INTERNET` & `ACCESS_NETWORK_STATE` — Quran, Prayer Times & AI requests
- `ACCESS_COARSE_LOCATION` & `ACCESS_FINE_LOCATION` (foreground only, optional) — accurate prayer times, Qibla direction & nearby mosques
- `RECORD_AUDIO` (optional) — user-initiated Voice Input in Islamic AI chat
- `POST_NOTIFICATIONS` (optional) — prayer reminders on Android 13+
- `VIBRATE` (optional) — Tasbeeh haptic feedback

Explicitly stripped with `tools:node="remove"`: `AD_ID`, `ACCESS_BACKGROUND_LOCATION`, `CAMERA`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `READ_CONTACTS`, `READ_PHONE_STATE`.

---

## Step 4: Google Play Console Form Answers

### Data Safety Form
- **Does your app collect or share any required user data types?**
  - **Location (Approximate / Precise):** Optional, **Ephemeral** (sent to Aladhan/Overpass only to look up prayer times & mosques), **Not shared for ads**, **Encrypted in transit (HTTPS)**.
  - **Audio / Voice:** Optional, processed transiently for voice-to-text transcription when user taps Voice Input; **not stored**.
  - **User IDs / Email / Phone / Financial / Health / Contacts / Photos:** **None collected**.
- **Account Creation / Data Deletion:** No accounts created. Local data can be deleted instantly inside **Settings → Clear Local Data** or by uninstalling.
- **Advertising ID:** Not used (`AD_ID` stripped).

### Content Rating (IARC)
- Category: **Reference, News, or Educational** (or Lifestyle / Books & Reference)
- Violence, gambling, sexual content, drugs, profanity: **No**
- Unrestricted user-to-user messaging or social feeds: **No**
- Expected rating: **Everyone (E) / PEGI 3**

### Store Listing Draft Metadata
- **Title (≤ 30 chars):** `Islamic World AI`
- **Short Description (≤ 80 chars):**
  `Prayer times, accurate Qibla, Quran, Azkar, Zakat, Inheritance & AI guide.`
- **Full Description (summary points):**
  - Accurate prayer times & live True-North Qibla compass
  - Holy Quran reader with offline Surahs, translations & recitation
  - Multilingual Islamic AI assistant (Urdu, Arabic, English) with anti-fabrication rules
  - Tahajjud/Nafl planner, Qaza Namaz & Fasting tracker, Azkar & Tasbeeh
  - Hanafi Inheritance, Zakat/Fitr & Islamic Will PDF drafts
  - Adjustable Hijri Calendar (-5 to +5 days + custom date)
  - Global Font Manager with 15 bundled licensed offline fonts (including Mehr Nastaliq Web, IranNastaliq, Al Battar, Noto Nastaliq Urdu, Amiri & Scheherazade New), plus custom device font import, Dark/Light themes, RTL/LTR
- **Category:** Lifestyle (or Books & Reference)
- **Required Graphics:**
  - App icon: `512 × 512` PNG (ready at `public/pwa-512x512.png`)
  - Feature graphic: `1024 × 500` PNG (upload in Play Console)
  - Phone screenshots: at least **2** screenshots (`9:16` portrait recommended, captured from your device)

### Google Play Testing Requirement (Personal Developer Accounts)
For new personal Google Play accounts, Google requires running a **Closed Test with at least 12 opted-in testers for 14 continuous days** before applying for Production access.

### Optional: Play Store TWA (`assetlinks.json`)
If you ever wrap the live HTTPS web URL using Bubblewrap/PWABuilder instead of Capacitor, copy the real SHA-256 certificate fingerprint from **Play Console → Setup → App integrity** into `public/.well-known/assetlinks.json` (served automatically by `server.ts`).
