import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, FileJson, ImageDown, Save, Smartphone, Trash2, Upload } from 'lucide-react';
import { M3ColorScheme, ShapeStyle } from '../utils/m3Color';
import { createZipArchive } from '../utils/zipExporter';
import { ThemeParkPhonePreview } from './ThemeParkPhonePreview';
import {
  THEME_PARK_PROFILES_STORAGE_KEY,
  ThemeParkSavedProfile,
  buildThemeParkTokenMap,
  generateThemeParkJson,
  generateThemeParkRecipeText,
} from '../utils/studioNextGen';
import {
  generateThemeParkReadme,
  parseThemeParkExportJson,
} from '../utils/studioCraftPack';

interface ThemeParkKitSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
  shapeStyle: ShapeStyle;
  onTriggerSnackbar: (msg: string) => void;
  onImportThemeParkPack?: (pack: {
    seedHex: string;
    isDark: boolean;
    shapeStyle: ShapeStyle;
    name: string;
  }) => void;
}

function loadProfiles(): ThemeParkSavedProfile[] {
  try {
    const raw = window.localStorage.getItem(THEME_PARK_PROFILES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ThemeParkSavedProfile[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function ThemeParkKitSection({
  scheme,
  seedHex,
  isDark,
  shapeStyle,
  onTriggerSnackbar,
  onImportThemeParkPack,
}: ThemeParkKitSectionProps) {
  const [profileName, setProfileName] = useState('My Theme Park Pack');
  const [activeSection, setActiveSection] = useState<'Basic' | 'Quick Panel' | 'Keyboard' | 'Volume Panel' | 'Icons' | 'Messages'>('Quick Panel');
  const [previewMode, setPreviewMode] = useState<'phone' | 'wallpaper'>('phone');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<ThemeParkSavedProfile[]>(loadProfiles);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sheetCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const tokens = useMemo(
    () => buildThemeParkTokenMap(scheme, isDark, shapeStyle),
    [scheme, isDark, shapeStyle],
  );

  // Render crisp 1080×1920 seed wallpaper canvas Theme Park samples cleanly
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, scheme.surface);
    grad.addColorStop(0.45, scheme.primaryContainer);
    grad.addColorStop(1, scheme.secondaryContainer);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Distinct M3 color orbs so Theme Park's palette extractor picks up primary, secondary, tertiary
    const orbs = [
      { x: w * 0.28, y: h * 0.3, r: w * 0.38, color: scheme.primary },
      { x: w * 0.78, y: h * 0.48, r: w * 0.32, color: scheme.tertiary },
      { x: w * 0.36, y: h * 0.74, r: w * 0.34, color: scheme.secondary },
    ];
    for (const orb of orbs) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = orb.color;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, [scheme]);

  // Render crisp 1080×1920 labeled Palette Sheet PNG for Good Lock split-screen reference
  useEffect(() => {
    const canvas = sheetCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = scheme.surface;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = scheme.onSurface;
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText(profileName || 'Theme Park Export', 64, 96);
    ctx.font = '24px monospace';
    ctx.fillStyle = scheme.onSurfaceVariant;
    ctx.fillText(`Seed ${seedHex.toUpperCase()}  ·  ${isDark ? 'Dark' : 'Light'}  ·  ${shapeStyle}`, 64, 140);

    let y = 210;
    const grouped: Record<string, typeof tokens> = {};
    for (const t of tokens) {
      if (!grouped[t.section]) grouped[t.section] = [];
      grouped[t.section].push(t);
    }
    for (const [sec, list] of Object.entries(grouped)) {
      ctx.fillStyle = scheme.primary;
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.fillText(sec.toUpperCase(), 64, y);
      y += 22;
      const colW = (w - 152) / 2;
      list.forEach((t, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const x = 64 + col * (colW + 24);
        const ry = y + row * 72;
        ctx.fillStyle = t.hex;
        ctx.fillRect(x, ry, 52, 52);
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.18)';
        ctx.strokeRect(x, ry, 52, 52);
        ctx.fillStyle = scheme.onSurface;
        ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.fillText(t.label, x + 66, ry + 24);
        ctx.fillStyle = scheme.onSurfaceVariant;
        ctx.font = '18px monospace';
        ctx.fillText(t.hex, x + 66, ry + 48);
      });
      y += Math.ceil(list.length / 2) * 72 + 44;
    }
  }, [scheme, tokens, profileName, seedHex, isDark, shapeStyle]);

  const getCanvasPngBytes = async (canvas: HTMLCanvasElement | null): Promise<Uint8Array | null> => {
    if (!canvas) return null;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png'),
    );
    if (!blob) return null;
    return new Uint8Array(await blob.arrayBuffer());
  };

  const getWallpaperPngBytes = async (): Promise<Uint8Array | null> => getCanvasPngBytes(canvasRef.current);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(profileName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'theme-park')}-seed-wallpaper.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onTriggerSnackbar('Downloaded Theme Park seed wallpaper PNG');
  };

  const handleDownloadPaletteSheet = () => {
    const canvas = sheetCanvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(profileName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'theme-park')}-palette-sheet.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    onTriggerSnackbar('Downloaded Theme Park Palette Sheet PNG');
  };

  const handleExportJson = () => {
    const cleanName = profileName.trim() || 'Theme Park Profile';
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'theme-park-pack';
    const recipeJson = generateThemeParkJson(cleanName, tokens, seedHex, isDark, shapeStyle);
    const blob = new Blob([recipeJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.themepark.json`;
    a.click();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Exported ${slug}.themepark.json`);
  };

  const handleImportJsonFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseThemeParkExportJson(text);
      if (!parsed) {
        onTriggerSnackbar('Invalid Theme Park JSON file');
        return;
      }
      setProfileName(parsed.name);
      onImportThemeParkPack?.({
        seedHex: parsed.seedHex,
        isDark: parsed.isDark,
        shapeStyle: parsed.shapeStyle,
        name: parsed.name,
      });
      onTriggerSnackbar(`Imported "${parsed.name}" (${parsed.tokenCount} tokens)`);
    } catch {
      onTriggerSnackbar('Could not read JSON file');
    }
  };

  const handleDownloadZip = async () => {
    const cleanName = profileName.trim() || 'Theme Park Profile';
    const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'theme-park-pack';
    const recipeTxt = generateThemeParkRecipeText(cleanName, tokens, seedHex, isDark, shapeStyle);
    const recipeJson = generateThemeParkJson(cleanName, tokens, seedHex, isDark, shapeStyle);
    const readmeTxt = generateThemeParkReadme(cleanName);
    const pngBytes = await getWallpaperPngBytes();
    const sheetBytes = await getCanvasPngBytes(sheetCanvasRef.current);

    const entries = [
      { path: 'README_IMPORT_STEPS.txt', content: readmeTxt },
      { path: 'theme_park_recipe.txt', content: recipeTxt },
      { path: 'theme_park_tokens.json', content: recipeJson },
      {
        path: 'values/colors.xml',
        content: `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${tokens
          .map((t) => `    <color name="tp_${t.section.toLowerCase().replace(/\s+/g, '_')}_${t.label.toLowerCase().replace(/[^a-z0-9]+/g, '_')}">${t.hex}</color>`)
          .join('\n')}\n</resources>\n`,
      },
      ...(pngBytes ? [{ path: 'theme_park_seed_wallpaper.png', content: pngBytes }] : []),
      ...(sheetBytes ? [{ path: 'theme_park_palette_sheet.png', content: sheetBytes }] : []),
    ];

    const zipBytes = createZipArchive(entries);
    const copyBuf = new Uint8Array(zipBytes.byteLength);
    copyBuf.set(zipBytes);
    const blob = new Blob([copyBuf.buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-theme-park-export.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onTriggerSnackbar(`Exported Theme Park Bundle (${entries.length} files)`);
  };

  const handleSaveProfile = () => {
    const name = profileName.trim() || 'Saved Theme Park Theme';
    const next: ThemeParkSavedProfile[] = [
      {
        id: `tp-${Date.now().toString(36)}`,
        name,
        savedAt: new Date().toISOString(),
        seedHex,
        isDark,
        shapeStyle,
        tokens,
      },
      ...profiles,
    ].slice(0, 12);
    setProfiles(next);
    try {
      window.localStorage.setItem(THEME_PARK_PROFILES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota restrictions
    }
    onTriggerSnackbar(`Saved Theme Park profile "${name}"`);
  };

  const handleDeleteProfile = (id: string) => {
    const next = profiles.filter((p) => p.id !== id);
    setProfiles(next);
    try {
      window.localStorage.setItem(THEME_PARK_PROFILES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const handleCopyHex = async (key: string, hex: string, label: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // Ignore
    }
    setCopiedKey(key);
    onTriggerSnackbar(`Copied ${label}: ${hex}`);
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  const sectionTokens = tokens.filter((t) => t.section === activeSection);
  const sections: ('Basic' | 'Quick Panel' | 'Keyboard' | 'Volume Panel' | 'Icons' | 'Messages')[] = [
    'Basic',
    'Quick Panel',
    'Keyboard',
    'Volume Panel',
    'Icons',
    'Messages',
  ];

  return (
    <section
      aria-label="Samsung Good Lock Theme Park Compatibility Kit"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Smartphone className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Samsung Good Lock Theme Park Kit
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Save Theme Park profiles, download a seed wallpaper PNG that Theme Park samples automatically, and copy exact hex codes for every Galaxy panel.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleImportJsonFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={handleDownloadPaletteSheet}
            className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
          >
            <ImageDown className="w-3.5 h-3.5" />
            Palette Sheet
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
          >
            <ImageDown className="w-3.5 h-3.5" />
            Seed PNG
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Download className="w-3.5 h-3.5" />
            Export Theme Park Bundle
          </button>
        </div>
      </div>

      {/* Save Named Profile Row */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={profileName}
          onChange={(e) => setProfileName(e.target.value)}
          aria-label="Theme Park profile name"
          placeholder="Name your Theme Park profile..."
          className="h-9 flex-1 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
        />
        <button
          type="button"
          onClick={handleSaveProfile}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Save Profile
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live One UI Preview / Generated Seed Wallpaper */}
        <div className="lg:col-span-4 flex flex-col items-center gap-2.5">
          <div className="inline-flex p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => setPreviewMode('phone')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${
                previewMode === 'phone'
                  ? 'bg-white dark:bg-neutral-800 shadow-xs text-neutral-900 dark:text-neutral-100'
                  : 'text-neutral-500'
              }`}
            >
              One UI Preview
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('wallpaper')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md cursor-pointer ${
                previewMode === 'wallpaper'
                  ? 'bg-white dark:bg-neutral-800 shadow-xs text-neutral-900 dark:text-neutral-100'
                  : 'text-neutral-500'
              }`}
            >
              Seed Wallpaper
            </button>
          </div>

          {previewMode === 'phone' && (
            <ThemeParkPhonePreview
              scheme={scheme}
              section={activeSection}
              isDark={isDark}
              shapeStyle={shapeStyle}
            />
          )}

          <canvas
            ref={canvasRef}
            width={540}
            height={960}
            className={
              previewMode === 'wallpaper'
                ? 'w-full max-w-[200px] aspect-[9/16] rounded-2xl border border-black/15 shadow-sm'
                : 'hidden'
            }
          />
          <canvas
            ref={sheetCanvasRef}
            width={1080}
            height={1920}
            className="hidden"
          />
          <p className="text-[11px] text-center text-neutral-500 max-w-[230px] leading-snug">
            {previewMode === 'phone'
              ? `Live simulated One UI ${activeSection} driven by your active M3 tokens.`
              : 'Import this PNG in Good Lock → Theme Park → Create new to auto-extract your M3 palette.'}
          </p>
        </div>

        {/* Hex Mapping Sheet */}
        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {sections.map((sec) => {
              const active = activeSection === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveSection(sec)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border cursor-pointer ${
                    active ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                  }`}
                  style={
                    active ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer } : undefined
                  }
                >
                  {sec}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {sectionTokens.map((t) => {
              const key = `${t.section}-${t.label}`;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleCopyHex(key, t.hex, t.label)}
                  className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70 hover:bg-neutral-100 dark:hover:bg-neutral-800/70 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-7 h-7 rounded-lg shrink-0 border border-black/15"
                      style={{ backgroundColor: t.hex }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                        {t.label}
                      </div>
                      <div className="text-[10px] font-mono text-neutral-500">
                        {t.hex} · {t.m3Source}
                      </div>
                    </div>
                  </div>
                  {copiedKey === key ? (
                    <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Saved Theme Park Profiles */}
          {profiles.length > 0 && (
            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
              <div className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Saved Theme Park Profiles ({profiles.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {profiles.map((p) => (
                  <div
                    key={p.id}
                    className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-xs"
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: p.seedHex }}
                    />
                    <span className="font-medium">{p.name}</span>
                    <span className="font-mono text-[10px] text-neutral-500">{p.isDark ? 'Dark' : 'Light'}</span>
                    <button
                      type="button"
                      aria-label={`Delete Theme Park profile ${p.name}`}
                      onClick={() => handleDeleteProfile(p.id)}
                      className="text-neutral-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="text-[11px] text-neutral-500">
            Samsung keeps Theme Park&apos;s internal project file format closed, so the included seed wallpaper PNG + hex recipe + <span className="font-mono">colors.xml</span> ZIP is the reliable cross-device format for recreating your exact Studio theme in Good Lock.
          </p>
        </div>
      </div>
    </section>
  );
}
