import type { ArtCanvas } from './ArtCanvas';

/**
 * Extra decor (towns, markets, roads, nature). Objects with several looks list
 * one painter per variant; the renderer picks one per object (stable by id).
 */
type Painter = (a: ArtCanvas) => void;

const OUT = '#1a1020';
const WOOD = '#8a5a34', WOOD_D = '#5e3b20', WOOD_L = '#b07a4a';
const STONE = '#8d8f96', STONE_D = '#5f6168', STONE_L = '#b4b6bc';
const LEAF = '#3f8f35', LEAF_D = '#2a6a26', LEAF_L = '#66b84a';
const IRON = '#2d2d34';

const flowerBed = (petal: string, centre: string): Painter => (a) => {
  for (const [x, y] of [[3, 5], [8, 3], [12, 6], [5, 10], [10, 11], [13, 12], [2, 13]]) {
    a.px(x, y + 1, LEAF_D); a.px(x, y + 2, LEAF);
    a.px(x - 1, y, petal); a.px(x + 1, y, petal); a.px(x, y - 1, petal); a.px(x, y, centre);
  }
};

const flag = (c: string, d: string, emblem: string): Painter => (a) => {
  a.shadow(8, 46, 3, 1);
  a.vline(4, 2, 46, '#6e6e78'); a.vline(5, 2, 46, '#4a4a52'); a.px(4, 1, '#f2c14e'); a.px(5, 1, '#f2c14e');
  for (let y = 4; y < 16; y++) { const wave = Math.round(Math.sin(y / 3) * 1); a.hline(6, 14 + wave, y, y % 5 === 0 ? d : c); }
  a.rect(9, 8, 3, 3, emblem);
};

const tent = (c: string, l: string): Painter => (a) => {
  const W = a.w, H = a.h;
  a.shadow(W / 2, H - 2, W / 2 - 1, 2);
  for (let j = 0; j < 16; j++) { const hw = Math.round(4 + (j / 15) * (W / 2 - 4)); for (let x = W / 2 - hw; x < W / 2 + hw; x++) a.px(x, 4 + j, Math.floor((x - (W / 2 - hw)) / 3) % 2 ? c : l); }
  a.hline(1, W - 2, 20, OUT);
  a.vline(3, 20, H - 2, WOOD_D); a.vline(W - 4, 20, H - 2, WOOD_D);
  a.rect(4, H - 12, W - 8, 5, WOOD); a.hline(4, W - 5, H - 12, WOOD_L);
  const goods = ['#e2574c', '#f2c14e', '#6cc551', '#5aa9e6', '#b56cff'];
  for (let i = 0; i < 5; i++) a.rect(6 + i * 4, H - 15, 3, 3, goods[(i + c.length) % goods.length]);
  a.vline(W / 2, 0, 4, WOOD_D); a.px(W / 2, 0, c);
};

const shopSign = (draw: (a: ArtCanvas) => void): Painter => (a) => {
  a.shadow(8, 30, 3, 1);
  a.vline(3, 6, 30, WOOD_D); a.hline(3, 13, 6, WOOD_D);
  a.vline(6, 7, 9, IRON); a.vline(12, 7, 9, IRON);
  a.rect(4, 10, 11, 10, WOOD_L); a.outlineRect(4, 10, 11, 10, WOOD_D);
  draw(a);
};

const crates = (c: string): Painter => (a) => {
  a.shadow(8, 30, 7, 1.5);
  const box = (x: number, y: number, w: number) => { a.rect(x, y, w, w, c); a.outlineRect(x, y, w, w, WOOD_D); a.line(x, y, x + w - 1, y + w - 1, WOOD_D); a.hline(x + 1, x + w - 2, y + 1, WOOD_L); };
  box(1, 20, 8); box(8, 22, 7); box(4, 13, 7);
};

