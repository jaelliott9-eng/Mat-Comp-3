import {
  AdaptiveIconSplashConfig,
  sanitizeAdaptiveIconSplashConfig,
} from './adaptiveIconSplash';
import {
  ProductionBuildConfig,
  sanitizeProductionBuildConfig,
} from './androidBuildTemplate';
import {
  AndroidClockAndSystemConfig,
  sanitizeAndroidConfig,
} from './androidCustomizer';
import { GradleSetupConfig } from './androidDevTools';
import { ContrastLevel, ShapeStyle, normalizeHex } from './m3Color';
import {
  ALL_WIDGET_KINDS,
  MaterialYouWidgetConfig,
  WidgetKind,
  WidgetSpan,
  WidgetSurfaceToken,
} from './materialYouGrid';
import { NavFlowConfig, sanitizeNavFlowConfig } from './navFlowBuilder';
import {
  ALL_TEXTBOX_FX_PRESETS,
  SeasonalAnimationId,
} from './seasonalAnimations';
import {
  StudioSavedPreset,
  TypographyMotionConfig,
  sanitizeTypographyMotionConfig,
} from './studioPresets';
import { createZipArchive, readZipEntries } from './zipExporter';

export const STUDIO_BACKUP_FORMAT = 'compose-m3-studio-backup' as const;
export const STUDIO_BACKUP_VERSION = 1 as const;
export const STUDIO_BACKUP_JSON_PATH = 'studio-backup.json';
export const STUDIO_BACKUP_README_PATH = 'README.txt';
export const STUDIO_BACKUP_ZIP_FILENAME = 'compose-m3-studio-backup.zip';

export interface StudioBackupState {
  seedHex: string;
  isDark: boolean;
  shapeStyle: ShapeStyle;
  contrastLevel: ContrastLevel;
  amoledBlack: boolean;
  androidConfig: AndroidClockAndSystemConfig;
  gridWidgets: MaterialYouWidgetConfig[];
  gradleConfig: GradleSetupConfig;
  productionBuildConfig: ProductionBuildConfig;
  typographyConfig: TypographyMotionConfig;
  adaptiveIconConfig: AdaptiveIconSplashConfig;
  navFlowConfig: NavFlowConfig;
  savedPresets: StudioSavedPreset[];
  aiBoxSeason: SeasonalAnimationId;
}

export interface StudioBackupEnvelope {
  format: typeof STUDIO_BACKUP_FORMAT;
  version: typeof STUDIO_BACKUP_VERSION;
  exportedAt: string;
  app: 'Compose Material 3 Studio';
  data: Partial<StudioBackupState>;
  workspaces?: unknown[];
  activeWorkspaceId?: string;
}

export interface StudioBackupSummary {
  exportedAt: string;
  sectionsFound: string[];
  presentKeys: (keyof StudioBackupState)[];
  warnings: string[];
  seedHex?: string;
  isDark?: boolean;
  amoledBlack?: boolean;
  shapeStyle?: ShapeStyle;
  contrastLevel?: ContrastLevel;
  presetCount?: number;
  widgetCount?: number;
  workspaceCount?: number;
  packageName?: string;
}

export type PresetRestoreMode = 'merge' | 'replace';

export const BACKUP_SECTION_LABELS: Record<keyof StudioBackupState, string> = {
  seedHex: 'Theme Seed',
  isDark: 'Appearance Mode',
  amoledBlack: 'AMOLED Mode',
  shapeStyle: 'Shape Family',
  contrastLevel: 'Contrast Level',
  androidConfig: 'Clock & Android',
  gridWidgets: 'Widgets',
  gradleConfig: 'Gradle Config',
  productionBuildConfig: 'Production Checklist',
  typographyConfig: 'Typography & Motion',
  adaptiveIconConfig: 'Adaptive Icons & Splash',
  navFlowConfig: 'Nav Flow',
  savedPresets: 'Saved Presets',
  aiBoxSeason: 'Seasonal FX',
};

