import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Code2,
  Compass,
  LayoutGrid,
  Palette,
  Redo2,
  Search,
  Undo2,
  X,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  PREBUILT_THEMES,
  PREBUILT_WIDGET_PACKS,
  PrebuiltThemeDefinition,
} from '../utils/prebuiltLibrary';
import { StudioView } from './TopBar';
import { PreviewSubMode } from './LiveAppPreviewView';
import { ExportFileKey } from './ExportModal';
import { ColorBlindnessMode } from '../utils/colorBlindness';

interface CommandItem {
  id: string;
  group: 'Navigation' | 'Prebuilt Themes' | 'Widget Packs' | 'Actions';
  label: string;
  hint: string;
  swatchHex?: string;
  run: () => void;
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: M3ColorScheme;
  onSelectView: (view: StudioView) => void;
  onSelectPreviewSubMode: (sub: PreviewSubMode) => void;
  onApplyPrebuiltTheme: (theme: PrebuiltThemeDefinition, includeWidgets: boolean) => void;
  onApplyWidgetPack: (packId: string, packName: string) => void;
  onOpenExport: (file?: ExportFileKey) => void;
  onOpenPresets: () => void;
  onOpenWorkspaces?: () => void;
  onOpenGradleChecklist: () => void;
  onChangeColorBlindnessMode?: (mode: ColorBlindnessMode) => void;
  onOpenShortcuts?: () => void;
  onOpenTokensImporter?: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

export function CommandPaletteModal({
  isOpen,
  onClose,
  scheme,
  onSelectView,
  onSelectPreviewSubMode,
  onApplyPrebuiltTheme,
  onApplyWidgetPack,
  onOpenExport,
  onOpenPresets,
  onOpenWorkspaces,
  onOpenGradleChecklist,
  onChangeColorBlindnessMode,
  onOpenShortcuts,
  onOpenTokensImporter,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: CommandPaletteModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const commands = useMemo<CommandItem[]>(() => {
    const navItems: CommandItem[] = [
      {
        id: 'nav-components',
        group: 'Navigation',
        label: 'Component Catalog',
        hint: 'Interactive Material 3 widgets',
        run: () => onSelectView('components'),
      },
      {
        id: 'nav-colors',
        group: 'Navigation',
        label: 'Color System & Accessibility Audit',
        hint: 'Tonal pairs & Auto-Fix',
        run: () => onSelectView('colors'),
      },
      {
        id: 'nav-typography',
        group: 'Navigation',
        label: 'Typography & Motion',
        hint: 'Role fonts & spring tokens',
        run: () => onSelectView('typography'),
      },
      {
        id: 'nav-clock',
        group: 'Navigation',
        label: 'Clock & Lock Screen Gallery',
        hint: 'Live Android preview',
        run: () => {
          onSelectPreviewSubMode('clock');
          onSelectView('preview');
        },
      },
      {
        id: 'nav-grid',
        group: 'Navigation',
        label: 'Material You Grid & Widget Library',
        hint: 'Packs & Glance code',
        run: () => {
          onSelectPreviewSubMode('grid');
          onSelectView('preview');
        },
      },
      {
        id: 'nav-demo',
        group: 'Navigation',
        label: 'Interactive Demo App Preview',
        hint: '4-tab Compose preview',
        run: () => {
          onSelectPreviewSubMode('demo');
          onSelectView('preview');
        },
      },
      {
        id: 'nav-share',
        group: 'Navigation',
        label: 'Share, Mockup Card & Play Store Kit',
        hint: 'PNG mockup & feature graphic',
        run: () => {
          onSelectPreviewSubMode('share');
          onSelectView('preview');
        },
      },
      {
        id: 'nav-devtools',
        group: 'Navigation',
        label: 'Dev Tools & Adaptive Layout Simulator',
        hint: 'WindowSizeClass & AI',
        run: () => onSelectView('devtools'),
      },
      {
        id: 'nav-shapes-ripples',
        group: 'Navigation',
        label: 'Shape, Elevation & Ripple Labs',
        hint: 'Inside Components',
        run: () => onSelectView('components'),
      },
      {
        id: 'nav-workspace',
        group: 'Navigation',
        label: 'Project Workspace, Theme Sync & Diff',
        hint: 'android/res & tests',
        run: () => onSelectView('workspace'),
      },
      {
        id: 'nav-themepark',
        group: 'Navigation',
        label: 'Samsung Good Lock Theme Park Kit',
        hint: 'Seed PNG & ZIP',
        run: () => onSelectView('colors'),
      },
      {
        id: 'nav-motion-editor',
        group: 'Navigation',
        label: 'Motion Curve & Spring Graph Editor',
        hint: 'CubicBezier & spring',
        run: () => onSelectView('typography'),
      },
    ];

    const themeItems: CommandItem[] = PREBUILT_THEMES.map((theme) => ({
      id: `theme-${theme.id}`,
      group: 'Prebuilt Themes',
      label: `Theme: ${theme.name}`,
      hint: `${theme.isDark ? (theme.amoledBlack ? 'AMOLED' : 'Dark') : 'Light'} · ${theme.seedHex}`,
      swatchHex: theme.seedHex,
      run: () => onApplyPrebuiltTheme(theme, true),
    }));

    const packItems: CommandItem[] = PREBUILT_WIDGET_PACKS.map((pack) => ({
      id: `pack-${pack.id}`,
      group: 'Widget Packs',
      label: `Widget Pack: ${pack.name}`,
      hint: `${pack.widgetIds.length} widgets`,
      run: () => {
        onApplyWidgetPack(pack.id, pack.name);
        onSelectPreviewSubMode('grid');
        onSelectView('preview');
      },
    }));

    const actionItems: CommandItem[] = [
      {
        id: 'act-export',
        group: 'Actions',
        label: 'Export Kotlin / tokens.json / Backup',
        hint: 'Open Export modal',
        run: () => onOpenExport(),
      },
      {
        id: 'act-export-css',
        group: 'Actions',
        label: 'Export Tailwind / CSS Variables (theme.css)',
        hint: 'design/theme.css',
        run: () => onOpenExport('theme.css'),
      },
      {
        id: 'act-export-xml',
        group: 'Actions',
        label: 'Export Android XML (colors.xml)',
        hint: 'Views light + night',
        run: () => onOpenExport('colors.xml'),
      },
      {
        id: 'act-export-swift',
        group: 'Actions',
        label: 'Export SwiftUI Theme (Theme.swift)',
        hint: 'iOS tokens',
        run: () => onOpenExport('Theme.swift'),
      },
      {
        id: 'act-export-flutter',
        group: 'Actions',
        label: 'Export Flutter Theme (theme.dart)',
        hint: 'Material 3 ColorScheme',
        run: () => onOpenExport('theme.dart'),
      },
      ...(onOpenWorkspaces
        ? [
            {
              id: 'act-workspaces',
              group: 'Actions' as const,
              label: 'App Workspaces Switcher',
              hint: 'Create / switch / rename',
              run: onOpenWorkspaces,
            },
          ]
        : []),
      ...(onChangeColorBlindnessMode
        ? [
            {
              id: 'act-cvd-deutan',
              group: 'Actions' as const,
              label: 'Vision Simulator: Deuteranopia',
              hint: 'Check red-green contrast',
              run: () => {
                onChangeColorBlindnessMode('deuteranopia');
                onSelectView('colors');
              },
            },
            {
              id: 'act-cvd-normal',
              group: 'Actions' as const,
              label: 'Vision Simulator: Reset to Normal',
              hint: 'Full spectrum',
              run: () => onChangeColorBlindnessMode('normal'),
            },
          ]
        : []),
      {
        id: 'act-gradle',
        group: 'Actions',
        label: 'Gradle, Demo App & Release APK',
        hint: 'Open build checklist',
        run: onOpenGradleChecklist,
      },
      {
        id: 'act-presets',
        group: 'Actions',
        label: 'Themes & Studio Presets',
        hint: 'Compare & apply presets',
        run: onOpenPresets,
      },
      ...(onOpenTokensImporter
        ? [
            {
              id: 'act-import-tokens',
              group: 'Actions' as const,
              label: 'Import Figma / W3C Design Tokens JSON',
              hint: 'Variables / DTCG',
              run: onOpenTokensImporter,
            },
          ]
        : []),
      ...(onOpenShortcuts
        ? [
            {
              id: 'act-shortcuts',
              group: 'Actions' as const,
              label: 'Keyboard Shortcuts',
              hint: '?',
              run: onOpenShortcuts,
            },
          ]
        : []),
    ];
    if (canUndo) {
      actionItems.push({
        id: 'act-undo',
        group: 'Actions',
        label: 'Undo Last Change',
        hint: 'Ctrl+Z',
        run: onUndo,
      });
    }
    if (canRedo) {
      actionItems.push({
        id: 'act-redo',
        group: 'Actions',
        label: 'Redo Change',
        hint: 'Ctrl+Shift+Z',
        run: onRedo,
      });
    }

    return [...navItems, ...themeItems, ...packItems, ...actionItems];
  }, [
    canRedo,
    canUndo,
    onApplyPrebuiltTheme,
    onApplyWidgetPack,
    onChangeColorBlindnessMode,
    onOpenExport,
    onOpenGradleChecklist,
    onOpenPresets,
    onOpenShortcuts,
    onOpenTokensImporter,
    onOpenWorkspaces,
    onRedo,
    onSelectPreviewSubMode,
    onSelectView,
    onUndo,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.hint.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q),
    );
  }, [commands, query]);

