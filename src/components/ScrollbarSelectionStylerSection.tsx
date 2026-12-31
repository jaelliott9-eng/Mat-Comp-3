import { useMemo, useState } from 'react';
import { Check, Copy, MousePointerClick } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  OverscrollMode,
  buildScrollbarSelectionKt,
  buildScrollbarThemeXml,
} from '../utils/studioRemixPack';

interface ScrollbarSelectionStylerSectionProps {
  scheme: M3ColorScheme;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function ScrollbarSelectionStylerSection({
  scheme,
  packageName = 'com.studio.m3.app',
  onTriggerSnackbar,
}: ScrollbarSelectionStylerSectionProps) {
  const [thumbWidthDp, setThumbWidthDp] = useState(6);
  const [handleAlphaPct, setHandleAlphaPct] = useState(32);
  const [overscroll, setOverscroll] = useState<OverscrollMode>('stretch');
  const [codeTab, setCodeTab] = useState<'kotlin' | 'xml'>('kotlin');
  const [scrollRatio, setScrollRatio] = useState(0.22);
  const [copied, setCopied] = useState(false);

  const codeOutput = useMemo(
    () =>
      codeTab === 'kotlin'
        ? buildScrollbarSelectionKt({
            thumbHex: scheme.primary,
            selectionHex: scheme.primary,
            handleAlphaPct,
            thumbWidthDp,
            overscroll,
            packageName,
          })
        : buildScrollbarThemeXml(scheme.primary, overscroll),
    [codeTab, scheme.primary, handleAlphaPct, thumbWidthDp, overscroll, packageName],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeOutput);
      setCopied(true);
      onTriggerSnackbar(`Copied scrollbar ${codeTab === 'kotlin' ? 'Kotlin' : 'XML'}`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onTriggerSnackbar('Clipboard blocked');
    }
  };

  const alphaHex = Math.round((handleAlphaPct / 100) * 255)
    .toString(16)
    .padStart(2, '0');

  return (
    <section
      aria-labelledby="scrollbar-styler-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <MousePointerClick className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="scrollbar-styler-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Scrollbar, Selection &amp; Overscroll Styler
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Preview fast-scroll thumb thickness, text selection highlight alpha, and Android overscroll edge tinting with ready Compose and XML code.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Scroll + Selection Playground */}
        <div className="lg:col-span-5 space-y-3">
          <div
            className="relative rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 pr-7 h-52 overflow-y-auto select-text space-y-2.5"
            style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
            onScroll={(e) => {
              const el = e.currentTarget;
              const max = Math.max(1, el.scrollHeight - el.clientHeight);
              setScrollRatio(el.scrollTop / max);
            }}
          >
            {/* Subtle top overscroll indicator */}
            <div
              className="h-1.5 rounded-full mb-2 transition-all"
              style={{
                background:
                  overscroll === 'glow'
                    ? `linear-gradient(to right, transparent, ${scheme.primary}88, transparent)`
                    : `${scheme.primary}33`,
                transform: overscroll === 'stretch' ? 'scaleY(1.4)' : undefined,
              }}
            />
            <p className="text-xs leading-relaxed">
              Highlight or scroll this card to test your dynamic{' '}
              <span
                className="px-1 rounded font-semibold"
                style={{ backgroundColor: `${scheme.primary}${alphaHex}` }}
              >
                text selection highlight
              </span>{' '}
              and edge-effect overscroll feel.
            </p>
            {[
              'Material 3 Expressive pairs bold color roles with crisp micro-interactions.',
              'Consistent scrollbar thumbs help users orient inside long settings and catalog lists.',
              'Keep selection tint opacity between 24% and 42% so body text stays effortlessly readable.',
              'Android 12+ stretch overscroll keeps tactile momentum subtle on OLED displays.',
              'Classic glow tint works cleanly on older Android TV and legacy View hierarchies.',
            ].map((line, i) => (
              <p key={i} className="text-xs opacity-80 leading-relaxed">
                {line}
              </p>
            ))}

            {/* Visual Fast-Scroll Thumb Track */}
            <div
              className="pointer-events-none fixed opacity-0"
              aria-hidden="true"
            />
          </div>

          {/* Dedicated Live Thumb Preview Bar */}
          <div className="flex items-center gap-3 text-xs text-neutral-500">
            <span>Thumb Preview</span>
            <div className="relative flex-1 h-3 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center px-1">
              <div
                className="rounded-full transition-all"
                style={{
                  width: '28%',
                  height: `${Math.max(4, thumbWidthDp)}px`,
                  marginLeft: `${Math.round(scrollRatio * 72)}%`,
                  backgroundColor: scheme.primary,
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">Thumb Width</span>
                <span className="font-mono font-semibold">{thumbWidthDp}dp</span>
              </div>
              <input
                type="range"
                min={3}
                max={12}
                value={thumbWidthDp}
                onChange={(e) => setThumbWidthDp(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span className="text-neutral-500">Selection Alpha</span>
                <span className="font-mono font-semibold">{handleAlphaPct}%</span>
              </div>
              <input
                type="range"
                min={14}
                max={65}
                value={handleAlphaPct}
                onChange={(e) => setHandleAlphaPct(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-neutral-500 font-medium">Overscroll:</span>
            {(['stretch', 'glow'] as OverscrollMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={overscroll === mode}
                onClick={() => setOverscroll(mode)}
                className={`px-3 h-7 rounded-md border capitalize cursor-pointer ${
                  overscroll === mode ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700'
                }`}
                style={
                  overscroll === mode
                    ? { backgroundColor: scheme.primary, color: scheme.onPrimary }
                    : undefined
                }
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Code Output */}
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setCodeTab('kotlin')}
                className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                  codeTab === 'kotlin' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                }`}
              >
                Selection.kt
              </button>
              <button
                type="button"
                onClick={() => setCodeTab('xml')}
                className={`px-2.5 py-1 text-xs font-mono rounded-md cursor-pointer ${
                  codeTab === 'xml' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                }`}
              >
                scrollbars.xml
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-72">
            <code>{codeOutput}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
