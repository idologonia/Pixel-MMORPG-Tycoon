import type { ClassKey, EquipSlot, ItemDef, ItemStats, Rarity } from '@/models/rpg';
import { createId } from '@/core/ids';
import { t } from '@/i18n';

/**
 * Ready-made gear sets: one theme (warrior, knight, mage…) in several level
 * tiers. Every piece is a normal item (key `set_<theme>_<tier>_<slot>`, `set`
 * = `<theme>_<tier>`), so sets work with loot, shops and the item editor as
 * usual; blacksmiths additionally sell the whole set in one go.
 */
type Attr = 'str' | 'agi' | 'int' | 'vit';
interface Piece { slot: EquipSlot; icon: string; name: string; twoHanded?: boolean }
export interface SetTheme {
  key: string;
  name: string;
  description: string;
  classes: ClassKey[];
  primary: Attr;
  secondary: Attr;
  /** Heavy sets give more defense, light sets more attributes. */
  armor: 'heavy' | 'medium' | 'light';
  pieces: Piece[];
  /** Material per tier (icon palette). */
  mats: string[];
}

export const SET_TIERS: { key: number; name: string; level: number; rarity: Rarity }[] = [
  { key: 0, name: 'Novice', level: 1, rarity: 'common' },
  { key: 1, name: 'Veteran', level: 15, rarity: 'uncommon' },
  { key: 2, name: 'Elite', level: 30, rarity: 'rare' },
  { key: 3, name: 'Champion', level: 50, rarity: 'epic' },
];

const P = (slot: EquipSlot, icon: string, name: string, twoHanded = false): Piece => ({ slot, icon, name, ...(twoHanded ? { twoHanded } : {}) });

