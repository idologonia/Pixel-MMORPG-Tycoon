import { describe, expect, it } from 'vitest';
import { buildWorld } from './bench';
import { EntityEditor } from '@/systems/editor/EntityEditor';
import { History } from '@/systems/editor/History';
import { createSetItems, SET_THEMES, SET_TIERS } from '@/data/gearSets';
import { furnishLayout, interiorSize } from '@/data/furniture';
import { GEAR_ICON_ART } from '@/game/sprites/gearIcons';
import { playerProfile, SPOT_KINDS } from '@/data/playerTypes';
import { worldSets } from '@/systems/rpg/gearSets';
import { OBJECTS } from '@/data/objects';

describe('v24: gear icons and ready-made sets', () => {
  it('every set piece has a real icon, and icons are not shared by dozens of items', () => {
    const items = createSetItems();
    expect(items.length).toBeGreaterThan(SET_THEMES.length * SET_TIERS.length * 6);
    for (const it of items) expect(GEAR_ICON_ART[it.icon], it.icon).toBeTruthy();
    const uses = new Map<string, number>();
    for (const it of items) uses.set(it.icon, (uses.get(it.icon) ?? 0) + 1);
    expect(Math.max(...uses.values())).toBeLessThanOrEqual(6);
  });

  it('sets grow stronger with the tier', () => {
    const sets = worldSets(createSetItems());
    for (const th of SET_THEMES) {
      const power = SET_TIERS.map((t) => sets.get(`${th.key}_${t.key}`)!.reduce((n, it) => n + (it.stats.attack ?? 0) + (it.stats.defense ?? 0), 0));
      for (let i = 1; i < power.length; i++) expect(power[i]).toBeGreaterThan(power[i - 1]);
    }
  });

  it('new worlds have the sets; a blacksmith sells a whole set and the player wears it', () => {
    const w = buildWorld({ size: 96, npcs: 20, seed: 3 });
    const sets = worldSets(w.rt.entities.list('items'));
    expect(sets.size).toBe(SET_THEMES.length * SET_TIERS.length);
    const smith = w.rt.entities.list('npcs').find((n) => n.type === 'blacksmith' && n.shop.enabled)!;
    expect(smith).toBeTruthy();
    const p = w.players.join()!;
    p.classKey = 'warrior';
    p.gold = 100000;
    p.inventory = [];
    p.equipment = {};
    const set = 'knight_0';
    const paid = w.econ.buySet(w.players.trader(p), smith.id, set);
    expect(paid).toBeGreaterThan(0);
    w.players.autoEquip(p);
    for (const it of sets.get(set)!) expect(p.equipment[it.slot]).toBe(it.id);
  });

  it('two-handed weapons push the off-hand item back into the bag', () => {
    const w = buildWorld({ size: 96, npcs: 10, seed: 3 });
    const items = w.rt.entities.list('items');
    const shield = items.find((i) => i.key === 'set_knight_0_offhand')!;
    const great = items.find((i) => i.key === 'set_warrior_1_mainhand')!;
    const p = w.players.join()!;
    p.level = 20; p.inventory = []; p.equipment = {};
    w.players.giveItem(p, shield.id, 1);
    w.players.autoEquip(p);
    expect(p.equipment.offhand).toBe(shield.id);
    w.players.giveItem(p, great.id, 1);
    w.players.autoEquip(p);
    expect(p.equipment.mainhand).toBe(great.id);
    expect(p.equipment.offhand).toBeUndefined();
    expect(p.inventory.some((s) => s.itemId === shield.id)).toBe(true);
  });

  it('old saves without sets can add them in one undo step', () => {
    const w = buildWorld({ size: 96, npcs: 10, seed: 3 });
    for (const it of w.rt.entities.list('items').filter((i) => i.set)) w.rt.entities.remove('items', it.id);
    const history = new History(20, () => undefined);
    const ed = new EntityEditor(() => w.rt, history);
    expect(ed.addGearSets()).toBeGreaterThan(100);
    expect(ed.addGearSets()).toBe(0);
    history.undo(w.rt);
    expect(w.rt.entities.list('items').some((i) => i.set)).toBe(false);
  });
});

