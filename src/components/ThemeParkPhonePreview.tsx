import { Bluetooth, Flashlight, Moon, Send, Volume2, Wifi } from 'lucide-react';
import { M3ColorScheme, ShapeStyle } from '../utils/m3Color';

type ThemeParkSectionName =
  | 'Basic'
  | 'Quick Panel'
  | 'Keyboard'
  | 'Volume Panel'
  | 'Icons'
  | 'Messages';

interface ThemeParkPhonePreviewProps {
  scheme: M3ColorScheme;
  section: ThemeParkSectionName;
  isDark: boolean;
  shapeStyle: ShapeStyle;
}

export function ThemeParkPhonePreview({
  scheme,
  section,
  isDark,
  shapeStyle,
}: ThemeParkPhonePreviewProps) {
  const iconRadius = shapeStyle === 'sharp' ? '8px' : shapeStyle === 'rounded' ? '999px' : '14px';

  return (
    <div
      data-testid="themepark-phone-preview"
      className="w-full max-w-[232px] rounded-[28px] border-[4px] border-neutral-800 dark:border-neutral-700 overflow-hidden shadow-md"
      style={{ backgroundColor: scheme.surface }}
    >
      {/* Status notch */}
      <div
        className="flex items-center justify-between px-4 pt-2 pb-1 text-[9px] font-mono"
        style={{ color: scheme.onSurface }}
      >
        <span>9:41</span>
        <span className="px-1.5 py-0.5 rounded-full bg-black/15 text-[8px]">{section}</span>
        <span>5G</span>
      </div>

      {/* Screen Content by Section */}
      <div className="p-3 min-h-[268px] flex flex-col justify-between">
        {section === 'Quick Panel' && (
          <div
            className="rounded-2xl p-2.5 space-y-2.5 flex-1 flex flex-col justify-between"
            style={{ backgroundColor: scheme.surfaceContainerLow }}
          >
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Wi-Fi', icon: Wifi, active: true },
                { label: 'BT', icon: Bluetooth, active: true },
                { label: 'Torch', icon: Flashlight, active: false },
                { label: 'DND', icon: Moon, active: false },
              ].map((tile) => {
                const Icon = tile.icon;
                return (
                  <div
                    key={tile.label}
                    className="rounded-xl p-2 flex flex-col items-center gap-1"
                    style={{
                      backgroundColor: tile.active ? scheme.primary : scheme.surfaceContainerHighest,
                      color: tile.active ? scheme.onPrimary : scheme.onSurface,
                    }}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="text-[9px] font-semibold">{tile.label}</span>
                  </div>
                );
              })}
            </div>
            {/* Brightness bar */}
            <div
              className="h-3.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: scheme.surfaceContainerHighest }}
            >
              <div
                className="h-full w-3/4 rounded-full"
                style={{ backgroundColor: scheme.primaryContainer }}
              />
            </div>
            {/* Notification card */}
            <div
              className="rounded-xl p-2 space-y-0.5"
              style={{ backgroundColor: scheme.surfaceContainer, color: scheme.onSurface }}
            >
              <div className="text-[9px] font-semibold">Compose M3 Studio</div>
              <div className="text-[8px] opacity-75">Theme Park profile ready</div>
            </div>
          </div>
        )}

        {section === 'Keyboard' && (
          <div className="flex-1 flex flex-col justify-end">
            <div className="text-[9px] mb-2 px-1" style={{ color: scheme.onSurfaceVariant }}>
              Typing preview…
            </div>
            <div
              className="rounded-2xl p-2 space-y-1.5"
              style={{ backgroundColor: scheme.surfaceContainerLowest }}
            >
              {['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row, idx) => (
                <div key={row} className="flex justify-center gap-1">
                  {idx === 2 && (
                    <span
                      className="h-6 px-1.5 rounded-md flex items-center text-[8px] font-bold"
                      style={{
                        backgroundColor: scheme.secondaryContainer,
                        color: scheme.onSecondaryContainer,
                      }}
                    >
                      ⇧
                    </span>
                  )}
                  {row.split('').map((key) => (
                    <span
                      key={key}
                      className="h-6 flex-1 min-w-[14px] rounded-md flex items-center justify-center text-[8px] font-semibold"
                      style={{ backgroundColor: scheme.surfaceContainerHigh, color: scheme.onSurface }}
                    >
                      {key}
                    </span>
                  ))}
                  {idx === 2 && (
                    <span
                      className="h-6 px-2 rounded-md flex items-center text-[8px] font-bold"
                      style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                    >
                      ↵
                    </span>
                  )}
                </div>
              ))}
              <div className="flex gap-1 pt-0.5">
                <span
                  className="h-6 px-2 rounded-md flex items-center text-[8px] font-semibold"
                  style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
                >
                  ?123
                </span>
                <span
                  className="h-6 flex-1 rounded-md flex items-center justify-center text-[8px]"
                  style={{ backgroundColor: scheme.surfaceContainerHigh, color: scheme.onSurface }}
                >
                  One UI
                </span>
                <span
                  className="h-6 px-2.5 rounded-md flex items-center text-[8px] font-bold"
                  style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
                >
                  Go
                </span>
              </div>
            </div>
          </div>
        )}

        {section === 'Volume Panel' && (
          <div className="flex-1 flex items-center justify-end pr-2">
            <div
              className="w-16 rounded-2xl p-2.5 flex flex-col items-center gap-2 shadow-sm border border-black/10"
              style={{
                backgroundColor: isDark ? scheme.surfaceContainerHigh : scheme.surface,
                color: scheme.onSurface,
              }}
            >
              <Volume2 className="w-4 h-4" style={{ color: scheme.primary }} />
              <div
                className="w-4 h-36 rounded-full flex items-end overflow-hidden"
                style={{ backgroundColor: scheme.surfaceContainerHighest }}
              >
                <div
                  className="w-full h-2/3 rounded-full"
                  style={{ backgroundColor: scheme.primary }}
                />
              </div>
              <span className="text-[9px] font-mono">68%</span>
            </div>
          </div>
        )}

        {section === 'Icons' && (
          <div className="flex-1 flex flex-col justify-center gap-3">
            <div className="grid grid-cols-3 gap-2.5 justify-items-center">
              {['Ph', 'Ms', 'Ca', 'Ga', 'Cl', 'St'].map((label) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <div
                    className="w-11 h-11 flex items-center justify-center text-xs font-bold shadow-xs"
                    style={{
                      backgroundColor: scheme.primaryContainer,
                      color: scheme.onPrimaryContainer,
                      borderRadius: iconRadius,
                    }}
                  >
                    {label}
                  </div>
                  <span className="text-[8px]" style={{ color: scheme.onSurface }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'Messages' && (
          <div className="flex-1 flex flex-col justify-between gap-2">
            <div className="space-y-2 pt-2">
              <div
                className="max-w-[82%] rounded-2xl rounded-tl-xs px-2.5 py-2 text-[9px] leading-snug"
                style={{ backgroundColor: scheme.surfaceContainerHigh, color: scheme.onSurface }}
              >
                Ready to update your Galaxy theme?
              </div>
              <div
                className="ml-auto max-w-[82%] rounded-2xl rounded-tr-xs px-2.5 py-2 text-[9px] leading-snug"
                style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
              >
                Exporting the seed PNG &amp; hex recipe now!
              </div>
              <div
                className="max-w-[78%] rounded-2xl rounded-tl-xs px-2.5 py-2 text-[9px] leading-snug"
                style={{ backgroundColor: scheme.surfaceContainerHigh, color: scheme.onSurface }}
              >
                Love those Material 3 tones.
              </div>
            </div>
            <div
              className="rounded-full px-2.5 py-1.5 flex items-center justify-between"
              style={{ backgroundColor: scheme.surfaceContainer }}
            >
              <span className="text-[8px] opacity-60" style={{ color: scheme.onSurface }}>
                Message…
              </span>
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                <Send className="w-2.5 h-2.5" />
              </span>
            </div>
          </div>
        )}

        {section === 'Basic' && (
          <div className="flex-1 flex flex-col justify-between gap-2.5 pt-2">
            <div className="space-y-1">
              <div className="text-xs font-bold" style={{ color: scheme.onSurface }}>
                One UI Palette
              </div>
              <div className="text-[9px]" style={{ color: scheme.onSurfaceVariant }}>
                Live preview of core Theme Park roles
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'Primary', bg: scheme.primary, fg: scheme.onPrimary },
                { label: 'Secondary', bg: scheme.secondary, fg: scheme.onSecondary },
                { label: 'Tertiary', bg: scheme.tertiary, fg: scheme.onTertiary },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl p-2 text-center text-[8px] font-semibold"
                  style={{ backgroundColor: s.bg, color: s.fg }}
                >
                  {s.label}
                </div>
              ))}
            </div>
            <div
              className="rounded-2xl p-2.5 space-y-1"
              style={{ backgroundColor: scheme.surfaceContainer, color: scheme.onSurface }}
            >
              <div className="text-[9px] font-semibold">Sample Surface Card</div>
              <div className="text-[8px] opacity-75">Matched to surface &amp; onSurface.</div>
            </div>
            <div
              className="h-7 rounded-full flex items-center justify-center text-[9px] font-semibold"
              style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
            >
              Apply Theme
            </div>
          </div>
        )}
      </div>

      {/* Home bar */}
      <div className="pb-2 flex justify-center">
        <div
          className="w-16 h-1 rounded-full opacity-35"
          style={{ backgroundColor: scheme.onSurface }}
        />
      </div>
    </div>
  );
}
