import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  History,
  Loader2,
  Mic,
  MicOff,
  Plus,
  Send,
  Share2,
  Square,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { AIMode, ChatMessage, ChatThread, Language, Madhab } from '../../types/app';
import {
  ApiError,
  type ApiErrorCode,
  getApiBaseUrl,
  isApiBaseConfigured,
  postApiJson,
  saveApiBaseUrl,
  testApiHealth,
} from '../../lib/apiBase';
import {
  getNativeVoiceBridge,
  getVoiceWindow,
  langToBcp47,
  speakTextCrossPlatform,
  stopSpeakingCrossPlatform,
} from '../../lib/nativeVoice';
import { TRANSLATIONS } from '../../i18n/translations';
import { readStorage, writeStorage } from '../../lib/storage';

interface Props {
  language: Language;
  madhab: Madhab;
  initialPrompt?: { text: string; mode?: AIMode } | null;
  onClearInitialPrompt?: () => void;
}

const MODE_KEYS: AIMode[] = [
  'general',
  'hanafi',
  'comparative',
  'research',
  'article',
  'khutbah',
  'speech',
  'translate',
  'shamela',
];

const QUICK_PROMPTS: Record<Language, { label: string; mode: AIMode; text: string }[]> = {
  en: [
    {
      label: 'Virtues of Tahajjud',
      mode: 'general',
      text: 'Explain the virtues and method of Tahajjud prayer with verified Quran and Sahih Hadith references.',
    },
    {
      label: 'Hanafi Witr Ruling',
      mode: 'hanafi',
      text: 'What is the ruling and method of Witr prayer according to Hanafi jurisprudence with classical references?',
    },
    {
      label: 'Friday Arabic Khutbah',
      mode: 'khutbah',
      text: 'Prepare a concise, authentic Arabic Friday Khutbah on gratitude (Shukr) with brief English meaning.',
    },
    {
      label: 'Nisab Comparison',
      mode: 'comparative',
      text: 'Compare gold vs silver Nisab in Zakat across the four Sunni schools of Fiqh.',
    },
  ],
  ur: [
    {
      label: 'نمازِ تہجد کی فضیلت',
      mode: 'general',
      text: 'نمازِ تہجد کی فضیلت، وقت اور مسنون طریقہ مستند قرآن و حدیث کے حوالوں کے ساتھ بیان کریں۔',
    },
    {
      label: 'فقہ حنفی میں وتر',
      mode: 'hanafi',
      text: 'فقہ حنفی کے مطابق نمازِ وتر کا حکم اور طریقہ مستند کتب کے حوالوں سے واضح کریں۔',
    },
    {
      label: 'خطبہ جمعہ (صبر و شکر)',
      mode: 'khutbah',
      text: 'صبر اور شکر کے موضوع پر مستند عربی خطبہ جمعہ اردو خلاصہ کے ساتھ تحریر کریں۔',
    },
    {
      label: 'صحیح بخاری کا تعارف',
      mode: 'shamela',
      text: 'صحیح البخاری کا علمی مقام، شرائطِ صحت اور مطالعہ کا طریقہ بیان کریں۔',
    },
  ],
  ar: [
    {
      label: 'فضل قيام الليل',
      mode: 'general',
      text: 'اشرح فضل صلاة التهجد ووقتها وصفتها مع الأدلة الصحيحة من القرآن والسنة.',
    },
    {
      label: 'الوتر في الفقه الحنفي',
      mode: 'hanafi',
      text: 'ما حكم صلاة الوتر وكيفيتها في المذهب الحنفي مع ذكر المصادر المعتمدة؟',
    },
    {
      label: 'خطبة جمعة عن الصبر',
      mode: 'khutbah',
      text: 'أعد خطبة جمعة بليغة وموثقة عن الصبر والشكر تتضمن آيات وأحاديث صحيحة.',
    },
    {
      label: 'المذاهب الأربعة في الزكاة',
      mode: 'comparative',
      text: 'قارن بين آراء المذاهب الأربعة في نصاب الزكاة بين الذهب والفضة بإيجاز موثق.',
    },
  ],
};

