# ProGuard / R8 rules for Islamic World AI (Capacitor Android Release)

# Preserve Capacitor JavaScript bridge & plugins
-keep class com.getcapacitor.** { *; }
-keep interface com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Preserve line numbers for readable Google Play Console crash stack traces
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# Preserve WebView & AndroidX annotations
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod
-keep class androidx.core.splashscreen.** { *; }
-keep class androidx.webkit.** { *; }

# Preserve native voice & TTS JavaScript bridge in MainActivity
-keep class ai.islamicworld.app.MainActivity { *; }
-keep class ai.islamicworld.app.MainActivity$IslamicNativeBridge { *; }

