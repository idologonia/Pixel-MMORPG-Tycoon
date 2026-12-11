import type { Furniture, FurnitureKind, InteriorSize } from '@/models/entities';
import { getObjectDef } from './objects';

export type FurnitureGroup = 'basic' | 'seating' | 'storage' | 'decor' | 'light' | 'craft' | 'tavern' | 'magic';

/** Furniture you can place inside buildings. Cost applies in standard mode. */
export const FURNITURE: { key: FurnitureKind; name: string; cost: number; hint?: string; group?: FurnitureGroup }[] = [
  { key: 'spawn', name: 'Spawn point', cost: 50, hint: 'Players log in here and walk out of the door.' },
  { key: 'bed', name: 'Bed', cost: 8, hint: 'Tired players come in to rest.' },
  { key: 'table', name: 'Table', cost: 6 },
  { key: 'chair', name: 'Chair', cost: 3 },
  { key: 'counter', name: 'Counter', cost: 10 },
  { key: 'barrel', name: 'Barrel', cost: 4 },
  { key: 'fireplace', name: 'Fireplace', cost: 15 },
  { key: 'rug', name: 'Rug', cost: 5 },
  { key: 'plant', name: 'Plant', cost: 3 },
  { key: 'shelf', name: 'Shelf', cost: 6, group: 'storage' },
  { key: 'stool', name: 'Stool', cost: 2, group: 'seating', hint: 'A seat: guests sit here, players come in to hang out.' },
  { key: 'bench_in', name: 'Bench', cost: 4, group: 'seating', hint: 'A seat: guests sit here, players come in to hang out.' },
  { key: 'desk', name: 'Desk', cost: 7, group: 'basic' },
  { key: 'wardrobe', name: 'Wardrobe', cost: 9, group: 'storage' },
  { key: 'chest', name: 'Chest', cost: 6, group: 'storage' },
  { key: 'bookshelf', name: 'Bookshelf', cost: 10, group: 'magic', hint: 'Books make the building a library: scholars and mages gather here.' },
  { key: 'alchemy', name: 'Alchemy Table', cost: 18, group: 'magic', hint: 'Makes the building a magic workshop where mages gather.' },
  { key: 'crystal', name: 'Crystal Ball', cost: 15, group: 'magic', hint: 'Makes the building a magic workshop where mages gather.' },
  { key: 'workbench', name: 'Workbench', cost: 10, group: 'craft', hint: 'Crafting station: fighters gather here to talk gear.' },
  { key: 'anvil', name: 'Anvil', cost: 14, group: 'craft', hint: 'Crafting station: fighters gather here to talk gear.' },
  { key: 'forge', name: 'Forge', cost: 20, group: 'craft', hint: 'Crafting station: fighters gather here to talk gear.' },
  { key: 'weapon_rack', name: 'Weapon Rack', cost: 8, group: 'craft', hint: 'Crafting station: fighters gather here to talk gear.' },
  { key: 'armor_stand', name: 'Armor Stand', cost: 9, group: 'craft' },
  { key: 'bar', name: 'Bar Counter', cost: 12, group: 'tavern', hint: 'A bar turns the building into a tavern: players meet here, especially in the evening.' },
  { key: 'keg', name: 'Keg', cost: 6, group: 'tavern', hint: 'A bar turns the building into a tavern: players meet here, especially in the evening.' },
  { key: 'dishes', name: 'Dishes', cost: 3, group: 'tavern' },
  { key: 'display', name: 'Display Case', cost: 12, group: 'storage' },
  { key: 'altar', name: 'Altar', cost: 25, group: 'magic' },
  { key: 'candle', name: 'Candles', cost: 2, group: 'light', hint: 'Lights up the windows at night.' },
  { key: 'chandelier', name: 'Chandelier', cost: 12, group: 'light', hint: 'Lights up the windows at night.' },
  { key: 'painting', name: 'Painting', cost: 8, group: 'decor' },
  { key: 'curtain', name: 'Curtains', cost: 4, group: 'decor' },
  { key: 'vase', name: 'Vase', cost: 3, group: 'decor' },
];

/** Furniture people sit on (guests take these first after beds). */
export const SEATS = new Set<FurnitureKind>(['chair', 'stool', 'bench_in']);
/** Furniture that makes a building a place to hang out. */
export const SOCIAL_FURNITURE = ['table', 'chair', 'stool', 'bench_in', 'fireplace', 'bar', 'keg'];
/** Furniture that lights up a building's windows at night. */
export const LIGHT_FURNITURE = new Set<FurnitureKind>(['candle', 'chandelier', 'fireplace', 'forge']);

