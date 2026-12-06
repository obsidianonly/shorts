// The recurring company map: three terraces (upstream → midstream → downstream) on one floating board,
// a river along +x, 23 buildings with logo cards, arcs for goods / money / investment, Isotype helpers.
import { Iso, tri, mix, hex, rgb, css, clamp, lerp, seg, ss, eo, eio, back, TAU, C30, S30, shape } from './iso.js';

export const COL = {
  bg: '#F3EAD8', paper: '#FBF6EC', ink: '#2B2421', soft: '#6B5F55',
  water: '#4A90D0', goods: '#3A7FC4', money: '#2E9E58', invest: '#C8479B', shock: '#E0402F',
  up: '#D9A13A', mid: '#5E6678', down: '#8B76C8', stone: '#CFC6B6',
};
export const TIERCOL = { up: COL.up, mid: COL.mid, down: COL.down };

// ---------- board ----------
export const Y0 = 0, Y1 = 8, BASE = -1.6, RV0 = 3.45, RV1 = 4.55;
export const TER = [
  { id: 'up', x0: 0, x1: 10, top: 2.4, name: 'ต้นน้ำ', note: 'เครื่องจักร · โรงงานชิป · หน่วยความจำ' },
  { id: 'mid', x0: 10, x1: 20, top: 1.6, name: 'กลางน้ำ', note: 'ออกแบบชิป · ประกอบเซิร์ฟเวอร์' },
  { id: 'down', x0: 20, x1: 33, top: 0.8, name: 'ปลายน้ำ', note: 'คลาวด์ · แอป · ห้องแล็บเอไอ' },
];
export const TIER = Object.fromEntries(TER.map(t => [t.id, t]));

// ---------- companies ----------
// kind: machine | fab | mem | chip | rack | dc | tower | lab
export const COMP = {
  ASML: { name: 'ASML', tier: 'up', x: 1.7, y: 1.6, kind: 'machine', logo: 'ASML', word: 1, dark: 1 },
  TSM: { name: 'TSMC', tier: 'up', x: 5.0, y: 1.6, kind: 'fab' },
  INTC: { name: 'Intel', tier: 'up', x: 8.3, y: 1.6, kind: 'fab', logo: 'INTC', word: 1, dark: 1 },
  SSNLF: { name: 'Samsung', tier: 'up', x: 1.9, y: 6.4, kind: 'fab' },
  SKH: { name: 'SK Hynix', tier: 'up', x: 5.1, y: 6.4, kind: 'mem' },
  MU: { name: 'Micron', tier: 'up', x: 8.3, y: 6.4, kind: 'mem', logo: 'MU' },
  NVDA: { name: 'Nvidia', tier: 'mid', x: 11.6, y: 1.6, kind: 'chip', logo: 'NVDA' },
  AMD: { name: 'AMD', tier: 'mid', x: 14.8, y: 1.6, kind: 'chip', logo: 'AMD' },
  AVGO: { name: 'Broadcom', tier: 'mid', x: 18.0, y: 1.6, kind: 'chip', logo: 'AVGO' },
  ARM: { name: 'Arm', tier: 'mid', x: 11.3, y: 6.4, kind: 'chip' },
  MRVL: { name: 'Marvell', tier: 'mid', x: 13.9, y: 6.4, kind: 'chip', logo: 'MRVL', dark: 1 },
  DELL: { name: 'Dell', tier: 'mid', x: 16.4, y: 6.4, kind: 'rack', logo: 'DELL', word: 1 },
  SMCI: { name: 'Super Micro', tier: 'mid', x: 18.8, y: 6.4, kind: 'rack' },
  MSFT: { name: 'Microsoft', tier: 'down', x: 21.4, y: 1.6, kind: 'dc', logo: 'MSFT' },
  AMZN: { name: 'Amazon', tier: 'down', x: 24.0, y: 1.6, kind: 'dc', logo: 'AMZN' },
  GOOGL: { name: 'Google', tier: 'down', x: 26.6, y: 1.6, kind: 'dc', logo: 'GOOGL' },
  ORCL: { name: 'Oracle', tier: 'down', x: 29.2, y: 1.6, kind: 'dc', logo: 'ORCL' },
  CRWV: { name: 'CoreWeave', tier: 'down', x: 31.7, y: 1.6, kind: 'dc', logo: 'CRWV' },
  META: { name: 'Meta', tier: 'down', x: 21.4, y: 6.4, kind: 'tower', logo: 'META' },
  AAPL: { name: 'Apple', tier: 'down', x: 24.0, y: 6.4, kind: 'tower', logo: 'AAPL', dark: 1 },
  TSLA: { name: 'Tesla', tier: 'down', x: 26.6, y: 6.4, kind: 'tower', logo: 'TSLA' },
  OPENAI: { name: 'OpenAI', tier: 'down', x: 29.2, y: 6.4, kind: 'lab' },
  ANTH: { name: 'Anthropic', tier: 'down', x: 31.7, y: 6.4, kind: 'lab', logo: 'ANT' },
};
export const ORDER = Object.keys(COMP);
const HEIGHT = { machine: 1.5, fab: 1.25, mem: 1.15, chip: .55, rack: 1.6, dc: .95, tower: 1.9, lab: 2.0 };
export function topAt(x) { for (const T of TER) if (x < T.x1) return T.top; return TER[2].top; }
export function topOf(tk) { const c = COMP[tk]; return TIER[c.tier].top + HEIGHT[c.kind] * 1.3; }
// world anchor a little above the building
export const anchor = (tk, dz = .25) => { const c = COMP[tk]; return [c.x, c.y, topOf(tk) + dz]; };

