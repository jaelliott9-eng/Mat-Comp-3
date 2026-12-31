import { useEffect, useState } from 'react';
import { Pipette, X } from 'lucide-react';
import { hexToHsv, hsvToHex, normalizeHex } from '../utils/m3Color';

interface CustomSeedModalProps {
  isOpen: boolean;
  initialHex: string;
  onClose: () => void;
  onApply: (hex: string) => void;
}

export function CustomSeedModal({
  isOpen,
  initialHex,
  onClose,
  onApply,
}: CustomSeedModalProps) {
  const [hsv, setHsv] = useState(() => hexToHsv(initialHex));
  const [hexInput, setHexInput] = useState(initialHex);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setHsv(hexToHsv(initialHex));
      setHexInput(initialHex);
      setErrorMsg(null);
    }
  }, [isOpen, initialHex]);

  if (!isOpen) return null;

  const previewHex = hsvToHex(hsv.h, hsv.s, hsv.v);
  const supportsEyeDropper =
    typeof window !== 'undefined' && 'EyeDropper' in window;

  const handleNativeEyeDropper = async () => {
    try {
      const EyeDropperCtor = (window as unknown as {
        EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
      }).EyeDropper;
      if (!EyeDropperCtor) return;
      const result = await new EyeDropperCtor().open();
      const norm = normalizeHex(result.sRGBHex);
      if (norm) {
        setHsv(hexToHsv(norm));
        setHexInput(norm);
        setErrorMsg(null);
      }
    } catch {
      // Cancelled cleanly
    }
  };

  const handleHexChange = (val: string) => {
    setHexInput(val);
    const norm = normalizeHex(val);
    if (norm) {
      setHsv(hexToHsv(norm));
      setErrorMsg(null);
    } else {
      setErrorMsg('Enter a valid 3 or 6 digit hex color (e.g. #0061A4)');
    }
  };

  const updateHsv = (next: { h: number; s: number; v: number }) => {
    setHsv(next);
    setHexInput(hsvToHex(next.h, next.s, next.v));
    setErrorMsg(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Custom seed color picker"
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
            Custom Seed Color Picker
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close color picker"
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Color Preview + Native Eyedropper */}
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl border border-black/15 shrink-0"
            style={{ backgroundColor: previewHex }}
          />
          <div className="flex-1 space-y-2">
            <label
              htmlFor="custom-seed-hex-input"
              className="block text-xs font-medium text-neutral-600 dark:text-neutral-400"
            >
              Hex Seed Value
            </label>
            <div className="flex gap-2">
              <input
                id="custom-seed-hex-input"
                type="text"
                value={hexInput}
                onChange={(e) => handleHexChange(e.target.value)}
                className="flex-1 h-9 px-3 text-xs font-mono uppercase rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              />
              {supportsEyeDropper && (
                <button
                  type="button"
                  onClick={handleNativeEyeDropper}
                  className="px-3 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 inline-flex items-center gap-1.5 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <Pipette className="w-3.5 h-3.5" />
                  Pick
                </button>
              )}
            </div>
            {errorMsg && <p className="text-[11px] text-red-600">{errorMsg}</p>}
          </div>
        </div>

        {/* Hue, Saturation, Brightness Sliders */}
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-neutral-600 dark:text-neutral-400">Hue</span>
              <span className="font-mono tabular-nums">{hsv.h}°</span>
            </div>
            <input
              type="range"
              aria-label="Hue"
              min={0}
              max={359}
              value={hsv.h}
              onChange={(e) => updateHsv({ ...hsv, h: Number(e.target.value) })}
              className="w-full cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-neutral-600 dark:text-neutral-400">Saturation</span>
              <span className="font-mono tabular-nums">{hsv.s}%</span>
            </div>
            <input
              type="range"
              aria-label="Saturation"
              min={0}
              max={100}
              value={hsv.s}
              onChange={(e) => updateHsv({ ...hsv, s: Number(e.target.value) })}
              className="w-full cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-neutral-600 dark:text-neutral-400">Brightness</span>
              <span className="font-mono tabular-nums">{hsv.v}%</span>
            </div>
            <input
              type="range"
              aria-label="Brightness"
              min={10}
              max={100}
              value={hsv.v}
              onChange={(e) => updateHsv({ ...hsv, v: Number(e.target.value) })}
              className="w-full cursor-pointer"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={Boolean(errorMsg)}
            onClick={() => {
              onApply(previewHex);
              onClose();
            }}
            className="px-4 h-9 text-xs font-semibold rounded-lg text-white cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: previewHex }}
          >
            Apply Seed {previewHex}
          </button>
        </div>
      </div>
    </div>
  );
}
