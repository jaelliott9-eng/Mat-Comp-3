import { useMemo, useState } from 'react';
import { CornerDownLeft, Delete, Download, Keyboard } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  KeyboardKeyShape,
  buildKeyboardThemeJson,
} from '../utils/studioVisionPack';

interface CustomKeyboardThemerSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const SUGGESTIONS = ['Material', 'Theme', 'Compose'];

export function CustomKeyboardThemerSection({
  scheme,
  onTriggerSnackbar,
}: CustomKeyboardThemerSectionProps) {
  const [keyShape, setKeyShape] = useState<KeyboardKeyShape>('rounded');
  const [showBorders, setShowBorders] = useState(true);
  const [showSuggestionStrip, setShowSuggestionStrip] = useState(true);
  const [pressGlowAlpha, setPressGlowAlpha] = useState(0.24);
  const [typedText, setTypedText] = useState('Hello M3');
  const [lastPressed, setLastPressed] = useState<string | null>(null);

  const keyRadiusClass =
    keyShape === 'pill'
      ? 'rounded-full'
      : keyShape === 'rounded'
        ? 'rounded-lg'
        : 'rounded-[3px]';

  const jsonConfig = useMemo(
    () =>
      buildKeyboardThemeJson({
        name: 'Studio Material Keyboard',
        keyShape,
        showBorders,
        showSuggestionStrip,
        boardBackgroundHex: scheme.surfaceContainerLow,
        keyBackgroundHex: scheme.surfaceContainerHighest,
        keyTextHex: scheme.onSurface,
        accentKeyHex: scheme.primary,
        onAccentKeyHex: scheme.onPrimary,
        spacebarHex: scheme.secondaryContainer,
        pressGlowAlpha,
      }),
    [keyShape, showBorders, showSuggestionStrip, pressGlowAlpha, scheme],
  );

  const handleKeyTap = (key: string) => {
    setLastPressed(key);
    if (key === 'BACK') {
      setTypedText((prev) => prev.slice(0, -1));
    } else if (key === 'SPACE') {
      setTypedText((prev) => `${prev} `);
    } else if (key === 'ENTER') {
      onTriggerSnackbar(`Typed preview: "${typedText || '(empty)'}"`);
    } else {
      setTypedText((prev) => (prev.length < 36 ? prev + key.toLowerCase() : prev));
    }
    window.setTimeout(() => setLastPressed((cur) => (cur === key ? null : cur)), 160);
  };

  const handleExportJson = () => {
    const blob = new Blob([jsonConfig], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'keyboard-theme.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onTriggerSnackbar('Exported keyboard-theme.json');
  };

  return (
    <section
      aria-labelledby="keyboard-themer-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
          >
            <Keyboard className="w-4 h-4" />
          </div>
          <div>
            <h2
              id="keyboard-themer-heading"
              className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Custom Keyboard (Gboard-Style) Themer
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Tap keys to test your palette, adjust keycap geometry and borders, and export the theme JSON config.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-lg cursor-pointer self-start sm:self-center shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export JSON</span>
        </button>
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400 mr-1">
            Key Shape
          </span>
          {(['pill', 'rounded', 'sharp'] as KeyboardKeyShape[]).map((shape) => {
            const active = shape === keyShape;
            return (
              <button
                key={shape}
                type="button"
                onClick={() => setKeyShape(shape)}
                className={`px-2.5 h-7 text-xs font-medium rounded-lg border capitalize cursor-pointer ${
                  active
                    ? 'border-transparent'
                    : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300'
                }`}
                style={
                  active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                }
              >
                {shape}
              </button>
            );
          })}
        </div>

        <label className="inline-flex items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
          <input
            type="checkbox"
            checked={showBorders}
            onChange={(e) => setShowBorders(e.target.checked)}
          />
          <span>Key borders</span>
        </label>

        <label className="inline-flex items-center gap-1.5 text-xs text-neutral-700 dark:text-neutral-300 cursor-pointer">
          <input
            type="checkbox"
            checked={showSuggestionStrip}
            onChange={(e) => setShowSuggestionStrip(e.target.checked)}
          />
          <span>Suggestion strip</span>
        </label>

        <label className="inline-flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
          <span>Press glow</span>
          <input
            type="range"
            min={0.08}
            max={0.5}
            step={0.02}
            value={pressGlowAlpha}
            onChange={(e) => setPressGlowAlpha(Number(e.target.value))}
            className="w-24 accent-neutral-900 dark:accent-neutral-100"
          />
        </label>
      </div>

      {/* Live tappable keyboard mockup */}
      <div className="max-w-lg mx-auto rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 shadow-sm">
        {/* Live typed message bar */}
        <div
          className="px-4 py-2.5 flex items-center justify-between gap-2 text-sm border-b border-black/10"
          style={{ backgroundColor: scheme.surface, color: scheme.onSurface }}
        >
          <span className="font-medium truncate min-h-[1.25rem]">
            {typedText || <span className="opacity-45">Tap keys below to type...</span>}
            <span className="inline-block w-0.5 h-4 align-middle ml-0.5 animate-pulse" style={{ backgroundColor: scheme.primary }} />
          </span>
          <button
            type="button"
            onClick={() => setTypedText('')}
            className="text-[11px] font-medium px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 hover:opacity-80 cursor-pointer shrink-0"
          >
            Clear
          </button>
        </div>

        {/* Keyboard shell */}
        <div
          className="p-2.5 space-y-2"
          style={{ backgroundColor: scheme.surfaceContainerLow }}
        >
          {showSuggestionStrip && (
            <div className="grid grid-cols-3 gap-1.5 pb-1">
              {SUGGESTIONS.map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() =>
                    setTypedText((prev) => `${prev ? `${prev} ` : ''}${word}`.slice(0, 36))
                  }
                  className="h-7 text-[11px] font-medium rounded-md hover:opacity-90 cursor-pointer"
                  style={{
                    backgroundColor: scheme.surfaceContainer,
                    color: scheme.onSurface,
                  }}
                >
                  {word}
                </button>
              ))}
            </div>
          )}

          {KEY_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="flex justify-center gap-1"
            >
              {row.map((key) => {
                const isPressed = lastPressed === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={`Key ${key}`}
                    onClick={() => handleKeyTap(key)}
                    className={`flex-1 max-w-[40px] h-10 text-xs font-semibold transition-transform active:scale-95 cursor-pointer ${keyRadiusClass}`}
                    style={{
                      backgroundColor: isPressed
                        ? scheme.primary
                        : scheme.surfaceContainerHighest,
                      color: isPressed ? scheme.onPrimary : scheme.onSurface,
                      border: showBorders
                        ? `1px solid ${scheme.outlineVariant}`
                        : '1px solid transparent',
                      boxShadow: isPressed
                        ? `0 0 0 3px ${scheme.primary}${Math.round(pressGlowAlpha * 255).toString(16).padStart(2, '0')}`
                        : undefined,
                    }}
                  >
                    {key}
                  </button>
                );
              })}
              {rowIdx === 2 && (
                <button
                  type="button"
                  aria-label="Backspace"
                  onClick={() => handleKeyTap('BACK')}
                  className={`px-3 h-10 flex items-center justify-center cursor-pointer active:scale-95 ${keyRadiusClass}`}
                  style={{
                    backgroundColor: scheme.secondaryContainer,
                    color: scheme.onSecondaryContainer,
                  }}
                >
                  <Delete className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}

          {/* Bottom row */}
          <div className="flex gap-1.5 pt-0.5">
            <button
              type="button"
              onClick={() => handleKeyTap('123')}
              className={`w-14 h-10 text-xs font-semibold cursor-pointer ${keyRadiusClass}`}
              style={{
                backgroundColor: scheme.secondaryContainer,
                color: scheme.onSecondaryContainer,
              }}
            >
              ?123
            </button>
            <button
              type="button"
              aria-label="Spacebar"
              onClick={() => handleKeyTap('SPACE')}
              className={`flex-1 h-10 text-xs font-medium cursor-pointer active:scale-[0.98] ${keyRadiusClass}`}
              style={{
                backgroundColor: scheme.secondaryContainer,
                color: scheme.onSecondaryContainer,
                border: showBorders ? `1px solid ${scheme.outlineVariant}` : '1px solid transparent',
              }}
            >
              English · Material You
            </button>
            <button
              type="button"
              aria-label="Enter"
              onClick={() => handleKeyTap('ENTER')}
              className={`w-14 h-10 flex items-center justify-center cursor-pointer active:scale-95 ${keyRadiusClass}`}
              style={{
                backgroundColor: scheme.primary,
                color: scheme.onPrimary,
              }}
            >
              <CornerDownLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
