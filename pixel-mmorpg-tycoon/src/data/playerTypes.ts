import type { ClassKey } from '@/models/rpg';
import type { FactorKey, PlayerBehavior } from '@/models/sim';

/** How much each kind of player cares about each activity (0..1.5). */
export interface BehaviorDef {
  key: PlayerBehavior;
  name: string;
  description: string;
  share: number;
  weights: { fight: number; quest: number; explore: number; trade: number; gather: number; social: number; pvp: number };
  /** Typical session length in game hours [min, max]. */
  session: [number, number];
  /** Favourite gathering places (attraction 0..1.5). */
  spots: Partial<Record<SpotKind, number>>;
}

/** Places where players gather (see simulation/players/Hotspots). */
export type SpotKind = 'market' | 'bank' | 'forge' | 'board' | 'gate' | 'pvpgate' | 'plaza' | 'tavern' | 'library';
export const SPOT_KINDS: SpotKind[] = ['market', 'bank', 'forge', 'board', 'gate', 'pvpgate', 'plaza', 'tavern', 'library'];

export const BEHAVIORS: BehaviorDef[] = [
  { key: 'explorer', name: 'Explorer', description: 'Wants to see every corner of the world.', share: 0.11, weights: { fight: 0.5, quest: 0.6, explore: 1.4, trade: 0.3, gather: 0.5, social: 0.4, pvp: 0 }, session: [2, 5], spots: { gate: 1, board: 0.5, plaza: 0.3, library: 0.4 } },
  { key: 'fighter', name: 'Fighter', description: 'Lives for combat and tough monsters.', share: 0.16, weights: { fight: 1.4, quest: 0.6, explore: 0.4, trade: 0.3, gather: 0.1, social: 0.3, pvp: 0.2 }, session: [2, 6], spots: { gate: 1, forge: 0.8, board: 0.4, tavern: 0.3 } },
  { key: 'grinder', name: 'Grinder', description: 'Levels up as fast as possible.', share: 0.12, weights: { fight: 1.3, quest: 0.9, explore: 0.2, trade: 0.4, gather: 0.2, social: 0.1, pvp: 0 }, session: [5, 10], spots: { forge: 0.5, board: 0.6, gate: 0.6 } },
  { key: 'trader', name: 'Trader', description: 'Gathers, buys low and sells high.', share: 0.1, weights: { fight: 0.4, quest: 0.4, explore: 0.3, trade: 1.4, gather: 1.2, social: 0.5, pvp: 0 }, session: [2, 6], spots: { market: 1.2, bank: 0.8, forge: 0.3, plaza: 0.3 } },
  { key: 'questhunter', name: 'Quest Hunter', description: 'Completes every quest available.', share: 0.12, weights: { fight: 0.6, quest: 1.5, explore: 0.6, trade: 0.3, gather: 0.4, social: 0.3, pvp: 0 }, session: [2, 6], spots: { board: 1.2, library: 0.5, tavern: 0.3 } },
  { key: 'casual', name: 'Casual Player', description: 'Plays short sessions, hangs out in town.', share: 0.18, weights: { fight: 0.5, quest: 0.6, explore: 0.5, trade: 0.4, gather: 0.4, social: 1.2, pvp: 0 }, session: [1, 2], spots: { plaza: 1, tavern: 0.8, market: 0.5, bank: 0.2 } },
  { key: 'pvp', name: 'PvP Player', description: 'Hunts other players outside safe zones.', share: 0.08, weights: { fight: 0.7, quest: 0.2, explore: 0.4, trade: 0.3, gather: 0, social: 0.2, pvp: 1.5 }, session: [2, 5], spots: { pvpgate: 1.4, forge: 0.6, tavern: 0.3 } },
  { key: 'collector', name: 'Collector', description: 'Hunts rare, epic and legendary items and loves to show them off.', share: 0.06, weights: { fight: 0.6, quest: 0.4, explore: 0.6, trade: 1.1, gather: 0.3, social: 0.5, pvp: 0 }, session: [2, 6], spots: { market: 1.1, gate: 0.7, bank: 0.4, plaza: 0.3 } },
  { key: 'social', name: 'Social Butterfly', description: 'Always where the people are: squares, taverns, groups.', share: 0.07, weights: { fight: 0.5, quest: 0.5, explore: 0.4, trade: 0.4, gather: 0.2, social: 1.5, pvp: 0 }, session: [2, 5], spots: { plaza: 1.2, tavern: 1.1, board: 0.4, market: 0.4, gate: 0.3 } },
];
export const getBehavior = (k: PlayerBehavior) => BEHAVIORS.find((b) => b.key === k) ?? BEHAVIORS[0];