  if (!isOpen) return null;

  const safeIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  const executeItem = (item: CommandItem) => {
    onClose();
    item.run();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[safeIndex]) {
      e.preventDefault();
      executeItem(filtered[safeIndex]);
    }
  };

  const iconForGroup = (item: CommandItem) => {
    if (item.id === 'act-undo') return <Undo2 className="w-3.5 h-3.5 shrink-0" />;
    if (item.id === 'act-redo') return <Redo2 className="w-3.5 h-3.5 shrink-0" />;
    switch (item.group) {
      case 'Navigation':
        return <Compass className="w-3.5 h-3.5 shrink-0" />;
      case 'Prebuilt Themes':
        return item.swatchHex ? (
          <span
            className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/15"
            style={{ backgroundColor: item.swatchHex }}
          />
        ) : (
          <Palette className="w-3.5 h-3.5 shrink-0" />
        );
      case 'Widget Packs':
        return <LayoutGrid className="w-3.5 h-3.5 shrink-0" />;
      default:
        return item.id === 'act-presets' ? (
          <BookmarkPlus className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <Code2 className="w-3.5 h-3.5 shrink-0" />
        );
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-start justify-center pt-[12vh] p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-lg rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-4 h-12 border-b border-neutral-200 dark:border-neutral-800">
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to theme, widget pack, workspace, or export..."
            className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="p-1 rounded-md text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-0.5">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-neutral-500">
              No matching commands for &ldquo;{query}&rdquo;
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeItem(item)}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer"
                  style={
                    active
                      ? {
                          backgroundColor: scheme.primaryContainer,
                          color: scheme.onPrimaryContainer,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {iconForGroup(item)}
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate">{item.label}</div>
                      <div className="text-[10px] opacity-65 truncate">{item.group}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono opacity-65 shrink-0">{item.hint}</span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-[10px] text-neutral-400 font-mono">
          <span>↑↓ navigate · Enter run</span>
          <span>Esc close</span>
        </div>
      </div>
    </div>
  );
}
