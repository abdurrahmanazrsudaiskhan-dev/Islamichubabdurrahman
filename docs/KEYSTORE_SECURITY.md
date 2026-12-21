# Secure Upload Keystore & Google Play App Signing Guide

> **Security Rule:** NEVER commit `.jks`, `.keystore`, `keystore.properties`, or signing passwords into Git or share them publicly. They are already excluded via `.gitignore`.

## 1. Generate Your Upload Keystore (Run Locally Once)
Requires Java JDK 17+ (`keytool`):

```bash
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore upload-keystore.jks \
  -alias islamic-world-upload \
  -keyalg RSA \
  -keysize 4096 \
  -validity 10000
```

Enter a strong password when prompted and save:
- `upload-keystore.jks`
- Store password
- Key alias (`islamic-world-upload`)
- Key password

Store **two encrypted offline backups** (e.g., password manager + encrypted USB drive).

## 2. Base64-Encode for GitHub Actions Signing
Run on **macOS / Linux**:
```bash
base64 -w 0 upload-keystore.jks > upload-keystore.base64.txt
```
(On macOS if `-w` is unavailable: `base64 -i upload-keystore.jks | tr -d '\n' > upload-keystore.base64.txt`)

Run on **Windows PowerShell**:
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload-keystore.jks")) | Set-Content upload-keystore.base64.txt
```

Delete `upload-keystore.base64.txt` immediately after copying its contents into GitHub Secrets!

## 3. Add GitHub Repository Secrets
Open your GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret Name | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Contents of `upload-keystore.base64.txt` |
| `ANDROID_KEYSTORE_PASSWORD` | Your keystore password |
| `ANDROID_KEY_ALIAS` | `islamic-world-upload` |
| `ANDROID_KEY_PASSWORD` | Your key password |

*(Optional Repository Variable under **Variables** tab)*:
- `VITE_API_BASE_URL`: Your live HTTPS server URL (without trailing slash) so AI Chat & Translator work inside the standalone Android app.

## 4. Enable Google Play App Signing
1. Open **Google Play Console** → Create App (`Islamic World AI`, package `ai.islamicworld.app`).
2. Go to **Setup → App integrity → App signing**.
3. Keep **Google Play App Signing** enabled (default for all new apps).
   - Google holds and protects your final **App signing key**.
   - Your `upload-keystore.jks` is used **only as your upload key** — if it is ever lost or rotated, you can submit a reset request to Google Play Support without losing your users!
4. Run the GitHub Actions workflow **Build Android APK & Signed Play Store AAB (API 36)**.
5. Download **`Islamic-World-AI-v1.0.0-API36-PlayStore-AAB`** (`app-release.aab`) and upload it to **Internal Testing / Closed Testing / Production** in Play Console.
6. Also download **`Islamic-World-AI-v1.0.0-R8-Mapping`** (`mapping.txt`) and upload it to the release's **App Bundle Explorer → Deobfuscation file** so crash reports stay readable.
