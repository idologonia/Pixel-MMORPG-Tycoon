import { useMemo, useState } from 'react';
import type { EntityId } from '@/core/ids';
import { parseSet, SET_THEMES, SET_TIERS, setKey } from '@/data/gearSets';
import { EQUIP_SLOTS, STAT_KEYS, rarityColor } from '@/data/rpgDefaults';
import { t } from '@/i18n';
import type { GameSession } from '@/session/GameSession';
import { sellsSet, setPrice, worldSets } from '@/systems/rpg/gearSets';
import { toast } from '@/stores/toastStore';
import { useEntityList } from '../hooks/useEntities';
import { ItemIcon } from './ItemIcon';

/** Ready-made gear sets: themes × level tiers, what's inside, stats and price. */
export function GearSetsView({ session, onBack, onOpen }: { session: GameSession; onBack: () => void; onOpen: (id: EntityId) => void }) {
  const items = useEntityList(session, 'items');
  const npcs = useEntityList(session, 'npcs');
  const sets = useMemo(() => worldSets(items), [items]);
  const [sel, setSel] = useState(setKey('knight', 0));
  const eco = session.runtime.rpg.economy;
  const info = parseSet(sel);
  const pieces = sets.get(sel) ?? [];
  const sellers = npcs.filter((n) => sellsSet(n, sel));
  const owners = session.runtime.sim.players.filter((p) => pieces.length > 0 && pieces.every((it) => p.equipment[it.slot] === it.id)).length;
  const total = (k: keyof (typeof pieces)[number]['stats']) => pieces.reduce((n, it) => n + (it.stats[k] ?? 0), 0);
  const add = () => {
    const n = session.entities.addGearSets();
    toast(n ? t('Added {n} set pieces to the item database.', { n }) : t('This world already has every gear set.'), n ? 'success' : 'info');
  };

  return (
    <div className="tab-page">
      <div className="panel tab-list">
        <div className="panel-header">{t('Gear sets')}
          <button className="btn small" onClick={onBack}>← {t('Items')}</button>
        </div>
        <div className="section">
          <div className="hint">{t('Complete outfits for players who don\'t want to collect every piece. Blacksmiths sell a whole set at once (10% cheaper than the pieces); every piece is also a normal item for loot, shops and quests.')}</div>
          {sets.size === 0 && <div className="feedback"><b>{t('This world has no gear sets yet.')}</b></div>}
          <button className="btn small primary" onClick={add}>+ {t('Add gear sets to this world')}</button>
          <div className="hint">{sellers.length ? t('Sold by: {list}', { list: sellers.map((n) => n.name).slice(0, 6).join(', ') }) : t('No merchant sells this tier. Open a blacksmith → Gear for sale and tick it.')}</div>
        </div>
        <div className="table-scroll scroll">
          <table className="data-table">
            <thead><tr><th>{t('Set')}</th>{SET_TIERS.map((tier) => <th key={tier.key}>{t(tier.name)} <span className="hint">{t('Lv')} {tier.level}</span></th>)}</tr></thead>
            <tbody>
              {SET_THEMES.map((th) => (
                <tr key={th.key}>
                  <td title={t(th.description)}>{t(th.name)}</td>
                  {SET_TIERS.map((tier) => {
                    const k = setKey(th.key, tier.key);
                    const p = sets.get(k);
                    return (
                      <td key={k} className={sel === k ? 'active' : ''} onClick={() => setSel(k)} style={{ cursor: 'pointer' }}>
                        {p ? <span style={{ display: 'inline-flex', gap: 2 }}>{p.slice(0, 3).map((it) => <ItemIcon key={it.id} item={it} size={14} />)}</span> : <span className="hint">—</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="panel tab-detail scroll">
        <div className="panel-header">{info ? t('{theme} set ({tier})', { theme: t(info.theme.name), tier: t(info.tier.name) }) : t('Set')}</div>
        <div className="section">
          {info && <div className="hint">{t(info.theme.description)}</div>}
          {info && <div className="hint">{t('For')}: {info.theme.classes.map((c) => t(session.runtime.rpg.progression.classes.find((x) => x.key === c)?.name ?? c)).join(', ')} · {t('Level requirement')}: {info.tier.level}</div>}
          {pieces.length === 0 ? <div className="hint">{t('This set is not in the world. Add the gear sets first.')}</div> : (
            <>
              <table className="data-table">
                <thead><tr><th /><th>{t('Item')}</th><th>{t('Equip slot')}</th><th>{t('Stats')}</th></tr></thead>
                <tbody>
                  {pieces.map((it) => (
                    <tr key={it.id} onClick={() => onOpen(it.id)} style={{ cursor: 'pointer' }} title={t('Open in the item editor')}>
                      <td><ItemIcon item={it} size={22} /></td>
                      <td style={{ color: rarityColor(it.rarity) }}>{it.name}{it.twoHanded ? ` · ${t('two-handed')}` : ''}</td>
                      <td>{t(EQUIP_SLOTS.find((s) => s.key === it.slot)?.label ?? it.slot)}</td>
                      <td>{STAT_KEYS.filter((s) => it.stats[s.key]).map((s) => `${t(s.label)} ${it.stats[s.key]! > 0 ? '+' : ''}${it.stats[s.key]}`).join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="price-box">
                <div className="kv"><span>{t('Whole set')}</span><span>{setPrice(pieces, eco)} {eco.currencyName}</span></div>
                <div className="kv"><span>{t('Total attack / defense')}</span><span>{total('attack')} / {total('defense')}</span></div>
                <div className="kv"><span>{t('Players wearing the full set')}</span><span>{owners}</span></div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