// ---------- frame-level text registry (window.TEXTS) ----------
export const TX = [];
function reg(text, x0, y0, x1, y1, pass) { TX.push({ id: text, text, x0: Math.round(x0), y0: Math.round(y0), x1: Math.round(x1), y1: Math.round(y1), ...(pass ? { pass: true } : {}) }); }

// ---------- text ----------
export const F = (w, s) => `${w} ${s}px Mitr`;
export function txt(g, s, x, y, o = {}) {
  const size = o.size || 28;
  g.save(); g.font = F(o.w || 500, size); g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  if (o.halo !== false) { g.lineJoin = 'round'; g.strokeStyle = o.haloColor || 'rgba(243,234,216,.94)'; g.lineWidth = o.hw || 8; g.strokeText(s, x, y); }
  g.fillStyle = o.color || COL.ink; g.globalAlpha *= o.alpha ?? 1; g.fillText(s, x, y);
  const w = g.measureText(s).width; g.restore();
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  if (o.reg !== false) reg(s, x0, y - size, x0 + w, y + size * .3, o.pass);
  return w;
}
export function measure(g, s, w, size) { g.save(); g.font = F(w, size); const m = g.measureText(s).width; g.restore(); return m; }

// a card: rows of runs [{t, s, w, c}] ; a = reveal (wipe from the left). Returns {w,h}
export function card(g, x, y, rows, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return null;
  const pad = o.pad ?? 18, gap = o.gap ?? 6;
  const R = rows.map(r => { let w = 0, h = 0; for (const u of r) { u.mw = measure(g, u.t, u.w || 500, u.s || 28); w += u.mw + (u.sp ?? 8); h = Math.max(h, u.s || 28); } return { r, w: w - 8, h }; });
  const W = Math.max(...R.map(r => r.w), o.minW || 0) + pad * 2, H = R.reduce((s, r) => s + r.h * 1.18 + gap, 0) - gap + pad * 1.6;
  let X = o.align === 'right' ? x - W : o.align === 'center' ? x - W / 2 : x, Y = o.valign === 'bottom' ? y - H : o.valign === 'middle' ? y - H / 2 : y;
  const wipe = ss(seg(a, 0, .7));
  g.save();
  g.beginPath(); g.rect(X - 12, Y - 12, (W + 30) * wipe, H + 30); g.clip();
  g.fillStyle = 'rgba(43,36,33,.13)'; rr(g, X + 6, Y + 8, W, H, 12); g.fill();
  g.fillStyle = o.bg || COL.paper; rr(g, X, Y, W, H, 12); g.fill();
  g.lineWidth = 2.5; g.strokeStyle = o.border || COL.ink; rr(g, X, Y, W, H, 12); g.stroke();
  if (o.chip) { g.fillStyle = o.chip; rr(g, X, Y, 12, H, 0); g.save(); rr(g, X, Y, W, H, 12); g.clip(); g.fillRect(X, Y, 10, H); g.restore(); }
  let cy = Y + pad * .8;
  for (const r of R) {
    cy += r.h * 1.0;
    let cx = X + pad + (o.chip ? 6 : 0);
    if (o.center) cx = X + (W - r.w) / 2;
    for (const u of r.r) { txt(g, u.t, cx, cy, { size: u.s || 28, w: u.w || 500, color: u.c || COL.ink, halo: false, reg: a >= 1 }); cx += u.mw + (u.sp ?? 8); }
    cy += r.h * .18 + gap;
  }
  g.restore();
  return { x: X, y: Y, w: W, h: H };
}
export function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// leader from a screen point (dot) to a card corner: vertical then horizontal (style: dot → leader → rule)
export function leader(g, ax, ay, bx, by, a = 1, col = COL.ink) {
  if (a <= 0) return; const s1 = eo(seg(a, 0, .5)), s2 = eo(seg(a, .4, 1));
  g.save(); g.strokeStyle = col; g.lineWidth = 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, lerp(ay, by, s1)); if (s2 > 0) g.lineTo(lerp(ax, bx, s2), by); g.stroke();
  const R = 7 * back(seg(a, 0, .3), 2.2); g.beginPath(); g.arc(ax, ay, Math.max(0, R), 0, TAU); g.fillStyle = COL.paper; g.fill(); g.stroke();
  g.beginPath(); g.arc(ax, ay, Math.max(0, R * .42), 0, TAU); g.fillStyle = col; g.fill(); g.restore();
}
// a number callout pinned to a world point: leader up then sideways, then a card
export function callout(g, iso, P, rows, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return null;
  const [ax, ay] = iso.P(P[0], P[1], P[2]);
  const up = o.up ?? 120, dx = o.dx ?? 60, dir = o.dir ?? 1;
  const bx = ax + dir * dx, by = ay - up;
  leader(g, ax, ay, bx, by, seg(a, 0, .45), o.lc || COL.ink);
  return card(g, bx, by, rows, { ...o, a: seg(a, .35, 1), align: dir > 0 ? 'left' : 'right', valign: 'middle' });
}

