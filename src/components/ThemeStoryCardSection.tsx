import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { buildThemeStoryCaption } from '../utils/studioCraftPack';

interface ThemeStoryCardSectionProps {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
  fontName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function ThemeStoryCardSection({
  scheme,
  seedHex,
  isDark,
  fontName = 'Inter',
  onTriggerSnackbar,
}: ThemeStoryCardSectionProps) {
  const [title, setTitle] = useState('Midnight Material');
  const [author, setAuthor] = useState('@studio');
  const [tags, setTags] = useState('MaterialYou, Minimal, AndroidThemes');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;

    // Gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, scheme.surfaceContainerLowest);
    grad.addColorStop(0.55, scheme.primaryContainer);
    grad.addColorStop(1, scheme.secondaryContainer);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft glow orbs
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = scheme.tertiary;
    ctx.beginPath();
    ctx.arc(w * 0.85, h * 0.18, 280, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Header
    ctx.fillStyle = scheme.onSurface;
    ctx.font = 'bold 28px monospace';
    ctx.fillText(isDark ? 'DARK THEME SHOWCASE' : 'LIGHT THEME SHOWCASE', 84, 130);

    ctx.font = 'bold 84px system-ui, sans-serif';
    ctx.fillText((title || 'Untitled Theme').slice(0, 20), 84, 240);

    ctx.font = '32px system-ui, sans-serif';
    ctx.fillStyle = scheme.onSurfaceVariant;
    ctx.fillText(`Seed ${seedHex.toUpperCase()}  ·  Font: ${fontName}`, 84, 300);

    // Swatch Bar Card
    ctx.fillStyle = scheme.surface;
    ctx.beginPath();
    ctx.roundRect(84, 370, w - 168, 220, 36);
    ctx.fill();

    const swatches = [
      { label: 'Primary', hex: scheme.primary },
      { label: 'Secondary', hex: scheme.secondary },
      { label: 'Tertiary', hex: scheme.tertiary },
      { label: 'Surface', hex: scheme.surfaceContainerHigh },
    ];
    const swW = (w - 168 - 96 - 48) / 4;
    swatches.forEach((s, i) => {
      const x = 84 + 48 + i * (swW + 16);
      ctx.fillStyle = s.hex;
      ctx.beginPath();
      ctx.roundRect(x, 408, swW, 104, 20);
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = scheme.onSurface;
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(s.label, x, 544);
      ctx.fillStyle = scheme.onSurfaceVariant;
      ctx.font = '18px monospace';
      ctx.fillText(s.hex.toUpperCase(), x, 570);
    });

    // Mini Phone Mockup
    const px = (w - 490) / 2;
    const py = 680;
    ctx.fillStyle = '#111114';
    ctx.beginPath();
    ctx.roundRect(px - 18, py - 18, 526, 906, 68);
    ctx.fill();

    ctx.fillStyle = scheme.surface;
    ctx.beginPath();
    ctx.roundRect(px, py, 490, 870, 52);
    ctx.fill();

    // Clock widget inside mockup
    ctx.fillStyle = scheme.primaryContainer;
    ctx.beginPath();
    ctx.roundRect(px + 36, py + 76, 418, 170, 32);
    ctx.fill();
    ctx.fillStyle = scheme.onPrimaryContainer;
    ctx.font = 'bold 92px system-ui, sans-serif';
    ctx.fillText('09:41', px + 68, py + 178);
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Tue, Oct 14  ·  72°F', px + 70, py + 218);

    // 4×2 Icon grid inside mockup
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const ix = px + 44 + c * 108;
        const iy = py + 310 + r * 116;
        ctx.fillStyle = (r + c) % 3 === 0 ? scheme.primary : scheme.secondaryContainer;
        ctx.beginPath();
        ctx.roundRect(ix, iy, 78, 78, 22);
        ctx.fill();
      }
    }

    // Search bar pill
    ctx.fillStyle = scheme.surfaceContainerHighest;
    ctx.beginPath();
    ctx.roundRect(px + 36, py + 748, 418, 66, 33);
    ctx.fill();

    // Footer tags & author
    const formattedTags = tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 4)
      .map((t) => `#${t.replace(/[^a-zA-Z0-9]/g, '')}`)
      .join('  ');
    ctx.fillStyle = scheme.onSurface;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(formattedTags || '#MaterialYou  #AndroidThemes', 84, 1710);
    ctx.fillStyle = scheme.onSurfaceVariant;
    ctx.font = '26px monospace';
    ctx.fillText(`${author || '@designer'}  ·  Compose M3 Studio`, 84, 1770);
  }, [scheme, seedHex, isDark, title, author, tags, fontName]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'theme')}-story-card.png`;
    a.click();
    onTriggerSnackbar('Downloaded 1080×1920 Theme Story Card PNG');
  };

  const handleCopyCaption = async () => {
    const caption = buildThemeStoryCaption({ title, author, tags, seedHex, fontName, isDark });
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      onTriggerSnackbar('Copied post caption for Reddit / Discord');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      onTriggerSnackbar('Clipboard blocked');
    }
  };

  return (
    <section
      aria-labelledby="story-card-heading"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Share2 className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h2
              id="story-card-heading"
              className="font-display text-base font-semibold text-neutral-900 dark:text-neutral-100"
            >
              Shareable Theme Story Card
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              Generate a vertical 1080×1920 PNG showcase card with your palette, fonts, and mini homescreen for Reddit, Discord, or X.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopyCaption}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Caption'}
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Download className="w-3.5 h-3.5" />
            Download Story PNG
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-6 space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-neutral-500">Theme Title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-neutral-500">Creator Handle</span>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-neutral-500">Vibe Tags (comma separated)</span>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="w-full h-9 px-3 text-xs rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950"
            />
          </label>
          <div className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-[11px] font-mono whitespace-pre-line text-neutral-700 dark:text-neutral-300">
            {buildThemeStoryCaption({ title, author, tags, seedHex, fontName, isDark })}
          </div>
        </div>

        <div className="lg:col-span-6 flex justify-center">
          <canvas
            ref={canvasRef}
            width={1080}
            height={1920}
            className="w-full max-w-[230px] aspect-[9/16] rounded-2xl border border-black/15 shadow-md"
          />
        </div>
      </div>
    </section>
  );
}
