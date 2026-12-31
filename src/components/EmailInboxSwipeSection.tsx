import { useMemo, useState } from 'react';
import {
  Archive,
  Check,
  CheckCheck,
  Clock,
  Copy,
  Mail,
  RotateCcw,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface EmailInboxSwipeSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

interface InboxThread {
  id: string;
  sender: string;
  initials: string;
  subject: string;
  snippet: string;
  time: string;
  unread: boolean;
  starred: boolean;
  tone: 'primary' | 'secondary' | 'tertiary';
}

const INITIAL_THREADS: InboxThread[] = [
  {
    id: 't1',
    sender: 'Design Systems',
    initials: 'DS',
    subject: 'Expressive spring tokens ready for Q2',
    snippet: 'Updated damping ratios and corner morph durations for Compose Material 3...',
    time: '9:42 AM',
    unread: true,
    starred: true,
    tone: 'primary',
  },
  {
    id: 't2',
    sender: 'Maya Chen',
    initials: 'MC',
    subject: 'Dynamic palette review on Pixel 9',
    snippet: 'AMOLED dark surfaces passed AA contrast checks across all dialogs and sheets.',
    time: '8:15 AM',
    unread: true,
    starred: false,
    tone: 'secondary',
  },
  {
    id: 't3',
    sender: 'Play Console',
    initials: 'PC',
    subject: 'Adaptive icon foreground verified',
    snippet: 'Monochrome and themed launcher layers look crisp inside the 66dp safe zone.',
    time: 'Yesterday',
    unread: false,
    starred: false,
    tone: 'tertiary',
  },
  {
    id: 't4',
    sender: 'Noah Patel',
    initials: 'NP',
    subject: 'Glance widget spacing tweaks',
    snippet: 'Tightened vertical padding on the 4x2 weather & agenda bundle for compact screens.',
    time: 'Mon',
    unread: false,
    starred: true,
    tone: 'primary',
  },
];

export function EmailInboxSwipeSection({
  scheme,
  onTriggerSnackbar,
}: EmailInboxSwipeSectionProps) {
  const [threads, setThreads] = useState<InboxThread[]>(INITIAL_THREADS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [swipedId, setSwipedId] = useState<string | null>('t1');
  const [archivedCount, setArchivedCount] = useState(0);
  const [copied, setCopied] = useState(false);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleStar = (id: string) => {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, starred: !t.starred } : t)),
    );
  };

  const handleSwipeAction = (id: string, action: 'archive' | 'snooze') => {
    setThreads((prev) => prev.filter((t) => t.id !== id));
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setSwipedId(null);
    setArchivedCount((c) => c + 1);
    onTriggerSnackbar(
      action === 'archive' ? 'Thread archived' : 'Thread snoozed until tomorrow',
    );
  };

  const handleBulkAction = (action: 'read' | 'archive' | 'delete') => {
    if (selectedIds.length === 0) return;
    if (action === 'read') {
      setThreads((prev) =>
        prev.map((t) =>
          selectedIds.includes(t.id) ? { ...t, unread: false } : t,
        ),
      );
      onTriggerSnackbar(`Marked ${selectedIds.length} as read`);
    } else {
      setThreads((prev) => prev.filter((t) => !selectedIds.includes(t.id)));
      setArchivedCount((c) => c + selectedIds.length);
      onTriggerSnackbar(
        action === 'archive'
          ? `Archived ${selectedIds.length} threads`
          : `Moved ${selectedIds.length} threads to trash`,
      );
    }
    setSelectedIds([]);
  };

  const handleReset = () => {
    setThreads(INITIAL_THREADS);
    setSelectedIds([]);
    setSwipedId('t1');
    setArchivedCount(0);
    onTriggerSnackbar('Inbox sample threads restored');
  };

  const composeSnippet = useMemo(() => {
    return `@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SwipeableEmailRow(
    sender: String,
    subject: String,
    unread: Boolean,
    onArchive: () -> Unit,
    onSnooze: () -> Unit,
) {
    val dismissState = rememberSwipeToDismissBoxState(
        confirmValueChange = { value ->
            when (value) {
                SwipeToDismissBoxValue.StartToEnd -> { onArchive(); true }
                SwipeToDismissBoxValue.EndToStart -> { onSnooze(); true }
                else -> false
            }
        }
    )

    SwipeToDismissBox(
        state = dismissState,
        backgroundContent = {
            val isArchive = dismissState.dismissDirection == SwipeToDismissBoxValue.StartToEnd
            Box(
                Modifier.fillMaxSize().background(
                    if (isArchive) MaterialTheme.colorScheme.primaryContainer
                    else MaterialTheme.colorScheme.tertiaryContainer
                ).padding(horizontal = 20.dp),
                contentAlignment = if (isArchive) Alignment.CenterStart else Alignment.CenterEnd
            ) {
                Icon(
                    imageVector = if (isArchive) Icons.Rounded.Archive else Icons.Rounded.Snooze,
                    contentDescription = null,
                )
            }
        }
    ) {
        ListItem(
            headlineContent = {
                Text(sender, fontWeight = if (unread) FontWeight.Bold else FontWeight.Medium)
            },
            supportingContent = { Text(subject, maxLines = 1) },
            colors = ListItemDefaults.colors(
                containerColor = if (unread) MaterialTheme.colorScheme.surfaceContainerLow
                else MaterialTheme.colorScheme.surface
            )
        )
    }
}`;
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeSnippet);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    onTriggerSnackbar('Copied Compose SwipeToDismissBox snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  const getAvatarColors = (tone: InboxThread['tone']) => {
    if (tone === 'secondary') {
      return { bg: scheme.secondaryContainer, fg: scheme.onSecondaryContainer };
    }
    if (tone === 'tertiary') {
      return { bg: scheme.tertiaryContainer, fg: scheme.onTertiaryContainer };
    }
    return { bg: scheme.primaryContainer, fg: scheme.onPrimaryContainer };
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Email Inbox &amp; Swipe Actions Kit
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Preview Gmail-style unread emphasis, multi-select contextual top bars, and <span className="font-mono">SwipeToDismissBox</span> reveals.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="m3-spring-fast m3-spring-press inline-flex items-center gap-1 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset ({archivedCount})
          </button>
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className="lg:col-span-6 rounded-2xl border border-black/10 dark:border-white/10 overflow-hidden"
          style={{ backgroundColor: scheme.surface, color: scheme.onSurface }}
        >
          {/* Contextual Multi-Select Bar */}
          <div
            className="px-4 h-12 flex items-center justify-between gap-2 m3-spring"
            style={{
              backgroundColor:
                selectedIds.length > 0
                  ? scheme.primaryContainer
                  : scheme.surfaceContainerHigh,
              color:
                selectedIds.length > 0
                  ? scheme.onPrimaryContainer
                  : scheme.onSurface,
            }}
          >
            {selectedIds.length > 0 ? (
              <>
                <div className="flex items-center gap-2.5 text-xs font-semibold">
                  <button
                    type="button"
                    aria-label="Clear selected emails"
                    onClick={() => setSelectedIds([])}
                    className="p-1 rounded-full hover:bg-black/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <span>{selectedIds.length} selected</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Mark selected as read"
                    onClick={() => handleBulkAction('read')}
                    className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
                  >
                    <CheckCheck className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Archive selected emails"
                    onClick={() => handleBulkAction('archive')}
                    className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete selected emails"
                    onClick={() => handleBulkAction('delete')}
                    className="p-1.5 rounded-full hover:bg-black/10 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <>
                <span className="text-xs font-semibold">Primary Inbox</span>
                <span className="text-[11px] font-mono opacity-75">
                  Tap avatar to select · row to swipe
                </span>
              </>
            )}
          </div>

          <div className="divide-y divide-black/10 dark:divide-white/10">
            {threads.map((thread) => {
              const selected = selectedIds.includes(thread.id);
              const revealed = swipedId === thread.id;
              const avatar = getAvatarColors(thread.tone);
              return (
                <div key={thread.id} className="relative overflow-hidden">
                  {/* Swipe Reveal Layer */}
                  <div className="absolute inset-0 flex items-center justify-between px-4">
                    <button
                      type="button"
                      onClick={() => handleSwipeAction(thread.id, 'archive')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer"
                      style={{
                        backgroundColor: scheme.primaryContainer,
                        color: scheme.onPrimaryContainer,
                      }}
                    >
                      <Archive className="w-3.5 h-3.5" />
                      Archive
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwipeAction(thread.id, 'snooze')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer"
                      style={{
                        backgroundColor: scheme.tertiaryContainer,
                        color: scheme.onTertiaryContainer,
                      }}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      Snooze
                    </button>
                  </div>

                  {/* Foreground Thread Row */}
                  <div
                    className="relative flex items-start gap-3 px-4 py-3 m3-spring cursor-pointer"
                    style={{
                      backgroundColor: selected
                        ? scheme.secondaryContainer
                        : thread.unread
                          ? scheme.surfaceContainerLow
                          : scheme.surface,
                      color: selected ? scheme.onSecondaryContainer : scheme.onSurface,
                      transform: revealed ? 'translateX(84px)' : 'translateX(0px)',
                    }}
                    onClick={() => setSwipedId(revealed ? null : thread.id)}
                  >
                    <button
                      type="button"
                      aria-label={`Select email from ${thread.sender}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelect(thread.id);
                      }}
                      className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-xs font-bold m3-spring-fast cursor-pointer"
                      style={{
                        backgroundColor: selected ? scheme.primary : avatar.bg,
                        color: selected ? scheme.onPrimary : avatar.fg,
                      }}
                    >
                      {selected ? <Check className="w-4 h-4" /> : thread.initials}
                    </button>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs truncate ${thread.unread ? 'font-bold' : 'font-medium opacity-85'}`}
                        >
                          {thread.sender}
                        </span>
                        <span
                          className={`text-[10px] font-mono shrink-0 ${thread.unread ? 'font-bold' : 'opacity-65'}`}
                          style={thread.unread ? { color: scheme.primary } : undefined}
                        >
                          {thread.time}
                        </span>
                      </div>
                      <div
                        className={`text-xs truncate ${thread.unread ? 'font-semibold' : 'opacity-80'}`}
                      >
                        {thread.subject}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] opacity-65 truncate">
                          {thread.snippet}
                        </span>
                        <button
                          type="button"
                          aria-label={`Star email from ${thread.sender}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStar(thread.id);
                          }}
                          className="shrink-0 p-0.5 cursor-pointer"
                          style={{
                            color: thread.starred ? scheme.primary : scheme.onSurfaceVariant,
                          }}
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${thread.starred ? 'fill-current' : ''}`}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {threads.length === 0 && (
              <div className="p-6 text-center text-xs opacity-70">
                Inbox zero! Click Reset to restore sample threads.
              </div>
            )}
          </div>
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-72">
          <code>{composeSnippet}</code>
        </pre>
      </div>
    </section>
  );
}