// ---------- buildings ----------
function T3(c, red = 0, grey = 0) { let b = rgb(c); if (red > 0) b = mix(b, COL.shock, red); return tri(hex(b)); }
function building(iso, tk, z, o = {}) {
  const c = COMP[tk], base = TIERCOL[c.tier], t3 = T3(base, o.red), hm = o.hm ?? 1;
  const stone = tri(COL.stone), dark = T3('#3F4452', o.red * .6), x = 0, y = 0;
  const H = (v) => v * hm;
  iso.push(c.x + (o.dx || 0), c.y, z, 0, BSC); z = 0;
  switch (c.kind) {
    case 'machine': {
      iso.box(x - 1.0, y - .75, z, 2.0, 1.5, H(.85), t3);
      iso.box(x - .35, y - .55, z + H(.85), 1.05, 1.1, H(.42), T3(mix(base, '#FFF7E6', .35)), { bias: .2 });
      iso.cyl(x - 1.0, y + .1, z + H(1.2), .22, .9, dark, { axis: 'x', bias: .6 });
      break;
    }
    case 'fab': {
      iso.box(x - 1.05, y - .8, z, 2.1, 1.6, H(.7), t3);
      for (let i = 0; i < 3; i++) shape(iso, [[0, 0], [.7, 0], [0, -.42]], [x - 1.05 + i * .7, y - .8, z + H(.7)], { color: T3(mix(base, '#FFF7E6', .3)), depth: 1.6, plane: 'xz', bias: .3 + i * .01 });
      iso.cyl(x + .7, y + .45, z + H(.7), .17, H(.55), stone, { bias: .5 });
      break;
    }
    case 'mem': {
      iso.box(x - .85, y - .85, z, 1.7, 1.7, H(.22), stone);
      for (let i = 0; i < 6; i++) iso.box(x - .65, y - .65, z + H(.22 + i * .155), 1.3, 1.3, H(.11), i % 2 ? T3(mix(base, '#231A2C', .15)) : t3, { bias: i * .05 });
      break;
    }
    case 'chip': {
      iso.box(x - 1.0, y - 1.0, z, 2.0, 2.0, H(.22), stone);
      for (let i = 0; i < 5; i++) { iso.box(x - .62 + i * .28, y + .62, z + H(.22), .12, .22, H(.06), tri('#B9B2A3'), { bias: .05 }); iso.box(x + .62, y - .62 + i * .28, z + H(.22), .22, .12, H(.06), tri('#B9B2A3'), { bias: .05 }); }
      iso.box(x - .66, y - .66, z + H(.22), 1.32, 1.32, H(.24), t3, { bias: .1 });
      iso.box(x - .4, y - .4, z + H(.46), .8, .8, H(.08), T3(mix(base, '#FFF7E6', .4)), { bias: .15 });
      break;
    }
    case 'rack': {
      for (let i = 0; i < 3; i++) iso.box(x - .95 + i * .68, y - .7, z, .52, 1.4, H(1.6), t3, { bias: i * .01, decal: (I, d) => { const g = I.g; g.save(); g.fillStyle = I.col('#9FE3B0'); for (let r = 0; r < 4; r++) { const p = I.L(d.x + .1, d.y + d.d, d.z + d.h * (.2 + r * .2)); g.fillRect(p[0] - 1, p[1] - 1, Math.max(2, iso.cam.k * .05), Math.max(2, iso.cam.k * .05)); } g.restore(); } });
      break;
    }
    case 'dc': {
      iso.box(x - .9, y - .75, z, 1.8, 1.5, H(.7), t3);
      for (let i = 0; i < 3; i++) iso.cyl(x - .55 + i * .55, y, z + H(.7), .2, H(.14), stone, { bias: .3, n: 14 });
      break;
    }
    case 'tower': {
      iso.box(x - .6, y - .6, z, 1.2, 1.2, H(1.6), t3);
      iso.box(x - .38, y - .38, z + H(1.6), .76, .76, H(.28), T3(mix(base, '#FFF7E6', .35)), { bias: .2 });
      break;
    }
    case 'lab': {
      iso.cyl(x, y, z, .62, H(1.35), t3, { n: 20 });
      iso.sphere(x, y, z + H(1.35) + .42, .45, T3(mix(base, '#FFF7E6', .3)), { bias: .4 });
      break;
    }
  }
  iso.pop();
}
export const BSC = 1.3;

