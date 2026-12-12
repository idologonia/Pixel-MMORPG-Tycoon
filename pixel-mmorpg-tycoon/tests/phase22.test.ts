import { describe, expect, it } from 'vitest';
import { buildWorld } from './bench';
import { createSetItems, SET_TIERS, targetSetPrice, upgradeSetItems } from '@/data/gearSets';
import { MATERIAL_LOOKS, weaponKind } from '@/game/sprites/characterArt';

describe('phase 22: gear economy and visible sets', () => {
  it('set tiers have no big level gaps and prices rise with level', () => {
    const lv = SET_TIERS.map((t) => t.level);
    for (let i = 1; i < lv.length; i++) expect(lv[i] - lv[i - 1]).toBeLessThanOrEqual(14);
    expect(lv.some((l) => l >= 5 && l <= 10)).toBe(true);
    for (let l = 2; l <= 50; l++) expect(targetSetPrice(l)).toBeGreaterThan(targetSetPrice(l - 1));
  });

  it('old worlds get the new tiers without losing set item ids', () => {
    const items = createSetItems().filter((i) => i.key!.endsWith('_1_chest') || i.key!.endsWith('_2_chest'));
    const { updated, added } = upgradeSetItems(items);
    expect(updated.length).toBe(items.length);
    expect(added.length).toBeGreaterThan(0);
  });

  it('every set material has a sprite palette', () => {
    for (const i of createSetItems()) expect(MATERIAL_LOOKS[i.icon!.split('_').pop()!]).toBeDefined();
  });

  it('players sell duplicate junk but keep useful items', () => {
    const w = buildWorld({ size: 96, npcs: 10, seed: 2 });
    const p = w.players.join()!;
    const potion = w.rt.entities.list('items').find((i) => (i.stats.heal ?? 0) > 0)!;
    const junkGear = w.rt.entities.list('items').filter((i) => i.slot === 'chest' && i.levelReq <= 1);
    p.inventory = [{ itemId: potion.id, qty: 12 }, ...junkGear.slice(0, 3).map((i) => ({ itemId: i.id, qty: 1 })), ...junkGear.slice(0, 2).map((i) => ({ itemId: i.id, qty: 1 }))];
    const sell = w.brain.junk(p);
    expect(sell.length).toBeGreaterThan(0);
    expect(sell.find((s) => s.itemId === potion.id)?.qty).toBe(6);
  });

  it('merchants sell only the set tiers they stock; unlocking a tier makes it buyable', () => {
    const w = buildWorld({ size: 96, npcs: 10, seed: 4 });
    const m0 = w.econ.merchants()[0];
    w.rt.entities.update('npcs', m0.id, { shop: { ...m0.shop, sellsSets: true } });
    const smith = w.rt.entities.get('npcs', m0.id)!;
    const p = w.players.join()!;
    p.classKey = 'warrior'; p.gold = 1e6; p.inventory = []; p.level = 20;
    expect(w.econ.buySet(w.players.trader(p), smith.id, 'knight_3')).toBe(0);
    w.rt.entities.update('npcs', smith.id, { shop: { ...smith.shop, setTiers: [0, 1, 2, 3] } });
    expect(w.econ.buySet(w.players.trader(p), smith.id, 'knight_3')).toBeGreaterThan(2000);
  });

  it('weapons are recognised from item icons', () => {
    expect(weaponKind('greatsword0_steel')).toBe('sword');
    expect(weaponKind('bow2_verdant')).toBe('bow');
    expect(weaponKind('staff0_arcane')).toBe('staff');
    expect(weaponKind('mace0_gold')).toBe('hammer');
  });

  it('rich players actually go and buy a set, and wear it', () => {
    const w = buildWorld({ size: 160, npcs: 40, seed: 1 });
    w.players.seedInitial(40);
    for (const p of w.rt.sim.players) { p.level = 8; p.gold = 1500; }
    for (let i = 0; i < 60 * 24; i++) w.engine.step();
    const wearing = w.rt.sim.players.filter((p) => Object.values(p.equipment).filter((id) => id && w.rt.entities.get('items', id)?.set).length >= 4);
    expect(wearing.length).toBeGreaterThan(5);
  }, 120000);

  it('players sell 10 identical tunics and piles of hides to NPCs that buy them', () => {
    const w = buildWorld({ size: 96, npcs: 10, seed: 2 });
    const p = w.players.join()!;
    const tunic = w.rt.entities.list('items').find((i) => i.slot === 'chest' && i.levelReq <= 1 && !i.set)!;
    const hide = w.rt.entities.list('items').find((i) => (i.category === 'resource' || i.category === 'material') && i.value > 0)!;
    p.inventory = [{ itemId: tunic.id, qty: 10 }, { itemId: hide.id, qty: 40 }];
    const junk = w.brain.junk(p);
    expect(junk.find((s) => s.itemId === tunic.id)?.qty).toBeGreaterThanOrEqual(9);
    expect(junk.find((s) => s.itemId === hide.id)?.qty).toBe(40);
    const buyer = w.econ.pickBuyer({ x: 0, y: 0 }, junk)!;
    expect(buyer).toBeTruthy();
    w.rt.entities.update('npcs', buyer.id, { gold: 0 });
    w.econ.refillFunds(60 * 8);
    expect(w.rt.entities.get('npcs', buyer.id)!.gold).toBeGreaterThan(0);
    const got = w.econ.sellToMerchant(w.players.trader(p), buyer.id, hide.id, 40);
    expect(got).toBeGreaterThan(0);
  });

  it('an NPC only buys the kinds of items it is set to buy', () => {
    const w = buildWorld({ size: 96, npcs: 10, seed: 2 });
    const m = w.econ.merchants()[0];
    w.rt.entities.update('npcs', m.id, { gold: 5000, shop: { ...m.shop, buys: ['food'] } });
    const p = w.players.join()!;
    const sword = w.rt.entities.list('items').find((i) => i.category === 'weapon' && i.value > 0)!;
    p.inventory = [{ itemId: sword.id, qty: 1 }];
    expect(w.econ.sellToMerchant(w.players.trader(p), m.id, sword.id, 1)).toBe(0);
  });

  it('old saves without any sets get all of them on load', () => {
    expect(upgradeSetItems([]).added.length).toBe(createSetItems().length);
  });

});
