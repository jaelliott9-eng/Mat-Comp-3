import { useMemo, useState } from 'react';
import { Check, Copy, FileCode2, Sparkles, Upload } from 'lucide-react';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import {
  STARTER_SVG_ICONS,
  generateAndroidVectorDrawableXml,
  generateComposeImageVectorKt,
  parseSvgToPrimitives,
} from '../utils/androidProTools';

interface SvgVectorConverterViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

export function SvgVectorConverterView({
  scheme,
  shapes,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: SvgVectorConverterViewProps) {
  const [svgInput, setSvgInput] = useState(STARTER_SVG_ICONS[0].svg);
  const [iconName, setIconName] = useState('ComposeSparkIcon');
  const [outputTab, setOutputTab] = useState<'kotlin' | 'xml'>('kotlin');
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseSvgToPrimitives(svgInput), [svgInput]);

  const codeOutput = useMemo(
    () =>
      outputTab === 'kotlin'
        ? generateComposeImageVectorKt(parsed, iconName, packageName)
        : generateAndroidVectorDrawableXml(parsed, scheme.primary),
    [outputTab, parsed, iconName, packageName, scheme.primary],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeOutput);
    } catch {
      // Ignore clipboard failure
    }
    setCopied(true);
    onTriggerSnackbar(
      outputTab === 'kotlin' ? `Copied ${iconName}.kt` : 'Copied ic_vector.xml',
    );
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: SVG Input, Presets & Tinted Preview Tiles */}
      <section className="xl:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileCode2 className="w-4 h-4" style={{ color: scheme.primary }} />
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              SVG &rarr; ImageVector Converter
            </h2>
          </div>

          <label className="inline-flex items-center gap-1.5 px-2.5 h-7 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer">
            <Upload className="w-3 h-3" />
            <span>Upload .svg</span>
            <input
              type="file"
              accept=".svg,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === 'string') {
                    setSvgInput(reader.result);
                    const cleanBase = file.name.replace(/\.svg$/i, '').replace(/[^a-zA-Z0-9]/g, '');
                    if (cleanBase) setIconName(`${cleanBase}Icon`);
                    onTriggerSnackbar(`Loaded ${file.name}`);
                  }
                };
                reader.readAsText(file);
              }}
            />
          </label>
        </div>

        {/* Starter Icons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {STARTER_SVG_ICONS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setSvgInput(preset.svg);
                setIconName(`${preset.label.replace(/[^a-zA-Z0-9]/g, '')}Icon`);
              }}
              className="px-2 py-1.5 text-[11px] font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer truncate"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Tinted Previews */}
        <div
          data-testid="svg-vector-preview-tiles"
          className="grid grid-cols-3 gap-3"
        >
          {[
            { label: 'Primary', bg: scheme.primaryContainer, fg: scheme.onPrimaryContainer },
            { label: 'Surface', bg: scheme.surfaceContainerHigh, fg: scheme.primary },
            { label: 'Solid CTA', bg: scheme.primary, fg: scheme.onPrimary },
          ].map((tile) => (
            <div
              key={tile.label}
              className="p-3 flex flex-col items-center justify-center gap-2 border border-black/10"
              style={{ backgroundColor: tile.bg, color: tile.fg, borderRadius: shapes.medium }}
            >
              <svg
                viewBox={`0 0 ${parsed.viewBoxWidth} ${parsed.viewBoxHeight}`}
                className="w-8 h-8"
                fill="currentColor"
                aria-label={`${tile.label} vector preview`}
              >
                {parsed.primitives.map((prim, idx) => (
                  <path key={idx} d={prim.d} fillOpacity={prim.opacity ?? 1} />
                ))}
              </svg>
              <span className="text-[10px] font-mono opacity-85">{tile.label}</span>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="vector-icon-name"
            className="block text-xs font-medium text-neutral-700 dark:text-neutral-300"
          >
            Compose Symbol Name
          </label>
          <input
            id="vector-icon-name"
            type="text"
            value={iconName}
            onChange={(e) => setIconName(e.target.value)}
            className="w-full h-9 px-3 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="svg-source-textarea"
              className="font-medium text-neutral-700 dark:text-neutral-300"
            >
              Raw SVG Source
            </label>
            <span className="font-mono text-[11px] text-neutral-500">
              {parsed.primitives.length} path{parsed.primitives.length === 1 ? '' : 's'}
            </span>
          </div>
          <textarea
            id="svg-source-textarea"
            rows={4}
            value={svgInput}
            onChange={(e) => setSvgInput(e.target.value)}
            className="w-full p-2.5 text-[11px] font-mono rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
          />
        </div>
      </section>

      {/* Right: Kotlin ImageVector / Android XML Output */}
      <section className="xl:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 gap-1">
            <button
              type="button"
              onClick={() => setOutputTab('kotlin')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                outputTab === 'kotlin'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500'
              }`}
            >
              ImageVector.kt
            </button>
            <button
              type="button"
              onClick={() => setOutputTab('xml')}
              className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                outputTab === 'xml'
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                  : 'text-neutral-500'
              }`}
            >
              ic_vector.xml
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onSendKotlinToAi && (
              <button
                type="button"
                onClick={() => onSendKotlinToAi(iconName, codeOutput)}
                className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Ask AI
              </button>
            )}
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Code'}
            </button>
          </div>
        </div>

        <pre
          data-testid="vector-converter-code"
          className="p-4 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-[380px]"
        >
          <code>{codeOutput}</code>
        </pre>
      </section>
    </div>
  );
}