export const getFurniture = (k: FurnitureKind) => FURNITURE.find((f) => f.key === k) ?? FURNITURE[0];

/** Buildings you can walk into. */
export const ENTERABLE = new Set(['hotel', 'hut', 'house_small', 'house_large', 'shop', 'smithy', 'tavern', 'temple', 'bank', 'mage_tower']);

export const INTERIOR_SIZES: { key: InteriorSize; name: string; cost: number }[] = [
  { key: 'small', name: 'Small', cost: 0 },
  { key: 'medium', name: 'Medium', cost: 0 },
  { key: 'large', name: 'Large', cost: 40 },
];

/** Interior room size (tiles) for a building; medium is the classic size. */
export function interiorSize(kind: string, size: InteriorSize = 'medium'): { w: number; h: number } {
  const d = getObjectDef(kind);
  const w = Math.max(6, (d?.w ?? 2) * 3), h = Math.max(5, (d?.h ?? 2) * 2 + 2);
  if (size === 'small') return { w: Math.max(5, Math.round(w * 0.7)), h: Math.max(5, Math.round(h * 0.8)) };
  if (size === 'large') return { w: Math.min(20, Math.round(w * 1.5)), h: Math.min(13, Math.round(h * 1.4)) };
  return { w, h };
}

/**
 * A themed layout that fits the room: wall pieces along the back wall, tables
 * with chairs in the middle, decor in the corners. The door column stays free.
 */
export function furnishLayout(kind: string, size: InteriorSize = 'medium', keep: Furniture[] = []): Furniture[] {
  const { w, h } = interiorSize(kind, size);
  const door = Math.floor(w / 2);
  const used = new Set<string>(keep.map((f) => `${f.x},${f.y}`));
  const out: Furniture[] = [...keep];
  const free = (x: number, y: number) => x >= 1 && x <= w - 2 && y >= 1 && y <= h - 2 && x !== door && !used.has(`${x},${y}`);
  const put = (k: FurnitureKind, x: number, y: number) => { if (!free(x, y)) return false; used.add(`${x},${y}`); out.push({ kind: k, x, y }); return true; };
  const wall = (list: FurnitureKind[]) => { let i = 0; for (let x = 1; x <= w - 2 && i < list.length; x++) if (put(list[i], x, 1)) i++; };
  const corners = (list: FurnitureKind[]) => { const spots = [[1, h - 2], [w - 2, h - 2], [1, Math.floor(h / 2)], [w - 2, Math.floor(h / 2)], [w - 2, 1], [1, 1]]; let i = 0; for (const [x, y] of spots) if (i < list.length && put(list[i], x, y)) i++; };
  const tables = (seat: FurnitureKind, extra?: FurnitureKind) => {
    for (let y = 3; y <= h - 3; y += 2) for (let x = 2; x <= w - 3; x += 4) {
      if (Math.abs(x - door) < 1) continue;
      if (put('table', x, y)) { put(seat, x - 1, y); put(seat, x + 1, y); if (extra && (x + y) % 3 === 0) put(extra, x, y + 1); }
    }
  };
  const beds = (n: number) => { let i = 0; for (let x = 1; x <= w - 2 && i < n; x += 2) if (put('bed', x, 1)) i++; };
  const scale = size === 'large' ? 2 : size === 'small' ? 0.6 : 1;
  const many = <T,>(a: T[], n: number) => Array.from({ length: Math.max(1, Math.round(n * scale)) }, (_, i) => a[i % a.length]);
  switch (kind) {
    case 'tavern':
      wall(['fireplace', 'bar', 'bar', 'bar', 'keg', 'keg', 'shelf', 'dishes', 'barrel', 'painting', 'keg']);
      tables('chair', 'dishes');
      corners(['plant', 'barrel', 'chandelier', 'candle', 'rug', 'vase']);
      break;
    case 'smithy':
      wall(['forge', 'anvil', 'weapon_rack', 'weapon_rack', 'armor_stand', 'workbench', 'shelf', 'armor_stand']);
      corners(['barrel', 'chest', 'workbench', 'anvil', 'candle']);
      for (const k of many<FurnitureKind>(['stool', 'chest'], 2)) corners([k]);
      break;
    case 'shop':
      wall(many<FurnitureKind>(['shelf', 'display', 'shelf', 'display'], 4));
      for (let x = 2; x <= w - 3; x++) if (x !== door) put('counter', x, Math.min(3, h - 3));
      corners(['chest', 'barrel', 'plant', 'candle', 'chest', 'vase']);
      break;
    case 'temple':
      wall(['candle', 'curtain', 'altar', 'curtain', 'candle', 'vase', 'candle']);
      for (let y = 3; y <= h - 3; y += 2) for (let x = 1; x <= w - 2; x++) if (Math.abs(x - door) > 0) put('bench_in', x, y);
      corners(['plant', 'plant', 'chandelier', 'chandelier']);
      break;
    case 'bank':
      wall(many<FurnitureKind>(['chest', 'chest', 'display', 'painting', 'chest'], 5));
      for (let x = 2; x <= w - 3; x++) if (x !== door) put('counter', x, 3);
      corners(['plant', 'plant', 'candle', 'vase', 'chandelier']);
      break;
    case 'mage_tower':
      wall(['bookshelf', 'bookshelf', 'alchemy', 'crystal', 'bookshelf', 'candle', 'bookshelf']);
      put('desk', 2, 3); put('chair', 3, 3); put('rug', door + 1, Math.floor(h / 2));
      corners(['crystal', 'plant', 'candle', 'alchemy', 'vase']);
      break;
    case 'hotel':
      for (const f of defaultInterior('hotel')?.furniture ?? []) put(f.kind, f.x, f.y);
      corners(['plant', 'painting', 'candle', 'chandelier']);
      break;
    default: {
      // Homes: as many beds as the home has rooms, then a kitchen corner and decor.
      const nBeds = { hut: 1, house_small: 2, house_large: 4 }[kind] ?? 1;
      beds(size === 'large' ? nBeds + 1 : nBeds);
      wall(['wardrobe', 'painting', 'shelf', 'curtain']);
      put('table', 2, 3); put('chair', 3, 3); put('chair', 1, 3); put('dishes', 2, 4);
      corners(['fireplace', 'chest', 'plant', 'rug', 'candle', 'vase']);
    }
  }
  return out;
}