const sack = (c: string, d: string): Painter => (a) => {
  a.shadow(8, 15, 5, 1);
  a.ellipse(8, 10, 5, 5, c, d); a.rect(6, 3, 4, 3, c); a.hline(5, 10, 5, d); a.px(7, 2, d); a.px(6, 8, '#fff6d8');
};

const autumnTree = (c: string, d: string, l: string): Painter => (a) => {
  a.shadow(8, 30, 7, 2);
  a.rect(7, 18, 3, 13, WOOD); a.vline(7, 18, 30, WOOD_D);
  a.ellipse(8, 11, 7, 8, c, d); a.ellipse(6, 8, 3, 3, l); a.ellipse(11, 14, 3, 2, d); a.px(4, 6, l); a.px(12, 9, l);
};

const rockSmall = (rx: number, ry: number): Painter => (a) => {
  a.ellipse(8, 12, rx, ry, STONE, STONE_D); a.ellipse(7, 11, rx * 0.4, ry * 0.4, STONE_L);
  a.px(3, 14, STONE_D); a.px(13, 13, STONE);
};

const planter = (bloom: string): Painter => (a) => {
  a.shadow(8, 15, 6, 1);
  a.rect(2, 9, 12, 6, '#8a4a2a'); a.outlineRect(2, 9, 12, 6, '#5a2a14'); a.hline(2, 13, 9, '#b06a3a');
  a.ellipse(8, 7, 6, 3.5, LEAF, LEAF_D);
  for (const [x, y] of [[4, 6], [8, 5], [11, 7], [6, 8]]) a.px(x, y, bloom);
};

const bushRound = (c: string, d: string, l: string, berry?: string): Painter => (a) => {
  a.shadow(8, 15, 6, 1);
  a.ellipse(8, 10, 7, 5, c, d); a.ellipse(6, 8, 3, 2, l);
  if (berry) for (const [x, y] of [[4, 11], [9, 8], [12, 11], [7, 12]]) a.px(x, y, berry);
};

export const DECOR_VARIANTS: Record<string, Painter[]> = {
  flower_bed: [flowerBed('#e2574c', '#f2c14e'), flowerBed('#f2c14e', '#e2574c'), flowerBed('#b56cff', '#fff6d8'), flowerBed('#5aa9e6', '#ffffff'), flowerBed('#ff9ac8', '#f2c14e')],
  flag: [flag('#c23b32', '#8a1e1e', '#f2c14e'), flag('#3f7ac8', '#2f5a9a', '#ffffff'), flag('#4caf50', '#2a6a26', '#f2c14e'), flag('#8a5ad2', '#4a2a7a', '#f2c14e')],
  market_tent: [tent('#c23b32', '#f5f0e0'), tent('#3f7ac8', '#f5f0e0'), tent('#4caf50', '#f2c14e'), tent('#8a5ad2', '#f5f0e0')],
  shop_sign: [
    shopSign((a) => { a.line(6, 18, 12, 12, '#c8d0d8'); a.line(6, 16, 8, 18, '#f2c14e'); }),
    shopSign((a) => { a.rect(8, 12, 3, 2, '#d8d0c0'); a.ellipse(9.5, 16, 2.5, 2.5, '#d23a3a', OUT); }),
    shopSign((a) => { a.ellipse(9.5, 15, 4, 2.5, '#c9883a', '#7a4a1a'); }),
    shopSign((a) => { a.ellipse(9.5, 15, 3, 3, '#f2c14e', '#b0832a'); a.px(9, 15, '#fff0a0'); }),
    shopSign((a) => { a.rect(7, 12, 5, 6, '#7a8aa8'); a.rect(6, 12, 1, 3, '#7a8aa8'); a.rect(12, 12, 1, 3, '#7a8aa8'); }),
  ],
  crates_stack: [crates(WOOD), crates('#a8733f'), crates('#7a5a3a')],
  sack: [sack('#d8c8a0', '#9a8a60'), sack('#c8b080', '#8a7040'), sack('#e8dcc0', '#a89870')],
  tree_autumn: [autumnTree('#e08a2a', '#a0501a', '#f2c14e'), autumnTree('#c23b32', '#7a1a14', '#f07a5a'), autumnTree('#d8b030', '#9a7a1a', '#fff09a')],
  rock_small: [rockSmall(5, 3), rockSmall(4, 2.5), rockSmall(6, 3.5)],
  planter: [planter('#e2574c'), planter('#f2c14e'), planter('#b56cff'), planter('#ffffff')],
  bush_round: [bushRound(LEAF, LEAF_D, LEAF_L), bushRound('#4a9a3a', '#2a5a1a', '#7ac85a', '#e2574c'), bushRound('#3a8a5a', '#1f5a3a', '#6ac88a', '#ffffff'), bushRound('#5a8a2a', '#3a5a14', '#8ab84a')],
};