// ---------- the board ----------
// st: {rise:{up,mid,down} 0..1, land:{tk:0..1+}, keep:Set (tiers/tk kept in colour), desat, red:{tk}, hm}
export function drawWorld(iso, t, st) {
  const keepT = st.keep || new Set();
  const isKeep = id => !st.desat || keepT.has(id) || keepT.has('*');
  iso.desat = st.desat || 0;
  for (const T of TER) {
    const r = st.rise ? st.rise[T.id] ?? 1 : 1; if (r <= 0) continue;
    const top = lerp(BASE - 3, T.top, eo(r));
    iso.keep = isKeep(T.id);
    // strata: three bands on the board body
    const h = top - BASE;
    iso.box(T.x0, Y0, BASE, T.x1 - T.x0, Y1 - Y0, h * .45, tri('#8F7A62'), { cull: false, bias: -2 });
    iso.box(T.x0, Y0, BASE + h * .45, T.x1 - T.x0, Y1 - Y0, h * .4, tri('#C9B596'), { cull: false, bias: -1.9 });
    iso.box(T.x0, Y0, BASE + h * .85, T.x1 - T.x0, Y1 - Y0, h * .09, tri(TIERCOL[T.id]), { cull: false, bias: -1.8 });
    iso.box(T.x0, Y0, BASE + h * .94, T.x1 - T.x0, Y1 - Y0, h * .06, tri('#F1E7D3'), { cull: false, bias: -1.7 });
    // river channel on the top face
    iso.flat([[T.x0, RV0], [T.x1, RV0], [T.x1, RV1], [T.x0, RV1]], top + .005, COL.water, { layer: 2, depth: T.x0 });
    // waterfall over the step to the next terrace
    const nx = TER[TER.indexOf(T) + 1];
    if (nx) {
      const nr = st.rise ? st.rise[nx.id] ?? 1 : 1, ntop = lerp(BASE - 3, nx.top, eo(nr));
      iso.add(1e5 + T.x1, () => { iso.poly([iso.P(T.x1, RV0, top), iso.P(T.x1, RV1, top), iso.P(T.x1, RV1, ntop), iso.P(T.x1, RV0, ntop)], hex(mix(COL.water, '#FFFFFF', .25))); }, 1);
    }
    // ripples on the river (moving dashes = flow)
    iso.add(-8e5 + T.x0, () => {
      const g = iso.g; g.save(); g.strokeStyle = iso.col('#FFFFFF', .55); g.lineWidth = Math.max(1, iso.cam.k * .04); g.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const yy = RV0 + .2 + (i % 3) * .33; const xx = T.x0 + ((i * 1.37 + t * .9) % (T.x1 - T.x0 - .8)); const a = iso.P(xx, yy, top + .01), b = iso.P(xx + .5, yy, top + .01); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      g.restore();
    }, 3);
  }
  iso.flush();
  for (const T of TER) {
    const r = st.rise ? st.rise[T.id] ?? 1 : 1; if (r <= 0) continue;
    const top = lerp(BASE - 3, T.top, eo(r));
    // buildings
    for (const tk of ORDER) {
      const c = COMP[tk]; if (c.tier !== T.id) continue;
      const L = st.land ? st.land[tk] ?? 1 : 1; if (L <= 0) continue;
      const fall = clamp(1 - L / .6), drop = fall * fall * 9, bump = L > .6 && L < 1 ? Math.sin(seg(L, .6, 1) * Math.PI) * (1 - seg(L, .6, 1)) : 0;
      iso.keep = isKeep(tk) || isKeep(T.id) && !(st.keepOnlyComp);
      if (st.keepOnlyComp) iso.keep = !st.desat || keepT.has(tk) || keepT.has('*');
      const red = st.red ? st.red[tk] || 0 : 0, sh = st.shake ? st.shake[tk] || 0 : 0;
      building(iso, tk, top + drop, { hm: 1 - .2 * bump, red, dx: sh * Math.sin(t * 47) * .08 });
    }
  }
  if (st.extra) { iso.keep = true; st.extra(iso); }
  iso.keep = false;
}

