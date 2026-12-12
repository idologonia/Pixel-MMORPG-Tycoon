import { t } from '@/i18n';
import type { NpcDef } from '@/models/entities';
import type { GameSession } from '@/session/GameSession';
import { BUY_CATEGORIES, buyCategories, isBuyer, tradeFund } from '@/systems/rpg/gearSets';
import { NumberInput } from '../../components/Fields';

const LABELS: Record<string, string> = { weapon: 'Weapons', armor: 'Armour', accessory: 'Accessories', potion: 'Potions', food: 'Food', resource: 'Resources (hides, ore, wood…)', material: 'Materials', misc: 'Misc' };

/** Who buys what: players sell their loot and spare gear to NPCs that take that kind of item. */
export function BuyerPanel({ session, npc }: { session: GameSession; npc: NpcDef }) {
  const up = (shop: Partial<NpcDef['shop']>, label: string) => session.entities.update('npcs', npc.id, { shop: { ...npc.shop, ...shop } }, label);
  const cats = buyCategories(npc);
  const toggle = (c: string) => up({ buys: cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c] }, t('Change what this NPC buys'));
  const cur = session.runtime.rpg.economy.currencyName;
  return (
    <div className="section">
      {!npc.shop.enabled && (
        <label className="check"><input type="checkbox" checked={!!npc.shop.buyer} onChange={(e) => up({ buyer: e.target.checked }, t('Toggle buyer'))} /> {t('Buys items from players (no shop needed)')}</label>
      )}
      {(npc.shop.enabled || npc.shop.buyer) && (
        <>
          <div className="hint">{t('Players bring their spare loot and gear here. Only ticked kinds of items are bought.')}</div>
          {BUY_CATEGORIES.map((c) => (
            <label key={c} className="check"><input type="checkbox" checked={cats.includes(c)} onChange={() => toggle(c)} /> {t(LABELS[c])}</label>
          ))}
          <div className="row" style={{ gap: 6, marginTop: 4 }}>
            <button className="btn small" onClick={() => up({ buys: [...BUY_CATEGORIES] }, t('Change what this NPC buys'))}>{t('Buys everything')}</button>
            {npc.shop.buys && <button className="btn small" onClick={() => up({ buys: undefined }, t('Change what this NPC buys'))}>{t('Default for type')}</button>}
          </div>
          <div className="hint" style={{ marginTop: 6 }}>{t('Trade fund ({cur}): the town tops the purse back up to this over a few hours, so the NPC never runs out of coins for buying.', { cur })}</div>
          <NumberInput value={tradeFund(npc)} min={0} max={1e7} onChange={(fund) => up({ fund }, t('Edit trade fund'))} />
          {!isBuyer(npc) && <div className="hint">{t('Buys nothing right now.')}</div>}
        </>
      )}
    </div>
  );
}
