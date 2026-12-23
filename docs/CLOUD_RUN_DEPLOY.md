# Google Cloud Run Deployment Guide — Islamic World AI Backend

Your project already includes a complete, secure Node.js + Express + Gemini API backend in `server.ts`.
It serves:
- `GET /api/health` — confirms the service is online and whether `GEMINI_API_KEY` is configured (never returns the key)
- `POST /api/ai/chat` — Islamic AI Assistant (Hanafi Fiqh, Comparative Fiqh, Research, Khutbah, Article, Speech, Shamela) in Urdu, Arabic, and English
- `POST /api/ai/translate` — scholarly Arabic ↔ Urdu ↔ English translation
- `POST /api/ai/transcribe` — fallback voice transcription for devices without speech services

The Android APK (`ai.islamicworld.app`) must connect to a **live HTTPS deployment** of this backend via `VITE_API_BASE_URL`. Temporary AI Studio preview URLs (`ais-dev-*` / `ais-pre-*`) require login and return HTML instead of JSON, so they cannot be used inside a standalone APK. Never put `GEMINI_API_KEY` inside the Android app, frontend code, or GitHub Actions variables.

---

## Option 1: Deploy to Google Cloud Run (Recommended)

You can run these commands inside **Google Cloud Shell** (free in your browser at `https://shell.cloud.google.com`) or locally with the `gcloud` CLI installed.

### 1. Select your Google Cloud Project & enable required APIs
```bash
gcloud config set project YOUR_GCP_PROJECT_ID
gcloud services enable run.googleapis.com cloudbuild.googleapis.com secretmanager.googleapis.com artifactregistry.googleapis.com
```

### 2. Clone your GitHub repository
```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME
```

### 3. Store `GEMINI_API_KEY` securely in Secret Manager
Get a Gemini API key from **Google AI Studio → Get API key** (`https://aistudio.google.com/apikey`), then store it securely:
```bash
printf '%s' 'YOUR_GEMINI_API_KEY' | gcloud secrets create GEMINI_API_KEY --data-file=-
```
*(If the secret already exists, update it with `printf '%s' 'YOUR_GEMINI_API_KEY' | gcloud secrets versions add GEMINI_API_KEY --data-file=-`.)*

Grant Cloud Run's default compute service account permission to read the secret:
```bash
PROJECT_NUMBER=$(gcloud projects describe $(gcloud config get-value project) --format='value(projectNumber)')
gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

### 4. Deploy from source using the included `Dockerfile`
```bash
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
At the end, Cloud Run prints your real HTTPS **Service URL**, for example:
`https://islamic-world-ai-api-xxxxxxxxxx-as.a.run.app`

*(Copy the exact URL printed by Cloud Run — no trailing slash.)*

### 5. Verify the live backend & Android CORS origin
Replace `YOUR_CLOUD_RUN_URL` with the real URL from step 4:
```bash
# 1) Health check (must return ok: true and hasGeminiKey: true)
curl -sS "YOUR_CLOUD_RUN_URL/api/health"

# 2) Simulate Android APK Origin header & test real Gemini response
curl -sS -X POST "YOUR_CLOUD_RUN_URL/api/ai/chat" \
  -H "Content-Type: application/json" \
  -H "Origin: https://app.islamicworld.ai" \
  -d '{"message":"السلام علیکم، نماز کے کتنے فرائض ہیں؟","language":"ur","mode":"hanafi","madhab":"Hanafi","history":[]}'
```
You should receive a JSON response containing `"reply": "..."` (never HTML or an error).

---

## Option 2: Connect the Android APK Build in GitHub Actions

1. Open your GitHub repository → **Settings** → **Secrets and variables** → **Actions** → **Variables** tab *(NOT Secrets — `VITE_API_BASE_URL` is a public backend URL, not a secret)*.
2. Click **New repository variable**:
   - **Name**: `VITE_API_BASE_URL`
   - **Value**: your exact Cloud Run HTTPS URL (no trailing slash, e.g., the URL printed in step 4 above).
3. Go to **Actions** → **Build Android APK & Signed Play Store AAB (API 36)** → **Run workflow**.
4. Confirm in the build logs that the health check prints `{"ok":true,...,"hasGeminiKey":true}`.
5. Download the fresh **Islamic-World-AI-v1.0.0-Android-APK** artifact, install it on your phone, and test Islamic AI Chat in Urdu, Arabic, and English.

---

## Security Notes
- `GEMINI_API_KEY` lives exclusively in Cloud Run / Secret Manager — never in `VITE_*` variables or the Android APK.
- Android blocks cleartext HTTP (`usesCleartextTraffic="false"`), so `VITE_API_BASE_URL` must use `https://`.
- CORS on `/api/*` restricts browser/WebView origins to `https://app.islamicworld.ai`, `capacitor://`, `ionic://`, `localhost`, `https://*.run.app`, and any comma-separated HTTPS origins configured in `ALLOWED_ORIGINS`.
- A per-IP rate limit (20 requests/minute) with `Retry-After` headers protects your Gemini quota on `/api/ai/*`.
- Note on Cloud Run billing: Google Cloud Run requires a linked billing account on your GCP project to deploy public services, though its free tier covers low/moderate usage when `--min-instances 0` is used.