// ---------- logo cards ----------
export function logoCards(g, iso, imgs, st) {
  const k = iso.cam.k, full = k >= 46;
  const s = clamp(k * 1.05, 40, 74);
  const items = [];
  for (const tk of ORDER) {
    const L = st.land ? st.land[tk] ?? 1 : 1; if (L < .7) continue;
    const a = st.cardA ? (st.cardA[tk] ?? 1) : 1; if (a <= 0) continue;
    const c = COMP[tk], [ax, ay] = iso.P(c.x, c.y, topOf(tk) + .2);
    const dim = st.desat && st.cardKeep && !st.cardKeep.has(tk) && !st.cardKeep.has(c.tier);
    items.push({ tk, c, ax, ay, a: a * seg(L, .7, 1), dim });
  }
  for (const it of items) {
    const { c, ax, ay, a, dim } = it;
    if (ax < -200 || ax > 2120 || ay < -200 || ay > 1180) continue;
    const img = c.logo && imgs[c.logo];
    const nameS = Math.round(s * .4), nm = full ? measure(g, c.name, 700, nameS) : 0;
    const showName = (full && !c.word) || !img;
    const lw = img ? s - 10 : 0, W = (img ? lw + 10 : 0) + (showName ? (img ? 6 : 14) + measure(g, c.name, 700, nameS) + 14 : 0), H = s;
    const lift = s * .55 + 8;
    const X = ax - W / 2, Y = ay - lift - H;
    g.save(); g.globalAlpha = (dim ? .45 : 1) * clamp(a * 1.5) * (1 - seg(Y + H, 880, 935));
    const sc = back(clamp(a), 1.8); g.translate(ax, ay - lift); g.scale(sc, sc); g.translate(-ax, -(ay - lift));
    g.strokeStyle = COL.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, ay - lift); g.stroke();
    g.fillStyle = 'rgba(43,36,33,.13)'; rr(g, X + 4, Y + 5, W, H, 9); g.fill();
    g.fillStyle = COL.paper; rr(g, X, Y, W, H, 9); g.fill(); g.lineWidth = 2; rr(g, X, Y, W, H, 9); g.stroke();
    let cx = X + 5;
    if (img) {
      if (c.dark) { g.fillStyle = '#2B2421'; rr(g, cx, Y + 5, lw, H - 10, 6); g.fill(); }
      g.drawImage(img, cx + 3, Y + 8, lw - 6, H - 16); cx += lw + 6;
    } else cx += 9;
    if (showName) { g.font = F(700, nameS); g.fillStyle = dim ? '#8C8279' : COL.ink; g.textBaseline = 'middle'; g.fillText(c.name, cx, Y + H / 2 + 1); g.textBaseline = 'alphabetic'; reg(c.name, cx, Y, cx + measure(g, c.name, 700, nameS), Y + H); }
    g.restore();
  }
}

