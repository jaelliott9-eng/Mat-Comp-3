import { useEffect, useMemo, useRef, useState } from 'react';
import { AndroidDevToolsView, AiPrefillRequest } from './components/AndroidDevToolsView';
import { CustomizationSuiteView } from './components/CustomizationSuiteView';
import { AiCustomizationPanel } from './components/AiCustomizationPanel';
import type { AiDesignResult } from './components/AiCustomizationPanel';
import { ProjectWorkspaceView } from './components/ProjectWorkspaceView';
import { ColorSystemView } from './components/ColorSystemView';
import { ComponentCatalogView } from './components/ComponentCatalogView';
import { CustomSeedModal } from './components/CustomSeedModal';
import { ExportFileKey, ExportModal } from './components/ExportModal';
import { GradleManifestChecklistModal } from './components/GradleManifestChecklistModal';
import { ImportDevCodeModal } from './components/ImportDevCodeModal';
import { LiveAppPreviewView, PreviewSubMode } from './components/LiveAppPreviewView';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { AppGuideModal } from './components/AppGuideModal';
import { StudioPresetsModal } from './components/StudioPresetsModal';
import { ThemeSidebar } from './components/ThemeSidebar';
import { TokensImporterModal } from './components/TokensImporterModal';
import { StudioView, TopBar } from './components/TopBar';
import { TypographyView } from './components/TypographyView';
import { ImportedFontEntry } from './components/FontFileImporterCard';
import {
  AdaptiveIconSplashConfig,
  sanitizeAdaptiveIconSplashConfig,
} from './utils/adaptiveIconSplash';
import {
  ProductionBuildConfig,
  sanitizeProductionBuildConfig,
} from './utils/androidBuildTemplate';
import {
  AndroidClockAndSystemConfig,
  createDefaultAndroidConfig,
  sanitizeAndroidConfig,
} from './utils/androidCustomizer';
import { GradleSetupConfig } from './utils/androidDevTools';
import { ImportedDevCodeResult } from './utils/devCodeImporter';
import { ComponentId, InspectorConfig, getDefaultInspectorConfig } from './utils/m3Catalog';
import {
  ContrastLevel,
  SEED_PRESETS,
  ShapeStyle,
  generateM3Theme,
  getShapeTokens,
} from './utils/m3Color';
import {
  MaterialYouWidgetConfig,
  createDefaultMaterialYouWidgets,
} from './utils/materialYouGrid';
import {
  NavFlowConfig,
  sanitizeNavFlowConfig,
} from './utils/navFlowBuilder';
import {
  STUDIO_FONT_OPTIONS,
  StudioSavedPreset,
  TypographyMotionConfig,
  createDefaultTypographyMotionConfig,
  sanitizeTypographyMotionConfig,
} from './utils/studioPresets';
import { SeasonalAnimationId } from './utils/seasonalAnimations';
import {
  SharedThemePayload,
  decodeThemeShareToken,
} from './utils/studioSuiteExtras';
import { StudioBackupState } from './utils/studioBackup';
import {
  ROLLBACK_STORAGE_KEY,
  RollbackRecord,
  StudioHistoryState,
  createEmptyHistoryState,
  createRollbackRecord,
  historySnapshotFingerprint,
  pushHistorySnapshot,
  redoHistoryState,
  undoHistoryState,
} from './utils/studioHistory';
import { AccessibilityAutoFixPatch } from './utils/accessibilityAudit';
import { PrebuiltThemeDefinition, buildWidgetPack } from './utils/prebuiltLibrary';
import { ImportedDesignTokensPatch } from './utils/designTokens';
import { UniversalTokensPatch } from './utils/glanceAndTokens';
import { ColorBlindnessFilterDefs } from './components/ColorBlindnessBar';
import { ColorBlindnessMode } from './utils/colorBlindness';
import { WorkspacesModal } from './components/WorkspacesModal';
import {
  ACTIVE_WORKSPACE_STORAGE_KEY,
  WORKSPACES_STORAGE_KEY,
  StudioWorkspace,
  createWorkspaceFromState,
  renameWorkspace,
  sanitizeWorkspaces,
  updateWorkspaceMeta,
  upsertWorkspaceState,
} from './utils/studioWorkspaces';
import { resolveM3SpringCssVars } from './utils/studioMotionAndSuite';

const DEFAULT_GRADLE_CONFIG: GradleSetupConfig = {
  packageName: 'com.studio.m3.app',
  minSdk: 26,
  targetSdk: 35,
  composeBom: '2025.05.00',
  kotlinVersion: '2.1.20',
  agpVersion: '8.9.1',
  includeIconsExtended: true,
  includeNavigation: true,
  includeAdaptive: true,
  includeHilt: false,
};

