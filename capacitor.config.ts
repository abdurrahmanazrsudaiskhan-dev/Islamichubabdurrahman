// Capacitor configuration for packaging Islamic World AI as a Google Play Store Android App Bundle (.aab)
// Target: Android 16 (API 36) | Min: Android 7.0 (API 24) | Version: 1.0.0 (code 1)
// Automated signed build: GitHub Actions -> .github/workflows/android-apk.yml
const config = {
  appId: 'ai.islamicworld.app',
  appName: 'Islamic World AI',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    hostname: 'app.islamicworld.ai',
    cleartext: false,
  },
  android: {
    backgroundColor: '#061210',
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
    captureInput: true,
    minWebViewVersion: 60,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: '#061210',
      androidSplashResourceName: 'splash_screen',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#064E3B',
      overlaysWebView: false,
    },
  },
};

export default config;