export function filterBackupPatchBySelection(
  data: Partial<StudioBackupState>,
  selectedKeys: Set<keyof StudioBackupState>,
  presetMode: PresetRestoreMode,
  currentPresets: StudioSavedPreset[],
): Partial<StudioBackupState> {
  const filtered: Partial<StudioBackupState> = {};
  (Object.keys(data) as (keyof StudioBackupState)[]).forEach((key) => {
    if (!selectedKeys.has(key) || data[key] === undefined) return;
    if (key === 'savedPresets' && Array.isArray(data.savedPresets)) {
      if (presetMode === 'merge') {
        const incoming = data.savedPresets;
        const incomingIds = new Set(incoming.map((p) => p.id));
        filtered.savedPresets = [
          ...incoming,
          ...currentPresets.filter((p) => !incomingIds.has(p.id)),
        ].slice(0, 50);
      } else {
        filtered.savedPresets = data.savedPresets;
      }
      return;
    }
    (filtered as Record<string, unknown>)[key] = data[key];
  });
  return filtered;
}

export type StudioBackupValidationResult =
  | {
      ok: true;
      envelope: StudioBackupEnvelope;
      summary: StudioBackupSummary;
      sourceKind: 'zip' | 'json';
    }
  | {
      ok: false;
      error: string;
    };

const VALID_WIDGET_KINDS = new Set<WidgetKind>(ALL_WIDGET_KINDS);

const VALID_WIDGET_SPANS = new Set<WidgetSpan>(['1x1', '2x1', '2x2']);

const VALID_WIDGET_SURFACES = new Set<WidgetSurfaceToken>([
  'surfaceContainerLow',
  'surfaceContainerHighest',
  'primaryContainer',
  'secondaryContainer',
  'tertiaryContainer',
]);

