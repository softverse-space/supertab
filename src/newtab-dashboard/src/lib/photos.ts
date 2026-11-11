/**
 * Preset background photos from Unsplash (free to use under the Unsplash License, ADR-0010).
 * The selected photo is downloaded once and cached in IndexedDB.
 */
export type PhotoCategory = 'nature' | 'city' | 'abstract';

export interface PhotoPreset {
  id: string;
  title: string;
  category: PhotoCategory;
  /** Unsplash photo id, the part after "photo-" in images.unsplash.com URLs. */
  unsplash: string;
}

export const PHOTO_CATEGORIES: Record<PhotoCategory, string> = {
  nature: 'Príroda',
  city: 'Mesto',
  abstract: 'Abstraktné',
};

export const PHOTO_PRESETS: readonly PhotoPreset[] = [
  { id: 'peaks-clouds', title: 'Štíty nad oblakmi', category: 'nature', unsplash: '1506905925346-21bda4d32df4' },
  { id: 'misty-ridges', title: 'Hmlisté hrebene', category: 'nature', unsplash: '1500964757637-c85e8a162699' },
  { id: 'green-valley', title: 'Zelené údolie', category: 'nature', unsplash: '1470071459604-3b5ec3a7fe05' },
  { id: 'forest', title: 'Les', category: 'nature', unsplash: '1441974231531-c6227db76b6e' },
  { id: 'alpine-lake', title: 'Horské jazero', category: 'nature', unsplash: '1501785888041-af3ef285b470' },
  { id: 'mountain-forest', title: 'Hory a lesy', category: 'nature', unsplash: '1464822759023-fed622ff2c3b' },
  { id: 'waterfall', title: 'Vodopád', category: 'nature', unsplash: '1433086966358-54859d0ed716' },
  { id: 'beach', title: 'Pláž', category: 'nature', unsplash: '1507525428034-b723cf961d3e' },
  { id: 'starry-lake', title: 'Hviezdna noc', category: 'nature', unsplash: '1534447677768-be436bb09401' },
  { id: 'skyscrapers', title: 'Mrakodrapy', category: 'city', unsplash: '1477959858617-67f85cf4f1df' },
  { id: 'city-sunset', title: 'Mesto pri západe slnka', category: 'city', unsplash: '1480714378408-67cf0d13bc1b' },
  { id: 'evening-street', title: 'Večerná ulica', category: 'city', unsplash: '1519501025264-65ba15a82390' },
  { id: 'skyline', title: 'Panoráma', category: 'city', unsplash: '1514565131-fce0801e5785' },
  { id: 'river-city', title: 'Mesto pri rieke', category: 'city', unsplash: '1513735492246-483525079686' },
  { id: 'avenue', title: 'Avenue', category: 'city', unsplash: '1449824913935-59a10b8d2000' },
  { id: 'waves', title: 'Farebné vlny', category: 'abstract', unsplash: '1618005182384-a83a8bd57fbe' },
  { id: 'ink', title: 'Atrament', category: 'abstract', unsplash: '1541701494587-cb58502866ab' },
  { id: 'marble', title: 'Pastelový mramor', category: 'abstract', unsplash: '1557672172-298e090bd0f1' },
  { id: 'gradient', title: 'Dúhový gradient', category: 'abstract', unsplash: '1579546929518-9e396f3cc809' },
  { id: 'glow', title: 'Oranžová žiara', category: 'abstract', unsplash: '1604079628040-94301bb21b91' },
  { id: 'aurora', title: 'Fialová vlna', category: 'abstract', unsplash: '1620641788421-7a1c342ea42e' },
  { id: 'violet', title: 'Fialový gradient', category: 'abstract', unsplash: '1557682250-33bd709cbe85' },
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
