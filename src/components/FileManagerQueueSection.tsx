import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  FileArchive,
  Folder,
  HardDrive,
  Pause,
  Play,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface FileManagerQueueSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

interface UploadItem {
  id: string;
  name: string;
  size: string;
  progress: number;
  status: 'uploading' | 'paused' | 'done';
}

const INITIAL_UPLOADS: UploadItem[] = [
  { id: 'u1', name: 'material_theme_v4.zip', size: '18.4 MB', progress: 72, status: 'uploading' },
  { id: 'u2', name: 'adaptive_icons_hdpi.tar', size: '6.2 MB', progress: 40, status: 'paused' },
  { id: 'u3', name: 'tokens_release_notes.pdf', size: '1.1 MB', progress: 100, status: 'done' },
];

export function FileManagerQueueSection({
  scheme,
  onTriggerSnackbar,
}: FileManagerQueueSectionProps) {
  const [uploads, setUploads] = useState<UploadItem[]>(INITIAL_UPLOADS);
  const [copied, setCopied] = useState(false);

  const togglePause = (id: string) => {
    setUploads((prev) =>
      prev.map((item) => {
        if (item.id !== id || item.status === 'done') return item;
        const nextStatus = item.status === 'uploading' ? 'paused' : 'uploading';
        const nextProgress =
          nextStatus === 'uploading' ? Math.min(100, item.progress + 14) : item.progress;
        return {
          ...item,
          progress: nextProgress,
          status: nextProgress >= 100 ? 'done' : nextStatus,
        };
      }),
    );
  };

  const composeCode = useMemo(() => {
    return `@Composable
fun StorageBreakdownBar(
    segments: List<Pair<Float, Color>>,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .height(12.dp)
            .clip(CircleShape)
            .background(MaterialTheme.colorScheme.surfaceContainerHighest),
        horizontalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        segments.forEach { (weight, color) ->
            Box(
                Modifier
                    .weight(weight.coerceAtLeast(0.01f))
                    .fillMaxHeight()
                    .background(color)
            )
        }
    }
}`;
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // ignore
    }
    setCopied(true);
    onTriggerSnackbar('Copied Compose storage & upload queue snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              File Manager &amp; Upload Queue
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Multi-segment storage usage bar, themed folder rows, and interactive active/paused/completed upload progress.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-3 h-8 text-xs font-semibold rounded-lg cursor-pointer"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          Copy
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className="lg:col-span-6 p-4 rounded-2xl border border-black/10 dark:border-white/10 space-y-4"
          style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
        >
          {/* Storage Breakdown Card */}
          <div
            className="p-3.5 rounded-xl space-y-2.5"
            style={{ backgroundColor: scheme.surfaceContainerLowest }}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold">Studio Cloud Storage</span>
              <span className="font-mono tabular-nums opacity-75">82 / 128 GB</span>
            </div>
            <div
              className="h-3 rounded-full overflow-hidden flex gap-0.5"
              style={{ backgroundColor: scheme.surfaceContainerHighest }}
            >
              <div className="h-full" style={{ width: '34%', backgroundColor: scheme.primary }} />
              <div className="h-full" style={{ width: '18%', backgroundColor: scheme.secondary }} />
              <div className="h-full" style={{ width: '12%', backgroundColor: scheme.tertiary }} />
            </div>
            <div className="flex flex-wrap gap-3 text-[10px] opacity-80">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: scheme.primary }} />
                Assets (44 GB)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: scheme.secondary }} />
                APKs (23 GB)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: scheme.tertiary }} />
                Fonts (15 GB)
              </span>
            </div>
          </div>

          {/* Folder Quick Rows */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { name: 'Compose Themes', count: '14 files' },
              { name: 'Icon Exports', count: '38 files' },
            ].map((folder) => (
              <div
                key={folder.name}
                className="p-2.5 rounded-xl flex items-center gap-2.5"
                style={{
                  backgroundColor: scheme.secondaryContainer,
                  color: scheme.onSecondaryContainer,
                }}
              >
                <Folder className="w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{folder.name}</div>
                  <div className="text-[10px] opacity-75">{folder.count}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Upload Queue */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold opacity-75">Transfer Queue</div>
            {uploads.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl space-y-2"
                style={{ backgroundColor: scheme.surfaceContainerLowest }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileArchive className="w-4 h-4 shrink-0" style={{ color: scheme.primary }} />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.name}</div>
                      <div className="text-[10px] font-mono opacity-65">
                        {item.size} · {item.status} ({item.progress}%)
                      </div>
                    </div>
                  </div>
                  {item.status === 'done' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: scheme.primary }} />
                  ) : (
                    <button
                      type="button"
                      aria-label={`${item.status === 'uploading' ? 'Pause' : 'Resume'} ${item.name}`}
                      onClick={() => togglePause(item.id)}
                      className="m3-spring-fast w-7 h-7 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
                      style={{
                        backgroundColor: scheme.primaryContainer,
                        color: scheme.onPrimaryContainer,
                      }}
                    >
                      {item.status === 'uploading' ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                    </button>
                  )}
                </div>
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: scheme.surfaceContainerHighest }}
                >
                  <div
                    className="h-full rounded-full m3-spring"
                    style={{
                      width: `${item.progress}%`,
                      backgroundColor:
                        item.status === 'paused' ? scheme.tertiary : scheme.primary,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-80">
          <code>{composeCode}</code>
        </pre>
      </div>
    </section>
  );
}
