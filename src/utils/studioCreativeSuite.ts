import { normalizeHex } from './m3Color';

/* -------------------------------------------------------------------------- */
/* 1. Clipboard / CSS / Coolors / Tailwind Palette Importer                   */
/* -------------------------------------------------------------------------- */

export function extractHexColorsFromAnyText(input: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  const pushHex = (raw: string) => {
    const normalized = normalizeHex(raw);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      out.push(normalized);
    }
  };

  // Coolors URL support: https://coolors.co/264653-2a9d8f-e9c46a-f4a261-e76f51
  const coolorsMatch = input.match(/coolors\.co\/(?:palette\/)?([0-9a-fA-F]{6}(?:-[0-9a-fA-F]{6})+)/);
  if (coolorsMatch) {
    for (const part of coolorsMatch[1].split('-')) {
      pushHex(`#${part}`);
    }
  }

  // Standard #RRGGBB or #RGB tokens
  const hashMatches = input.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g);
  if (hashMatches) {
    for (const h of hashMatches) pushHex(h);
  }

  // Bare 6-char hex tokens separated by spaces/commas/hyphens when nothing else found
  if (out.length === 0) {
    const bareMatches = input.match(/\b[0-9a-fA-F]{6}\b/g);
    if (bareMatches) {
      for (const h of bareMatches) pushHex(`#${h}`);
    }
  }

  return out.slice(0, 12);
}

/* -------------------------------------------------------------------------- */
/* 2. Time-of-Day (Circadian) Theme Scheduler                                 */
/* -------------------------------------------------------------------------- */

export interface CircadianSlot {
  id: 'morning' | 'afternoon' | 'evening' | 'night';
  label: string;
  startMinutes: number; // 0..1439
  seedHex: string;
  isDark: boolean;
  amoledBlack: boolean;
}

export const DEFAULT_CIRCADIAN_SLOTS: CircadianSlot[] = [
  { id: 'morning', label: 'Morning', startMinutes: 420, seedHex: '#825500', isDark: false, amoledBlack: false },
  { id: 'afternoon', label: 'Afternoon', startMinutes: 780, seedHex: '#0061A4', isDark: false, amoledBlack: false },
  { id: 'evening', label: 'Evening', startMinutes: 1110, seedHex: '#9C4146', isDark: true, amoledBlack: false },
  { id: 'night', label: 'Night', startMinutes: 1320, seedHex: '#6750A4', isDark: true, amoledBlack: true },
];

export function resolveCircadianSlotForMinutes(
  minutesOfDay: number,
  slots: CircadianSlot[] = DEFAULT_CIRCADIAN_SLOTS,
): CircadianSlot {
  const safeMin = ((Math.round(minutesOfDay) % 1440) + 1440) % 1440;
  const sorted = [...slots].sort((a, b) => a.startMinutes - b.startMinutes);
  let active = sorted[sorted.length - 1];
  for (const slot of sorted) {
    if (safeMin >= slot.startMinutes) active = slot;
  }
  return active;
}

