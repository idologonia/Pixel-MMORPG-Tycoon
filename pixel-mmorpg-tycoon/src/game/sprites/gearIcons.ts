import type { ArtCanvas } from './ArtCanvas';

/**
 * Procedural equipment icons: every gear type has a few silhouettes, each
 * painted in every material. Keys look like `helm2_steel`. One shared painter
 * per shape keeps the atlas consistent in scale and style.
 */
const O = '#1a1020';

export interface Mat { b: string; d: string; l: string; gem: string }
export const MATERIALS: Record<string, Mat> = {
  leather: { b: '#9a6a3a', d: '#5e3b20', l: '#c08a5a', gem: '#e8d9a8' },
  cloth: { b: '#7a8aa8', d: '#45506a', l: '#a8b8d0', gem: '#f2c14e' },
  bronze: { b: '#c08040', d: '#7a4a1e', l: '#e8b070', gem: '#5aa9e6' },
  iron: { b: '#9aa2ac', d: '#5f6670', l: '#c8d0d8', gem: '#d23a3a' },
  steel: { b: '#c8d0d8', d: '#7f8893', l: '#ffffff', gem: '#5aa9e6' },
  gold: { b: '#f2c14e', d: '#b0832a', l: '#fff0a0', gem: '#d23a3a' },
  mythril: { b: '#7fd7e8', d: '#3a8aa8', l: '#d8fbff', gem: '#b56cff' },
  obsidian: { b: '#4a3a5e', d: '#221a30', l: '#7a68a0', gem: '#ff5a5a' },
  crimson: { b: '#c23b3b', d: '#6a1a1a', l: '#f07a6a', gem: '#f2c14e' },
  arcane: { b: '#8a5ad2', d: '#4a2a7a', l: '#c8a8ff', gem: '#7fd7ff' },
  verdant: { b: '#4caf50', d: '#256a2a', l: '#9ae08a', gem: '#f2c14e' },
  frost: { b: '#b8e0ff', d: '#5a8ab8', l: '#ffffff', gem: '#3a6ad2' },
};
export const MATERIAL_KEYS = Object.keys(MATERIALS);

const WOOD = '#8a5a34', WOOD_D = '#5e3b20';

type Shape = (a: ArtCanvas, m: Mat) => void;

function blade(a: ArtCanvas, len: number, m: Mat, wide = false) {
  for (let i = 0; i < len; i++) {
    const x = 3 + i, y = 12 - i;
    a.px(x, y, m.l); a.px(x + 1, y, m.b);
    if (wide) a.px(x + 1, y + 1, m.d);
  }
  a.px(3 + len, 12 - len, '#ffffff');
}

