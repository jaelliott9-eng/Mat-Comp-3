import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  BatteryCharging,
  Bell,
  BookOpen,
  Calendar,
  Check,
  CheckSquare,
  CloudSun,
  Coffee,
  Compass,
  Copy,
  CopyPlus,
  Droplets,
  Eye,
  EyeOff,
  Flame,
  Footprints,
  Globe2,
  GripVertical,
  Hand,
  Heart,
  Hourglass,
  Lightbulb,
  Moon,
  MousePointerClick,
  Music,
  Play,
  Plus,
  Quote,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Timer,
  TrainFront,
  Trash2,
  TrendingUp,
  Wallet,
  Wifi,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import {
  PREBUILT_WIDGET_PACKS,
  PREBUILT_WIDGET_TEMPLATES,
  PrebuiltWidgetTemplate,
  WidgetTemplateCategory,
  buildWidgetPack,
  instantiateWidgetFromTemplate,
} from '../utils/prebuiltLibrary';
import {
  STUDIO_FONT_OPTIONS,
  StudioFontFamilyId,
  TypographyMotionConfig,
  resolveFontStack,
} from '../utils/studioPresets';
import {
  CustomWidgetIconId,
  GridDensityMode,
  MaterialYouWidgetConfig,
  WidgetKind,
  WidgetSpan,
  WidgetSurfaceToken,
  clampWidgetSpan,
  createDefaultMaterialYouWidgets,
  generateJetpackGlanceAppWidgetKt,
  generateMaterialYouGridComposeCode,
  generateWidgetGlanceComposeCode,
  getGridColumnCount,
  moveWidgetOrder,
} from '../utils/materialYouGrid';
import {
  duplicateWidgetConfig,
  reorderWidgetsById,
} from '../utils/studioMotionAndSuite';
import { GlanceExportPackSection } from './GlanceExportPackSection';

interface MaterialYouGridViewProps {
  scheme: M3ColorScheme;
  widgets: MaterialYouWidgetConfig[];
  onChangeWidgets: (next: MaterialYouWidgetConfig[]) => void;
  typographyConfig?: TypographyMotionConfig;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

function resolveSurfacePair(token: WidgetSurfaceToken, scheme: M3ColorScheme) {
  switch (token) {
    case 'primaryContainer':
      return { bg: scheme.primaryContainer, fg: scheme.onPrimaryContainer };
    case 'secondaryContainer':
      return { bg: scheme.secondaryContainer, fg: scheme.onSecondaryContainer };
    case 'tertiaryContainer':
      return { bg: scheme.tertiaryContainer, fg: scheme.onTertiaryContainer };
    case 'surfaceContainerLow':
      return { bg: scheme.surfaceContainerLow, fg: scheme.onSurface };
    case 'surfaceContainerHighest':
      return { bg: scheme.surfaceContainerHighest, fg: scheme.onSurface };
  }
}

interface QuickBlockSpec {
  id: string;
  label: string;
  kind: WidgetKind;
  title: string;
  subtitle: string;
  accentValue: string;
  span: WidgetSpan;
  surfaceToken: WidgetSurfaceToken;
  icon: typeof CloudSun;
  customIcon?: CustomWidgetIconId;
  progressPercent?: number;
}

const QUICK_WIDGET_BLOCKS: QuickBlockSpec[] = [
  { id: 'qb-weather', label: 'Weather', kind: 'weather', title: 'Weather', subtitle: 'Sunny · High 72°', accentValue: '68°', span: '2x1', surfaceToken: 'primaryContainer', icon: CloudSun },
  { id: 'qb-clock', label: 'Clock', kind: 'clock', title: 'Clock', subtitle: 'San Francisco', accentValue: '09:41', span: '1x1', surfaceToken: 'surfaceContainerHighest', icon: Timer },
  { id: 'qb-battery', label: 'Battery', kind: 'battery', title: 'Battery', subtitle: 'Fast charging', accentValue: '86%', span: '1x1', surfaceToken: 'secondaryContainer', icon: BatteryCharging },
  { id: 'qb-media', label: 'Music', kind: 'media', title: 'Now Playing', subtitle: 'Ambient Lo-Fi', accentValue: '2:14', span: '2x1', surfaceToken: 'tertiaryContainer', icon: Music },
  { id: 'qb-steps', label: 'Steps', kind: 'steps', title: 'Steps', subtitle: 'Daily goal 8k', accentValue: '6,420', span: '1x1', surfaceToken: 'primaryContainer', icon: Footprints },
  { id: 'qb-focus', label: 'Focus', kind: 'focus-timer', title: 'Focus Timer', subtitle: 'Deep work', accentValue: '25:00', span: '1x1', surfaceToken: 'surfaceContainerLow', icon: Hourglass },
  { id: 'qb-note', label: 'Note', kind: 'note', title: 'Quick Note', subtitle: 'Review M3 spacing', accentValue: 'Pin', span: '2x1', surfaceToken: 'secondaryContainer', icon: Quote },
  { id: 'qb-goal', label: 'Goal', kind: 'custom', title: 'Daily Goal', subtitle: '3 of 4 complete', accentValue: '75%', span: '1x1', surfaceToken: 'tertiaryContainer', icon: Target, customIcon: 'target', progressPercent: 75 },
];

const QUICK_SURFACE_SWATCHES: { token: WidgetSurfaceToken; label: string }[] = [
  { token: 'primaryContainer', label: 'Primary' },
  { token: 'secondaryContainer', label: 'Secondary' },
  { token: 'tertiaryContainer', label: 'Tertiary' },
  { token: 'surfaceContainerLow', label: 'Low' },
  { token: 'surfaceContainerHighest', label: 'High' },
];

export function MaterialYouGridView({
  scheme,
  widgets,
  onChangeWidgets,
  typographyConfig,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: MaterialYouGridViewProps) {
  const [density, setDensity] = useState<GridDensityMode>('medium');
  const [gutterDp, setGutterDp] = useState(12);
  const [marginDp, setMarginDp] = useState(16);
  const [selectedWidgetId, setSelectedWidgetId] = useState<string>(widgets[0]?.id ?? 'w-weather');
  const [codeTab, setCodeTab] = useState<'grid' | 'widget' | 'glance'>('grid');
  const [copied, setCopied] = useState(false);
  const [galleryCategory, setGalleryCategory] = useState<'all' | WidgetTemplateCategory>('all');
  const [customTitle, setCustomTitle] = useState('Coffee Budget');
  const [customValue, setCustomValue] = useState('$42');
  const [customSubtitle, setCustomSubtitle] = useState('Monthly goal $60');
  const [customIcon, setCustomIcon] = useState<CustomWidgetIconId>('coffee');
  const [customSpan, setCustomSpan] = useState<WidgetSpan>('2x1');
  const [customSurface, setCustomSurface] = useState<WidgetSurfaceToken>('primaryContainer');
  const [customProgress, setCustomProgress] = useState<number>(70);
  const [draggedWidgetId, setDraggedWidgetId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const [draggedPaletteBlock, setDraggedPaletteBlock] = useState<QuickBlockSpec | null>(null);
  const [gridDropActive, setGridDropActive] = useState(false);
  const [tapSwapMode, setTapSwapMode] = useState(false);
  const [swapSourceId, setSwapSourceId] = useState<string | null>(null);
  const [showQuickGuide, setShowQuickGuide] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('m3studio.hideWidgetQuickGuide') !== '1';
    } catch {
      return true;
    }
  });

