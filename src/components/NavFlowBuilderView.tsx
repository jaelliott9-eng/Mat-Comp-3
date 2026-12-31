import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Bell,
  Bookmark,
  Check,
  Compass,
  Copy,
  Home,
  Plus,
  Settings,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { M3ColorScheme, ShapeTokens } from '../utils/m3Color';
import {
  NavChromeType,
  NavDestinationNode,
  NavFlowConfig,
  NavRouteIconId,
  NavTransitionStyle,
  generateComposeNavGraphKt,
  moveNavDestination,
  sanitizeRouteSlug,
} from '../utils/navFlowBuilder';
import {
  STUDIO_FONT_OPTIONS,
  StudioFontFamilyId,
  TypographyMotionConfig,
  resolveFontStack,
} from '../utils/studioPresets';

interface NavFlowBuilderViewProps {
  scheme: M3ColorScheme;
  shapes: ShapeTokens;
  flow: NavFlowConfig;
  onChangeFlow: (next: NavFlowConfig) => void;
  typographyConfig: TypographyMotionConfig;
  packageName: string;
  onTriggerSnackbar: (msg: string) => void;
  onSendKotlinToAi?: (title: string, kotlinCode: string) => void;
}

const ICON_MAP: Record<NavRouteIconId, typeof Home> = {
  home: Home,
  compass: Compass,
  bell: Bell,
  user: User,
  bookmark: Bookmark,
  settings: Settings,
};