/** Gear shapes by type. Index = silhouette number in the icon key. */
export const GEAR_SHAPES: Record<string, Shape[]> = {
  helm: [
    (a, m) => { a.ellipse(8, 8, 6, 6, m.b, m.d); a.rect(2, 9, 12, 4, m.b); a.outlineRect(2, 9, 12, 4, m.d); a.vline(8, 4, 13, m.d); a.px(5, 4, m.l); a.px(6, 5, m.l); },
    (a, m) => { a.rect(3, 2, 10, 12, m.b); a.outlineRect(3, 2, 10, 12, m.d); a.hline(4, 11, 7, O); a.hline(4, 11, 8, O); a.vline(8, 9, 12, m.d); a.px(4, 3, m.l); a.px(8, 1, m.gem); },
    (a, m) => { a.ellipse(8, 9, 5, 5, m.b, m.d); a.rect(3, 10, 10, 3, m.b); a.line(3, 7, 0, 2, '#e8e4d4'); a.line(13, 7, 15, 2, '#e8e4d4'); a.rect(6, 10, 4, 1, O); a.px(6, 6, m.l); },
    (a, m) => { a.ellipse(8, 8, 6, 6.5, m.b, m.d); a.ellipse(8, 9.5, 3.5, 3.5, '#2a1c2a'); a.line(8, 1, 12, 4, m.b); a.px(6, 4, m.l); a.px(8, 14, m.gem); },
    (a, m) => { for (let y = 1; y < 11; y++) { const hw = Math.round((y / 10) * 5); a.hline(8 - hw, 8 + hw, y, y % 4 === 0 ? m.d : m.b); } a.rect(1, 11, 14, 3, m.d); a.hline(2, 13, 11, m.l); a.px(8, 6, m.gem); a.px(6, 4, m.l); },
  ],
  armor: [
    (a, m) => { a.rect(3, 3, 10, 11, m.b); a.rect(1, 3, 3, 4, m.d); a.rect(12, 3, 3, 4, m.d); a.outlineRect(3, 3, 10, 11, m.d); a.vline(8, 4, 12, m.d); a.hline(4, 11, 8, m.d); a.px(5, 5, m.l); a.px(8, 3, m.gem); },
    (a, m) => { a.rect(4, 3, 8, 11, m.b); a.rect(1, 3, 3, 5, m.b); a.rect(12, 3, 3, 5, m.b); a.outlineRect(4, 3, 8, 11, m.d); a.rect(6, 3, 4, 2, m.d); a.hline(4, 11, 9, m.d); a.px(5, 6, m.l); },
    (a, m) => { a.rect(3, 3, 10, 11, m.b); a.rect(1, 3, 3, 5, m.b); a.rect(12, 3, 3, 5, m.b); a.outlineRect(3, 3, 10, 11, m.d); for (let y = 5; y < 13; y += 2) for (let x = 4 + (y % 4 === 1 ? 1 : 0); x < 12; x += 2) a.px(x, y, m.d); a.hline(3, 12, 10, m.l); },
    (a, m) => { for (let y = 2; y < 15; y++) { const hw = 3 + Math.round((y / 14) * 3); a.hline(8 - hw, 8 + hw, y, m.b); a.px(8 - hw, y, m.d); a.px(8 + hw, y, m.d); } a.rect(6, 2, 4, 2, m.d); a.vline(8, 4, 14, m.gem); a.px(6, 6, m.l); a.hline(3, 12, 9, m.d); },
  ],
  gloves: [
    (a, m) => { a.rect(4, 6, 7, 8, m.b); a.outlineRect(4, 6, 7, 8, m.d); for (const x of [4, 6, 8]) a.rect(x, 2, 2, 5, m.b); a.rect(10, 7, 3, 3, m.b); a.hline(4, 10, 11, m.l); a.hline(4, 10, 12, m.d); },
    (a, m) => { a.rect(3, 7, 8, 7, m.b); for (const x of [3, 5, 7, 9]) { a.rect(x, 3, 2, 5, m.b); a.px(x, 3, m.l); } a.rect(11, 8, 2, 3, m.b); a.outlineRect(3, 7, 8, 7, m.d); a.rect(3, 12, 8, 2, m.d); a.px(7, 13, m.gem); },
  ],
  boots: [
    (a, m) => { a.rect(3, 3, 4, 9, m.b); a.rect(3, 11, 6, 3, m.b); a.rect(9, 2, 4, 9, m.l); a.rect(9, 10, 6, 3, m.l); a.hline(3, 8, 14, O); a.hline(9, 14, 13, O); a.hline(3, 6, 5, m.d); a.hline(9, 12, 4, m.d); },
    (a, m) => { a.rect(2, 7, 5, 6, m.b); a.rect(2, 11, 6, 3, m.b); a.outlineRect(2, 7, 5, 7, m.d); a.rect(9, 6, 5, 6, m.b); a.rect(9, 10, 6, 3, m.b); a.outlineRect(9, 6, 5, 7, m.d); a.px(4, 9, m.l); a.px(11, 8, m.l); a.px(4, 7, m.gem); a.px(11, 6, m.gem); },
  ],
  pants: [
    (a, m) => { a.rect(4, 2, 8, 3, m.d); a.rect(4, 5, 3, 10, m.b); a.rect(9, 5, 3, 10, m.b); a.outlineRect(4, 2, 8, 13, m.d); a.vline(8, 5, 14, O); a.px(5, 7, m.l); a.px(10, 7, m.l); a.hline(4, 11, 10, m.d); },
    (a, m) => { a.rect(4, 2, 8, 3, m.b); a.rect(3, 5, 4, 10, m.b); a.rect(9, 5, 4, 10, m.b); a.hline(4, 11, 2, m.d); a.vline(8, 4, 14, m.d); a.px(5, 8, m.l); a.px(11, 8, m.l); a.px(8, 3, m.gem); },
  ],
  belt: [
    (a, m) => { a.rect(1, 6, 14, 4, m.b); a.hline(1, 14, 6, m.l); a.hline(1, 14, 9, m.d); a.outlineRect(6, 5, 4, 6, '#f2c14e'); a.px(8, 7, m.gem); },
    (a, m) => { a.rect(1, 5, 14, 3, m.b); a.hline(1, 14, 7, m.d); a.rect(3, 8, 4, 5, WOOD); a.outlineRect(3, 8, 4, 5, WOOD_D); a.rect(10, 8, 3, 4, m.d); a.px(11, 9, m.gem); },
  ],
  cloak: [
    (a, m) => { for (let y = 2; y < 15; y++) { const hw = 2 + Math.round((y / 14) * 5); a.hline(8 - hw, 8 + hw, y, m.b); a.px(8 - hw, y, m.d); a.px(8 + hw, y, m.d); } a.hline(5, 11, 2, m.d); a.px(8, 3, m.gem); a.vline(6, 5, 13, m.l); },
    (a, m) => { a.ellipse(8, 5, 4, 4, m.b, m.d); a.ellipse(8, 6, 2, 2, '#2a1c2a'); for (let y = 8; y < 15; y++) { const hw = 4 + Math.round(((y - 8) / 6) * 3); a.hline(8 - hw, 8 + hw, y, m.b); } a.hline(1, 15, 14, m.d); a.vline(5, 9, 13, m.l); },
  ],
  shield: [
    (a, m) => { a.ellipse(8, 8, 6.5, 6.5, m.b, m.d); a.ellipse(8, 8, 2, 2, m.gem, O); a.line(3, 4, 13, 12, m.d); a.px(5, 4, m.l); a.px(4, 5, m.l); },
    (a, m) => { for (let y = 1; y < 15; y++) { const hw = y < 8 ? 6 : Math.max(0, 6 - (y - 7)); a.hline(8 - hw, 8 + hw, y, m.b); a.px(8 - hw, y, m.d); a.px(8 + hw, y, m.d); } a.hline(2, 14, 1, m.d); a.vline(8, 2, 12, m.gem); a.hline(4, 12, 5, m.gem); a.px(4, 3, m.l); },
    (a, m) => { a.rect(3, 1, 10, 14, m.b); a.outlineRect(3, 1, 10, 14, m.d); a.outlineRect(5, 3, 6, 10, m.l); a.px(8, 8, m.gem); a.px(7, 8, m.gem); },
  ],
  sword: [
    (a, m) => { blade(a, 8, m); a.line(3, 10, 6, 13, m.d); a.px(2, 13, WOOD_D); a.px(1, 14, WOOD_D); a.px(4, 12, m.gem); },
    (a, m) => { blade(a, 9, m, true); a.line(2, 10, 6, 14, '#f2c14e'); a.px(2, 13, WOOD_D); a.px(1, 14, m.gem); },
    (a, m) => { for (let i = 0; i < 9; i++) { a.px(4 + i, 12 - i - (i > 5 ? 1 : 0), m.l); a.px(5 + i, 12 - i, m.b); } a.line(3, 10, 7, 14, m.d); a.px(2, 13, WOOD_D); a.px(1, 14, WOOD_D); },
  ],
  greatsword: [
    (a, m) => { for (let i = 0; i < 11; i++) { const x = 3 + i, y = 12 - i; a.px(x, y, m.l); a.px(x + 1, y, m.b); a.px(x + 1, y + 1, m.d); } a.px(14, 1, '#ffffff'); a.line(0, 10, 5, 15, m.d); a.line(1, 10, 5, 14, m.gem); a.px(1, 14, WOOD_D); a.px(0, 15, WOOD_D); },
    (a, m) => { for (let i = 0; i < 11; i++) { const x = 3 + i, y = 12 - i; a.px(x - 1, y, m.d); a.px(x, y, m.l); a.px(x + 1, y, m.b); } a.rect(1, 11, 5, 2, '#f2c14e'); a.px(1, 14, WOOD_D); a.px(0, 15, m.gem); },
  ],
  axe: [
    (a, m) => { a.line(3, 14, 11, 4, WOOD); a.line(4, 14, 12, 4, WOOD_D); a.ellipse(11, 5, 3.5, 4, m.b, m.d); a.px(13, 3, m.l); a.px(14, 5, m.l); },
    (a, m) => { a.line(2, 15, 12, 3, WOOD); a.line(3, 15, 13, 3, WOOD_D); a.ellipse(10, 4, 4.5, 3.5, m.b, m.d); a.ellipse(14, 6, 2, 3, m.b, m.d); a.px(8, 2, m.l); a.px(12, 1, m.gem); },
  ],
  mace: [
    (a, m) => { a.line(3, 14, 9, 8, WOOD); a.ellipse(10.5, 5.5, 3.5, 3.5, m.b, m.d); a.px(10, 1, m.l); a.px(14, 5, m.l); a.px(10, 9, m.d); a.px(9, 4, '#ffffff'); },
    (a, m) => { a.line(2, 15, 9, 8, WOOD); a.line(3, 15, 10, 8, WOOD_D); a.rect(8, 2, 7, 5, m.b); a.outlineRect(8, 2, 7, 5, m.d); a.px(9, 3, m.l); a.px(11, 4, m.gem); },
  ],
  staff: [
    (a, m) => { a.line(3, 14, 11, 4, WOOD); a.line(4, 14, 12, 4, WOOD_D); a.ellipse(12, 3, 2.5, 2.5, m.gem, m.d); a.px(11, 2, '#ffffff'); },
    (a, m) => { a.line(4, 15, 10, 5, WOOD); a.line(10, 5, 12, 2, WOOD); a.line(12, 2, 14, 4, WOOD); a.px(13, 5, m.gem); a.px(12, 6, m.gem); a.px(5, 14, m.b); a.px(9, 7, m.b); },
    (a, m) => { a.line(3, 15, 10, 6, m.d); a.line(4, 15, 11, 6, m.b); for (let y = 0; y < 6; y++) a.hline(11 - Math.min(y, 5 - y), 12 + Math.min(y, 5 - y), y, y < 3 ? m.l : m.gem); a.px(12, 1, '#ffffff'); },
  ],
  wand: [
    (a, m) => { a.line(3, 13, 10, 6, m.d); a.line(4, 13, 11, 6, m.b); a.px(12, 4, m.gem); a.px(13, 3, '#ffffff'); a.px(11, 3, m.gem); a.px(13, 5, m.gem); a.px(14, 2, m.l); },
  ],
  bow: [
    (a, m) => { for (let i = 0; i < 12; i++) { const y = 2 + i; const x = 4 + Math.round(Math.sin((i / 11) * Math.PI) * 6); a.px(x, y, m.b); a.px(x + 1, y, m.d); } a.vline(4, 2, 13, '#e8e4d4'); a.px(10, 7, m.gem); },
    (a, m) => { for (let i = 0; i < 15; i++) { const y = 0 + i; const x = 3 + Math.round(Math.sin((i / 14) * Math.PI) * 8); a.px(x, y, m.b); a.px(x + 1, y, m.d); } a.vline(3, 0, 14, '#e8e4d4'); a.px(11, 7, m.gem); a.px(11, 6, m.l); },
    (a, m) => { a.rect(6, 4, 3, 11, WOOD); a.line(1, 5, 14, 5, m.b); a.line(1, 6, 14, 6, m.d); a.line(1, 6, 7, 11, '#e8e4d4'); a.line(14, 6, 8, 11, '#e8e4d4'); a.px(7, 3, m.gem); },
  ],
  dagger: [
    (a, m) => { blade(a, 6, m); a.line(4, 10, 7, 13, m.d); a.px(3, 13, WOOD_D); a.px(2, 14, m.gem); },
    (a, m) => { for (let i = 0; i < 7; i++) { a.px(5 + i, 11 - i + (i > 3 ? 1 : 0), m.l); a.px(6 + i, 11 - i + (i > 3 ? 1 : 0), m.b); } a.line(4, 10, 7, 13, m.d); a.px(3, 13, WOOD_D); a.px(2, 14, m.gem); },
  ],
  amulet: [
    (a, m) => { a.line(3, 2, 8, 8, m.d); a.line(13, 2, 8, 8, m.d); a.ellipse(8, 11, 3.5, 3.5, m.gem, m.b); a.px(7, 10, '#ffffff'); },
    (a, m) => { a.line(3, 1, 8, 6, m.d); a.line(13, 1, 8, 6, m.d); for (let y = 6; y < 15; y++) { const hw = y < 10 ? y - 6 : 14 - y; a.hline(8 - hw, 8 + hw, y, m.b); } a.px(8, 10, m.gem); a.px(7, 9, m.l); },
  ],
  ring: [
    (a, m) => { a.ellipse(8, 9, 5, 5, m.b, m.d); a.ellipse(8, 9, 3, 3, ''); a.ellipse(8, 4, 2, 2, m.gem, O); },
    (a, m) => { a.ellipse(8, 10, 5, 4, m.b, m.d); a.ellipse(8, 10, 3, 2, ''); a.rect(5, 2, 6, 5, m.b); a.outlineRect(5, 2, 6, 5, m.d); a.px(8, 4, m.gem); a.px(7, 4, m.gem); },
  ],
};

/** All generated icon keys, grouped by gear type. */
export const GEAR_ICON_KEYS: Record<string, string[]> = Object.fromEntries(
  Object.entries(GEAR_SHAPES).map(([type, shapes]) => [type, shapes.flatMap((_, i) => MATERIAL_KEYS.map((m) => `${type}${i}_${m}`))]),
);

export const GEAR_ICON_ART: Record<string, (a: ArtCanvas) => void> = {};
for (const [type, shapes] of Object.entries(GEAR_SHAPES))
  shapes.forEach((shape, i) => { for (const m of MATERIAL_KEYS) GEAR_ICON_ART[`${type}${i}_${m}`] = (a) => shape(a, MATERIALS[m]); });
