import {
  BookmarkPlus,
  Clock,
  FileCheck2,
  FileCode2,
  FileJson,
  FolderKanban,
  GitBranch,
  Image as ImageIcon,
  Languages,
  LayoutGrid,
  Moon,
  Pipette,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ContrastLevel,
  M3ColorScheme,
  SEED_PRESETS,
  ShapeStyle,
} from '../utils/m3Color';

interface ThemeSidebarProps {
  seedHex: string;
  onChangeSeed: (hex: string) => void;
  isDark: boolean;
  onChangeDark: (dark: boolean) => void;
  amoledBlack: boolean;
  onChangeAmoledBlack: (amoled: boolean) => void;
  shapeStyle: ShapeStyle;
  onChangeShape: (shape: ShapeStyle) => void;
  contrastLevel: ContrastLevel;
  onChangeContrast: (level: ContrastLevel) => void;
  onReset: () => void;
  onOpenWallpaperExtractor: () => void;
  onOpenCustomPicker: () => void;
  onOpenImportDevCode: () => void;
  onOpenTokensImporter?: () => void;
  onOpenMaterialYouGrid: () => void;
  onOpenClockCustomizer: () => void;
  onOpenIconsSplash: () => void;
  onOpenNavFlow: () => void;
  onOpenRtlPreview: () => void;
  onOpenPresets: () => void;
  onOpenBuildChecklist: () => void;
  onOpenWorkspaces?: () => void;
  workspacesCount?: number;
  savedPresetsCount: number;
  scheme: M3ColorScheme;
}