export const SET_THEMES: SetTheme[] = [
  { key: 'warrior', name: 'Warrior', description: 'Heavy two-handed blade and thick armour for the front line.', classes: ['warrior'], primary: 'str', secondary: 'vit', armor: 'heavy', mats: ['iron', 'steel', 'crimson', 'obsidian'],
    pieces: [P('mainhand', 'greatsword0', 'Greatsword', true), P('head', 'helm0', 'Helm'), P('chest', 'armor0', 'Cuirass'), P('hands', 'gloves0', 'Gauntlets'), P('legs', 'pants0', 'Greaves'), P('feet', 'boots1', 'Sabatons'), P('waist', 'belt0', 'Belt')] },
  { key: 'knight', name: 'Knight', description: 'Sword and shield, a closed helm and a cape. Built to hold the line.', classes: ['warrior', 'paladin'], primary: 'vit', secondary: 'str', armor: 'heavy', mats: ['bronze', 'iron', 'steel', 'mythril'],
    pieces: [P('mainhand', 'sword1', 'Sword'), P('offhand', 'shield1', 'Shield'), P('head', 'helm1', 'Great Helm'), P('chest', 'armor0', 'Plate'), P('hands', 'gloves0', 'Gauntlets'), P('legs', 'pants0', 'Legplates'), P('feet', 'boots1', 'Sabatons'), P('back', 'cloak0', 'Cape')] },
  { key: 'paladin', name: 'Paladin', description: 'A blessed mace, a holy shield and shining plate.', classes: ['paladin'], primary: 'vit', secondary: 'int', armor: 'heavy', mats: ['iron', 'steel', 'gold', 'frost'],
    pieces: [P('mainhand', 'mace0', 'Mace'), P('offhand', 'shield0', 'Shield'), P('head', 'helm0', 'Helm'), P('chest', 'armor0', 'Plate'), P('hands', 'gloves0', 'Gauntlets'), P('legs', 'pants0', 'Greaves'), P('feet', 'boots1', 'Boots'), P('waist', 'belt0', 'Belt'), P('amulet', 'amulet0', 'Holy Symbol')] },
  { key: 'mage', name: 'Mage', description: 'Robes, a pointed hat and a staff that hums with power.', classes: ['mage'], primary: 'int', secondary: 'vit', armor: 'light', mats: ['cloth', 'arcane', 'frost', 'obsidian'],
    pieces: [P('mainhand', 'staff0', 'Staff', true), P('head', 'helm4', 'Hat'), P('chest', 'armor3', 'Robe'), P('hands', 'gloves1', 'Gloves'), P('legs', 'pants1', 'Trousers'), P('feet', 'boots0', 'Shoes'), P('waist', 'belt1', 'Sash'), P('back', 'cloak1', 'Mantle'), P('ring', 'ring0', 'Ring')] },
  { key: 'battlemage', name: 'Battlemage', description: 'Steel and spells: a runed sword, a focus wand and chainmail.', classes: ['mage', 'paladin'], primary: 'int', secondary: 'str', armor: 'medium', mats: ['bronze', 'arcane', 'steel', 'mythril'],
    pieces: [P('mainhand', 'sword2', 'Runeblade'), P('offhand', 'wand0', 'Focus'), P('head', 'helm0', 'Helm'), P('chest', 'armor2', 'Chainmail'), P('hands', 'gloves0', 'Gauntlets'), P('legs', 'pants1', 'Leggings'), P('feet', 'boots0', 'Boots'), P('amulet', 'amulet1', 'Talisman')] },
  { key: 'archer', name: 'Archer', description: 'A longbow and light leather that never slows you down.', classes: ['archer'], primary: 'agi', secondary: 'vit', armor: 'light', mats: ['leather', 'verdant', 'bronze', 'mythril'],
    pieces: [P('mainhand', 'bow1', 'Longbow', true), P('head', 'helm3', 'Hood'), P('chest', 'armor1', 'Jerkin'), P('hands', 'gloves1', 'Bracers'), P('legs', 'pants1', 'Trousers'), P('feet', 'boots0', 'Boots'), P('waist', 'belt1', 'Quiver Belt'), P('back', 'cloak0', 'Cloak')] },
  { key: 'hunter', name: 'Hunter', description: 'Crossbow, hunting knife and sturdy chain for long trips into the wild.', classes: ['archer', 'rogue'], primary: 'agi', secondary: 'str', armor: 'medium', mats: ['leather', 'bronze', 'verdant', 'crimson'],
    pieces: [P('mainhand', 'bow2', 'Crossbow', true), P('head', 'helm3', 'Hood'), P('chest', 'armor2', 'Chain Vest'), P('hands', 'gloves1', 'Gloves'), P('legs', 'pants1', 'Breeches'), P('feet', 'boots0', 'Boots'), P('back', 'cloak1', 'Mantle'), P('ring', 'ring1', 'Signet')] },
  { key: 'assassin', name: 'Assassin', description: 'Twin daggers and dark leather for striking from the shadows.', classes: ['rogue'], primary: 'agi', secondary: 'str', armor: 'light', mats: ['leather', 'iron', 'obsidian', 'crimson'],
    pieces: [P('mainhand', 'dagger1', 'Dagger'), P('offhand', 'dagger0', 'Offhand Dagger'), P('head', 'helm3', 'Cowl'), P('chest', 'armor1', 'Leathers'), P('hands', 'gloves1', 'Gloves'), P('legs', 'pants1', 'Breeches'), P('feet', 'boots0', 'Soft Boots'), P('back', 'cloak1', 'Shroud')] },
  { key: 'berserker', name: 'Berserker', description: 'A great axe, a horned helm and not much else. Pure fury.', classes: ['warrior'], primary: 'str', secondary: 'agi', armor: 'medium', mats: ['bronze', 'iron', 'crimson', 'gold'],
    pieces: [P('mainhand', 'axe1', 'Greataxe', true), P('head', 'helm2', 'Horned Helm'), P('chest', 'armor2', 'Hauberk'), P('hands', 'gloves0', 'Gauntlets'), P('legs', 'pants1', 'Leggings'), P('feet', 'boots1', 'Boots'), P('waist', 'belt0', 'Belt'), P('amulet', 'amulet0', 'Fang Necklace')] },
];