const VALID_SEASON_IDS = new Set<SeasonalAnimationId>(
  ALL_TEXTBOX_FX_PRESETS.map((p) => p.id),
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function sanitizeGradleConfig(raw: unknown): GradleSetupConfig | null {
  if (!isRecord(raw)) return null;
  const packageName =
    typeof raw.packageName === 'string' && raw.packageName.trim()
      ? raw.packageName.trim().slice(0, 120)
      : 'com.studio.m3.app';
  const minSdk =
    typeof raw.minSdk === 'number' && Number.isFinite(raw.minSdk)
      ? Math.max(21, Math.min(36, Math.round(raw.minSdk)))
      : 26;
  const targetSdk =
    typeof raw.targetSdk === 'number' && Number.isFinite(raw.targetSdk)
      ? Math.max(minSdk, Math.min(36, Math.round(raw.targetSdk)))
      : 35;

  return {
    packageName,
    minSdk,
    targetSdk,
    composeBom:
      typeof raw.composeBom === 'string' && raw.composeBom.trim()
        ? raw.composeBom.trim().slice(0, 24)
        : '2025.05.00',
    kotlinVersion:
      typeof raw.kotlinVersion === 'string' && raw.kotlinVersion.trim()
        ? raw.kotlinVersion.trim().slice(0, 24)
        : '2.1.20',
    agpVersion:
      typeof raw.agpVersion === 'string' && raw.agpVersion.trim()
        ? raw.agpVersion.trim().slice(0, 24)
        : '8.9.1',
    includeIconsExtended:
      typeof raw.includeIconsExtended === 'boolean' ? raw.includeIconsExtended : true,
    includeNavigation:
      typeof raw.includeNavigation === 'boolean' ? raw.includeNavigation : true,
    includeAdaptive:
      typeof raw.includeAdaptive === 'boolean' ? raw.includeAdaptive : true,
    includeHilt:
      typeof raw.includeHilt === 'boolean' ? raw.includeHilt : false,
  };
}

function sanitizeGridWidgets(raw: unknown): MaterialYouWidgetConfig[] | null {
  if (!Array.isArray(raw)) return null;
  const cleaned: MaterialYouWidgetConfig[] = [];
  for (const item of raw.slice(0, 24)) {
    if (!isRecord(item)) continue;
    const kind =
      typeof item.kind === 'string' && VALID_WIDGET_KINDS.has(item.kind as WidgetKind)
        ? (item.kind as WidgetKind)
        : 'note';
    const span =
      typeof item.span === 'string' && VALID_WIDGET_SPANS.has(item.span as WidgetSpan)
        ? (item.span as WidgetSpan)
        : '1x1';
    const surfaceToken =
      typeof item.surfaceToken === 'string' &&
      VALID_WIDGET_SURFACES.has(item.surfaceToken as WidgetSurfaceToken)
        ? (item.surfaceToken as WidgetSurfaceToken)
        : 'surfaceContainerLow';
    const cornerRadiusDp =
      typeof item.cornerRadiusDp === 'number' && Number.isFinite(item.cornerRadiusDp)
        ? Math.max(0, Math.min(40, Math.round(item.cornerRadiusDp)))
        : 20;

    cleaned.push({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim().slice(0, 64)
          : `widget-${cleaned.length + 1}`,
      kind,
      title:
        typeof item.title === 'string' ? item.title.slice(0, 60) : 'Widget',
      subtitle:
        typeof item.subtitle === 'string' ? item.subtitle.slice(0, 80) : '',
      accentValue:
        typeof item.accentValue === 'string' ? item.accentValue.slice(0, 32) : '',
      span,
      surfaceToken,
      cornerRadiusDp,
      showBadge: Boolean(item.showBadge),
      visible: typeof item.visible === 'boolean' ? item.visible : true,
      ...(typeof item.fontFamily === 'string'
        ? { fontFamily: item.fontFamily as MaterialYouWidgetConfig['fontFamily'] }
        : {}),
    });
  }
  return cleaned;
}

function sanitizeSavedPresets(raw: unknown): StudioSavedPreset[] | null {
  if (!Array.isArray(raw)) return null;
  const cleaned: StudioSavedPreset[] = [];
  for (const item of raw.slice(0, 50)) {
    if (!isRecord(item)) continue;
    const normSeed = typeof item.seedHex === 'string' ? normalizeHex(item.seedHex) : null;
    if (!normSeed) continue;
    const shapeStyle: ShapeStyle =
      item.shapeStyle === 'sharp' || item.shapeStyle === 'rounded'
        ? item.shapeStyle
        : 'standard';
    const contrastLevel: ContrastLevel =
      item.contrastLevel === 'medium' || item.contrastLevel === 'high'
        ? item.contrastLevel
        : 'standard';
    const widgets = sanitizeGridWidgets(item.gridWidgets);
    const gradle = sanitizeGradleConfig(item.gradleConfig);

    cleaned.push({
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim().slice(0, 64)
          : `preset-${Date.now()}-${cleaned.length}`,
      name:
        typeof item.name === 'string' && item.name.trim()
          ? item.name.trim().slice(0, 48)
          : `Saved Preset ${cleaned.length + 1}`,
      updatedAt:
        typeof item.updatedAt === 'string' && item.updatedAt
          ? item.updatedAt
          : new Date().toISOString(),
      seedHex: normSeed,
      isDark: Boolean(item.isDark),
      shapeStyle,
      contrastLevel,
      androidConfig: sanitizeAndroidConfig(
        item.androidConfig as Partial<AndroidClockAndSystemConfig> | undefined,
      ),
      typographyConfig: sanitizeTypographyMotionConfig(
        item.typographyConfig as Partial<TypographyMotionConfig> | undefined,
      ),
      ...(widgets ? { gridWidgets: widgets } : {}),
      ...(gradle ? { gradleConfig: gradle } : {}),
    });
  }
  return cleaned;
}

export function createStudioBackupEnvelope(
  state: StudioBackupState,
  exportedAt = new Date().toISOString(),
  options?: { workspaces?: unknown[]; activeWorkspaceId?: string },
): StudioBackupEnvelope {
  return {
    format: STUDIO_BACKUP_FORMAT,
    version: STUDIO_BACKUP_VERSION,
    exportedAt,
    app: 'Compose Material 3 Studio',
    data: {
      seedHex: normalizeHex(state.seedHex) ?? '#6750A4',
      isDark: Boolean(state.isDark),
      shapeStyle: state.shapeStyle,
      contrastLevel: state.contrastLevel,
      amoledBlack: Boolean(state.amoledBlack),
      androidConfig: state.androidConfig,
      gridWidgets: state.gridWidgets,
      gradleConfig: state.gradleConfig,
      productionBuildConfig: state.productionBuildConfig,
      typographyConfig: state.typographyConfig,
      adaptiveIconConfig: state.adaptiveIconConfig,
      navFlowConfig: state.navFlowConfig,
      savedPresets: state.savedPresets,
      aiBoxSeason: state.aiBoxSeason,
    },
    ...(options?.workspaces && options.workspaces.length > 0
      ? {
          workspaces: options.workspaces,
          ...(options.activeWorkspaceId
            ? { activeWorkspaceId: options.activeWorkspaceId }
            : {}),
        }
      : {}),
  };
}

export function createStudioBackupZipBytes(
  state: StudioBackupState,
  exportedAt = new Date().toISOString(),
  options?: { workspaces?: unknown[]; activeWorkspaceId?: string },
): Uint8Array {
  const envelope = createStudioBackupEnvelope(state, exportedAt, options);
  const wsLine =
    options?.workspaces && options.workspaces.length > 0
      ? `Workspaces included: ${options.workspaces.length}`
      : 'Workspaces included: active snapshot only';
  const readme = [
    'Compose Material 3 Studio — Full Backup Archive',
    `Exported: ${exportedAt}`,
    `Format: ${STUDIO_BACKUP_FORMAT} (v${STUDIO_BACKUP_VERSION})`,
    wsLine,
    '',
    'This ZIP stores your Studio settings, theme tokens, widget grid,',
    'typography/motion choices, Android clock & icon configs, Gradle',
    'checklist settings, navigation flow, and saved presets.',
    '',
    'It is separate from the Android Starter ZIP and Production ZIP.',
    'To restore: open Export Kotlin or Studio Presets in the Studio',
    'and choose "Restore Backup ZIP".',
  ].join('\n');

  return createZipArchive([
    {
      path: STUDIO_BACKUP_JSON_PATH,
      content: JSON.stringify(envelope, null, 2),
    },
    {
      path: STUDIO_BACKUP_README_PATH,
      content: readme,
    },
  ]);
}

export function validateAndParseStudioBackupJson(
  rawJson: string,
  sourceKind: 'zip' | 'json' = 'json',
): StudioBackupValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Backup file contains invalid JSON and could not be read.' };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: 'Backup file must contain a JSON object.' };
  }

  if (parsed.format !== STUDIO_BACKUP_FORMAT) {
    return {
      ok: false,
      error:
        'Unrecognized backup format. Choose a Studio Backup ZIP created with "Download Studio Backup ZIP".',
    };
  }

  if (parsed.version !== STUDIO_BACKUP_VERSION) {
    return {
      ok: false,
      error: `Unsupported backup version (${String(parsed.version)}). Expected version ${STUDIO_BACKUP_VERSION}.`,
    };
  }

  if (!isRecord(parsed.data)) {
    return { ok: false, error: 'Backup file is missing its "data" payload.' };
  }

  const rawData = parsed.data;
  const data: Partial<StudioBackupState> = {};
  const sectionsFound: string[] = [];
  const warnings: string[] = [];

  if ('seedHex' in rawData) {
    const hex = typeof rawData.seedHex === 'string' ? normalizeHex(rawData.seedHex) : null;
    if (hex) {
      data.seedHex = hex;
      sectionsFound.push('Theme Seed');
    } else {
      warnings.push('Skipped invalid seedHex value.');
    }
  }

  if ('isDark' in rawData) {
    if (typeof rawData.isDark === 'boolean') {
      data.isDark = rawData.isDark;
      sectionsFound.push('Appearance Mode');
    } else {
      warnings.push('Skipped invalid isDark value.');
    }
  }

  if ('amoledBlack' in rawData) {
    if (typeof rawData.amoledBlack === 'boolean') {
      data.amoledBlack = rawData.amoledBlack;
      sectionsFound.push('AMOLED Mode');
    } else {
      warnings.push('Skipped invalid amoledBlack value.');
    }
  }

  if ('shapeStyle' in rawData) {
    if (
      rawData.shapeStyle === 'sharp' ||
      rawData.shapeStyle === 'standard' ||
      rawData.shapeStyle === 'rounded'
    ) {
      data.shapeStyle = rawData.shapeStyle;
      sectionsFound.push('Shape Family');
    } else {
      warnings.push('Skipped invalid shapeStyle value.');
    }
  }

  if ('contrastLevel' in rawData) {
    if (
      rawData.contrastLevel === 'standard' ||
      rawData.contrastLevel === 'medium' ||
      rawData.contrastLevel === 'high'
    ) {
      data.contrastLevel = rawData.contrastLevel;
      sectionsFound.push('Contrast Level');
    } else {
      warnings.push('Skipped invalid contrastLevel value.');
    }
  }

  if ('androidConfig' in rawData) {
    if (isRecord(rawData.androidConfig)) {
      data.androidConfig = sanitizeAndroidConfig(
        rawData.androidConfig as Partial<AndroidClockAndSystemConfig>,
      );
      sectionsFound.push('Clock & Android');
    } else {
      warnings.push('Skipped invalid androidConfig section.');
    }
  }

  if ('gridWidgets' in rawData) {
    const widgets = sanitizeGridWidgets(rawData.gridWidgets);
    if (widgets) {
      data.gridWidgets = widgets;
      sectionsFound.push(`Widgets (${widgets.length})`);
    } else {
      warnings.push('Skipped invalid gridWidgets section.');
    }
  }

  if ('gradleConfig' in rawData) {
    const gradle = sanitizeGradleConfig(rawData.gradleConfig);
    if (gradle) {
      data.gradleConfig = gradle;
      sectionsFound.push('Gradle Config');
    } else {
      warnings.push('Skipped invalid gradleConfig section.');
    }
  }

  if ('productionBuildConfig' in rawData) {
    if (isRecord(rawData.productionBuildConfig)) {
      data.productionBuildConfig = sanitizeProductionBuildConfig(
        rawData.productionBuildConfig as Partial<ProductionBuildConfig>,
      );
      sectionsFound.push('Production Checklist');
    } else {
      warnings.push('Skipped invalid productionBuildConfig section.');
    }
  }

  if ('typographyConfig' in rawData) {
    if (isRecord(rawData.typographyConfig)) {
      data.typographyConfig = sanitizeTypographyMotionConfig(
        rawData.typographyConfig as Partial<TypographyMotionConfig>,
      );
      sectionsFound.push('Typography & Motion');
    } else {
      warnings.push('Skipped invalid typographyConfig section.');
    }
  }

  if ('adaptiveIconConfig' in rawData) {
    if (isRecord(rawData.adaptiveIconConfig)) {
      data.adaptiveIconConfig = sanitizeAdaptiveIconSplashConfig(
        rawData.adaptiveIconConfig as Partial<AdaptiveIconSplashConfig>,
      );
      sectionsFound.push('Adaptive Icons & Splash');
    } else {
      warnings.push('Skipped invalid adaptiveIconConfig section.');
    }
  }

  if ('navFlowConfig' in rawData) {
    if (isRecord(rawData.navFlowConfig)) {
      data.navFlowConfig = sanitizeNavFlowConfig(
        rawData.navFlowConfig as Partial<NavFlowConfig>,
      );
      sectionsFound.push('Nav Flow');
    } else {
      warnings.push('Skipped invalid navFlowConfig section.');
    }
  }

  if ('savedPresets' in rawData) {
    const presets = sanitizeSavedPresets(rawData.savedPresets);
    if (presets) {
      data.savedPresets = presets;
      sectionsFound.push(`Saved Presets (${presets.length})`);
    } else {
      warnings.push('Skipped invalid savedPresets section.');
    }
  }

  if ('aiBoxSeason' in rawData) {
    if (
      typeof rawData.aiBoxSeason === 'string' &&
      VALID_SEASON_IDS.has(rawData.aiBoxSeason as SeasonalAnimationId)
    ) {
      data.aiBoxSeason = rawData.aiBoxSeason as SeasonalAnimationId;
      sectionsFound.push('Seasonal FX');
    } else {
      warnings.push('Skipped invalid aiBoxSeason value.');
    }
  }

  if (sectionsFound.length === 0) {
    return { ok: false, error: 'Backup file contained no valid Studio settings to restore.' };
  }

  const exportedAt =
    typeof parsed.exportedAt === 'string' && parsed.exportedAt
      ? parsed.exportedAt
      : 'Unknown date';

  const parsedWorkspaces = Array.isArray(parsed.workspaces)
    ? parsed.workspaces
    : undefined;
  const parsedActiveWorkspaceId =
    typeof parsed.activeWorkspaceId === 'string' && parsed.activeWorkspaceId
      ? parsed.activeWorkspaceId
      : undefined;

  return {
    ok: true,
    sourceKind,
    envelope: {
      format: STUDIO_BACKUP_FORMAT,
      version: STUDIO_BACKUP_VERSION,
      exportedAt,
      app: 'Compose Material 3 Studio',
      data,
      ...(parsedWorkspaces && parsedWorkspaces.length > 0
        ? {
            workspaces: parsedWorkspaces,
            ...(parsedActiveWorkspaceId
              ? { activeWorkspaceId: parsedActiveWorkspaceId }
              : {}),
          }
        : {}),
    },
    summary: {
      exportedAt,
      sectionsFound,
      presentKeys: Object.keys(data) as (keyof StudioBackupState)[],
      warnings,
      seedHex: data.seedHex,
      isDark: data.isDark,
      amoledBlack: data.amoledBlack,
      shapeStyle: data.shapeStyle,
      contrastLevel: data.contrastLevel,
      presetCount: data.savedPresets?.length,
      widgetCount: data.gridWidgets?.length,
      workspaceCount: parsedWorkspaces?.length,
      packageName: data.gradleConfig?.packageName,
    },
  };
}

