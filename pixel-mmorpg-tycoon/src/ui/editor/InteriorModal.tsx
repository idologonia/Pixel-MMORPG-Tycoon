import { useEffect, useRef, useState } from 'react';
import { FURNITURE, furnishLayout, getFurniture, INTERIOR_SIZES, interiorSize, SEATS } from '@/data/furniture';
import { getObjectDef } from '@/data/objects';
import { t } from '@/i18n';
import type { Furniture, FurnitureKind, InteriorSize, MapObject } from '@/models/entities';
import type { GameSession } from '@/session/GameSession';
import { audio } from '@/audio/AudioEngine';
import { toast } from '@/stores/toastStore';
import { Modal } from '../components/Modal';
import { SpritePreview } from '../components/SpritePreview';
import { useEntity } from '../hooks/useEntities';
import { useSimTick } from '../sim/useSimTick';

const CELL = 40;

/** Pixel furniture, drawn into a CELL×CELL square at (x, y). */
export function drawFurniture(g: CanvasRenderingContext2D, kind: FurnitureKind, x: number, y: number, time = 0): void {
  const r = (dx: number, dy: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h); };
  switch (kind) {
    case 'spawn': {
      const glow = 0.6 + 0.4 * Math.sin(time / 300);
      r(8, 26, 24, 8, '#3a3f5c');
      r(12, 6, 16, 22, '#5aa9e6');
      r(15, 9, 10, 16, `rgba(220,245,255,${glow})`);
      r(18, 2, 4, 4, '#ffffff');
      break;
    }
    case 'bed': r(4, 6, 32, 30, '#6b3f22'); r(6, 8, 28, 10, '#f2f2f2'); r(6, 18, 28, 16, '#b02e3a'); r(6, 18, 28, 3, '#d9485a'); break;
    case 'table': r(4, 10, 32, 18, '#8a5a34'); r(4, 10, 32, 4, '#a8733f'); r(6, 28, 4, 8, '#5a381d'); r(30, 28, 4, 8, '#5a381d'); r(16, 14, 8, 6, '#e8d9a8'); break;
    case 'chair': r(12, 6, 16, 10, '#7a4c28'); r(12, 16, 16, 8, '#a8733f'); r(12, 24, 3, 10, '#5a381d'); r(25, 24, 3, 10, '#5a381d'); break;
    case 'counter': r(0, 12, 40, 22, '#6b4226'); r(0, 12, 40, 5, '#9c6a3c'); r(6, 4, 6, 8, '#d9b44a'); r(26, 6, 6, 6, '#5aa9e6'); break;
    case 'barrel': r(10, 6, 20, 30, '#8a5a34'); r(10, 10, 20, 3, '#555'); r(10, 28, 20, 3, '#555'); r(12, 6, 16, 3, '#a8733f'); break;
    case 'fireplace': {
      r(2, 2, 36, 36, '#6e6e78'); r(4, 4, 32, 4, '#8a8a96'); r(8, 14, 24, 22, '#1c1c22');
      const f = Math.floor(time / 150) % 2;
      r(12, 24 - f * 2, 16, 12 + f * 2, '#f2a03a'); r(16, 20 - f, 8, 10, '#ffd23f'); break;
    }
    case 'rug': r(2, 6, 36, 28, '#7b2d55'); r(6, 10, 28, 20, '#b04a7a'); r(14, 16, 12, 8, '#f2c14e'); break;
    case 'plant': r(14, 24, 12, 12, '#a0522d'); r(10, 8, 8, 16, '#3f8f3a'); r(20, 4, 8, 20, '#6cc551'); r(16, 12, 8, 8, '#4caf50'); break;
    case 'shelf': r(4, 2, 32, 36, '#6b4226'); for (const yy of [6, 18, 30]) { r(6, yy, 28, 3, '#9c6a3c'); r(8, yy - 6, 5, 6, '#5aa9e6'); r(16, yy - 5, 4, 5, '#e2574c'); r(24, yy - 6, 6, 6, '#f2c14e'); } break;
    case 'stool': r(12, 14, 16, 6, '#a8733f'); r(12, 14, 16, 2, '#c08a5a'); r(13, 20, 3, 14, '#5a381d'); r(24, 20, 3, 14, '#5a381d'); break;
    case 'bench_in': r(2, 16, 36, 7, '#a8733f'); r(2, 16, 36, 2, '#c08a5a'); r(4, 23, 4, 12, '#5a381d'); r(32, 23, 4, 12, '#5a381d'); break;
    case 'desk': r(2, 12, 36, 14, '#7a4c28'); r(2, 12, 36, 3, '#a8733f'); r(4, 26, 4, 10, '#5a381d'); r(32, 26, 4, 10, '#5a381d'); r(8, 6, 10, 7, '#efe0bc'); r(26, 4, 3, 9, '#3a2a1a'); break;
    case 'wardrobe': r(6, 0, 28, 38, '#6b4226'); r(8, 2, 11, 34, '#8a5a34'); r(21, 2, 11, 34, '#8a5a34'); r(17, 16, 2, 4, '#f2c14e'); r(21, 16, 2, 4, '#f2c14e'); break;
    case 'chest': r(6, 14, 28, 20, '#8a5a34'); r(6, 14, 28, 6, '#a8733f'); r(6, 20, 28, 2, '#555'); r(18, 20, 4, 6, '#f2c14e'); r(6, 14, 3, 20, '#555'); r(31, 14, 3, 20, '#555'); break;
    case 'bookshelf': { r(4, 2, 32, 36, '#5a381d'); const cs = ['#b02e3a', '#3a6ad2', '#4caf50', '#f2c14e', '#8a5ad2', '#e8e4d4']; for (const yy of [4, 15, 26]) { for (let i = 0; i < 6; i++) r(6 + i * 5, yy + (i % 2), 4, 9 - (i % 2), cs[(i + yy) % cs.length]); r(5, yy + 9, 30, 2, '#9c6a3c'); } break; }
    case 'alchemy': r(2, 16, 36, 10, '#5a381d'); r(4, 26, 4, 10, '#3a2a1a'); r(32, 26, 4, 10, '#3a2a1a'); r(6, 8, 6, 8, '#4caf50'); r(16, 4, 6, 12, '#b56cff'); r(26, 10, 8, 6, '#d23a3a'); r(18, 2, 2, 2, '#ffffff'); r(8, 6, 2, 2, '#b8f0a0'); break;
    case 'crystal': { const p = 0.5 + 0.5 * Math.sin(time / 400); r(10, 28, 20, 8, '#4a3a2c'); r(12, 10, 16, 18, `rgba(127,215,255,${0.6 + p * 0.4})`); r(14, 12, 4, 4, '#ffffff'); r(16, 6, 8, 4, `rgba(180,140,255,${0.5 + p * 0.5})`); break; }
    case 'workbench': r(2, 14, 36, 10, '#8a5a34'); r(2, 14, 36, 3, '#a8733f'); r(4, 24, 4, 12, '#5a381d'); r(32, 24, 4, 12, '#5a381d'); r(8, 8, 12, 4, '#9aa2ac'); r(24, 6, 3, 8, '#5e3b20'); r(23, 5, 6, 3, '#9aa2ac'); break;
    case 'anvil': r(6, 10, 28, 8, '#4a4f58'); r(2, 10, 8, 4, '#4a4f58'); r(6, 10, 28, 2, '#7f8893'); r(14, 18, 12, 8, '#3a3f48'); r(10, 26, 20, 10, '#5e3b20'); break;
    case 'forge': { r(2, 6, 36, 32, '#5f6168'); r(4, 6, 32, 4, '#8d8f96'); r(8, 16, 24, 16, '#1c1c22'); const f = Math.floor(time / 130) % 2; r(10, 24 - f * 2, 20, 8 + f * 2, '#f2a03a'); r(14, 22 - f, 12, 6, '#ffd23f'); r(16, 0, 8, 6, '#4a4f58'); break; }
    case 'weapon_rack': r(4, 4, 32, 4, '#5a381d'); r(4, 30, 32, 6, '#5a381d'); for (const x of [8, 18, 28]) { r(x, 2, 3, 30, '#c8d0d8'); r(x - 2, 24, 7, 2, '#f2c14e'); } break;
    case 'armor_stand': r(18, 30, 4, 6, '#5a381d'); r(10, 34, 20, 3, '#5a381d'); r(12, 10, 16, 18, '#9aa2ac'); r(14, 2, 12, 9, '#c8d0d8'); r(16, 5, 8, 2, '#1a1020'); r(12, 10, 16, 3, '#c8d0d8'); r(19, 12, 2, 14, '#7f8893'); break;
    case 'bar': r(0, 10, 40, 26, '#5a381d'); r(0, 10, 40, 6, '#9c6a3c'); r(0, 16, 40, 2, '#3a2a1a'); r(6, 2, 5, 8, '#f2c14e'); r(7, 0, 3, 2, '#e8e4d4'); r(26, 4, 6, 6, '#e8e4d4'); break;
    case 'keg': r(6, 8, 28, 24, '#8a5a34'); r(6, 8, 28, 3, '#555'); r(6, 29, 28, 3, '#555'); r(6, 18, 28, 2, '#555'); r(18, 30, 4, 6, '#3a2a1a'); r(19, 34, 2, 2, '#b8b8b8'); break;
    case 'dishes': r(4, 18, 32, 4, '#e8e4d4'); r(6, 14, 10, 4, '#d8d0c0'); r(22, 12, 8, 6, '#c8c8d8'); r(24, 10, 4, 2, '#9fd3ff'); r(10, 15, 3, 2, '#c9883a'); break;
    case 'display': r(2, 8, 36, 28, '#6b4226'); r(4, 10, 32, 14, 'rgba(180,220,255,0.55)'); r(8, 14, 6, 8, '#c8d0d8'); r(18, 16, 6, 6, '#f2c14e'); r(28, 13, 5, 9, '#b56cff'); r(4, 10, 32, 2, '#ffffff'); break;
    case 'altar': { r(4, 16, 32, 20, '#d8d0c0'); r(4, 16, 32, 4, '#f5f0e0'); r(8, 22, 24, 2, '#f2c14e'); const p = 0.5 + 0.5 * Math.sin(time / 500); r(16, 4, 8, 10, `rgba(242,193,78,${0.6 + p * 0.4})`); r(19, 0, 2, 16, '#f2c14e'); r(15, 5, 10, 2, '#f2c14e'); break; }
    case 'candle': { const f = Math.floor(time / 160) % 2; for (const [cx, ch] of [[10, 16], [20, 22], [30, 12]]) { r(cx, 36 - ch, 4, ch, '#f5f0e0'); r(cx + 1, 31 - ch - f, 2, 4 + f, '#ffd23f'); r(cx + 1, 33 - ch, 2, 2, '#f2a03a'); } r(6, 34, 30, 3, '#b0832a'); break; }
    case 'chandelier': { r(19, 0, 2, 10, '#555'); r(6, 10, 28, 4, '#b0832a'); const f = Math.floor(time / 180) % 2; for (const x of [6, 13, 20, 27, 33]) { r(x, 14, 2, 6, '#f5f0e0'); r(x, 10 - f, 2, 4, '#ffd23f'); } break; }
    case 'painting': r(4, 4, 32, 24, '#b0832a'); r(7, 7, 26, 18, '#5aa9e6'); r(7, 17, 26, 8, '#4caf50'); r(22, 9, 6, 6, '#f2c14e'); r(10, 13, 8, 4, '#2a6a26'); break;
    case 'curtain': r(2, 0, 36, 4, '#5a381d'); r(2, 4, 14, 34, '#b02e3a'); r(24, 4, 14, 34, '#b02e3a'); for (const x of [5, 10, 27, 32]) r(x, 4, 2, 34, '#7a1a2a'); r(16, 4, 8, 30, '#9fd3ff'); break;
    case 'vase': r(14, 14, 12, 20, '#3a6ad2'); r(12, 20, 16, 10, '#3a6ad2'); r(16, 12, 8, 3, '#5a8ae6'); r(14, 22, 12, 2, '#f2c14e'); r(16, 4, 3, 9, '#4caf50'); r(21, 2, 3, 10, '#4caf50'); r(15, 2, 4, 4, '#e2574c'); r(21, 0, 4, 4, '#f2c14e'); break;
  }
}

