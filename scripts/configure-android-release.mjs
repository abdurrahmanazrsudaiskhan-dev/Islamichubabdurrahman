import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ANDROID_DIR = path.join(ROOT, 'android');
const APP_DIR = path.join(ANDROID_DIR, 'app');
const MAIN_DIR = path.join(APP_DIR, 'src', 'main');
const RES_DIR = path.join(MAIN_DIR, 'res');

const APP_ID = process.env.ANDROID_APP_ID || 'ai.islamicworld.app';
const APP_NAME = process.env.ANDROID_APP_NAME || 'Islamic World AI';
const VERSION_NAME = process.env.ANDROID_VERSION_NAME || '1.0.0';
const VERSION_CODE = Number(process.env.ANDROID_VERSION_CODE || 1);
const COMPILE_SDK = Number(process.env.ANDROID_COMPILE_SDK || 36);
const TARGET_SDK = Number(process.env.ANDROID_TARGET_SDK || 36);
const MIN_SDK = Number(process.env.ANDROID_MIN_SDK || 24);

if (!fs.existsSync(ANDROID_DIR)) {
  console.error('Missing ./android directory. Run "npx cap add android" first.');
  process.exit(1);
}

const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });
const writeFile = (filePath, content) => {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, 'utf8');
};

// 1) Update android/variables.gradle for Android 16 (API 36)
const variablesGradlePath = path.join(ANDROID_DIR, 'variables.gradle');
if (fs.existsSync(variablesGradlePath)) {
  let vars = fs.readFileSync(variablesGradlePath, 'utf8');
  vars = vars
    .replace(/minSdkVersion\s*=\s*\d+/g, `minSdkVersion = ${MIN_SDK}`)
    .replace(/compileSdkVersion\s*=\s*\d+/g, `compileSdkVersion = ${COMPILE_SDK}`)
    .replace(/targetSdkVersion\s*=\s*\d+/g, `targetSdkVersion = ${TARGET_SDK}`);
  fs.writeFileSync(variablesGradlePath, vars, 'utf8');
  console.log(`Updated variables.gradle -> minSdk=${MIN_SDK}, compileSdk=${COMPILE_SDK}, targetSdk=${TARGET_SDK}`);
}

