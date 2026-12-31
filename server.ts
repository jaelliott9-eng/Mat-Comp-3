import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { mapWmoCodeToWeatherEffect } from './src/utils/liveWeatherAndDevices';
import {
  UploadedThemeRecord,
  sanitizeUploadedThemeInput,
} from './src/utils/studioExpansion';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

const configuredOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

const appUrl = process.env.APP_URL?.trim();
const siblingAppUrl = appUrl
  ? appUrl.includes('://ais-dev-')
    ? appUrl.replace('://ais-dev-', '://ais-pre-')
    : appUrl.includes('://ais-pre-')
      ? appUrl.replace('://ais-pre-', '://ais-dev-')
      : ''
  : '';

const allowedOrigins = new Set([
  appUrl,
  siblingAppUrl,
  ...configuredOrigins,
  'http://localhost:3000',
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'ionic://localhost',
].filter(Boolean));

app.use(cors({
  origin: (origin, callback) => {
    callback(null, !origin || allowedOrigins.has(origin));
  },
}));

app.get('/api/health', (_req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  res.json({
    ok: true,
    aiConfigured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
  });
});

const aiBuildLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI requests. Please try again later.' },
});

app.post('/api/ai/build-helper', aiBuildLimiter, async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured in environment secrets.',
    });
    return;
  }

  const { mode, prompt, themeContext } = (req.body ?? {}) as {
    mode?: string;
    prompt?: string;
    themeContext?: {
      seedHex?: string;
      isDark?: boolean;
      shapeStyle?: string;
      contrastLevel?: string;
      packageName?: string;
    };
  };

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({ error: 'Prompt is required.' });
    return;
  }

  const systemGuide =
    mode === 'gradle-debug'
      ? 'You are a senior Android Gradle & Jetpack Compose build engineer. Diagnose dependency, Kotlin compiler, Compose BOM, and Version Catalog issues concisely with copyable build.gradle.kts or libs.versions.toml fixes.'
      : mode === 'a11y-audit'
        ? 'You are an Android Material 3 Accessibility specialist. Audit @Composable code for 48.dp touch targets, WCAG contrast, semantic contentDescription, and MaterialTheme.colorScheme token usage.'
        : 'You are a senior Jetpack Compose Material 3 engineer. Generate clean, idiomatic @Composable Kotlin code honoring MaterialTheme.colorScheme, MaterialTheme.typography, and MaterialTheme.shapes.';

  const contextSummary = themeContext
    ? `\nActive Studio Theme: seedHex=${themeContext.seedHex || '#6750A4'}, dark=${Boolean(themeContext.isDark)}, shape=${themeContext.shapeStyle || 'standard'}, contrast=${themeContext.contrastLevel || 'standard'}, package=${themeContext.packageName || 'com.studio.m3.app'}`
    : '';

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `${systemGuide}${contextSummary}`,
      input: prompt.trim(),
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    res.json({
      text: interaction.output_text ?? 'No response text generated.',
      model: 'gemini-helium',
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : 'Gemini request failed.';
    const lower = rawMsg.toLowerCase();
    let status = 502;
    let userMsg = rawMsg;

    if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
      status = 403;
      userMsg = 'Please verify your Gemini API key in Settings > Secrets.';
    } else if (lower.includes('resource_exhausted') || lower.includes('429')) {
      status = 429;
      userMsg = 'AI quota temporarily exceeded. Please wait a moment or check your billing-enabled key in Settings > Secrets.';
    } else if (lower.includes('not_found') || lower.includes('404')) {
      status = 404;
      userMsg = 'The configured AI model was not found.';
    }

    res.status(status).json({ error: userMsg });
  }
});


/* Provider-neutral customization AI. User keys are request-scoped and never persisted. */
const customizationAiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AI generation limit reached. Please wait and try again.' },
});

app.post('/api/ai/customize', customizationAiLimiter, async (req, res) => {
  const body = (req.body ?? {}) as {
    provider?: string; apiKey?: string; model?: string; prompt?: string; task?: string;
  };
  const provider = body.provider;
  const apiKey = typeof body.apiKey === 'string' ? body.apiKey.trim() : '';
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  const allowedProviders = ['openai', 'gemini', 'anthropic'];
  if (!provider || !allowedProviders.includes(provider)) {
    res.status(400).json({ error: 'Choose OpenAI, Gemini, or Anthropic.' }); return;
  }
  if (!apiKey || apiKey.length > 500) {
    res.status(400).json({ error: 'Enter a valid provider API key.' }); return;
  }
  if (!prompt || prompt.length > 8000) {
    res.status(400).json({ error: 'Prompt must be between 1 and 8,000 characters.' }); return;
  }

  const defaults: Record<string, string> = {
    openai: 'gpt-4.1-mini',
    gemini: 'gemini-2.5-flash',
    anthropic: 'claude-3-5-haiku-latest',
  };
  const model = typeof body.model === 'string' && /^[a-zA-Z0-9._:-]{1,100}$/.test(body.model)
    ? body.model : defaults[provider];

  try {
    let text = '';
    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST', signal: AbortSignal.timeout(45000),
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, messages: [
          { role: 'system', content: 'You are an expert Samsung Galaxy and Material 3 theme designer. Return only valid JSON matching the requested schema. No markdown fences.' },
          { role: 'user', content: prompt },
        ], response_format: { type: 'json_object' } }),
      });
      const data = await response.json() as any;
      if (!response.ok) throw new Error(data.error?.message || `OpenAI request failed (${response.status}).`);
      text = data.choices?.[0]?.message?.content || '';
    } else if (provider === 'gemini') {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST', signal: AbortSignal.timeout(45000),
        headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: 'You are an expert Samsung Galaxy and Material 3 theme designer. Return only valid JSON matching the requested schema. No markdown fences.' }] }, contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.7 } }),
      });
      const data = await response.json() as any;
      if (!response.ok) throw new Error(data.error?.message || `Gemini request failed (${response.status}).`);
      text = data.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '';
    } else {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST', signal: AbortSignal.timeout(45000),
        headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, max_tokens: 1800, system: 'You are an expert Samsung Galaxy and Material 3 theme designer. Return only valid JSON matching the requested schema. No markdown fences.', messages: [{ role: 'user', content: prompt }] }),
      });
      const data = await response.json() as any;
      if (!response.ok) throw new Error(data.error?.message || `Anthropic request failed (${response.status}).`);
      text = data.content?.filter((p: any) => p.type === 'text').map((p: any) => p.text).join('') || '';
    }
    if (!text) throw new Error('The AI provider returned an empty response.');
    res.json({ text, provider, model });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI provider request failed.';
    const status = /429|quota|rate.?limit/i.test(message) ? 429 : /401|403|api.?key|unauthorized|invalid.*key/i.test(message) ? 401 : 502;
    res.status(status).json({ error: message.slice(0, 500) });
  }
});

