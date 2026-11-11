/**
 * Preset background photos from Unsplash (free to use under the Unsplash License, ADR-0010).
 * The selected photo is downloaded once and cached in IndexedDB.
 */
import { t } from './i18n';

export type PhotoCategory = 'nature' | 'city' | 'abstract';

export interface PhotoPreset {
  id: string;
  title: string;
  category: PhotoCategory;
  /** Unsplash photo id, the part after "photo-" in images.unsplash.com URLs. */
  unsplash: string;
}

export const PHOTO_CATEGORIES: Record<PhotoCategory, string> = {
  nature: t.photos.nature,
  city: t.photos.city,
  abstract: t.photos.abstract,
};

export const PHOTO_PRESETS: readonly PhotoPreset[] = [
  { id: 'peaks-clouds', title: t.photos.presets['peaks-clouds'], category: 'nature', unsplash: '1506905925346-21bda4d32df4' },
  { id: 'misty-ridges', title: t.photos.presets['misty-ridges'], category: 'nature', unsplash: '1500964757637-c85e8a162699' },
  { id: 'green-valley', title: t.photos.presets['green-valley'], category: 'nature', unsplash: '1470071459604-3b5ec3a7fe05' },
  { id: 'forest', title: t.photos.presets['forest'], category: 'nature', unsplash: '1441974231531-c6227db76b6e' },
  { id: 'alpine-lake', title: t.photos.presets['alpine-lake'], category: 'nature', unsplash: '1501785888041-af3ef285b470' },
  { id: 'mountain-forest', title: t.photos.presets['mountain-forest'], category: 'nature', unsplash: '1464822759023-fed622ff2c3b' },
  { id: 'waterfall', title: t.photos.presets['waterfall'], category: 'nature', unsplash: '1433086966358-54859d0ed716' },
  { id: 'beach', title: t.photos.presets['beach'], category: 'nature', unsplash: '1507525428034-b723cf961d3e' },
  { id: 'starry-lake', title: t.photos.presets['starry-lake'], category: 'nature', unsplash: '1534447677768-be436bb09401' },
  { id: 'skyscrapers', title: t.photos.presets['skyscrapers'], category: 'city', unsplash: '1477959858617-67f85cf4f1df' },
  { id: 'city-sunset', title: t.photos.presets['city-sunset'], category: 'city', unsplash: '1480714378408-67cf0d13bc1b' },
  { id: 'evening-street', title: t.photos.presets['evening-street'], category: 'city', unsplash: '1519501025264-65ba15a82390' },
  { id: 'skyline', title: t.photos.presets['skyline'], category: 'city', unsplash: '1514565131-fce0801e5785' },
  { id: 'river-city', title: t.photos.presets['river-city'], category: 'city', unsplash: '1513735492246-483525079686' },
  { id: 'avenue', title: t.photos.presets['avenue'], category: 'city', unsplash: '1449824913935-59a10b8d2000' },
  { id: 'waves', title: t.photos.presets['waves'], category: 'abstract', unsplash: '1618005182384-a83a8bd57fbe' },
  { id: 'ink', title: t.photos.presets['ink'], category: 'abstract', unsplash: '1541701494587-cb58502866ab' },
  { id: 'marble', title: t.photos.presets['marble'], category: 'abstract', unsplash: '1557672172-298e090bd0f1' },
  { id: 'gradient', title: t.photos.presets['gradient'], category: 'abstract', unsplash: '1579546929518-9e396f3cc809' },
  { id: 'glow', title: t.photos.presets['glow'], category: 'abstract', unsplash: '1604079628040-94301bb21b91' },
  { id: 'aurora', title: t.photos.presets['aurora'], category: 'abstract', unsplash: '1620641788421-7a1c342ea42e' },
  { id: 'violet', title: t.photos.presets['violet'], category: 'abstract', unsplash: '1557682250-33bd709cbe85' },
];

export function findPhoto(id: string): PhotoPreset | undefined {
  return PHOTO_PRESETS.find((p) => p.id === id);
}

export function photoUrl(photo: PhotoPreset, width = 2560): string {
  return `https://images.unsplash.com/photo-${photo.unsplash}?w=${width}&q=80&auto=format&fit=crop`;
}

export function photoThumbUrl(photo: PhotoPreset): string {
  return `https://images.unsplash.com/photo-${photo.unsplash}?w=320&h=200&q=60&auto=format&fit=crop`;
}