export async function parseStudioBackupFileBytes(
  fileName: string,
  bytes: Uint8Array,
): Promise<StudioBackupValidationResult> {
  const looksLikeZip =
    fileName.toLowerCase().endsWith('.zip') ||
    (bytes.byteLength >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b);

  if (!looksLikeZip) {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    return validateAndParseStudioBackupJson(text, 'json');
  }

  try {
    const entries = await readZipEntries(bytes);
    const backupEntry = entries.find(
      (entry) =>
        entry.path === STUDIO_BACKUP_JSON_PATH ||
        entry.path.endsWith(`/${STUDIO_BACKUP_JSON_PATH}`),
    );
    if (!backupEntry) {
      const hasKotlinOrGradle = entries.some(
        (e) => e.path.endsWith('.kt') || e.path.endsWith('.gradle.kts'),
      );
      return {
        ok: false,
        error: hasKotlinOrGradle
          ? 'This looks like an Android Starter/Production ZIP, not a Studio Backup ZIP. Use "Download Studio Backup ZIP" to back up Studio settings.'
          : `ZIP archive is missing "${STUDIO_BACKUP_JSON_PATH}".`,
      };
    }
    const contentText =
      typeof backupEntry.content === 'string'
        ? backupEntry.content
        : new TextDecoder('utf-8', { fatal: false }).decode(backupEntry.content);
    return validateAndParseStudioBackupJson(contentText, 'zip');
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Could not read backup ZIP archive.',
    };
  }
}
