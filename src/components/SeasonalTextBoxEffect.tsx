import { useEffect, useRef } from 'react';
import {
  SeasonalAnimationId,
  createSeasonalParticles,
  resolveSeasonalMeta,
  sampleSeasonalActors,
} from '../utils/seasonalAnimations';

interface SeasonalTextBoxEffectProps {
  season: SeasonalAnimationId;
  active: boolean;
  isDark?: boolean;
  pulseCount?: number;
}

function renderCornerArtwork(season: Exclude<SeasonalAnimationId, 'none'>) {
  if (season === 'winter-snow') {
    return (
      <>
        {/* Top-left crystalline frost cracks */}
        <svg
          viewBox="0 0 120 90"
          className="absolute top-0 left-0 w-28 h-20 opacity-70 pointer-events-none"
          fill="none"
        >
          <path
            d="M0 0 L26 24 L48 20 L68 38 M26 24 L22 48 L36 66 M0 28 L22 48 L8 72 M48 20 L64 6 M36 0 L48 20 M16 14 L42 6"
            stroke="#E0F2FE"
            strokeWidth="1.15"
            strokeOpacity="0.68"
          />
          <path
            d="M0 12 L16 14 L12 34 L34 38 L52 58"
            stroke="#FFFFFF"
            strokeWidth="0.75"
            strokeOpacity="0.45"
          />
        </svg>

        {/* Top-right crystalline frost cracks */}
        <svg
          viewBox="0 0 130 90"
          className="absolute top-0 right-0 w-32 h-22 opacity-75 pointer-events-none"
          fill="none"
        >
          <path
            d="M130 0 L98 22 L76 18 L54 36 M98 22 L106 46 L90 68 M130 30 L106 46 L120 70 M76 18 L60 4 M92 0 L76 18 M112 12 L84 6"
            stroke="#E0F2FE"
            strokeWidth="1.2"
            strokeOpacity="0.72"
          />
          <path
            d="M130 14 L112 12 L116 32 L92 38 L74 56"
            stroke="#FFFFFF"
            strokeWidth="0.75"
            strokeOpacity="0.45"
          />
        </svg>
      </>
    );
  }

  if (season === 'spring-blossom') {
    return (
      <>
        <svg
          viewBox="0 0 120 80"
          className="absolute top-0 left-0 w-28 h-20 opacity-65 pointer-events-none"
          fill="none"
        >
          <path d="M0 18 Q28 16 54 32 M22 18 Q30 6 44 6" stroke="#FBCFE8" strokeWidth="1.3" />
          <circle cx="24" cy="18" r="3" fill="#F9A8D4" />
          <circle cx="44" cy="6" r="2.5" fill="#FBCFE8" />
          <circle cx="54" cy="32" r="3" fill="#F472B6" />
        </svg>
        <svg
          viewBox="0 0 120 80"
          className="absolute top-0 right-0 w-28 h-20 opacity-65 pointer-events-none"
          fill="none"
        >
          <path d="M120 14 Q92 16 68 30 M96 16 Q88 4 74 6" stroke="#FBCFE8" strokeWidth="1.3" />
          <circle cx="96" cy="16" r="3" fill="#F9A8D4" />
          <circle cx="74" cy="6" r="2.5" fill="#FBCFE8" />
          <circle cx="68" cy="30" r="3" fill="#F472B6" />
        </svg>
      </>
    );
  }

  if (season === 'summer-sunshine') {
    return (
      <svg
        viewBox="0 0 160 90"
        className="absolute top-0 right-0 w-40 h-22 opacity-50 pointer-events-none"
        fill="none"
      >
        <circle cx="145" cy="12" r="22" fill="rgba(253, 224, 71, 0.22)" />
        <path
          d="M145 12 L75 38 M145 12 L92 64 M145 12 L118 82"
          stroke="#FDE68A"
          strokeWidth="1.1"
          strokeOpacity="0.45"
        />
      </svg>
    );
  }

  if (season === 'autumn-leaves') {
    return (
      <svg
        viewBox="0 0 120 80"
        className="absolute top-0 right-0 w-28 h-20 opacity-60 pointer-events-none"
        fill="none"
      >
        <path d="M120 12 Q86 18 60 36 M94 18 Q84 4 70 8" stroke="#FED7AA" strokeWidth="1.2" />
        <circle cx="94" cy="18" r="2.6" fill="#FB923C" />
        <circle cx="60" cy="36" r="2.8" fill="#F59E0B" />
      </svg>
    );
  }

  if (season === 'weather-rain') {
    return (
      <>
        <svg
          viewBox="0 0 140 80"
          className="absolute top-0 left-0 w-32 h-20 opacity-60 pointer-events-none"
          fill="none"
        >
          <path
            d="M18 14 C18 14 23 21 23 24 A5 5 0 1 1 13 24 C13 21 18 14 18 14 Z"
            fill="rgba(191, 219, 254, 0.35)"
            stroke="#93C5FD"
            strokeWidth="0.9"
          />
          <circle cx="38" cy="16" r="2.3" fill="rgba(224, 242, 254, 0.45)" />
          <circle cx="48" cy="28" r="1.5" fill="rgba(147, 197, 253, 0.55)" />
        </svg>
        <svg
          viewBox="0 0 140 80"
          className="absolute top-0 right-0 w-32 h-20 opacity-60 pointer-events-none"
          fill="none"
        >
          <path
            d="M116 12 C116 12 120 18 120 21 A4 4 0 1 1 112 21 C112 18 116 12 116 12 Z"
            fill="rgba(191, 219, 254, 0.35)"
            stroke="#93C5FD"
            strokeWidth="0.9"
          />
          <circle cx="96" cy="20" r="2" fill="rgba(224, 242, 254, 0.45)" />
        </svg>
      </>
    );
  }

  if (season === 'weather-thunder') {
    return (
      <>
        <svg
          viewBox="0 0 160 80"
          className="absolute top-0 left-0 w-36 h-20 opacity-65 pointer-events-none"
          fill="none"
        >
          <path
            d="M8 22 Q18 8 34 14 Q46 4 62 14 Q74 14 78 24 Z"
            fill="rgba(148, 163, 184, 0.22)"
          />
          <path
            d="M36 22 L28 38 L37 38 L30 56"
            stroke="#FEF08A"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.65"
          />
        </svg>
        <svg
          viewBox="0 0 160 80"
          className="absolute top-0 right-0 w-36 h-20 opacity-65 pointer-events-none"
          fill="none"
        >
          <path
            d="M82 20 Q96 6 114 12 Q128 4 144 16 Q154 16 156 26 Z"
            fill="rgba(148, 163, 184, 0.22)"
          />
          <path
            d="M120 22 L113 36 L122 36 L116 52"
            stroke="#FEF08A"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeOpacity="0.6"
          />
        </svg>
      </>
    );
  }

  if (season === 'weather-sunny') {
    return (
      <svg
        viewBox="0 0 180 90"
        className="absolute top-0 right-0 w-44 h-24 opacity-75 pointer-events-none"
        fill="none"
      >
        <circle cx="152" cy="14" r="24" fill="rgba(253, 224, 71, 0.22)" />
        <circle cx="152" cy="14" r="11" fill="rgba(254, 240, 138, 0.65)" />
        <path
          d="M152 14 L84 42 M152 14 L104 68 M152 14 L132 86"
          stroke="#FEF08A"
          strokeWidth="1.25"
          strokeOpacity="0.45"
        />
      </svg>
    );
  }

  if (season === 'weather-fog') {
    return (
      <>
        <svg
          viewBox="0 0 160 70"
          className="absolute top-0 left-0 w-40 h-18 opacity-55 pointer-events-none"
          fill="none"
        >
          <path
            d="M0 18 Q36 10 74 18 T148 16"
            stroke="#CBD5E1"
            strokeWidth="1.5"
            strokeOpacity="0.42"
            strokeLinecap="round"
          />
          <path
            d="M0 30 Q30 24 62 31 T128 28"
            stroke="#E2E8F0"
            strokeWidth="1.2"
            strokeOpacity="0.32"
            strokeLinecap="round"
          />
        </svg>
        <svg
          viewBox="0 0 120 70"
          className="absolute top-0 right-0 w-28 h-18 opacity-55 pointer-events-none"
          fill="none"
        >
          <circle cx="98" cy="14" r="2" fill="rgba(226, 232, 240, 0.5)" />
          <circle cx="86" cy="24" r="1.5" fill="rgba(203, 213, 225, 0.45)" />
        </svg>
      </>
    );
  }

  if (season === 'weather-wind') {
    return (
      <>
        <svg
          viewBox="0 0 160 70"
          className="absolute top-0 left-0 w-36 h-18 opacity-65 pointer-events-none"
          fill="none"
        >
          <path
            d="M8 22 H72 C84 22 86 10 75 10 C67 10 65 17 71 19"
            stroke="#99F6E4"
            strokeWidth="1.35"
            strokeOpacity="0.6"
            strokeLinecap="round"
          />
          <path
            d="M16 36 H54 C62 36 64 46 55 46 C49 46 48 40 52 39"
            stroke="#5EEAD4"
            strokeWidth="1.15"
            strokeOpacity="0.45"
            strokeLinecap="round"
          />
        </svg>
        <svg
          viewBox="0 0 140 70"
          className="absolute top-0 right-0 w-32 h-18 opacity-60 pointer-events-none"
          fill="none"
        >
          <path
            d="M132 18 H88 C78 18 76 8 86 8 C93 8 95 14 90 16"
            stroke="#99F6E4"
            strokeWidth="1.25"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
        </svg>
      </>
    );
  }

  return (
    <svg
      viewBox="0 0 140 80"
      className="absolute top-0 right-0 w-32 h-20 opacity-65 pointer-events-none"
      fill="none"
    >
      <path d="M110 14 L112 20 L118 22 L112 24 L110 30 L108 24 L102 22 L108 20 Z" fill="#FDE68A" />
      <path d="M84 8 L85.5 12 L89.5 13.5 L85.5 15 L84 19 L82.5 15 L78.5 13.5 L82.5 12 Z" fill="#DDD6FE" />
    </svg>
  );
}