export function formatMinutesClock(minutesOfDay: number): string {
  const safeMin = ((Math.round(minutesOfDay) % 1440) + 1440) % 1440;
  const h = Math.floor(safeMin / 60);
  const m = safeMin % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function generateCircadianWorkManagerKt(
  slots: CircadianSlot[],
  packageName = 'com.studio.m3.app',
): string {
  const pkg = packageName.replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  const sorted = [...slots].sort((a, b) => a.startMinutes - b.startMinutes);
  const branches = sorted
    .map(
      (s) =>
        `        in ${s.startMinutes}..${Math.min(1439, s.startMinutes + 299)} -> ThemeSlot("${s.label}", "${s.seedHex}", isDark = ${s.isDark}, amoled = ${s.amoledBlack})`,
    )
    .join('\n');

  return `package ${pkg}.theme

import java.time.LocalTime

data class ThemeSlot(val label: String, val seedHex: String, val isDark: Boolean, val amoled: Boolean)

fun resolveCircadianTheme(now: LocalTime = LocalTime.now()): ThemeSlot {
    val minutes = now.hour * 60 + now.minute
    return when (minutes) {
${branches}
        else -> ThemeSlot("${sorted[sorted.length - 1].label}", "${sorted[sorted.length - 1].seedHex}", isDark = ${sorted[sorted.length - 1].isDark}, amoled = ${sorted[sorted.length - 1].amoledBlack})
    }
}`;
}

/* -------------------------------------------------------------------------- */
/* 3. UI Sound & Chime Designer (Web Audio + Pure PCM WAV Encoder)            */
/* -------------------------------------------------------------------------- */

export type SoundMoodId = 'minimal' | 'warm' | 'playful' | 'glass';
export type SoundCueId = 'tap' | 'toggle' | 'success' | 'notify';

export const SOUND_MOODS: { id: SoundMoodId; label: string; baseFreq: number; decay: number }[] = [
  { id: 'minimal', label: 'Crisp Minimal', baseFreq: 520, decay: 18 },
  { id: 'warm', label: 'Warm Analog', baseFreq: 340, decay: 11 },
  { id: 'playful', label: 'Playful Marimba', baseFreq: 440, decay: 14 },
  { id: 'glass', label: 'Glass Chime', baseFreq: 760, decay: 8.5 },
];

export const SOUND_CUES: { id: SoundCueId; label: string; durationSec: number }[] = [
  { id: 'tap', label: 'Tap', durationSec: 0.08 },
  { id: 'toggle', label: 'Toggle', durationSec: 0.14 },
  { id: 'success', label: 'Success', durationSec: 0.34 },
  { id: 'notify', label: 'Notification', durationSec: 0.42 },
];

export function synthesizeUiCueSamples(
  cue: SoundCueId,
  moodId: SoundMoodId,
  sampleRate = 22050,
): Float32Array {
  const mood = SOUND_MOODS.find((m) => m.id === moodId) ?? SOUND_MOODS[0];
  const meta = SOUND_CUES.find((c) => c.id === cue) ?? SOUND_CUES[0];
  const length = Math.max(1, Math.round(meta.durationSec * sampleRate));
  const out = new Float32Array(length);

  const notes: { start: number; freqMult: number; gain: number }[] =
    cue === 'tap'
      ? [{ start: 0, freqMult: 1, gain: 0.45 }]
      : cue === 'toggle'
        ? [
            { start: 0, freqMult: 0.9, gain: 0.38 },
            { start: 0.06, freqMult: 1.25, gain: 0.36 },
          ]
        : cue === 'success'
          ? [
              { start: 0, freqMult: 1, gain: 0.34 },
              { start: 0.09, freqMult: 1.25, gain: 0.32 },
              { start: 0.18, freqMult: 1.5, gain: 0.3 },
            ]
          : [
              { start: 0, freqMult: 1.15, gain: 0.32 },
              { start: 0.12, freqMult: 1.5, gain: 0.3 },
            ];

  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    let sum = 0;
    for (const n of notes) {
      if (t < n.start) continue;
      const lt = t - n.start;
      const env = Math.min(1, lt * 120) * Math.exp(-lt * mood.decay);
      const freq = mood.baseFreq * n.freqMult;
      const fundamental = Math.sin(2 * Math.PI * freq * lt);
      const harmonic =
        moodId === 'glass'
          ? 0.25 * Math.sin(2 * Math.PI * freq * 2.0 * lt)
          : moodId === 'warm'
            ? 0.18 * Math.sin(2 * Math.PI * freq * 1.5 * lt)
            : 0;
      sum += (fundamental + harmonic) * env * n.gain;
    }
    out[i] = Math.max(-1, Math.min(1, sum));
  }
  return out;
}

export function encodeMonoWavBytes(samples: Float32Array, sampleRate = 22050): Uint8Array {
  const numBytes = samples.length * 2;
  const buffer = new ArrayBuffer(44 + numBytes);
  const view = new DataView(buffer);

  const writeStr = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // 16-bit
  writeStr(36, 'data');
  view.setUint32(40, numBytes, true);

  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(buffer);
}

export function generateSoundPoolKotlinCode(moodId: SoundMoodId): string {
  return `import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool

// Sound mood pack: ${moodId} (drop exported .wav files into res/raw/)
class StudioUiSounds(context: Context) {
    private val pool = SoundPool.Builder()
        .setMaxStreams(4)
        .setAudioAttributes(
            AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()
        ).build()

    val tapId = pool.load(context, R.raw.ui_tap, 1)
    val toggleId = pool.load(context, R.raw.ui_toggle, 1)
    val successId = pool.load(context, R.raw.ui_success, 1)
    val notifyId = pool.load(context, R.raw.ui_notify, 1)

    fun play(soundId: Int) = pool.play(soundId, 0.7f, 0.7f, 1, 0, 1f)
    fun release() = pool.release()
}`;
}

/* -------------------------------------------------------------------------- */
/* 4. Homescreen Setup Planner                                                */
/* -------------------------------------------------------------------------- */

export interface HomescreenAppItem {
  id: string;
  label: string;
  glyph: string;
}

