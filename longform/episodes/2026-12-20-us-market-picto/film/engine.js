// Pictogram Motion engine for this film (ES module). Adapted from the Lemo-Opuscar pictogram-motion demo engine
// (easing, rng, colour, the grid pattern with whole-row offsets, the motif library, mask-slide type), with our own
// palette, Thai type (Kanit), and the shared card pieces (stage disc, text block, chip, badge).
export const W = 1920, H = 1080;
export const STAGE = { x: 1370, y: 500, r: 330 };   // the hero's sun disc (text column on the left)
export const TX = { x: 130 };

// ───────── maths / easing ─────────
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, x) => clamp((x - a) / (b - a));
export const E = {
  lin: (t) => clamp(t),
  io: (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t)),
  o3: (t) => 1 - Math.pow(1 - clamp(t), 3),
  io3: (t) => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  oExp: (t) => (t = clamp(t), t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  ioExp: (t) => (t = clamp(t), t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
  oBack: (t, s = 1.7) => (t = clamp(t) - 1, Math.max(0, t * t * ((s + 1) * t + s) + 1)),
};
export const rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const hash = (n) => rng(n * 9301 + 49297)();

// ───────── colour ─────────
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const toHex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => lerp(v, B[i], t))); };
export const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

// Five hues + one dark neutral, five tones each (t0 darkest → t4 lightest). A chapter = one hue.
export const CREAM = '#fbf6ec', INK = '#121620';
export const PAL = {
  teal:   { name: 'Ticker Teal',  t: ['#0a4b52', '#0d5e66', '#12747c', '#378d94', '#68abb0'], fg: CREAM },
  amber:  { name: 'Crude Amber',  t: ['#b86f06', '#cc8210', '#e0981f', '#eab04e', '#f2c87f'], fg: '#241503' },
  violet: { name: 'Cycle Plum',   t: ['#352060', '#442c76', '#563c8f', '#6f56a7', '#8d76bf'], fg: CREAM },
  navy:   { name: 'Horizon Navy', t: ['#14244a', '#1b315f', '#264477', '#3d5b90', '#5f78a7'], fg: CREAM },
  sky:    { name: 'Clear Sky',    t: ['#5597c2', '#6ba7cd', '#84b9d8', '#a0cae2', '#bfdcec'], fg: '#0f2036' },
  ink:    { name: 'Ledger Ink',   t: ['#0d1018', '#141924', '#1c2230', '#283042', '#394256'], fg: CREAM, accent: '#eab04e' },
};
for (const k in PAL) { const P = PAL[k]; P.key = k; P.base = P.t[2]; P.far = mix(P.fg, P.t[2], 0.42); P.light = P.fg !== CREAM; }
// gains / losses: a shape (▲ ▼) first, then a quiet colour on the badge only
export const UP = '#3fbf8f', DOWN = '#ec6a55';

// ───────── canvas helpers ─────────
export const canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const disc = (ctx, x, y, r, col) => { if (r <= 0) return; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
export const seg = (ctx, a, b, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
export const ring = (ctx, x, y, r, w, col) => { if (r <= 0) return; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
export const poly = (ctx, pts, col) => { ctx.fillStyle = col; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill(); };
export const rrect = (ctx, x, y, w, h, r, col) => { if (w <= 0 || h <= 0) return; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); ctx.fill(); };
export const path = (ctx, pts, w, col, p = 1) => {     // round polyline, drawn up to fraction p of its length
  if (p <= 0 || pts.length < 2) return;
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let left = tot * clamp(p);
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const f = Math.min(1, left / L[i - 1]);
    ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); left -= L[i - 1];
  }
  ctx.stroke();
};