// ---------- arcs (screen-space overlay following world points) ----------
export function arcPts(A, B, h) {
  const d = Math.hypot(B[0] - A[0], B[1] - A[1]); h = h ?? (.8 + d * .22);
  const P = []; for (let i = 0; i <= 48; i++) { const u = i / 48; P.push([lerp(A[0], B[0], u), lerp(A[1], B[1], u), lerp(A[2], B[2], u) + h * 4 * u * (1 - u)]); }
  return P;
}
// type: goods | money | invest | shock | license
export function arc(g, iso, A, B, o = {}) {
  const a = clamp(o.a ?? 1); if (a <= 0) return null;
  const col = o.col || COL[o.type || 'money'] || COL.money;
  const P = arcPts(A, B, o.h).map(p => iso.P(p[0], p[1], p[2]));
  const n = Math.max(1, Math.round(a * 48));
  const w = o.w || Math.max(3.5, Math.min(7, iso.cam.k * .09));
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.globalAlpha = o.alpha ?? 1;
  const path = () => { g.beginPath(); for (let i = 0; i <= n; i++) { const p = P[i]; i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } };
  if (o.dash) g.setLineDash(o.dash);
  path(); g.strokeStyle = 'rgba(251,246,236,.95)'; g.lineWidth = w + 5; g.stroke();
  path(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.setLineDash([]);
  // arrowhead
  const h = P[n], p = P[Math.max(0, n - 3)], ang = Math.atan2(h[1] - p[1], h[0] - p[0]), L = w * 3.4;
  g.beginPath(); g.moveTo(h[0] + Math.cos(ang) * L * .45, h[1] + Math.sin(ang) * L * .45); g.lineTo(h[0] - Math.cos(ang - .5) * L, h[1] - Math.sin(ang - .5) * L); g.lineTo(h[0] - Math.cos(ang + .5) * L, h[1] - Math.sin(ang + .5) * L); g.closePath();
  g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(251,246,236,.95)'; g.lineWidth = 2; g.stroke();
  // tokens travelling along the drawn part
  if (o.tokens && a > .3) {
    const N = o.tokens, sp = o.speed || .35, tt = o.t || 0;
    for (let i = 0; i < N; i++) {
      const u = ((tt * sp + i / N) % 1) * a, q = P[Math.round(u * 48)];
      const r = Math.max(5, Math.min(10, iso.cam.k * .13));
      if ((o.type || 'money') === 'goods') { g.fillStyle = '#2E3440'; g.fillRect(q[0] - r, q[1] - r * .7, r * 2, r * 1.4); g.fillStyle = '#9FB6D4'; g.fillRect(q[0] - r * .5, q[1] - r * .35, r, r * .7); }
      else { g.beginPath(); g.arc(q[0], q[1], r, 0, TAU); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = COL.paper; g.stroke(); g.beginPath(); g.arc(q[0] - r * .3, q[1] - r * .3, r * .3, 0, TAU); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); }
    }
  }
  g.restore();
  const mid = P[24];
  if (o.label && a > .5) {
    const la = seg(a, .5, 1);
    card(g, mid[0] + (o.lx || 0), mid[1] + (o.ly || -14), o.label, { a: la, align: 'center', valign: 'bottom', border: col, pad: 12, gap: 2 });
  }
  return { mid, head: h };
}

