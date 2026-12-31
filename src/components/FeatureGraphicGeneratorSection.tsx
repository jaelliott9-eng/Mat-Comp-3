import { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface FeatureGraphicGeneratorSectionProps {
  seedHex: string;
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

export function FeatureGraphicGeneratorSection({
  seedHex,
  scheme,
  onTriggerSnackbar,
}: FeatureGraphicGeneratorSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [title, setTitle] = useState('Chroma Material You');
  const [subtitle, setSubtitle] = useState('Adaptive Android themes, widgets & Compose tokens');
  const [badge, setBadge] = useState('MATERIAL 3');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Base rich gradient using active theme roles
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, scheme.primaryContainer);
    grad.addColorStop(0.55, scheme.secondaryContainer);
    grad.addColorStop(1, scheme.tertiaryContainer);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Expressive tonal orbs
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = scheme.primary;
    ctx.beginPath();
    ctx.arc(w * 0.85, h * 0.22, 180, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = scheme.tertiary;
    ctx.beginPath();
    ctx.arc(w * 0.72, h * 0.88, 150, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = seedHex;
    ctx.beginPath();
    ctx.arc(w * 0.14, h * 0.82, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Decorative device card silhouette on the right
    ctx.save();
    ctx.translate(w - 300, 62);
    ctx.fillStyle = scheme.surface;
    ctx.beginPath();
    ctx.roundRect(0, 0, 232, 376, 36);
    ctx.fill();
    ctx.strokeStyle = scheme.outlineVariant;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Swatch chips inside phone card
    const swatches = [scheme.primary, scheme.secondary, scheme.tertiary, scheme.primaryContainer];
    swatches.forEach((hex, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.roundRect(22 + col * 98, 36 + row * 82, 88, 68, 18);
      ctx.fill();
    });

    // Mock widget bars inside phone card
    ctx.fillStyle = scheme.surfaceContainerHigh;
    ctx.beginPath();
    ctx.roundRect(22, 212, 188, 72, 20);
    ctx.fill();
    ctx.fillStyle = scheme.primary;
    ctx.beginPath();
    ctx.roundRect(38, 236, 98, 12, 6);
    ctx.fill();
    ctx.fillStyle = scheme.onSurfaceVariant;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.roundRect(38, 256, 134, 10, 5);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Mock pill CTA
    ctx.fillStyle = scheme.primary;
    ctx.beginPath();
    ctx.roundRect(22, 304, 188, 44, 22);
    ctx.fill();
    ctx.restore();

    // Badge pill
    if (badge.trim()) {
      ctx.font = '700 18px system-ui, -apple-system, sans-serif';
      const bw = Math.max(120, ctx.measureText(badge.trim()).width + 38);
      ctx.fillStyle = scheme.primary;
      ctx.beginPath();
      ctx.roundRect(68, 106, bw, 40, 20);
      ctx.fill();
      ctx.fillStyle = scheme.onPrimary;
      ctx.textBaseline = 'middle';
      ctx.fillText(badge.trim(), 87, 126);
    }

    // Headline
    ctx.fillStyle = scheme.onPrimaryContainer;
    ctx.font = '800 58px system-ui, -apple-system, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillText(title.trim() || 'Your App Title', 68, 174, 590);

    // Subtitle
    ctx.fillStyle = scheme.onSecondaryContainer;
    ctx.font = '500 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle.trim() || 'Built with Material 3 tokens', 68, 260, 580);

    // Seed hex footer
    ctx.fillStyle = scheme.onSurfaceVariant;
    ctx.font = '600 18px ui-monospace, monospace';
    ctx.fillText(`SEED ${seedHex.toUpperCase()}  ·  1024 × 500 PLAY STORE BANNER`, 68, 366);
  }, [badge, scheme, seedHex, subtitle, title]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'play-store-feature-graphic-1024x500.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    onTriggerSnackbar('Downloaded 1024×500 Play Store feature graphic PNG');
  };

  return (
    <section
      className="rounded-3xl p-5 sm:p-6 border m3-spring"
      style={{
        backgroundColor: scheme.surfaceContainerLow,
        borderColor: scheme.outlineVariant,
        color: scheme.onSurface,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer }}
          >
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold leading-tight">
              Play Store Feature Graphic Generator
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: scheme.onSurfaceVariant }}>
              Live 1024×500 promotional banner rendered directly from your active Material 3 palette.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold m3-spring-press cursor-pointer shadow-sm"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Download className="w-3.5 h-3.5" />
          Download PNG
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <label className="block text-xs font-medium space-y-1">
          <span style={{ color: scheme.onSurfaceVariant }}>App Title</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
            style={{
              backgroundColor: scheme.surface,
              borderColor: scheme.outlineVariant,
              color: scheme.onSurface,
            }}
          />
        </label>
        <label className="block text-xs font-medium space-y-1">
          <span style={{ color: scheme.onSurfaceVariant }}>Subtitle</span>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
            style={{
              backgroundColor: scheme.surface,
              borderColor: scheme.outlineVariant,
              color: scheme.onSurface,
            }}
          />
        </label>
        <label className="block text-xs font-medium space-y-1">
          <span style={{ color: scheme.onSurfaceVariant }}>Badge Text</span>
          <input
            type="text"
            value={badge}
            onChange={(e) => setBadge(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border text-xs outline-none"
            style={{
              backgroundColor: scheme.surface,
              borderColor: scheme.outlineVariant,
              color: scheme.onSurface,
            }}
          />
        </label>
      </div>

      <div
        className="rounded-2xl overflow-hidden border shadow-sm"
        style={{ borderColor: scheme.outlineVariant }}
      >
        <canvas
          ref={canvasRef}
          width={1024}
          height={500}
          className="w-full h-auto block"
          aria-label="Play Store Feature Graphic preview canvas"
        />
      </div>
    </section>
  );
}
