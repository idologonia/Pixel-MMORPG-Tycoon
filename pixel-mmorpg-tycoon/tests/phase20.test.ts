import { describe, expect, it } from 'vitest';
import { buildWorld } from './bench';
import { EntityEditor } from '@/systems/editor/EntityEditor';
import { History } from '@/systems/editor/History';
import { fillHoles } from '@/simulation/spawnShape';

describe('v23: holes, level gates, level distribution', () => {
  it('fills small enclosed holes but keeps the outside', () => {
    const W = 100, tiles = new Set<number>();
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if (!(x === 2 && y === 2)) tiles.add(y * W + x);
    fillHoles(tiles, W);
    expect(tiles.has(2 * W + 2)).toBe(true);
    expect(tiles.size).toBe(25);
  });

  it('players skip hunting areas in regions far above their level; auto levels open towns', () => {
    const w = buildWorld({ size: 128, npcs: 20, seed: 3 });
    const p = w.players.join()!;
    p.level = 1;
    const ed = new EntityEditor(() => w.rt, new History(20, () => undefined));
    const area = w.rt.entities.get('spawnAreas', w.brain.huntingAreas(p)[0].areaId)!;
    const r = ed.addRegion('wilderness', { x: area.x, y: area.y, w: area.w, h: area.h });
    ed.update('regions', r.id, { minLevel: 5, maxLevel: 9 });
    expect(w.rt.levelGate(area.x, area.y)).toBe(5);
    expect(w.brain.huntingAreas(p).some((x) => x.areaId === area.id)).toBe(false);
    const town = ed.addRegion('town', { x: 0, y: 0, w: 4, h: 4 });
    ed.update('regions', town.id, { minLevel: 7, maxLevel: 9 });
    ed.autoLevels();
    expect(w.rt.entities.get('regions', town.id)!.minLevel).toBe(1);
  });
});