/** Share of a full set's defense each armour piece carries. */
const DEF_SHARE: Partial<Record<EquipSlot, number>> = { chest: 0.3, head: 0.15, legs: 0.18, hands: 0.09, feet: 0.09, waist: 0.05, back: 0.06, offhand: 0.22 };
const ARMOR_MULT = { heavy: 1.25, medium: 0.95, light: 0.7 };
const VALUE_BY_RARITY: Record<Rarity, number> = { common: 1, uncommon: 1.6, rare: 2.6, epic: 4, legendary: 6 };

/** Stats of one set piece (scaled by the tier's level). */
export function pieceStats(th: SetTheme, p: Piece, level: number): ItemStats {
  const s: ItemStats = {};
  const attr = Math.max(1, Math.round(level / 6));
  if (p.slot === 'mainhand') {
    s.attack = Math.round((4 + level * 1.25) * (p.twoHanded ? 1.35 : 1));
    s[th.primary] = attr + (p.twoHanded ? 1 : 0);
    if (th.primary === 'int') s.mana = Math.round(10 + level * 3);
  } else if (p.slot === 'ring' || p.slot === 'amulet') {
    s[th.primary] = attr;
    s[th.secondary] = Math.max(1, Math.round(attr / 2));
    if (p.slot === 'amulet') s.hp = Math.round(15 + level * 2);
  } else if (p.slot === 'offhand' && !p.icon.startsWith('shield')) {
    // Off-hand weapons and focuses: some attack, mostly attributes.
    s.attack = Math.round((2 + level * 0.45));
    s[th.primary] = attr;
    if (th.primary === 'int') s.mana = Math.round(8 + level * 2);
  } else {
    const total = (4 + level * 1.4) * ARMOR_MULT[th.armor];
    s.defense = Math.max(1, Math.round(total * (DEF_SHARE[p.slot] ?? 0.08)));
    if (p.slot === 'chest' || p.slot === 'legs') s[th.secondary] = Math.max(1, Math.round(attr / 2));
    if (th.armor === 'light' && (p.slot === 'head' || p.slot === 'hands')) s[th.primary] = Math.max(1, Math.round(attr / 2));
  }
  return s;
}

export const setKey = (theme: string, tier: number) => `${theme}_${tier}`;

/** Item templates of every set (English names are translated on creation). */
export function createSetItems(themes: SetTheme[] = SET_THEMES): ItemDef[] {
  const out: ItemDef[] = [];
  for (const th of themes) for (const tier of SET_TIERS) {
    const mat = th.mats[tier.key] ?? th.mats[th.mats.length - 1];
    for (const p of th.pieces) {
      const stats = pieceStats(th, p, tier.level);
      const power = Object.values(stats).reduce((a, b) => a + Math.abs(b ?? 0), 0);
      out.push({
        id: createId('item'),
        key: `set_${th.key}_${tier.key}_${p.slot}`,
        set: setKey(th.key, tier.key),
        name: t('{piece} of the {theme} ({tier})', { piece: t(p.name), theme: t(th.name), tier: t(tier.name) }),
        description: t('Part of the {set} set.', { set: t('{theme} set ({tier})', { theme: t(th.name), tier: t(tier.name) }) }),
        category: p.slot === 'mainhand' || (p.slot === 'offhand' && !p.icon.startsWith('shield')) ? 'weapon' : p.slot === 'ring' || p.slot === 'amulet' ? 'accessory' : 'armor',
        icon: `${p.icon}_${mat}`,
        rarity: tier.rarity,
        value: Math.round((8 + power * 4) * VALUE_BY_RARITY[tier.rarity]),
        levelReq: tier.level,
        stats,
        stackSize: 1,
        slot: p.slot,
        ...(p.twoHanded ? { twoHanded: true } : {}),
      });
    }
  }
  return out;
}

export const getSetTheme = (key: string) => SET_THEMES.find((s) => s.key === key);

/** Split a set id (`knight_2`) into its theme and tier. */
export function parseSet(set: string): { theme: SetTheme; tier: (typeof SET_TIERS)[number] } | null {
  const i = set.lastIndexOf('_');
  const theme = getSetTheme(set.slice(0, i)), tier = SET_TIERS[Number(set.slice(i + 1))];
  return theme && tier ? { theme, tier } : null;
}
