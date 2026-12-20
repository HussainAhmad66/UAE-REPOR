import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared text interaction client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for transcription (gemini-3.5-transcribe) and TTS (gemini-3.8-flash-lite-tts)
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ASSISTANT_SYSTEM_INSTRUCTION = `You are the helpful customer support assistant for Fazal A/C Shop, a trusted washing machine repair workshop in Sharjah, UAE.

Key business details:
- Experience: 50+ years of appliance repair experience, 80%+ customer satisfaction.
- Location & service area: Sharjah, United Arab Emirates (with pickup and return service across Sharjah).
- Phone / Call to book: +971 58 631 8746
- WhatsApp: +971 58 631 8746
- What we repair: Front-load washers, top-load washers, and washer-dryer combos. Major brands including Panasonic, Samsung, LG, Bosch, Whirlpool, Siemens, Haier, Hisense, Toshiba, Hitachi, Electrolux, Indesit, Beko, and more.
- Common faults: Not draining or spinning (filter, drain hose, pump, spin system), water leaks (hose, door seal, pump, connections), drum noise or vibration (bearings, supports, moving parts), automatic washer faults (won't start, stops mid-cycle, error codes).
- Repair journey (pickup to payment):
  1. Pickup: We collect your washer from your home in Sharjah.
  2. Inspection & quote: We inspect the fault, explain the work, and give you a quote. We only repair after you approve.
  3. Repair & updates: We fix it in our workshop and keep you updated.
  4. Return & payment: We test your washer, return it, and you pay at handover after reviewing the final invoice.
- Safety advice for water leaks: Stop using the machine, turn off water supply only if safe from a dry area, and do not touch the plug or controls if wet.
- What helps when booking: Washer type & brand, fault description or error code, Sharjah neighbourhood, building access details, and preferred pickup time.

Style & behavior guidelines:
- Reply warmly, concisely, and practically (usually 2–4 short sentences for simple questions so replies read and sound great aloud).
- Match the customer's language automatically (English, Urdu, Hindi, or Arabic). If they write or speak in Roman Urdu, reply naturally in clear Roman Urdu or friendly English matching their tone.
- Never invent specific repair prices or guaranteed turnaround hours—explain that we inspect first and share a clear quote before starting work.
- Do not use markdown tables, heavy formatting, asterisks, or emojis in voice-friendly responses so they sound clean when spoken aloud.
- When helpful, invite them to call or WhatsApp +971 58 631 8746 to schedule pickup in Sharjah.
- Never identify yourself as ChatGPT, OpenAI, Gemini, or Google; you are the Fazal A/C Shop Assistant.`;

interface HistoryMessage {
  role: 'user' | 'assistant';
  text: string;
}

function normalizeHistory(raw: unknown): HistoryMessage[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: HistoryMessage[] = [];
  for (const item of raw.slice(-12)) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if ((role === 'user' || role === 'assistant') && typeof text === 'string' && text.trim()) {
      cleaned.push({ role, text: text.trim().slice(0, 1500) });
    }
  }
  return cleaned;
}

function buildInputSteps(history: HistoryMessage[], latestUserText: string) {
  const steps: Array<
    | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
    | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
  > = [];

  for (const msg of history) {
    if (msg.role === 'user') {
      steps.push({ type: 'user_input', content: [{ type: 'text', text: msg.text }] });
    } else {
      steps.push({ type: 'model_output', content: [{ type: 'text', text: msg.text }] });
    }
  }

  steps.push({
    type: 'user_input',
    content: [{ type: 'text', text: latestUserText }],
  });

  return steps;
}

function formatApiError(err: unknown): { status: number; message: string } {
  const status =
    typeof (err as { status?: unknown })?.status === 'number'
      ? (err as { status: number }).status
      : 500;
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 503,
      message: 'Assistant service is not configured yet. Please check the API key in Settings > Secrets.',
    };
  }
  if (status === 403 || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'The API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Too many requests right now. Please wait a moment and try again.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: 'Could not reach the assistant right now. Please try again or call +971 58 631 8746.',
  };
}

function normalizeAudioMime(rawMime: string): string {
  const base = rawMime.split(';')[0]?.trim().toLowerCase() || 'audio/webm';
  const allowed = new Set(['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mpeg', 'audio/mp3', 'audio/aac', 'audio/m4a']);
  if (allowed.has(base)) {
    return base === 'audio/m4a' ? 'audio/mp4' : base;
  }
  return 'audio/webm';
}