function drawPixelSkater(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facingRight: boolean,
  hatColor: string,
  coatColor: string,
  scarfColor: string,
) {
  const dir = facingRight ? 1 : -1;
  const px = Math.round(x);
  const py = Math.round(y);

  // Subtle ice shadow under skates
  ctx.fillStyle = 'rgba(12, 26, 48, 0.45)';
  ctx.beginPath();
  ctx.ellipse(px, py + 9, 6, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Skates
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(px - 3, py + 7, 3, 1.5);
  ctx.fillRect(px + 1, py + 7, 3, 1.5);

  // Legs
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(px - 2, py + 3, 2, 4);
  ctx.fillRect(px + 1, py + 3, 2, 4);

  // Torso / Coat
  ctx.fillStyle = coatColor;
  ctx.fillRect(px - 3, py - 3, 6, 6);

  // Trailing winter scarf
  ctx.fillStyle = scarfColor;
  ctx.fillRect(px - 2, py - 4, 5, 2);
  ctx.fillRect(px - dir * 5, py - 4, 3, 2);
  ctx.fillRect(px - dir * 7, py - 3, 2, 1.5);

  // Head
  ctx.fillStyle = '#FDBA74';
  ctx.fillRect(px - 2, py - 8, 4, 4);

  // Knit Beanie + Pom
  ctx.fillStyle = hatColor;
  ctx.fillRect(px - 2.5, py - 10, 5, 2.5);
  ctx.fillRect(px - 1, py - 11.5, 2, 1.5);
}

function drawSeasonalSprite(
  ctx: CanvasRenderingContext2D,
  season: Exclude<SeasonalAnimationId, 'none'>,
  x: number,
  y: number,
  facingRight: boolean,
  hatColor: string,
  coatColor: string,
  scarfColor: string,
  timeSec: number,
  idx: number,
) {
  if (season === 'winter-snow') {
    drawPixelSkater(ctx, x, y, facingRight, hatColor, coatColor, scarfColor);
    return;
  }

  if (season === 'spring-blossom') {
    const wing = Math.sin(timeSec * 10 + idx) * 2.5;
    ctx.fillStyle = coatColor;
    ctx.beginPath();
    ctx.ellipse(x - 3, y - 1, 3.2, Math.max(1.5, 3 + wing * 0.4), -0.4, 0, Math.PI * 2);
    ctx.ellipse(x + 3, y - 1, 3.2, Math.max(1.5, 3 + wing * 0.4), 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = hatColor;
    ctx.fillRect(x - 0.8, y - 3, 1.6, 5);
    return;
  }

  if (season === 'summer-sunshine') {
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 5 + idx * 1.7);
    ctx.fillStyle = `rgba(253, 224, 71, ${0.32 * pulse})`;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.arc(x, y, 2.3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (season === 'autumn-leaves') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(timeSec * 1.6 + idx);
    ctx.fillStyle = coatColor;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(4, 0);
    ctx.lineTo(0, 4);
    ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  // holiday-sparkles
  const starScale = 0.8 + 0.3 * Math.sin(timeSec * 6 + idx);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(starScale, starScale);
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(1.7, -1.7);
  ctx.lineTo(6, 0);
  ctx.lineTo(1.7, 1.7);
  ctx.lineTo(0, 6);
  ctx.lineTo(-1.7, 1.7);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-1.7, -1.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWeatherSimulation(
  ctx: CanvasRenderingContext2D,
  season: 'weather-rain' | 'weather-thunder' | 'weather-sunny' | 'weather-fog' | 'weather-wind',
  elapsedSec: number,
  w: number,
  h: number,
) {
  if (season === 'weather-rain' || season === 'weather-thunder') {
    const isThunder = season === 'weather-thunder';
    const dropCount = isThunder ? 34 : 24;
    const speed = isThunder ? 2.2 : 1.55;
    const slantX = isThunder ? -14 : -9;

    // Periodic lightning flash & jagged sky bolt for thunderstorm
    if (isThunder) {
      const cycle = elapsedSec % 4.4;
      const flashAlpha =
        cycle < 0.14
          ? 0.32
          : cycle > 0.22 && cycle < 0.34
            ? 0.22
            : 0;
      if (flashAlpha > 0) {
        ctx.fillStyle = `rgba(254, 249, 195, ${flashAlpha})`;
        ctx.fillRect(0, 0, w, h);

        // Forked lightning bolt near upper right
        ctx.save();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        const bx = w * 0.72;
        ctx.moveTo(bx, 2);
        ctx.lineTo(bx - 12, h * 0.28);
        ctx.lineTo(bx + 3, h * 0.3);
        ctx.lineTo(bx - 15, h * 0.68);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Slanted falling rain streaks + expanding ground puddle ripples
    for (let i = 0; i < dropCount; i++) {
      const seed = (i * 53 + 17) % 100;
      const progress = (elapsedSec * speed + seed * 0.037) % 1.15;
      const startX = ((i * 41 + seed * 3) % (w + 30)) - 10;
      const x = startX + progress * slantX;
      const y = progress * (h + 10) - 10;
      const len = isThunder ? 14 : 11;

      ctx.strokeStyle = isThunder ? 'rgba(191, 219, 254, 0.62)' : 'rgba(147, 197, 253, 0.56)';
      ctx.lineWidth = isThunder ? 1.25 : 1.05;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + slantX * 0.24, y + len);
      ctx.stroke();

      // Splash ripple near bottom edge
      if (progress > 0.88 && i % 3 === 0) {
        const rippleFrac = (progress - 0.88) / 0.27;
        const rx = 3 + rippleFrac * 8;
        ctx.strokeStyle = `rgba(224, 242, 254, ${Math.max(0, 0.55 * (1 - rippleFrac))})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.ellipse(startX + slantX, h - 6 - (i % 4) * 2, rx, rx * 0.35, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    return;
  }

  if (season === 'weather-sunny') {
    // Diagonal warm sunbeams pulsing gently from top-right
    const beamPulse = 0.12 + 0.06 * Math.sin(elapsedSec * 1.4);
    ctx.save();
    for (let b = 0; b < 3; b++) {
      ctx.fillStyle = `rgba(254, 240, 138, ${beamPulse - b * 0.02})`;
      ctx.beginPath();
      ctx.moveTo(w * 0.92, -4);
      ctx.lineTo(w * (0.28 + b * 0.2), h + 4);
      ctx.lineTo(w * (0.4 + b * 0.2), h + 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Soft drifting sunlit clouds
    for (let c = 0; c < 3; c++) {
      const cx = ((elapsedSec * (9 + c * 3) + c * (w * 0.38)) % (w + 90)) - 45;
      const cy = 18 + c * (h * 0.22);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 14, cy - 3, 16, 8, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 14, cy + 1, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden rising sun motes
    for (let m = 0; m < 12; m++) {
      const mx = ((m * 67 + 23) % Math.max(80, w - 20)) + 10 + Math.sin(elapsedSec + m) * 6;
      const my = h - ((elapsedSec * 14 + m * 19) % (h + 12));
      ctx.fillStyle = 'rgba(254, 240, 138, 0.65)';
      ctx.beginPath();
      ctx.arc(mx, my, 1.6 + (m % 2) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (season === 'weather-fog') {
    // Layered slow parallax mist banks gliding across horizontally
    for (let f = 0; f < 5; f++) {
      const speed = 7 + f * 2.5;
      const span = w + 160;
      const fx = ((elapsedSec * speed + f * 95) % span) - 80;
      const fy = h * (0.22 + f * 0.16);
      const radiusX = 56 + (f % 3) * 18;
      const radiusY = 16 + (f % 2) * 6;
      const grad = ctx.createRadialGradient(fx, fy, 4, fx, fy, radiusX);
      grad.addColorStop(0, 'rgba(226, 232, 240, 0.24)');
      grad.addColorStop(1, 'rgba(226, 232, 240, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(fx, fy, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Floating cool condensation glints
    for (let d = 0; d < 10; d++) {
      const dx = ((d * 79 + elapsedSec * 5) % w);
      const dy = ((d * 31) % Math.max(30, h - 10)) + 5 + Math.sin(elapsedSec + d) * 2;
      ctx.fillStyle = 'rgba(241, 245, 249, 0.35)';
      ctx.beginPath();
      ctx.arc(dx, dy, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // weather-wind: Sweeping dotted & continuous wind-gust streamlines + tumbling leaves
  for (let g = 0; g < 4; g++) {
    const baseY = h * (0.2 + g * 0.22);
    const offset = (elapsedSec * (95 + g * 22) + g * 80) % (w + 180);
    const startX = offset - 120;
    const waveLen = 96;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(startX, baseY);
    for (let step = 1; step <= 14; step++) {
      const sx = startX + (step / 14) * waveLen;
      const sy = baseY + Math.sin(step * 0.55 + elapsedSec * 3 + g) * 6;
      ctx.lineTo(sx, sy);
    }
    ctx.setLineDash(g % 2 === 0 ? [5, 4] : []);
    ctx.lineWidth = 1.35;
    ctx.strokeStyle = 'rgba(153, 246, 228, 0.52)';
    ctx.stroke();
    ctx.restore();
  }

  // Airborne fluttering leaves swept horizontally by wind
  for (let l = 0; l < 6; l++) {
    const lx = ((elapsedSec * (78 + l * 11) + l * 65) % (w + 40)) - 20;
    const ly = h * (0.22 + (l % 4) * 0.18) + Math.sin(elapsedSec * 4 + l) * 8;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(elapsedSec * 4.5 + l);
    ctx.fillStyle = l % 2 === 0 ? '#5EEAD4' : '#CCFBF1';
    ctx.beginPath();
    ctx.ellipse(0, 0, 4.2, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function SeasonalTextBoxEffect({
  season,
  active,
  pulseCount = 0,
}: SeasonalTextBoxEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meta = resolveSeasonalMeta(season);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || season === 'none' || !active) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const particles = createSeasonalParticles(season, 16);
    const startMs = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(120, Math.round(rect.width));
      const h = Math.max(56, Math.round(rect.height));
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      return { w, h, dpr };
    };

    const drawFrame = (nowMs: number) => {
      const { w, h, dpr } = resize();
      const elapsedSec = (nowMs - startMs) / 1000;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      if (meta.category === 'weather') {
        drawWeatherSimulation(
          ctx,
          season as 'weather-rain' | 'weather-thunder' | 'weather-sunny' | 'weather-fog' | 'weather-wind',
          elapsedSec,
          w,
          h,
        );
      } else {
        // Subtle drifting ambient snow/petals/sparkles
        for (const p of particles) {
          const yFrac = ((elapsedSec / p.durationSec + p.delaySec * 0.25) % 1.2) - 0.1;
          const py =
            season === 'summer-sunshine'
              ? h * (1 - yFrac)
              : season === 'holiday-sparkles'
                ? (p.topPercent / 100) * h
                : yFrac * h;
          const px =
            (p.leftPercent / 100) * w +
            Math.sin(elapsedSec * 1.4 + p.id) * (p.driftPx * 0.45);
          const alpha =
            season === 'holiday-sparkles'
              ? 0.25 + 0.65 * Math.abs(Math.sin(elapsedSec * 2.5 + p.id))
              : p.opacity * 0.72;

          ctx.fillStyle = p.colorHex;
          ctx.globalAlpha = Math.max(0.1, Math.min(0.95, alpha));
          ctx.beginPath();
          ctx.arc(px, py, p.sizePx * 0.22, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Draw curved skate trails / seasonal motion arcs and pixel-art actors
        const actors = sampleSeasonalActors(season, elapsedSec, w, h);
        for (const actor of actors) {
          if (actor.trail.length > 1) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(actor.trail[0].x, actor.trail[0].y + 7);
            for (let i = 1; i < actor.trail.length; i++) {
              ctx.lineTo(actor.trail[i].x, actor.trail[i].y + 7);
            }
            ctx.lineTo(actor.x, actor.y + 7);
            ctx.setLineDash([2.5, 3]);
            ctx.lineWidth = season === 'winter-snow' ? 1.35 : 1.15;
            ctx.strokeStyle =
              season === 'winter-snow'
                ? 'rgba(224, 242, 254, 0.55)'
                : `${meta.accentHex}88`;
            ctx.stroke();
            ctx.restore();
          }

          drawSeasonalSprite(
            ctx,
            season,
            actor.x,
            actor.y,
            actor.facingRight,
            actor.hatColor,
            actor.coatColor,
            actor.scarfColor,
            elapsedSec,
            actor.id,
          );
        }
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [season, active, meta.accentHex, meta.category]);

  if (season === 'none') return null;

  return (
    <div
      data-testid="seasonal-textbox-overlay"
      data-season={season}
      data-category={meta.category}
      data-active={String(active)}
      data-pulse={pulseCount}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden transition-opacity duration-300"
      style={{
        opacity: active ? 1 : 0,
        background: meta.backdropGradient,
        boxShadow:
          'inset 0 1px 0 rgba(255, 255, 255, 0.34), inset 0 -12px 26px rgba(255, 255, 255, 0.08)',
      }}
    >
      {/* Soft radial frosted ice / atmosphere glow */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background: `radial-gradient(ellipse at 50% 95%, ${meta.accentHex}2e 0%, transparent 65%)`,
        }}
      />

      {/* Corner frost cracks, seasonal twigs, or weather motifs */}
      {renderCornerArtwork(season)}

      {/* Gentle frosted light sweep */}
      <div
        className="animate-season-shimmer absolute inset-y-0 w-1/3 opacity-25"
        style={{
          background: `linear-gradient(90deg, transparent, ${meta.accentHex}44, transparent)`,
        }}
      />

      {/* Crisp animated weather / scenic canvas */}
      <canvas
        ref={canvasRef}
        data-testid="seasonal-scenic-canvas"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    </div>
  );
}
