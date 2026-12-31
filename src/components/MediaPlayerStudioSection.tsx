import { useState } from 'react';
import { Heart, Music, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface MediaPlayerStudioSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

export function MediaPlayerStudioSection({
  scheme,
  onTriggerSnackbar,
}: MediaPlayerStudioSectionProps) {
  const [expanded, setExpanded] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [liked, setLiked] = useState(true);
  const [position, setPosition] = useState(58);

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Music className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Media Player &amp; Now-Playing Card Studio
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Preview compact mini-players and expanded album cards with wavy seekbar tinting and spring playback buttons.
            </p>
          </div>
        </div>
        <div className="inline-flex p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 gap-1 text-xs">
          <button
            type="button"
            aria-pressed={expanded}
            onClick={() => setExpanded(true)}
            className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${expanded ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'}`}
          >
            Expanded
          </button>
          <button
            type="button"
            aria-pressed={!expanded}
            onClick={() => setExpanded(false)}
            className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${!expanded ? 'bg-white dark:bg-neutral-800 shadow-xs' : 'text-neutral-500'}`}
          >
            Mini-Player
          </button>
        </div>
      </div>

      {expanded ? (
        <div
          className="max-w-md rounded-3xl p-5 space-y-4 border border-black/10 dark:border-white/10 shadow-md m3-spring"
          style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
        >
          <div className="flex items-center gap-4">
            <img
              src="/src/assets/images/m3_album_artwork_1797510072330.jpg"
              alt="Album artwork"
              className="w-20 h-20 rounded-2xl object-cover shrink-0 shadow-sm"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-mono uppercase opacity-70">Now Playing</div>
              <div className="font-display text-lg font-bold truncate">Harmonic Drift</div>
              <div className="text-xs opacity-80 truncate">Tonal Studies LP</div>
            </div>
            <button
              type="button"
              aria-label={liked ? 'Unlike track' : 'Like track'}
              onClick={() => setLiked((v) => !v)}
              className="m3-spring-fast m3-spring-press p-2 rounded-full cursor-pointer"
              style={{ color: liked ? scheme.primary : scheme.onSecondaryContainer }}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="space-y-1">
            <input
              type="range"
              aria-label="Track playback position"
              min={0}
              max={100}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              className="w-full cursor-pointer"
              style={{ accentColor: scheme.primary }}
            />
            <div className="flex justify-between text-[10px] font-mono tabular-nums opacity-75">
              <span>{Math.floor((position * 2.2) / 60)}:{String(Math.floor((position * 2.2) % 60)).padStart(2, '0')}</span>
              <span>3:40</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-5">
            <button
              type="button"
              aria-label="Previous track"
              onClick={() => onTriggerSnackbar('Previous track')}
              className="m3-spring-fast m3-spring-press p-2 rounded-full cursor-pointer"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label={playing ? 'Pause track' : 'Play track'}
              onClick={() => setPlaying((p) => !p)}
              className="m3-spring m3-spring-press w-14 h-14 flex items-center justify-center shadow-md cursor-pointer"
              style={{
                backgroundColor: scheme.primary,
                color: scheme.onPrimary,
                borderRadius: playing ? '18px' : '9999px',
              }}
            >
              {playing ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={() => onTriggerSnackbar('Next track')}
              className="m3-spring-fast m3-spring-press p-2 rounded-full cursor-pointer"
            >
              <SkipForward className="w-5 h-5" />
            </button>
          </div>
        </div>
      ) : (
        <div
          className="max-w-md rounded-2xl p-3 flex items-center gap-3 border border-black/10 dark:border-white/10 m3-spring"
          style={{ backgroundColor: scheme.secondaryContainer, color: scheme.onSecondaryContainer }}
        >
          <img
            src="/src/assets/images/m3_album_artwork_1797510072330.jpg"
            alt="Album artwork"
            className="w-11 h-11 rounded-xl object-cover shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold truncate">Harmonic Drift</div>
            <div className="w-full h-1 rounded-full bg-black/15 mt-1.5 overflow-hidden">
              <div className="h-full rounded-full m3-spring" style={{ width: `${position}%`, backgroundColor: scheme.primary }} />
            </div>
          </div>
          <button
            type="button"
            aria-label={playing ? 'Pause mini-player' : 'Play mini-player'}
            onClick={() => setPlaying((p) => !p)}
            className="m3-spring-fast m3-spring-press w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          </button>
        </div>
      )}
    </section>
  );
}
