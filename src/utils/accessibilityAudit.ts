import { AndroidClockAndSystemConfig } from './androidCustomizer';
import { ContrastLevel, M3ColorScheme, getContrastRatio } from './m3Color';
import { TypographyMotionConfig } from './studioPresets';

export type AuditSeverity = 'pass' | 'warn' | 'fail';

export interface AccessibilityAuditFinding {
  id: string;
  label: string;
  category: 'Color Pair' | 'Clock Readability' | 'Typography';
  ratio?: number;
  targetRatio?: number;
  severity: AuditSeverity;
  detail: string;
  bg?: string;
  fg?: string;
}

export interface AccessibilityAuditReport {
  scorePercent: number;
  passedCount: number;
  warnCount: number;
  failCount: number;
  findings: AccessibilityAuditFinding[];
  canAutoFix: boolean;
}

export interface AccessibilityAutoFixPatch {
  nextContrastLevel?: ContrastLevel;
  nextClockColorToken?: AndroidClockAndSystemConfig['clockColorToken'];
  nextTypeScale?: number;
  summary: string[];
}

function classifyPair(ratio: number): AuditSeverity {
  if (ratio >= 4.5) return 'pass';
  if (ratio >= 3.0) return 'warn';
  return 'fail';
}

export function runAccessibilityAudit(
  scheme: M3ColorScheme,
  contrastLevel: ContrastLevel,
  androidConfig: AndroidClockAndSystemConfig,
  typographyConfig: TypographyMotionConfig,
  isDark: boolean,
): AccessibilityAuditReport {
  const pairs: { id: string; label: string; bg: string; fg: string }[] = [
    { id: 'primary', label: 'Primary / OnPrimary', bg: scheme.primary, fg: scheme.onPrimary },
    { id: 'primaryContainer', label: 'Primary Container', bg: scheme.primaryContainer, fg: scheme.onPrimaryContainer },
    { id: 'secondary', label: 'Secondary / OnSecondary', bg: scheme.secondary, fg: scheme.onSecondary },
    { id: 'secondaryContainer', label: 'Secondary Container', bg: scheme.secondaryContainer, fg: scheme.onSecondaryContainer },
    { id: 'tertiary', label: 'Tertiary / OnTertiary', bg: scheme.tertiary, fg: scheme.onTertiary },
    { id: 'tertiaryContainer', label: 'Tertiary Container', bg: scheme.tertiaryContainer, fg: scheme.onTertiaryContainer },
    { id: 'error', label: 'Error / OnError', bg: scheme.error, fg: scheme.onError },
    { id: 'surface', label: 'Surface / OnSurface', bg: scheme.surface, fg: scheme.onSurface },
    { id: 'surfaceContainerHigh', label: 'Surface High / OnSurface', bg: scheme.surfaceContainerHigh, fg: scheme.onSurface },
    { id: 'surfaceVariant', label: 'Surface Highest / Variant Text', bg: scheme.surfaceContainerHighest, fg: scheme.onSurfaceVariant },
    { id: 'inverseSurface', label: 'Inverse Surface / Text', bg: scheme.inverseSurface, fg: scheme.inverseOnSurface },
  ];

  const findings: AccessibilityAuditFinding[] = pairs.map((pair) => {
    const ratio = getContrastRatio(pair.fg, pair.bg);
    const severity = classifyPair(ratio);
    return {
      id: pair.id,
      label: pair.label,
      category: 'Color Pair',
      ratio: Math.round(ratio * 100) / 100,
      targetRatio: 4.5,
      severity,
      bg: pair.bg,
      fg: pair.fg,
      detail:
        severity === 'pass'
          ? `Passes WCAG AA (${ratio.toFixed(2)}:1).`
          : severity === 'warn'
            ? `Large-text only (${ratio.toFixed(2)}:1). Bump contrast for body text.`
            : `Below WCAG minimum (${ratio.toFixed(2)}:1).`,
    };
  });

  // Clock-on-backdrop readability check (uses representative dark/light backdrop tones)
  const backdropApprox = isDark ? '#121318' : '#ECEEF4';
  const clockFg =
    androidConfig.clockColorToken === 'onSurface'
      ? scheme.onSurface
      : androidConfig.clockColorToken === 'primary'
        ? scheme.primary
        : androidConfig.clockColorToken === 'secondary'
          ? scheme.secondary
          : androidConfig.clockColorToken === 'tertiary'
            ? scheme.tertiary
            : scheme.primaryContainer;
  const clockRatio = getContrastRatio(clockFg, backdropApprox);
  const clockSeverity: AuditSeverity =
    clockRatio >= 4.5 ? 'pass' : clockRatio >= 3.0 ? 'warn' : 'fail';
  findings.push({
    id: 'clock-backdrop',
    label: `Clock (${androidConfig.clockColorToken}) on Backdrop`,
    category: 'Clock Readability',
    ratio: Math.round(clockRatio * 100) / 100,
    targetRatio: 4.5,
    severity: clockSeverity,
    bg: backdropApprox,
    fg: clockFg,
    detail:
      clockSeverity === 'pass'
        ? `Strong lock-screen readability (${clockRatio.toFixed(2)}:1).`
        : `Low readability (${clockRatio.toFixed(2)}:1). Switch clock token to "onSurface".`,
  });

  // Body typography scale check (min 14sp body at 1.0x scale -> warn below 0.90x)
  const bodySp = Math.round(14 * typographyConfig.typeScale * 10) / 10;
  const typeSeverity: AuditSeverity =
    typographyConfig.typeScale >= 0.9 ? 'pass' : typographyConfig.typeScale >= 0.8 ? 'warn' : 'fail';
  findings.push({
    id: 'type-scale',
    label: `Body Text Scale (${bodySp}sp)`,
    category: 'Typography',
    severity: typeSeverity,
    detail:
      typeSeverity === 'pass'
        ? `Body text meets readable mobile scale (${bodySp}sp).`
        : `Body text (${bodySp}sp) is compact for small screens; raise scale to 1.00x.`,
  });

  const passedCount = findings.filter((f) => f.severity === 'pass').length;
  const warnCount = findings.filter((f) => f.severity === 'warn').length;
  const failCount = findings.filter((f) => f.severity === 'fail').length;
  const scorePercent = Math.round(
    ((passedCount + warnCount * 0.5) / findings.length) * 100,
  );

  const fixPatch = computeAccessibilityAutoFix(
    { scorePercent, passedCount, warnCount, failCount, findings, canAutoFix: false },
    contrastLevel,
    androidConfig,
    typographyConfig,
  );

  return {
    scorePercent,
    passedCount,
    warnCount,
    failCount,
    findings,
    canAutoFix: fixPatch.summary.length > 0,
  };
}