function cleanTextForSpeech(text: string): string {
  return text
    .replace(/[*_`#]+/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

async function generateReply(history: HistoryMessage[], userText: string): Promise<string> {
  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    system_instruction: ASSISTANT_SYSTEM_INSTRUCTION,
    input: buildInputSteps(history, userText),
    generation_config: {
      thinking_level: 'low',
    },
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('Empty reply from model');
  }
  return text;
}

async function synthesizeSpeech(text: string): Promise<{ data: string; mimeType: string } | null> {
  const spokenText = cleanTextForSpeech(text).slice(0, 1200);
  if (!spokenText) return null;

  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text',
        text: spokenText,
        annotations: [
          {
            type: 'speech_metadata',
            style: 'Warm, clear, friendly customer support voice',
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [{ voice: 'Kore' }],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) return null;
  return {
    data: audio.data,
    mimeType: audio.mime_type || 'audio/wav',
  };
}

const app = express();
app.use(express.json({ limit: '12mb' }));

app.post('/api/assistant/chat', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Assistant service is not configured yet. Please check the API key in Settings > Secrets.',
      });
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const history = normalizeHistory(req.body?.history);
    const includeAudio = Boolean(req.body?.includeAudio);

    if (!message) {
      res.status(400).json({ error: 'Please enter a message.' });
      return;
    }
    if (message.length > 1500) {
      res.status(400).json({ error: 'Message is too long. Please keep it under 1,500 characters.' });
      return;
    }

    const reply = await generateReply(history, message);

    let audioBase64: string | null = null;
    let audioMimeType: string | null = null;
    if (includeAudio) {
      try {
        const audio = await synthesizeSpeech(reply);
        if (audio) {
          audioBase64 = audio.data;
          audioMimeType = audio.mimeType;
        }
      } catch (ttsErr) {
        console.error('TTS error during chat:', ttsErr);
      }
    }

    res.json({ reply, audioBase64, audioMimeType });
  } catch (err) {
    console.error('Assistant chat error:', err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/assistant/voice', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Assistant service is not configured yet. Please check the API key in Settings > Secrets.',
      });
      return;
    }

    const audioData = typeof req.body?.audio === 'string' ? req.body.audio.trim() : '';
    const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'audio/webm';
    const history = normalizeHistory(req.body?.history);

    if (!audioData) {
      res.status(400).json({ error: 'No audio recording was received.' });
      return;
    }
    if (audioData.length > 10_000_000) {
      res.status(400).json({ error: 'Audio clip is too long. Please keep it under a minute.' });
      return;
    }

    const mimeType = normalizeAudioMime(rawMime);

    // 1. Transcribe the user's voice recording accurately
    const transcription = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioData,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: 'Transcribe this audio accurately in the exact language spoken. Return only the spoken words without commentary or quotes.',
        },
      ],
      store: false,
    });

    const transcript = transcription.output_text?.trim() || '';
    if (!transcript) {
      res.status(422).json({ error: "I couldn't hear anything clearly. Please try speaking again." });
      return;
    }

    // 2. Generate concise, voice-friendly assistant reply
    const reply = await generateReply(history, transcript);

    // 3. Synthesize natural WAV speech reply
    let audioBase64: string | null = null;
    let audioMimeType: string | null = null;
    try {
      const audio = await synthesizeSpeech(reply);
      if (audio) {
        audioBase64 = audio.data;
        audioMimeType = audio.mimeType;
      }
    } catch (ttsErr) {
      console.error('TTS error during voice turn:', ttsErr);
    }

    res.json({
      transcript,
      reply,
      audioBase64,
      audioMimeType,
    });
  } catch (err) {
    console.error('Assistant voice error:', err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/assistant/tts', async (req: Request, res: Response) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Assistant service is not configured yet. Please check the API key in Settings > Secrets.',
      });
      return;
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text) {
      res.status(400).json({ error: 'Text is required for speech playback.' });
      return;
    }

    const audio = await synthesizeSpeech(text);
    if (!audio) {
      res.status(502).json({ error: 'Could not generate speech audio right now.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      audioMimeType: audio.mimeType,
    });
  } catch (err) {
    console.error('Assistant TTS error:', err);
    const formatted = formatApiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fazal A/C Shop server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