/** Tile just outside the building's door (bottom centre). */
export function doorTile(o: { kind: string; x: number; y: number }): { x: number; y: number } {
  const d = getObjectDef(o.kind);
  return { x: o.x + Math.floor((d?.w ?? 1) / 2), y: o.y + (d?.h ?? 1) };
}

/** Furniture a building comes with when built (taverns and hotels). */
export function defaultInterior(kind: string): import('@/models/entities').Interior | undefined {
  if (kind === 'tavern') return { furniture: [
    { kind: 'fireplace', x: 1, y: 1 }, { kind: 'counter', x: 5, y: 1 }, { kind: 'counter', x: 6, y: 1 }, { kind: 'barrel', x: 7, y: 1 },
    { kind: 'table', x: 3, y: 3 }, { kind: 'chair', x: 2, y: 3 }, { kind: 'table', x: 7, y: 4 }, { kind: 'chair', x: 8, y: 4 },
    { kind: 'bed', x: 10, y: 1 }, { kind: 'bed', x: 10, y: 3 }, { kind: 'bed', x: 10, y: 5 }, { kind: 'rug', x: 5, y: 5 }, { kind: 'plant', x: 1, y: 6 },
  ] };
  if (kind === 'hotel') {
    // A lobby counter and rows of rooms (one bed each).
    const f: import('@/models/entities').Furniture[] = [{ kind: 'counter', x: 3, y: 6 }, { kind: 'counter', x: 4, y: 6 }, { kind: 'plant', x: 1, y: 6 }, { kind: 'rug', x: 5, y: 6 }];
    for (const y of [1, 3]) for (let x = 1; x <= 7; x++) f.push({ kind: 'bed', x, y });
    return { furniture: f };
  }
  return undefined;
}

/** Homes come unfurnished; their default rooms (one per bed) are used until you furnish them. */
export function homeInterior(kind: string): import('@/models/entities').Interior | undefined {
  const beds: Record<string, [number, number][]> = {
    hut: [[1, 1]],
    house_small: [[1, 1], [4, 1]],
    house_large: [[1, 1], [3, 1], [5, 1], [7, 1]],
  };
  if (beds[kind]) return { furniture: [...beds[kind].map(([x, y]) => ({ kind: 'bed' as const, x, y })), { kind: 'table', x: 2, y: 3 }, { kind: 'chair', x: 3, y: 3 }, { kind: 'barrel', x: 1, y: 3 }] };
  return defaultInterior(kind);
}

/** Buildings whose beds are rooms for rent. */
export const RENTABLE = new Set(['hotel', 'tavern', 'hut', 'house_small', 'house_large']);

/** Daily rent for a room (gold to the world treasury). */
export const ROOM_RENT_PER_DAY = 8;