  const toggleQuickGuide = (next: boolean) => {
    setShowQuickGuide(next);
    try {
      window.localStorage.setItem('m3studio.hideWidgetQuickGuide', next ? '0' : '1');
    } catch {
      // ignore storage errors
    }
  };

  const insertBlockWidget = (block: QuickBlockSpec, targetWidgetId?: string) => {
    const newWidget: MaterialYouWidgetConfig = {
      id: `w-quick-${block.kind}-${Date.now().toString(36)}`,
      kind: block.kind,
      title: block.title,
      subtitle: block.subtitle,
      accentValue: block.accentValue,
      span: block.span,
      surfaceToken: block.surfaceToken,
      cornerRadiusDp: 24,
      showBadge: true,
      visible: true,
      ...(block.customIcon ? { customIcon: block.customIcon } : {}),
      ...(block.progressPercent !== undefined ? { progressPercent: block.progressPercent } : {}),
    };
    if (targetWidgetId) {
      const idx = widgets.findIndex((w) => w.id === targetWidgetId);
      if (idx >= 0) {
        const next = [...widgets];
        next.splice(idx, 0, newWidget);
        onChangeWidgets(next);
        setSelectedWidgetId(newWidget.id);
        onTriggerSnackbar(`Placed "${block.title}" on grid`);
        return;
      }
    }
    onChangeWidgets([...widgets, newWidget]);
    setSelectedWidgetId(newWidget.id);
    onTriggerSnackbar(`Added "${block.title}" widget`);
  };

  const handleWidgetClick = (id: string) => {
    if (!tapSwapMode) {
      setSelectedWidgetId(id);
      return;
    }
    if (!swapSourceId) {
      setSwapSourceId(id);
      setSelectedWidgetId(id);
      const sourceTitle = widgets.find((item) => item.id === id)?.title ?? 'widget';
      onTriggerSnackbar(`Selected "${sourceTitle}" — tap another widget to swap`);
      return;
    }
    if (swapSourceId === id) {
      setSwapSourceId(null);
      return;
    }
    const reordered = reorderWidgetsById(widgets, swapSourceId, id);
    onChangeWidgets(reordered);
    setSelectedWidgetId(swapSourceId);
    setSwapSourceId(null);
    onTriggerSnackbar('Swapped widget positions');
  };

  const handleDuplicateWidget = (widget: MaterialYouWidgetConfig) => {
    const cloned = duplicateWidgetConfig(widget);
    onChangeWidgets([...widgets, cloned]);
    setSelectedWidgetId(cloned.id);
    onTriggerSnackbar(`Duplicated "${widget.title}"`);
  };