type Weights = BehaviorDef['weights'];
const blended = new Map<string, { weights: Weights; spots: BehaviorDef['spots'] }>();

/** A player's profile: main behaviour (75%) mixed with the secondary one (25%). */
export function playerProfile(p: { behavior: PlayerBehavior; behavior2?: PlayerBehavior }): { weights: Weights; spots: BehaviorDef['spots'] } {
  const key = `${p.behavior}|${p.behavior2 ?? ''}`;
  let hit = blended.get(key);
  if (hit) return hit;
  const a = getBehavior(p.behavior), b = p.behavior2 ? getBehavior(p.behavior2) : null;
  if (!b) hit = { weights: a.weights, spots: a.spots };
  else {
    const weights = { ...a.weights };
    for (const k of Object.keys(weights) as (keyof Weights)[]) weights[k] = a.weights[k] * 0.75 + b.weights[k] * 0.25;
    const spots: BehaviorDef['spots'] = { ...a.spots };
    for (const [k, v] of Object.entries(b.spots) as [SpotKind, number][]) spots[k] = Math.max(spots[k] ?? 0, v * 0.6);
    hit = { weights, spots };
  }
  blended.set(key, hit);
  return hit;
}

export const playerWeights = (p: { behavior: PlayerBehavior; behavior2?: PlayerBehavior }) => playerProfile(p).weights;

/** "PvP Player + Trader" style label (English source names). */
export const profileNames = (p: { behavior: PlayerBehavior; behavior2?: PlayerBehavior }): string[] =>
  [getBehavior(p.behavior).name, ...(p.behavior2 ? [getBehavior(p.behavior2).name] : [])];

export const CLASS_SHARES: [ClassKey, number][] = [['warrior', 0.26], ['mage', 0.2], ['archer', 0.2], ['rogue', 0.17], ['paladin', 0.17]];

/** Satisfaction effect of each factor event, and how it reads in feedback. */
export const FACTORS: Record<FactorKey, { delta: number; label: string; positive: boolean }> = {
  combat: { delta: 0.6, label: 'Fun fights', positive: true },
  levelup: { delta: 6, label: 'Levelling up', positive: true },
  quest: { delta: 7, label: 'Quests', positive: true },
  loot: { delta: 2, label: 'Good loot', positive: true },
  explore: { delta: 3, label: 'Exploring the world', positive: true },
  trade: { delta: 1, label: 'Trading', positive: true },
  social: { delta: 0.4, label: 'Hanging out in town', positive: true },
  death: { delta: -6, label: 'Dying', positive: false },
  noContent: { delta: -2, label: 'Nothing to fight at my level', positive: false },
  tooHard: { delta: -3, label: 'Monsters too strong', positive: false },
  noQuests: { delta: -1.5, label: 'Not enough quests', positive: false },
  crowded: { delta: -1.5, label: 'Crowded hunting spots', positive: false },
  expensive: { delta: -1.5, label: 'Prices too high', positive: false },
  poor: { delta: -1, label: 'Hard to earn gold', positive: false },
  pvpKilled: { delta: -8, label: 'Killed by other players', positive: false },
  boredom: { delta: -1, label: 'Boredom', positive: false },
  queue: { delta: -4, label: 'Server full / queues', positive: false },
  unpaid: { delta: -4, label: 'Quest rewards not paid', positive: false },
  cheaters: { delta: -3, label: 'Cheaters ruin the game', positive: false },
  justice: { delta: 4, label: 'Cheaters get banned', positive: true },
  antiCheatPain: { delta: -1, label: 'Intrusive anti-cheat', positive: false },
  event: { delta: 2, label: 'World events', positive: true },
  clan: { delta: 0.5, label: 'Clan friends', positive: true },
  raid: { delta: 6, label: 'Epic boss raids', positive: true },
  drama: { delta: -3, label: 'Clan drama', positive: false },
  p2w: { delta: -3, label: 'Pay-to-win shop', positive: false },
  patch: { delta: 3, label: 'Fresh patches & content', positive: true },
  bugs: { delta: -2, label: 'Bugs everywhere', positive: false },
  nerf: { delta: -5, label: 'My class got nerfed', positive: false },
  season: { delta: 2, label: 'Competitive seasons', positive: true },
  friends: { delta: 0.6, label: 'Playing with friends', positive: true },
  friendsLeft: { delta: -4, label: 'My friends quit', positive: false },
  home: { delta: 0.3, label: 'Having a room of my own', positive: true },
};

