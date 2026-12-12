import { useState } from 'react';
import { SET_THEMES, SET_TIERS, setKey, targetSetPrice } from '@/data/gearSets';
import { t } from '@/i18n';
import type { NpcDef } from '@/models/entities';
import type { GameSession } from '@/session/GameSession';
import { merchantSetTiers, sellsSets, worldSets } from '@/systems/rpg/gearSets';
import { toast } from '@/stores/toastStore';

/**
 * Which gear tiers a merchant offers: complete sets (made to order) and single pieces on the shelves.
 * Better tiers cost more, so unlocking them is what lets high-level players spend their gold.
 */
export function ShopGearPanel({ session, npc }: { session: GameSession; npc: NpcDef }) {
  const [tier, setTier] = useState(SET_TIERS[3]?.key ?? 1);
  const up = (shop: NpcDef['shop'], label: string) => session.entities.update('npcs', npc.id, { shop }, label);
  const sets = worldSets(session.runtime.entities.list('items'));
  const tiers = merchantSetTiers(npc);
  const players = session.runtime.sim.players;
  const atLevel = (lv: number) => players.filter((p) => p.level >= lv).length;

  const toggle = (k: number) => {
    const next = tiers.includes(k) ? tiers.filter((x) => x !== k) : [...tiers, k].sort((a, b) => a - b);
    up({ ...npc.shop, sellsSets: true, setTiers: next }, t('Change set tiers'));
  };

  const stock = () => {
    const ids = new Set(npc.shop.items.map((s) => s.itemId));
    const add: NpcDef['shop']['items'] = [];
    for (const th of SET_THEMES) for (const it of sets.get(setKey(th.key, tier)) ?? []) if (!ids.has(it.id)) add.push({ itemId: it.id, stock: 2, maxStock: 2 });
    if (!add.length) { toast(t('This merchant already sells every piece of that tier.'), 'info'); return; }
    up({ ...npc.shop, items: [...npc.shop.items, ...add] }, t('Stock gear'));
    toast(t('Added {n} pieces to the shelves.', { n: add.length }), 'success');
  };

  const clearGear = () => {
    const setIds = new Set([...sets.values()].flat().map((i) => i.id));
    up({ ...npc.shop, items: npc.shop.items.filter((s) => !setIds.has(s.itemId)) }, t('Remove gear from shop'));
  };

  if (!sets.size) return <div className="hint">{t('This world has no gear sets yet.')}</div>;
  return (
    <div className="section">
      <div className="hint">{t('Complete sets this merchant makes to order. Better tiers cost more; players only buy tiers they have reached.')}</div>
      {!sellsSets(npc) && <div className="hint">{t('Ticking a tier makes this merchant sell sets.')}</div>}
      {SET_TIERS.map((tr) => (
        <label key={tr.key} className="check" title={t('Players at this level or higher: {n}', { n: atLevel(tr.level) })}>
          <input type="checkbox" checked={sellsSets(npc) && tiers.includes(tr.key)} onChange={() => toggle(tr.key)} />
          {' '}{t(tr.name)} · {t('Lv')} {tr.level} · ~{targetSetPrice(tr.level)} {session.runtime.rpg.economy.currencyName}
          <span className="hint"> · 👥 {atLevel(tr.level)}</span>
        </label>
      ))}
      <div className="row" style={{ gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
        <select value={tier} onChange={(e) => setTier(+e.target.value)}>
          {SET_TIERS.map((tr) => <option key={tr.key} value={tr.key}>{t(tr.name)} ({t('Lv')} {tr.level})</option>)}
        </select>
        <button className="btn small primary" onClick={stock}>+ {t('Put single pieces on the shelves')}</button>
        <button className="btn small" onClick={clearGear}>{t('Remove set pieces')}</button>
      </div>
    </div>
  );
}