export const DECOR_ART: Record<string, Painter> = {
  fountain: (a) => {
    const W = a.w, H = a.h;
    a.shadow(W / 2, H - 3, W / 2 - 1, 2.5);
    a.ellipse(W / 2, H - 9, W / 2 - 1, 7, STONE, STONE_D);
    a.ellipse(W / 2, H - 10, W / 2 - 4, 5, '#3f7ac8');
    a.ellipse(W / 2 - 4, H - 11, 3, 1.5, '#7fd7ff');
    a.rect(W / 2 - 2, H - 24, 4, 14, STONE_L); a.outlineRect(W / 2 - 2, H - 24, 4, 14, STONE_D);
    a.ellipse(W / 2, H - 24, 6, 2.5, STONE, STONE_D);
    for (const dx of [-5, -3, 3, 5]) a.line(W / 2, H - 27, W / 2 + dx, H - 15, '#9fe0ff');
    a.px(W / 2, H - 29, '#d8fbff'); a.px(W / 2 - 1, H - 28, '#9fe0ff'); a.px(W / 2 + 1, H - 28, '#9fe0ff');
  },
  lantern: (a) => {
    a.shadow(8, 30, 3, 1);
    a.rect(7, 6, 2, 25, IRON); a.hline(7, 13, 6, IRON); a.vline(12, 6, 8, IRON);
    a.rect(10, 9, 5, 6, IRON); a.rect(11, 10, 3, 4, '#ffe08a'); a.px(11, 10, '#fff6c8');
    a.rect(5, 29, 6, 2, IRON);
  },
  brazier: (a) => {
    a.shadow(8, 15, 5, 1);
    a.line(4, 15, 7, 9, IRON); a.line(12, 15, 9, 9, IRON);
    a.rect(3, 6, 10, 4, IRON); a.hline(3, 12, 6, '#4a4a52');
    a.ellipse(8, 5, 4, 2.5, '#f2a03a'); a.ellipse(8, 3.5, 2.5, 2.5, '#ffd23f'); a.px(8, 0, '#ffd23f'); a.px(6, 1, '#f2a03a');
  },
  notice_board: (a) => {
    a.shadow(8, 30, 6, 1);
    a.vline(2, 8, 30, WOOD_D); a.vline(13, 8, 30, WOOD_D);
    a.rect(1, 6, 14, 14, WOOD); a.outlineRect(1, 6, 14, 14, WOOD_D);
    a.rect(0, 4, 16, 2, WOOD_D);
    a.rect(3, 8, 4, 5, '#efe0bc'); a.rect(8, 9, 5, 4, '#f5f0e0'); a.rect(4, 14, 5, 4, '#e8d9a8'); a.rect(10, 14, 3, 4, '#efe0bc');
    a.px(5, 8, '#c23b32'); a.px(10, 9, '#3f7ac8'); a.px(6, 14, '#c23b32'); a.px(11, 14, '#4caf50');
    a.hline(4, 6, 10, '#9a7a52'); a.hline(9, 12, 11, '#9a7a52');
  },
  stone_fence: (a) => {
    a.shadow(8, 15, 8, 1);
    for (const [x, y, w] of [[0, 7, 6], [6, 7, 5], [11, 7, 5], [2, 11, 5], [7, 11, 6], [13, 11, 3], [0, 11, 2]]) { a.rect(x, y, w, 4, STONE); a.outlineRect(x, y, w, 4, STONE_D); a.px(x + 1, y + 1, STONE_L); }
  },
  hedge: (a) => {
    a.shadow(8, 15, 8, 1);
    a.rect(0, 4, 16, 11, LEAF); a.hline(0, 15, 4, LEAF_L); a.hline(0, 15, 14, LEAF_D);
    for (const [x, y] of [[2, 6], [7, 8], [12, 6], [4, 11], [10, 11]]) { a.px(x, y, LEAF_L); a.px(x + 1, y + 1, LEAF_D); }
  },
  wood_pile: (a) => {
    a.shadow(16, 15, 14, 1.5);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const cx = 4 + i * 5 + r * 2.5, cy = 12 - r * 4; a.ellipse(cx, cy, 2.5, 2.5, '#c9a06a', WOOD_D); a.px(Math.round(cx), Math.round(cy), WOOD); }
  },
  milestone: (a) => {
    a.shadow(8, 15, 4, 1);
    a.rect(5, 5, 6, 10, STONE); a.ellipse(8, 5, 3, 2, STONE); a.outlineRect(5, 5, 6, 10, STONE_D);
    a.hline(6, 9, 8, STONE_D); a.hline(6, 8, 10, STONE_D); a.px(6, 6, STONE_L);
  },
  cobble: (a) => {
    for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 ? -2 : 0; x < 16; x += 5) { a.rect(Math.max(0, x), y, Math.min(4, 16 - Math.max(0, x)), 3, (x + y) % 3 ? '#9a9aa2' : '#8a8a92'); a.hline(Math.max(0, x), Math.min(15, x + 3), y + 3, '#6a6a72'); }
  },
  statue_hero: (a) => {
    a.shadow(8, 46, 6, 1.5);
    a.rect(3, 38, 10, 8, STONE); a.outlineRect(3, 38, 10, 8, STONE_D); a.hline(3, 12, 38, STONE_L);
    a.rect(6, 22, 5, 16, '#a8acb4'); a.ellipse(8.5, 19, 2.5, 3, '#a8acb4', STONE_D);
    a.line(11, 24, 14, 8, '#c8ccd4'); a.hline(10, 13, 24, STONE_D);
    a.rect(4, 24, 3, 8, '#9a9ea6'); a.px(7, 20, STONE_D);
  },
  mage_tower: (a) => {
    const W = a.w, H = a.h;
    a.shadow(W / 2, H - 2, W / 2 - 1, 2);
    a.rect(4, 22, W - 8, H - 23, '#6a6a8a'); a.outlineRect(4, 22, W - 8, H - 23, '#3a3a5a');
    for (let y = 26; y < H - 4; y += 6) a.hline(5, W - 6, y, '#5a5a7a');
    a.rect(W / 2 - 3, H - 11, 6, 10, '#3a2414'); a.ellipse(W / 2, H - 11, 3, 2, '#3a2414'); a.px(W / 2 + 1, H - 6, '#f2c14e');
    a.rect(8, 30, 4, 5, '#ffe08a'); a.rect(W - 12, 30, 4, 5, '#ffe08a');
    for (let j = 0; j < 22; j++) { const hw = Math.round((j / 22) * (W / 2 - 1)); a.hline(W / 2 - hw, W / 2 + hw - 1, 1 + j, j % 4 === 3 ? '#4a2a7a' : '#8a5ad2'); }
    a.px(W / 2, 0, '#f2c14e'); a.px(W / 2 - 3, 10, '#f2c14e'); a.px(W / 2 + 4, 15, '#f2c14e');
  },
};
