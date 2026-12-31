import { useEffect, useRef, useState } from 'react';
import { Download, Frame } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface ScreenshotFramerSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
  onTriggerSnackbar: (msg: string) => void;
}

type FrameBackdropId = 'aurora' | 'minimal' | 'night';

export function ScreenshotFramerSection({
  scheme,
  seedHex,
  isDark,
  onTriggerSnackbar,
}: ScreenshotFramerSectionProps) {
  const [headline, setHeadline] = useState('Designed for Material You');
  const [subline, setSubline] = useState('Adaptive colors, expressive shapes, and crisp typography.');
  const [backdrop, setBackdrop] = useState<FrameBackdropId>('aurora');
  const [tiltPhone, setTiltPhone] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;

    if (backdrop === 'aurora') {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, scheme.primary);
      grad.addColorStop(0.5, scheme.secondaryContainer);
      grad.addColorStop(1, scheme.tertiaryContainer);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (backdrop === 'night') {
      ctx.fillStyle = '#0B0B10';
      ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w * 0.72, h * 0.5, 40, w * 0.72, h * 0.5, 460);
      glow.addColorStop(0, `${scheme.primary}88`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = scheme.surfaceContainerLow;
      ctx.fillRect(0, 0, w, h);
    }

    const fg = backdrop === 'night' ? '#FFFFFF' : backdrop === 'aurora' ? scheme.onPrimaryContainer : scheme.onSurface;
    const fgMuted = backdrop === 'night' ? '#CBD5E1' : scheme.onSurfaceVariant;

    // Text left side
    ctx.fillStyle = backdrop === 'aurora' ? '#FFFFFF' : scheme.primary;
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`GOOGLE PLAY · ${seedHex.toUpperCase()}`, 72, 180);

    ctx.fillStyle = backdrop === 'aurora' ? '#FFFFFF' : fg;
    ctx.font = 'bold 58px system-ui, sans-serif';
    const words = (headline || 'Material 3 Theme').split(' ');
    const line1 = words.slice(0, 2).join(' ');
    const line2 = words.slice(2, 5).join(' ');
    ctx.fillText(line1, 72, 265);
    if (line2) ctx.fillText(line2, 72, 332);

    ctx.fillStyle = backdrop === 'aurora' ? 'rgba(255,255,255,0.88)' : fgMuted;
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText((subline || '').slice(0, 56), 72, line2 ? 396 : 332);

    // Palette pills
    const dots = [scheme.primary, scheme.secondary, scheme.tertiary, scheme.primaryContainer];
    dots.forEach((hex, idx) => {
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.arc(92 + idx * 46, 480, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Angled Phone Frame right side
    ctx.save();
    ctx.translate(930, 390);
    if (tiltPhone) ctx.rotate(-0.08);
    ctx.fillStyle = '#111114';
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 24;
    ctx.beginPath();
    ctx.roundRect(-165, -310, 330, 620, 46);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    ctx.fillStyle = scheme.surface;
    ctx.beginPath();
    ctx.roundRect(-151, -296, 302, 592, 34);
    ctx.fill();

    // Inner mock widgets
    ctx.fillStyle = scheme.primaryContainer;
    ctx.beginPath();
    ctx.roundRect(-130, -240, 260, 136, 26);
    ctx.fill();
    ctx.fillStyle = scheme.onPrimaryContainer;
    ctx.font = 'bold 58px system-ui, sans-serif';
    ctx.fillText('09:41', -106, -158);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Pacific Heights · 68°', -106, -126);

    ctx.fillStyle = scheme.secondaryContainer;
    ctx.beginPath();
    ctx.roundRect(-130, -86, 122, 110, 22);
    ctx.fill();
    ctx.fillStyle = scheme.tertiaryContainer;
    ctx.beginPath();
    ctx.roundRect(8, -86, 122, 110, 22);
    ctx.fill();

    ctx.fillStyle = scheme.primary;
    ctx.beginPath();
    ctx.roundRect(-130, 44, 260, 64, 32);
    ctx.fill();
    ctx.fillStyle = scheme.onPrimary;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('Apply Dynamic Theme', -90, 82);

    ctx.fillStyle = scheme.surfaceContainerHighest;
    ctx.beginPath();
    ctx.roundRect(-130, 130, 260, 120, 24);
    ctx.fill();
    ctx.restore();
  }, [scheme, seedHex, isDark, headline, subline, backdrop, tiltPhone]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `play-store-promo-${seedHex.replace('#', '').toLowerCase()}.png`;
    a.click();
    onTriggerSnackbar('Downloaded 1280×720 Promo Frame PNG');
  };

  return (
    <section
      aria-labelledby="screenshot-framer-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Frame className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="screenshot-framer-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Google Play / Showcase Screenshot Framer
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Wrap your theme in a 1280×720 landscape promo banner with bold copy and export a crisp PNG for Play Store listings or Reddit showcases.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-lg text-xs font-semibold cursor-pointer shrink-0"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Download className="w-3.5 h-3.5" />
          Download Promo PNG
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-4 space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="text-neutral-500 font-medium">Headline</span>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-neutral-500 font-medium">Subtitle</span>
            <input
              type="text"
              value={subline}
              onChange={(e) => setSubline(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
          </label>
          <div className="space-y-1">
            <span className="block text-neutral-500 font-medium">Backdrop</span>
            <div className="flex gap-1.5">
              {(['aurora', 'minimal', 'night'] as FrameBackdropId[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  aria-pressed={backdrop === b}
                  onClick={() => setBackdrop(b)}
                  className={`flex-1 h-8 rounded-lg border capitalize cursor-pointer ${
                    backdrop === b ? 'border-transparent font-semibold' : 'border-neutral-200 dark:border-neutral-700'
                  }`}
                  style={
                    backdrop === b ? { backgroundColor: scheme.primaryContainer, color: scheme.onPrimaryContainer } : undefined
                  }
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={tiltPhone}
              onChange={(e) => setTiltPhone(e.target.checked)}
              className="w-4 h-4 rounded"
            />
            Subtle angled device frame
          </label>
        </div>

        <div className="lg:col-span-8">
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="w-full aspect-video rounded-xl border border-black/10 shadow-sm"
          />
        </div>
      </div>
    </section>
  );
}
