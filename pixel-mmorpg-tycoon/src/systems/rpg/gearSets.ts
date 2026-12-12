import type { EconomyConfig, ItemDef } from '@/models/rpg';
import type { NpcDef } from '@/models/entities';
import { sellPrice } from './pricing';
import { parseSet } from '@/data/gearSets';

/** Tiers a merchant sells by default (Novice, Apprentice, Veteran). Better ones are unlocked per merchant. */
export const DEFAULT_SET_TIERS = [0, 1, 2];

export function merchantSetTiers(n: NpcDef): number[] {
  return n.shop.setTiers ?? DEFAULT_SET_TIERS;
}

/** Does this merchant sell this particular set (its tier is in stock)? */
export function sellsSet(n: NpcDef, set: string): boolean {
  const info = parseSet(set);
  return sellsSets(n) && !!info && merchantSetTiers(n).includes(info.tier.key);
}

/** A complete set costs a bit less than its pieces bought one by one. */
export const SET_DISCOUNT = 0.9;

/** Gear sets present in a world's item list (set id → pieces). */
export function worldSets(items: readonly ItemDef[]): Map<string, ItemDef[]> {
  const out = new Map<string, ItemDef[]>();
  for (const it of items) if (it.set) { const l = out.get(it.set); if (l) l.push(it); else out.set(it.set, [it]); }
  return out;
}

export function setPrice(pieces: readonly ItemDef[], eco: EconomyConfig): number {
  return Math.round(pieces.reduce((n, it) => n + sellPrice(it, null, eco), 0) * SET_DISCOUNT);
}

/** Blacksmiths (and any merchant flagged so) sell complete sets made to order. */
export const BUY_CATEGORIES = ['weapon', 'armor', 'accessory', 'potion', 'food', 'resource', 'material', 'misc'] as const;

/** What each NPC type buys from players by default. */
export const DEFAULT_BUYS: Record<string, readonly string[]> = {
  merchant: BUY_CATEGORIES,
  blacksmith: ['weapon', 'armor', 'accessory', 'material', 'resource'],
  healer: ['potion', 'food', 'resource'],
  farmer: ['food', 'resource'],
};

export function buyCategories(n: NpcDef): readonly string[] {
  return n.shop.buys ?? DEFAULT_BUYS[n.type] ?? (n.shop.enabled ? BUY_CATEGORIES : []);
}

/** Does this NPC buy items from players at all? */
export function isBuyer(n: NpcDef): boolean {
  return (n.shop.enabled || !!n.shop.buyer) && buyCategories(n).length > 0;
}

export function buysItem(n: NpcDef, it: ItemDef): boolean {
  return it.category !== 'quest' && it.value > 0 && isBuyer(n) && buyCategories(n).includes(it.category);
}

export const DEFAULT_FUND = 500;
export const tradeFund = (n: NpcDef) => n.shop.fund ?? DEFAULT_FUND;

export function sellsSets(n: NpcDef): boolean {
  return n.shop.enabled && (n.type === 'blacksmith' || !!n.shop.sellsSets);
}