export function computeAccessibilityAutoFix(
  report: AccessibilityAuditReport,
  contrastLevel: ContrastLevel,
  androidConfig: AndroidClockAndSystemConfig,
  typographyConfig: TypographyMotionConfig,
): AccessibilityAutoFixPatch {
  const summary: string[] = [];
  const patch: AccessibilityAutoFixPatch = { summary };

  const hasColorIssue = report.findings.some(
    (f) => f.category === 'Color Pair' && f.severity !== 'pass',
  );
  if (hasColorIssue && contrastLevel !== 'high') {
    patch.nextContrastLevel = contrastLevel === 'standard' ? 'medium' : 'high';
    summary.push(`Set contrast to ${patch.nextContrastLevel}`);
  }

  const clockFinding = report.findings.find((f) => f.id === 'clock-backdrop');
  if (clockFinding && clockFinding.severity !== 'pass' && androidConfig.clockColorToken !== 'onSurface') {
    patch.nextClockColorToken = 'onSurface';
    summary.push('Set clock color to onSurface');
  }

  const typeFinding = report.findings.find((f) => f.id === 'type-scale');
  if (typeFinding && typeFinding.severity !== 'pass' && typographyConfig.typeScale < 1) {
    patch.nextTypeScale = 1;
    summary.push('Raise type scale to 1.00x');
  }

  return patch;
}
