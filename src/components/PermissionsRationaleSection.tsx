import { useMemo, useState } from 'react';
import { Bell, Camera, Check, Copy, MapPin, Mic, ShieldCheck } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface PermissionsRationaleSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

type PermissionId = 'camera' | 'location' | 'mic' | 'notifications';

const PERMISSIONS: {
  id: PermissionId;
  label: string;
  manifest: string;
  title: string;
  body: string;
  icon: typeof Camera;
}[] = [
  {
    id: 'camera',
    label: 'Camera',
    manifest: 'Manifest.permission.CAMERA',
    title: 'Scan QR codes & capture photos',
    body: 'Allow camera access only while the app is open to preview themes and scan share codes.',
    icon: Camera,
  },
  {
    id: 'location',
    label: 'Location',
    manifest: 'Manifest.permission.ACCESS_FINE_LOCATION',
    title: 'Show local weather & sunrise palette',
    body: 'Your approximate location powers automatic sunrise/sunset dynamic tinting.',
    icon: MapPin,
  },
  {
    id: 'mic',
    label: 'Microphone',
    manifest: 'Manifest.permission.RECORD_AUDIO',
    title: 'Record voice notes & waveforms',
    body: 'Audio stays on your device unless you choose to export or share a clip.',
    icon: Mic,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    manifest: 'Manifest.permission.POST_NOTIFICATIONS',
    title: 'Deliver live progress & reminders',
    body: 'Stay notified when builds finish, uploads complete, or scheduled events begin.',
    icon: Bell,
  },
];

export function PermissionsRationaleSection({
  scheme,
  onTriggerSnackbar,
}: PermissionsRationaleSectionProps) {
  const [selected, setSelected] = useState<PermissionId>('camera');
  const [decision, setDecision] = useState<'none' | 'granted' | 'denied'>('none');
  const [copied, setCopied] = useState(false);

  const active = PERMISSIONS.find((p) => p.id === selected) ?? PERMISSIONS[0];
  const Icon = active.icon;

  const composeCode = useMemo(() => {
    return `@Composable
fun ${active.label}PermissionButton(onGranted: () -> Unit) {
    val launcher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission(),
        onResult = { granted -> if (granted) onGranted() }
    )

    FilledTonalButton(
        onClick = { launcher.launch(${active.manifest}) }
    ) {
        Text("Allow ${active.label}")
    }
}`;
  }, [active]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composeCode);
    } catch {
      // ignore
    }
    setCopied(true);
    onTriggerSnackbar(`Copied ${active.label} launcher snippet`);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Permissions &amp; Rationale Dialog Kit
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Preview Android runtime permission prompts for Camera, Location, Mic, and Notifications with copyable Compose launcher code.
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

      <div className="flex flex-wrap gap-1.5">
        {PERMISSIONS.map((perm) => {
          const isSel = perm.id === selected;
          const PermIcon = perm.icon;
          return (
            <button
              key={perm.id}
              type="button"
              onClick={() => {
                setSelected(perm.id);
                setDecision('none');
              }}
              className="m3-spring-fast inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer"
              style={{
                backgroundColor: isSel ? scheme.primaryContainer : 'transparent',
                color: isSel ? scheme.onPrimaryContainer : undefined,
                borderColor: isSel ? 'transparent' : 'rgba(128,128,128,0.25)',
              }}
            >
              <PermIcon className="w-3.5 h-3.5" />
              {perm.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className="lg:col-span-6 p-6 rounded-2xl flex items-center justify-center border border-black/10 dark:border-white/10"
          style={{ backgroundColor: scheme.surfaceContainerLowest }}
        >
          <div
            className="w-full max-w-xs rounded-[28px] p-5 shadow-lg space-y-4 text-center m3-spring"
            style={{
              backgroundColor: scheme.surfaceContainerHigh,
              color: scheme.onSurface,
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
              style={{
                backgroundColor: scheme.primaryContainer,
                color: scheme.onPrimaryContainer,
              }}
            >
              <Icon className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold">{active.title}</h3>
              <p className="text-[11px] opacity-75 leading-relaxed">{active.body}</p>
            </div>
            {decision !== 'none' && (
              <div
                className="px-3 py-1.5 rounded-xl text-[11px] font-semibold"
                style={{
                  backgroundColor:
                    decision === 'granted' ? scheme.primaryContainer : scheme.errorContainer,
                  color:
                    decision === 'granted' ? scheme.onPrimaryContainer : scheme.onErrorContainer,
                }}
              >
                {decision === 'granted' ? 'Permission granted' : "Permission denied (don't ask again)"}
              </div>
            )}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setDecision('granted');
                  onTriggerSnackbar(`${active.label} permission granted`);
                }}
                className="m3-spring-fast m3-spring-press w-full h-10 rounded-full text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
              >
                While using the app
              </button>
              <button
                type="button"
                onClick={() => {
                  setDecision('denied');
                  onTriggerSnackbar(`${active.label} permission declined`);
                }}
                className="m3-spring-fast m3-spring-press w-full h-10 rounded-full text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: scheme.surfaceContainerHighest,
                  color: scheme.onSurface,
                }}
              >
                Don&apos;t allow
              </button>
            </div>
          </div>
        </div>

        <pre className="lg:col-span-6 p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono overflow-x-auto max-h-72">
          <code>{composeCode}</code>
        </pre>
      </div>
    </section>
  );
}