/** Walk into a building: place furniture (beds, spawn point…) and see who is inside. */
export function InteriorModal({ session, objectId, onClose }: { session: GameSession; objectId: string; onClose: () => void }) {
  useSimTick(500);
  const o = useEntity(session, 'objects', objectId) as MapObject | undefined;
  const [tool, setTool] = useState<FurnitureKind | 'erase'>('bed');
  const canvas = useRef<HTMLCanvasElement>(null);
  const roomSize: InteriorSize = o?.interior?.size ?? 'medium';
  const size = interiorSize(o?.kind ?? 'house_small', roomSize);
  const furniture = o?.interior?.furniture ?? [];
  const guests = o ? session.guestsOf(o) : [];

  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const c = canvas.current;
      if (c) {
        const g = c.getContext('2d')!;
        g.imageSmoothingEnabled = false;
        for (let y = 0; y < size.h; y++) for (let x = 0; x < size.w; x++) {
          const wall = y === 0 || x === 0 || x === size.w - 1;
          g.fillStyle = wall ? (y === 0 ? '#5b4636' : '#4a3a2c') : (x + y) % 2 ? '#8a5f3a' : '#94683f';
          g.fillRect(x * CELL, y * CELL, CELL, CELL);
          if (!wall) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x * CELL, y * CELL + CELL - 2, CELL, 2); }
          if (y === 0 && x % 3 === 1) { g.fillStyle = '#9fd3ff'; g.fillRect(x * CELL + 10, 8, 20, 16); g.fillStyle = '#5b4636'; g.fillRect(x * CELL + 19, 8, 2, 16); }
        }
        // Door at the bottom centre.
        const dx = Math.floor(size.w / 2);
        g.fillStyle = '#2a1c12';
        g.fillRect(dx * CELL + 4, (size.h - 1) * CELL + 20, CELL - 8, 20);
        for (const f of furniture) drawFurniture(g, f.kind, f.x * CELL, f.y * CELL, performance.now());
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [furniture, size.w, size.h]);

  if (!o) return null;
  const def = getObjectDef(o.kind);

  const save = (next: Furniture[], label: string) => {
    session.entities.lastError = null;
    session.entities.update('objects', o.id, { interior: { furniture: next, ...(o.interior?.size ? { size: o.interior.size } : {}) } }, label);
    const err = session.entities.lastError;
    if (err) toast(err, 'error');
    else audio.play('place');
  };

  const click = (e: React.MouseEvent<HTMLCanvasElement>, erase = false) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * size.w);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * size.h);
    if (x <= 0 || x >= size.w - 1 || y <= 0 || y >= size.h) return;
    const here = furniture.find((f) => f.x === x && f.y === y);
    if (erase || tool === 'erase') { if (here) save(furniture.filter((f) => f !== here), t('Remove furniture')); return; }
    if (y === size.h - 1 && x === Math.floor(size.w / 2)) { toast(t('Keep the door free.'), 'error'); return; }
    if (tool === 'spawn' && furniture.some((f) => f.kind === 'spawn' && f !== here)) { toast(t('One spawn point per building.'), 'error'); return; }
    const rest = furniture.filter((f) => f !== here);
    save([...rest, { kind: tool, x, y }], t('Place {name}', { name: t(getFurniture(tool).name) }));
  };

  // Guests sit at beds, then chairs/tables, then anywhere.
  const seats = [...furniture.filter((f) => f.kind === 'bed'), ...furniture.filter((f) => SEATS.has(f.kind) || f.kind === 'table')];

  /** Change the room size; furniture that no longer fits is dropped. */
  const resize = (next: InteriorSize) => {
    const s2 = interiorSize(o.kind, next);
    const keep = furniture.filter((f) => f.x < s2.w - 1 && f.y < s2.h - 1);
    if (keep.length < furniture.length) toast(t('{n} piece(s) of furniture did not fit and were removed.', { n: furniture.length - keep.length }), 'info');
    session.entities.lastError = null;
    session.entities.update('objects', o.id, { interior: { furniture: keep, size: next } }, t('Room size'));
    if (session.entities.lastError) toast(session.entities.lastError, 'error');
  };
  /** Fill the room with furniture that suits the building (spawn points and rented beds stay). */
  const autoFurnish = () => save(furnishLayout(o.kind, roomSize, furniture.filter((f) => f.kind === 'spawn' || f.ownerId)), t('Furnish automatically'));
  const hasSpawn = furniture.some((f) => f.kind === 'spawn');
  const hasBed = furniture.some((f) => f.kind === 'bed');

  return (
    <Modal title={`${o.name ?? t(def?.name ?? '')} · ${t('Inside')}`} onClose={onClose} width={Math.min(980, size.w * CELL + 300)}
      actions={<button className="btn" onClick={onClose}>{t('Leave the building')}</button>}>
      <div className="interior">
        <div className="interior-room" style={{ width: size.w * CELL, height: size.h * CELL }}>
          <canvas ref={canvas} width={size.w * CELL} height={size.h * CELL} onClick={(e) => click(e)} onContextMenu={(e) => click(e, true)} />
          {guests.slice(0, 24).map((p, i) => {
            const s = seats[i % Math.max(1, seats.length)];
            const x = s ? s.x : 1 + (i % (size.w - 2));
            const y = s ? s.y : 1 + Math.floor(i / (size.w - 2));
            return <div key={p.id} className="interior-guest" style={{ left: x * CELL + (i >= seats.length ? 0 : 4), top: y * CELL - 8 }} title={`${p.name} · ${t('Lv')} ${p.level}`}><SpritePreview frame={`pl:${p.classKey}:0`} box={32} /></div>;
          })}
        </div>
        <div className="interior-side">
          <div className="el-title">{t('Room size')}</div>
          <div className="chip-row">
            {INTERIOR_SIZES.map((z) => (
              <button key={z.key} className={`btn small ${roomSize === z.key ? 'active' : ''}`} onClick={() => resize(z.key)}>
                {t(z.name)} {interiorSize(o.kind, z.key).w}×{interiorSize(o.kind, z.key).h}{session.studio.standard && z.cost ? ` · $${z.cost}` : ''}
              </button>
            ))}
          </div>
          <button className="btn small" onClick={autoFurnish} title={t('Places furniture that suits this building (tavern, smithy, shop, temple, home…). Spawn points and rented beds stay.')}>🪑 {t('Furnish automatically')}</button>
          <div className="el-title">{t('Furniture')}</div>
          <div className="furniture-grid">
            {FURNITURE.map((f) => (
              <button key={f.key} className={`sprite-btn ${tool === f.key ? 'active' : ''}`} onClick={() => setTool(f.key)} title={f.hint ? t(f.hint) : t(f.name)}>
                <FurnitureIcon kind={f.key} />
                <span>{t(f.name)}{session.studio.standard ? ` · $${f.cost}` : ''}</span>
              </button>
            ))}
            <button className={`sprite-btn ${tool === 'erase' ? 'active' : ''}`} onClick={() => setTool('erase')}><span>✕ {t('Erase')}</span></button>
          </div>
          <div className="hint">{t('Click to place, right-click to remove.')}</div>
          <div className={`feedback ${hasSpawn ? 'good' : ''}`}>
            <b>{hasSpawn ? t('Players spawn here') : t('No spawn point')}</b>
            <div className="hint">{t('With a spawn point, players log in inside and walk out of the door — perfect for a tavern in town.')}</div>
          </div>
          {(o.kind === 'hotel' || o.kind === 'tavern') && hasBed && (
            <div className="feedback good">
              <b>{t('Rooms rented: {a} / {b}', { a: furniture.filter((f) => f.kind === 'bed' && f.ownerId && session.players.get(f.ownerId)).length, b: furniture.filter((f) => f.kind === 'bed').length })}</b>
              <div className="hint">{furniture.filter((f) => f.kind === 'bed' && f.ownerId).map((f) => session.players.get(f.ownerId!)?.name).filter(Boolean).slice(0, 8).join(', ') || t('Every bed is a room players can rent.')}</div>
            </div>
          )}
          <div className={`feedback ${hasBed ? 'good' : ''}`}>
            <b>{t('Guests inside: {n}', { n: guests.length })}</b>
            <div className="hint">{hasBed ? t('Tired players come in to rest by the beds.') : t('Add beds so tired players come in to rest.')}</div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function FurnitureIcon({ kind }: { kind: FurnitureKind }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, CELL, CELL);
    drawFurniture(g, kind, 0, 0, 0);
  }, [kind]);
  return <canvas ref={ref} width={CELL} height={CELL} style={{ width: 28, height: 28, imageRendering: 'pixelated' }} />;
}
