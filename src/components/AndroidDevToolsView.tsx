import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  FileCheck2,
  FileCode2,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  ANDROID_DEV_COMMANDS,
  GradleSetupConfig,
  convertDpSpToPixels,
  generateAppGradleKts,
  generateVersionCatalogToml,
  isTouchTargetCompliant,
} from '../utils/androidDevTools';
import { ContrastLevel, M3ColorScheme, ShapeStyle } from '../utils/m3Color';
import {
  SEASONAL_ANIMATION_PRESETS,
  SeasonalAnimationId,
  WEATHER_ANIMATION_PRESETS,
  resolveSeasonalMeta,
} from '../utils/seasonalAnimations';
import { LiveWeatherSyncResult } from '../utils/liveWeatherAndDevices';
import {
  buildApiUrl,
  formatAiFetchError,
  formatApiHttpError,
  isNativeCapacitorWebView,
  isValidServerBaseUrl,
  readJsonSafely,
  resolveApiBaseUrl,
  saveStoredApiBaseUrl,
} from '../utils/apiBase';
import { LiveWeatherSyncBar } from './LiveWeatherSyncBar';
import { SeasonalTextBoxEffect } from './SeasonalTextBoxEffect';
import { AdaptiveLayoutSimulator } from './AdaptiveLayoutSimulator';
import { WearOsPreviewSection } from './WearOsPreviewSection';
import { QuickSettingsTileBuilderSection } from './QuickSettingsTileBuilderSection';
import { ApkBudgetCheckerSection } from './ApkBudgetCheckerSection';

export interface AiPrefillRequest {
  id: number;
  mode: 'compose-gen' | 'gradle-debug' | 'a11y-audit';
  prompt: string;
}

interface AndroidDevToolsViewProps {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  prefillRequest: AiPrefillRequest | null;
  gradleConfig: GradleSetupConfig;
  onChangeGradleConfig: (next: GradleSetupConfig) => void;
  onOpenImportDevCode: () => void;
  onOpenBuildChecklist: () => void;
  onTriggerSnackbar: (msg: string) => void;
  aiBoxSeason?: SeasonalAnimationId;
  onChangeAiBoxSeason?: (season: SeasonalAnimationId) => void;
  importedFontBytes?: number;
  importedFontName?: string;
}

