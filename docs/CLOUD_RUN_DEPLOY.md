# Backend Deployment Guide (Mobile-Friendly) — Islamic World AI

Your project includes a complete, secure Node.js + Express + Gemini API backend in `server.ts` and a ready `Dockerfile`.
It serves:
- `GET /api/health` — confirms the service is online and whether `GEMINI_API_KEY` is configured (never exposes the key)
- `POST /api/ai/chat` — Islamic AI Assistant (General Q&A, Hanafi Fiqh, Comparative Fiqh, Research, Article, Khutbah, Speech, Translator, Classical Books) in Urdu, Arabic, and English
- `POST /api/ai/translate` — scholarly Arabic ↔ Urdu ↔ English translation
- `POST /api/ai/transcribe` — fallback voice transcription

The standalone Android APK (`ai.islamicworld.app`) must connect to a **public HTTPS deployment** of this backend via the GitHub Actions variable `VITE_API_BASE_URL`. Temporary AI Studio preview URLs (`ais-dev-*` / `ais-pre-*`) require login and return HTML instead of JSON, so they cannot be used by the Android APK. Never put `GEMINI_API_KEY` in the Android app, frontend code, or GitHub Actions variables.

---

## Easiest Method on a Mobile Phone: Deploy on Render (No Terminal Needed)

1. Push/sync this project to your GitHub repository (use the **GitHub** button in AI Studio).
2. On your phone browser, open **`https://dashboard.render.com`** and sign in with GitHub.
3. Tap **New + → Blueprint**.
4. Select your Islamic World AI GitHub repository (`render.yaml` is already included and auto-detected).
5. Render will ask only for **`GEMINI_API_KEY`** — get your key from **`https://aistudio.google.com/apikey`** and paste it securely into that secret field (`NODE_ENV`, `PORT`, and `GEMINI_MODEL=gemini-3.5-flash-lite` are already preconfigured).
6. Tap **Apply / Create** and wait 2–4 minutes for the deploy to finish. *(Note: Render's free plan sleeps after 15 minutes of inactivity, so the very first request after idle takes ~30–50 seconds to wake up.)*
7. Copy your live HTTPS URL at the top of the Render service page (it looks like `https://<your-service>.onrender.com`, with **no trailing slash**).
8. Open `<your-service-url>/api/health` in your phone browser and confirm it shows `"ok":true` and `"hasGeminiKey":true`.

---

## Alternative: Deploy to Google Cloud Run (Free-Tier Eligible)

*(Note: Google Cloud Run has a generous free tier when scaled to zero with `--min-instances 0`, though Google Cloud requires linking a billing account to enable Cloud Run / Secret Manager. If you want a free tier without adding a billing card, use the Render Blueprint option above.)*

Run these commands inside **Google Cloud Shell** (`https://shell.cloud.google.com`) on your phone browser:

```bash
gcloud config set project YOUR_GCP_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com secretmanager.googleapis.com artifactregistry.googleapis.com

git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME

printf '%s' 'YOUR_GEMINI_API_KEY' | gcloud secrets create GEMINI_API_KEY --data-file=-

PROJECT_NUMBER=$(gcloud projects describe $(gcloud config get-value project) --format='value(projectNumber)')
gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"

gcloud run deploy islamic-world-ai-api \
  --source . \
  --region asia-southeast1 \
  --platform managed \
  --allow-unauthenticated \
  --min-instances 0 \
  --max-instances 5 \
  --memory 512Mi \
  --set-env-vars GEMINI_MODEL=gemini-3.5-flash-lite \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```

Copy the exact HTTPS Service URL printed by Cloud Run (no trailing slash).

---

## Connect Your Android APK on GitHub (Mobile Browser)

1. Open your repository on **`https://github.com`**.
2. Tap **Settings** → **Secrets and variables** → **Actions**.
3. Switch to the **Variables** tab *(NOT Secrets — `VITE_API_BASE_URL` is a public HTTPS URL, never your API key)*.
4. Tap **New repository variable**:
   - **Name**: `VITE_API_BASE_URL`
   - **Value**: your exact live HTTPS backend URL (no trailing slash, no `/api` at the end)
5. Tap **Actions** → **Build Android APK & Signed Play Store AAB (API 36)** → **Run workflow**.
6. Wait for the build to complete (green checkmark confirms `/api/health` returned `hasGeminiKey: true`).
7. Download **Islamic-World-AI-v1.0.0-Android-APK**, install it on your phone, and test AI Chat in Urdu, Arabic, and English.

---

## Security Notes
- `GEMINI_API_KEY` stays strictly on the backend server (Render Environment or Cloud Run Secret Manager) — never inside the Android APK or `VITE_*` variables.
- Android blocks cleartext HTTP (`usesCleartextTraffic="false"`), so `VITE_API_BASE_URL` must use `https://`.
- CORS allows only `https://app.islamicworld.ai`, `capacitor://localhost`, `capacitor://app.islamicworld.ai`, `ionic://localhost`, `localhost`, and any comma-separated HTTPS origins explicitly added in `ALLOWED_ORIGINS`.
- Per-IP rate limiting (20 requests/minute with `Retry-After` headers) protects your Gemini quota.