const STORAGE_KEYS = {
  seedHex: 'm3studio.seedHex',
  isDark: 'm3studio.isDark',
  shapeStyle: 'm3studio.shapeStyle',
  contrastLevel: 'm3studio.contrastLevel',
  androidConfig: 'm3studio.androidConfig',
  gridWidgets: 'm3studio.gridWidgets',
  gradleConfig: 'm3studio.gradleConfig',
  productionBuildConfig: 'm3studio.productionBuildConfig',
  typographyConfig: 'm3studio.typographyConfig',
  adaptiveIconConfig: 'm3studio.adaptiveIconConfig',
  navFlowConfig: 'm3studio.navFlowConfig',
  savedPresets: 'm3studio.savedPresets',
  aiBoxSeason: 'm3studio.aiBoxSeason',
  amoledBlack: 'm3studio.amoledBlack',
};

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [seedHex, setSeedHex] = useState<string>(() =>
    readStored(STORAGE_KEYS.seedHex, SEED_PRESETS[0].hex),
  );
  const [isDark, setIsDark] = useState<boolean>(() =>
    readStored(STORAGE_KEYS.isDark, false),
  );
  const [shapeStyle, setShapeStyle] = useState<ShapeStyle>(() =>
    readStored<ShapeStyle>(STORAGE_KEYS.shapeStyle, 'standard'),
  );
  const [contrastLevel, setContrastLevel] = useState<ContrastLevel>(() =>
    readStored<ContrastLevel>(STORAGE_KEYS.contrastLevel, 'standard'),
  );
  const [amoledBlack, setAmoledBlack] = useState<boolean>(() =>
    readStored<boolean>(STORAGE_KEYS.amoledBlack, false),
  );

  const [activeView, setActiveView] = useState<StudioView>('components');
  const [previewSubMode, setPreviewSubMode] = useState<PreviewSubMode>('clock');
  const [selectedComponentId, setSelectedComponentId] = useState<ComponentId>('buttons');
  const [inspectorConfig, setInspectorConfig] = useState<InspectorConfig>(() =>
    getDefaultInspectorConfig('buttons'),
  );

  const [androidConfig, setAndroidConfig] = useState<AndroidClockAndSystemConfig>(() =>
    sanitizeAndroidConfig(readStored<Partial<AndroidClockAndSystemConfig> | null>(STORAGE_KEYS.androidConfig, null)),
  );
  const [gridWidgets, setGridWidgets] = useState<MaterialYouWidgetConfig[]>(() =>
    readStored(STORAGE_KEYS.gridWidgets, createDefaultMaterialYouWidgets()),
  );
  const [gradleConfig, setGradleConfig] = useState<GradleSetupConfig>(() =>
    readStored(STORAGE_KEYS.gradleConfig, DEFAULT_GRADLE_CONFIG),
  );
  const [productionBuildConfig, setProductionBuildConfig] = useState<ProductionBuildConfig>(() =>
    sanitizeProductionBuildConfig(
      readStored<Partial<ProductionBuildConfig> | null>(STORAGE_KEYS.productionBuildConfig, null),
    ),
  );
  const [typographyConfig, setTypographyConfig] = useState<TypographyMotionConfig>(() =>
    sanitizeTypographyMotionConfig(
      readStored<Partial<TypographyMotionConfig> | null>(STORAGE_KEYS.typographyConfig, null),
    ),
  );
  const [adaptiveIconConfig, setAdaptiveIconConfig] = useState<AdaptiveIconSplashConfig>(() =>
    sanitizeAdaptiveIconSplashConfig(
      readStored<Partial<AdaptiveIconSplashConfig> | null>(STORAGE_KEYS.adaptiveIconConfig, null),
    ),
  );
  const [navFlowConfig, setNavFlowConfig] = useState<NavFlowConfig>(() =>
    sanitizeNavFlowConfig(
      readStored<Partial<NavFlowConfig> | null>(STORAGE_KEYS.navFlowConfig, null),
    ),
  );
  const [savedPresets, setSavedPresets] = useState<StudioSavedPreset[]>(() =>
    readStored<StudioSavedPreset[]>(STORAGE_KEYS.savedPresets, []),
  );
  const [aiBoxSeason, setAiBoxSeason] = useState<SeasonalAnimationId>(() =>
    readStored<SeasonalAnimationId>(STORAGE_KEYS.aiBoxSeason, 'winter-snow'),
  );
  const [importedFont, setImportedFont] = useState<ImportedFontEntry | null>(null);

  const [exportOpen, setExportOpen] = useState(false);
  const [exportInitialFile, setExportInitialFile] = useState<ExportFileKey | undefined>(undefined);
  const [buildChecklistOpen, setBuildChecklistOpen] = useState(false);
  const [customSeedOpen, setCustomSeedOpen] = useState(false);
  const [importCodeOpen, setImportCodeOpen] = useState(false);
  const [tokensImporterOpen, setTokensImporterOpen] = useState(false);
  const [presetsOpen, setPresetsOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [workspacesOpen, setWorkspacesOpen] = useState(false);
  const [colorBlindnessMode, setColorBlindnessMode] = useState<ColorBlindnessMode>('normal');
  const [workspaces, setWorkspaces] = useState<StudioWorkspace[]>(() =>
    sanitizeWorkspaces(readStored<unknown>(WORKSPACES_STORAGE_KEY, [])),
  );
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(() =>
    readStored<string>(ACTIVE_WORKSPACE_STORAGE_KEY, ''),
  );
  const [aiPrefillRequest, setAiPrefillRequest] = useState<AiPrefillRequest | null>(null);
  const [aiDesign, setAiDesign] = useState<AiDesignResult | null>(null);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [historyState, setHistoryState] = useState<StudioHistoryState>(createEmptyHistoryState);
  const [rollbackRecord, setRollbackRecord] = useState<RollbackRecord | null>(() =>
    readStored<RollbackRecord | null>(ROLLBACK_STORAGE_KEY, null),
  );
  const prevSnapshotRef = useRef<StudioBackupState | null>(null);
  const suppressHistoryRef = useRef(false);
  const snackbarTimerRef = useRef<number | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);

  const scrollMainIntoViewOnMobile = () => {
    if (window.innerWidth < 1024 && mainRef.current) {
      window.requestAnimationFrame(() => {
        mainRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Sync active Material 3 spring physics motion tokens to :root CSS variables
  useEffect(() => {
    const profile = resolveM3SpringCssVars(typographyConfig.motionPreset);
    const root = document.documentElement;
    root.style.setProperty('--m3-motion-duration', `${profile.durationMs}ms`);
    root.style.setProperty('--m3-motion-fast', `${profile.fastMs}ms`);
    root.style.setProperty('--m3-motion-slow', `${profile.slowMs}ms`);
    root.style.setProperty('--m3-motion-spring', profile.spatialSpringCss);
    root.style.setProperty('--m3-motion-easing', profile.effectsEasingCss);
    root.style.setProperty('--m3-motion-press-scale', String(profile.pressScale));
  }, [typographyConfig.motionPreset]);

  // Dynamically load custom Google Font family when user supplies a font name beyond the 10 built-in families
  useEffect(() => {
    const clean = typographyConfig.customFontName.replace(/["';{}<>]/g, '').trim();
    const linkId = 'studio-custom-google-font';
    const existing = document.getElementById(linkId) as HTMLLinkElement | null;
    const isPreloaded = STUDIO_FONT_OPTIONS.some(
      (f) => f.id !== 'custom' && f.label.toLowerCase() === clean.toLowerCase(),
    );

    const isLocalUploaded =
      importedFont?.meta.familyName.toLowerCase() === clean.toLowerCase();

    if (!clean || isPreloaded || isLocalUploaded) {
      if (existing) existing.remove();
      return;
    }

    const encoded = encodeURIComponent(clean).replace(/%20/g, '+');
    const href = `https://fonts.googleapis.com/css2?family=${encoded}:wght@400;500;600;700&display=swap`;
    if (existing) {
      if (existing.href !== href) existing.href = href;
    } else {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = href;
      document.head.appendChild(link);
    }
  }, [typographyConfig.customFontName, importedFont]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.seedHex, JSON.stringify(seedHex));
      window.localStorage.setItem(STORAGE_KEYS.isDark, JSON.stringify(isDark));
      window.localStorage.setItem(STORAGE_KEYS.shapeStyle, JSON.stringify(shapeStyle));
      window.localStorage.setItem(STORAGE_KEYS.contrastLevel, JSON.stringify(contrastLevel));
      window.localStorage.setItem(STORAGE_KEYS.androidConfig, JSON.stringify(androidConfig));
      window.localStorage.setItem(STORAGE_KEYS.gridWidgets, JSON.stringify(gridWidgets));
      window.localStorage.setItem(STORAGE_KEYS.gradleConfig, JSON.stringify(gradleConfig));
      window.localStorage.setItem(
        STORAGE_KEYS.productionBuildConfig,
        JSON.stringify(productionBuildConfig),
      );
      window.localStorage.setItem(STORAGE_KEYS.typographyConfig, JSON.stringify(typographyConfig));
      window.localStorage.setItem(
        STORAGE_KEYS.adaptiveIconConfig,
        JSON.stringify(adaptiveIconConfig),
      );
      window.localStorage.setItem(STORAGE_KEYS.navFlowConfig, JSON.stringify(navFlowConfig));
      window.localStorage.setItem(STORAGE_KEYS.savedPresets, JSON.stringify(savedPresets));
      window.localStorage.setItem(STORAGE_KEYS.aiBoxSeason, JSON.stringify(aiBoxSeason));
      window.localStorage.setItem(STORAGE_KEYS.amoledBlack, JSON.stringify(amoledBlack));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [
    seedHex,
    isDark,
    shapeStyle,
    contrastLevel,
    amoledBlack,
    androidConfig,
    gridWidgets,
    gradleConfig,
    productionBuildConfig,
    typographyConfig,
    adaptiveIconConfig,
    navFlowConfig,
    savedPresets,
    aiBoxSeason,
  ]);

  const themeBundle = useMemo(
    () => generateM3Theme(seedHex, contrastLevel, amoledBlack),
    [seedHex, contrastLevel, amoledBlack],
  );
  const activeScheme = isDark ? themeBundle.dark : themeBundle.light;
  const shapeTokens = useMemo(() => getShapeTokens(shapeStyle), [shapeStyle]);
  const backupState = useMemo<StudioBackupState>(
    () => ({
      seedHex,
      isDark,
      shapeStyle,
      contrastLevel,
      amoledBlack,
      androidConfig,
      gridWidgets,
      gradleConfig,
      productionBuildConfig,
      typographyConfig,
      adaptiveIconConfig,
      navFlowConfig,
      savedPresets,
      aiBoxSeason,
    }),
    [
      seedHex,
      isDark,
      shapeStyle,
      contrastLevel,
      amoledBlack,
      androidConfig,
      gridWidgets,
      gradleConfig,
      productionBuildConfig,
      typographyConfig,
      adaptiveIconConfig,
      navFlowConfig,
      savedPresets,
      aiBoxSeason,
    ],
  );

  const triggerSnackbar = (msg: string) => {
    setSnackbarMessage(msg);
    if (snackbarTimerRef.current) {
      window.clearTimeout(snackbarTimerRef.current);
    }
    snackbarTimerRef.current = window.setTimeout(() => {
      setSnackbarMessage(null);
    }, 2600);
  };

  const applyFullBackupState = (next: StudioBackupState) => {
    suppressHistoryRef.current = true;
    setSeedHex(next.seedHex);
    setIsDark(next.isDark);
    setShapeStyle(next.shapeStyle);
    setContrastLevel(next.contrastLevel);
    setAmoledBlack(next.amoledBlack);
    setAndroidConfig(next.androidConfig);
    setGridWidgets(next.gridWidgets);
    setGradleConfig(next.gradleConfig);
    setProductionBuildConfig(next.productionBuildConfig);
    setTypographyConfig(next.typographyConfig);
    setAdaptiveIconConfig(next.adaptiveIconConfig);
    setNavFlowConfig(next.navFlowConfig);
    setSavedPresets(next.savedPresets);
    setAiBoxSeason(next.aiBoxSeason);
  };

  const saveRollback = (reason: string) => {
    const rec = createRollbackRecord(backupState, reason);
    setRollbackRecord(rec);
    try {
      window.localStorage.setItem(ROLLBACK_STORAGE_KEY, JSON.stringify(rec));
    } catch {
      // Ignore storage quota restrictions
    }
  };

  const handleApplyRollback = () => {
    if (!rollbackRecord) return;
    applyFullBackupState(rollbackRecord.state);
    setRollbackRecord(null);
    try {
      window.localStorage.removeItem(ROLLBACK_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    triggerSnackbar(`Reverted snapshot saved before ${rollbackRecord.reason}`);
  };

  const handleUndo = () => {
    const { history, target } = undoHistoryState(historyState, backupState);
    if (!target) return;
    setHistoryState(history);
    applyFullBackupState(target);
    triggerSnackbar('Undid last change');
  };

  const handleRedo = () => {
    const { history, target } = redoHistoryState(historyState, backupState);
    if (!target) return;
    setHistoryState(history);
    applyFullBackupState(target);
    triggerSnackbar('Redid change');
  };

  // Track undo/redo history automatically across user mutations
  useEffect(() => {
    const prev = prevSnapshotRef.current;
    prevSnapshotRef.current = backupState;
    if (!prev) return;
    if (suppressHistoryRef.current) {
      suppressHistoryRef.current = false;
      return;
    }
    if (historySnapshotFingerprint(prev) === historySnapshotFingerprint(backupState)) {
      return;
    }
    setHistoryState((h) => pushHistorySnapshot(h, prev, backupState));
  }, [backupState]);

  // Seed & keep multi-app workspaces synced with localStorage and active state
  useEffect(() => {
    if (workspaces.length === 0) {
      const initial = createWorkspaceFromState('Default Studio', backupState, 'ws-default');
      setWorkspaces([initial]);
      setActiveWorkspaceId(initial.id);
      return;
    }
    const active = workspaces.find((ws) => ws.id === activeWorkspaceId) ?? workspaces[0];
    if (active.id !== activeWorkspaceId) {
      setActiveWorkspaceId(active.id);
      return;
    }
    if (historySnapshotFingerprint(active.state) === historySnapshotFingerprint(backupState)) {
      return;
    }
    setWorkspaces((prev) => upsertWorkspaceState(prev, active.id, backupState));
  }, [backupState, activeWorkspaceId, workspaces]);

  useEffect(() => {
    try {
      if (workspaces.length > 0) {
        window.localStorage.setItem(WORKSPACES_STORAGE_KEY, JSON.stringify(workspaces));
      }
      if (activeWorkspaceId) {
        window.localStorage.setItem(
          ACTIVE_WORKSPACE_STORAGE_KEY,
          JSON.stringify(activeWorkspaceId),
        );
      }
    } catch {
      // Ignore storage quota restrictions
    }
  }, [workspaces, activeWorkspaceId]);

  const handleSwitchWorkspace = (id: string) => {
    if (id === activeWorkspaceId) return;
    const target = workspaces.find((ws) => ws.id === id);
    if (!target) return;
    setWorkspaces((prev) => upsertWorkspaceState(prev, activeWorkspaceId, backupState));
    setActiveWorkspaceId(target.id);
    applyFullBackupState(target.state);
    triggerSnackbar(`Switched to workspace "${target.name}"`);
  };

  const handleCreateWorkspace = (name: string) => {
    const flushed = upsertWorkspaceState(workspaces, activeWorkspaceId, backupState);
    const created = createWorkspaceFromState(name, backupState);
    setWorkspaces([created, ...flushed]);
    setActiveWorkspaceId(created.id);
    triggerSnackbar(`Created workspace "${created.name}"`);
  };

  const handleDuplicateWorkspace = (id: string) => {
    const source = workspaces.find((ws) => ws.id === id);
    if (!source) return;
    const sourceState = id === activeWorkspaceId ? backupState : source.state;
    const copy = createWorkspaceFromState(`${source.name} Copy`, sourceState);
    const flushed = upsertWorkspaceState(workspaces, activeWorkspaceId, backupState);
    setWorkspaces([copy, ...flushed]);
    triggerSnackbar(`Duplicated "${source.name}"`);
  };

  const handleDeleteWorkspace = (id: string) => {
    if (workspaces.length <= 1) return;
    const target = workspaces.find((ws) => ws.id === id);
    const next = workspaces.filter((ws) => ws.id !== id);
    setWorkspaces(next);
    if (id === activeWorkspaceId && next[0]) {
      setActiveWorkspaceId(next[0].id);
      applyFullBackupState(next[0].state);
    }
    triggerSnackbar(`Deleted workspace "${target?.name ?? 'project'}"`);
  };

  const handleRenameWorkspace = (id: string, nextName: string) => {
    setWorkspaces((prev) => renameWorkspace(prev, id, nextName));
    triggerSnackbar(`Renamed workspace to "${nextName.trim()}"`);
  };

  const handleUpdateWorkspaceMeta = (id: string, meta: { tag?: string; note?: string }) => {
    setWorkspaces((prev) => updateWorkspaceMeta(prev, id, meta));
    triggerSnackbar('Updated workspace tag & note');
  };

  const handleResetAllStudioData = () => {
    saveRollback('full studio reset');
    const freshState: StudioBackupState = {
      seedHex: SEED_PRESETS[0].hex,
      isDark: false,
      shapeStyle: 'standard',
      contrastLevel: 'standard',
      amoledBlack: false,
      androidConfig: createDefaultAndroidConfig(),
      gridWidgets: createDefaultMaterialYouWidgets(),
      gradleConfig: DEFAULT_GRADLE_CONFIG,
      productionBuildConfig: sanitizeProductionBuildConfig(null),
      typographyConfig: createDefaultTypographyMotionConfig(),
      adaptiveIconConfig: sanitizeAdaptiveIconSplashConfig(null),
      navFlowConfig: sanitizeNavFlowConfig(null),
      savedPresets: [],
      aiBoxSeason: 'winter-snow',
    };
    const defaultWs = createWorkspaceFromState('Default Studio', freshState, 'ws-default');
    setWorkspaces([defaultWs]);
    setActiveWorkspaceId(defaultWs.id);
    applyFullBackupState(freshState);
    triggerSnackbar('Reset all Studio workspaces to defaults (rollback saved)');
  };

  const handleRestoreWorkspaces = (rawWorkspaces: unknown[], preferredActiveId?: string) => {
    const cleaned = sanitizeWorkspaces(rawWorkspaces);
    if (cleaned.length === 0) return;
    setWorkspaces(cleaned);
    const nextActive =
      cleaned.find((ws) => ws.id === preferredActiveId) ?? cleaned[0];
    setActiveWorkspaceId(nextActive.id);
    applyFullBackupState(nextActive.state);
    triggerSnackbar(`Restored ${cleaned.length} app workspaces`);
  };

  // Ctrl/Cmd+K command palette + ? shortcuts sheet + Ctrl/Cmd+Z / Shift+Z undo/redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((v) => !v);
        return;
      }
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (!mod && (e.key === '?' || (e.shiftKey && e.code === 'Slash'))) {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape' && shortcutsOpen) {
        setShortcutsOpen(false);
        return;
      }
      if (!mod || e.key.toLowerCase() !== 'z') return;
      e.preventDefault();
      if (e.shiftKey) handleRedo();
      else handleUndo();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleResetTheme = () => {
    saveRollback('theme reset');
    setSeedHex(SEED_PRESETS[0].hex);
    setIsDark(false);
    setAmoledBlack(false);
    setShapeStyle('standard');
    setContrastLevel('standard');
    setAndroidConfig(createDefaultAndroidConfig());
    setTypographyConfig(createDefaultTypographyMotionConfig());
    triggerSnackbar('Reset studio theme to defaults (rollback saved)');
  };

  const handleApplySavedPreset = (preset: StudioSavedPreset) => {
    setSeedHex(preset.seedHex);
    setIsDark(preset.isDark);
    setShapeStyle(preset.shapeStyle);
    setContrastLevel(preset.contrastLevel);
    setAndroidConfig(sanitizeAndroidConfig(preset.androidConfig));
    setTypographyConfig(sanitizeTypographyMotionConfig(preset.typographyConfig));
    if (preset.gridWidgets) setGridWidgets(preset.gridWidgets);
    if (preset.gradleConfig) setGradleConfig(preset.gradleConfig);
    triggerSnackbar(`Applied preset "${preset.name}"`);
  };

  const handleApplyPrebuiltTheme = (
    theme: PrebuiltThemeDefinition,
    includeWidgets: boolean,
  ) => {
    setSeedHex(theme.seedHex);
    setIsDark(theme.isDark);
    setAmoledBlack(theme.amoledBlack);
    setShapeStyle(theme.shapeStyle);
    setContrastLevel(theme.contrastLevel);
    setAndroidConfig((prev) =>
      sanitizeAndroidConfig({
        ...prev,
        ...theme.androidPatch,
      }),
    );
    setTypographyConfig((prev) =>
      sanitizeTypographyMotionConfig({
        ...prev,
        ...theme.typographyPatch,
      }),
    );
    if (includeWidgets) {
      const packWidgets = buildWidgetPack(theme.recommendedPackId);
      if (packWidgets.length > 0) setGridWidgets(packWidgets);
    }
    triggerSnackbar(
      includeWidgets
        ? `Applied "${theme.name}" theme & widget pack`
        : `Applied "${theme.name}" theme`,
    );
  };

  const handleRestoreStudioBackup = (
    patch: Partial<StudioBackupState>,
    sectionCount: number,
  ) => {
    saveRollback('backup restore');
    if (patch.seedHex !== undefined) setSeedHex(patch.seedHex);
    if (patch.isDark !== undefined) setIsDark(patch.isDark);
    if (patch.shapeStyle !== undefined) setShapeStyle(patch.shapeStyle);
    if (patch.contrastLevel !== undefined) setContrastLevel(patch.contrastLevel);
    if (patch.amoledBlack !== undefined) setAmoledBlack(patch.amoledBlack);
    if (patch.androidConfig !== undefined) setAndroidConfig(patch.androidConfig);
    if (patch.gridWidgets !== undefined) setGridWidgets(patch.gridWidgets);
    if (patch.gradleConfig !== undefined) setGradleConfig(patch.gradleConfig);
    if (patch.productionBuildConfig !== undefined) {
      setProductionBuildConfig(patch.productionBuildConfig);
    }
    if (patch.typographyConfig !== undefined) setTypographyConfig(patch.typographyConfig);
    if (patch.adaptiveIconConfig !== undefined) setAdaptiveIconConfig(patch.adaptiveIconConfig);
    if (patch.navFlowConfig !== undefined) setNavFlowConfig(patch.navFlowConfig);
    if (patch.savedPresets !== undefined) setSavedPresets(patch.savedPresets);
    if (patch.aiBoxSeason !== undefined) setAiBoxSeason(patch.aiBoxSeason);
    triggerSnackbar(`Restored ${sectionCount} Studio backup sections`);
  };

  const handleApplySharedPayload = (shared: SharedThemePayload) => {
    setSeedHex(shared.s);
    setIsDark(shared.d === 1);
    setAmoledBlack(shared.a === 1);
    setShapeStyle(shared.sh);
    setContrastLevel(shared.c);
    setTypographyConfig((prev) =>
      sanitizeTypographyMotionConfig({
        ...prev,
        displayFont: shared.df,
        bodyFont: shared.bf,
        clockFont: shared.cf,
        motionPreset: shared.mp,
      }),
    );
    setAndroidConfig((prev) =>
      sanitizeAndroidConfig({
        ...prev,
        clockStyle: shared.cs,
        clockColorToken: shared.cc,
        ...(shared.ls ? { lockScreenSeason: shared.ls } : {}),
      }),
    );
    if (shared.pkg) {
      setGradleConfig((prev) => ({ ...prev, packageName: shared.pkg! }));
    }
    triggerSnackbar(`Loaded shared theme ${shared.s}`);
  };

  useEffect(() => {
    try {
      const qp = new URLSearchParams(window.location.search).get('theme');
      if (!qp) return;
      const decoded = decodeThemeShareToken(qp);
      if (decoded) {
        handleApplySharedPayload(decoded);
      }
    } catch {
      // Ignore malformed share query parameters
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSendKotlinToAi = (title: string, kotlinCode: string) => {
    setAiPrefillRequest({
      id: Date.now(),
      mode: 'compose-gen',
      prompt: `Extend and refine this Jetpack Compose Material 3 snippet for "${title}":\n\n${kotlinCode}`,
    });
    setActiveView('devtools');
    triggerSnackbar(`Loaded "${title}" into AI Build Helper`);
  };

  const handleApplyImportedCode = (parsed: ImportedDevCodeResult) => {
    if (parsed.seedHex) setSeedHex(parsed.seedHex);
    if (parsed.shapeStyle) setShapeStyle(parsed.shapeStyle);
    if (typeof parsed.isDarkHint === 'boolean') setIsDark(parsed.isDarkHint);
    if (parsed.packageName || parsed.gradlePatch) {
      setGradleConfig((prev) => ({
        ...prev,
        ...(parsed.packageName ? { packageName: parsed.packageName } : {}),
        ...(parsed.gradlePatch ?? {}),
      }));
    }
    triggerSnackbar(parsed.summary);
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      <ColorBlindnessFilterDefs />
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        isDark={isDark}
        onToggleDark={() => setIsDark((v) => !v)}
        onOpenExport={() => setExportOpen(true)}
        scheme={activeScheme}
        canUndo={historyState.past.length > 0}
        canRedo={historyState.future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenGuide={() => setGuideOpen(true)}
      />

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1600px] w-full mx-auto">
        <ThemeSidebar
          seedHex={seedHex}
          onChangeSeed={(hex) => {
            setSeedHex(hex);
            triggerSnackbar(`Theme seed set to ${hex}`);
          }}
          isDark={isDark}
          onChangeDark={setIsDark}
          amoledBlack={amoledBlack}
          onChangeAmoledBlack={(next) => {
            setAmoledBlack(next);
            if (next && !isDark) setIsDark(true);
            triggerSnackbar(next ? 'AMOLED Pure-Black (#000000) enabled' : 'Standard dark surface restored');
          }}
          shapeStyle={shapeStyle}
          onChangeShape={setShapeStyle}
          contrastLevel={contrastLevel}
          onChangeContrast={setContrastLevel}
          onReset={handleResetTheme}
          onOpenWallpaperExtractor={() => setActiveView('colors')}
          onOpenCustomPicker={() => setCustomSeedOpen(true)}
          onOpenImportDevCode={() => setImportCodeOpen(true)}
          onOpenTokensImporter={() => setTokensImporterOpen(true)}
          onOpenMaterialYouGrid={() => {
            setPreviewSubMode('grid');
            setActiveView('preview');
            scrollMainIntoViewOnMobile();
          }}
          onOpenClockCustomizer={() => {
            setPreviewSubMode('clock');
            setActiveView('preview');
            scrollMainIntoViewOnMobile();
          }}
          onOpenIconsSplash={() => {
            setPreviewSubMode('icons');
            setActiveView('preview');
            scrollMainIntoViewOnMobile();
          }}
          onOpenNavFlow={() => {
            setPreviewSubMode('navflow');
            setActiveView('preview');
            scrollMainIntoViewOnMobile();
          }}
          onOpenRtlPreview={() => {
            setPreviewSubMode('rtl');
            setActiveView('preview');
            scrollMainIntoViewOnMobile();
          }}
          onOpenPresets={() => setPresetsOpen(true)}
          onOpenWorkspaces={() => setWorkspacesOpen(true)}
          workspacesCount={workspaces.length}
          onOpenBuildChecklist={() => setBuildChecklistOpen(true)}
          savedPresetsCount={savedPresets.length}
          scheme={activeScheme}
        />

        <main ref={mainRef} className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {activeView === 'customize' && <div className="space-y-5">
            <AiCustomizationPanel scheme={activeScheme} seedHex={seedHex} isDark={isDark} onApplyTheme={(hex, dark) => { setSeedHex(hex); setIsDark(dark); }} onApplyAssets={setAiDesign} onMessage={triggerSnackbar} />
            <CustomizationSuiteView scheme={activeScheme} seedHex={seedHex} isDark={isDark} onChangeSeedHex={setSeedHex} onToggleDark={setIsDark} onTriggerSnackbar={triggerSnackbar} aiDesign={aiDesign} />
          </div>}
          {activeView === 'components' && (
            <ComponentCatalogView
              scheme={activeScheme}
              shapes={shapeTokens}
              typographyConfig={typographyConfig}
              selectedId={selectedComponentId}
              onSelectId={setSelectedComponentId}
              inspectorConfig={inspectorConfig}
              onChangeInspector={setInspectorConfig}
              onTriggerSnackbar={triggerSnackbar}
              onSendToAi={handleSendKotlinToAi}
              seedHex={seedHex}
              packageName={gradleConfig.packageName}
            />
          )}

          {activeView === 'colors' && (
            <ColorSystemView
              seedHex={seedHex}
              onSelectSeed={setSeedHex}
              scheme={activeScheme}
              isDark={isDark}
              onOpenCustomPicker={() => setCustomSeedOpen(true)}
              onTriggerSnackbar={triggerSnackbar}
              contrastLevel={contrastLevel}
              androidConfig={androidConfig}
              typographyConfig={typographyConfig}
              colorBlindnessMode={colorBlindnessMode}
              onChangeColorBlindnessMode={setColorBlindnessMode}
              onOpenTokensImporter={() => setTokensImporterOpen(true)}
              shapeStyle={shapeStyle}
              amoledBlack={amoledBlack}
              savedPresets={savedPresets}
              packageName={gradleConfig.packageName}
              onApplyCircadianSlot={(slot) => {
                setSeedHex(slot.seedHex);
                setIsDark(slot.isDark);
                setAmoledBlack(slot.amoledBlack);
                triggerSnackbar(`Applied ${slot.label} circadian theme (${slot.seedHex})`);
              }}
              onApplyVariant={(variant) => {
                setIsDark(variant.isDark);
                setAmoledBlack(variant.amoledBlack);
                setContrastLevel(variant.contrastLevel);
              }}
              onApplyUploadedTheme={(theme) => {
                setSeedHex(theme.seedHex);
                setIsDark(theme.isDark);
                setAmoledBlack(theme.amoledBlack);
                setContrastLevel(theme.contrastLevel);
                setShapeStyle(theme.shapeStyle);
                triggerSnackbar(`Applied uploaded theme "${theme.name}"`);
              }}
              onApplyAutoFix={(patch: AccessibilityAutoFixPatch) => {
                if (patch.nextContrastLevel) setContrastLevel(patch.nextContrastLevel);
                if (patch.nextClockColorToken) {
                  setAndroidConfig((prev) =>
                    sanitizeAndroidConfig({
                      ...prev,
                      clockColorToken: patch.nextClockColorToken,
                    }),
                  );
                }
                if (patch.nextTypeScale !== undefined) {
                  setTypographyConfig((prev) =>
                    sanitizeTypographyMotionConfig({
                      ...prev,
                      typeScale: patch.nextTypeScale,
                    }),
                  );
                }
                triggerSnackbar(`Auto-fixed: ${patch.summary.join(', ')}`);
              }}
              onSyncWallpaperToPhone={(wallpaperId, customImageUrl) => {
                setAndroidConfig((prev) =>
                  sanitizeAndroidConfig({
                    ...prev,
                    wallpaperId,
                    customWallpaperUrl: customImageUrl,
                  }),
                );
                setPreviewSubMode('clock');
                setActiveView('preview');
                triggerSnackbar('Synced wallpaper onto Android phone backdrop');
              }}
            />
          )}

          {activeView === 'typography' && (
            <TypographyView
              scheme={activeScheme}
              config={typographyConfig}
              onChangeConfig={setTypographyConfig}
              onTriggerSnackbar={triggerSnackbar}
              packageName={gradleConfig.packageName}
              importedFont={importedFont}
              onFontImported={setImportedFont}
            />
          )}

          {activeView === 'preview' && (
            <LiveAppPreviewView
              scheme={activeScheme}
              shapes={shapeTokens}
              seedHex={seedHex}
              isDark={isDark}
              shapeStyle={shapeStyle}
              contrastLevel={contrastLevel}
              amoledBlack={amoledBlack}
              savedPresets={savedPresets}
              onToggleAmoledBlack={(next) => {
                setAmoledBlack(next);
                if (next && !isDark) setIsDark(true);
                triggerSnackbar(next ? 'AMOLED Pure-Black (#000000) enabled' : 'Standard dark surface restored');
              }}
              onApplySharedPayload={handleApplySharedPayload}
              subMode={previewSubMode}
              onChangeSubMode={setPreviewSubMode}
              gridWidgets={gridWidgets}
              onChangeGridWidgets={setGridWidgets}
              androidConfig={androidConfig}
              onChangeAndroidConfig={setAndroidConfig}
              typographyConfig={typographyConfig}
              adaptiveIconConfig={adaptiveIconConfig}
              onChangeAdaptiveIconConfig={setAdaptiveIconConfig}
              navFlowConfig={navFlowConfig}
              onChangeNavFlowConfig={setNavFlowConfig}
              packageName={gradleConfig.packageName}
              appName={productionBuildConfig.appName}
              onToggleDark={setIsDark}
              onOpenGradleChecklist={() => setBuildChecklistOpen(true)}
              colorBlindnessMode={colorBlindnessMode}
              onChangeColorBlindnessMode={setColorBlindnessMode}
              onTriggerSnackbar={triggerSnackbar}
              onSendKotlinToAi={handleSendKotlinToAi}
            />
          )}

          {activeView === 'workspace' && (
            <ProjectWorkspaceView
              scheme={activeScheme}
              onTriggerSnackbar={triggerSnackbar}
              bundle={themeBundle}
              shapeStyle={shapeStyle}
              typographyConfig={typographyConfig}
              adaptiveIconConfig={adaptiveIconConfig}
              packageName={gradleConfig.packageName}
              appName={productionBuildConfig.appName}
              glanceWidget={gridWidgets[0]}
              workspaces={workspaces}
            />
          )}

          {activeView === 'devtools' && (
            <AndroidDevToolsView
              scheme={activeScheme}
              seedHex={seedHex}
              isDark={isDark}
              shapeStyle={shapeStyle}
              contrastLevel={contrastLevel}
              prefillRequest={aiPrefillRequest}
              gradleConfig={gradleConfig}
              onChangeGradleConfig={setGradleConfig}
              onOpenImportDevCode={() => setImportCodeOpen(true)}
              onOpenBuildChecklist={() => setBuildChecklistOpen(true)}
              onTriggerSnackbar={triggerSnackbar}
              aiBoxSeason={aiBoxSeason}
              onChangeAiBoxSeason={setAiBoxSeason}
              importedFontBytes={importedFont?.meta.fileSizeBytes}
              importedFontName={importedFont?.meta.familyName}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        initialFile={exportInitialFile}
        bundle={themeBundle}
        shapeStyle={shapeStyle}
        androidConfig={androidConfig}
        typographyConfig={typographyConfig}
        gradleConfig={gradleConfig}
        adaptiveIconConfig={adaptiveIconConfig}
        navFlowConfig={navFlowConfig}
        onOpenBuildChecklist={() => setBuildChecklistOpen(true)}
        backupState={backupState}
        onRestoreStudioBackup={handleRestoreStudioBackup}
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onRestoreWorkspaces={handleRestoreWorkspaces}
        rollbackRecord={rollbackRecord}
        onApplyRollback={handleApplyRollback}
        onImportDesignTokens={(patch: ImportedDesignTokensPatch) => {
          saveRollback('tokens.json import');
          if (patch.seedHex) setSeedHex(patch.seedHex);
          if (patch.shapeStyle) setShapeStyle(patch.shapeStyle);
          if (patch.contrastLevel) setContrastLevel(patch.contrastLevel);
          if (patch.typeScale !== undefined) {
            setTypographyConfig((prev) =>
              sanitizeTypographyMotionConfig({ ...prev, typeScale: patch.typeScale }),
            );
          }
        }}
        onTriggerSnackbar={triggerSnackbar}
      />

      <GradleManifestChecklistModal
        isOpen={buildChecklistOpen}
        onClose={() => setBuildChecklistOpen(false)}
        scheme={activeScheme}
        bundle={themeBundle}
        shapeStyle={shapeStyle}
        gradleConfig={gradleConfig}
        onChangeGradleConfig={setGradleConfig}
        prodConfig={productionBuildConfig}
        onChangeProdConfig={setProductionBuildConfig}
        androidConfig={androidConfig}
        typographyConfig={typographyConfig}
        adaptiveIconConfig={adaptiveIconConfig}
        navFlowConfig={navFlowConfig}
        gridWidgets={gridWidgets}
        onSendToAiAudit={(title, payload) => {
          setAiPrefillRequest({
            id: Date.now(),
            mode: 'gradle-debug',
            prompt: `Audit this production Android build template (${title}) for Play Store readiness, R8 rules, and Compose compatibility:\n\n${payload}`,
          });
          setActiveView('devtools');
          triggerSnackbar('Loaded production template into AI Build Helper');
        }}
        onTriggerSnackbar={triggerSnackbar}
      />

      <StudioPresetsModal
        isOpen={presetsOpen}
        onClose={() => setPresetsOpen(false)}
        scheme={activeScheme}
        presets={savedPresets}
        currentSnapshot={{
          seedHex,
          isDark,
          shapeStyle,
          contrastLevel,
          androidConfig,
          typographyConfig,
          gridWidgets,
          gradleConfig,
        }}
        onSavePreset={(name) => {
          const entry: StudioSavedPreset = {
            id: `preset-${Date.now()}`,
            name,
            updatedAt: new Date().toISOString(),
            seedHex,
            isDark,
            shapeStyle,
            contrastLevel,
            androidConfig,
            typographyConfig,
            gridWidgets,
            gradleConfig,
          };
          setSavedPresets((prev) => [entry, ...prev]);
          triggerSnackbar(`Saved Studio preset "${name}"`);
        }}
        onApplyPreset={handleApplySavedPreset}
        onApplyPrebuiltTheme={handleApplyPrebuiltTheme}
        onApplyWidgetPack={(packId, packName) => {
          const packed = buildWidgetPack(packId);
          if (packed.length > 0) {
            setGridWidgets(packed);
            triggerSnackbar(`Applied "${packName}" widget pack`);
          }
        }}
        onDeletePreset={(id) => {
          setSavedPresets((prev) => prev.filter((p) => p.id !== id));
          triggerSnackbar('Removed saved preset');
        }}
        onImportPreset={(preset) => {
          setSavedPresets((prev) => [preset, ...prev]);
          handleApplySavedPreset(preset);
        }}
        backupState={backupState}
        onRestoreStudioBackup={handleRestoreStudioBackup}
        rollbackRecord={rollbackRecord}
        onApplyRollback={handleApplyRollback}
        onTriggerSnackbar={triggerSnackbar}
      />

      <CustomSeedModal
        isOpen={customSeedOpen}
        initialHex={seedHex}
        onClose={() => setCustomSeedOpen(false)}
        onApply={(hex) => {
          setSeedHex(hex);
          triggerSnackbar(`Custom seed applied: ${hex}`);
        }}
      />

      <ImportDevCodeModal
        isOpen={importCodeOpen}
        onClose={() => setImportCodeOpen(false)}
        scheme={activeScheme}
        onApplyParsedResult={handleApplyImportedCode}
        onSendToAi={(rawCode, parsed) => {
          setAiPrefillRequest({
            id: Date.now(),
            mode: parsed.detectedFormat === 'gradle-config' ? 'gradle-debug' : 'compose-gen',
            prompt: `Analyze and modernize this Android snippet (${parsed.detectedFormat}) to match our Studio theme:\n\n${rawCode}`,
          });
          setActiveView('devtools');
          triggerSnackbar('Sent imported code to AI Build Helper');
        }}
      />

      <CommandPaletteModal
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        scheme={activeScheme}
        onSelectView={setActiveView}
        onSelectPreviewSubMode={setPreviewSubMode}
        onApplyPrebuiltTheme={handleApplyPrebuiltTheme}
        onApplyWidgetPack={(packId, packName) => {
          const packed = buildWidgetPack(packId);
          if (packed.length > 0) {
            setGridWidgets(packed);
            triggerSnackbar(`Applied "${packName}" widget pack`);
          }
        }}
        onOpenExport={(file) => {
          setExportInitialFile(file);
          setExportOpen(true);
        }}
        onOpenPresets={() => setPresetsOpen(true)}
        onOpenWorkspaces={() => setWorkspacesOpen(true)}
        onOpenGradleChecklist={() => setBuildChecklistOpen(true)}
        onChangeColorBlindnessMode={setColorBlindnessMode}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenTokensImporter={() => setTokensImporterOpen(true)}
        canUndo={historyState.past.length > 0}
        canRedo={historyState.future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      <TokensImporterModal
        isOpen={tokensImporterOpen}
        onClose={() => setTokensImporterOpen(false)}
        scheme={activeScheme}
        onTriggerSnackbar={triggerSnackbar}
        onApplyPatch={(patch: UniversalTokensPatch) => {
          saveRollback(`${patch.detectedFormat} import`);
          if (patch.seedHex) setSeedHex(patch.seedHex);
          if (patch.shapeStyle) setShapeStyle(patch.shapeStyle);
          if (patch.contrastLevel) setContrastLevel(patch.contrastLevel);
          if (
            patch.typeScale !== undefined ||
            patch.displayFont !== undefined ||
            patch.bodyFont !== undefined
          ) {
            setTypographyConfig((prev) =>
              sanitizeTypographyMotionConfig({
                ...prev,
                ...(patch.typeScale !== undefined ? { typeScale: patch.typeScale } : {}),
                ...(patch.displayFont !== undefined ? { displayFont: patch.displayFont } : {}),
                ...(patch.bodyFont !== undefined ? { bodyFont: patch.bodyFont } : {}),
              }),
            );
          }
          triggerSnackbar(`Imported ${patch.detectedFormat}: ${patch.summary.join(', ')}`);
        }}
      />

      <KeyboardShortcutsModal
        isOpen={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        scheme={activeScheme}
      />

      <AppGuideModal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        scheme={activeScheme}
        onNavigateView={(view, subMode) => {
          if (subMode) setPreviewSubMode(subMode);
          setActiveView(view);
          scrollMainIntoViewOnMobile();
        }}
        onOpenExport={() => setExportOpen(true)}
        onOpenChecklist={() => setBuildChecklistOpen(true)}
      />

      <WorkspacesModal
        isOpen={workspacesOpen}
        onClose={() => setWorkspacesOpen(false)}
        scheme={activeScheme}
        workspaces={workspaces}
        activeWorkspaceId={activeWorkspaceId}
        onSwitchWorkspace={handleSwitchWorkspace}
        onCreateWorkspace={handleCreateWorkspace}
        onRenameWorkspace={handleRenameWorkspace}
        onUpdateWorkspaceMeta={handleUpdateWorkspaceMeta}
        onDuplicateWorkspace={handleDuplicateWorkspace}
        onDeleteWorkspace={handleDeleteWorkspace}
        onResetActiveWorkspace={handleResetTheme}
        onResetAllStudioData={handleResetAllStudioData}
      />

      {/* Global Snackbar */}
      {snackbarMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium transition-opacity"
          style={{
            backgroundColor: activeScheme.inverseSurface,
            color: activeScheme.inverseOnSurface,
          }}
        >
          {snackbarMessage}
        </div>
      )}
    </div>
  );
}
