import { useMemo, useState } from 'react';
import { Check, ChevronDown, Copy, Maximize2 } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface ExpandableCardMorphSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

const CARDS = [
  {
    id: 'c1',
    title: 'Adaptive Surface Elevation',
    subtitle: 'Tonal layers 0–5 synced to seed',
    detail:
      'Material 3 swaps heavy drop shadows for subtle primary-tinted surface containers. Expanding this card animates height, corner radius, and padding with spring physics.',
    metric: '16dp → 24dp radius',
  },
  {
    id: 'c2',
    title: 'Expressive Spring Spec',
    subtitle: 'Damping 0.6 · Stiffness 380f',
    detail:
      'Use spring(dampingRatio = Spring.DampingRatioLowBouncy, stiffness = Spring.StiffnessMediumLow) inside Modifier.animateContentSize() for lively, interruptible cards.',
    metric: '360ms settle',
  },
  {
    id: 'c3',
    title: 'Gesture-Driven Dismiss',
    subtitle: 'Interruptible pointer velocity',
    detail:
      'Because Compose springs conserve velocity on interruption, rapidly tapping cards mid-transition smoothly reverses direction without snapping.',
    metric: '60/120fps ready',
  },
];

export function ExpandableCardMorphSection({
  scheme,
  onTriggerSnackbar,
}: ExpandableCardMorphSectionProps) {
  const [expandedId, setExpandedId] = useState<string>('c1');
  const [copied, setCopied] = useState(false);

  const composeCode = useMemo(() => {
    return `@Composable
fun ExpandableSpringCard(
    title: String,
    details: String,
    expanded: Boolean,
    onToggle: () -> Unit,
) {
    val cornerRadius by animateDpAsState(
        targetValue = if (expanded) 24.dp else 14.dp,
        animationSpec = spring(dampingRatio = 0.65f, stiffness = Spring.StiffnessMediumLow),
        label = "cardCorner"
    )
    Surface(
        onClick = onToggle,
        shape = RoundedCornerShape(cornerRadius),
        color = if (expanded) MaterialTheme.colorScheme.primaryContainer
        else MaterialTheme.colorScheme.surfaceContainerLow,
        modifier = Modifier
            .fillMaxWidth()
            .animateContentSize(
                animationSpec = spring(
                    dampingRatio = Spring.DampingRatioLowBouncy,
                    stiffness = Spring.StiffnessMediumLow
                )
            )
    ) {
        Column(Modifier.padding(16.dp)) {
            Text(title, style = MaterialTheme.typography.titleSmall)
            if (expanded) {
                Spacer(Modifier.height(8.dp))
                Text(details, style = MaterialTheme.typography.bodySmall)
            }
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
    onTriggerSnackbar('Copied Compose animateContentSize card snippet');
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Maximize2 className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Expandable Card Morph Playground
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Tap compact cards to expand smoothly with spring physics and copy the matching <span className="font-mono">animateContentSize</span> Compose code.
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
        <div className="lg:col-span-6 space-y-2.5">
          {CARDS.map((card) => {
            const open = expandedId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                aria-expanded={open}
                onClick={() => setExpandedId(open ? '' : card.id)}
                className="m3-spring w-full text-left border border-black/10 dark:border-white/10 cursor-pointer overflow-hidden"
                style={{
                  borderRadius: open ? '24px' : '14px',
                  padding: open ? '18px' : '13px 16px',
                  backgroundColor: open ? scheme.primaryContainer : scheme.surfaceContainerLow,
                  color: open ? scheme.onPrimaryContainer : scheme.onSurface,
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{card.title}</div>
                    <div className="text-[11px] opacity-75 truncate">{card.subtitle}</div>
                  </div>
                  <ChevronDown
                    className="w-4 h-4 shrink-0 m3-spring"
                    style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
                  />
                </div>
                {open && (
                  <div className="pt-3 mt-3 border-t border-black/10 dark:border-white/10 space-y-2">
                    <p className="text-[11px] leading-relaxed opacity-90">{card.detail}</p>
                    <span
                      className="inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold"
                      style={{
                        backgroundColor: scheme.primary,
                        color: scheme.onPrimary,
                      }}
                    >
                      {card.metric}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-72">
          <code>{composeCode}</code>
        </pre>
      </div>
    </section>
  );
}
