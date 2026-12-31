import { BookOpen, HelpCircle, Moon, Redo2, Search, Smartphone, Sparkles, Sun, Code2, Undo2 } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

export type StudioView = 'components' | 'colors' | 'typography' | 'preview' | 'devtools' | 'workspace' | 'customize';

interface TopBarProps {
  activeView: StudioView;
  onSelectView: (view: StudioView) => void;
  isDark: boolean;
  onToggleDark: () => void;
  onOpenExport: () => void;
  scheme: M3ColorScheme;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onOpenCommandPalette?: () => void;
  onOpenShortcuts?: () => void;
  onOpenGuide?: () => void;
}

const NAV_ITEMS: { id: StudioView; label: string }[] = [
  { id: 'components', label: 'Components' },
  { id: 'colors', label: 'Color System' },
  { id: 'typography', label: 'Typography' },
  { id: 'preview', label: 'Live App' },
  { id: 'devtools', label: 'Dev Tools & AI' },
  { id: 'workspace', label: 'Project Workspace' },
  { id: 'customize', label: 'Galaxy Design Studio' },
];

export function TopBar({
  activeView,
  onSelectView,
  isDark,
  onToggleDark,
  onOpenExport,
  scheme,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  onOpenCommandPalette,
  onOpenShortcuts,
  onOpenGuide,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <span
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Smartphone className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="font-display text-sm font-bold tracking-tight text-neutral-900 dark:text-neutral-100 truncate">
              Compose M3 Studio
            </div>
          </div>
        </div>

        <nav
          aria-label="Primary studio sections"
          className="hidden md:flex items-center gap-1 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-neutral-950 dark:text-white'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-900'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: scheme.primaryContainer,
                        color: scheme.onPrimaryContainer,
                      }
                    : undefined
                }
              >
                {item.id === 'devtools' && (
                  <Sparkles className="w-3 h-3 inline-block mr-1 -mt-0.5" />
                )}
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              title="Command Palette (Ctrl+K)"
              aria-label="Open command palette"
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-[11px] font-medium text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="font-mono text-[10px]">⌘K</span>
            </button>
          )}
          {onUndo && onRedo && (
            <div className="hidden sm:flex items-center gap-1">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                aria-label="Undo last studio change"
                className="w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                title="Redo (Ctrl+Shift+Z)"
                aria-label="Redo studio change"
                className="w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {onOpenGuide && (
            <button
              type="button"
              onClick={onOpenGuide}
              title="How to Build & Use Guide"
              aria-label="Open how to build and use guide"
              className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" style={{ color: scheme.primary }} />
              <span className="hidden sm:inline">Guide</span>
            </button>
          )}
          {onOpenShortcuts && (
            <button
              type="button"
              onClick={onOpenShortcuts}
              title="Keyboard Shortcuts (?)"
              aria-label="Open keyboard shortcuts"
              className="hidden sm:flex w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-800 items-center justify-center text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            aria-label="Export Kotlin"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 h-9 text-xs font-semibold rounded-lg whitespace-nowrap transition-opacity hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>
              Export<span className="hidden sm:inline"> Kotlin</span>
            </span>
          </button>
        </div>
      </div>

      {/* Mobile View Switcher */}
      <nav
        aria-label="Mobile studio sections"
        className="md:hidden px-3 pb-2.5 flex items-center gap-1 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? ''
                  : 'text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-900'
              }`}
              style={
                active
                  ? {
                      backgroundColor: scheme.primaryContainer,
                      color: scheme.onPrimaryContainer,
                    }
                  : undefined
              }
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
