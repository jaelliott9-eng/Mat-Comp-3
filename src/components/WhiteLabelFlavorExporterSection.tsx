import { useMemo, useState } from 'react';
import { Archive, Check, Copy, Layers, Plus, Trash2 } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { StudioSavedPreset } from '../utils/studioPresets';
import {
  BrandFlavorSpec,
  buildGradleProductFlavorsBlock,
  buildWhiteLabelFlavorsZipEntries,
  sanitizeFlavorId,
} from '../utils/studioMotionAndSuite';
import { createZipArchive } from '../utils/zipExporter';

interface WhiteLabelFlavorExporterSectionProps {
  seedHex: string;
  scheme: M3ColorScheme;
  amoledBlack: boolean;
  savedPresets: StudioSavedPreset[];
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function WhiteLabelFlavorExporterSection({
  seedHex,
  scheme,
  amoledBlack,
  savedPresets,
  packageName,
  onTriggerSnackbar,
}: WhiteLabelFlavorExporterSectionProps) {
  const [flavors, setFlavors] = useState<BrandFlavorSpec[]>(() => [
    {
      id: 'fl-active',
      flavorName: 'primaryBrand',
      displayName: 'Studio Core',
      applicationIdSuffix: '.core',
      seedHex,
      amoledDark: amoledBlack,
    },
    {
      id: 'fl-partner-a',
      flavorName: 'verdant',
      displayName: 'Verdant Edition',
      applicationIdSuffix: '.verdant',
      seedHex: '#0F766E',
      amoledDark: false,
    },
    {
      id: 'fl-partner-b',
      flavorName: 'obsidian',
      displayName: 'Obsidian Pro',
      applicationIdSuffix: '.obsidian',
      seedHex: '#D97706',
      amoledDark: true,
    },
  ]);
  const [newName, setNewName] = useState('Coral');
  const [newSeed, setNewSeed] = useState('#E11D48');
  const [copied, setCopied] = useState(false);

  const gradleSnippet = useMemo(() => buildGradleProductFlavorsBlock(flavors), [flavors]);

  const handleAddFlavor = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newName.trim() || 'Partner';
    const idSlug = sanitizeFlavorId(label);
    setFlavors((prev) => [
      ...prev,
      {
        id: `fl-${Date.now().toString(36)}`,
        flavorName: idSlug,
        displayName: label,
        applicationIdSuffix: `.${idSlug}`,
        seedHex: newSeed,
        amoledDark: false,
      },
    ]);
    setNewName('');
    onTriggerSnackbar(`Added "${label}" Gradle flavor`);
  };

  const handleImportSavedPresets = () => {
    if (savedPresets.length === 0) {
      onTriggerSnackbar('Save a theme preset first to import it as a flavor');
      return;
    }
    const added = savedPresets.slice(0, 3).map((p) => {
      const slug = sanitizeFlavorId(p.name);
      return {
        id: `fl-preset-${p.id}`,
        flavorName: slug,
        displayName: p.name,
        applicationIdSuffix: `.${slug}`,
        seedHex: p.seedHex,
        amoledDark: p.isDark,
      };
    });
    setFlavors((prev) => {
      const existingIds = new Set(prev.map((f) => f.id));
      return [...prev, ...added.filter((a) => !existingIds.has(a.id))];
    });
    onTriggerSnackbar(`Synced ${added.length} saved preset(s) into flavor list`);
  };

  const handleDownloadZip = () => {
    if (flavors.length === 0) return;
    const entries = buildWhiteLabelFlavorsZipEntries(flavors, packageName);
    const bytes = createZipArchive(entries);
    const blob = new Blob([bytes as unknown as BlobPart], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'whitelabel-gradle-flavors.zip';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onTriggerSnackbar(`Exported ${flavors.length} brand flavors (${entries.length} files)`);
  };

  const handleCopyGradle = async () => {
    try {
      await navigator.clipboard.writeText(gradleSnippet);
    } catch {
      // Clipboard may be restricted
    }
    setCopied(true);
    onTriggerSnackbar('Copied Gradle productFlavors block');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              White-Label Multi-Flavor Gradle Exporter
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Bundle multiple branded themes into Android <span className="font-mono">src/&lt;flavor&gt;/res/values/</span> folders with a ready Gradle block.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleImportSavedPresets}
            className="m3-spring-fast m3-spring-press px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 cursor-pointer"
          >
            Sync Saved Presets ({savedPresets.length})
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Archive className="w-3.5 h-3.5" />
            Download Flavors ZIP
          </button>
        </div>
      </div>

      {/* Flavor List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {flavors.map((fl) => (
          <div
            key={fl.id}
            className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <input
                  type="color"
                  aria-label={`Color for ${fl.displayName}`}
                  value={fl.seedHex}
                  onChange={(e) =>
                    setFlavors((prev) =>
                      prev.map((item) =>
                        item.id === fl.id ? { ...item, seedHex: e.target.value.toUpperCase() } : item,
                      ),
                    )
                  }
                  className="w-8 h-8 rounded-lg border border-black/10 cursor-pointer shrink-0 bg-transparent"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                    {fl.displayName}
                  </div>
                  <div className="text-[10px] font-mono text-neutral-500 truncate">
                    src/{sanitizeFlavorId(fl.flavorName)}/res/
                  </div>
                </div>
              </div>
              {flavors.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove flavor ${fl.displayName}`}
                  onClick={() => setFlavors((prev) => prev.filter((item) => item.id !== fl.id))}
                  className="p-1 text-neutral-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="font-mono text-neutral-500">{fl.seedHex}</span>
              <button
                type="button"
                aria-pressed={fl.amoledDark}
                onClick={() =>
                  setFlavors((prev) =>
                    prev.map((item) =>
                      item.id === fl.id ? { ...item, amoledDark: !item.amoledDark } : item,
                    ),
                  )
                }
                className="px-2 py-0.5 rounded-md border border-neutral-200 dark:border-neutral-700 font-medium text-[10px] cursor-pointer"
              >
                {fl.amoledDark ? 'AMOLED Dark' : 'Standard Dark'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Flavor Inline Form */}
      <form onSubmit={handleAddFlavor} className="flex flex-wrap items-end gap-2.5">
        <label className="text-xs space-y-1 flex-1 min-w-[160px]">
          <span className="font-medium text-neutral-600 dark:text-neutral-400">New Brand Name</span>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Coral Partner"
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          />
        </label>
        <label className="text-xs space-y-1">
          <span className="font-medium text-neutral-600 dark:text-neutral-400">Seed</span>
          <input
            type="color"
            value={newSeed}
            onChange={(e) => setNewSeed(e.target.value.toUpperCase())}
            className="block w-12 h-9 rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer bg-transparent"
          />
        </label>
        <button
          type="submit"
          className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-3.5 h-9 text-xs font-semibold rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-100 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Flavor
        </button>
      </form>

      {/* Generated Gradle Block */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-neutral-500">build.gradle.flavors.kts</span>
          <button
            type="button"
            onClick={handleCopyGradle}
            className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700 dark:text-neutral-300 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Gradle'}
          </button>
        </div>
        <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-52">
          <code>{gradleSnippet}</code>
        </pre>
      </div>
    </section>
  );
}