// ───────── grid pattern (motifs from the demo engine, plus market motifs) ─────────
export const CELL = 180;
function motif(ctx, kind, x, y, s, c, r) {
  const [a, b, cc] = c;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, s, s); ctx.clip();
  ctx.fillStyle = a; ctx.fillRect(x, y, s, s);
  const rot = Math.floor(r() * 4);
  ctx.translate(x + s / 2, y + s / 2); if (kind < 14) ctx.rotate(rot * Math.PI / 2); ctx.translate(-s / 2, -s / 2);
  switch (kind) {
    case 0: disc(ctx, 0, 0, s, b); break;                                     // quarter disc
    case 1: disc(ctx, s / 2, s, s / 2, b); break;                             // half disc
    case 2: disc(ctx, s / 2, s / 2, s / 2, b); disc(ctx, s * 0.62, s * 0.42, s * 0.13, cc); break;
    case 3: { ctx.save(); ctx.beginPath(); ctx.arc(s / 2, s, s / 2, Math.PI, 0); ctx.clip();
      for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? b : cc; ctx.fillRect(0, s / 2 + i * s / 14, s, s / 14); }
      ctx.restore(); break; }
    case 5: { disc(ctx, s / 2, s / 2, s / 2, b);                              // dot scales
      ctx.save(); ctx.beginPath(); ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2); ctx.clip();
      const k = s / 6; for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) disc(ctx, i * k + (j % 2 ? k / 2 : 0), j * k, k * 0.36, cc);
      ctx.restore(); break; }
    case 7: for (let i = 5; i >= 1; i--) disc(ctx, 0, s, (s * i) / 5, i % 2 ? b : a); break; // concentric arcs
    case 9: { disc(ctx, s, s, s * 0.9, b); const k = s / 7;                    // checks
      for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if ((i + j) % 2 === 0) { ctx.fillStyle = cc; ctx.fillRect(i * k + k * 0.2, j * k + k * 0.2, k * 0.6, k * 0.6); }
      break; }
    case 10: disc(ctx, s / 2, s / 2, s * 0.46, b); disc(ctx, s * 0.66, s * 0.38, s * 0.4, a); break; // crescent
    case 11: disc(ctx, 0, s / 2, s / 2, b); disc(ctx, s, s / 2, s / 2, cc); break;                    // S wave
    case 13: for (let i = 0; i < 9; i++) { ctx.globalAlpha = 1 - i / 10; ctx.fillStyle = b; ctx.fillRect(0, s * 0.1 + i * s * 0.09, s * (1 - i * 0.06), s * 0.045); } ctx.globalAlpha = 1; break;
    // ── this film's motifs: the market's own geometry ──
    case 14: { const k = s / 5;                                               // rising steps (bar chart in discs)
      for (let i = 0; i < 4; i++) rrect(ctx, k * (0.6 + i), s - k * (1.2 + i * 0.8), k * 0.62, k * (1.2 + i * 0.8) - k * 0.5, k * 0.31, i % 2 ? b : cc);
      break; }
    case 15: { for (let i = 0; i < 4; i++) { disc(ctx, s / 2, s * (0.78 - i * 0.15), s * 0.3, i % 2 ? b : cc); }   // coin stack
      break; }
    case 16: { ctx.strokeStyle = b; ctx.lineWidth = s * 0.08; ctx.lineCap = 'round'; ctx.lineJoin = 'round';     // zigzag ticker
      ctx.beginPath(); ctx.moveTo(s * 0.12, s * 0.7); ctx.lineTo(s * 0.36, s * 0.45); ctx.lineTo(s * 0.55, s * 0.6); ctx.lineTo(s * 0.86, s * 0.25); ctx.stroke();
      disc(ctx, s * 0.86, s * 0.25, s * 0.07, cc); break; }
    case 17: { disc(ctx, s / 2, s / 2, s * 0.38, b); disc(ctx, s / 2, s / 2, s * 0.22, a); ctx.fillStyle = b;      // pie quarter
      ctx.beginPath(); ctx.moveTo(s / 2, s / 2); ctx.arc(s / 2, s / 2, s * 0.38, -Math.PI / 2, 0); ctx.fill(); disc(ctx, s / 2, s / 2, s * 0.08, cc); break; }
    case 18: { ctx.strokeStyle = b; ctx.lineWidth = s * 0.1; ctx.lineCap = 'round'; ctx.lineJoin = 'round';       // chevrons
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(s * (0.28 + i * 0.24), s * 0.25); ctx.lineTo(s * (0.48 + i * 0.24), s * 0.5); ctx.lineTo(s * (0.28 + i * 0.24), s * 0.75); ctx.stroke(); }
      break; }
    case 19: disc(ctx, s / 2, s / 2, s * 0.4, b); disc(ctx, s / 2, s / 2, s * 0.24, a); disc(ctx, s / 2, s / 2, s * 0.08, cc); break; // ring
  }
  ctx.restore();
}
const LIB = [0, 1, 2, 3, 5, 7, 9, 10, 11, 13, 14, 14, 15, 15, 16, 16, 17, 18, 19];

