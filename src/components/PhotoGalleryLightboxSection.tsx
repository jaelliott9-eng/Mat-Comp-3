import { useState } from 'react';
import { Camera, Check, Image as ImageIcon, Info, X } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface PhotoGalleryLightboxSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

interface GalleryPhoto {
  id: string;
  title: string;
  src: string;
  camera: string;
  exposure: string;
  resolution: string;
  palette: string;
}

const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'p1',
    title: 'Alpine Fjord',
    src: '/src/assets/images/wallpaper_alpine_fjord_1797510071501.jpg',
    camera: 'Pixel 9 Pro · 24mm',
    exposure: 'f/1.7 · 1/1200s · ISO 50',
    resolution: '4080 × 3072',
    palette: 'Cool Slate & Glacial Blue',
  },
  {
    id: 'p2',
    title: 'Botanical Fern',
    src: '/src/assets/images/wallpaper_botanical_fern_1797510071926.jpg',
    camera: 'Pixel 9 Pro · 50mm',
    exposure: 'f/2.0 · 1/320s · ISO 80',
    resolution: '4080 × 3072',
    palette: 'Deep Moss & Sage',
  },
  {
    id: 'p3',
    title: 'Canyon Dunes',
    src: '/src/assets/images/wallpaper_canyon_dunes_1797510071318.jpg',
    camera: 'Pixel 9 Pro · 14mm',
    exposure: 'f/1.8 · 1/2000s · ISO 40',
    resolution: '4080 × 3072',
    palette: 'Terracotta & Ochre',
  },
  {
    id: 'p4',
    title: 'Dusk Silk',
    src: '/src/assets/images/wallpaper_dusk_silk_1797510072539.jpg',
    camera: 'Studio Render · HDR',
    exposure: '16-bit Display P3',
    resolution: '3840 × 2160',
    palette: 'Twilight Plum & Rose',
  },
  {
    id: 'p5',
    title: 'Arch Study',
    src: '/src/assets/images/m3_card_architecture_1797510072076.jpg',
    camera: 'Pixel 9 Pro · 35mm',
    exposure: 'f/1.9 · 1/640s · ISO 64',
    resolution: '4080 × 3072',
    palette: 'Warm Concrete & Sky',
  },
  {
    id: 'p6',
    title: 'Harmonic Sleeve',
    src: '/src/assets/images/m3_album_artwork_1797510072330.jpg',
    camera: 'Editorial Cover Art',
    exposure: 'sRGB · Lossless',
    resolution: '2048 × 2048',
    palette: 'Amber Glow & Indigo',
  },
];

export function PhotoGalleryLightboxSection({
  scheme,
  onTriggerSnackbar,
}: PhotoGalleryLightboxSectionProps) {
  const [selected, setSelected] = useState<string[]>(['p1']);
  const [activePhoto, setActivePhoto] = useState<GalleryPhoto>(GALLERY_PHOTOS[0]);
  const [showSheet, setShowSheet] = useState(true);

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Photo Gallery &amp; Lightbox EXIF Sheet
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Rounded album grid with multi-select checkmarks and a translucent M3 EXIF details sheet preview.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold font-mono"
            style={{
              backgroundColor: scheme.primaryContainer,
              color: scheme.onPrimaryContainer,
            }}
          >
            {selected.length} selected
          </span>
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelected([]);
                onTriggerSnackbar('Cleared gallery selection');
              }}
              className="px-2.5 h-8 rounded-lg text-xs font-medium border border-neutral-200 dark:border-neutral-700 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div
          className="lg:col-span-6 p-3.5 rounded-2xl border border-black/10 dark:border-white/10 grid grid-cols-3 gap-2.5"
          style={{ backgroundColor: scheme.surfaceContainerLow }}
        >
          {GALLERY_PHOTOS.map((photo) => {
            const isSelected = selected.includes(photo.id);
            const isActive = activePhoto.id === photo.id;
            return (
              <div
                key={photo.id}
                className="relative aspect-square rounded-2xl overflow-hidden cursor-pointer group m3-spring-fast"
                style={{
                  outline: isActive ? `2.5px solid ${scheme.primary}` : 'none',
                  outlineOffset: '2px',
                }}
                onClick={() => {
                  setActivePhoto(photo);
                  setShowSheet(true);
                }}
              >
                <img
                  src={photo.src}
                  alt={photo.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  style={{ transform: isSelected ? 'scale(0.92)' : 'scale(1)' }}
                />
                <button
                  type="button"
                  aria-label={`Select photo ${photo.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSelect(photo.id);
                  }}
                  className="m3-spring-fast absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center border cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? scheme.primary : 'rgba(0,0,0,0.35)',
                    borderColor: isSelected ? scheme.primary : 'rgba(255,255,255,0.8)',
                    color: isSelected ? scheme.onPrimary : '#ffffff',
                  }}
                >
                  {isSelected && <Check className="w-3.5 h-3.5" />}
                </button>
              </div>
            );
          })}
        </div>

        {/* Lightbox Preview with Translucent EXIF Details Sheet */}
        <div
          className="lg:col-span-6 relative h-72 rounded-2xl overflow-hidden border border-black/10 dark:border-white/10"
          style={{ backgroundColor: scheme.surfaceContainerHighest }}
        >
          <img
            src={activePhoto.src}
            alt={activePhoto.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
            <span
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md"
              style={{
                backgroundColor: 'rgba(0,0,0,0.52)',
                color: '#ffffff',
              }}
            >
              {activePhoto.title}
            </span>
            <button
              type="button"
              aria-label="Toggle EXIF sheet"
              onClick={() => setShowSheet((v) => !v)}
              className="w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md cursor-pointer"
              style={{
                backgroundColor: 'rgba(0,0,0,0.52)',
                color: '#ffffff',
              }}
            >
              {showSheet ? <X className="w-4 h-4" /> : <Info className="w-4 h-4" />}
            </button>
          </div>

          {showSheet && (
            <div
              className="m3-spring absolute inset-x-3 bottom-3 p-3.5 rounded-2xl backdrop-blur-xl border border-white/20 space-y-1.5"
              style={{
                backgroundColor: `${scheme.surfaceContainerHigh}e0`,
                color: scheme.onSurface,
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <Camera className="w-3.5 h-3.5" style={{ color: scheme.primary }} />
                  {activePhoto.camera}
                </div>
                <span className="text-[10px] font-mono opacity-75">
                  {activePhoto.resolution}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] opacity-85">
                <span className="font-mono">{activePhoto.exposure}</span>
                <span>{activePhoto.palette}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