function renderSafeMarkdown(text: string, msgLang: Language) {
  const lines = text.split('\n');
  const isRtl = msgLang === 'ur' || msgLang === 'ar';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className={`space-y-2 text-[14.5px] leading-relaxed break-words ${
        msgLang === 'ur' ? 'font-urdu text-[15.5px]' : msgLang === 'ar' ? 'font-arabic text-[15.5px]' : ''
      }`}
    >
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('### ')) {
          return (
            <h4 key={idx} className="font-semibold text-emerald-800 dark:text-[#E5C267] pt-1">
              {line.slice(4)}
            </h4>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h3 key={idx} className="text-base font-semibold text-[#0F241D] dark:text-white pt-1.5">
              {line.slice(3)}
            </h3>
          );
        }
        if (line.startsWith('# ')) {
          return (
            <h3 key={idx} className="text-base font-bold text-[#0F241D] dark:text-white pt-2">
              {line.slice(2)}
            </h3>
          );
        }
        if (line.startsWith('> ')) {
          return (
            <blockquote
              key={idx}
              className="rounded-xl bg-emerald-500/8 dark:bg-emerald-400/10 border border-emerald-700/15 dark:border-[#C89B3C]/20 px-3.5 py-2.5 text-[#0F241D] dark:text-emerald-50 font-arabic"
            >
              {formatInlineBold(line.slice(2))}
            </blockquote>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ') || /^\d+\.\s/.test(line)) {
          const content = line.replace(/^([-*]|\d+\.)\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2">
              <span className="text-[#C89B3C] font-semibold mt-0.5 shrink-0">•</span>
              <span className="flex-1">{formatInlineBold(content)}</span>
            </div>
          );
        }
        return <p key={idx}>{formatInlineBold(line)}</p>;
      })}
    </div>
  );
}

function formatInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#0F241D] dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function makeId() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const IslamicAIChat: React.FC<Props> = ({
  language,
  madhab,
  initialPrompt,
  onClearInitialPrompt,
}) => {
  const t = TRANSLATIONS[language];
  const [threads, setThreads] = useState<ChatThread[]>(() =>
    readStorage<ChatThread[]>('ai_threads', []),
  );
  const [activeThreadId, setActiveThreadId] = useState<string | null>(() => {
    const saved = readStorage<ChatThread[]>('ai_threads', []);
    return saved[0]?.id || null;
  });
  const [chatLang, setChatLang] = useState<Language>(language);
  const [mode, setMode] = useState<AIMode>('general');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<ApiErrorCode | null>(null);
  const [lastFailedRequest, setLastFailedRequest] = useState<{
    text: string;
    mode: AIMode;
    threadId: string;
    history: { role: 'user' | 'assistant'; content: string }[];
  } | null>(null);
  const [showSidebarPanel, setShowSidebarPanel] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'history' | 'bookmarks'>('history');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [serverUrlInput, setServerUrlInput] = useState<string>(() => getApiBaseUrl());
  const [serverConfigured, setServerConfigured] = useState<boolean>(() => isApiBaseConfigured());
  const [testingServer, setTestingServer] = useState(false);
  const [serverTestMsg, setServerTestMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const requestAbortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setChatLang(language);
  }, [language]);

  useEffect(() => {
    writeStorage('ai_threads', threads);
  }, [threads]);

  useEffect(() => {
    if (initialPrompt?.text) {
      if (initialPrompt.mode) setMode(initialPrompt.mode);
      setInput(initialPrompt.text);
      onClearInitialPrompt?.();
    }
  }, [initialPrompt, onClearInitialPrompt]);

  const activeThread = useMemo(
    () => threads.find((th) => th.id === activeThreadId) || null,
    [threads, activeThreadId],
  );

  const bookmarkedMessages = useMemo(
    () =>
      threads.flatMap((th) =>
        th.messages
          .filter((m) => m.bookmarked && m.role === 'assistant')
          .map((m) => ({ ...m, threadTitle: th.title, threadId: th.id })),
      ),
    [threads],
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length, loading]);

  useEffect(() => {
    return () => {
      requestAbortRef.current?.abort();
      recognitionRef.current?.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      stopSpeakingCrossPlatform();
      const vw = getVoiceWindow();
      if (vw) {
        delete vw.__islamicVoiceResult;
        delete vw.__islamicVoiceError;
        delete vw.__islamicTtsEnded;
      }
    };
  }, []);

  const createNewChat = () => {
    setActiveThreadId(null);
    setErrorMsg(null);
    setErrorCode(null);
    setLastFailedRequest(null);
    setShowSidebarPanel(false);
  };

  const deleteThread = (id: string) => {
    setThreads((prev) => prev.filter((th) => th.id !== id));
    if (activeThreadId === id) setActiveThreadId(null);
  };

  const toggleBookmark = (msgId: string) => {
    setThreads((prev) =>
      prev.map((th) => ({
        ...th,
        messages: th.messages.map((m) =>
          m.id === msgId ? { ...m, bookmarked: !m.bookmarked } : m,
        ),
      })),
    );
  };

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleShare = async (msg: ChatMessage) => {
    const shareText = `${msg.content}\n\n— Islamic World AI (عالمِ اسلام AI)`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Islamic World AI', text: shareText });
        return;
      } catch {
        // user cancelled or unavailable
      }
    }
    await handleCopy(msg);
  };

  const getVoiceText = (
    kind: 'not-allowed' | 'no-speech' | 'unavailable' | 'tts-unavailable' | 'mic-error' | 'transcribe-failed',
    lang: Language,
  ) => {
    const map: Record<typeof kind, Record<Language, string>> = {
      'not-allowed': {
        ur: 'مائکروفون کی اجازت نہیں ملی۔ براہِ کرم فون سیٹنگز → ایپس → Islamic World AI → Permissions میں Microphone کی اجازت دیں۔',
        ar: 'تم رفض إذن الميكروفون. يرجى تفعيل إذن الميكروفون للتطبيق من إعدادات الهاتف.',
        en: 'Microphone permission was denied. Please allow Microphone permission in App Settings.',
      },
      'no-speech': {
        ur: 'آواز واضح سنائی نہیں دی۔ براہِ کرم دوبارہ بولیں۔',
        ar: 'لم يُسمع صوت واضح. يرجى المحاولة والتحدث مرة أخرى.',
        en: 'Could not capture clear speech. Please try speaking again.',
      },
      unavailable: {
        ur: 'اس ڈیوائس پر وائس سروس دستیاب نہیں ملی۔ براہِ کرم Google ایپ یا Speech Services چیک کریں۔',
        ar: 'خدمة التعرف على الصوت غير متوفرة على هذا الجهاز. يرجى التحقق من خدمات الصوت من Google.',
        en: 'Voice recognition service is unavailable on this device. Please ensure Google Speech Services is installed.',
      },
      'tts-unavailable': {
        ur: 'اس ڈیوائس پر آواز (Text-to-Speech) دستیاب نہیں ہے۔',
        ar: 'ميزة قراءة النص صوتياً غير متوفرة على هذا الجهاز.',
        en: 'Text-to-speech is not available on this device.',
      },
      'mic-error': {
        ur: 'مائکروفون کھولنے میں مسئلہ آیا۔ براہِ کرم دوبارہ کوشش کریں۔',
        ar: 'تعذر تشغيل الميكروفون. يرجى المحاولة مرة أخرى.',
        en: 'Could not open the microphone. Please try again.',
      },
      'transcribe-failed': {
        ur: 'آواز کو تحریر میں تبدیل نہیں کیا جا سکا۔ انٹرنیٹ اور سرور لنک چیک کریں۔',
        ar: 'تعذر تحويل الصوت إلى نص. يرجى التحقق من الإنترنت وخادم الذكاء الاصطناعي.',
        en: 'Could not transcribe audio. Please verify your internet connection and backend server.',
      },
    };
    return map[kind][lang];
  };

  const handleSpeak = (msg: ChatMessage) => {
    stopSpeakingCrossPlatform();
    if (speakingId === msg.id) {
      setSpeakingId(null);
      return;
    }
    setVoiceNotice(null);
    const result = speakTextCrossPlatform(msg.content, msg.language, () => setSpeakingId(null));
    if (!result.started) {
      setVoiceNotice(getVoiceText('tts-unavailable', chatLang));
      setSpeakingId(null);
      return;
    }
    setSpeakingId(msg.id);
  };

  const startMediaRecorderFallback = async () => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function' ||
      typeof MediaRecorder === 'undefined'
    ) {
      setVoiceNotice(getVoiceText('unavailable', chatLang));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];

      const mimeCandidate = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const recorder = mimeCandidate ? new MediaRecorder(stream, { mimeType: mimeCandidate }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
        setListening(false);

        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        audioChunksRef.current = [];
        if (blob.size < 200) {
          setVoiceNotice(getVoiceText('no-speech', chatLang));
          return;
        }

        setTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const str = typeof reader.result === 'string' ? reader.result : '';
              const comma = str.indexOf(',');
              resolve(comma >= 0 ? str.slice(comma + 1) : str);
            };
            reader.onerror = () => reject(new Error('read-error'));
            reader.readAsDataURL(blob);
          });

          const data = await postApiJson<{ text: string }>(
            '/api/ai/transcribe',
            {
              audioBase64: base64,
              mimeType: (blob.type || 'audio/webm').split(';')[0],
              language: chatLang,
            },
            chatLang,
            45000,
          );
          if (data.text) {
            setInput((prev) => (prev ? `${prev} ${data.text}` : data.text));
          } else {
            setVoiceNotice(getVoiceText('no-speech', chatLang));
          }
        } catch (err) {
          setVoiceNotice(
            err instanceof Error && err.message
              ? err.message
              : getVoiceText('transcribe-failed', chatLang),
          );
        } finally {
          setTranscribing(false);
        }
      };

      recorder.start();
      setListening(true);
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setVoiceNotice(getVoiceText('not-allowed', chatLang));
      } else {
        setVoiceNotice(getVoiceText('mic-error', chatLang));
      }
      setListening(false);
    }
  };

  const toggleVoiceInput = () => {
    setVoiceNotice(null);
    if (transcribing) return;

    if (listening) {
      recognitionRef.current?.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      } else {
        setListening(false);
      }
      return;
    }

    // 1) Native Android APK bridge (runtime RECORD_AUDIO + Android RecognizerIntent)
    const nativeBridge = getNativeVoiceBridge();
    const voiceWin = getVoiceWindow();
    if (nativeBridge && typeof nativeBridge.startVoiceInput === 'function' && voiceWin) {
      voiceWin.__islamicVoiceResult = (transcript: string) => {
        setListening(false);
        if (transcript && transcript.trim()) {
          setInput((prev) => (prev ? `${prev} ${transcript.trim()}` : transcript.trim()));
        }
      };
      voiceWin.__islamicVoiceError = (code: string) => {
        setListening(false);
        if (code === 'unavailable') {
          void startMediaRecorderFallback();
          return;
        }
        if (code === 'not-allowed') {
          setVoiceNotice(getVoiceText('not-allowed', chatLang));
        } else if (code === 'no-speech') {
          setVoiceNotice(getVoiceText('no-speech', chatLang));
        } else {
          setVoiceNotice(getVoiceText('mic-error', chatLang));
        }
      };
      setListening(true);
      nativeBridge.startVoiceInput(langToBcp47(chatLang));
      return;
    }

    // 2) Web Speech API (Chrome / Edge / supported mobile browsers)
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (SR) {
      const rec = new SR();
      rec.lang = langToBcp47(chatLang);
      rec.continuous = false;
      rec.interimResults = false;
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript || '';
        if (transcript) setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      };
      rec.onerror = (e) => {
        setListening(false);
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          setVoiceNotice(getVoiceText('not-allowed', chatLang));
        } else if (e.error === 'no-speech') {
          setVoiceNotice(getVoiceText('no-speech', chatLang));
        } else {
          setVoiceNotice(getVoiceText('mic-error', chatLang));
        }
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      try {
        setListening(true);
        rec.start();
        return;
      } catch {
        setListening(false);
      }
    }

    // 3) Fallback: record audio and transcribe via /api/ai/transcribe
    void startMediaRecorderFallback();
  };

  const sendMessage = async (
    overrideText?: string,
    overrideMode?: AIMode,
    retryTarget?: {
      threadId: string;
      history: { role: 'user' | 'assistant'; content: string }[];
    },
  ) => {
    const content = (overrideText ?? input).trim();
    if (!content || loading) return;

    const chosenMode = overrideMode ?? mode;
    setErrorMsg(null);
    setErrorCode(null);
    if (!retryTarget) setInput('');

    let targetThreadId = retryTarget?.threadId || activeThreadId;
    let historyPayload: { role: 'user' | 'assistant'; content: string }[] =
      retryTarget?.history || [];

    if (!retryTarget) {
      const userMsg: ChatMessage = {
        id: makeId(),
        role: 'user',
        content,
        timestamp: new Date().toISOString(),
        language: chatLang,
        mode: chosenMode,
      };

      if (!targetThreadId || !activeThread) {
        targetThreadId = makeId();
        const newThread: ChatThread = {
          id: targetThreadId,
          title: content.slice(0, 52),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          mode: chosenMode,
          language: chatLang,
          messages: [userMsg],
        };
        setThreads((prev) => [newThread, ...prev]);
        setActiveThreadId(targetThreadId);
      } else {
        historyPayload = activeThread.messages
          .filter((m) => !m.error)
          .slice(-10)
          .map((m) => ({ role: m.role, content: m.content }));
        setThreads((prev) =>
          prev.map((th) =>
            th.id === targetThreadId
              ? { ...th, updatedAt: new Date().toISOString(), messages: [...th.messages, userMsg] }
              : th,
          ),
        );
      }
    }

    const controller = new AbortController();
    requestAbortRef.current = controller;
    setLoading(true);
    setLastFailedRequest(null);
    try {
      const data = await postApiJson<{ reply: string }>(
        '/api/ai/chat',
        {
          message: content,
          history: historyPayload,
          language: chatLang,
          mode: chosenMode,
          madhab,
        },
        chatLang,
        55000,
        controller.signal,
      );

      if (!data.reply || typeof data.reply !== 'string') {
        throw new Error(
          chatLang === 'ur'
            ? 'AI سے خالی جواب موصول ہوا۔ براہِ کرم دوبارہ کوشش کریں۔'
            : chatLang === 'ar'
              ? 'أعاد الذكاء الاصطناعي استجابة فارغة. يرجى المحاولة مرة أخرى.'
              : 'The AI returned an empty response. Please try again.',
        );
      }

      const aiMsg: ChatMessage = {
        id: makeId(),
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toISOString(),
        language: chatLang,
        mode: chosenMode,
      };
      setThreads((prev) =>
        prev.map((th) =>
          th.id === targetThreadId
            ? { ...th, updatedAt: new Date().toISOString(), messages: [...th.messages, aiMsg] }
            : th,
        ),
      );
    } catch (err) {
      const code = err instanceof ApiError ? err.code : 'server';
      const errText = err instanceof Error ? err.message : 'Something went wrong.';
      setErrorCode(code);
      setErrorMsg(errText);
      if (targetThreadId) {
        setLastFailedRequest({
          text: content,
          mode: chosenMode,
          threadId: targetThreadId,
          history: historyPayload,
        });
      }
    } finally {
      if (requestAbortRef.current === controller) {
        requestAbortRef.current = null;
      }
      setLoading(false);
    }
  };

  const showServerConfigBox =
    !serverConfigured ||
    errorCode === 'missing-base' ||
    errorCode === 'preview-url' ||
    errorCode === 'html-response' ||
    errorCode === 'invalid-json' ||
    errorCode === 'network';

  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-10.5rem)] min-h-[580px]">
      {/* Slide-Over History & Bookmarks Drawer */}
      {showSidebarPanel && (
        <aside
          className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowSidebarPanel(false);
          }}
        >
          <div className="w-[86vw] max-w-sm h-full flex flex-col bg-[#FFFDF8] dark:bg-[#12221C] border-e border-[#A6833A]/25 shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-[#163026]/10 dark:border-[#C9A75A]/18 flex items-center justify-between gap-2.5">
              <button
                onClick={createNewChat}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#1B4D3E] hover:bg-[#143d31] dark:bg-[#26634f] dark:hover:bg-[#2e755e] border border-[#A6833A]/45 text-[#FAF4E4] text-base font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-5 h-5 shrink-0" />
                <span>{t.ai.newChat}</span>
              </button>
              <button
                onClick={() => setShowSidebarPanel(false)}
                className="w-11 h-11 inline-flex items-center justify-center rounded-xl craft-stone text-[#163026] dark:text-[#EFECE4] cursor-pointer"
                aria-label={t.common.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

          <div className="grid grid-cols-2 p-2 gap-1 border-b border-emerald-900/8 dark:border-[#C89B3C]/12">
            <button
              onClick={() => setSidebarTab('history')}
              className={`py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                sidebarTab === 'history'
                  ? 'bg-emerald-700/12 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200'
                  : 'text-[#4A6158] dark:text-[#9BB5AA] hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
              }`}
            >
              {t.ai.history} ({threads.length})
            </button>
            <button
              onClick={() => setSidebarTab('bookmarks')}
              className={`py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                sidebarTab === 'bookmarks'
                  ? 'bg-emerald-700/12 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-200'
                  : 'text-[#4A6158] dark:text-[#9BB5AA] hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
              }`}
            >
              {t.ai.bookmarks} ({bookmarkedMessages.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
            {sidebarTab === 'history' ? (
              threads.length === 0 ? (
                <p className="text-xs text-[#61786F] dark:text-[#849F94] text-center py-8 px-3">
                  {t.ai.noHistory}
                </p>
              ) : (
                threads.map((th) => (
                  <div
                    key={th.id}
                    className={`group flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${
                      th.id === activeThreadId
                        ? 'bg-emerald-700/12 dark:bg-emerald-500/20 text-emerald-900 dark:text-emerald-100'
                        : 'hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-[#223B32] dark:text-[#CFE0D9]'
                    }`}
                    onClick={() => {
                      setActiveThreadId(th.id);
                      setShowSidebarPanel(false);
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{th.title}</p>
                      <p className="text-[11px] text-[#5B736A] dark:text-[#86A397] truncate">
                        {t.ai.modes[th.mode]} · {th.language.toUpperCase()} · {th.messages.length} msgs
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteThread(th.id);
                      }}
                      aria-label={t.common.delete}
                      className="p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:text-rose-600 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )
            ) : bookmarkedMessages.length === 0 ? (
              <p className="text-xs text-[#61786F] dark:text-[#849F94] text-center py-8 px-3">
                Bookmark any answer to save verified notes here.
              </p>
            ) : (
              bookmarkedMessages.map((bm) => (
                <button
                  key={bm.id}
                  onClick={() => {
                    setActiveThreadId(bm.threadId);
                    setShowSidebarPanel(false);
                  }}
                  className="w-full text-left rounded-xl p-3 bg-[#F4F7F5] dark:bg-[#112622] hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors cursor-pointer"
                >
                  <p className="text-xs font-medium text-emerald-800 dark:text-[#E5C267] truncate">
                    {bm.threadTitle}
                  </p>
                  <p className="mt-1 text-xs text-[#3C544B] dark:text-[#B3C9C0] line-clamp-2">
                    {bm.content}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      </aside>
      )}

      {/* Main Full-Width Chat Canvas */}
      <section className="flex-1 flex flex-col rounded-3xl craft-paper overflow-hidden min-w-0">
        {/* Compact Chat Controls Toolbar */}
        <div className="px-4 py-3.5 border-b border-[#163026]/10 dark:border-[#C9A75A]/18 flex flex-wrap items-center justify-between gap-2.5 bg-[#F2EDE2]/75 dark:bg-[#11201A]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setShowSidebarPanel(true)}
              className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl craft-tile-active px-3.5 py-2 text-xs font-bold text-[#163026] dark:text-[#EFECE4] cursor-pointer"
              aria-label={t.ai.history}
            >
              <History className="w-4 h-4 text-[#A6833A] dark:text-[#C9A75A]" />
              <span>{t.ai.history}</span>
            </button>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#163026] dark:text-[#FFFDF8] truncate">
                {t.ai.title}
              </h2>
              <p className="text-xs text-[#43574E] dark:text-[#B8B3A6] truncate">
                {madhab} · {t.ai.modes[mode]}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl craft-tray">
            {(
              [
                ['en', 'EN'],
                ['ur', 'اردو'],
                ['ar', 'عربي'],
              ] as [Language, string][]
            ).map(([code, label]) => (
              <button
                key={code}
                onClick={() => setChatLang(code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  chatLang === code
                    ? 'craft-tile-active text-[#163026] dark:text-[#E8CE8E]'
                    : 'text-[#43574E] dark:text-[#B8B3A6] hover:text-[#163026] dark:hover:text-[#EFECE4]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Mode selector strip */}
        <div className="px-4 py-2.5 border-b border-[#163026]/8 dark:border-[#C9A75A]/12 overflow-x-auto no-scrollbar flex items-center gap-1.5">
          {MODE_KEYS.map((mk) => (
            <button
              key={mk}
              onClick={() => setMode(mk)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                mode === mk
                  ? 'bg-[#EFE8D5] dark:bg-[#1E352C] border-[#A6833A]/45 dark:border-[#C9A75A]/45 text-[#163026] dark:text-[#E8CE8E]'
                  : 'border-transparent text-[#43574E] dark:text-[#B8B3A6] hover:bg-[#EFEAE0] dark:hover:bg-[#192D25]'
              }`}
            >
              {t.ai.modes[mk]}
            </button>
          ))}
        </div>

        {/* Messages Viewport */}
        <div className="flex-1 overflow-y-auto px-4 md:px-6 py-5 space-y-5">
          {!activeThread || activeThread.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto py-4">
              <p className="font-arabic text-2xl text-[#C89B3C] mb-1">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
              <h3 className="text-lg md:text-xl font-semibold text-[#0F241D] dark:text-white mt-2">
                {t.ai.subtitle}
              </h3>
              <p className="mt-2 text-xs md:text-sm text-[#546B62] dark:text-[#93B0A4] leading-relaxed">
                {t.ai.disclaimer}
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-start">
                {QUICK_PROMPTS[chatLang].map((qp, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setMode(qp.mode);
                      void sendMessage(qp.text, qp.mode);
                    }}
                    dir={chatLang === 'en' ? 'ltr' : 'rtl'}
                    className="rounded-2xl p-4 craft-stone hover:border-[#A6833A]/45 transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-bold text-[#1B4D3E] dark:text-[#E6CC8A]">
                      {qp.label}
                    </p>
                    <p className="mt-1.5 text-xs text-[#43574E] dark:text-[#B8B3A6] line-clamp-2 leading-relaxed">
                      {qp.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeThread.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] md:max-w-[82%] rounded-2xl px-4 py-3.5 ${
                    msg.role === 'user'
                      ? 'bg-[#1B4D3E] dark:bg-[#26634f] border border-[#A6833A]/40 text-[#FAF4E4]'
                      : 'craft-stone text-[#163026] dark:text-[#EFECE4]'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p
                      dir={msg.language === 'en' ? 'ltr' : 'rtl'}
                      className={`text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.language === 'ur' ? 'font-urdu text-[15px]' : msg.language === 'ar' ? 'font-arabic text-[15px]' : ''
                      }`}
                    >
                      {msg.content}
                    </p>
                  ) : (
                    renderSafeMarkdown(msg.content, msg.language)
                  )}
                </div>

                {/* Action strip for assistant messages */}
                <div className="mt-1.5 flex items-center gap-1.5 px-1 text-[11px] text-[#5B736A] dark:text-[#86A397]">
                  <span>
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {msg.role === 'assistant' && (
                    <>
                      <span>·</span>
                      <button
                        onClick={() => handleSpeak(msg)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors cursor-pointer"
                        title={speakingId === msg.id ? t.ai.stopSpeak : t.ai.speak}
                      >
                        {speakingId === msg.id ? (
                          <>
                            <Square className="w-3 h-3 text-amber-600 dark:text-[#E5C267]" />
                            <span>{t.ai.stopSpeak}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>{t.ai.speak}</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => void handleCopy(msg)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{t.common.copied}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t.common.copy}</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => void handleShare(msg)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{t.common.share}</span>
                      </button>
                      <button
                        onClick={() => toggleBookmark(msg.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors cursor-pointer"
                      >
                        {msg.bookmarked ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5 text-[#C89B3C]" />
                            <span>{t.common.bookmarked}</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" />
                            <span>{t.common.bookmark}</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex items-start">
              <div className="rounded-2xl px-4 py-3 bg-[#F4F7F5] dark:bg-[#112622] border border-emerald-900/8 dark:border-[#C89B3C]/12 text-sm text-[#4C645B] dark:text-[#9CB7AC] inline-flex items-center gap-3">
                <Loader2 className="w-4 h-4 animate-spin text-[#1B4D3E] dark:text-[#E5C267] shrink-0" />
                <span>{t.ai.thinking}</span>
                <button
                  type="button"
                  onClick={() => requestAbortRef.current?.abort()}
                  className="text-xs font-semibold text-rose-700 dark:text-rose-300 hover:underline cursor-pointer"
                >
                  {t.common.cancel}
                </button>
              </div>
            </div>
          )}

          {(errorMsg || !serverConfigured) && (
            <div
              dir={chatLang === 'en' ? 'ltr' : 'rtl'}
              className={`rounded-xl px-4 py-3 border text-xs md:text-sm space-y-3 ${
                errorMsg
                  ? 'bg-rose-500/10 border-rose-500/25 text-rose-800 dark:text-rose-200'
                  : 'bg-amber-500/10 border-amber-500/25 text-amber-900 dark:text-amber-200'
              } ${chatLang === 'ur' ? 'font-urdu leading-loose' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <span className="flex-1 min-w-[200px]">
                  {errorMsg ||
                    (chatLang === 'ur'
                      ? 'اس اینڈرائیڈ APK میں ابھی AI بیک اینڈ سرور URL سیٹ نہیں ہے۔ نیچے اپنا پبلش شدہ HTTPS سرور لنک درج کر کے منسلک کریں:'
                      : chatLang === 'ar'
                        ? 'لم يتم ضبط رابط خادم AI في تطبيق Android بعد. أدخل رابط HTTPS المنشور أدناه للاتصال:'
                        : 'No AI backend URL is configured in this Android APK yet. Connect your deployed public HTTPS backend URL below:')}
                </span>
                {lastFailedRequest && !loading && (
                  <button
                    type="button"
                    onClick={() =>
                      void sendMessage(lastFailedRequest.text, lastFailedRequest.mode, {
                        threadId: lastFailedRequest.threadId,
                        history: lastFailedRequest.history,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                  >
                    {chatLang === 'ur' ? 'دوبارہ کوشش کریں' : chatLang === 'ar' ? 'إعادة المحاولة' : 'Retry'}
                  </button>
                )}
              </div>

              {showServerConfigBox && (
                <div className="pt-2.5 border-t border-current/15 space-y-2">
                  <p className="text-[11px] opacity-90">
                    {chatLang === 'ur'
                      ? 'اپنا پبلش شدہ پبلک HTTPS سرور لنک یہاں درج کر کے ٹیسٹ کریں (API کلید نہیں، صرف سرور URL):'
                      : chatLang === 'ar'
                        ? 'أدخل رابط خادمك المنشور (https://) واختبره هنا (ليس مفتاح API):'
                        : 'Paste your published public HTTPS backend URL below to test & connect immediately (server URL only, never an API key):'}
                  </p>
                  <div className="flex flex-wrap gap-2" dir="ltr">
                    <input
                      type="url"
                      value={serverUrlInput}
                      onChange={(e) => setServerUrlInput(e.target.value)}
                      placeholder="https://your-service.run.app"
                      className="flex-1 min-w-[200px] rounded-lg bg-white dark:bg-[#0F2420] border border-emerald-900/20 dark:border-[#C89B3C]/25 px-3 py-2 text-xs text-[#0F241D] dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
                    />
                    <button
                      type="button"
                      disabled={testingServer || !serverUrlInput.trim()}
                      onClick={async () => {
                        setTestingServer(true);
                        setServerTestMsg(null);
                        const result = await testApiHealth(serverUrlInput, chatLang);
                        if (result.ok && result.normalizedUrl) {
                          saveApiBaseUrl(result.normalizedUrl);
                          setServerUrlInput(result.normalizedUrl);
                          setServerConfigured(true);
                          setErrorMsg(null);
                          setErrorCode(null);
                        }
                        setServerTestMsg({ ok: result.ok, text: result.message });
                        setTestingServer(false);
                      }}
                      className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer shrink-0"
                    >
                      {testingServer
                        ? chatLang === 'ur'
                          ? 'چیک ہو رہا ہے...'
                          : chatLang === 'ar'
                            ? 'جاري الفحص...'
                            : 'Testing...'
                        : chatLang === 'ur'
                          ? 'ٹیسٹ اور محفوظ کریں'
                          : chatLang === 'ar'
                            ? 'اختبار وحفظ'
                            : 'Test & Save'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {serverTestMsg && (
            <div
              dir={chatLang === 'en' ? 'ltr' : 'rtl'}
              className={`rounded-xl px-4 py-2.5 text-xs border ${
                serverTestMsg.ok
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-900 dark:text-emerald-200'
                  : 'bg-amber-500/10 border-amber-500/25 text-amber-900 dark:text-amber-200'
              } ${chatLang === 'ur' ? 'font-urdu leading-loose' : ''}`}
            >
              {serverTestMsg.text}
            </div>
          )}

          {voiceNotice && (
            <div
              dir={chatLang === 'en' ? 'ltr' : 'rtl'}
              className={`rounded-xl px-4 py-2.5 bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200 ${
                chatLang === 'ur' ? 'font-urdu leading-loose' : ''
              }`}
            >
              {voiceNotice}
            </div>
          )}

          {(listening || transcribing) && (
            <div
              dir={chatLang === 'en' ? 'ltr' : 'rtl'}
              className={`rounded-xl px-4 py-2.5 bg-emerald-500/10 border border-emerald-500/25 text-xs font-medium text-emerald-900 dark:text-emerald-200 flex items-center gap-2 ${
                chatLang === 'ur' ? 'font-urdu' : ''
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
              <span>
                {transcribing
                  ? chatLang === 'ur'
                    ? 'آواز کو تحریر میں بدلا جا رہا ہے...'
                    : chatLang === 'ar'
                      ? 'جارٍ تحويل الصوت إلى نص...'
                      : 'Transcribing your voice...'
                  : chatLang === 'ur'
                    ? 'سن رہا ہے... بولیں (رکنے کے لیے دوبارہ مائک دبائیں)'
                    : chatLang === 'ar'
                      ? 'جارٍ الاستماع... تحدث الآن'
                      : 'Listening... speak now (tap mic again to stop)'}
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div className="p-3.5 sm:p-4 border-t border-[#163026]/10 dark:border-[#C9A75A]/18 bg-[#F2EDE2]/75 dark:bg-[#11201A]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex items-end gap-2.5"
          >
            <button
              type="button"
              disabled={transcribing}
              onClick={toggleVoiceInput}
              title={listening ? t.ai.voiceStop : t.ai.voiceStart}
              aria-label={listening ? t.ai.voiceStop : t.ai.voiceStart}
              className={`min-h-[52px] min-w-[52px] inline-flex items-center justify-center rounded-2xl transition-colors shrink-0 cursor-pointer disabled:opacity-50 ${
                listening
                  ? 'bg-rose-700 text-white'
                  : 'craft-tile-active text-[#163026] dark:text-[#E6CC8A] hover:border-[#A6833A]'
              }`}
            >
              {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage();
                }
              }}
              dir={chatLang === 'en' ? 'ltr' : 'rtl'}
              rows={1}
              placeholder={t.ai.placeholder}
              className="flex-1 min-h-[52px] max-h-36 resize-none rounded-2xl bg-[#FFFDF8] dark:bg-[#0E1B16] border border-[#163026]/18 dark:border-[#C9A75A]/24 px-4 py-3 text-base text-[#163026] dark:text-[#EFECE4] placeholder:text-[#5A6D64] dark:placeholder:text-[#8E9690] focus:outline-none focus:ring-2 focus:ring-[#A6833A]/45"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="min-h-[52px] min-w-[52px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1B4D3E] hover:bg-[#143d31] dark:bg-[#26634f] dark:hover:bg-[#2e755e] border border-[#A6833A]/45 disabled:opacity-45 disabled:cursor-not-allowed text-[#FAF4E4] px-5 text-base font-semibold transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-5 h-5 shrink-0" />
              <span className="hidden sm:inline">{t.ai.send}</span>
            </button>
          </form>
          <p className="mt-2.5 text-xs text-[#5A6D64] dark:text-[#9DA69E] text-center">
            {t.ai.disclaimer}
          </p>
        </div>
      </section>
    </div>
  );
};
