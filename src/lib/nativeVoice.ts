import type { Language } from '../types/app';

export interface IslamicNativeBridgeApi {
  isAvailable?: () => boolean;
  startVoiceInput?: (langTag: string) => void;
  speak?: (text: string, langTag: string) => boolean;
  stopSpeak?: () => void;
}

type VoiceWindow = Window & {
  IslamicNativeBridge?: IslamicNativeBridgeApi;
  __islamicVoiceResult?: (text: string) => void;
  __islamicVoiceError?: (code: string) => void;
  __islamicTtsEnded?: () => void;
};

export function langToBcp47(lang: Language): string {
  return lang === 'ur' ? 'ur-PK' : lang === 'ar' ? 'ar-SA' : 'en-US';
}

export function getNativeVoiceBridge(): IslamicNativeBridgeApi | null {
  if (typeof window === 'undefined') return null;
  const bridge = (window as VoiceWindow).IslamicNativeBridge;
  return bridge && typeof bridge === 'object' ? bridge : null;
}

export function getVoiceWindow(): VoiceWindow | null {
  if (typeof window === 'undefined') return null;
  return window as VoiceWindow;
}

/**
 * Speaks text using the native Android TextToSpeech bridge when inside the APK
 * (offline-ready, reliable Urdu/Arabic/English), falling back to Web SpeechSynthesis.
 */
export function speakTextCrossPlatform(
  text: string,
  lang: Language,
  onEnd?: () => void,
): { started: boolean; usedNative: boolean } {
  const cleanText = text.replace(/[#*_>`]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleanText) return { started: false, usedNative: false };

  const bcp47 = langToBcp47(lang);
  const bridge = getNativeVoiceBridge();
  const win = getVoiceWindow();

  if (bridge && typeof bridge.speak === 'function' && win) {
    win.__islamicTtsEnded = () => {
      onEnd?.();
    };
    const ok = bridge.speak(cleanText, bcp47);
    if (ok) {
      return { started: true, usedNative: true };
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const targetCode = lang === 'ur' ? 'ur' : lang === 'ar' ? 'ar' : 'en';
    utterance.lang = bcp47;
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const matched =
      voices.find((v) => v.lang.toLowerCase().startsWith(targetCode)) ||
      (targetCode === 'ur'
        ? voices.find((v) => v.lang.toLowerCase().startsWith('ar') || v.lang.toLowerCase().startsWith('hi'))
        : undefined);
    if (matched) utterance.voice = matched;

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return { started: true, usedNative: false };
  }

  return { started: false, usedNative: false };
}

export function stopSpeakingCrossPlatform(): void {
  const bridge = getNativeVoiceBridge();
  if (bridge && typeof bridge.stopSpeak === 'function') {
    bridge.stopSpeak();
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