  const handleCreateCustomWidget = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = customTitle.trim() || 'Custom Widget';
    const nextWidget: MaterialYouWidgetConfig = {
      id: `w-custom-${Date.now().toString(36)}`,
      kind: 'custom',
      title: cleanTitle,
      subtitle: customSubtitle.trim() || 'Custom card',
      accentValue: customValue.trim() || 'New',
      span: customSpan,
      surfaceToken: customSurface,
      cornerRadiusDp: 24,
      showBadge: true,
      visible: true,
      customIcon,
      progressPercent: customProgress > 0 ? Math.min(100, customProgress) : undefined,
    };
    onChangeWidgets([...widgets, nextWidget]);
    setSelectedWidgetId(nextWidget.id);
    onTriggerSnackbar(`Created custom widget "${cleanTitle}"`);
  };

  const resolveCustomIcon = (id?: CustomWidgetIconId) => {
    switch (id) {
      case 'heart': return Heart;
      case 'star': return Star;
      case 'zap': return Zap;
      case 'target': return Target;
      case 'coffee': return Coffee;
      case 'wallet': return Wallet;
      case 'bell': return Bell;
      case 'compass': return Compass;
      default: return Sparkles;
    }
  };

  const columns = getGridColumnCount(density);
  const selectedWidget =
    widgets.find((w) => w.id === selectedWidgetId) ?? widgets[0];

  const updateWidget = (id: string, patch: Partial<MaterialYouWidgetConfig>) => {
    onChangeWidgets(widgets.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  };

  const handleAddTemplateWidget = (tpl: PrebuiltWidgetTemplate) => {
    const nextWidget = instantiateWidgetFromTemplate(tpl);
    onChangeWidgets([...widgets, nextWidget]);
    setSelectedWidgetId(nextWidget.id);
    onTriggerSnackbar(`Added "${tpl.title}" widget`);
  };

  const handleApplyPack = (packId: string, packName: string) => {
    const packed = buildWidgetPack(packId);
    if (packed.length === 0) return;
    onChangeWidgets(packed);
    setSelectedWidgetId(packed[0].id);
    onTriggerSnackbar(`Applied "${packName}" widget pack`);
  };

  const handleRemoveWidget = (id: string) => {
    if (widgets.length <= 1) {
      onTriggerSnackbar('Keep at least one widget on the grid');
      return;
    }
    const target = widgets.find((w) => w.id === id);
    const next = widgets.filter((w) => w.id !== id);
    onChangeWidgets(next);
    setSelectedWidgetId(next[0].id);
    if (target) onTriggerSnackbar(`Removed "${target.title}" widget`);
  };

  const filteredTemplates = useMemo(
    () =>
      galleryCategory === 'all'
        ? PREBUILT_WIDGET_TEMPLATES
        : PREBUILT_WIDGET_TEMPLATES.filter((t) => t.category === galleryCategory),
    [galleryCategory],
  );

  const composeCode = useMemo(() => {
    if (codeTab === 'glance' && selectedWidget) {
      return generateJetpackGlanceAppWidgetKt(selectedWidget, packageName);
    }
    if (codeTab === 'widget' && selectedWidget) {
      return generateWidgetGlanceComposeCode(selectedWidget);
    }
    return generateMaterialYouGridComposeCode(widgets, columns, gutterDp, marginDp);
  }, [codeTab, selectedWidget, packageName, widgets, columns, gutterDp, marginDp]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied Material You Grid Kotlin code');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const renderWidgetBody = (w: MaterialYouWidgetConfig) => {
    switch (w.kind) {
      case 'weather':
        return (
          <div className="flex flex-col justify-between h-full">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium opacity-80 truncate">{w.title}</span>
              <CloudSun className="w-5 h-5 shrink-0" />
            </div>
            <div className="text-4xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-xs opacity-80 truncate">{w.subtitle}</div>
          </div>
        );
      case 'media':
        return (
          <div className="flex items-center gap-3 h-full">
            <img
              src="/src/assets/images/m3_album_artwork_1797510072330.jpg"
              alt="Album artwork"
              className="w-12 h-12 rounded-xl object-cover shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold truncate">{w.title}</div>
              <div className="text-xs opacity-75 truncate">{w.subtitle}</div>
            </div>
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              <Play className="w-4 h-4 fill-current" />
            </span>
          </div>
        );
      case 'battery':
        return (
          <div className="flex flex-col justify-between h-full">
            <BatteryCharging className="w-5 h-5" />
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-[11px] opacity-80 truncate">{w.title}</div>
          </div>
        );
      case 'focus-timer':
        return (
          <div className="flex flex-col justify-between h-full">
            <Timer className="w-5 h-5" />
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-[11px] opacity-80 truncate">{w.title}</div>
          </div>
        );
      case 'quick-toggles':
        return (
          <div className="flex items-center justify-between gap-2 h-full">
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{w.title}</div>
              <div className="text-xs opacity-75 truncate">{w.subtitle}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                <Wifi className="w-4 h-4" />
              </span>
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
              >
                <Music className="w-4 h-4" />
              </span>
            </div>
          </div>
        );
      case 'steps':
        return (
          <div className="flex flex-col justify-between h-full">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium opacity-80 truncate">{w.title}</span>
              <Footprints className="w-4 h-4 shrink-0" />
            </div>
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="space-y-1">
              <div className="w-full h-1.5 rounded-full bg-current/20 overflow-hidden">
                <div className="h-full rounded-full bg-current" style={{ width: '84%' }} />
              </div>
              <div className="text-[11px] opacity-80 truncate">{w.subtitle}</div>
            </div>
          </div>
        );
      case 'hydration':
        return (
          <div className="flex flex-col justify-between h-full">
            <Droplets className="w-5 h-5" />
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-[11px] opacity-80 truncate">{w.title}</div>
          </div>
        );
      case 'sleep':
        return (
          <div className="flex flex-col justify-between h-full">
            <Moon className="w-5 h-5" />
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-[11px] opacity-80 truncate">{w.title}</div>
          </div>
        );
      case 'air-quality':
        return (
          <div className="flex flex-col justify-between h-full">
            <Wind className="w-5 h-5" />
            <div className="text-xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-[11px] opacity-80 truncate">{w.title}</div>
          </div>
        );
      case 'transit':
        return (
          <div className="flex items-center justify-between gap-3 h-full">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium opacity-80">
                <TrainFront className="w-4 h-4 shrink-0" />
                <span className="truncate">{w.title}</span>
              </div>
              <div className="text-xs opacity-75 truncate mt-1">{w.subtitle}</div>
            </div>
            <div className="text-2xl font-bold tabular-nums shrink-0">{w.accentValue}</div>
          </div>
        );
      case 'stocks':
        return (
          <div className="flex flex-col justify-between h-full">
            <TrendingUp className="w-5 h-5" />
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-[11px] opacity-80 truncate">{w.title}</div>
          </div>
        );
      case 'habits':
        return (
          <div className="flex items-center justify-between gap-3 h-full">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium opacity-80">
                <Flame className="w-4 h-4 shrink-0" />
                <span className="truncate">{w.title}</span>
              </div>
              <div className="text-xs opacity-75 truncate mt-1">{w.subtitle}</div>
            </div>
            <div className="text-2xl font-bold tabular-nums shrink-0">{w.accentValue}</div>
          </div>
        );
      case 'lights':
        return (
          <div className="flex flex-col justify-between h-full">
            <Lightbulb className="w-5 h-5" />
            <div className="text-2xl font-bold">{w.accentValue}</div>
            <div className="text-[11px] opacity-80 truncate">{w.title}</div>
          </div>
        );
      case 'countdown':
        return (
          <div className="flex flex-col justify-between h-full">
            <Hourglass className="w-5 h-5" />
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-[11px] opacity-80 truncate">{w.title}</div>
          </div>
        );
      case 'world-clock':
        return (
          <div className="flex flex-col justify-between h-full">
            <Globe2 className="w-5 h-5" />
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-[11px] opacity-80 truncate">{w.title}</div>
          </div>
        );
      case 'tasks':
        return (
          <div className="flex items-center justify-between gap-3 h-full">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-medium opacity-80">
                <CheckSquare className="w-4 h-4 shrink-0" />
                <span className="truncate">{w.title}</span>
              </div>
              <div className="text-xs opacity-75 truncate mt-1">{w.subtitle}</div>
            </div>
            <div className="text-xl font-bold tabular-nums shrink-0">{w.accentValue}</div>
          </div>
        );
      case 'quote':
        return (
          <div className="flex flex-col justify-between h-full">
            <Quote className="w-4 h-4 opacity-70" />
            <div className="text-sm font-semibold leading-snug line-clamp-2">{w.subtitle}</div>
            <div className="text-[11px] opacity-70 truncate">{w.title}</div>
          </div>
        );
      case 'custom': {
        const CustomIcon = resolveCustomIcon(w.customIcon);
        return (
          <div className="flex flex-col justify-between h-full">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium opacity-80 truncate">{w.title}</span>
              <CustomIcon className="w-4 h-4 shrink-0" />
            </div>
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="space-y-1">
              {typeof w.progressPercent === 'number' && w.progressPercent > 0 && (
                <div className="w-full h-1.5 rounded-full bg-current/20 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-current"
                    style={{ width: `${Math.min(100, w.progressPercent)}%` }}
                  />
                </div>
              )}
              <div className="text-[11px] opacity-80 truncate">{w.subtitle}</div>
            </div>
          </div>
        );
      }
      default:
        return (
          <div className="flex flex-col justify-between h-full">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium opacity-80 truncate">{w.title}</span>
              <Calendar className="w-4 h-4 shrink-0" />
            </div>
            <div className="text-2xl font-bold tabular-nums">{w.accentValue}</div>
            <div className="text-xs opacity-80 truncate">{w.subtitle}</div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Collapsible Simple How-To Guide Strip */}
      {showQuickGuide ? (
        <div
          className="rounded-2xl border border-black/10 dark:border-white/10 p-4 space-y-3"
          style={{
            backgroundColor: scheme.primaryContainer,
            color: scheme.onPrimaryContainer,
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="font-display text-xs sm:text-sm font-bold">
                Quick Guide: Build Widgets by Dragging or Clicking
              </span>
            </div>
            <button
              type="button"
              onClick={() => toggleQuickGuide(false)}
              aria-label="Hide quick guide"
              className="p-1 rounded-full hover:bg-black/10 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/10 flex items-start gap-2">
              <span
                className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                1
              </span>
              <span>
                <strong>Click or drag</strong> any starter block below straight onto the grid to add it.
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/10 flex items-start gap-2">
              <span
                className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                2
              </span>
              <span>
                <strong>Drag cards</strong> on desktop—or turn on <strong>Tap to Swap</strong> to move by clicking.
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-black/5 dark:bg-white/10 flex items-start gap-2">
              <span
                className="w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                3
              </span>
              <span>
                Use the <strong>size &amp; color dots</strong> above the grid for instant one-tap styling.
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => toggleQuickGuide(true)}
            className="inline-flex items-center gap-1.5 px-3 h-7 rounded-lg text-[11px] font-medium border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <BookOpen className="w-3 h-3" />
            Show Widget Guide
          </button>
        </div>
      )}

      {/* Drag & Click Quick Add Palette */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-900 dark:text-neutral-100">
            <MousePointerClick className="w-4 h-4" style={{ color: scheme.primary }} />
            <span>Quick Add Blocks</span>
            <span className="text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
              Click to add instantly or drag onto the grid
            </span>
          </div>
          <button
            type="button"
            aria-pressed={tapSwapMode}
            onClick={() => {
              setTapSwapMode((prev) => !prev);
              setSwapSourceId(null);
            }}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-semibold border cursor-pointer"
            style={{
              backgroundColor: tapSwapMode ? scheme.primary : 'transparent',
              color: tapSwapMode ? scheme.onPrimary : undefined,
              borderColor: tapSwapMode ? 'transparent' : 'rgba(128,128,128,0.28)',
            }}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {tapSwapMode ? 'Tap to Swap: ON' : 'Tap to Swap'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_WIDGET_BLOCKS.map((block) => {
            const Icon = block.icon;
            const pair = resolveSurfacePair(block.surfaceToken, scheme);
            return (
              <button
                key={block.id}
                type="button"
                draggable
                onDragStart={(e) => {
                  setDraggedPaletteBlock(block);
                  e.dataTransfer.effectAllowed = 'copy';
                  e.dataTransfer.setData('application/x-widget-block', block.id);
                }}
                onDragEnd={() => {
                  setDraggedPaletteBlock(null);
                  setGridDropActive(false);
                  setDropTargetId(null);
                }}
                onClick={() => insertBlockWidget(block)}
                className="m3-spring-fast m3-spring-press inline-flex items-center gap-2 px-3 h-9 rounded-xl text-xs font-semibold border border-black/10 dark:border-white/10 hover:scale-[1.03] cursor-grab active:cursor-grabbing"
                style={{ backgroundColor: pair.bg, color: pair.fg }}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{block.label}</span>
                <span className="text-[10px] font-mono opacity-75">{block.span}</span>
                <Plus className="w-3 h-3 opacity-80" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Density & Spacing Controls */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['compact', 'medium', 'expanded'] as GridDensityMode[]).map((mode) => {
            const active = density === mode;
            const cols = getGridColumnCount(mode);
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => setDensity(mode)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border capitalize cursor-pointer ${
                  active
                    ? 'border-transparent'
                    : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300'
                }`}
                style={
                  active ? { backgroundColor: scheme.primary, color: scheme.onPrimary } : undefined
                }
              >
                {mode} ({cols} col)
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2">
            <span className="text-neutral-600 dark:text-neutral-400">Gutter</span>
            <input
              type="range"
              min={4}
              max={24}
              step={2}
              value={gutterDp}
              onChange={(e) => setGutterDp(Number(e.target.value))}
              className="w-20 cursor-pointer"
            />
            <span className="font-mono tabular-nums">{gutterDp}dp</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <span className="text-neutral-600 dark:text-neutral-400">Margin</span>
            <input
              type="range"
              min={8}
              max={32}
              step={2}
              value={marginDp}
              onChange={(e) => setMarginDp(Number(e.target.value))}
              className="w-20 cursor-pointer"
            />
            <span className="font-mono tabular-nums">{marginDp}dp</span>
          </label>
          <button
            type="button"
            onClick={() => {
              onChangeWidgets(createDefaultMaterialYouWidgets());
              onTriggerSnackbar('Reset Material You grid widgets');
            }}
            className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split: Adaptive Widget Canvas + Per-Widget Editor */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Live Widget Grid */}
        <div
          className="xl:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden"
          style={{ backgroundColor: scheme.surface, padding: `${marginDp}px` }}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px]" style={{ color: scheme.onSurfaceVariant }}>
            <span className="inline-flex items-center gap-1.5 font-medium">
              {tapSwapMode ? (
                <>
                  <Hand className="w-3.5 h-3.5" style={{ color: scheme.primary }} />
                  {swapSourceId
                    ? 'Now tap a second widget to swap positions'
                    : 'Tap any widget to pick it up, then tap another to swap'}
                </>
              ) : (
                <>
                  <GripVertical className="w-3.5 h-3.5 opacity-75" />
                  Drag widgets (or blocks from above) to build &amp; rearrange
                </>
              )}
            </span>
            {selectedWidget && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1">
                  {QUICK_SURFACE_SWATCHES.map((sw) => {
                    const pair = resolveSurfacePair(sw.token, scheme);
                    const active = selectedWidget.surfaceToken === sw.token;
                    return (
                      <button
                        key={sw.token}
                        type="button"
                        title={`Color: ${sw.label}`}
                        aria-label={`Set ${selectedWidget.title} color to ${sw.label}`}
                        onClick={() => updateWidget(selectedWidget.id, { surfaceToken: sw.token })}
                        className="m3-spring-fast w-5 h-5 rounded-full border cursor-pointer"
                        style={{
                          backgroundColor: pair.bg,
                          borderColor: active ? scheme.onSurface : 'rgba(128,128,128,0.35)',
                          boxShadow: active ? `0 0 0 2px ${scheme.primary}` : undefined,
                        }}
                      />
                    );
                  })}
                </div>
                <div className="inline-flex items-center gap-1">
                  {(['1x1', '2x1', '2x2'] as WidgetSpan[]).map((sp) => {
                    const active = selectedWidget.span === sp;
                    return (
                      <button
                        key={sp}
                        type="button"
                        aria-label={`Resize ${selectedWidget.title} to ${sp}`}
                        onClick={() => updateWidget(selectedWidget.id, { span: sp })}
                        className="m3-spring-fast m3-spring-press px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold cursor-pointer"
                        style={{
                          backgroundColor: active ? scheme.primary : scheme.surfaceContainerHigh,
                          color: active ? scheme.onPrimary : scheme.onSurface,
                        }}
                      >
                        {sp}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div
            data-testid="widget-dnd-grid"
            onDragOver={(e) => {
              if (!draggedPaletteBlock && !e.dataTransfer.types.includes('application/x-widget-block')) {
                return;
              }
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
              if (!gridDropActive) setGridDropActive(true);
            }}
            onDragLeave={() => {
              if (gridDropActive) setGridDropActive(false);
            }}
            onDrop={(e) => {
              const blockId = e.dataTransfer.getData('application/x-widget-block');
              const block =
                draggedPaletteBlock ||
                QUICK_WIDGET_BLOCKS.find((b) => b.id === blockId) ||
                null;
              if (block) {
                e.preventDefault();
                insertBlockWidget(block);
                setDraggedPaletteBlock(null);
              }
              setGridDropActive(false);
              setDropTargetId(null);
            }}
            className="grid grid-flow-dense auto-rows-[108px] rounded-2xl transition-all"
            style={{
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              gap: `${gutterDp}px`,
              outline: gridDropActive ? `2.5px dashed ${scheme.primary}` : undefined,
              outlineOffset: gridDropActive ? '6px' : undefined,
            }}
          >
            {widgets
              .filter((w) => w.visible)
              .map((w) => {
                const span = clampWidgetSpan(w.span, columns);
                const colors = resolveSurfacePair(w.surfaceToken, scheme);
                const isSelected = selectedWidget?.id === w.id;
                const isDragging = draggedWidgetId === w.id;
                const isSwapSource = tapSwapMode && swapSourceId === w.id;
                const isSwapCandidate = tapSwapMode && Boolean(swapSourceId) && swapSourceId !== w.id;
                const isDropTarget = dropTargetId === w.id && draggedWidgetId !== w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    draggable={!tapSwapMode}
                    data-widget-id={w.id}
                    onDragStart={(e) => {
                      setDraggedWidgetId(w.id);
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', w.id);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = draggedPaletteBlock ? 'copy' : 'move';
                      if (dropTargetId !== w.id) setDropTargetId(w.id);
                    }}
                    onDragLeave={() => {
                      if (dropTargetId === w.id) setDropTargetId(null);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const blockId = e.dataTransfer.getData('application/x-widget-block');
                      const block =
                        draggedPaletteBlock ||
                        QUICK_WIDGET_BLOCKS.find((b) => b.id === blockId) ||
                        null;
                      if (block) {
                        insertBlockWidget(block, w.id);
                        setDraggedPaletteBlock(null);
                        setGridDropActive(false);
                        setDropTargetId(null);
                        return;
                      }
                      const sourceId = draggedWidgetId || e.dataTransfer.getData('text/plain');
                      if (sourceId && sourceId !== w.id) {
                        const reordered = reorderWidgetsById(widgets, sourceId, w.id);
                        onChangeWidgets(reordered);
                        setSelectedWidgetId(sourceId);
                        onTriggerSnackbar('Rearranged widget layout');
                      }
                      setDraggedWidgetId(null);
                      setDropTargetId(null);
                    }}
                    onDragEnd={() => {
                      setDraggedWidgetId(null);
                      setDropTargetId(null);
                      setGridDropActive(false);
                    }}
                    onClick={() => handleWidgetClick(w.id)}
                    className={`group p-4 text-left m3-spring m3-spring-press hover:scale-[1.015] overflow-hidden relative ${
                      tapSwapMode ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
                    } ${
                      isSelected ? 'ring-2 ring-offset-2 ring-neutral-900 dark:ring-white' : ''
                    } ${isDragging ? 'opacity-45 scale-95' : ''}`}
                    style={{
                      gridColumn: `span ${span.cols} / span ${span.cols}`,
                      gridRow: `span ${span.rows} / span ${span.rows}`,
                      backgroundColor: colors.bg,
                      color: colors.fg,
                      borderRadius: `${w.cornerRadiusDp}px`,
                      outline:
                        isDropTarget || isSwapCandidate
                          ? `2.5px dashed ${scheme.primary}`
                          : isSwapSource
                            ? `3px solid ${scheme.primary}`
                            : undefined,
                      outlineOffset: isDropTarget || isSwapCandidate || isSwapSource ? '3px' : undefined,
                      fontFamily: resolveFontStack(
                        w.fontFamily && w.fontFamily !== 'inherit'
                          ? w.fontFamily
                          : typographyConfig?.widgetFont ?? 'dm-sans',
                        typographyConfig?.customFontName,
                      ),
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-2 right-2 p-0.5 rounded-md opacity-0 group-hover:opacity-65 transition-opacity bg-black/10"
                    >
                      <GripVertical className="w-3 h-3" />
                    </span>
                    {renderWidgetBody(w)}
                  </button>
                );
              })}
          </div>

          {/* Hidden Widgets Quick Toggle Bar */}
          <div className="mt-4 pt-3 border-t border-black/10 dark:border-white/10 flex flex-wrap gap-2">
            {widgets.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  updateWidget(w.id, { visible: !w.visible });
                  setSelectedWidgetId(w.id);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border border-black/10 dark:border-white/10 cursor-pointer"
                style={{
                  backgroundColor: w.visible ? scheme.surfaceContainerHigh : 'transparent',
                  color: scheme.onSurface,
                }}
              >
                {w.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {w.title}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Widget Customizer + Code */}
        {selectedWidget && (
          <div className="xl:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                  Edit Widget: {selectedWidget.title}
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Adjust span, container role, radius, and grid order
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label="Move widget up"
                  onClick={() => onChangeWidgets(moveWidgetOrder(widgets, selectedWidget.id, -1))}
                  className="w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move widget down"
                  onClick={() => onChangeWidgets(moveWidgetOrder(widgets, selectedWidget.id, 1))}
                  className="w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Duplicate widget ${selectedWidget.title}`}
                  onClick={() => handleDuplicateWidget(selectedWidget)}
                  className="m3-spring-fast m3-spring-press w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-600 dark:text-neutral-300 cursor-pointer"
                >
                  <CopyPlus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Remove widget ${selectedWidget.title}`}
                  onClick={() => handleRemoveWidget(selectedWidget.id)}
                  className="m3-spring-fast m3-spring-press w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-neutral-500 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={selectedWidget.title}
                  onChange={(e) => updateWidget(selectedWidget.id, { title: e.target.value })}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Accent Value
                </label>
                <input
                  type="text"
                  value={selectedWidget.accentValue}
                  onChange={(e) => updateWidget(selectedWidget.id, { accentValue: e.target.value })}
                  className="w-full h-9 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Grid Span
                </label>
                <select
                  value={selectedWidget.span}
                  onChange={(e) => updateWidget(selectedWidget.id, { span: e.target.value as WidgetSpan })}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                >
                  <option value="1x1">1 x 1</option>
                  <option value="2x1">2 x 1</option>
                  <option value="2x2">2 x 2</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Surface Token
                </label>
                <select
                  value={selectedWidget.surfaceToken}
                  onChange={(e) =>
                    updateWidget(selectedWidget.id, {
                      surfaceToken: e.target.value as WidgetSurfaceToken,
                    })
                  }
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                >
                  <option value="primaryContainer">Primary Container</option>
                  <option value="secondaryContainer">Secondary Container</option>
                  <option value="tertiaryContainer">Tertiary Container</option>
                  <option value="surfaceContainerLow">Surface Low</option>
                  <option value="surfaceContainerHighest">Surface Highest</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-neutral-600 dark:text-neutral-400">Corner Radius</span>
                  <span className="font-mono tabular-nums">{selectedWidget.cornerRadiusDp}dp</span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={36}
                  step={2}
                  value={selectedWidget.cornerRadiusDp}
                  onChange={(e) =>
                    updateWidget(selectedWidget.id, { cornerRadiusDp: Number(e.target.value) })
                  }
                  className="w-full cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Widget Font
                </label>
                <select
                  aria-label="Widget font family"
                  value={selectedWidget.fontFamily ?? 'inherit'}
                  onChange={(e) =>
                    updateWidget(selectedWidget.id, {
                      fontFamily: e.target.value as StudioFontFamilyId | 'inherit',
                    })
                  }
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
                >
                  <option value="inherit">Inherit Widget Role Font</option>
                  {STUDIO_FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.id === 'custom' && typographyConfig?.customFontName
                        ? `Custom: ${typographyConfig.customFontName}`
                        : f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Code Preview Tabs */}
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950">
                  <button
                    type="button"
                    onClick={() => setCodeTab('grid')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                      codeTab === 'grid' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                    }`}
                  >
                    LazyGrid
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeTab('widget')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                      codeTab === 'widget' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                    }`}
                  >
                    Widget
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeTab('glance')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                      codeTab === 'glance' ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'
                    }`}
                  >
                    Glance
                  </button>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onSendKotlinToAi && (
                    <button
                      type="button"
                      onClick={() => onSendKotlinToAi(selectedWidget.title, composeCode)}
                      className="inline-flex items-center gap-1 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden sm:inline">Ask AI</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 px-2.5 h-8 text-xs font-medium rounded-lg cursor-pointer whitespace-nowrap"
                    style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                  >
                    {copied ? <Check className="w-3.5 h-3.5 shrink-0" /> : <Copy className="w-3.5 h-3.5 shrink-0" />}
                    <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-64">
                <code>{composeCode}</code>
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Jetpack Glance Responsive 3-File Export Pack */}
      {selectedWidget && (
        <GlanceExportPackSection
          scheme={scheme}
          widget={selectedWidget}
          packageName={packageName}
          onTriggerSnackbar={onTriggerSnackbar}
        />
      )}

      {/* Prebuilt Widget Packs & Library */}
      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Prebuilt Widget Packs &amp; Library
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Load a curated layout pack or add individual ready-made Material You widgets.
            </p>
          </div>
          <div className="inline-flex flex-wrap p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950">
            {(['all', 'wellness', 'productivity', 'utility', 'daily'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGalleryCategory(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-lg capitalize cursor-pointer ${
                  galleryCategory === cat
                    ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-500 dark:text-neutral-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* One-Click Packs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PREBUILT_WIDGET_PACKS.map((pack) => (
            <div
              key={pack.id}
              className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                    {pack.name}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">
                    {pack.widgetIds.length}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 leading-snug">
                  {pack.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleApplyPack(pack.id, pack.name)}
                className="w-full h-8 text-xs font-semibold rounded-lg cursor-pointer"
                style={{
                  backgroundColor: scheme.primaryContainer,
                  color: scheme.onPrimaryContainer,
                }}
              >
                Load Pack
              </button>
            </div>
          ))}
        </div>

        {/* Individual Prebuilt Widgets */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
          {filteredTemplates.map((tpl) => {
            const colors = resolveSurfacePair(tpl.surfaceToken, scheme);
            return (
              <div
                key={tpl.templateId}
                className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-950/70 flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                      {tpl.title}
                    </div>
                    <div className="text-[11px] font-mono text-neutral-500 truncate">
                      {tpl.accentValue} · {tpl.span}
                    </div>
                  </div>
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10 mt-0.5"
                    style={{ backgroundColor: colors.bg }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleAddTemplateWidget(tpl)}
                  className="inline-flex items-center justify-center gap-1 w-full h-7 text-[11px] font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Add
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Widget Creator */}
      <form
        onSubmit={handleCreateCustomWidget}
        className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
      >
        <div>
          <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Custom Widget Creator
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Build your own Material You widget with a custom icon, metric, and optional progress bar.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <label className="text-xs space-y-1">
            <span className="font-medium text-neutral-600 dark:text-neutral-400">Title</span>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
            />
          </label>
          <label className="text-xs space-y-1">
            <span className="font-medium text-neutral-600 dark:text-neutral-400">Metric / Value</span>
            <input
              type="text"
              value={customValue}
              onChange={(e) => setCustomValue(e.target.value)}
              className="w-full h-9 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
            />
          </label>
          <label className="text-xs space-y-1">
            <span className="font-medium text-neutral-600 dark:text-neutral-400">Subtitle</span>
            <input
              type="text"
              value={customSubtitle}
              onChange={(e) => setCustomSubtitle(e.target.value)}
              className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
            />
          </label>
          <label className="text-xs space-y-1">
            <span className="font-medium text-neutral-600 dark:text-neutral-400">Icon</span>
            <select
              aria-label="Custom widget icon"
              value={customIcon}
              onChange={(e) => setCustomIcon(e.target.value as CustomWidgetIconId)}
              className="w-full h-9 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
            >
              <option value="sparkles">Sparkles</option>
              <option value="heart">Heart</option>
              <option value="star">Star</option>
              <option value="zap">Energy</option>
              <option value="target">Goal Target</option>
              <option value="coffee">Coffee</option>
              <option value="wallet">Wallet</option>
              <option value="bell">Bell</option>
              <option value="compass">Compass</option>
            </select>
          </label>
          <label className="text-xs space-y-1">
            <span className="font-medium text-neutral-600 dark:text-neutral-400">Span &amp; Role</span>
            <div className="grid grid-cols-2 gap-1.5">
              <select
                value={customSpan}
                onChange={(e) => setCustomSpan(e.target.value as WidgetSpan)}
                className="h-9 px-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              >
                <option value="1x1">1x1</option>
                <option value="2x1">2x1</option>
                <option value="2x2">2x2</option>
              </select>
              <select
                value={customSurface}
                onChange={(e) => setCustomSurface(e.target.value as WidgetSurfaceToken)}
                className="h-9 px-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100"
              >
                <option value="primaryContainer">Primary</option>
                <option value="secondaryContainer">Secondary</option>
                <option value="tertiaryContainer">Tertiary</option>
                <option value="surfaceContainerHighest">Surface</option>
              </select>
            </div>
          </label>
          <label className="text-xs space-y-1">
            <div className="flex justify-between">
              <span className="font-medium text-neutral-600 dark:text-neutral-400">Progress Bar</span>
              <span className="font-mono tabular-nums">{customProgress === 0 ? 'Off' : `${customProgress}%`}</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={customProgress}
              onChange={(e) => setCustomProgress(Number(e.target.value))}
              className="w-full h-9 cursor-pointer"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 h-9 text-xs font-semibold rounded-lg cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Custom Widget
          </button>
        </div>
      </form>
    </div>
  );
}