// 2) Patch android/app/build.gradle: versionCode 1, versionName 1.0.0, API 36, R8, env-var release signing
const appGradlePath = path.join(APP_DIR, 'build.gradle');
if (fs.existsSync(appGradlePath)) {
  let gradle = fs.readFileSync(appGradlePath, 'utf8');
  gradle = gradle
    .replace(/applicationId\s+["'][^"']+["']/, `applicationId "${APP_ID}"`)
    .replace(/versionCode\s+\d+/, `versionCode ${VERSION_CODE}`)
    .replace(/versionName\s+["'][^"']+["']/, `versionName "${VERSION_NAME}"`);

  // Ensure release buildType enables R8 minification, shrinkResources, and conditional signingConfig
  const btMarker = 'buildTypes {';
  const btIndex = gradle.indexOf(btMarker);
  if (btIndex !== -1) {
    const releaseMatch = gradle.slice(btIndex).match(/\brelease\s*\{/);
    if (releaseMatch && releaseMatch.index !== undefined) {
      const start = btIndex + releaseMatch.index;
      const openBrace = gradle.indexOf('{', start);
      let depth = 0;
      let end = -1;
      for (let i = openBrace; i < gradle.length; i++) {
        if (gradle[i] === '{') depth++;
        else if (gradle[i] === '}') {
          depth--;
          if (depth === 0) {
            end = i + 1;
            break;
          }
        }
      }
      if (end !== -1) {
        const releaseReplacement = `release {
            if (System.getenv("ANDROID_KEYSTORE_PATH")) {
                signingConfig signingConfigs.release
            }
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }`;
        gradle = gradle.slice(0, start) + releaseReplacement + gradle.slice(end);
      }
    }
  }

  // Inject signingConfigs.release right before buildTypes { (idempotent)
  if (!gradle.includes('signingConfigs {')) {
    const signingBlock = `    signingConfigs {
        release {
            def ksPath = System.getenv("ANDROID_KEYSTORE_PATH")
            if (ksPath) {
                storeFile file(ksPath)
                storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias System.getenv("ANDROID_KEY_ALIAS")
                keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }

`;
    gradle = gradle.replace(/(\s*)buildTypes\s*\{/, `\n${signingBlock}$1buildTypes {`);
  }

  fs.writeFileSync(appGradlePath, gradle, 'utf8');
  console.log(`Updated app/build.gradle -> ${APP_ID} v${VERSION_NAME} (${VERSION_CODE})`);
}

// 3) Copy ProGuard / R8 keep rules
const proguardSrc = path.join(ROOT, 'android-config', 'proguard-rules.pro');
if (fs.existsSync(proguardSrc)) {
  fs.copyFileSync(proguardSrc, path.join(APP_DIR, 'proguard-rules.pro'));
  console.log('Copied android-config/proguard-rules.pro');
}

// 4) Write minimal-permission Google Play compliant AndroidManifest.xml
const manifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Strictly necessary network permissions for Quran API, Prayer API & AI assistant -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

    <!-- Optional foreground-only location for accurate prayer times, Qibla & nearby mosques -->
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />

    <!-- Optional microphone solely for user-initiated Voice Input in Islamic AI chat -->
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

    <!-- Optional notifications for prayer reminders (Android 13+) -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <!-- Optional gentle haptic feedback on Tasbeeh counter -->
    <uses-permission android:name="android.permission.VIBRATE" />

    <!-- Explicitly strip unnecessary permissions from transitive libraries -->
    <uses-permission android:name="com.google.android.gms.permission.AD_ID" tools:node="remove" />
    <uses-permission android:name="android.permission.ACCESS_BACKGROUND_LOCATION" tools:node="remove" />
    <uses-permission android:name="android.permission.CAMERA" tools:node="remove" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" tools:node="remove" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" tools:node="remove" />
    <uses-permission android:name="android.permission.READ_CONTACTS" tools:node="remove" />
    <uses-permission android:name="android.permission.READ_PHONE_STATE" tools:node="remove" />

    <!-- Mark hardware features optional so all phones/tablets can install from Google Play -->
    <uses-feature android:name="android.hardware.location.gps" android:required="false" />
    <uses-feature android:name="android.hardware.microphone" android:required="false" />
    <uses-feature android:name="android.hardware.sensor.compass" android:required="false" />

    <!-- Required on Android 11+ (API 30–36) so Speech Recognition and TextToSpeech services are visible -->
    <queries>
        <intent>
            <action android:name="android.speech.RecognitionService" />
        </intent>
        <intent>
            <action android:name="android.speech.action.RECOGNIZE_SPEECH" />
        </intent>
        <intent>
            <action android:name="android.intent.action.TTS_SERVICE" />
        </intent>
    </queries>

    <application
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:localeConfig="@xml/locales_config"
        android:usesCleartextTraffic="false"
        android:enableOnBackInvokedCallback="true"
        android:theme="@style/AppTheme">

        <activity
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation"
            android:name=".MainActivity"
            android:label="@string/title_activity_main"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:launchMode="singleTask"
            android:exported="true">

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>
    </application>
</manifest>
`;
writeFile(path.join(MAIN_DIR, 'AndroidManifest.xml'), manifestXml);
console.log('Wrote minimal-permission AndroidManifest.xml');

// 4b) Write MainActivity.java with native Android Speech-to-Text (runtime RECORD_AUDIO + RecognizerIntent)
//     and offline native TextToSpeech bridge (works reliably inside Capacitor WebView).
const appIdPath = APP_ID.replace(/\./g, '/');
const mainActivityJava = `package ${APP_ID};

import android.Manifest;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import java.util.ArrayList;
import java.util.Locale;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity implements TextToSpeech.OnInitListener {
    private TextToSpeech textToSpeech;
    private boolean ttsReady = false;
    private String pendingVoiceLang = "ur-PK";

    private ActivityResultLauncher<String> micPermissionLauncher;
    private ActivityResultLauncher<Intent> speechLauncher;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        micPermissionLauncher = registerForActivityResult(
            new ActivityResultContracts.RequestPermission(),
            granted -> {
                if (Boolean.TRUE.equals(granted)) {
                    launchSpeechRecognizer(pendingVoiceLang);
                } else {
                    dispatchJs("window.__islamicVoiceError && window.__islamicVoiceError('not-allowed')");
                }
            }
        );

        speechLauncher = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(),
            result -> {
                if (result.getResultCode() == RESULT_OK && result.getData() != null) {
                    ArrayList<String> matches = result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
                    if (matches != null && !matches.isEmpty() && matches.get(0) != null && !matches.get(0).trim().isEmpty()) {
                        String quoted = JSONObject.quote(matches.get(0).trim());
                        dispatchJs("window.__islamicVoiceResult && window.__islamicVoiceResult(" + quoted + ")");
                        return;
                    }
                }
                dispatchJs("window.__islamicVoiceError && window.__islamicVoiceError('no-speech')");
            }
        );

        super.onCreate(savedInstanceState);

        try {
            textToSpeech = new TextToSpeech(this, this);
        } catch (Exception ignored) {
            ttsReady = false;
        }

        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().addJavascriptInterface(new IslamicNativeBridge(), "IslamicNativeBridge");
        }
    }

    @Override
    public void onInit(int status) {
        if (status == TextToSpeech.SUCCESS && textToSpeech != null) {
            ttsReady = true;
            textToSpeech.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override
                public void onStart(String utteranceId) {}

                @Override
                public void onDone(String utteranceId) {
                    dispatchJs("window.__islamicTtsEnded && window.__islamicTtsEnded()");
                }

                @Override
                public void onError(String utteranceId) {
                    dispatchJs("window.__islamicTtsEnded && window.__islamicTtsEnded()");
                }
            });
        }
    }

    private void dispatchJs(String script) {
        runOnUiThread(() -> {
            if (this.bridge != null) {
                WebView webView = this.bridge.getWebView();
                if (webView != null) {
                    webView.evaluateJavascript(script, null);
                }
            }
        });
    }

    private void launchSpeechRecognizer(String langTag) {
        String safeLang = (langTag != null && !langTag.trim().isEmpty()) ? langTag.trim() : "ur-PK";
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, safeLang);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, safeLang);
        intent.putExtra(RecognizerIntent.EXTRA_ONLY_RETURN_LANGUAGE_PREFERENCE, false);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);

        if (safeLang.startsWith("ur")) {
            intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "اپنا سوال بولیں...");
        } else if (safeLang.startsWith("ar")) {
            intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "تحدث بسؤالك الآن...");
        } else {
            intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak your Islamic question...");
        }

        try {
            speechLauncher.launch(intent);
        } catch (ActivityNotFoundException e) {
            dispatchJs("window.__islamicVoiceError && window.__islamicVoiceError('unavailable')");
        } catch (Exception e) {
            dispatchJs("window.__islamicVoiceError && window.__islamicVoiceError('error')");
        }
    }

    private Locale resolveLocale(String langTag) {
        if (langTag == null) return Locale.US;
        String lower = langTag.toLowerCase(Locale.ROOT);
        if (lower.startsWith("ur")) return Locale.forLanguageTag("ur-PK");
        if (lower.startsWith("ar")) return Locale.forLanguageTag("ar-SA");
        return Locale.US;
    }

    @Override
    public void onDestroy() {
        if (textToSpeech != null) {
            textToSpeech.stop();
            textToSpeech.shutdown();
            textToSpeech = null;
        }
        super.onDestroy();
    }

    public class IslamicNativeBridge {
        @JavascriptInterface
        public boolean isAvailable() {
            return true;
        }

        @JavascriptInterface
        public void startVoiceInput(String langTag) {
            pendingVoiceLang = (langTag != null && !langTag.trim().isEmpty()) ? langTag.trim() : "ur-PK";
            runOnUiThread(() -> {
                if (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO)
                    == PackageManager.PERMISSION_GRANTED) {
                    launchSpeechRecognizer(pendingVoiceLang);
                } else {
                    micPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO);
                }
            });
        }

        @JavascriptInterface
        public boolean speak(String text, String langTag) {
            if (!ttsReady || textToSpeech == null || text == null || text.trim().isEmpty()) {
                return false;
            }
            String trimmed = text.trim();
            if (trimmed.length() > 3800) {
                trimmed = trimmed.substring(0, 3800);
            }
            final String finalText = trimmed;
            final Locale preferred = resolveLocale(langTag);
            runOnUiThread(() -> {
                try {
                    int langResult = textToSpeech.setLanguage(preferred);
                    if (langResult == TextToSpeech.LANG_MISSING_DATA || langResult == TextToSpeech.LANG_NOT_SUPPORTED) {
                        if ("ur".equals(preferred.getLanguage())) {
                            int fallbackHi = textToSpeech.setLanguage(Locale.forLanguageTag("hi-IN"));
                            if (fallbackHi == TextToSpeech.LANG_MISSING_DATA || fallbackHi == TextToSpeech.LANG_NOT_SUPPORTED) {
                                textToSpeech.setLanguage(Locale.forLanguageTag("ar-SA"));
                            }
                        } else {
                            textToSpeech.setLanguage(Locale.US);
                        }
                    }
                    textToSpeech.setSpeechRate(0.95f);
                    textToSpeech.speak(finalText, TextToSpeech.QUEUE_FLUSH, null, "islamic_ai_tts");
                } catch (Exception e) {
                    dispatchJs("window.__islamicTtsEnded && window.__islamicTtsEnded()");
                }
            });
            return true;
        }

        @JavascriptInterface
        public void stopSpeak() {
            runOnUiThread(() -> {
                if (textToSpeech != null) {
                    textToSpeech.stop();
                }
            });
        }
    }
}
`;
writeFile(path.join(MAIN_DIR, 'java', appIdPath, 'MainActivity.java'), mainActivityJava);
console.log(`Wrote native voice & TTS MainActivity.java for ${APP_ID}`);

// 5) Write branding resources: colors.xml, ic_launcher_background.xml (single source of truth), strings.xml, styles.xml
// Note: Capacitor 8 template ships res/values/ic_launcher_background.xml — updating it directly (instead of
// duplicating ic_launcher_background in colors.xml) prevents AAPT2 "[color/ic_launcher_background] Duplicate resources".
writeFile(
  path.join(RES_DIR, 'values', 'colors.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="colorPrimary">#064E3B</color>
    <color name="colorPrimaryDark">#04241B</color>
    <color name="colorAccent">#C89B3C</color>
    <color name="splash_background">#061210</color>
</resources>
`,
);

