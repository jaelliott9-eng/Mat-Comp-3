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

const AI_MODELS = {
  openai: new Set(['gpt-4.1-mini', 'gpt-4.1']),
  gemini: new Set(['gemini-2.5-flash', 'gemini-2.5-pro']),
} as const;
type AiProvider = keyof typeof AI_MODELS;
function validProvider(value: unknown): value is AiProvider {
  return value === 'openai' || value === 'gemini';
}
function safeProviderError(provider: AiProvider, status: number): string {
  if (status === 401 || status === 403) return `${provider === 'openai' ? 'OpenAI' : 'Gemini'} rejected this API key. Check that it is correct and active.`;
  if (status === 429) return 'The provider rate limit or quota was reached. Check your API usage and billing.';
  if (status === 404) return 'The selected AI model is unavailable for this API key. Try another listed model.';
  return 'The AI provider could not complete the request. Please try again.';
}

app.post('/api/ai/test', aiBuildLimiter, async (req, res) => {
  const { provider, apiKey } = req.body ?? {};
  if (!validProvider(provider) || typeof apiKey !== 'string' || apiKey.trim().length < 12 || apiKey.length > 512) {
    res.status(400).json({ error: 'Choose a provider and enter a valid API key.' });
    return;
  }
  try {
    const endpoint = provider === 'openai' ? 'https://api.openai.com/v1/models' : 'https://generativelanguage.googleapis.com/v1beta/models';
    const response = await fetch(endpoint, {
      headers: provider === 'openai' ? { Authorization: `Bearer ${apiKey.trim()}` } : { 'x-goog-api-key': apiKey.trim() },
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      res.status(response.status === 429 ? 429 : 400).json({ error: safeProviderError(provider, response.status) });
      return;
    }
    res.json({ ok: true, provider, message: `${provider === 'openai' ? 'OpenAI' : 'Google Gemini'} API key verified.` });
  } catch {
    res.status(502).json({ error: 'Could not reach the AI provider. Check your connection and try again.' });
  }
});

app.post('/api/ai/build-helper', aiBuildLimiter, async (req, res) => {
  const { provider, apiKey, model, mode, prompt, themeContext } = (req.body ?? {}) as {
    provider?: unknown; apiKey?: unknown; model?: unknown; mode?: string; prompt?: string;
    themeContext?: { seedHex?: string; isDark?: boolean; shapeStyle?: string; contrastLevel?: string; packageName?: string };
  };
  if (!validProvider(provider) || typeof apiKey !== 'string' || apiKey.trim().length < 12 || apiKey.length > 512) {
    res.status(400).json({ error: 'Open AI Provider Setup and enter your API key before running the helper.' });
    return;
  }
  if (typeof model !== 'string' || !AI_MODELS[provider].has(model as never)) {
    res.status(400).json({ error: 'Choose a supported AI model.' });
    return;
  }
  if (!prompt || typeof prompt !== 'string' || !prompt.trim() || prompt.length > 20000) {
    res.status(400).json({ error: 'Prompt is required and must be under 20,000 characters.' });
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
    let generatedText = '';
    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey.trim()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, instructions: `${systemGuide}${contextSummary}`, input: prompt.trim(), store: false }),
        signal: AbortSignal.timeout(85000),
      });
      if (!response.ok) {
        res.status(response.status === 429 ? 429 : 502).json({ error: safeProviderError(provider, response.status) });
        return;
      }
      const data = await response.json() as { output_text?: string; output?: Array<{ content?: Array<{ type?: string; text?: string }> }> };
      generatedText = data.output_text || data.output?.flatMap((item) => item.content ?? [])
        .filter((item) => item.type === 'output_text' && item.text).map((item) => item.text).join('\n') || '';
    } else {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'x-goog-api-key': apiKey.trim(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: `${systemGuide}${contextSummary}` }] },
          contents: [{ role: 'user', parts: [{ text: prompt.trim() }] }],
          generationConfig: { temperature: 0.4 },
        }),
        signal: AbortSignal.timeout(85000),
      });
      if (!response.ok) {
        res.status(response.status === 429 ? 429 : 502).json({ error: safeProviderError(provider, response.status) });
        return;
      }
      const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
      generatedText = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '';
    }
    res.json({ text: generatedText || 'No response text generated.', model, provider });
  } catch {
    res.status(502).json({ error: 'The AI provider timed out or could not be reached. Please try again.' });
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
