import { useEffect, useMemo, useState } from 'react';
import type { AiDesignResult } from './AiCustomizationPanel';
import {
  Smartphone, Palette, LayoutGrid, Shapes, Image as ImageIcon, Keyboard,
  SlidersHorizontal, Download, Sparkles, Cloud, Store, Check, Copy,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

type SuiteTab = 'theme' | 'preview' | 'widgets' | 'icons' | 'wallpaper' | 'quickpanel' | 'marketplace' | 'cloud' | 'export';
type Widget = { id: string; name: string; kind: string; color: string; size: 'small' | 'medium' | 'large' };

const COLORS = ['#6750A4', '#006A6A', '#8C4A60', '#496A1B', '#315C9A', '#8A5A00', '#343A40'];
const ICONS = ['Home', 'Settings', 'Music', 'Camera', 'Calendar', 'Mail', 'Phone', 'Maps', 'Photos', 'Browser', 'Clock', 'Weather'];
const GRADIENTS = [
  ['Aurora', '#14213D', '#5A189A'], ['Ocean', '#003049', '#00A6A6'],
  ['Sunset', '#7F1D1D', '#F59E0B'], ['Lavender', '#312E81', '#C084FC'],
  ['Graphite', '#09090B', '#52525B'], ['Forest', '#052E16', '#4D7C0F'],
];

interface Props {
  scheme: M3ColorScheme;
  seedHex: string;
  isDark: boolean;
  onChangeSeedHex: (value: string) => void;
  onToggleDark: (value: boolean) => void;
  onTriggerSnackbar: (message: string) => void;
  aiDesign: AiDesignResult | null;
}

export function CustomizationSuiteView({ scheme, seedHex, isDark, onChangeSeedHex, onToggleDark, onTriggerSnackbar, aiDesign }: Props) {
  const [tab, setTab] = useState<SuiteTab>('theme');
  const [widgets, setWidgets] = useState<Widget[]>([
    { id: 'clock', name: 'Clock & Date', kind: 'Clock', color: '#6750A4', size: 'medium' },
    { id: 'weather', name: 'Weather', kind: 'Weather', color: '#315C9A', size: 'small' },
  ]);
  const [selectedIcons, setSelectedIcons] = useState<string[]>(['Home', 'Settings', 'Music', 'Camera', 'Calendar', 'Phone']);
  const [wallpaper, setWallpaper] = useState(GRADIENTS[0]);
  const [widgetName, setWidgetName] = useState('Music Player');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!aiDesign) return;
    if (Array.isArray(aiDesign.widgets)) {
      const safeWidgets = aiDesign.widgets.slice(0, 8).filter(w => typeof w.name === 'string' && w.name.trim()).map((w, i) => ({
        id: 'ai-widget-' + Date.now() + '-' + i,
        name: String(w.name).slice(0, 50),
        kind: String(w.kind || 'Custom').slice(0, 24),
        size: (['small', 'medium', 'large'].includes(String(w.size)) ? w.size : 'medium') as Widget['size'],
        color: /^#[0-9a-fA-F]{6}$/.test(String(w.color)) ? String(w.color) : seedHex,
      }));
      if (safeWidgets.length) setWidgets(safeWidgets);
    }
    if (Array.isArray(aiDesign.icons)) {
      const safeIcons = aiDesign.icons.filter(name => ICONS.includes(name)).slice(0, 12);
      if (safeIcons.length) setSelectedIcons(safeIcons);
    }
    const w = aiDesign.wallpaper;
    if (w?.name && w.start && w.end && /^#[0-9a-fA-F]{6}$/.test(w.start) && /^#[0-9a-fA-F]{6}$/.test(w.end)) {
      setWallpaper([w.name.slice(0, 32), w.start, w.end]);
    }
  }, [aiDesign, seedHex]);

  const nav: { id: SuiteTab; label: string; icon: typeof Palette }[] = [
    { id: 'theme', label: 'Theme Lab', icon: Palette },
    { id: 'preview', label: 'Galaxy Preview', icon: Smartphone },
    { id: 'widgets', label: 'Widget Builder', icon: LayoutGrid },
    { id: 'icons', label: 'Icon Studio', icon: Shapes },
    { id: 'wallpaper', label: 'Wallpaper Studio', icon: ImageIcon },
    { id: 'quickpanel', label: 'Keyboard & Quick Panel', icon: SlidersHorizontal },
    { id: 'marketplace', label: 'Marketplace', icon: Store },
    { id: 'cloud', label: 'Cloud Projects', icon: Cloud },
    { id: 'export', label: 'Export Center', icon: Download },
  ];

  const exportBundle = useMemo(() => ({
    format: 'mat-comp-3-studio-project',
    version: 1,
    exportedAt: new Date().toISOString(),
    theme: { seedHex, isDark, wallpaper: { name: wallpaper[0], start: wallpaper[1], end: wallpaper[2] } },
    widgets,
    iconPack: selectedIcons,
    quickPanel: { style: 'Material You', accent: seedHex },
  }), [seedHex, isDark, wallpaper, widgets, selectedIcons]);

  const downloadJson = (filename: string, value: unknown) => {
    const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const addWidget = () => {
    const name = widgetName.trim();
    if (!name) return;
    setWidgets((current) => [...current, { id: `widget-${Date.now()}`, name, kind: 'Custom', color: seedHex, size: 'medium' }]);
    setWidgetName('');
    onTriggerSnackbar('Widget added to this project');
  };

  const panel = 'rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900';
  const button = 'rounded-xl px-3 py-2 text-sm font-semibold transition-colors';
  const muted = 'text-neutral-500 dark:text-neutral-400';

  return (
    <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: scheme.primary }}><Sparkles className="w-4 h-4" /> CUSTOMIZATION WORKSHOP</div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-neutral-950 dark:text-white">Galaxy Design Studio</h1>
          <p className={muted}>Build a coordinated look, preview it, and export your project assets.</p>
        </div>
        <button className={button + ' text-white'} style={{ background: scheme.primary }} onClick={() => downloadJson('mat-comp-3-project.json', exportBundle)}><Download className="inline w-4 h-4 mr-2" />Export project</button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setTab(id)} className={button + ' whitespace-nowrap border ' + (tab === id ? 'border-transparent text-white' : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300')} style={tab === id ? { background: scheme.primary } : undefined}><Icon className="inline w-4 h-4 mr-2" />{label}</button>)}
      </div>

      {tab === 'theme' && <section className={panel + ' p-5 space-y-5'}>
        <div><h2 className="text-lg font-bold">Theme Lab</h2><p className={muted}>Set a seed color and instantly coordinate the existing Material 3 theme.</p></div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium">Seed color <input aria-label="Theme seed color" type="color" value={seedHex} onChange={(e) => onChangeSeedHex(e.target.value)} className="ml-2 h-10 w-14 align-middle rounded-lg" /></label>
          <input value={seedHex} onChange={(e) => onChangeSeedHex(e.target.value)} className="w-32 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2 font-mono text-sm" />
          <button onClick={() => onToggleDark(!isDark)} className={button + ' border border-neutral-300 dark:border-neutral-700'}>{isDark ? 'Dark mode active' : 'Light mode active'} · Toggle</button>
          <button onClick={() => onChangeSeedHex(COLORS[Math.floor(Math.random() * COLORS.length)])} className={button + ' text-white'} style={{ background: scheme.primary }}>Surprise me</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[{n:'Primary',c:scheme.primary},{n:'Secondary',c:scheme.secondary},{n:'Tertiary',c:scheme.tertiary},{n:'Surface',c:scheme.surface}].map(x => <div key={x.n} className="rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700"><div className="h-16" style={{background:x.c}}/><div className="p-2 text-xs font-semibold">{x.n}<div className={muted}>{x.c}</div></div></div>)}</div>
      </section>}

      {tab === 'preview' && <section className={panel + ' p-5'}>
        <h2 className="text-lg font-bold mb-1">Galaxy device preview</h2><p className={muted + ' mb-5'}>A visual simulation of a Galaxy-style home screen, not a live mirror of your phone.</p>
        <div className="mx-auto max-w-[320px] rounded-[2.8rem] border-[7px] border-neutral-800 bg-black p-2 shadow-2xl">
          <div className="relative min-h-[560px] overflow-hidden rounded-[2.1rem] p-5 text-white" style={{background:`linear-gradient(145deg, ${wallpaper[1]}, ${wallpaper[2]})`}}>
            <div className="flex justify-between text-[10px]"><span>9:41</span><span>5G · 100%</span></div><div className="mt-16 text-center"><div className="text-6xl font-light">9:41</div><div className="text-sm opacity-80">Wednesday, December 31</div></div>
            <div className="mt-14 grid grid-cols-4 gap-4">{selectedIcons.slice(0,8).map((name,i)=><div key={name} className="text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold" style={{background:i%2?scheme.secondary:scheme.primary}}>{name.slice(0,1)}</div><div className="mt-1 text-[10px]">{name}</div></div>)}</div>
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl p-3 backdrop-blur-xl" style={{background:'rgba(0,0,0,.32)'}}><div className="flex justify-between text-xs"><span>Quick controls</span><span>Wi-Fi · Bluetooth</span></div><div className="mt-2 h-1.5 rounded-full bg-white/30"><div className="h-1.5 w-3/4 rounded-full bg-white"/></div></div>
          </div>
        </div>
      </section>}

      {tab === 'widgets' && <section className={panel + ' p-5 space-y-4'}>
        <div><h2 className="text-lg font-bold">Widget Builder</h2><p className={muted}>Create and arrange widget concepts for your theme project.</p></div>
        <div className="flex flex-wrap gap-2"><input value={widgetName} onChange={e=>setWidgetName(e.target.value)} placeholder="Widget name" className="min-w-0 flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2"/><button onClick={addWidget} className={button+' text-white'} style={{background:scheme.primary}}>Add widget</button></div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{widgets.map(w=><article key={w.id} className="rounded-2xl p-4 text-white" style={{background:w.color}}><div className="text-xs opacity-80">{w.kind} · {w.size}</div><div className="mt-4 text-lg font-bold">{w.name}</div><button onClick={()=>setWidgets(current=>current.filter(x=>x.id!==w.id))} className="mt-3 text-xs underline">Remove</button></article>)}</div>
      </section>}

      {tab === 'icons' && <section className={panel + ' p-5 space-y-4'}>
        <h2 className="text-lg font-bold">Icon Pack Studio</h2><p className={muted}>Choose the app icons to include in your concept pack. Export includes the manifest, not installable icon artwork.</p>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">{ICONS.map(name=><button key={name} onClick={()=>setSelectedIcons(current=>current.includes(name)?current.filter(x=>x!==name):[...current,name])} className="rounded-xl border p-3 text-center" style={{borderColor:selectedIcons.includes(name)?scheme.primary:undefined,background:selectedIcons.includes(name)?scheme.primaryContainer:undefined}}><div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl text-white font-bold" style={{background:scheme.primary}}>{name.slice(0,1)}</div><div className="mt-2 text-xs">{name}</div>{selectedIcons.includes(name)&&<Check className="mx-auto mt-1 h-3 w-3"/>}</button>)}</div>
        <p className={muted + ' text-sm'}>{selectedIcons.length} icons selected.</p>
      </section>}

      {tab === 'wallpaper' && <section className={panel + ' p-5 space-y-4'}>
        <h2 className="text-lg font-bold">Wallpaper Studio</h2><p className={muted}>Choose a coordinated gradient background for your preview and project export.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{GRADIENTS.map(g=><button key={g[0]} onClick={()=>setWallpaper(g)} className="overflow-hidden rounded-2xl border text-left" style={{borderColor:wallpaper[0]===g[0]?scheme.primary:undefined}}><div className="h-28" style={{background:`linear-gradient(120deg,${g[1]},${g[2]})`}}/><div className="p-3 text-sm font-semibold">{g[0]}</div></button>)}</div>
      </section>}

      {tab === 'quickpanel' && <section className={panel + ' p-5 space-y-4'}>
        <h2 className="text-lg font-bold">Keyboard & Quick Panel Studio</h2><p className={muted}>Concept-level controls for matching your system surfaces to the active theme.</p>
        <div className="grid md:grid-cols-2 gap-4"><div className="rounded-2xl p-4" style={{background:scheme.surfaceVariant}}><div className="font-semibold mb-3" style={{color:scheme.onSurface}}>Quick settings preview</div><div className="grid grid-cols-2 gap-2">{['Wi-Fi','Bluetooth','Airplane','Flashlight'].map((x,i)=><div key={x} className="rounded-xl p-3 text-sm" style={{background:i<2?scheme.primaryContainer:scheme.surface,color:i<2?scheme.onPrimaryContainer:scheme.onSurface}}>{x}</div>)}</div></div><div className="rounded-2xl p-4" style={{background:scheme.surfaceVariant}}><div className="font-semibold mb-3" style={{color:scheme.onSurface}}>Keyboard preview</div><div className="grid grid-cols-3 gap-1">{'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map((x,i)=><div key={i} className="rounded-md py-2 text-center text-sm shadow-sm" style={{background:scheme.surface,color:scheme.onSurface}}>{x}</div>)}</div></div></div>
      </section>}

      {tab === 'marketplace' && <section className={panel + ' p-5 space-y-3'}><h2 className="text-lg font-bold">Theme Marketplace</h2><p className={muted}>The marketplace needs user accounts, moderation, and secure asset storage before public publishing is enabled.</p><div className="rounded-xl p-4" style={{background:scheme.surfaceVariant,color:scheme.onSurface}}><Store className="mb-2 h-5 w-5"/>Marketplace foundation planned: curated collections, creator profiles, ratings, reporting, and validated theme packages. This screen does not claim community publishing is live.</div></section>}

      {tab === 'cloud' && <section className={panel + ' p-5 space-y-3'}><h2 className="text-lg font-bold">Cloud Projects</h2><p className={muted}>Cloud sync will be enabled after secure sign-in and private database/storage are configured.</p><div className="rounded-xl p-4" style={{background:scheme.surfaceVariant,color:scheme.onSurface}}><Cloud className="mb-2 h-5 w-5"/>For now, use Export Center to back up your project file locally. Cloud accounts and cross-device sync are not active yet.</div></section>}

      {tab === 'export' && <section className={panel + ' p-5 space-y-4'}><h2 className="text-lg font-bold">Export Center</h2><p className={muted}>Download a portable project manifest. Samsung Theme Park installation still requires its supported on-device workflow.</p><div className="flex flex-wrap gap-2"><button onClick={()=>downloadJson('mat-comp-3-project.json',exportBundle)} className={button+' text-white'} style={{background:scheme.primary}}><Download className="inline w-4 h-4 mr-2"/>Download project JSON</button><button onClick={()=>{navigator.clipboard?.writeText(JSON.stringify(exportBundle,null,2));setNotice('Project JSON copied.')}} className={button+' border border-neutral-300 dark:border-neutral-700'}><Copy className="inline w-4 h-4 mr-2"/>Copy manifest</button></div>{notice&&<p className="text-sm" style={{color:scheme.primary}}>{notice}</p>}<div className="rounded-xl p-4" style={{background:scheme.surfaceVariant,color:scheme.onSurface}}><div className="font-semibold">Samsung Theme Park handoff</div><ol className="mt-2 list-decimal pl-5 text-sm space-y-1"><li>Export this project manifest and its assets.</li><li>Open Theme Park / Good Lock on your Galaxy device.</li><li>Recreate or import only the elements supported by the installed Theme Park version.</li><li>Apply and verify the theme on-device.</li></ol></div><pre className="max-h-48 overflow-auto rounded-xl bg-neutral-950 p-3 text-xs text-green-300">{JSON.stringify(exportBundle,null,2)}</pre></section>}
    </div>
  );
}