export function AndroidDevToolsView({
  scheme,
  seedHex,
  isDark,
  shapeStyle,
  contrastLevel,
  prefillRequest,
  gradleConfig,
  onChangeGradleConfig,
  onOpenImportDevCode,
  onOpenBuildChecklist,
  onTriggerSnackbar,
  aiBoxSeason = 'winter-snow',
  onChangeAiBoxSeason,
  importedFontBytes,
  importedFontName,
}: AndroidDevToolsViewProps) {
  const [dpInput, setDpInput] = useState(48);
  const [spInput, setSpInput] = useState(16);
  const [fontScale, setFontScale] = useState(1.0);

  const [gradleTab, setGradleTab] = useState<'toml' | 'kts'>('toml');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [aiMode, setAiMode] = useState<'compose-gen' | 'gradle-debug' | 'a11y-audit'>('compose-gen');
  const [aiPrompt, setAiPrompt] = useState(
    'Create a Material 3 Android settings card with a custom clock preview toggle and dynamic color chips.',
  );
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [serverUrlInput, setServerUrlInput] = useState<string>(() => resolveApiBaseUrl());
  const [showServerUrlBox, setShowServerUrlBox] = useState<boolean>(
    () => isNativeCapacitorWebView() && !resolveApiBaseUrl(),
  );
  const [serverCheckStatus, setServerCheckStatus] = useState<string | null>(null);
  const [aiProvider, setAiProvider] = useState<'openai' | 'gemini'>('openai');
  const [aiModel, setAiModel] = useState('gpt-4.1-mini');
  const [aiApiKey, setAiApiKey] = useState('');
  const [aiKeyVerified, setAiKeyVerified] = useState(false);
  const [aiKeyStatus, setAiKeyStatus] = useState<string | null>(null);
  const [testingAiKey, setTestingAiKey] = useState(false);
  const [checkingServer, setCheckingServer] = useState(false);
  const [autoWeatherCycle, setAutoWeatherCycle] = useState(false);
  const [liveWeather, setLiveWeather] = useState<LiveWeatherSyncResult | null>(null);

  const handleSaveAndTestServerUrl = async () => {
    const trimmed = serverUrlInput.trim();
    if (!isValidServerBaseUrl(trimmed)) {
      setServerCheckStatus('Enter a valid https:// or http:// server URL.');
      return;
    }
    const saved = saveStoredApiBaseUrl(trimmed);
    setServerUrlInput(saved);
    if (!saved) {
      setServerCheckStatus('Cleared custom server URL.');
      setAiError(null);
      return;
    }
    setCheckingServer(true);
    setServerCheckStatus('Testing connection...');
    try {
      const res = await fetch(buildApiUrl('/api/health', saved), {
        signal: AbortSignal.timeout(10000),
      });
      const parsed = await readJsonSafely<{ ok?: boolean; aiConfigured?: boolean }>(res);
      if (parsed.ok && parsed.data?.ok) {
        setAiError(null);
        setServerCheckStatus(
          parsed.data.aiConfigured
            ? 'Connected! AI Helper is ready to use.'
            : 'Server connected, but AI is not configured on that server yet.',
        );
        onTriggerSnackbar('Server URL saved & connected');
      } else {
        setServerCheckStatus(
          `Saved, but health check returned HTTP ${parsed.status}. Make sure the URL points to your published studio server.`,
        );
      }
    } catch {
      setServerCheckStatus(
        'Saved, but could not reach that server URL. Confirm it is published and publicly accessible.',
      );
    } finally {
      setCheckingServer(false);
    }
  };

  useEffect(() => {
    if (!autoWeatherCycle || !onChangeAiBoxSeason) return;
    const weatherIds = WEATHER_ANIMATION_PRESETS.map((w) => w.id);
    const id = window.setInterval(() => {
      const idx = weatherIds.indexOf(aiBoxSeason);
      onChangeAiBoxSeason(weatherIds[(idx + 1) % weatherIds.length]);
    }, 3600);
    return () => window.clearInterval(id);
  }, [autoWeatherCycle, aiBoxSeason, onChangeAiBoxSeason]);

  useEffect(() => {
    if (!prefillRequest) return;
    setAiMode(prefillRequest.mode);
    setAiPrompt(prefillRequest.prompt);
  }, [prefillRequest]);

  const densityRows = useMemo(
    () => convertDpSpToPixels(dpInput, spInput, fontScale),
    [dpInput, spInput, fontScale],
  );
  const touchCompliant = isTouchTargetCompliant(dpInput);

  const gradleOutput = useMemo(
    () =>
      gradleTab === 'toml'
        ? generateVersionCatalogToml(gradleConfig)
        : generateAppGradleKts(gradleConfig),
    [gradleTab, gradleConfig],
  );

  const copyText = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedId(id);
    onTriggerSnackbar(`Copied ${label}`);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleTestAiKey = async () => {
    if (!aiApiKey.trim()) { setAiKeyStatus('Enter your API key first.'); return; }
    setTestingAiKey(true); setAiKeyVerified(false); setAiKeyStatus('Testing API key...');
    try {
      const res = await fetch(buildApiUrl('/api/ai/test', resolveApiBaseUrl()), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: aiProvider, apiKey: aiApiKey.trim() }),
        signal: AbortSignal.timeout(15000),
      });
      const parsed = await readJsonSafely<{ ok?: boolean; message?: string; error?: string }>(res);
      if (res.ok && parsed.data?.ok) { setAiKeyVerified(true); setAiKeyStatus(parsed.data.message ?? 'API key verified.'); }
      else setAiKeyStatus(parsed.data?.error ?? `Connection test failed (HTTP ${res.status}).`);
    } catch { setAiKeyStatus('Could not reach the server. Check the Studio Server URL and try again.'); }
    finally { setTestingAiKey(false); }
  };

  const handleRunAiHelper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || aiLoading) return;
    const apiBase = resolveApiBaseUrl();
    const isNative = isNativeCapacitorWebView();
    if (isNative && !apiBase) { setAiError(formatAiFetchError(null, true, '')); return; }
    if (!aiApiKey.trim() || !aiKeyVerified) {
      setAiError('Open AI Provider Setup, enter your API key, and test the connection first.');
      setAiKeyStatus('API key setup is required before using AI.');
      return;
    }
    setAiLoading(true); setAiError(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 90000);
    try {
      const res = await fetch(buildApiUrl('/api/ai/build-helper', apiBase), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({
          provider: aiProvider, apiKey: aiApiKey.trim(), model: aiModel, mode: aiMode, prompt: aiPrompt,
          themeContext: { seedHex, isDark, shapeStyle, contrastLevel, packageName: gradleConfig.packageName },
        }),
      });
      const parsed = await readJsonSafely<{ text?: string; error?: string }>(res);
      if (!parsed.ok) setAiError(formatApiHttpError(parsed.status, parsed.data?.error));
      else if (!parsed.data) setAiError('AI server returned an unexpected non-JSON response. Please try again.');
      else setAiResponse(parsed.data.text ?? '');
    } catch (err) { setAiError(formatAiFetchError(err, isNative, apiBase)); }
    finally { window.clearTimeout(timeoutId); setAiLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Android Dev Tools &amp; AI Build Helper
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 mt-0.5">
            DP/SP density math, WindowSizeClass breakpoints, Gradle Version Catalogs, ADB commands, and Compose AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenBuildChecklist}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            Gradle &amp; Manifest Checklist
          </button>
          <button
            type="button"
            onClick={onOpenImportDevCode}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            Import Dev Code
          </button>
        </div>
      </div>

      {/* AI Build Helper */}
      <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: scheme.primary }} />
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              AI Compose &amp; Gradle Build Helper
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'compose-gen', label: 'Compose UI' },
                { id: 'gradle-debug', label: 'Gradle Fix' },
                { id: 'a11y-audit', label: 'A11y Audit' },
              ] as const
            ).map((mode) => {
              const active = aiMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setAiMode(mode.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border cursor-pointer ${
                    active
                      ? 'border-transparent'
                      : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                  }`}
                  style={
                    active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                  }
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>


        <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h3 className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">AI Provider Setup</h3>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">Connect your own provider API key. The key stays only in this open app session.</p></div>
            {aiKeyVerified && <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Connection verified</span>}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className="text-[11px] text-neutral-600 dark:text-neutral-300 space-y-1"><span className="block">AI Provider</span>
              <select value={aiProvider} onChange={(e) => { const next=e.target.value as 'openai'|'gemini'; setAiProvider(next); setAiModel(next==='openai'?'gpt-4.1-mini':'gemini-2.5-flash'); setAiKeyVerified(false); setAiKeyStatus(null); }} className="w-full h-9 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs">
                <option value="openai">OpenAI</option><option value="gemini">Google Gemini</option>
              </select>
            </label>
            <label className="text-[11px] text-neutral-600 dark:text-neutral-300 space-y-1"><span className="block">Model</span>
              <select value={aiModel} onChange={(e)=>setAiModel(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs">
                {aiProvider==='openai'?<><option value="gpt-4.1-mini">GPT-4.1 mini</option><option value="gpt-4.1">GPT-4.1</option></>:<><option value="gemini-2.5-flash">Gemini 2.5 Flash</option><option value="gemini-2.5-pro">Gemini 2.5 Pro</option></>}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <input type="password" autoComplete="off" value={aiApiKey} onChange={(e)=>{setAiApiKey(e.target.value);setAiKeyVerified(false);setAiKeyStatus(null);}} placeholder={aiProvider==='openai'?'Paste OpenAI API key':'Paste Gemini API key'} aria-label="AI provider API key" className="flex-1 min-w-[190px] h-9 px-3 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"/>
            <button type="button" disabled={testingAiKey||!aiApiKey.trim()} onClick={handleTestAiKey} className="h-9 px-3.5 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50" style={{backgroundColor:scheme.primary,color:scheme.onPrimary}}>{testingAiKey?'Testing...':'Test Connection'}</button>
            <button type="button" onClick={()=>{setAiApiKey('');setAiKeyVerified(false);setAiKeyStatus('API key cleared from this app session.');setAiError(null);}} className="h-9 px-3 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300">Clear</button>
          </div>
          {aiKeyStatus&&<p className="text-[11px] text-neutral-600 dark:text-neutral-300">{aiKeyStatus}</p>}
          <p className="text-[10px] leading-relaxed text-neutral-500 dark:text-neutral-400">Your key is sent over HTTPS to the Studio backend for each request. It is not saved to local storage or Render. API usage is billed by your selected provider.</p>
        </div>
        <form onSubmit={handleRunAiHelper} className="space-y-3">
          {(() => {
            const seasonMeta = resolveSeasonalMeta(aiBoxSeason);
            const hasSeason = aiBoxSeason !== 'none';
            return (
              <div
                className={`relative overflow-hidden transition-all ${
                  hasSeason
                    ? 'rounded-[24px] p-4 border shadow-md'
                    : 'rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 p-3'
                }`}
                style={
                  hasSeason
                    ? {
                        borderColor: seasonMeta.frostedBorder,
                      }
                    : undefined
                }
              >
                <SeasonalTextBoxEffect season={aiBoxSeason} active={hasSeason} />
                <div className="relative z-10 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="ai-prompt-textbox"
                      className="text-[11px] font-medium"
                      style={{ color: hasSeason ? seasonMeta.badgeTextHex : scheme.onSurfaceVariant }}
                    >
                      Prompt Composer
                    </label>
                    {onChangeAiBoxSeason && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          aria-pressed={autoWeatherCycle}
                          onClick={() => {
                            const next = !autoWeatherCycle;
                            setAutoWeatherCycle(next);
                            if (next && !aiBoxSeason.startsWith('weather-')) {
                              onChangeAiBoxSeason('weather-rain');
                            }
                            onTriggerSnackbar(
                              next
                                ? 'Live Weather Simulation cycling in AI Prompt Box'
                                : 'Paused AI Prompt Box weather cycle',
                            );
                          }}
                          className={`h-7 px-2 text-[11px] font-medium rounded-lg border inline-flex items-center gap-1 cursor-pointer ${
                            autoWeatherCycle
                              ? 'border-transparent bg-amber-300 text-slate-950'
                              : hasSeason
                                ? 'bg-slate-900/70 text-white border-white/25'
                                : 'bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 border-neutral-200 dark:border-neutral-700'
                          }`}
                        >
                          <RefreshCw className={`w-3 h-3 ${autoWeatherCycle ? 'animate-spin' : ''}`} />
                          {autoWeatherCycle ? 'Cycling Weather' : 'Simulate Weather'}
                        </button>
                        <select
                          id="ai-prompt-season-select"
                          aria-label="Seasonal & Weather Text Box Animation"
                          value={aiBoxSeason}
                          onChange={(e) => {
                            setAutoWeatherCycle(false);
                            const next = e.target.value as SeasonalAnimationId;
                            onChangeAiBoxSeason(next);
                            const chosen = resolveSeasonalMeta(next);
                            onTriggerSnackbar(
                              next === 'none'
                                ? 'Disabled AI text box animation'
                                : `Applied ${chosen.label} to AI text box`,
                            );
                          }}
                          className={`h-7 px-2 text-[11px] font-medium rounded-lg border outline-none cursor-pointer ${
                            hasSeason
                              ? 'bg-slate-900/70 text-white border-white/25'
                              : 'bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border-neutral-200 dark:border-neutral-700'
                          }`}
                        >
                          <optgroup label="Seasonal Scenes">
                            {SEASONAL_ANIMATION_PRESETS.map((preset) => (
                              <option
                                key={preset.id}
                                value={preset.id}
                                className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
                              >
                                FX: {preset.label}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Weather Simulations">
                            {WEATHER_ANIMATION_PRESETS.map((preset) => (
                              <option
                                key={preset.id}
                                value={preset.id}
                                className="bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
                              >
                                Weather: {preset.label}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </div>
                    )}
                  </div>
                  <textarea
                    id="ai-prompt-textbox"
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Describe a Compose screen, paste a Gradle error, or ask for an accessibility review..."
                    className={`w-full bg-transparent text-xs font-mono outline-none resize-y ${
                      hasSeason
                        ? 'text-white placeholder:text-white/65'
                        : 'text-neutral-900 dark:text-neutral-100'
                    }`}
                  />
                </div>
              </div>
            );
          })()}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-neutral-500">
              Context: {seedHex} · {isDark ? 'Dark' : 'Light'} · {gradleConfig.packageName}
            </span>
            <button
              type="submit"
              disabled={aiLoading || !aiPrompt.trim()}
              className="inline-flex items-center gap-1.5 px-4 h-9 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {aiLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              {aiLoading ? 'Generating...' : 'Run AI Helper'}
            </button>
          </div>
        </form>

        {onChangeAiBoxSeason && (
          <LiveWeatherSyncBar
            scheme={scheme}
            packageName={gradleConfig.packageName}
            liveWeather={liveWeather}
            onSyncedWeather={(result) => {
              setAutoWeatherCycle(false);
              setLiveWeather(result);
              onChangeAiBoxSeason(result.mappedEffect);
            }}
            onTriggerSnackbar={onTriggerSnackbar}
          />
        )}

        {aiError && (
          <div className="p-3 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-xs text-red-700 dark:text-red-300 flex flex-wrap items-center justify-between gap-2">
            <span>{aiError}</span>
            <button
              type="button"
              onClick={() => setShowServerUrlBox((v) => !v)}
              className="underline font-semibold cursor-pointer shrink-0"
            >
              {showServerUrlBox ? 'Hide Server URL' : 'Set Server URL'}
            </button>
          </div>
        )}

        {showServerUrlBox && (
          <div className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-2">
            <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
              Studio Server URL (for Mobile APK)
            </div>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Paste your published studio HTTPS URL here to connect AI Helper immediately without rebuilding the APK.
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                type="url"
                value={serverUrlInput}
                onChange={(e) => setServerUrlInput(e.target.value)}
                placeholder="https://your-published-studio.run.app"
                aria-label="Studio Server URL"
                className="flex-1 min-w-[200px] h-9 px-3 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100"
              />
              <button
                type="button"
                disabled={checkingServer}
                onClick={handleSaveAndTestServerUrl}
                className="h-9 px-3.5 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                {checkingServer ? 'Testing...' : 'Save & Test'}
              </button>
            </div>
            {serverCheckStatus && (
              <p className="text-[11px] text-neutral-600 dark:text-neutral-300">
                {serverCheckStatus}
              </p>
            )}
          </div>
        )}

        {aiResponse && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Generated Output
              </span>
              <button
                type="button"
                onClick={() => copyText('ai-resp', aiResponse, 'AI output')}
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 dark:text-neutral-400 cursor-pointer"
              >
                {copiedId === 'ai-resp' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                Copy
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-xs font-mono leading-relaxed overflow-x-auto max-h-80 whitespace-pre-wrap">
              {aiResponse}
            </pre>
          </div>
        )}
      </section>

      {/* DP/SP Converter & WindowSizeClass */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* DP / SP Density Converter */}
        <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              DP / SP Density Calculator
            </h2>
            <span
              className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold"
              style={{
                backgroundColor: touchCompliant ? scheme.primaryContainer : scheme.errorContainer,
                color: touchCompliant ? scheme.onPrimaryContainer : scheme.onErrorContainer,
              }}
            >
              {touchCompliant ? '48dp Touch Target OK' : 'Below 48dp Minimum'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-neutral-500 mb-1">DP</label>
              <input
                type="number"
                min={0}
                value={dpInput}
                onChange={(e) => setDpInput(Number(e.target.value))}
                className="w-full h-9 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-500 mb-1">SP</label>
              <input
                type="number"
                min={0}
                value={spInput}
                onChange={(e) => setSpInput(Number(e.target.value))}
                className="w-full h-9 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-500 mb-1">Font Scale</label>
              <input
                type="number"
                step={0.05}
                min={0.5}
                max={2}
                value={fontScale}
                onChange={(e) => setFontScale(Number(e.target.value))}
                className="w-full h-9 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                  <th className="py-2 font-medium">Bucket</th>
                  <th className="py-2 font-medium">DPI</th>
                  <th className="py-2 font-medium text-right">DP &rarr; PX</th>
                  <th className="py-2 font-medium text-right">SP &rarr; PX</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800 font-mono tabular-nums">
                {densityRows.map((row) => (
                  <tr key={row.bucket.name}>
                    <td className="py-2 font-semibold">{row.bucket.name}</td>
                    <td className="py-2 text-neutral-500">{row.bucket.dpi}</td>
                    <td className="py-2 text-right">{row.pxFromDp}px</td>
                    <td className="py-2 text-right">{row.pxFromSp}px</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* WindowSizeClass Adaptive Layout Simulator */}
        <AdaptiveLayoutSimulator
          scheme={scheme}
          onTriggerSnackbar={onTriggerSnackbar}
        />
      </div>

      {/* Gradle Configurator & ADB Palette */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Gradle &amp; Version Catalog Generator
            </h2>
            <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950">
              <button
                type="button"
                onClick={() => setGradleTab('toml')}
                className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                  gradleTab === 'toml' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                }`}
              >
                libs.versions.toml
              </button>
              <button
                type="button"
                onClick={() => setGradleTab('kts')}
                className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                  gradleTab === 'kts' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                }`}
              >
                build.gradle.kts
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-500 mb-1">Package / Namespace</label>
              <input
                type="text"
                value={gradleConfig.packageName}
                onChange={(e) =>
                  onChangeGradleConfig({ ...gradleConfig, packageName: e.target.value })
                }
                className="w-full h-9 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-500 mb-1">Compose BOM</label>
              <input
                type="text"
                value={gradleConfig.composeBom}
                onChange={(e) =>
                  onChangeGradleConfig({ ...gradleConfig, composeBom: e.target.value })
                }
                className="w-full h-9 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {[
              { key: 'includeIconsExtended' as const, label: 'Icons Extended' },
              { key: 'includeNavigation' as const, label: 'Navigation Compose' },
              { key: 'includeAdaptive' as const, label: 'M3 Adaptive' },
              { key: 'includeHilt' as const, label: 'Hilt DI' },
            ].map((dep) => (
              <label key={dep.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={gradleConfig[dep.key]}
                  onChange={(e) =>
                    onChangeGradleConfig({ ...gradleConfig, [dep.key]: e.target.checked })
                  }
                  className="w-4 h-4 rounded"
                />
                {dep.label}
              </label>
            ))}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => copyText('gradle', gradleOutput, gradleTab)}
              className="absolute right-2.5 top-2.5 px-2.5 py-1 rounded-md bg-neutral-800 text-neutral-200 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              {copiedId === 'gradle' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              Copy
            </button>
            <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-60">
              <code>{gradleOutput}</code>
            </pre>
          </div>
        </section>

        {/* ADB & Compose CLI Palette */}
        <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-neutral-500" />
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              ADB &amp; Gradle Command Palette
            </h2>
          </div>

          <div className="space-y-2.5">
            {ANDROID_DEV_COMMANDS.map((cmd) => {
              const resolved = cmd.command(gradleConfig.packageName);
              return (
                <div
                  key={cmd.id}
                  className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      {cmd.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(cmd.id, resolved, cmd.title)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-600 dark:text-neutral-300 hover:underline cursor-pointer"
                    >
                      {copiedId === cmd.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      Copy
                    </button>
                  </div>
                  <div className="text-[11px] font-mono text-neutral-600 dark:text-neutral-400 break-all">
                    {resolved}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Wear OS Watch & Tile Preview */}
      <WearOsPreviewSection
        scheme={scheme}
        packageName={gradleConfig.packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Quick Settings Tile & Lock-Screen Shortcut Builder */}
      <QuickSettingsTileBuilderSection
        scheme={scheme}
        packageName={gradleConfig.packageName}
        onTriggerSnackbar={onTriggerSnackbar}
      />

      {/* Asset & APK Size Budget Checker */}
      <ApkBudgetCheckerSection
        scheme={scheme}
        importedFontBytes={importedFontBytes}
        importedFontName={importedFontName}
      />
    </div>
  );
}