export const DEFAULT_HOMESCREEN_APPS: HomescreenAppItem[] = [
  { id: 'phone', label: 'Phone', glyph: 'Ph' },
  { id: 'messages', label: 'Messages', glyph: 'Ms' },
  { id: 'camera', label: 'Camera', glyph: 'Ca' },
  { id: 'gallery', label: 'Gallery', glyph: 'Ga' },
  { id: 'music', label: 'Music', glyph: 'Mu' },
  { id: 'notes', label: 'Notes', glyph: 'No' },
  { id: 'calendar', label: 'Calendar', glyph: 'Cl' },
  { id: 'maps', label: 'Maps', glyph: 'Mp' },
];

export function buildHomescreenSetupJson(config: {
  gridColumns: 4 | 5;
  showClockWidget: boolean;
  showSearchBar: boolean;
  wallpaperStyle: string;
  seedHex: string;
  apps: HomescreenAppItem[];
}): string {
  return JSON.stringify(
    {
      format: 'compose-m3-studio.homescreen-setup',
      version: 1,
      ...config,
    },
    null,
    2,
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Rich Notification & Live Progress Designer                              */
/* -------------------------------------------------------------------------- */

export type NotificationTemplateId = 'message' | 'media' | 'progress';

export function generateNotificationCompatKt(opts: {
  template: NotificationTemplateId;
  title: string;
  body: string;
  progress: number;
  accentHex: string;
  packageName?: string;
}): string {
  const pkg = (opts.packageName || 'com.studio.m3.app').replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  const colorInt = `0xFF${(normalizeHex(opts.accentHex) ?? '#6750A4').replace('#', '')}.toInt()`;

  const extra =
    opts.template === 'progress'
      ? `    .setProgress(100, ${Math.max(0, Math.min(100, Math.round(opts.progress)))}, false)
    .setOngoing(true)`
      : opts.template === 'media'
        ? `    .setStyle(androidx.media.app.NotificationCompat.MediaStyle())`
        : `    .setPriority(NotificationCompat.PRIORITY_HIGH)`;

  return `package ${pkg}.notifications

import android.content.Context
import androidx.core.app.NotificationCompat

fun buildStudioNotification(context: Context, channelId: String) =
    NotificationCompat.Builder(context, channelId)
        .setSmallIcon(R.drawable.ic_stat_studio)
        .setContentTitle("${opts.title.replace(/"/g, '\\"')}")
        .setContentText("${opts.body.replace(/"/g, '\\"')}")
        .setColor(${colorInt})
${extra}
        .setAutoCancel(true)
        .build()`;
}

/* -------------------------------------------------------------------------- */
/* 6. Quick Settings Tile & Lock-Screen Shortcut Builder                      */
/* -------------------------------------------------------------------------- */

export interface QsTilePreset {
  id: string;
  label: string;
  subtitle: string;
  iconKey: 'moon' | 'bolt' | 'wifi' | 'shield' | 'palette' | 'timer';
  active: boolean;
}

export const QS_TILE_PRESETS: QsTilePreset[] = [
  { id: 'focus', label: 'Focus Mode', subtitle: 'On', iconKey: 'moon', active: true },
  { id: 'boost', label: 'Perf Boost', subtitle: 'Off', iconKey: 'bolt', active: false },
  { id: 'theme', label: 'Auto Theme', subtitle: 'Active', iconKey: 'palette', active: true },
  { id: 'guard', label: 'Privacy Guard', subtitle: 'Ready', iconKey: 'shield', active: false },
];

export function generateTileServiceKt(tile: QsTilePreset, packageName = 'com.studio.m3.app'): string {
  const pkg = packageName.replace(/[^a-zA-Z0-9._]/g, '') || 'com.studio.m3.app';
  const className = `${tile.label.replace(/[^a-zA-Z0-9]/g, '') || 'Studio'}TileService`;
  return `package ${pkg}.tiles

import android.service.quicksettings.Tile
import android.service.quicksettings.TileService

class ${className} : TileService() {
    override fun onStartListening() {
        qsTile?.apply {
            label = "${tile.label.replace(/"/g, '\\"')}"
            state = if (${tile.active}) Tile.STATE_ACTIVE else Tile.STATE_INACTIVE
            updateTile()
        }
    }

    override fun onClick() {
        qsTile?.apply {
            state = if (state == Tile.STATE_ACTIVE) Tile.STATE_INACTIVE else Tile.STATE_ACTIVE
            subtitle = if (state == Tile.STATE_ACTIVE) "On" else "Off"
            updateTile()
        }
    }
}`;
}