app.get('/api/weather/live', async (req, res) => {
  const rawCity = typeof req.query.city === 'string' ? req.query.city.trim() : '';
  if (!rawCity || rawCity.length > 80) {
    res.status(400).json({ error: 'Please enter a valid city name (1-80 characters).' });
    return;
  }

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(rawCity)}&count=1&language=en&format=json`,
      { signal: AbortSignal.timeout(6000) },
    );
    if (!geoRes.ok) {
      res.status(502).json({ error: 'Weather geocoding lookup failed.' });
      return;
    }
    const geoData = (await geoRes.json()) as {
      results?: Array<{ name: string; country?: string; latitude: number; longitude: number }>;
    };
    const match = geoData.results?.[0];
    if (!match) {
      res.status(404).json({ error: `City "${rawCity}" not found.` });
      return;
    }

    const wxRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${match.latitude}&longitude=${match.longitude}&current=temperature_2m,weather_code,wind_speed_10m`,
      { signal: AbortSignal.timeout(6000) },
    );
    if (!wxRes.ok) {
      res.status(502).json({ error: 'Weather forecast fetch failed.' });
      return;
    }
    const wxData = (await wxRes.json()) as {
      current?: { temperature_2m?: number; weather_code?: number; wind_speed_10m?: number };
    };
    const temp = Number(wxData.current?.temperature_2m ?? 18);
    const wmoCode = Number(wxData.current?.weather_code ?? 0);
    const windKmh = Number(wxData.current?.wind_speed_10m ?? 6);
    const mapped = mapWmoCodeToWeatherEffect(wmoCode, windKmh);

    res.json({
      city: match.name,
      country: match.country ?? '',
      temperatureC: temp,
      windKmh,
      wmoCode,
      conditionLabel: mapped.label,
      mappedEffect: mapped.effect,
      syncedAtIso: new Date().toISOString(),
    });
  } catch {
    res.status(502).json({ error: 'Unable to reach Open-Meteo live weather service.' });
  }
});

/* -------------------------------------------------------------------------- */
/* Persistent Uploaded Theme Library API                                      */
/* -------------------------------------------------------------------------- */

const THEMES_STORE_DIR = path.resolve(process.cwd(), 'data');
const THEMES_STORE_FILE = path.join(THEMES_STORE_DIR, 'uploaded-themes.json');
const MAX_UPLOADED_THEMES = 50;

function readUploadedThemes(): UploadedThemeRecord[] {
  try {
    if (!fs.existsSync(THEMES_STORE_FILE)) return [];
    const raw = fs.readFileSync(THEMES_STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UploadedThemeRecord[]) : [];
  } catch {
    return [];
  }
}

function writeUploadedThemes(list: UploadedThemeRecord[]): void {
  fs.mkdirSync(THEMES_STORE_DIR, { recursive: true });
  const tmpFile = `${THEMES_STORE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(list.slice(0, MAX_UPLOADED_THEMES), null, 2), 'utf-8');
  fs.renameSync(tmpFile, THEMES_STORE_FILE);
}

const themeUploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many theme uploads. Please wait a moment and try again.' },
});

app.get('/api/themes/library', (_req, res) => {
  res.json({ themes: readUploadedThemes() });
});

app.post('/api/themes/upload', themeUploadLimiter, (req, res) => {
  const checked = sanitizeUploadedThemeInput(req.body);
  if (!checked.ok) {
    res.status(400).json({ error: checked.error });
    return;
  }

  try {
    const existing = readUploadedThemes();
    const record: UploadedThemeRecord = {
      id: `thm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      ...checked.value,
      uploadedAt: new Date().toISOString(),
    };
    const next = [record, ...existing].slice(0, MAX_UPLOADED_THEMES);
    writeUploadedThemes(next);
    res.status(201).json({ theme: record, themes: next });
  } catch {
    res.status(500).json({ error: 'Unable to persist uploaded theme.' });
  }
});

app.delete('/api/themes/:id', themeUploadLimiter, (req, res) => {
  const id = req.params.id;
  if (!/^[a-zA-Z0-9_-]{4,64}$/.test(id)) {
    res.status(400).json({ error: 'Invalid theme ID.' });
    return;
  }
  try {
    const existing = readUploadedThemes();
    const next = existing.filter((t) => t.id !== id);
    if (next.length === existing.length) {
      res.status(404).json({ error: 'Theme not found.' });
      return;
    }
    writeUploadedThemes(next);
    res.json({ themes: next });
  } catch {
    res.status(500).json({ error: 'Unable to delete theme.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Compose Material 3 Studio running on http://localhost:${PORT}`);
  });
}

startServer();