describe('v24: player profiles and gathering places', () => {
  it('players get a secondary profile and a play intensity', () => {
    const w = buildWorld({ size: 96, npcs: 10, seed: 3 });
    const ps = Array.from({ length: 40 }, () => w.players.join()!);
    expect(ps.some((p) => p.behavior2)).toBe(true);
    expect(ps.every((p) => (p.drive ?? 0) >= 0.6 && (p.drive ?? 0) <= 1.4)).toBe(true);
    const mixed = playerProfile({ behavior: 'pvp', behavior2: 'trader' });
    expect(mixed.weights.trade).toBeGreaterThan(playerProfile({ behavior: 'pvp' }).weights.trade);
    expect(mixed.spots.market).toBeGreaterThan(0);
  });

  it('the world has gathering places and players hang out at them', () => {
    const w = buildWorld({ size: 128, npcs: 30, seed: 3 });
    const kinds = SPOT_KINDS.filter((k) => w.brain.hotspots.list(k).length > 0);
    expect(kinds).toEqual(expect.arrayContaining(['market', 'forge', 'board']));
    w.players.seedInitial(60);
    const seen = new Set<string>();
    for (let i = 0; i < 4 * 60 * 3; i++) {
      w.engine.step();
      if (i % 20 === 0) for (const p of w.players.online()) { const act = w.ps.mind(p.id).act; if (act?.kind === 'leisure' && (SPOT_KINDS as string[]).includes(act.action)) seen.add(act.action); }
    }
    expect(seen.size).toBeGreaterThanOrEqual(2);
  }, 60000);

  it('PvP players gather at the PvP gate and lead others in', () => {
    const w = buildWorld({ size: 128, npcs: 20, seed: 5 });
    const ed = new EntityEditor(() => w.rt, new History(20, () => undefined));
    // No monsters around, so nobody gets distracted by a fight.
    for (const s of w.rt.entities.list('spawnAreas')) w.rt.entities.remove('spawnAreas', s.id);
    for (const c of [...w.actors.actors.values()]) if (c.kind === 'creature') c.state = 'dead';
    const sp = w.players.spawnPoint();
    ed.addRegion('pvpzone', { x: Math.max(1, sp.x - 6), y: Math.max(1, sp.y + 10), w: 12, h: 10 });
    expect(w.brain.hotspots.list('pvpgate').length).toBeGreaterThan(0);
    const leader = w.players.join()!;
    leader.behavior = 'pvp'; leader.behavior2 = undefined;
    const fans = Array.from({ length: 4 }, () => { const p = w.players.join()!; p.behavior = 'pvp'; return p; });
    w.engine.step();
    const a = w.actors.actors.get(leader.id)!;
    const gate = w.brain.hotspots.list('pvpgate')[0];
    for (const f of fans) { const fa = w.actors.actors.get(f.id)!; w.actors.teleport(fa, gate.x, gate.y); w.ps.mind(f.id).act = { kind: 'idle', ticks: 0 }; w.ps.mind(f.id).nextPlan = 1e9; }
    w.actors.teleport(a, gate.x, gate.y);
    const act = w.brain.hangout(leader, { kind: 'pvpgate', x: gate.x, y: gate.y })!;
    w.ps.mind(leader.id).act = act;
    w.ps.mind(leader.id).nextPlan = 1e9;
    for (let i = 0; i < 80 && !fans.some((f) => w.ps.mind(f.id).act?.kind === 'follow'); i++) w.engine.step();
    expect(fans.some((f) => w.ps.mind(f.id).act?.kind === 'follow')).toBe(true);
  });
});

describe('v24: interiors and decor', () => {
  it('rooms come in three sizes and auto-furnishing fits the room and keeps the door free', () => {
    for (const kind of ['tavern', 'smithy', 'shop', 'temple', 'bank', 'house_small', 'house_large', 'hut', 'hotel', 'mage_tower']) {
      const s = interiorSize(kind, 'small'), m = interiorSize(kind, 'medium'), l = interiorSize(kind, 'large');
      expect(s.w * s.h).toBeLessThan(m.w * m.h);
      expect(l.w * l.h).toBeGreaterThan(m.w * m.h);
      for (const size of ['small', 'medium', 'large'] as const) {
        const { w, h } = interiorSize(kind, size);
        const f = furnishLayout(kind, size);
        expect(f.length).toBeGreaterThan(3);
        const cells = new Set(f.map((x) => `${x.x},${x.y}`));
        expect(cells.size).toBe(f.length);
        for (const x of f) { expect(x.x).toBeGreaterThan(0); expect(x.x).toBeLessThan(w - 1); expect(x.y).toBeGreaterThan(0); expect(x.y).toBeLessThan(h - 1); expect(x.x).not.toBe(Math.floor(w / 2)); }
      }
      expect(furnishLayout(kind, 'large').length).toBeGreaterThanOrEqual(furnishLayout(kind, 'small').length);
    }
  });

  it('furniture gives buildings a function: a bar makes a tavern, an anvil a forge', () => {
    const w = buildWorld({ size: 96, npcs: 10, seed: 3 });
    const ed = new EntityEditor(() => w.rt, new History(20, () => undefined));
    const sp = w.players.spawnPoint();
    const before = w.brain.hotspots.list('library').length;
    const o = ed.placeObject('mage_tower', sp.x + 4, sp.y + 4) ?? ed.placeObject('mage_tower', sp.x - 6, sp.y - 6);
    expect(o).toBeTruthy();
    w.rt.entities.update('objects', o!.id, { interior: { furniture: furnishLayout('mage_tower') } });
    expect(w.brain.hotspots.list('library').length).toBeGreaterThan(before);
  });

  it('decor objects with several looks are registered', () => {
    const multi = OBJECTS.filter((o) => (o.variants ?? 1) > 1);
    expect(multi.length).toBeGreaterThanOrEqual(8);
  });
});
