import { useMemo, useState } from 'react';
import { Check, Copy, Download, Package } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';
import { MaterialYouWidgetConfig } from '../utils/materialYouGrid';
import { generateGlanceResponsiveBundle } from '../utils/glanceAndTokens';
import { createZipArchive } from '../utils/zipExporter';

interface GlanceExportPackSectionProps {
  scheme: M3ColorScheme;
  widget: MaterialYouWidgetConfig;
  packageName?: string;
  onTriggerSnackbar: (msg: string) => void;
}

export function GlanceExportPackSection({
  scheme,
  widget,
  packageName = 'com.studio.m3.app',
  onTriggerSnackbar,
}: GlanceExportPackSectionProps) {
  const [activeFile, setActiveFile] = useState<'widget' | 'receiver' | 'xml'>('widget');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const bundle = useMemo(
    () => generateGlanceResponsiveBundle(widget, packageName),
    [widget, packageName],
  );

  const activeContent =
    activeFile === 'widget'
      ? bundle.widgetKt
      : activeFile === 'receiver'
        ? bundle.receiverKt
        : bundle.widgetInfoXml;

  const activeFileName =
    activeFile === 'widget'
      ? `${bundle.widgetClassName}.kt`
      : activeFile === 'receiver'
        ? `${bundle.receiverClassName}.kt`
        : bundle.xmlFileName;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
    } catch {
      // Ignore clipboard failures
    }
    setCopied(true);
    onTriggerSnackbar(`Copied ${activeFileName}`);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadZip = () => {
    setDownloading(true);
    try {
      const pkgPath = (packageName || 'com.studio.m3.app').replace(/\./g, '/');
      const zipBytes = createZipArchive([
        { path: `app/src/main/java/${pkgPath}/widgets/${bundle.widgetClassName}.kt`, content: bundle.widgetKt },
        { path: `app/src/main/java/${pkgPath}/widgets/${bundle.receiverClassName}.kt`, content: bundle.receiverKt },
        { path: `app/src/main/res/xml/${bundle.xmlFileName}`, content: bundle.widgetInfoXml },
      ]);
      const copyBuffer = new Uint8Array(zipBytes.byteLength);
      copyBuffer.set(zipBytes);
      const blob = new Blob([copyBuffer.buffer], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${bundle.widgetClassName}-glance-pack.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      onTriggerSnackbar(`Downloaded ${bundle.widgetClassName} Glance ZIP`);
    } catch {
      onTriggerSnackbar('Failed to generate Glance ZIP');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      aria-label="Jetpack Glance Widget Export Pack"
      className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <Package className="w-4 h-4 shrink-0 mt-1" style={{ color: scheme.primary }} />
          <div>
            <h3 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Jetpack Glance Export Pack — {widget.title}
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Generates responsive <span className="font-mono">GlanceAppWidget</span> Kotlin, Receiver, and <span className="font-mono">appwidget-provider</span> XML wired to <span className="font-mono">GlanceTheme.colors</span>.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloading}
          className="inline-flex items-center gap-1.5 px-3.5 h-8 text-xs font-semibold rounded-lg cursor-pointer disabled:opacity-50"
          style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
        >
          <Download className="w-3.5 h-3.5" />
          {downloading ? 'Packing...' : 'Download Glance ZIP'}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-lg bg-neutral-100 dark:bg-neutral-950 overflow-x-auto max-w-full">
          {(
            [
              { id: 'widget', label: `${bundle.widgetClassName}.kt` },
              { id: 'receiver', label: `${bundle.receiverClassName}.kt` },
              { id: 'xml', label: bundle.xmlFileName },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFile(tab.id)}
              className={`px-2.5 py-1 text-[11px] font-mono rounded-md whitespace-nowrap cursor-pointer ${
                activeFile === tab.id
                  ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-xs'
                  : 'text-neutral-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy File'}
        </button>
      </div>

      <pre className="p-3.5 rounded-xl bg-neutral-950 text-neutral-100 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-64">
        <code>{activeContent}</code>
      </pre>
    </section>
  );
}