writeFile(
  path.join(RES_DIR, 'values', 'ic_launcher_background.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#064E3B</color>
</resources>
`,
);

writeFile(
  path.join(RES_DIR, 'values', 'strings.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${APP_NAME}</string>
    <string name="title_activity_main">${APP_NAME}</string>
    <string name="package_name">${APP_ID}</string>
    <string name="custom_url_scheme">${APP_ID}</string>
</resources>
`,
);

// Localized Android launcher labels & per-app language list (English, Urdu, Arabic)
writeFile(
  path.join(RES_DIR, 'xml', 'locales_config.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<locale-config xmlns:android="http://schemas.android.com/apk/res/android">
    <locale android:name="en" />
    <locale android:name="ur" />
    <locale android:name="ar" />
</locale-config>
`,
);

writeFile(
  path.join(RES_DIR, 'values-ur', 'strings.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">عالمِ اسلام AI</string>
    <string name="title_activity_main">عالمِ اسلام AI</string>
</resources>
`,
);

writeFile(
  path.join(RES_DIR, 'values-ar', 'strings.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">عالم الإسلام AI</string>
    <string name="title_activity_main">عالم الإسلام AI</string>
</resources>
`,
);

writeFile(
  path.join(RES_DIR, 'values', 'styles.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="colorPrimary">@color/colorPrimary</item>
        <item name="colorPrimaryDark">@color/colorPrimaryDark</item>
        <item name="colorAccent">@color/colorAccent</item>
        <item name="android:windowBackground">@color/splash_background</item>
        <item name="android:statusBarColor">@color/colorPrimary</item>
        <item name="android:navigationBarColor">@color/splash_background</item>
    </style>

    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="windowActionBar">false</item>
        <item name="windowNoTitle">true</item>
        <item name="android:background">@null</item>
    </style>

    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash_screen</item>
        <item name="windowSplashScreenBackground">@color/splash_background</item>
        <item name="windowSplashScreenAnimatedIcon">@drawable/ic_splash_logo</item>
        <item name="postSplashScreenTheme">@style/AppTheme</item>
    </style>
</resources>
`,
);

// 6) Adaptive icon XMLs + splash screen drawable
writeFile(
  path.join(RES_DIR, 'mipmap-anydpi-v26', 'ic_launcher.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
    <monochrome android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`,
);

writeFile(
  path.join(RES_DIR, 'mipmap-anydpi-v26', 'ic_launcher_round.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
    <monochrome android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`,
);

writeFile(
  path.join(RES_DIR, 'drawable', 'splash_screen.xml'),
  `<?xml version="1.0" encoding="utf-8"?>
<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:drawable="@color/splash_background" />
    <item
        android:width="180dp"
        android:height="180dp"
        android:gravity="center"
        android:drawable="@drawable/ic_splash_logo" />
</layer-list>
`,
);

// 7) Copy genuine RGBA PNG launcher & splash assets into Android res directories
const iconAny = path.join(ROOT, 'public', 'pwa-512x512.png');
const iconMaskable = path.join(ROOT, 'public', 'pwa-maskable-512x512.png');
const densities = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'];

if (fs.existsSync(iconAny) && fs.existsSync(iconMaskable)) {
  for (const d of densities) {
    const target = path.join(RES_DIR, `mipmap-${d}`);
    ensureDir(target);
    fs.copyFileSync(iconAny, path.join(target, 'ic_launcher.png'));
    fs.copyFileSync(iconMaskable, path.join(target, 'ic_launcher_round.png'));
    fs.copyFileSync(iconMaskable, path.join(target, 'ic_launcher_foreground.png'));
  }
  ensureDir(path.join(RES_DIR, 'drawable'));
  fs.copyFileSync(iconMaskable, path.join(RES_DIR, 'drawable', 'ic_splash_logo.png'));
  console.log('Copied launcher icons & Android 12+ splash emblem into Android resources.');
}

// 8) Verify zero duplicate resource names inside res/values/*.xml (prevents AAPT2 merge errors)
const valuesDir = path.join(RES_DIR, 'values');
if (fs.existsSync(valuesDir)) {
  const seen = new Map();
  const duplicates = [];
  for (const file of fs.readdirSync(valuesDir).filter((f) => f.endsWith('.xml'))) {
    const xml = fs.readFileSync(path.join(valuesDir, file), 'utf8');
    const regex = /<(color|string|style|dimen|bool|integer|array)\s+name="([^"]+)"/g;
    let m;
    while ((m = regex.exec(xml)) !== null) {
      const key = `${m[1]}/${m[2]}`;
      if (seen.has(key)) {
        duplicates.push(`${key}: ${seen.get(key)} & ${file}`);
      } else {
        seen.set(key, file);
      }
    }
  }
  if (duplicates.length > 0) {
    console.error('Duplicate Android resources detected:\n' + duplicates.join('\n'));
    process.exit(1);
  }
  console.log(`Resource audit passed: ${seen.size} unique values resources, 0 duplicates.`);
}

console.log('Android 16 (API 36) Google Play Store configuration complete.');