export function ThemeSidebar({
  seedHex,
  onChangeSeed,
  isDark,
  onChangeDark,
  amoledBlack,
  onChangeAmoledBlack,
  shapeStyle,
  onChangeShape,
  contrastLevel,
  onChangeContrast,
  onReset,
  onOpenWallpaperExtractor,
  onOpenCustomPicker,
  onOpenImportDevCode,
  onOpenTokensImporter,
  onOpenMaterialYouGrid,
  onOpenClockCustomizer,
  onOpenIconsSplash,
  onOpenNavFlow,
  onOpenRtlPreview,
  onOpenPresets,
  onOpenBuildChecklist,
  onOpenWorkspaces,
  workspacesCount = 1,
  savedPresetsCount,
  scheme,
}: ThemeSidebarProps) {
  return (
    <aside className="w-full lg:w-[272px] shrink-0 border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-4 sm:p-5 space-y-6">
      {/* Seed Color Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Dynamic Seed
          </h2>
          <span className="text-xs font-mono tabular-nums font-medium text-neutral-800 dark:text-neutral-200">
            {seedHex}
          </span>
        </div>

        <div className="grid grid-cols-6 gap-2">
          {SEED_PRESETS.map((preset) => {
            const active = seedHex.toUpperCase() === preset.hex.toUpperCase();
            return (
              <button
                key={preset.id}
                type="button"
                title={`${preset.name} (${preset.hex})`}
                aria-label={`Select seed ${preset.name}`}
                aria-pressed={active}
                onClick={() => onChangeSeed(preset.hex)}
                className={`h-8 rounded-lg border transition-transform cursor-pointer ${
                  active
                    ? 'scale-105 ring-2 ring-offset-2 ring-neutral-900 dark:ring-white dark:ring-offset-neutral-950 border-transparent'
                    : 'border-black/15 hover:scale-105'
                }`}
                style={{ backgroundColor: preset.hex }}
              />
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenCustomPicker}
            className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          >
            <Pipette className="w-3.5 h-3.5" />
            Custom Hex
          </button>
          <button
            type="button"
            onClick={onOpenWallpaperExtractor}
            className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Wallpaper
          </button>
        </div>
      </div>

      {/* Mode & Contrast */}
      <div className="space-y-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
        <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Surface &amp; Contrast
        </span>

        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-900">
          <button
            type="button"
            aria-pressed={!isDark}
            onClick={() => onChangeDark(false)}
            className={`h-8 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              !isDark
                ? 'bg-white text-neutral-900 shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Light Mode
          </button>
          <button
            type="button"
            aria-pressed={isDark}
            onClick={() => onChangeDark(true)}
            className={`h-8 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
              isDark
                ? 'bg-neutral-800 text-white shadow-xs'
                : 'text-neutral-600 dark:text-neutral-400'
            }`}
          >
            Dark Mode
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(['standard', 'medium', 'high'] as ContrastLevel[]).map((level) => {
            const active = contrastLevel === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeContrast(level)}
                className={`h-8 text-xs font-medium capitalize rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-transparent'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
                style={
                  active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                }
              >
                {level}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-pressed={amoledBlack}
          onClick={() => onChangeAmoledBlack(!amoledBlack)}
          className={`w-full h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center justify-between transition-colors cursor-pointer ${
            amoledBlack
              ? 'border-transparent bg-neutral-950 text-white ring-1 ring-neutral-500'
              : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5" />
            AMOLED Pure-Black
          </span>
          <span className="font-mono text-[10px] opacity-80">
            {amoledBlack ? '#000000' : 'Off'}
          </span>
        </button>
      </div>

      {/* Shape Scale */}
      <div className="space-y-2.5 pt-4 border-t border-neutral-200 dark:border-neutral-800">
        <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Shape Family
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(['sharp', 'standard', 'rounded'] as ShapeStyle[]).map((style) => {
            const active = shapeStyle === style;
            return (
              <button
                key={style}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeShape(style)}
                className={`h-8 text-xs font-medium capitalize rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-transparent'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
                }`}
                style={
                  active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                }
              >
                {style}
              </button>
            );
          })}
        </div>
      </div>

      {/* Studio Quick Launchers */}
      <div className="space-y-2 pt-4 border-t border-neutral-200 dark:border-neutral-800">
        <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Android Workspaces
        </span>
        <button
          type="button"
          onClick={onOpenClockCustomizer}
          className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          <Clock className="w-3.5 h-3.5 shrink-0" />
          Clock &amp; Android
        </button>
        <button
          type="button"
          onClick={onOpenMaterialYouGrid}
          className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
          Material You Grid
        </button>
        <button
          type="button"
          onClick={onOpenIconsSplash}
          className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          Icons &amp; Splash
        </button>
        <button
          type="button"
          onClick={onOpenNavFlow}
          className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          <GitBranch className="w-3.5 h-3.5 shrink-0" />
          Nav Flow Builder
        </button>
        <button
          type="button"
          onClick={onOpenRtlPreview}
          className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          <Languages className="w-3.5 h-3.5 shrink-0" />
          RTL &amp; Font Scale
        </button>
        <button
          type="button"
          onClick={onOpenImportDevCode}
          className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          <FileCode2 className="w-3.5 h-3.5 shrink-0" />
          Import Dev Code
        </button>
        {onOpenTokensImporter && (
          <button
            type="button"
            onClick={onOpenTokensImporter}
            className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          >
            <FileJson className="w-3.5 h-3.5 shrink-0" />
            Import Tokens JSON
          </button>
        )}
        <button
          type="button"
          onClick={onOpenBuildChecklist}
          className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
          Gradle &amp; Manifest
        </button>
        <button
          type="button"
          onClick={onOpenPresets}
          className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <BookmarkPlus className="w-3.5 h-3.5 shrink-0" />
            Studio Presets
          </span>
          {savedPresetsCount > 0 && (
            <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
              {savedPresetsCount}
            </span>
          )}
        </button>
        {onOpenWorkspaces && (
          <button
            type="button"
            onClick={onOpenWorkspaces}
            className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <FolderKanban className="w-3.5 h-3.5 shrink-0" />
              App Workspaces
            </span>
            <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
              {workspacesCount}
            </span>
          </button>
        )}
      </div>

      {/* Reset Theme */}
      <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
        <button
          type="button"
          onClick={onReset}
          className="w-full h-8 px-3 rounded-lg text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-900 inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Active Workspace
        </button>
      </div>
    </aside>
  );
}
