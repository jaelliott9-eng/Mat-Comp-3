import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Code2,
  Hand,
  LayoutGrid,
  MousePointerClick,
  Palette,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { StudioView } from './TopBar';
import { PreviewSubMode } from './LiveAppPreviewView';

interface AppGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  scheme: M3ColorScheme;
  onNavigateView: (view: StudioView, subMode?: PreviewSubMode) => void;
  onOpenExport: () => void;
  onOpenChecklist: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'How do I move or rearrange widgets on a phone or tablet?',
    a: 'Inside Live App → Material You Grid, tap "Tap to Swap" mode (next to the grid hint). Tap the widget you want to move, then tap any other widget to swap them immediately—no dragging required.',
  },
  {
    q: 'How do I quickly add a new widget without filling out a form?',
    a: 'Use the Quick Add Palette right above the widget grid. Click any starter block (Weather, Clock, Battery, Music, Steps, Focus, Note, or Goal) to drop it straight onto the grid, or drag a block onto any spot.',
  },
  {
    q: 'Why did Android say "package is invalid" when updating the APK?',
    a: 'If the old copy on your phone was built with an earlier signing key or the same version number, Android blocks the update. Uninstall the old copy once and install a fresh build—future updates now reuse a consistent key and bump the version automatically.',
  },
  {
    q: 'Where are my themes and widget layouts saved?',
    a: 'Everything saves automatically in your browser local storage as you edit. You can also save named snapshots in Presets or switch between full projects in Workspaces.',
  },
];

export function AppGuideModal({
  isOpen,
  onClose,
  scheme,
  onNavigateView,
  onOpenExport,
  onOpenChecklist,
}: AppGuideModalProps) {
  const [openFaq, setOpenFaq] = useState<number>(0);

  if (!isOpen) return null;

  const jump = (view: StudioView, subMode?: PreviewSubMode) => {
    onNavigateView(view, subMode);
    onClose();
  };

  const steps = [
    {
      num: '1',
      title: 'Pick Your Theme Colors',
      desc: 'Start in the left sidebar or Color System to pick a mood pack, extract colors from a wallpaper, or set a custom hex seed.',
      icon: Palette,
      actionLabel: 'Open Color System',
      onClick: () => jump('colors'),
    },
    {
      num: '2',
      title: 'Build Widgets (Drag or Click)',
      desc: 'Use the starter palette to click-to-add or drag blocks straight onto the home screen grid. Resize, recolor, or swap spots in one tap.',
      icon: LayoutGrid,
      actionLabel: 'Open Widget Builder',
      onClick: () => jump('preview', 'grid'),
    },
    {
      num: '3',
      title: 'Preview & Tune Feel',
      desc: 'Test Material 3 components, swap fonts, adjust spring physics, and preview lock clocks, maps, weather, and live phone screens.',
      icon: Smartphone,
      actionLabel: 'Preview Components',
      onClick: () => jump('components'),
    },
    {
      num: '4',
      title: 'Export Code or Build APK',
      desc: 'Copy ready-to-paste Kotlin / Compose files, or open the Gradle & APK checklist to build and update your Android app cleanly.',
      icon: Code2,
      actionLabel: 'Open Export',
      onClick: () => {
        onClose();
        onOpenExport();
      },
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-guide-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="sticky top-0 z-10 px-6 py-4 flex items-center justify-between gap-3 border-b border-black/10 dark:border-white/10"
          style={{
            backgroundColor: scheme.surfaceContainerLow,
            color: scheme.onSurface,
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: scheme.primaryContainer,
                color: scheme.onPrimaryContainer,
              }}
            >
              <BookOpen className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="app-guide-title"
                className="font-display text-base sm:text-lg font-bold tracking-tight truncate"
              >
                How to Build &amp; Use Compose M3 Studio
              </h2>
              <p className="text-xs opacity-75">
                A quick 4-step walkthrough, widget drag-and-click tips, and common fixes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 4-Step Quick Start */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: scheme.primary,
                            color: scheme.onPrimary,
                          }}
                        >
                          {step.num}
                        </span>
                        <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                          {step.title}
                        </h3>
                      </div>
                      <Icon className="w-4 h-4 text-neutral-400 shrink-0" />
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={step.onClick}
                    className="m3-spring-fast m3-spring-press inline-flex items-center justify-between gap-2 px-3 h-8 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: scheme.primaryContainer,
                      color: scheme.onPrimaryContainer,
                    }}
                  >
                    <span>{step.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Widget Builder Quick Cheat-Sheet */}
          <div
            className="p-4 rounded-2xl space-y-3"
            style={{
              backgroundColor: scheme.secondaryContainer,
              color: scheme.onSecondaryContainer,
            }}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <h3 className="text-xs sm:text-sm font-bold">
                Simple Drag &amp; Click Widget Controls
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 space-y-1">
                <div className="inline-flex items-center gap-1.5 font-semibold">
                  <MousePointerClick className="w-3.5 h-3.5" />
                  Click to Add
                </div>
                <p className="opacity-85 leading-snug">
                  Tap any starter block above the grid to add it immediately—no form needed.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 space-y-1">
                <div className="inline-flex items-center gap-1.5 font-semibold">
                  <Hand className="w-3.5 h-3.5" />
                  Drag or Tap to Swap
                </div>
                <p className="opacity-85 leading-snug">
                  Drag cards on desktop, or turn on <strong>Tap to Swap</strong> to click two cards and trade places.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 space-y-1">
                <div className="inline-flex items-center gap-1.5 font-semibold">
                  <LayoutGrid className="w-3.5 h-3.5" />
                  1-Tap Resize &amp; Color
                </div>
                <p className="opacity-85 leading-snug">
                  Select a widget, then tap <strong>1×1 / 2×1 / 2×2</strong> or the color dots above the grid.
                </p>
              </div>
            </div>
          </div>

          {/* Troubleshooting FAQ */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Common Questions &amp; Fixes
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenChecklist();
                }}
                className="text-xs font-medium underline cursor-pointer"
                style={{ color: scheme.primary }}
              >
                Open Gradle &amp; APK Checklist
              </button>
            </div>

            <div className="divide-y divide-neutral-200 dark:divide-neutral-800 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
              {FAQ_ITEMS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q} className="bg-white dark:bg-neutral-900">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? -1 : idx)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left text-xs font-semibold text-neutral-900 dark:text-neutral-100 cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className="w-4 h-4 shrink-0 text-neutral-500 m3-spring"
                        style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      />
                    </button>
                    {open && (
                      <div className="px-4 pb-3.5 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
