import { useState } from 'react';
import {
  Bookmark,
  Compass,
  Home,
  Inbox,
  Menu,
  PanelLeft,
  Search,
  Settings,
  Star,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface NavRailDrawerKitSectionProps {
  scheme: M3ColorScheme;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home, badge: '' },
  { id: 'inbox', label: 'Inbox', icon: Inbox, badge: '3' },
  { id: 'explore', label: 'Explore', icon: Compass, badge: '' },
  { id: 'saved', label: 'Saved', icon: Bookmark, badge: '' },
  { id: 'settings', label: 'Settings', icon: Settings, badge: '' },
];

export function NavRailDrawerKitSection({ scheme }: NavRailDrawerKitSectionProps) {
  const [pattern, setPattern] = useState<'rail' | 'drawer' | 'topbar'>('rail');
  const [activeNav, setActiveNav] = useState('home');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [scrollAmount, setScrollAmount] = useState(60);

  const isScrolled = scrollAmount > 20;

  return (
    <section
      className="rounded-3xl p-5 sm:p-6 border m3-spring"
      style={{
        backgroundColor: scheme.surfaceContainerLow,
        borderColor: scheme.outlineVariant,
        color: scheme.onSurface,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <PanelLeft className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold leading-tight">
              Navigation Rail, Drawer &amp; Collapsing Top Bar Kit
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: scheme.onSurfaceVariant }}>
              Inspect adaptive navigation chrome across tablets, foldables, and scrolling lists.
            </p>
          </div>
        </div>

        <div
          className="inline-flex rounded-full p-1 border"
          style={{
            backgroundColor: scheme.surfaceContainer,
            borderColor: scheme.outlineVariant,
          }}
        >
          {(
            [
              { id: 'rail', label: 'Nav Rail' },
              { id: 'drawer', label: 'Modal Drawer' },
              { id: 'topbar', label: 'Collapsing Bar' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPattern(tab.id)}
              className="px-3 py-1.5 rounded-full text-xs font-medium m3-spring cursor-pointer"
              style={{
                backgroundColor: pattern === tab.id ? scheme.primary : 'transparent',
                color: pattern === tab.id ? scheme.onPrimary : scheme.onSurfaceVariant,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="rounded-3xl border overflow-hidden min-h-[270px] flex relative"
        style={{
          backgroundColor: scheme.surface,
          borderColor: scheme.outlineVariant,
        }}
      >
        {pattern === 'rail' && (
          <>
            <aside
              className="w-[76px] py-4 flex flex-col items-center gap-3 border-r shrink-0"
              style={{
                backgroundColor: scheme.surfaceContainerLow,
                borderColor: scheme.outlineVariant,
              }}
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className="flex flex-col items-center gap-1 cursor-pointer group"
                  >
                    <span
                      className="w-12 h-8 rounded-full flex items-center justify-center relative m3-spring"
                      style={{
                        backgroundColor: active ? scheme.secondaryContainer : 'transparent',
                        color: active ? scheme.onSecondaryContainer : scheme.onSurfaceVariant,
                      }}
                    >
                      <Icon className="w-4 h-4" />
                      {item.badge && (
                        <span
                          className="absolute top-0.5 right-1.5 text-[9px] font-bold px-1 rounded-full"
                          style={{ backgroundColor: scheme.error, color: scheme.onError }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </span>
                    <span
                      className="text-[10px] font-medium"
                      style={{ color: active ? scheme.onSurface : scheme.onSurfaceVariant }}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </aside>
            <div className="flex-1 p-5 space-y-3">
              <div className="text-sm font-semibold capitalize">{activeNav} Destination</div>
              <p className="text-xs max-w-md" style={{ color: scheme.onSurfaceVariant }}>
                Compact NavigationRail gives tablet and landscape views persistent top-level navigation with active indicator pills in <code>secondaryContainer</code>.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-24 rounded-2xl p-3 border"
                    style={{
                      backgroundColor: scheme.surfaceContainer,
                      borderColor: scheme.outlineVariant,
                    }}
                  >
                    <div className="h-2.5 w-20 rounded-full mb-2" style={{ backgroundColor: scheme.primaryContainer }} />
                    <div className="h-2 w-32 rounded-full opacity-50" style={{ backgroundColor: scheme.onSurfaceVariant }} />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {pattern === 'drawer' && (
          <div className="flex-1 flex relative min-h-[270px]">
            {drawerOpen && (
              <div
                className="w-60 max-w-[78%] p-3 border-r flex flex-col gap-1 z-10 shadow-lg m3-spring"
                style={{
                  backgroundColor: scheme.surfaceContainerLow,
                  borderColor: scheme.outlineVariant,
                }}
              >
                <div className="px-3 py-2 text-xs font-semibold tracking-wide uppercase" style={{ color: scheme.onSurfaceVariant }}>
                  Studio Workspace
                </div>
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveNav(item.id)}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-full text-xs font-medium m3-spring cursor-pointer"
                      style={{
                        backgroundColor: active ? scheme.secondaryContainer : 'transparent',
                        color: active ? scheme.onSecondaryContainer : scheme.onSurfaceVariant,
                      }}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="font-semibold text-[11px]">{item.badge}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div
              className="flex-1 p-4 flex flex-col gap-3 transition-colors"
              style={{
                backgroundColor: drawerOpen ? 'rgba(0, 0, 0, 0.14)' : scheme.surface,
              }}
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setDrawerOpen((v) => !v)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium m3-spring-press cursor-pointer"
                  style={{
                    backgroundColor: scheme.surfaceContainerHigh,
                    color: scheme.onSurface,
                  }}
                >
                  <Menu className="w-3.5 h-3.5" />
                  {drawerOpen ? 'Close Drawer' : 'Open Drawer'}
                </button>
                <span className="text-xs font-medium capitalize" style={{ color: scheme.onSurfaceVariant }}>
                  Active: {activeNav}
                </span>
              </div>
              <div
                className="flex-1 rounded-2xl p-4 border flex items-center justify-center text-xs text-center"
                style={{
                  backgroundColor: scheme.surface,
                  borderColor: scheme.outlineVariant,
                  color: scheme.onSurfaceVariant,
                }}
              >
                Click &ldquo;Close Drawer&rdquo; to preview full-bleed canvas and scrim transition.
              </div>
            </div>
          </div>
        )}

        {pattern === 'topbar' && (
          <div className="flex-1 flex flex-col">
            <header
              className="px-4 py-3 border-b m3-spring"
              style={{
                backgroundColor: isScrolled ? scheme.surfaceContainer : scheme.surface,
                borderColor: isScrolled ? scheme.outlineVariant : 'transparent',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Menu className="w-4 h-4" />
                  <span
                    className="font-semibold m3-spring"
                    style={{ fontSize: isScrolled ? '1rem' : '0.8rem', opacity: isScrolled ? 1 : 0 }}
                  >
                    Design System
                  </span>
                </div>
                <div className="flex items-center gap-3" style={{ color: scheme.onSurfaceVariant }}>
                  <Search className="w-4 h-4" />
                  <Star className="w-4 h-4" />
                </div>
              </div>
              {!isScrolled && (
                <div className="mt-4 text-2xl font-semibold tracking-tight">Design System</div>
              )}
            </header>

            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {['Primary Tonal Scale', 'Motion Spring Curve', 'Adaptive Icons', 'Typography Roles'].map(
                  (label) => (
                    <div
                      key={label}
                      className="rounded-xl px-3.5 py-2.5 text-xs font-medium border"
                      style={{
                        backgroundColor: scheme.surfaceContainerLow,
                        borderColor: scheme.outlineVariant,
                      }}
                    >
                      {label}
                    </div>
                  ),
                )}
              </div>

              <label className="block text-xs" style={{ color: scheme.onSurfaceVariant }}>
                Simulate scroll lift ({scrollAmount}% scrolled —{' '}
                {isScrolled ? 'collapsed surfaceContainer tint' : 'expanded surface'})
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={scrollAmount}
                  onChange={(e) => setScrollAmount(Number(e.target.value))}
                  className="w-full mt-1.5 accent-current"
                  style={{ color: scheme.primary }}
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
