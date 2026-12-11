import { doorTile } from '@/data/furniture';
import { getObjectDef } from '@/data/objects';
import { getRegionType } from '@/data/regionTypes';
import type { SpotKind } from '@/data/playerTypes';
import type { WorldRuntime } from '../WorldRuntime';

export interface Spot { kind: SpotKind; x: number; y: number }

/** Furniture that turns a building into a gathering place of some kind. */
const INTERIOR_SPOT: Record<string, SpotKind> = {
  bookshelf: 'library', books: 'library', alchemy: 'library', crystal: 'library',
  anvil: 'forge', forge: 'forge', workbench: 'forge', weapon_rack: 'forge',
  bar: 'tavern', keg: 'tavern',
};
const OBJECT_SPOT: Record<string, SpotKind> = {
  stall: 'market', market_tent: 'market', crates_stack: 'market',
  bank: 'bank', smithy: 'forge', notice_board: 'board', sign: 'board',
  dungeon_entrance: 'gate', cave_entrance: 'gate',
  well: 'plaza', fountain: 'plaza', statue: 'plaza', bench: 'plaza', flag: 'plaza',
  tavern: 'tavern',
};
const NPC_SPOT: Record<string, SpotKind> = { merchant: 'market', banker: 'bank', blacksmith: 'forge', questgiver: 'board', trainer: 'forge' };

/**
 * Gathering places of the world (markets, the bank, the forge, notice boards,
 * dungeon gates, the edge of PvP zones, squares, taverns, libraries).
 * Rebuilt lazily when objects, NPCs, regions, quests or zones change.
 */
export class Hotspots {
  private byKind = new Map<SpotKind, Spot[]>();
  private stamp = '';
  private zonesRev = 0;

  constructor(private world: WorldRuntime) {
    world.events.on('zones:changed', () => { this.zonesRev++; });
  }

  list(kind: SpotKind): Spot[] {
    this.refresh();
    return this.byKind.get(kind) ?? [];
  }

  private refresh(): void {
    const v = this.world.entities.colVersion;
    const stamp = `${v.objects}|${v.npcs}|${v.regions}|${v.quests}|${this.zonesRev}`;
    if (stamp === this.stamp) return;
    this.stamp = stamp;
    this.byKind.clear();
    const add = (kind: SpotKind, x: number, y: number) => {
      let l = this.byKind.get(kind);
      if (!l) this.byKind.set(kind, (l = []));
      if (l.length < 64) l.push({ kind, x, y });
    };
    const w = this.world;
    for (const o of w.entities.list('objects')) {
      const def = getObjectDef(o.kind);
      if (!def) continue;
      const k = OBJECT_SPOT[o.kind];
      // In front of buildings, around street furniture.
      if (k) { const d = def.blocks && def.h > 1 ? doorTile(o) : { x: o.x + Math.floor(def.w / 2), y: o.y + def.h }; add(k, d.x, d.y); }
      if (o.interior) {
        const kinds = new Set(o.interior.furniture.map((f) => INTERIOR_SPOT[f.kind]).filter(Boolean));
        for (const kk of kinds) { const d = doorTile(o); add(kk as SpotKind, d.x, d.y); }
      }
    }
    const givers = new Set(w.entities.list('quests').map((q) => q.giverId).filter(Boolean));
    for (const n of w.entities.list('npcs')) {
      const k = givers.has(n.id) ? 'board' : NPC_SPOT[n.type];
      if (k && (k !== 'market' || n.shop.enabled)) add(k, n.x, n.y + 1);
    }
    // PvP gates: just outside open-PvP regions and painted PvP zones.
    for (const r of w.entities.list('regions')) {
      if (getRegionType(r.type).pvp !== 'open') continue;
      add('pvpgate', r.x + Math.floor(r.w / 2), r.y + r.h + 1);
      add('pvpgate', r.x - 2, r.y + Math.floor(r.h / 2));
    }
    const pvpTiles = w.zoneTiles(4);
    for (let i = 0; i < pvpTiles.length; i += Math.max(1, Math.floor(pvpTiles.length / 40))) {
      const t = pvpTiles[i];
      if (w.zoneAt(t.x, t.y + 2) !== 4 && w.zoneAt(t.x, t.y + 1) !== 4) add('pvpgate', t.x, t.y + 2);
    }
  }
}