export function NavFlowBuilderView({
  scheme,
  shapes,
  flow,
  onChangeFlow,
  typographyConfig,
  packageName,
  onTriggerSnackbar,
  onSendKotlinToAi,
}: NavFlowBuilderViewProps) {
  const [selectedId, setSelectedId] = useState(flow.destinations[0]?.id ?? 'dest-home');
  const [activeSimRoute, setActiveSimRoute] = useState(flow.startRoute);
  const [inDetailScreen, setInDetailScreen] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedNode =
    flow.destinations.find((d) => d.id === selectedId) ?? flow.destinations[0];
  const activeSimNode =
    flow.destinations.find((d) => d.route === activeSimRoute) ?? flow.destinations[0];

  const navGraphKt = useMemo(
    () => generateComposeNavGraphKt(flow, packageName),
    [flow, packageName],
  );

  const updateNode = (id: string, patch: Partial<NavDestinationNode>) => {
    onChangeFlow({
      ...flow,
      destinations: flow.destinations.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    });
  };

  const handleAddDestination = () => {
    if (flow.destinations.length >= 6) {
      onTriggerSnackbar('Maximum 6 top-level routes in NavigationBar/Rail');
      return;
    }
    const idx = flow.destinations.length + 1;
    const newRoute = `tab_${idx}`;
    const nextNode: NavDestinationNode = {
      id: `dest-${Date.now()}`,
      route: newRoute,
      label: `Tab ${idx}`,
      screenTitle: `Destination ${idx}`,
      subtitle: 'Custom Jetpack Compose route generated in AppNavGraph.kt.',
      icon: 'bookmark',
      hasNestedDetail: true,
      detailRoute: `${newRoute}/detail/{itemId}`,
      headerFont: 'inherit',
    };
    onChangeFlow({ ...flow, destinations: [...flow.destinations, nextNode] });
    setSelectedId(nextNode.id);
    setActiveSimRoute(nextNode.route);
    setInDetailScreen(false);
  };

  const handleRemoveDestination = (id: string) => {
    if (flow.destinations.length <= 2) {
      onTriggerSnackbar('Keep at least 2 destinations in NavHost');
      return;
    }
    const remaining = flow.destinations.filter((d) => d.id !== id);
    const nextStart = remaining.some((d) => d.route === flow.startRoute)
      ? flow.startRoute
      : remaining[0].route;
    onChangeFlow({ ...flow, startRoute: nextStart, destinations: remaining });
    setSelectedId(remaining[0].id);
    setActiveSimRoute(nextStart);
    setInDetailScreen(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(navGraphKt);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar('Copied AppNavGraph.kt');
    window.setTimeout(() => setCopied(false), 1800);
  };

  const simHeaderFont = activeSimNode
    ? resolveFontStack(
        activeSimNode.headerFont === 'inherit'
          ? typographyConfig.displayFont
          : activeSimNode.headerFont,
        typographyConfig.customFontName,
      )
    : resolveFontStack(typographyConfig.displayFont, typographyConfig.customFontName);
  const bodyFont = resolveFontStack(typographyConfig.bodyFont, typographyConfig.customFontName);
  const labelFont = resolveFontStack(typographyConfig.labelFont, typographyConfig.customFontName);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-neutral-100">
            Navigation &amp; Screen Flow Builder
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Compose your NavHost routes, nested detail screens, adaptive bar/rail chrome, and screen header fonts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddDestination}
          className="inline-flex items-center gap-1.5 px-3.5 h-9 text-xs font-semibold rounded-lg cursor-pointer"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Plus className="w-3.5 h-3.5" />
          Add Route
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Route Graph & Node Editor */}
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Adaptive Chrome
                </label>
                <select
                  aria-label="Navigation chrome type"
                  value={flow.chromeType}
                  onChange={(e) =>
                    onChangeFlow({ ...flow, chromeType: e.target.value as NavChromeType })
                  }
                  className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                >
                  <option value="navigation-bar">Bottom NavigationBar</option>
                  <option value="navigation-rail">Side NavigationRail</option>
                  <option value="modal-drawer">ModalNavigationDrawer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Transition Curve
                </label>
                <select
                  aria-label="Navigation transition style"
                  value={flow.transitionStyle}
                  onChange={(e) =>
                    onChangeFlow({
                      ...flow,
                      transitionStyle: e.target.value as NavTransitionStyle,
                    })
                  }
                  className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                >
                  <option value="fade-through">Fade Through (M3 Standard)</option>
                  <option value="slide-horizontal">Horizontal Slide</option>
                  <option value="shared-axis-z">Shared Axis Z</option>
                </select>
              </div>
            </div>

            {/* Destination Nodes */}
            <div className="space-y-2">
              {flow.destinations.map((dest, index) => {
                const Icon = ICON_MAP[dest.icon];
                const isSelected = selectedNode?.id === dest.id;
                const isStart = flow.startRoute === dest.route;
                return (
                  <div
                    key={dest.id}
                    className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-950'
                        : 'border-neutral-200 dark:border-neutral-800'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(dest.id);
                        setActiveSimRoute(dest.route);
                        setInDetailScreen(false);
                      }}
                      className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <span
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: scheme.primaryContainer,
                          color: scheme.onPrimaryContainer,
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                            {dest.label}
                          </span>
                          {isStart && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-neutral-200 dark:bg-neutral-800">
                              START
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-neutral-500 truncate">
                          /{dest.route}
                          {dest.hasNestedDetail ? ` → /${dest.detailRoute}` : ''}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move ${dest.label} up`}
                        disabled={index === 0}
                        onClick={() =>
                          onChangeFlow({
                            ...flow,
                            destinations: moveNavDestination(flow.destinations, index, -1),
                          })
                        }
                        className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${dest.label} down`}
                        disabled={index === flow.destinations.length - 1}
                        onClick={() =>
                          onChangeFlow({
                            ...flow,
                            destinations: moveNavDestination(flow.destinations, index, 1),
                          })
                        }
                        className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${dest.label}`}
                        onClick={() => handleRemoveDestination(dest.id)}
                        className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-red-600 dark:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Node Editor */}
            {selectedNode && (
              <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                    Edit Route: {selectedNode.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => onChangeFlow({ ...flow, startRoute: selectedNode.route })}
                    className="text-[11px] font-medium underline cursor-pointer"
                    style={{ color: scheme.primary }}
                  >
                    Set as startDestination
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-neutral-500 mb-1">Tab Label</label>
                    <input
                      type="text"
                      value={selectedNode.label}
                      onChange={(e) => updateNode(selectedNode.id, { label: e.target.value })}
                      className="w-full h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-neutral-500 mb-1">Route Slug</label>
                    <input
                      type="text"
                      value={selectedNode.route}
                      onChange={(e) => {
                        const clean = sanitizeRouteSlug(e.target.value, 'route');
                        const wasStart = flow.startRoute === selectedNode.route;
                        const nextDests = flow.destinations.map((d) =>
                          d.id === selectedNode.id ? { ...d, route: clean } : d,
                        );
                        onChangeFlow({
                          ...flow,
                          startRoute: wasStart ? clean : flow.startRoute,
                          destinations: nextDests,
                        });
                        setActiveSimRoute(clean);
                      }}
                      className="w-full h-8 px-2.5 text-xs font-mono rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-neutral-500 mb-1">Icon</label>
                    <select
                      value={selectedNode.icon}
                      onChange={(e) =>
                        updateNode(selectedNode.id, { icon: e.target.value as NavRouteIconId })
                      }
                      className="w-full h-8 px-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                    >
                      <option value="home">Home</option>
                      <option value="compass">Explore</option>
                      <option value="bell">Alerts</option>
                      <option value="bookmark">Saved</option>
                      <option value="user">Profile</option>
                      <option value="settings">Settings</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-neutral-500 mb-1">Screen Title</label>
                    <input
                      type="text"
                      value={selectedNode.screenTitle}
                      onChange={(e) =>
                        updateNode(selectedNode.id, { screenTitle: e.target.value })
                      }
                      className="w-full h-8 px-2.5 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-neutral-500 mb-1">
                      Screen Header Font
                    </label>
                    <select
                      value={selectedNode.headerFont}
                      onChange={(e) =>
                        updateNode(selectedNode.id, {
                          headerFont: e.target.value as StudioFontFamilyId | 'inherit',
                        })
                      }
                      className="w-full h-8 px-2 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
                    >
                      <option value="inherit">Inherit Display Font</option>
                      {STUDIO_FONT_OPTIONS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.id === 'custom' && typographyConfig.customFontName
                            ? `Custom: ${typographyConfig.customFontName}`
                            : f.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedNode.hasNestedDetail}
                    onChange={(e) =>
                      updateNode(selectedNode.id, { hasNestedDetail: e.target.checked })
                    }
                    className="w-4 h-4 rounded"
                  />
                  <span>Include nested detail screen ({selectedNode.detailRoute})</span>
                </label>
              </div>
            )}
          </div>

          {/* Generated AppNavGraph.kt */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold text-neutral-800 dark:text-neutral-200">
                AppNavGraph.kt
              </span>
              <div className="flex items-center gap-2">
                {onSendKotlinToAi && (
                  <button
                    type="button"
                    onClick={() => onSendKotlinToAi('Compose AppNavGraph', navGraphKt)}
                    className="inline-flex items-center gap-1 px-2.5 h-7 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Ask AI
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 h-7 text-xs font-medium rounded-lg cursor-pointer"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy Kotlin'}
                </button>
              </div>
            </div>
            <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-64">
              <code>{navGraphKt}</code>
            </pre>
          </div>
        </div>

        {/* Click-Through Flow Simulator */}
        <div className="xl:col-span-5 flex justify-center">
          <div
            className="w-full max-w-[330px] h-[560px] rounded-[34px] border-[8px] border-neutral-900 dark:border-neutral-800 shadow-2xl overflow-hidden flex flex-col justify-between"
            style={{ backgroundColor: scheme.surface, color: scheme.onSurface }}
          >
            {/* Top Bar */}
            <div
              className="px-4 py-3 flex items-center gap-2"
              style={{ backgroundColor: scheme.surfaceContainerLow }}
            >
              {inDetailScreen && (
                <button
                  type="button"
                  aria-label="Navigate back"
                  onClick={() => setInDetailScreen(false)}
                  className="p-1 rounded-full cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div className="min-w-0 flex-1">
                <div
                  className="text-sm font-bold truncate"
                  style={{ fontFamily: simHeaderFont }}
                >
                  {inDetailScreen
                    ? `${activeSimNode?.screenTitle} Detail`
                    : activeSimNode?.screenTitle}
                </div>
                <div className="text-[10px] font-mono opacity-70 truncate">
                  /{inDetailScreen ? activeSimNode?.detailRoute : activeSimNode?.route}
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 flex overflow-hidden">
              {flow.chromeType === 'navigation-rail' && (
                <div
                  className="w-14 py-3 flex flex-col items-center gap-2 shrink-0"
                  style={{ backgroundColor: scheme.surfaceContainer }}
                >
                  {flow.destinations.map((dest) => {
                    const Icon = ICON_MAP[dest.icon];
                    const active = activeSimRoute === dest.route;
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => {
                          setActiveSimRoute(dest.route);
                          setInDetailScreen(false);
                        }}
                        className="w-10 h-8 rounded-full flex items-center justify-center cursor-pointer"
                        style={{
                          backgroundColor: active ? scheme.primaryContainer : 'transparent',
                          color: active ? scheme.onPrimaryContainer : scheme.onSurfaceVariant,
                        }}
                        title={dest.label}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex-1 p-4 space-y-3 overflow-y-auto">
                <div
                  className="p-4 space-y-2.5"
                  style={{
                    backgroundColor: scheme.surfaceContainerHigh,
                    borderRadius: shapes.large,
                  }}
                >
                  <div
                    className="text-base font-bold"
                    style={{ fontFamily: simHeaderFont }}
                  >
                    {inDetailScreen ? 'Nested Route View' : activeSimNode?.screenTitle}
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: scheme.onSurfaceVariant, fontFamily: bodyFont }}
                  >
                    {inDetailScreen
                      ? `Navigated inside ${activeSimNode?.route} backstack with ${flow.transitionStyle} animation.`
                      : activeSimNode?.subtitle}
                  </p>

                  {!inDetailScreen && activeSimNode?.hasNestedDetail && (
                    <button
                      type="button"
                      onClick={() => setInDetailScreen(true)}
                      className="px-3.5 h-8 text-xs font-semibold rounded-full cursor-pointer"
                      style={{
                        backgroundColor: scheme.primary,
                        color: scheme.onPrimary,
                        fontFamily: labelFont,
                      }}
                    >
                      Push Detail Route
                    </button>
                  )}

                  {inDetailScreen && (
                    <button
                      type="button"
                      onClick={() => setInDetailScreen(false)}
                      className="px-3.5 h-8 text-xs font-semibold rounded-full cursor-pointer"
                      style={{
                        backgroundColor: scheme.secondaryContainer,
                        color: scheme.onSecondaryContainer,
                        fontFamily: labelFont,
                      }}
                    >
                      Pop BackStack
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Nav (when NavigationBar or Drawer) */}
            {flow.chromeType !== 'navigation-rail' && (
              <div
                className="px-2 py-2 flex items-center justify-around"
                style={{ backgroundColor: scheme.surfaceContainer }}
              >
                {flow.destinations.map((dest) => {
                  const Icon = ICON_MAP[dest.icon];
                  const active = activeSimRoute === dest.route;
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => {
                        setActiveSimRoute(dest.route);
                        setInDetailScreen(false);
                      }}
                      className="flex flex-col items-center gap-0.5 min-w-0 px-1 cursor-pointer"
                    >
                      <span
                        className="w-11 h-7 rounded-full flex items-center justify-center"
                        style={{
                          backgroundColor: active ? scheme.primaryContainer : 'transparent',
                          color: active ? scheme.onPrimaryContainer : scheme.onSurfaceVariant,
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span
                        className="text-[10px] font-medium truncate max-w-[56px]"
                        style={{ fontFamily: labelFont }}
                      >
                        {dest.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