// ---------- Isotype ----------
export const mini = s => ({ P: (x, y, z) => [(x - y) * C30 * s, ((x + y) * S30 - z) * s] });
export function mcube(g, x, y, s, t3, frac = 1) {
  const M = mini(s); g.save(); g.translate(x, y);
  const f = (pts, c) => { g.beginPath(); pts.forEach((p, i) => { const q = M.P(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = c; g.fill(); };
  const Z = frac; f([[0, 1, 0], [1, 1, 0], [1, 1, Z], [0, 1, Z]], t3[1]); f([[1, 0, 0], [1, 1, 0], [1, 1, Z], [1, 0, Z]], t3[2]); f([[0, 0, Z], [1, 0, Z], [1, 1, Z], [0, 1, Z]], t3[0]);
  g.restore();
}
// coin stack icon (1 icon = value v): draws an isometric short cylinder stack, frac clips height
export function coin(g, x, y, s, col, frac = 1) {
  const t3 = tri(col), r = s * .42, h = s * .55 * frac;
  g.save(); g.translate(x, y);
  g.fillStyle = t3[2]; g.beginPath(); g.ellipse(0, 0, r, r * .5, 0, 0, Math.PI); g.lineTo(-r, -h); g.ellipse(0, -h, r, r * .5, 0, Math.PI, 0, true); g.closePath(); g.fill();
  g.fillStyle = t3[1]; g.fillRect(-r, -h, r * .9, h);
  g.fillStyle = t3[0]; g.beginPath(); g.ellipse(0, -h, r, r * .5, 0, 0, TAU); g.fill();
  g.strokeStyle = t3[2]; g.lineWidth = Math.max(1, s * .04); for (let i = 1; i < 3; i++) { if (h * i / 3 > 2) { g.beginPath(); g.ellipse(0, -h * i / 3, r, r * .5, 0, 0, Math.PI); g.stroke(); } }
  g.fillStyle = 'rgba(255,255,255,.5)'; g.font = F(700, Math.round(s * .38)); g.textAlign = 'center'; g.textBaseline = 'middle'; if (frac > .99) g.fillText('$', 0, -h + 1);
  g.restore();
}
// grid of n icons, m lit (fractional pop), draw(g,x,y,i,lit,frac)
export function grid(g, x, y, n, m, cols, gx, gy, draw) {
  for (let i = 0; i < Math.ceil(n); i++) {
    const c = i % cols, r = (i / cols) | 0, px = x + c * gx, py = y + r * gy;
    const lit = i < m, pop = lit ? back(clamp((m - i) * 1.5), 2.2) : 1, frac = Math.min(1, n - i);
    g.save(); g.translate(px, py); g.scale(pop, pop); draw(g, 0, 0, i, lit, frac); g.restore();
  }
}
// percent bar of 100 cubes (10x10), lit p, colours
export function cubes100(g, x, y, p, s, col, offCol = '#DDD3C2', n = 100, cols = 10) {
  const on = tri(col), off = tri(offCol);
  for (let i = 0; i < n; i++) { const c = i % cols, r = (i / cols) | 0; const lit = i < Math.floor(p), part = !lit && i < p ? p - i : 0; const px = x + (c - r) * C30 * s * 1.08, py = y + (c + r) * S30 * s * 1.08; mcube(g, px, py, s, off, .3); if (lit) mcube(g, px, py, s, on, 1); else if (part) mcube(g, px, py, s, on, part); }
}

// ---------- camera ----------
export const lg = Math.log, ex = Math.exp;
export function camPath(t, keys) {
  // keys: [{t, d, x,y,z,k}] sorted by t: at key.t start moving from the previous view to this one over d seconds
  let cur = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const K = keys[i]; if (t < K.t) break;
    const f = eio(seg(t, K.t, K.t + (K.d ?? 2)));
    cur = { x: lerp(cur.x, K.x, f), y: lerp(cur.y, K.y, f), z: lerp(cur.z, K.z, f), k: ex(lerp(lg(cur.k), lg(K.k), f)) };
  }
  return cur;
}
// a view of world point P at zoom k, shifted so P appears dx px left of centre (and dy px above)
export function view(P, k, dx = 0, dy = 0) { const u = dx / (2 * C30 * k); const v = dy / k; return { x: P[0] + u + v, y: P[1] - u + v, z: P[2], k }; }
export function compView(tk, k, dx = 0, dy = 0) { const c = COMP[tk]; return view([c.x, c.y, topOf(tk) * .6 + TIER[c.tier].top * .4], k, dx, dy); }

// ---------- background ----------
export function background(g, iso) {
  g.fillStyle = COL.bg; g.fillRect(0, 0, 1920, 1080);
  const k = iso.cam.k, step = k < 30 ? 4 : k < 80 ? 2 : 1;
  g.fillStyle = 'rgba(150,120,85,.17)';
  const cs = [iso.unP(0, 0, -6), iso.unP(1920, 1080, -6), iso.unP(1920, 0, -6), iso.unP(0, 1080, -6)];
  const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]);
  const mnx = Math.floor(Math.min(...xs) / step) * step, mxx = Math.max(...xs), mny = Math.floor(Math.min(...ys) / step) * step, mxy = Math.max(...ys);
  if ((mxx - mnx) / step * (mxy - mny) / step > 30000) return;
  for (let x = mnx; x <= mxx; x += step) for (let y = mny; y <= mxy; y += step) { const [sx, sy] = iso.P(x, y, -6); if (sx < -4 || sx > 1924 || sy < -4 || sy > 1084) continue; g.fillRect(sx - 1.3, sy - 1.3, 2.6, 2.6); }
  // soft shadow under the board
  const a = iso.P(0, Y1, BASE - 1), b = iso.P(33, Y0, BASE - 1), c = iso.P(33, Y1, BASE - 1), d = iso.P(0, Y0, BASE - 1);
  g.save(); g.filter = `blur(${Math.max(6, k * .5)}px)`; g.fillStyle = 'rgba(80,60,40,.18)';
  g.beginPath(); g.moveTo(d[0] + 20, d[1] + 30); g.lineTo(b[0] + 20, b[1] + 30); g.lineTo(c[0] + 20, c[1] + 30); g.lineTo(a[0] + 20, a[1] + 30); g.closePath(); g.fill(); g.restore();
}

// tier name plates standing on the board front edge (world-anchored labels)
export function tierLabels(g, iso, a = 1, only = null) {
  for (const T of TER) {
    if (only && !only.includes(T.id)) continue;
    const A = typeof a === 'object' ? a[T.id] ?? 0 : a; if (A <= 0) continue;
    const [sx, sy] = iso.P((T.x0 + T.x1) / 2, Y1 + .2, BASE + .1);
    const k = iso.cam.k, s = clamp(k * .8, 30, 56);
    card(g, sx, sy + 14, [[{ t: T.name, s, w: 700, c: COL.ink }], [{ t: T.note, s: Math.round(s * .62), w: 500, c: COL.soft }]], { a: A, align: 'center', chip: TIERCOL[T.id], pad: 14, gap: 2 });
  }
}

export { Iso, tri, mix, hex, rgb, css, clamp, lerp, seg, ss, eo, eio, back, TAU, C30, S30 };