const PREFIX = ['Dark', 'Shadow', 'Pixel', 'Iron', 'Silent', 'Crimson', 'Lucky', 'Frost', 'Storm', 'Mighty', 'Sneaky', 'Epic', 'Lazy', 'Golden', 'Wild', 'Cosmic',
  'Toxic', 'Holy', 'Night', 'Blood', 'Steel', 'Ancient', 'Crazy', 'Sleepy', 'Angry', 'Tiny', 'Big', 'Fluffy', 'Savage', 'Royal', 'Rusty', 'Salty', 'Turbo', 'Mega', 'Ultra', 'Void', 'Rune', 'Ember', 'Ghost', 'Thunder'];
const ROOT = ['Wolf', 'Blade', 'Panda', 'Mage', 'Knight', 'Fox', 'Dragon', 'Raven', 'Slayer', 'Hunter', 'Bard', 'Tiger', 'Owl', 'Goblin', 'Lord', 'Kitten',
  'Reaper', 'Healer', 'Tank', 'Potato', 'Ninja', 'Paladin', 'Rogue', 'Wizard', 'Viking', 'Samurai', 'Pirate', 'Bear', 'Hawk', 'Moth', 'Toad', 'Cat', 'Duck', 'Squid', 'Golem', 'Lich', 'Elf', 'Orc', 'Monk', 'Druid'];
const UA = ['Bogdan', 'Taras', 'Oksana', 'Kozak', 'Mavka', 'Lisovyk', 'Vovk', 'Sokil', 'Zirka', 'Bandura', 'Kharakternyk', 'Molfar', 'Chumak', 'Hetman', 'Varenyk', 'Borshch', 'Salo', 'Lelek', 'Kalyna', 'Dnipro', 'Perun', 'Domovyk', 'Vedmid', 'Yizhak'];
const FIRST = ['Kevin', 'Olena', 'Max', 'Anya', 'Dima', 'Sasha', 'Lena', 'Ivan', 'Kate', 'Petro', 'Ira', 'Nazar', 'Sofia', 'Artem', 'Yulia', 'Steve'];
const FUNNY = ['NoobMaster', 'AFK_', 'LagMaster', 'IAmTank', 'HealMePls', 'NotABot', 'Leeroy', 'BigPotato', 'LootGoblin', 'ClickClick', 'OneMoreRun', 'WipeLord', 'DPSmeter', 'NoMana', 'BrbFood', 'MomsHero'];
const TITLES = ['Sir', 'Lady', 'Lord', 'Dr', 'Captain', 'King', 'Queen', 'Master', 'Big', 'Lil'];

/** Gamer-tag style names in many flavours (they look like a real MMO server's player list). */
export function playerName(rand: () => number): string {
  const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)];
  const n = Math.floor(rand() * 99);
  const year = 1990 + Math.floor(rand() * 20);
  const r = rand();
  if (r < 0.12) return `${pick(UA)}_${n}`;
  if (r < 0.2) return `xX${pick(ROOT)}${pick(['', 'Slayer', 'Killer', 'Lord'])}Xx`;
  if (r < 0.28) return `${pick(FIRST)}${year}`;
  if (r < 0.35) return `${pick(TITLES)}${pick(ROOT)}`;
  if (r < 0.41) return `${pick(FUNNY)}${pick(FUNNY).endsWith('_') ? pick(FIRST) : rand() < 0.5 ? n : ''}`.replace(/_$/, '');
  if (r < 0.46) return `${pick(PREFIX)}${pick(ROOT)}TV`;
  if (r < 0.51) return `${pick(PREFIX).toUpperCase()}_${pick(ROOT).toUpperCase()}`;
  if (r < 0.57) return `${pick(ROOT).toLowerCase()}_${pick(PREFIX).toLowerCase()}${rand() < 0.5 ? n : ''}`;
  if (r < 0.62) return `${pick(PREFIX)}${pick(UA)}`;
  if (r < 0.67) return `The${pick(PREFIX)}${pick(ROOT)}`;
  return `${pick(PREFIX)}${pick(ROOT)}${r < 0.85 ? n : ''}`;
}
