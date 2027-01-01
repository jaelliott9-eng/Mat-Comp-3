import { useEffect, useMemo, useState } from 'react';
import type { AiDesignResult } from './AiCustomizationPanel';
import {
  Smartphone, Palette, LayoutGrid, Shapes, Image as ImageIcon,
  SlidersHorizontal, Download, Sparkles, Cloud, Store, Check, Copy,
  House, Settings, Music2, Camera, CalendarDays, Mail, Phone, MapPin,
  Images, Globe, Clock3, CloudSun, MessageCircle, Contact, Calculator,
  Wallet, ShoppingBag, Youtube, Video, Headphones, Gamepad2, FileText,
  Folder, Bell, BatteryCharging, Wifi, Bluetooth, Flashlight, ShieldCheck,
  Lock, Heart, CarFront, Compass, Watch, Map, type LucideIcon,
} from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

type SuiteTab = 'theme' | 'preview' | 'widgets' | 'icons' | 'wallpaper' | 'quickpanel' | 'marketplace' | 'cloud' | 'export';
type Widget = { id: string; name: string; kind: string; color: string; size: 'small' | 'medium' | 'large' };

const THEME_PRESETS = [
  { name: 'Material Purple', seed: '#6750A4', dark: false, start: '#D8C8FF', end: '#6750A4' },
  { name: 'AMOLED Teal', seed: '#00B3A4', dark: true, start: '#031F22', end: '#007F78' },
  { name: 'Midnight Blue', seed: '#4778D0', dark: true, start: '#07162F', end: '#244E91' },
  { name: 'Rose Quartz', seed: '#B85C78', dark: false, start: '#FFE0E8', end: '#B85C78' },
  { name: 'Sage Garden', seed: '#607D52', dark: false, start: '#E1EBD8', end: '#607D52' },
  { name: 'Cyber Lime', seed: '#9ACD32', dark: true, start: '#101A08', end: '#668F19' },
  { name: 'Sunset Ember', seed: '#C65D35', dark: true, start: '#35120B', end: '#C65D35' },
  { name: 'Lavender Haze', seed: '#8B73C9', dark: false, start: '#EEE7FF', end: '#8B73C9' },
  { name: 'Arctic Frost', seed: '#4D9AB5', dark: false, start: '#E3F8FF', end: '#4D9AB5' },
  { name: 'Golden Hour', seed: '#A87916', dark: false, start: '#FFF0C2', end: '#A87916' },
  { name: 'Graphite Pro', seed: '#8B929C', dark: true, start: '#080A0D', end: '#414A55' },
  { name: 'Cherry Cola', seed: '#A52A4A', dark: true, start: '#210711', end: '#9E2444' },
  { name: 'Ocean Glass', seed: '#168D9A', dark: false, start: '#D7F8F5', end: '#168D9A' },
  { name: 'Forest Night', seed: '#4C8B62', dark: true, start: '#071B11', end: '#2E6B46' },
  { name: 'Neon Violet', seed: '#A34DDF', dark: true, start: '#180827', end: '#7B2CBF' },
  { name: 'Sandstone', seed: '#98734E', dark: false, start: '#F5E7D3', end: '#98734E' },
  { name: 'Ice Blue', seed: '#5B9BE8', dark: false, start: '#E8F3FF', end: '#5B9BE8' },
  { name: 'Monochrome', seed: '#777777', dark: true, start: '#080808', end: '#686868' },
];
const ICONS = [
  'Home', 'Settings', 'Music', 'Camera', 'Calendar', 'Mail', 'Phone', 'Maps',
  'Photos', 'Browser', 'Clock', 'Weather', 'Messages', 'Contacts', 'Calculator',
  'Wallet', 'Shopping', 'YouTube', 'Video', 'Headphones', 'Games', 'Documents',
  'Files', 'Notifications', 'Battery', 'Wi-Fi', 'Bluetooth', 'Flashlight',
  'Security', 'Lock', 'Health', 'Car', 'Compass', 'Watch', 'Navigation', 'Notes',
];
const ICON_COMPONENTS: Record<string, LucideIcon> = {
  Home: House, Settings, Music: Music2, Camera, Calendar: CalendarDays, Mail, Phone,
  Maps: MapPin, Photos: Images, Browser: Globe, Clock: Clock3, Weather: CloudSun,
  Messages: MessageCircle, Contacts: Contact, Calculator, Wallet, Shopping: ShoppingBag,
  YouTube: Youtube, Video, Headphones, Games: Gamepad2, Documents: FileText, Files: Folder,
  Notifications: Bell, Battery: BatteryCharging, 'Wi-Fi': Wifi, Bluetooth, Flashlight,
  Security: ShieldCheck, Lock, Health: Heart, Car: CarFront, Compass, Watch,
  Navigation: Map, Notes: FileText,
};
const WIDGET_PRESETS: Array<{ name: string; kind: string; size: 'small' | 'medium' | 'large' }> = [
  { name: 'Minimal Clock', kind: 'Clock', size: 'small' },
  { name: 'Clock & Date', kind: 'Clock', size: 'medium' },
  { name: 'Weather Forecast', kind: 'Weather', size: 'medium' },
  { name: 'Hourly Weather', kind: 'Weather', size: 'large' },
  { name: 'Music Player', kind: 'Music', size: 'medium' },
  { name: 'Now Playing', kind: 'Music', size: 'large' },
  { name: 'Calendar Agenda', kind: 'Calendar', size: 'medium' },
  { name: 'Monthly Calendar', kind: 'Calendar', size: 'large' },
  { name: 'Battery Monitor', kind: 'System', size: 'small' },
  { name: 'Quick Toggles', kind: 'System', size: 'medium' },
  { name: 'Step Counter', kind: 'Fitness', size: 'small' },
  { name: 'Photo Frame', kind: 'Photos', size: 'large' },
  { name: 'Digital Dashboard', kind: 'Custom', size: 'large' },
  { name: 'Focus Timer', kind: 'Productivity', size: 'medium' },
  { name: 'Notes & Tasks', kind: 'Productivity', size: 'medium' },
  { name: 'Smart Home', kind: 'Home', size: 'medium' },
];
const GRADIENTS = [
  ['Aurora', '#14213D', '#5A189A'], ['Ocean', '#003049', '#00A6A6'],
  ['Sunset', '#7F1D1D', '#F59E0B'], ['Lavender', '#312E81', '#C084FC'],
  ['Graphite', '#09090B', '#52525B'], ['Forest', '#052E16', '#4D7C0F'],
  ['Rose Gold', '#4A172D', '#E8A0A8'], ['Arctic', '#123B58', '#8DE0F2'],
  ['Citrus', '#263B12', '#C8E64A'], ['Amethyst', '#160D35', '#A66CFF'],
  ['Copper', '#30170F', '#D17B45'], ['Pearl', '#DDE8F2', '#879FB5'],
  ['Cherry', '#210711', '#D83A61'], ['Emerald', '#031F19', '#16A085'],
  ['Solar Flare', '#401A05', '#FFB000'], ['Steel', '#101820', '#66798A'],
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
  const [wallpaper, setWallpaper] = useState<string[]>(GRADIENTS[0]);
  const [wallpaperAngle, setWallpaperAngle] = useState(135);
  const [wallpaperPattern, setWallpaperPattern] = useState<'none' | 'dots' | 'grid' | 'diagonal' | 'rings'>('none');
  const [patternOpacity, setPatternOpacity] = useState(24);
  const [wallpaperStart, setWallpaperStart] = useState(GRADIENTS[0][1]);
  const [wallpaperEnd, setWallpaperEnd] = useState(GRADIENTS[0][2]);
  const [wallpaperName, setWallpaperName] = useState(GRADIENTS[0][0]);
  const [iconShape, setIconShape] = useState<'squircle' | 'circle' | 'rounded'>('squircle');
  const [iconBackground, setIconBackground] = useState('#6750A4');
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
    theme: { seedHex, isDark, wallpaper: { name: wallpaperName, start: wallpaperStart, end: wallpaperEnd, angle: wallpaperAngle, pattern: wallpaperPattern, patternOpacity } },
    wallpaperExports: { home: '1440x3200 PNG', lockScreen: '1440x3200 PNG with clock/date overlay', note: 'Wallpaper artwork is exported as PNG files; applying it on Android is a manual device step.' },
    widgets,
    widgetLayout: { columns: 2, order: widgets.map(widget => widget.id), note: 'Preview layout only; Android widget installation is not generated.' },
    iconPack: { icons: selectedIcons, shape: iconShape, background: iconBackground, artworkFormat: 'PNG', note: 'PNG artwork is included in the separate Theme Park handoff ZIP.' },
    quickPanel: { style: 'Material You', accent: seedHex },
  }), [seedHex, isDark, wallpaper, widgets, selectedIcons, iconShape, iconBackground]);

  const downloadJson = (filename: string, value: unknown) => {
    const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const renderWallpaperPng = async (lockScreen: boolean): Promise<Blob> => {
    const canvas = document.createElement('canvas');
    canvas.width = 1440;
    canvas.height = 3200;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    const radians = (wallpaperAngle * Math.PI) / 180;
    const dx = Math.cos(radians) * canvas.width / 2;
    const dy = Math.sin(radians) * canvas.height / 2;
    const gradient = ctx.createLinearGradient(canvas.width / 2 - dx, canvas.height / 2 - dy, canvas.width / 2 + dx, canvas.height / 2 + dy);
    gradient.addColorStop(0, wallpaperStart);
    gradient.addColorStop(1, wallpaperEnd);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.globalAlpha = patternOpacity / 100;
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    if (wallpaperPattern === 'dots') {
      for (let y = 30; y < 3200; y += 72) for (let x = 30; x < 1440; x += 72) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
    } else if (wallpaperPattern === 'grid') {
      for (let x = 0; x <= 1440; x += 100) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 3200); ctx.stroke(); }
      for (let y = 0; y <= 3200; y += 100) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1440, y); ctx.stroke(); }
    } else if (wallpaperPattern === 'diagonal') {
      for (let x = -3200; x < 5000; x += 130) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 3200, 3200); ctx.stroke(); }
    } else if (wallpaperPattern === 'rings') {
      for (let radius = 120; radius < 1900; radius += 150) { ctx.beginPath(); ctx.arc(720, 1250, radius, 0, Math.PI * 2); ctx.stroke(); }
    }
    ctx.restore();
    if (lockScreen) {
      const shade = ctx.createLinearGradient(0, 0, 0, 1500);
      shade.addColorStop(0, 'rgba(0,0,0,0.24)');
      shade.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, 1440, 1500);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 18;
      ctx.font = '500 210px system-ui, sans-serif';
      ctx.fillText('9:41', 720, 720);
      ctx.font = '500 54px system-ui, sans-serif';
      ctx.fillText(new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }), 720, 810);
      ctx.shadowBlur = 0;
    }
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Wallpaper PNG export failed')), 'image/png'));
  };

  const exportWallpaperSet = async () => {
    try {
      const home = await renderWallpaperPng(false);
      const lock = await renderWallpaperPng(true);
      downloadBlob(home, 'Mat-Comp-3-Home-Wallpaper.png');
      downloadBlob(lock, 'Mat-Comp-3-Lock-Screen-Wallpaper.png');
      onTriggerSnackbar('Home and lock-screen wallpaper PNGs exported');
    } catch (error) {
      onTriggerSnackbar(error instanceof Error ? error.message : 'Wallpaper export failed');
    }
  };

  const addWidget = () => {
    const name = widgetName.trim();
    if (!name) return;
    setWidgets((current) => [...current, { id: `widget-${Date.now()}`, name, kind: 'Custom', color: seedHex, size: 'medium' }]);
    setWidgetName('');
    onTriggerSnackbar('Widget added to this project');
  };

  const addWidgetPreset = (preset: typeof WIDGET_PRESETS[number]) => {
    setWidgets(current => [...current, {
      id: `widget-${Date.now()}-${current.length}`,
      name: preset.name,
      kind: preset.kind,
      size: preset.size,
      color: seedHex,
    }]);
    onTriggerSnackbar(`${preset.name} added`);
  };

  const moveWidget = (id: string, direction: -1 | 1) => {
    setWidgets(current => {
      const index = current.findIndex(widget => widget.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  };

  const renderIconPng = async (name: string): Promise<Blob> => {
    const buttonElement = document.querySelector('[data-icon-name="' + CSS.escape(name) + '"]');
    const sourceSvg = buttonElement?.querySelector('svg');
    if (!sourceSvg) throw new Error('Could not render ' + name);
    const shapeMarkup = iconShape === 'circle'
      ? '<circle cx="128" cy="128" r="120" fill="' + iconBackground + '"/>'
      : iconShape === 'rounded'
        ? '<rect x="8" y="8" width="240" height="240" rx="48" fill="' + iconBackground + '"/>'
        : '<rect x="8" y="8" width="240" height="240" rx="68" fill="' + iconBackground + '"/>';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">' +
      shapeMarkup + '<g transform="translate(64 64) scale(5.333333)" fill="none" stroke="#ffffff" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">' +
      sourceSvg.innerHTML + '</g></svg>';
    const image = new Image();
    const source = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      return await new Promise<Blob>((resolve, reject) => {
        image.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 256;
          canvas.height = 256;
          const context = canvas.getContext('2d');
          if (!context) { reject(new Error('Canvas unavailable')); return; }
          context.drawImage(image, 0, 0, 256, 256);
          canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG conversion failed')), 'image/png');
        };
        image.onerror = () => reject(new Error('Icon rendering failed'));
        image.src = source;
      });
    } finally {
      URL.revokeObjectURL(source);
    }
  };

  const crc32 = (bytes: Uint8Array) => {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  };

  const createZip = (files: Array<{ name: string; data: Uint8Array }>) => {
    const encoder = new TextEncoder();
    const localParts: Uint8Array[] = [];
    const centralParts: Uint8Array[] = [];
    let offset = 0;
    for (const file of files) {
      const name = encoder.encode(file.name);
      const data = file.data;
      const crc = crc32(data);
      const local = new Uint8Array(30 + name.length);
      const lv = new DataView(local.buffer);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true); lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true); lv.setUint16(26, name.length, true); local.set(name, 30);
      localParts.push(local, data);
      const central = new Uint8Array(46 + name.length);
      const cv = new DataView(central.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true); cv.setUint16(10, 0, true); cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
      cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true); central.set(name, 46);
      centralParts.push(central);
      offset += local.length + data.length;
    }
    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const endRecord = new Uint8Array(22);
    const ev = new DataView(endRecord.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
    const all = new Uint8Array(offset + centralSize + endRecord.length);
    let cursor = 0;
    for (const part of [...localParts, ...centralParts, endRecord]) { all.set(part, cursor); cursor += part.length; }
    return new Blob([all.buffer], { type: 'application/zip' });
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const exportIconPngs = async () => {
    if (!selectedIcons.length) { onTriggerSnackbar('Select at least one icon first'); return; }
    try {
      for (const name of selectedIcons) {
        downloadBlob(await renderIconPng(name), name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png');
        await new Promise(resolve => window.setTimeout(resolve, 250));
      }
      onTriggerSnackbar(selectedIcons.length + ' PNG icon files exported');
    } catch (error) {
      onTriggerSnackbar(error instanceof Error ? error.message : 'Icon export failed');
    }
  };

  const exportThemeParkBundle = async () => {
    if (!selectedIcons.length) { onTriggerSnackbar('Select at least one icon first'); return; }
    try {
      const files: Array<{ name: string; data: Uint8Array }> = [];
      for (const name of selectedIcons) {
        const blob = await renderIconPng(name);
        files.push({ name: 'icons/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png', data: new Uint8Array(await blob.arrayBuffer()) });
      }
      const instructions = [
        '# Mat-Comp-3 Theme Park Icon Handoff',
        '',
        'This ZIP contains custom PNG icon images and a manifest. It is not a native Samsung Theme Park project or one-tap import package.',
        '',
        '## Apply on a Samsung Galaxy phone',
        '1. Extract this ZIP so the PNG files are visible in your phone Gallery or file picker.',
        '2. Open Samsung Good Lock and launch Theme Park.',
        '3. Open Icon, then create a new icon pack.',
        '4. Open the more/options menu and choose Change icons.',
        '5. Select an app, choose the image/gallery option, and select the matching PNG from the icons folder.',
        '6. Repeat for each app you want to customize, then save the icon pack and apply it.',
        '',
        'The exported names are design concepts, not Android package IDs. You choose which installed app receives each image.',
        'Some Samsung system/app icons may have version-specific limitations. Check the result on-device before relying on it.',
      ].join('\n');
      const manifest = {
        format: 'mat-comp-3-theme-park-handoff',
        version: 1,
        exportedAt: new Date().toISOString(),
        compatibility: 'PNG handoff assets for manual assignment in Samsung Theme Park; not a native Theme Park package.',
        iconSize: '256x256',
        shape: iconShape,
        background: iconBackground,
        icons: selectedIcons.map(name => ({ name, file: 'icons/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png' })),
      };
      const encoder = new TextEncoder();
      files.push({ name: 'manifest.json', data: encoder.encode(JSON.stringify(manifest, null, 2)) });
      files.push({ name: 'README-Theme-Park.txt', data: encoder.encode(instructions) });
      downloadBlob(createZip(files), 'Mat-Comp-3-Theme-Park-Icon-Pack.zip');
      onTriggerSnackbar('Theme Park handoff ZIP exported with ' + selectedIcons.length + ' icons');
    } catch (error) {
      onTriggerSnackbar(error instanceof Error ? error.message : 'Theme Park bundle export failed');
    }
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
          <button onClick={() => onChangeSeedHex(THEME_PRESETS[Math.floor(Math.random() * THEME_PRESETS.length)].seed)} className={button + ' text-white'} style={{ background: scheme.primary }}>Surprise me</button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{[{n:'Primary',c:scheme.primary},{n:'Secondary',c:scheme.secondary},{n:'Tertiary',c:scheme.tertiary},{n:'Surface',c:scheme.surface}].map(x => <div key={x.n} className="rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-700"><div className="h-16" style={{background:x.c}}/><div className="p-2 text-xs font-semibold">{x.n}<div className={muted}>{x.c}</div></div></div>)}</div>
        <div className="space-y-3">
          <div><h3 className="font-semibold">18 ready-made themes</h3><p className={muted + ' text-sm'}>Tap any preset to apply its seed color, light/dark mode, and matching wallpaper.</p></div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {THEME_PRESETS.map(preset => <button key={preset.name} onClick={() => { onChangeSeedHex(preset.seed); onToggleDark(preset.dark); setWallpaper([preset.name, preset.start, preset.end]); onTriggerSnackbar(preset.name + ' theme applied'); }} className="overflow-hidden rounded-xl border text-left transition-transform hover:scale-[1.02]" style={{borderColor: seedHex.toLowerCase() === preset.seed.toLowerCase() ? scheme.primary : undefined}}>
              <div className="h-16" style={{background:`linear-gradient(120deg,${preset.start},${preset.end})`}}/>
              <div className="p-2"><div className="text-sm font-semibold">{preset.name}</div><div className={muted + ' text-xs'}>{preset.dark ? 'AMOLED / Dark' : 'Light / Dynamic'} · {preset.seed}</div></div>
            </button>)}
          </div>
        </div>
      </section>}

      {tab === 'preview' && <section className={panel + ' p-5'}>
        <h2 className="text-lg font-bold mb-1">Galaxy device preview</h2><p className={muted + ' mb-5'}>A visual simulation of a Galaxy-style home screen, not a live mirror of your phone.</p>
        <div className="mx-auto max-w-[320px] rounded-[2.8rem] border-[7px] border-neutral-800 bg-black p-2 shadow-2xl">
          <div className="relative min-h-[560px] overflow-hidden rounded-[2.1rem] p-5 text-white" style={{background:`linear-gradient(145deg, ${wallpaper[1]}, ${wallpaper[2]})`}}>
            <div className="flex justify-between text-[10px]"><span>9:41</span><span>5G · 100%</span></div><div className="mt-16 text-center"><div className="text-6xl font-light">9:41</div><div className="text-sm opacity-80">Wednesday, December 31</div></div>
            <div className="mt-14 grid grid-cols-4 gap-4">{selectedIcons.slice(0,8).map((name,i)=>{const Icon=ICON_COMPONENTS[name] || Shapes;return <div key={name} className="text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center text-white" style={{background:iconBackground,borderRadius:iconShape==='circle'?'9999px':iconShape==='rounded'?'12px':'35%'}}><Icon className="h-5 w-5"/></div><div className="mt-1 text-[10px]">{name}</div></div>})}</div>
            <div className="absolute bottom-5 left-5 right-5 rounded-2xl p-3 backdrop-blur-xl" style={{background:'rgba(0,0,0,.32)'}}><div className="flex justify-between text-xs"><span>Quick controls</span><span>Wi-Fi · Bluetooth</span></div><div className="mt-2 h-1.5 rounded-full bg-white/30"><div className="h-1.5 w-3/4 rounded-full bg-white"/></div></div>
          </div>
        </div>
      </section>}

      {tab === 'widgets' && <section className={panel + ' p-5 space-y-4'}>
        <div><h2 className="text-lg font-bold">Widget Builder</h2><p className={muted}>Create and arrange widget concepts for your theme project.</p></div>
        <div className="flex flex-wrap gap-2"><input value={widgetName} onChange={e=>setWidgetName(e.target.value)} placeholder="Custom widget name" className="min-w-0 flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-transparent px-3 py-2"/><button onClick={addWidget} className={button+' text-white'} style={{background:scheme.primary}}>Add custom widget</button></div>
        <div className="space-y-3"><div><h3 className="font-semibold">16 widget templates</h3><p className={muted + ' text-sm'}>Add a ready-made concept, then adjust its size and color below.</p></div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {WIDGET_PRESETS.map(preset => <button key={preset.name} onClick={() => addWidgetPreset(preset)} className="rounded-xl border border-neutral-200 dark:border-neutral-700 p-3 text-left hover:border-current" style={{color:scheme.primary}}><div className="text-sm font-semibold">{preset.name}</div><div className={muted + ' text-xs'}>{preset.kind} · {preset.size}</div><div className="mt-2 text-xs font-semibold">+ Add</div></button>)}
          </div>
        </div>
        <div className="space-y-2"><h3 className="font-semibold">Your project widgets ({widgets.length})</h3>
          <div className="rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 p-3 space-y-3">
            <div className="flex items-center justify-between gap-2"><div><h3 className="font-semibold">Home-screen layout preview</h3><p className={muted + ' text-xs'}>Reorder widgets with the arrows; this is a design preview, not an installed Android home screen.</p></div><span className="text-xs rounded-full px-2 py-1" style={{background:scheme.primaryContainer,color:scheme.onPrimaryContainer}}>{widgets.length} widgets</span></div>
            <div className="mx-auto grid max-w-xl grid-cols-2 gap-2 rounded-[1.8rem] border-[5px] border-neutral-800 bg-neutral-950 p-3 min-h-64">
              {widgets.map((w,index)=><div key={w.id} className="min-w-0 rounded-xl p-3 text-white shadow" style={{background:w.color,gridColumn:w.size==='large'?'span 2':'span 1',minHeight:w.size==='small'?72:w.size==='medium'?112:160}}>
                <div className="text-[10px] opacity-80">{w.kind} widget</div><div className="mt-2 text-sm font-bold break-words">{w.name}</div>
                <div className="mt-2 flex gap-1 text-[10px]"><button aria-label={'Move ' + w.name + ' up'} disabled={index===0} onClick={()=>moveWidget(w.id,-1)} className="rounded bg-black/20 px-2 py-1 disabled:opacity-30">↑</button><button aria-label={'Move ' + w.name + ' down'} disabled={index===widgets.length-1} onClick={()=>moveWidget(w.id,1)} className="rounded bg-black/20 px-2 py-1 disabled:opacity-30">↓</button><span className="self-center">Position {index+1}</span></div>
              </div>)}
              {!widgets.length&&<div className="col-span-2 flex items-center justify-center text-sm text-white/60">Add a widget to start arranging your screen.</div>}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">{widgets.map(w=><article key={w.id} className="rounded-2xl p-4 text-white" style={{background:w.color}}>
            <div className="text-xs opacity-80">{w.kind} · {w.size}</div><div className="mt-3 text-lg font-bold">{w.name}</div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <select aria-label={w.name + ' size'} value={w.size} onChange={e=>setWidgets(current=>current.map(x=>x.id===w.id?{...x,size:e.target.value as Widget['size']}:x))} className="rounded-lg bg-black/20 px-2 py-1 text-xs"><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select>
              <input aria-label={w.name + ' color'} type="color" value={w.color} onChange={e=>setWidgets(current=>current.map(x=>x.id===w.id?{...x,color:e.target.value}:x))} className="h-7 w-9 rounded"/>
              <button onClick={()=>setWidgets(current=>current.filter(x=>x.id!==w.id))} className="text-xs underline">Remove</button>
            </div>
          </article>)}</div>
        </div>
      </section>}

      {tab === 'icons' && <section className={panel + ' p-5 space-y-4'}>
        <h2 className="text-lg font-bold">Icon Pack Studio</h2><p className={muted}>Choose from 36 icon concepts, customize their shape and background, and export real PNG artwork or a Theme Park handoff ZIP.</p>
        <div className="flex flex-wrap items-center gap-3 rounded-xl p-3" style={{background:scheme.surfaceVariant}}>
          <label className="text-sm font-medium">Icon shape <select value={iconShape} onChange={e=>setIconShape(e.target.value as typeof iconShape)} className="ml-2 rounded-lg border bg-transparent p-2"><option value="squircle">Squircle</option><option value="rounded">Rounded square</option><option value="circle">Circle</option></select></label>
          <label className="text-sm font-medium">Icon background <input type="color" value={iconBackground} onChange={e=>setIconBackground(e.target.value)} className="ml-2 h-9 w-12 align-middle"/></label>
          <button className={button + ' border'} onClick={()=>setSelectedIcons(ICONS)}>Select all</button>
          <button className={button + ' border'} onClick={()=>setSelectedIcons([])}>Clear</button>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">{ICONS.map(name=>{const Icon=ICON_COMPONENTS[name] || Shapes;return <button key={name} data-icon-name={name} onClick={()=>setSelectedIcons(current=>current.includes(name)?current.filter(x=>x!==name):[...current,name])} className="rounded-xl border p-3 text-center" style={{borderColor:selectedIcons.includes(name)?scheme.primary:undefined,background:selectedIcons.includes(name)?scheme.primaryContainer:undefined}}><div className="mx-auto flex h-11 w-11 items-center justify-center text-white" style={{background:iconBackground,borderRadius:iconShape==='circle'?'9999px':iconShape==='rounded'?'12px':'35%'}}><Icon className="h-5 w-5"/></div><div className="mt-2 text-xs">{name}</div>{selectedIcons.includes(name)&&<Check className="mx-auto mt-1 h-3 w-3"/>}</button>})}</div>
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={exportIconPngs} className={button + ' border border-neutral-300 dark:border-neutral-700'}><Download className="inline w-4 h-4 mr-2"/>Export individual PNGs</button>
          <button onClick={exportThemeParkBundle} className={button + ' text-white'} style={{background:scheme.primary}}><Download className="inline w-4 h-4 mr-2"/>Export Theme Park ZIP</button>
          <span className={muted + ' text-xs'}>Exports one 256 × 256 transparent-free PNG per selected icon using the chosen shape and background.</span>
        </div>
        <p className={muted + ' text-sm'}>{selectedIcons.length} of {ICONS.length} icons selected.</p>
      </section>}

      {tab === 'wallpaper' && <section className={panel + ' p-5 space-y-5'}>
        <div><h2 className="text-lg font-bold">Wallpaper Creator</h2><p className={muted}>Build a layered wallpaper, preview it, and export matching home-screen and lock-screen PNGs.</p></div>
        <div className="grid lg:grid-cols-[minmax(0,1fr)_280px] gap-5">
          <div className="space-y-5">
            <div><h3 className="font-semibold mb-3">Gradient presets</h3><div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{GRADIENTS.map(g=><button key={g[0]} onClick={()=>{setWallpaper(g);setWallpaperName(g[0]);setWallpaperStart(g[1]);setWallpaperEnd(g[2]);}} className="overflow-hidden rounded-xl border text-left" style={{borderColor:wallpaperName===g[0]?scheme.primary:undefined}}><div className="h-16" style={{background:`linear-gradient(${wallpaperAngle}deg,${g[1]},${g[2]})`}}/><div className="p-2 text-xs font-semibold">{g[0]}</div></button>)}</div></div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="text-sm font-medium">Start color <input aria-label="Wallpaper start color" type="color" value={wallpaperStart} onChange={e=>{setWallpaperStart(e.target.value);setWallpaperName('Custom wallpaper');}} className="mt-2 block h-11 w-full rounded-lg"/></label>
              <label className="text-sm font-medium">End color <input aria-label="Wallpaper end color" type="color" value={wallpaperEnd} onChange={e=>{setWallpaperEnd(e.target.value);setWallpaperName('Custom wallpaper');}} className="mt-2 block h-11 w-full rounded-lg"/></label>
            </div>
            <label className="block text-sm font-medium">Gradient angle: {wallpaperAngle}° <input type="range" min="0" max="360" value={wallpaperAngle} onChange={e=>setWallpaperAngle(Number(e.target.value))} className="mt-2 w-full"/></label>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="text-sm font-medium">Pattern overlay <select value={wallpaperPattern} onChange={e=>setWallpaperPattern(e.target.value as typeof wallpaperPattern)} className="mt-2 w-full rounded-xl border border-neutral-300 bg-transparent p-3 dark:border-neutral-700"><option value="none">No pattern</option><option value="dots">Soft dots</option><option value="grid">Fine grid</option><option value="diagonal">Diagonal lines</option><option value="rings">Concentric rings</option></select></label>
              <label className="text-sm font-medium">Pattern strength: {patternOpacity}% <input type="range" min="0" max="70" value={patternOpacity} onChange={e=>setPatternOpacity(Number(e.target.value))} className="mt-2 w-full"/></label>
            </div>
            <label className="block text-sm font-medium">Wallpaper name <input value={wallpaperName} onChange={e=>setWallpaperName(e.target.value.slice(0,48))} maxLength={48} className="mt-2 w-full rounded-xl border border-neutral-300 bg-transparent p-3 dark:border-neutral-700"/></label>
            <button onClick={exportWallpaperSet} className={button+' text-white'} style={{background:scheme.primary}}><Download className="inline h-4 w-4 mr-2"/>Export Home + Lock Wallpapers</button>
            <p className={muted+' text-xs'}>Exports two 1440 × 3200 PNG files. The lock-screen version includes a sample clock/date overlay. Set the images as wallpapers manually in Android Gallery or Settings.</p>
          </div>
          <div className="mx-auto w-full max-w-[280px]">
            <div className="rounded-[2.4rem] border-[7px] border-neutral-800 bg-neutral-950 p-2 shadow-xl">
              <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.8rem]" style={{backgroundImage:`linear-gradient(${wallpaperAngle}deg,${wallpaperStart},${wallpaperEnd})`}}>
                {wallpaperPattern==='dots'&&<div className="absolute inset-0" style={{opacity:patternOpacity/100,backgroundImage:'radial-gradient(#fff 2px, transparent 2px)',backgroundSize:'24px 24px'}}/>}
                {wallpaperPattern==='grid'&&<div className="absolute inset-0" style={{opacity:patternOpacity/100,backgroundImage:'linear-gradient(#fff 1px, transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)',backgroundSize:'28px 28px'}}/>}
                {wallpaperPattern==='diagonal'&&<div className="absolute inset-0" style={{opacity:patternOpacity/100,backgroundImage:'repeating-linear-gradient(135deg,transparent 0 18px,rgba(255,255,255,.5) 19px 20px)'}}/>}
                {wallpaperPattern==='rings'&&<div className="absolute inset-0" style={{opacity:patternOpacity/100,backgroundImage:'repeating-radial-gradient(circle at 50% 40%,transparent 0 18px,rgba(255,255,255,.45) 19px 20px)'}}/>}
                <div className="relative z-10 pt-16 text-center text-white drop-shadow-lg"><div className="text-5xl font-light">9:41</div><div className="mt-2 text-xs">Friday, January 1</div></div>
                <div className="absolute bottom-5 left-0 right-0 flex justify-center gap-3"><span className="h-10 w-10 rounded-full bg-white/20 backdrop-blur"/> <span className="h-10 w-10 rounded-full bg-white/20 backdrop-blur"/></div>
              </div>
            </div>
            <p className={muted+' mt-3 text-center text-xs'}>{wallpaperName} · lock-screen preview</p>
          </div>
        </div>
      </section>}

      {tab === 'quickpanel' && <section className={panel + ' p-5 space-y-4'}>
        <h2 className="text-lg font-bold">Keyboard & Quick Panel Studio</h2><p className={muted}>Concept-level controls for matching your system surfaces to the active theme.</p>
        <div className="grid md:grid-cols-2 gap-4"><div className="rounded-2xl p-4" style={{background:scheme.surfaceVariant}}><div className="font-semibold mb-3" style={{color:scheme.onSurface}}>Quick settings preview</div><div className="grid grid-cols-2 gap-2">{['Wi-Fi','Bluetooth','Airplane','Flashlight'].map((x,i)=><div key={x} className="rounded-xl p-3 text-sm" style={{background:i<2?scheme.primaryContainer:scheme.surface,color:i<2?scheme.onPrimaryContainer:scheme.onSurface}}>{x}</div>)}</div></div><div className="rounded-2xl p-4" style={{background:scheme.surfaceVariant}}><div className="font-semibold mb-3" style={{color:scheme.onSurface}}>Keyboard preview</div><div className="grid grid-cols-3 gap-1">{'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map((x,i)=><div key={i} className="rounded-md py-2 text-center text-sm shadow-sm" style={{background:scheme.surface,color:scheme.onSurface}}>{x}</div>)}</div></div></div>
      </section>}

      {tab === 'marketplace' && <section className={panel + ' p-5 space-y-3'}><h2 className="text-lg font-bold">Theme Marketplace</h2><p className={muted}>The marketplace needs user accounts, moderation, and secure asset storage before public publishing is enabled.</p><div className="rounded-xl p-4" style={{background:scheme.surfaceVariant,color:scheme.onSurface}}><Store className="mb-2 h-5 w-5"/>Marketplace foundation planned: curated collections, creator profiles, ratings, reporting, and validated theme packages. This screen does not claim community publishing is live.</div></section>}

      {tab === 'cloud' && <section className={panel + ' p-5 space-y-3'}><h2 className="text-lg font-bold">Cloud Projects</h2><p className={muted}>Cloud sync will be enabled after secure sign-in and private database/storage are configured.</p><div className="rounded-xl p-4" style={{background:scheme.surfaceVariant,color:scheme.onSurface}}><Cloud className="mb-2 h-5 w-5"/>For now, use Export Center to back up your project file locally. Cloud accounts and cross-device sync are not active yet.</div></section>}

      {tab === 'export' && <section className={panel + ' p-5 space-y-4'}><h2 className="text-lg font-bold">Export Center</h2><p className={muted}>Download the project manifest or a Theme Park handoff ZIP containing the selected PNG icons, manifest, and on-device instructions.</p><div className="flex flex-wrap gap-2"><button onClick={()=>downloadJson('mat-comp-3-project.json',exportBundle)} className={button+' border border-neutral-300 dark:border-neutral-700'}><Download className="inline w-4 h-4 mr-2"/>Download project JSON</button><button onClick={exportThemeParkBundle} className={button+' text-white'} style={{background:scheme.primary}}><Download className="inline w-4 h-4 mr-2"/>Download Theme Park ZIP</button><button onClick={()=>{navigator.clipboard?.writeText(JSON.stringify(exportBundle,null,2));setNotice('Project JSON copied.')}} className={button+' border border-neutral-300 dark:border-neutral-700'}><Copy className="inline w-4 h-4 mr-2"/>Copy manifest</button></div>{notice&&<p className="text-sm" style={{color:scheme.primary}}>{notice}</p>}<div className="rounded-xl p-4" style={{background:scheme.surfaceVariant,color:scheme.onSurface}}><div className="font-semibold">Samsung Theme Park handoff</div><p className="mt-1 text-sm">The ZIP contains one PNG per selected icon, a manifest, and a README. Theme Park requires manual app-to-image assignment; the ZIP is not a native Samsung package.</p><ol className="mt-2 list-decimal pl-5 text-sm space-y-1"><li>Extract the ZIP on your Galaxy phone.</li><li>Open Good Lock → Theme Park → Icon → Create new.</li><li>Open More → Change icons, choose an app, then select its PNG from Gallery.</li><li>Repeat as needed, save the icon pack, and apply it.</li></ol></div><pre className="max-h-48 overflow-auto rounded-xl bg-neutral-950 p-3 text-xs text-green-300">{JSON.stringify(exportBundle,null,2)}</pre></section>}
    </div>
  );
}