const patCache = new Map();
export function pattern(pk, seed = 1, o = {}) {
  const spread = o.spread ?? 0.42, density = o.density ?? 0.42;
  const key = [pk, seed, spread, density].join('|');
  if (patCache.has(key)) { const v = patCache.get(key); patCache.delete(key); patCache.set(key, v); return v; }
  if (patCache.size > 8) patCache.delete(patCache.keys().next().value);
  const S = CELL, P = PAL[pk], base = P.t[2];
  const T = P.t.map((c) => mix(base, c, spread));
  const cols = Math.ceil(W / S) + 3, rows = Math.ceil(H / S) + 1;
  const cv = canvas(cols * S, rows * S), ctx = cv.getContext('2d');
  const r = rng(seed * 7919 + 13);
  ctx.fillStyle = T[1]; ctx.fillRect(0, 0, cv.width, cv.height);
  for (let j = -1; j < rows; j++) for (let i = -1; i < cols; i++) {
    const k = r(), cx = i * S, cy = j * S;
    if (k < 0.34) disc(ctx, cx + S, cy + S, S, T[Math.floor(r() * 4)]);
    else if (k < 0.5) { disc(ctx, cx + S, cy + S, S, T[3]); disc(ctx, cx + S, cy + S, S * 0.5, T[0]); }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (r() > density) continue;
    const pick = () => T[Math.floor(r() * 5)];
    let a = pick(), b = pick(); while (b === a) b = pick();
    let cc = pick(); while (cc === b) cc = pick();
    motif(ctx, LIB[Math.floor(r() * LIB.length)], i * S, j * S, S, [a, b, cc], r);
  }
  patCache.set(key, cv);
  return cv;
}
export function drawPattern(ctx, pat, offs) {
  const S = CELL, rows = Math.ceil(H / S);
  for (let j = 0; j < rows + 1; j++) {
    let dx = offs ? offs(j) : 0;
    dx = ((dx % S) + S) % S - S;
    ctx.drawImage(pat, 0, j * S, pat.width, S, dx, j * S, pat.width, S + 0.5);
  }
}
export const rowDrift = (t, seed, sp = 22, amp = 22) => (j) => (j % 2 ? 1 : -1) * t * sp + Math.sin(j * 1.7 + seed) * amp;

// ───────── type ─────────
export const F = {
  th: (w, px) => `${w} ${px}px Kanit`,
  mono: (px) => `600 ${px}px "IBM Plex Mono"`,
};
export function maskText(ctx, text, x, y, font, col, p, o = {}) {
  if (p <= 0) return 0;
  ctx.save();
  ctx.font = font; ctx.letterSpacing = o.ls || '0px'; ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(text);
  const asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent, h = asc + desc;
  const w = m.width + 60;
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w + 20 : x - 20;
  ctx.beginPath(); ctx.rect(x0, y - asc - 10, w, h + 20); ctx.clip();
  const dy = (1 - E.oExp(p)) * (h + 24) + (o.out ? -E.ioExp(o.out) * (h + 24) : 0);
  ctx.fillStyle = col; ctx.fillText(text, x, y + dy);
  ctx.restore();
  return m.width;
}
export function measure(ctx, text, font, ls = '0px') { ctx.save(); ctx.font = font; ctx.letterSpacing = ls; const w = ctx.measureText(text).width; ctx.restore(); return w; }

// chip: a solid tab that wipes open, text inside (Kanit for Thai, mono for Latin-only)
export function chip(ctx, x, y, text, fg, bg, p, px = 30, o = {}) {
  if (p <= 0) return 0;
  const thai = /[\u0E00-\u0E7F]/.test(text);
  const font = thai ? F.th(700, px) : F.mono(px * 0.86), ls = thai ? '0.5px' : '2px';
  ctx.save(); ctx.font = font; ctx.letterSpacing = ls; ctx.textAlign = 'left';
  const tw = ctx.measureText(text).width + px * 1.1, h = Math.round(px * 1.75);
  const x0 = o.align === 'right' ? x - tw : o.align === 'center' ? x - tw / 2 : x;
  ctx.fillStyle = bg; ctx.fillRect(x0, y, tw * p, h);
  ctx.beginPath(); ctx.rect(x0, y, tw * p, h); ctx.clip();
  ctx.fillStyle = fg; ctx.fillText(text, x0 + px * 0.55, y + h * (thai ? 0.7 : 0.66));
  ctx.restore(); return tw;
}

// stage: the hero sits on a big disc crossed by one slow light sweep
export function stageDisc(ctx, x, y, r, col, lt, p = 1) {
  const rr = r * E.oBack(p, 1.2);
  if (rr <= 0) return;
  disc(ctx, x, y, rr, col);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2); ctx.clip();
  const sx = x - rr * 1.6 + E.o3(inv(0.1, 3.2, lt)) * rr * 3.2;
  const g = ctx.createLinearGradient(sx - rr * 0.5, y - rr, sx + rr * 0.5, y + rr);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.09)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  ctx.restore();
}

// ▲ / ▼ badge: a disc with a chevron, colour only on the badge
export function badge(ctx, x, y, r, up, p) {
  if (p <= 0) return;
  const s = r * E.oBack(p, 2);
  disc(ctx, x, y, s, up ? UP : DOWN);
  const k = up ? -1 : 1;
  poly(ctx, [[x - s * 0.46, y - k * s * 0.26], [x + s * 0.46, y - k * s * 0.26], [x, y + k * s * 0.44]], CREAM);
}

// count-up: format a number like the narration does ("6,845", "43.6%", "+22.7%")
export function fmtNum(v, dec = 0, o = {}) {
  const s = Math.abs(v).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (o.sign ? (v < 0 ? '−' : '+') : v < 0 ? '−' : '') + (o.pre || '') + s + (o.suf || '');
}
