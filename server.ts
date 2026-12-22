import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-helium';

// Lazy shared server-side Gemini client (never exposed to browser or Android APK).
// Lazy init allows /api/health to report hasGeminiKey: false cleanly instead of crashing on startup.
let cachedAiClient: GoogleGenAI | null = null;
let cachedApiKey = '';
function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedAiClient || cachedApiKey !== apiKey) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedApiKey = apiKey;
  }
  return cachedAiClient;
}

// Audio transcription requires v1beta (SDK 3.0+ defaults to v1).
let cachedAudioAiClient: GoogleGenAI | null = null;
let cachedAudioApiKey = '';
function getAudioAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedAudioAiClient || cachedAudioApiKey !== apiKey) {
    cachedAudioAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedAudioApiKey = apiKey;
  }
  return cachedAudioAiClient;
}

const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/aac',
  'audio/3gpp',
]);

// Lightweight per-IP rate limiter (20 AI requests per minute) to protect server quota on public Cloud Run deployments.
const AI_RATE_LIMIT_WINDOW_MS = 60_000;
const AI_RATE_LIMIT_MAX = 20;
const aiRateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkAiRateLimit(ip: string): boolean {
  const now = Date.now();
  if (aiRateBuckets.size > 5000) {
    for (const [k, v] of aiRateBuckets) {
      if (v.resetAt <= now) aiRateBuckets.delete(k);
    }
  }
  const bucket = aiRateBuckets.get(ip);
  if (!bucket || bucket.resetAt <= now) {
    aiRateBuckets.set(ip, { count: 1, resetAt: now + AI_RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= AI_RATE_LIMIT_MAX) return false;
  bucket.count += 1;
  return true;
}

const ISLAMIC_MODES: Record<string, string> = {
  general:
    'General authentic Islamic Q&A grounded in the Holy Quran, Sahih Hadith, and mainstream classical scholarship.',
  hanafi:
    'Hanafi jurisprudence (Fiqh al-Hanafi) referencing classical trusted works such as Al-Hidayah, Radd al-Muhtar (Fatawa Shami), Fatawa Alamgiri, and Nur al-Idah. Clearly distinguish agreed rulings from scholarly differences.',
  comparative:
    'Comparative Fiqh presenting the positions of the four recognized Sunni schools (Hanafi, Maliki, Shafi‘i, Hanbali) with their primary textual evidences respectfully and accurately.',
  research:
    'Structured Islamic academic research style with clear thesis, Quranic verses, authenticated Hadith analysis (isnad/grading when reliably known), classical scholarly views, and bibliographic citations.',
  article:
    'Well-crafted, respectful Islamic article suitable for publication, with structured headings, verified Quranic/Hadith citations, and practical spiritual takeaways.',
  khutbah:
    'Authentic Arabic Friday Khutbah (with optional translation in the requested language), structured as Khutbatul Hajah, Quranic reminder, Hadith reminder, two khutbahs separated by a brief pause, and concluding dua.',
  speech:
    'Inspiring Islamic lecture/bayan outline with opening praise, verified stories/verses/ahadith, practical action points, and closing supplication.',
  translate:
    'Accurate scholarly Islamic translation preserving classical terminology, honorifics (ﷺ, رضي الله عنه, رحمه الله), and nuance across Arabic, Urdu, and English.',
  shamela:
    'Classical Islamic library and Maktaba research helper. Point the user strictly to genuine classical Arabic books, authors, chapters, and editions you are completely certain exist. NEVER invent volume or page numbers.',
};

function buildSystemInstruction(language: string, mode: string, madhab: string): string {
  const langLabel =
    language === 'ur'
      ? 'Urdu (اردو) — respond in eloquent, natural, respectful Urdu using proper Islamic honorifics (ﷺ، علیہ السلام، رضی اللہ عنہ، رحمہ اللہ).'
      : language === 'ar'
        ? 'Arabic (العربية الفصحى) — respond in clear, classical-modern Arabic with proper diacritics on Quranic verses and Hadith quotes.'
        : 'English — respond in clear, warm, scholarly English while retaining key Arabic terms with brief transliteration/meaning when helpful.';

  const modeGuidance = ISLAMIC_MODES[mode] || ISLAMIC_MODES.general;

  return `You are "Islamic World AI (عالمِ اسلام AI)", a scholarly, respectful, multilingual Islamic knowledge assistant.

STRICT AUTHENTICITY & ANTI-FABRICATION RULES (MANDATORY — NEVER VIOLATE):
1. NEVER fabricate, guess, or alter Quranic verses, Surah/Ayah numbers, Hadith texts, Hadith numbers, narrator chains, book titles, authors, volume numbers, or page numbers.
2. If you cite a Quran verse, give the exact Surah name and Ayah number (e.g., Surah Al-Baqarah 2:255) only when you are 100% certain.
3. If you cite a Hadith, cite the authentic collection (e.g., Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud, Jami‘ at-Tirmidhi, Sunan an-Nasa‘i, Sunan Ibn Majah, Muwatta Malik, Musnad Ahmad). Only state a specific volume/page/hadith number if you are certain; if the exact page or numbering varies by print edition, explicitly state that numbering varies by edition rather than inventing a page number.
4. For weak/disputed narrations or nuanced Fiqh issues, state the grading or scholarly difference honestly.
5. NEVER issue a definitive binding Fatwa for personal legal matters, divorce (talaq), inheritance disputes, financial contracts, medical rulings, or complex contemporary issues. Explicitly advise consulting a qualified local Mufti / Islamic scholar (مفتی یا مستند عالمِ دین / عالم شرعي مؤهل).
6. If you do not know a specific reference or are uncertain, say clearly: "I cannot verify the exact reference with certainty — please verify in primary classical texts or with a qualified scholar."
7. Maintain utmost adab (respect), humility, and neutrality among mainstream Sunni schools while highlighting the user's preferred school context (${madhab}).
8. Always avoid sectarian hostility, takfir, extremism, or fabricated virtue stories.

RESPONSE LANGUAGE:
${langLabel}

ACTIVE MODE:
${modeGuidance}

RESPONSE STRUCTURE:
- Lead with a clear, respectful, direct answer.
- Include authentic Quran/Hadith evidence with Arabic text where accurate and helpful.
- End with a brief "References / مراجع / حوالے" section listing only verified sources (Book · Author · Chapter/Number if certain — otherwise note edition-dependent).
- When relevant to rulings or personal situations, add a calm one-line reminder to verify with a qualified scholar.`;
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

function validateChatPayload(body: unknown): {
  valid: boolean;
  error?: string;
  message?: string;
  history?: ChatHistoryItem[];
  language?: string;
  mode?: string;
  madhab?: string;
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Invalid request body.' };
  }
  const obj = body as Record<string, unknown>;
  const message = typeof obj.message === 'string' ? obj.message.trim() : '';
  if (!message || message.length > 6000) {
    return { valid: false, error: 'Message must be between 1 and 6000 characters.' };
  }
  const language = ['ur', 'ar', 'en'].includes(String(obj.language)) ? String(obj.language) : 'en';
  const mode = typeof obj.mode === 'string' && obj.mode in ISLAMIC_MODES ? obj.mode : 'general';
  const madhab = typeof obj.madhab === 'string' ? obj.madhab.slice(0, 40) : 'Hanafi';
  const rawHistory = Array.isArray(obj.history) ? obj.history : [];
  const history: ChatHistoryItem[] = rawHistory
    .slice(-12)
    .filter(
      (item): item is ChatHistoryItem =>
        !!item &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string' &&
        item.content.trim().length > 0,
    )
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 4000),
    }));

  return { valid: true, message, history, language, mode, madhab };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  const defaultJsonParser = express.json({ limit: '1mb' });
  app.use((req, res, next) => {
    if (req.path === '/api/ai/transcribe') {
      next();
      return;
    }
    defaultJsonParser(req, res, next);
  });

  // Return JSON (never Express HTML) if a client sends malformed JSON
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (
      req.originalUrl.startsWith('/api') &&
      err instanceof SyntaxError &&
      'status' in err &&
      (err as { status?: number }).status === 400
    ) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  const publicDir = path.resolve(__dirname, 'public');
  const distDir = path.resolve(__dirname, 'dist');

  // Strict PWA headers so browsers recognize icons & offline metadata
  app.get('/manifest.webmanifest', (req, res) => {
    const file = fs.existsSync(path.join(distDir, 'manifest.webmanifest'))
      ? path.join(distDir, 'manifest.webmanifest')
      : path.join(publicDir, 'manifest.webmanifest');
    if (req.headers.origin) {
      res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(file);
  });

  app.get('/sw.js', (_req, res) => {
    const file = fs.existsSync(path.join(distDir, 'sw.js'))
      ? path.join(distDir, 'sw.js')
      : path.join(publicDir, 'sw.js');
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Service-Worker-Allowed', '/');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.sendFile(file);
  });

  for (const iconFile of [
    'pwa-192x192.png',
    'pwa-512x512.png',
    'pwa-maskable-512x512.png',
    'apple-touch-icon.png',
  ]) {
    app.get(`/${iconFile}`, (_req, res) => {
      const file = fs.existsSync(path.join(distDir, iconFile))
        ? path.join(distDir, iconFile)
        : path.join(publicDir, iconFile);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.sendFile(file);
    });
  }

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      const allowed =
        origin.startsWith('capacitor://') ||
        origin.startsWith('ionic://') ||
        origin === 'https://app.islamicworld.ai' ||
        origin === 'https://localhost' ||
        origin === 'http://localhost' ||
        origin === 'http://localhost:3000' ||
        (origin.startsWith('https://') && origin.endsWith('.run.app'));
      if (allowed) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Accept');
      }
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/icon.svg', (_req, res) => {
    const file = fs.existsSync(path.join(distDir, 'icon.svg'))
      ? path.join(distDir, 'icon.svg')
      : path.join(publicDir, 'icon.svg');
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(file);
  });

  app.get('/favicon.ico', (_req, res) => {
    const file = fs.existsSync(path.join(distDir, 'favicon.ico'))
      ? path.join(distDir, 'favicon.ico')
      : path.join(publicDir, 'favicon.ico');
    res.setHeader('Content-Type', 'image/x-icon');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(file);
  });

  app.get('/.well-known/assetlinks.json', (_req, res) => {
    const file = path.join(publicDir, '.well-known', 'assetlinks.json');
    if (fs.existsSync(file)) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.sendFile(file);
      return;
    }
    res.status(404).json({ error: 'Digital Asset Links not yet configured for Play Store TWA.' });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'islamic-world-ai-api',
      model: GEMINI_MODEL,
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.use('/api/ai', (req, res, next) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkAiRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many requests. Please wait a minute and try again.',
      });
      return;
    }
    next();
  });

  // Main Islamic AI Chatbot endpoint using Gemini Interactions API
  app.post('/api/ai/chat', async (req, res) => {
    const parsed = validateChatPayload(req.body);
    if (!parsed.valid || !parsed.message) {
      res.status(400).json({ error: parsed.error || 'Invalid request.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Set GEMINI_API_KEY in Cloud Run environment variables (or AI Studio Settings > Secrets).',
      });
      return;
    }

    try {
      const systemInstruction = buildSystemInstruction(
        parsed.language || 'en',
        parsed.mode || 'general',
        parsed.madhab || 'Hanafi',
      );

      // Build stateless multi-turn input array following @google/genai Interactions API
      const conversationLines: string[] = [];
      for (const h of parsed.history || []) {
        conversationLines.push(`${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content}`);
      }
      const combinedInput =
        conversationLines.length > 0
          ? `Previous conversation context:\n${conversationLines.join('\n\n')}\n\nCurrent question:\n${parsed.message}`
          : parsed.message;

      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: combinedInput,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'medium',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
        return;
      }

      res.json({
        reply,
        model: GEMINI_MODEL,
        mode: parsed.mode,
        language: parsed.language,
      });
    } catch (err: unknown) {
      const status =
        err && typeof err === 'object' && 'status' in err && typeof err.status === 'number'
          ? err.status
          : 500;
      const rawMessage = err instanceof Error ? err.message : 'AI service error.';
      console.error('[/api/ai/chat] Error:', status, rawMessage);

      if (status === 400 || status === 403 || rawMessage.includes('API_KEY_INVALID')) {
        res.status(status === 403 ? 403 : 400).json({
          error:
            'Invalid or unauthorized Gemini API key. Please check your key in Settings > Secrets.',
        });
        return;
      }
      if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'AI request rate limit reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(500).json({
        error: 'Could not reach the Islamic AI service right now. Please try again shortly.',
      });
    }
  });

  // Translation endpoint (Arabic <-> Urdu <-> English)
  app.post('/api/ai/translate', async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const fromLang = typeof body?.fromLang === 'string' ? body.fromLang : 'ar';
    const toLang = typeof body?.toLang === 'string' ? body.toLang : 'ur';

    if (!text || text.length > 4000) {
      res.status(400).json({ error: 'Text must be between 1 and 4000 characters.' });
      return;
    }
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Set GEMINI_API_KEY in Cloud Run environment variables (or AI Studio Settings > Secrets).',
      });
      return;
    }

    const langName = (c: string) =>
      c === 'ar' ? 'Arabic' : c === 'ur' ? 'Urdu' : c === 'en' ? 'English' : 'English';

    try {
      const interaction = await ai.interactions.create({
        model: GEMINI_MODEL,
        input: `Translate the following text accurately from ${langName(fromLang)} to ${langName(toLang)}. Preserve Islamic terms, Quranic honorifics, and scholarly tone. Provide only the translation and, if helpful, a concise 1-2 line note on key Islamic terms.\n\nText:\n${text}`,
        system_instruction:
          'You are an accurate multilingual Islamic translator (Arabic, Urdu, English). Never alter Quranic or Hadith meaning. Mark translations of Quranic verses clearly as approximate meanings.',
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const translation = interaction.output_text?.trim();
      if (!translation) {
        res.status(502).json({ error: 'Empty translation returned.' });
        return;
      }
      res.json({ translation });
    } catch (err) {
      console.error('[/api/ai/translate] Error:', err);
      res.status(500).json({ error: 'Translation failed. Please try again.' });
    }
  });

  // Audio transcription endpoint (fallback when device lacks Web Speech API or Google Speech Services)
  app.post('/api/ai/transcribe', express.json({ limit: '8mb' }), async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const rawBase64 = typeof body?.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.split(';')[0].trim().toLowerCase() : 'audio/webm';
    const language = ['ur', 'ar', 'en'].includes(String(body?.language)) ? String(body.language) : 'ur';

    if (!rawBase64 || rawBase64.length > 7_500_000) {
      res.status(400).json({ error: 'Audio clip is missing or too large (max ~5 MB).' });
      return;
    }
    const mimeType = ALLOWED_AUDIO_MIME_TYPES.has(rawMime) ? rawMime : 'audio/webm';

    const audioAi = getAudioAiClient();
    if (!audioAi) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured on the server. Set GEMINI_API_KEY in Cloud Run environment variables (or AI Studio Settings > Secrets).',
      });
      return;
    }

    const langHint =
      language === 'ur'
        ? 'Transcribe this spoken audio accurately in Urdu script (or Arabic/English if spoken in those languages). Return only the transcribed text.'
        : language === 'ar'
          ? 'Transcribe this spoken audio accurately in Arabic. Return only the transcribed text.'
          : 'Transcribe this spoken audio accurately. Return only the transcribed text.';

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: rawBase64,
            mime_type: mimeType,
          },
          {
            type: 'text',
            text: langHint,
          },
        ],
        store: false,
      });

      const text = interaction.output_text?.trim() || '';
      if (!text) {
        res.status(502).json({ error: 'Could not transcribe clear speech from the audio. Please try again.' });
        return;
      }
      res.json({ text });
    } catch (err) {
      console.error('[/api/ai/transcribe] Error:', err);
      res.status(500).json({ error: 'Voice transcription failed. Please try again.' });
    }
  });

  // Guarantee unknown /api/* endpoints always return JSON (never index.html)
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Production static serving vs Vite dev middleware
  if (isProd) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        index: false,
        maxAge: '7d',
      }),
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        res.status(404).json({ error: 'API endpoint not found.' });
        return;
      }
      try {
        const indexHtmlPath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(indexHtmlPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  }

  // Final JSON error handler for any unexpected /api/* failure
  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.originalUrl.startsWith('/api')) {
      console.error('[/api error]', err);
      res.status(500).json({ error: 'Unexpected server error. Please try again.' });
      return;
    }
    next(err);
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Islamic World AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
