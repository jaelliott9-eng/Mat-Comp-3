import { Keyboard, X } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: M3ColorScheme;
}

const SHORTCUT_GROUPS: {
  title: string;
  items: { keys: string[]; description: string }[];
}[] = [
  {
    title: 'Navigation & Quick Actions',
    items: [
      { keys: ['Ctrl / ⌘', 'K'], description: 'Open Command Palette (jump to any view, theme, or export)' },
      { keys: ['?'], description: 'Toggle this Keyboard Shortcuts sheet' },
      { keys: ['Esc'], description: 'Close active modal or palette' },
    ],
  },
  {
    title: 'Editing & History',
    items: [
      { keys: ['Ctrl / ⌘', 'Z'], description: 'Undo last Studio change (up to 25 steps)' },
      { keys: ['Ctrl / ⌘', 'Shift', 'Z'], description: 'Redo undone Studio change' },
    ],
  },
  {
    title: 'Inside Command Palette',
    items: [
      { keys: ['↑', '↓'], description: 'Move selection up or down' },
      { keys: ['Enter'], description: 'Run highlighted action or apply theme' },
    ],
  },
];

export function KeyboardShortcutsModal({
  isOpen,
  onClose,
  scheme,
}: KeyboardShortcutsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts reference"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: scheme.primaryContainer,
                color: scheme.onPrimaryContainer,
              }}
            >
              <Keyboard className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100">
                Keyboard Shortcuts
              </h2>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Shortcuts ignore inputs while you are typing.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title} className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {group.title}
              </div>
              <div className="space-y-1.5">
                {group.items.map((item) => (
                  <div
                    key={item.description}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800"
                  >
                    <span className="text-xs text-neutral-700 dark:text-neutral-300">
                      {item.description}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((key) => (
                        <kbd
                          key={key}
                          className="px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-8 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
