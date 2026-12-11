// เงินย้ายบ้าน ในหุ้นอเมริกา: body film (Canvas 2D, isometric "sector city" + infographic cards).
// One city of 11 sector towers in three districts (ฝั่งรุก / กลุ่มอื่น / ฝั่งรับ) and a cash vault, the same in
// every chapter. A beat starts when the narrator says its `say` phrase (LF.at on the measured per-character voice
// times); it can change the towers (heights = the numbers being spoken), move coins between towers, focus some
// towers, and show one card on the right. Every number drawn goes through N(fact, "x%"), which checks it against
// data.json (window.NUMWARN lists any that are not there).
import { Iso, tri, mix, hex, clamp, lerp, seg as sgm, eo, back, hash, TAU } from './iso.js';

let DATA, IMGS, SEG, CH, iso, BEATS = [];
const WARN = (window.CUEWARN = window.CUEWARN || []);
const NUMW = (window.NUMWARN = window.NUMWARN || []);
export const TX = [];

// ---------- palette & type ----------
const INK = '#2E2522', PAPER = '#FBF4E6', BG = '#F2E6D0', MUTE = '#7A6E66', LINE = '#D9CBB0';
const GREEN = '#4F8A3E', RED = '#C2412F', GOLD = '#D9A53A', BLUE = '#3C7FB1', PURPLE = '#7E62B3', STONE = '#CBC4B6';
const F = (w, s) => `${w} ${s}px Mitr`;
const DCOL = { O: '#5A9BCB', M: '#D8B46A', D: '#9A84C8' };
const DNAME = { O: 'ฝั่งรุก', M: 'กลุ่มอื่น', D: 'ฝั่งรับ' };

// ---------- the city ----------
const SEC = {
  XLK: { th: 'เทคโนโลยี', x: 0, y: 0, d: 'O' }, XLC: { th: 'สื่อสาร', x: 0, y: 3, d: 'O' }, XLY: { th: 'ฟุ่มเฟือย', x: 0, y: 6, d: 'O' },
  XLF: { th: 'การเงิน', x: 4, y: 0, d: 'M' }, XLI: { th: 'อุตสาหกรรม', x: 4, y: 3, d: 'M' }, XLE: { th: 'พลังงาน', x: 4, y: 6, d: 'M' },
  XLB: { th: 'วัสดุ', x: 7, y: 0, d: 'M' }, XLRE: { th: 'อสังหาฯ', x: 7, y: 3, d: 'M' },
  XLP: { th: 'สินค้าจำเป็น', x: 11, y: 0, d: 'D' }, XLV: { th: 'สุขภาพ', x: 11, y: 3, d: 'D' }, XLU: { th: 'สาธารณูปโภค', x: 11, y: 6, d: 'D' },
};
const IDS = Object.keys(SEC);
const CASH = { x: 8.6, y: 7.6 };
const PLATES = [['O', -.5, -.5, 3, 9], ['M', 3.5, -.5, 6, 6], ['D', 10.5, -.5, 3, 9]];
const CAM = { x: 6.3, y: 4.2, z: 1.2, k: 46 }, DX = -320, DY = 34;

// ---------- numbers: every figure on screen must be in data.json ----------
function N(fid, s) {
  s = String(s);
  const bare = s.replace(/^[+-]/, '');
  const f = DATA && DATA.facts[fid];
  if (!f || !f.numbers.includes(bare)) { const w = `ch${CH}: number ${bare} not in fact ${fid}`; if (!NUMW.includes(w)) NUMW.push(w); }
  return s;
}
const val = s => parseFloat(String(s).replace(/[^0-9.+-]/g, ''));

// ---------- cues ----------
function cueT(say, after) {
  const t = LF.at(SEG, say, after);
  if (t != null) return t;
  const w = `ch${CH}: spoken phrase not found: ${say} (after ${after.toFixed(1)})`;
  if (!WARN.includes(w)) { WARN.push(w); console.warn('[CUEWARN] ' + w); }
  const pin = say.replace(/\s+/g, '').slice(0, 6);
  const s = (SEG.subs || []).find(c => c.start >= after - .01 && c.text.replace(/\s+/g, '').includes(pin));
  return s ? s.start : after + 2;
}

// ---------- drawing helpers (screen space) ----------
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function tx(g, s, x, y, o = {}) {
  let size = o.s || 32; const w = o.w || 500;
  g.font = F(w, size); g.textAlign = o.al || 'left'; g.textBaseline = o.bl || 'alphabetic';
  if (o.max) while (g.measureText(s).width > o.max && size > 14) { size -= 2; g.font = F(w, size); }
  if (o.halo) { g.lineJoin = 'round'; g.strokeStyle = o.halo === true ? 'rgba(251,244,230,.92)' : o.halo; g.lineWidth = o.hw || 7; g.strokeText(s, x, y); }
  g.fillStyle = o.c || INK; g.fillText(s, x, y); TX.push(s);
  return g.measureText(s).width;
}
function chip(g, s, x, y, col, o = {}) {
  g.font = F(o.w || 500, o.s || 24); const w = g.measureText(s).width + 28, h = (o.s || 24) + 16;
  rr(g, x, y, w, h, h / 2); g.fillStyle = col; g.fill();
  tx(g, s, x + 14, y + h / 2 + 1, { s: o.s || 24, w: o.w || 500, c: o.tc || PAPER, bl: 'middle' });
  return w;
}
function arrow(g, x1, y1, x2, y2, col, lw = 5) {
  const a = Math.atan2(y2 - y1, x2 - x1), hl = lw * 3.2;
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * hl * .8, y2 - Math.sin(a) * hl * .8); g.stroke();
  g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - .45) * hl, y2 - Math.sin(a - .45) * hl); g.lineTo(x2 - Math.cos(a + .45) * hl, y2 - Math.sin(a + .45) * hl); g.closePath(); g.fill();
  g.restore();
}
function coin2d(g, x, y, r, a = 1) {
  g.save(); g.globalAlpha *= a;
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = GOLD; g.fill(); g.lineWidth = Math.max(1.5, r * .14); g.strokeStyle = INK; g.stroke();
  g.font = F(700, r * 1.15); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('$', x, y + r * .05);
  g.restore();
}
const sgn = s => (String(s).startsWith('-') ? RED : String(s).startsWith('+') ? GREEN : INK);

// ---------- cards (right side) ----------
const X0 = 1180, CW = 680, Y0 = 112;
function card(g, b, t, h, body) {
  const a = alphaOf(b, t); if (a <= 0) return;
  const u = t - b.tb, x = X0 + (1 - eo(sgm(t, b.tb, b.tb + .7))) * 60, y = Y0;
  g.save(); g.globalAlpha = a;
  rr(g, x + 8, y + 10, CW, h, 22); g.fillStyle = 'rgba(46,37,34,.13)'; g.fill();
  rr(g, x, y, CW, h, 22); g.fillStyle = PAPER; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  let yy = y + 40;
  if (b.kick) { chip(g, b.kick, x + 32, yy - 22, b.kcol || INK, { s: 24 }); yy += 50; }
  body(g, x + 36, yy, u, a);
  if (b.src) tx(g, 'ที่มา: ' + b.src, x + CW - 30, y + h - 22, { s: 19, c: MUTE, al: 'right' });
  g.restore();
}
function alphaOf(b, t) { return sgm(t, b.tb, b.tb + .5) * (1 - sgm(t, b.te - .35, b.te)); }
const reveal = (u, i, d0 = .3, step = .35) => eo(sgm(u, d0 + i * step, d0 + i * step + .6));

// card kinds ------------------------------------------------------------------
// big: title lines, a big figure, sub lines
const big = o => (g, x, y, u) => {
  let yy = y;
  for (const l of o.title || []) { tx(g, l, x, yy + 34, { s: 36, w: 500, max: CW - 72 }); yy += 50; }
  if (o.big) {
    const k = back(sgm(u, .35, 1.0)); g.save(); g.translate(x, yy + 120); g.scale(k, k);
    const w = tx(g, o.big, 0, 0, { s: o.bs || 120, w: 700, c: o.bc || sgn(o.big), max: CW - 72 });
    let below = false;
    if (o.unit) { g.font = F(500, 36); const uw = g.measureText(o.unit).width; below = w + 18 + uw > CW - 140; tx(g, o.unit, below ? 0 : w + 18, below ? 56 : 0, { s: 36, w: 500, c: MUTE }); }
    g.restore(); yy += below ? 210 : 160;
  }
  (o.sub || []).forEach((l, i) => { g.save(); g.globalAlpha *= reveal(u, i, .9, .5); tx(g, l, x, yy + 36 + i * 52, { s: 32, c: l.startsWith('!') ? RED : INK, max: CW - 72 }); g.restore(); });
};
// text: a few lines (strings, or [string, colour]) revealed one by one, optional cue per line
const lines = (o) => (g, x, y, u, a, b) => {
  o.rows.forEach((r, i) => {
    const s = Array.isArray(r) ? r[0] : r, c = Array.isArray(r) ? r[1] : INK;
    const k = b && b.sub && b.sub[i] != null ? eo(sgm(u, b.sub[i] - b.tb, b.sub[i] - b.tb + .6)) : reveal(u, i, .2, o.step || .6);
    g.save(); g.globalAlpha *= k; g.translate((1 - k) * 24, 0);
    tx(g, s, x, y + 40 + i * (o.lh || 64), { s: o.s || 38, w: i === 0 && o.head ? 700 : 500, c, max: CW - 72 }); g.restore();
  });
};
// bars: rows {lab, s, col}; zero line shared by negatives and positives; values from strings
const bars = o => (g, x, y, u) => {
  const rows = o.rows, vs = rows.map(r => val(r.s)), mn = Math.min(0, ...vs), mx = Math.max(0, ...vs);
  const lab = o.lab || 210, area = CW - 72 - lab - 130, span = (mx - mn) || 1, zx = x + lab + area * (-mn / span), rh = o.rh || 64;
  if (o.note) { tx(g, o.note, x, y + 30, { s: 28, c: MUTE, max: CW - 72 }); y += 50; }
  g.save(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(zx, y + 6); g.lineTo(zx, y + rows.length * rh + 4); g.stroke(); g.restore();
  rows.forEach((r, i) => {
    const k = reveal(u, i, .3, o.step || .3), v = vs[i], w = area * Math.abs(v) / span * k, yy = y + i * rh + 12, bh = rh - 22;
    const col = r.col || (v < 0 ? RED : GREEN);
    tx(g, r.lab, x, yy + bh / 2 + 2, { s: 28, bl: 'middle', w: r.bold ? 700 : 500, max: lab - 12 });
    g.fillStyle = col; rr(g, v < 0 ? zx - w : zx, yy, Math.max(w, 2), bh, 6); g.fill();
    g.save(); g.globalAlpha *= k;
    tx(g, r.s + (o.unit || ''), v < 0 ? zx - w - 10 : zx + w + 10, yy + bh / 2 + 2, { s: 28, w: 700, bl: 'middle', al: v < 0 ? 'right' : 'left', c: col });
    g.restore();
  });
  if (o.foot) (Array.isArray(o.foot) ? o.foot : [o.foot]).forEach((l, i) => { g.save(); g.globalAlpha *= reveal(u, rows.length + i, .3, o.step || .3); tx(g, l, x, y + rows.length * rh + 52 + i * 48, { s: 30, c: INK, max: CW - 72 }); g.restore(); });
};

// ---------- city state ----------
const EMPTY = { h: Object.fromEntries(IDS.map(i => [i, .05])), c: Object.fromEntries(IDS.map(i => [i, DCOL[SEC[i].d]])), lab: {}, cash: .2, hi: null, empty: true };
function derive(prev, b) {
  const s = { h: { ...prev.h }, c: { ...prev.c }, lab: { ...prev.lab }, cash: b.cash ?? prev.cash, hi: b.hi ?? null, legend: prev.legend };
  const c = b.city;
  if (c) s.legend = c !== 'n' && !c.col;
  if (c) for (const id of IDS) {
    if (c === 'n') { s.h[id] = 2.4; s.c[id] = DCOL[SEC[id].d]; s.lab[id] = null; continue; }
    const raw = c.v[id];
    if (raw == null) { s.h[id] = c.restH ?? 1.2; s.c[id] = c.rest === 'red' ? '#DDA092' : STONE; s.lab[id] = null; }
    else { const v = val(raw); s.h[id] = clamp((c.base ?? 2.2) + v * (c.sc ?? .06), .3, 6); s.c[id] = c.col ? c.col[id] || c.col : (v >= 0 ? GREEN : RED); s.lab[id] = N(c.f, raw) + (c.unit || ''); }
  }
  return s;
}
const inHi = (hi, id) => !hi || hi === 'ALL' || hi.includes(id) || hi.includes(SEC[id]?.d);

function endpoint(e, i, H, cash) {
  if (SEC[e]) { const s = SEC[e]; return [s.x + 1, s.y + 1, .3 + H[e] + .5]; }
  if (e === 'CASH') return [CASH.x, CASH.y, .3 + cash + .5];
  if (e === 'OUT') return [-1.1, 11.3, 3];
  if (e === 'SKY') return [1 + hash(i * 3.1) * 11, hash(i * 7.7) * 7, 10];
  return [6, 4, 3];
}

function drawCity(g, t, bi) {
  const b = BEATS[bi], S0 = bi > 0 ? BEATS[bi - 1].S : EMPTY, S1 = b.S;
  const k = eo(sgm(t, b.tb, b.tb + 1.2));
  iso.cam = { ...CAM, k: CAM.k + Math.sin(t * .06) * .8 };
  iso.items = [];
  const H = {}, C = {}, D = {};
  IDS.forEach((id, i) => {
    const kk = S0.empty ? eo(sgm(t, b.tb + .1 + i * .09, b.tb + 1.1 + i * .09)) : k;
    H[id] = lerp(S0.h[id], S1.h[id], kk);
    const d0 = inHi(S0.empty ? null : S0.hi, id) ? 0 : 1, d1 = inHi(S1.hi, id) ? 0 : 1;
    D[id] = lerp(d0, d1, k);
    C[id] = hex(mix(mix(S0.c[id], S1.c[id], kk), '#E3D8C3', .7 * D[id]));
  });
  const cash = lerp(S0.cash, S1.cash, k), cashHi = (S1.hi && S1.hi.includes && S1.hi.includes('CASH')) ? 1 : 0;
  // ground plates
  for (const [d, x, y, w, dd] of PLATES) iso.box(x, y, 0, w, dd, .3, tri(hex(mix(DCOL[d], '#F2E6D0', .72))), { cull: false });
  iso.box(CASH.x - 1.3, CASH.y - 1.3, 0, 2.6, 2.6, .3, tri('#EDE0C2'), { cull: false });
  // towers
  IDS.forEach(id => { const s = SEC[id]; if (H[id] > .06) iso.box(s.x, s.y, .3, 2, 2, H[id], tri(C[id]), { cull: false }); });
  // cash vault (gold cylinder)
  iso.cyl(CASH.x, CASH.y, .3, 1.05, Math.max(cash, .05), tri(hex(mix(GOLD, '#E3D8C3', S1.hi && !cashHi ? .5 : 0))), { cull: false, n: 28 });
  // coins
  const flows = b.flowsX || [];
  const fa = sgm(t, b.tb + .2, b.tb + 1.2) * (1 - sgm(t, b.te - .5, b.te));
  flows.forEach((f, fi) => {
    const n = f.n || 4, rate = f.r || .42;
    for (let j = 0; j < n; j++) {
      const p = ((t - b.tb) * rate + j / n + fi * .137) % 1;
      const A = endpoint(f.a, fi * 13 + j, H, cash), B = endpoint(f.b, fi * 17 + j, H, cash);
      const P = [lerp(A[0], B[0], p), lerp(A[1], B[1], p), lerp(A[2], B[2], p) + Math.sin(Math.PI * p) * (f.arc ?? 2.6)];
      const ca = fa * Math.sin(Math.PI * p) ** .5;
      if (ca > .02) iso.bill(P[0], P[1], P[2], (gg, _i, kk) => { gg.scale(1 / kk, 1 / kk); coin2d(gg, 0, 0, .36 * kk, ca); }, { layer: 2, cull: false });
    }
  });
  g.save(); g.translate(DX, DY);
  iso.flush();
  // district names on the plate fronts
  for (const [d, x, y, w, dd] of PLATES) {
    const [sx, sy] = iso.P(x + w, y + dd, 0);
    tx(g, DNAME[d], sx - 6, sy + 34, { s: 26, w: 700, c: hex(mix(DCOL[d], INK, .45)), al: 'center', halo: true });
  }
  { const [sx, sy] = iso.P(CASH.x + 1.3, CASH.y + 1.3, 0); tx(g, 'เงินสด', sx - 4, sy + 34, { s: 26, w: 700, c: '#8A6A1E', al: 'center', halo: true }); }
  // labels on tower tops: placed front to back; a label that would cover one already placed moves up (with a leader)
  const L = [];
  IDS.forEach(id => {
    const s = SEC[id], lab = S1.lab[id], show = lab || (b.names && inHi(S1.hi, id)) || (b.names === 'all');
    if (!show || H[id] < .2) return;
    const la = k * (1 - D[id]) * sgm(t, b.tb + .5, b.tb + 1.1);
    if (la <= .01) return;
    const [sx, sy] = iso.P(s.x + 1, s.y + 1, .3 + H[id]);
    g.font = F(700, lab ? 30 : 24); const w1 = g.measureText(lab || s.th).width; g.font = F(500, 21); const w2 = lab ? g.measureText(s.th).width : 0;
    const w = Math.max(w1, w2) + 12, h = lab ? 62 : 32;
    L.push({ id, s, lab, la, sx, sy, w, h, by: sy - 8 });   // by = bottom of the label box
  });
  L.sort((p, q) => q.sy - p.sy);
  const placed = [];
  for (const l of L) {
    let moved = true;
    while (moved) {
      moved = false;
      for (const o of placed) if (Math.abs(l.sx - o.sx) < (l.w + o.w) / 2 && l.by > o.by - o.h - 2 && l.by - l.h < o.by + 2) { l.by = o.by - o.h - 4; moved = true; }
    }
    placed.push(l);
  }
  for (const l of L) {
    g.save(); g.globalAlpha *= l.la;
    if (l.by < l.sy - 12) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(l.sx, l.sy - 4); g.lineTo(l.sx, l.by); g.stroke(); }
    if (l.lab) { tx(g, l.lab, l.sx, l.by - 36, { s: 30, w: 700, al: 'center', c: hex(mix(S1.c[l.id], INK, .35)), halo: true }); tx(g, l.s.th, l.sx, l.by - 8, { s: 21, al: 'center', c: INK, halo: true, hw: 6 }); }
    else tx(g, l.s.th, l.sx, l.by - 10, { s: 24, w: 700, al: 'center', c: INK, halo: true });
    g.restore();
  }
  if (b.ring) { // a ring around the whole city (the index fund owns every tower)
    const ra = sgm(t, b.tb + .4, b.tb + 1.4) * (1 - sgm(t, b.te - .4, b.te));
    const [cx, cy] = iso.P(6.5, 4, 1.5);
    g.save(); g.globalAlpha *= ra; g.strokeStyle = PURPLE; g.lineWidth = 5; g.setLineDash([18, 12]); g.lineDashOffset = -t * 30;
    g.beginPath(); g.ellipse(cx, cy, 520, 300, 0, 0, TAU); g.stroke(); g.setLineDash([]);
    chip(g, b.ring, cx - 150, cy - 330, PURPLE, { s: 26, w: 700 }); g.restore();
  }
  g.restore();
}

// ---------- chapter header ----------
function header(g, t) {
  const a = sgm(t, .2, 1);
  g.save(); g.globalAlpha = a;
  chip(g, 'บทที่ ' + CH, 56, 40, INK, { s: 24, w: 700 });
  tx(g, SEG.title || '', 56, 124, { s: 34, w: 700, max: 1060, halo: true });
  g.restore();
}

// ---------- special cards ----------
const REASONS = ['ดอกเบี้ย', 'AI', 'วัฏจักร', 'ราคา'];
const reasonsBar = (n) => (g, x, y) => {
  let xx = x;
  REASONS.forEach((r, i) => { xx += chip(g, (i + 1) + ' ' + r, xx, y - 8, i + 1 === n ? RED : (i + 1 < n ? '#9C8F84' : '#D8CCB8'), { s: 22, w: i + 1 === n ? 700 : 500, tc: i + 1 <= n ? PAPER : MUTE }) + 8; });
  return y + 56;
};
function withReasons(n, body) { return (g, x, y, u, a, b) => { const yy = reasonsBar(n)(g, x, y); body(g, x, yy, u, a, b); }; }

const fedCard = (g, x, y, u) => {
  // a staircase: before / after, and the +0.25% step
  const k = eo(sgm(u, .3, 1.3)), base = y + 330, s1 = 170, s2 = 170 + 70 * k;
  g.fillStyle = '#B8B2A6'; rr(g, x + 10, base - s1, 120, s1, 8); g.fill();
  g.fillStyle = RED; rr(g, x + 160, base - s2, 120, s2, 8); g.fill();
  tx(g, 'ก่อนประชุม', x + 70, base + 36, { s: 24, al: 'center', c: MUTE });
  tx(g, 'หลัง 9 ธ.ค.', x + 220, base + 36, { s: 24, al: 'center', c: MUTE });
  g.save(); g.globalAlpha *= k; tx(g, N('fed_dec9', '+0.25%'), x + 220, base - s2 - 18, { s: 40, w: 700, al: 'center', c: RED }); g.restore();
  g.save(); g.globalAlpha *= reveal(u, 0, 1.2); tx(g, 'ดอกเบี้ยนโยบาย', x + 320, y + 120, { s: 28, c: MUTE });
  tx(g, N('fed_dec9', '4') + ' ถึง ' + N('fed_dec9', '4.25%'), x + 320, y + 180, { s: 42, w: 700, max: CW - 72 - 320 });
  tx(g, 'ขึ้นครั้งที่สองของปีนี้', x + 320, y + 230, { s: 26, c: INK, max: CW - 72 - 320 }); g.restore();
  tx(g, 'Fed', x + 20, y + 60, { s: 48, w: 700, c: BLUE }); tx(g, 'ธนาคารกลางสหรัฐ', x + 120, y + 58, { s: 28, c: MUTE });
};
const discountCard = (bond) => (g, x, y, u) => {
  // a big coin far in the future shrinks as rates rise
  tx(g, 'กำไรในอนาคต', x, y + 40, { s: 34, w: 700 }); tx(g, 'มีค่าน้อยลง เมื่อเทียบกับเงินวันนี้', x, y + 86, { s: 30, max: CW - 72 });
  const k = eo(sgm(u, .8, 2.6)), r0 = 86, r1 = r0 * (1 - .42 * k);
  coin2d(g, x + 140, y + 240, 58); tx(g, 'เงินวันนี้', x + 140, y + 340, { s: 24, al: 'center', c: MUTE });
  arrow(g, x + 230, y + 240, x + 330, y + 240, '#9C8F84', 5);
  coin2d(g, x + 440, y + 240, r1); tx(g, 'กำไรอนาคต', x + 440, y + 340, { s: 24, al: 'center', c: MUTE });
  chip(g, 'ดอกเบี้ยสูง', x + 380, y + 120, RED, { s: 22 });
  if (bond) {
    const kb = reveal(u, 0, .4);
    g.save(); g.globalAlpha *= kb; g.translate(0, (1 - kb) * 20);
    rr(g, x - 6, y + 380, CW - 60, 150, 16); g.fillStyle = '#EAF1F7'; g.fill(); g.strokeStyle = BLUE; g.lineWidth = 2; g.stroke();
    tx(g, 'พันธบัตรรัฐบาลสหรัฐ ' + N('ten_year', '10') + ' ปี', x + 18, y + 428, { s: 28, c: INK });
    tx(g, N('ten_year', '4.93%'), x + 18, y + 500, { s: 64, w: 700, c: BLUE });
    tx(g, 'แทบไม่มีความเสี่ยง', x + 250, y + 494, { s: 28, c: MUTE });
    g.restore();
  }
};
const nvdaCard = (g, x, y, u) => {
  const im = IMGS.NVDA;
  if (im) g.drawImage(im, x, y + 10, 120, 120 * im.height / im.width);
  tx(g, 'Nvidia', x + 140, y + 56, { s: 40, w: 700 }); tx(g, '10 ธ.ค. 2026', x + 140, y + 98, { s: 26, c: MUTE });
  const k = back(sgm(u, .4, 1.1)); g.save(); g.translate(x + 420, y + 90); g.scale(k, k); tx(g, N('dec10_selloff', '-5.5%'), 0, 0, { s: 72, w: 700, c: RED, al: 'center' }); g.restore();
  tx(g, 'เตือนว่าพันธมิตรที่สร้างศูนย์ข้อมูล AI', x, y + 190, { s: 30, max: CW - 72 }); tx(g, 'หาสิ่งเหล่านี้ได้ยากขึ้น', x, y + 236, { s: 30 });
  ['เงินทุน', 'ที่ดิน', 'ไฟฟ้า'].forEach((s, i) => {
    const kk = reveal(u, i, 1.2, .4), cx = x + 90 + i * 200, cy = y + 330;
    g.save(); g.globalAlpha *= kk; g.beginPath(); g.arc(cx, cy, 58, 0, TAU); g.fillStyle = '#F4E3DC'; g.fill(); g.strokeStyle = RED; g.lineWidth = 3; g.stroke();
    tx(g, s, cx, cy + 2, { s: 30, w: 700, al: 'center', bl: 'middle', c: RED }); g.restore();
  });
};
const PHASES = ['ต้นวัฏจักร', 'กลางวัฏจักร', 'ปลายวัฏจักร', 'ถดถอย'];
const cycleCard = (on, note) => (g, x, y, u) => {
  const cx = x + 150, cy = y + 200, R = 135;
  tx(g, 'วัฏจักรเศรษฐกิจ ' + N('fidelity_cycle', '4') + ' ช่วง', x, y + 30, { s: 30, w: 700 });
  PHASES.forEach((p, i) => {
    const a0 = -Math.PI / 2 + i * TAU / 4 + .04, a1 = a0 + TAU / 4 - .08, hot = i === on;
    g.beginPath(); g.arc(cx, cy + 20, R, a0, a1); g.arc(cx, cy + 20, R * .55, a1, a0, true); g.closePath();
    g.fillStyle = hot ? (on === 1 ? DCOL.O : on === 2 ? '#C9873A' : RED) : '#E4D9C4'; g.fill();
    const am = (a0 + a1) / 2, lx = cx + Math.cos(am) * R * .78, ly = cy + 20 + Math.sin(am) * R * .78;
    tx(g, p.replace('วัฏจักร', ''), lx, ly + 2, { s: hot ? 26 : 22, w: hot ? 700 : 500, al: 'center', bl: 'middle', c: hot ? PAPER : MUTE });
  });
  if (on === 'q') { tx(g, '?', cx, cy + 24, { s: 90, w: 700, al: 'center', bl: 'middle', c: RED }); }
  (note || []).forEach((l, i) => { g.save(); g.globalAlpha *= reveal(u, i, .6, .5); tx(g, l[0], x + 320, y + 110 + i * 56, { s: l[2] || 28, w: l[3] || 500, c: l[1] || INK, max: CW - 72 - 320 }); g.restore(); });
};
const peCard = (both) => (g, x, y, u, a, b) => {
  tx(g, 'P/E = ราคาหุ้น เทียบกับกำไร', x, y + 34, { s: 32, w: 700 }); tx(g, 'ยิ่งสูง ยิ่งแพง', x, y + 78, { s: 28, c: MUTE });
  const rows = [['XLK เทค', N('valuations', '17.2'), BLUE, 'ต่ำสุดตั้งแต่ปี 2020'], ['XLP สินค้าจำเป็น', N('valuations', '24.2'), PURPLE, 'แพงสุดตั้งแต่ปี 1999']];
  rows.forEach((r, i) => {
    if (i === 1 && !both) return;
    const k = i === 1 && both ? eo(sgm(u, .3, 1.2)) : (both ? 1 : eo(sgm(u, .3, 1.2))), yy = y + 130 + i * 150, w = 360 * val(r[1]) / 25 * k;
    tx(g, r[0], x, yy + 30, { s: 28, w: 700 });
    g.fillStyle = r[2]; rr(g, x, yy + 48, Math.max(w, 2), 44, 8); g.fill();
    g.save(); g.globalAlpha *= k; tx(g, r[1] + ' เท่า', x + w + 12, yy + 82, { s: 34, w: 700, c: r[2] }); tx(g, r[3], x, yy + 128, { s: 26, c: MUTE }); g.restore();
  });
  if (both) { g.save(); g.globalAlpha *= reveal(u, 0, 1.6); tx(g, 'หุ้นที่เคยปลอดภัย ตอนนี้ไม่ได้ถูกแล้ว', x, y + 470, { s: 30, w: 700, c: RED, max: CW - 72 }); g.restore(); }
};
const timelineCard = (g, x, y, u, a, b) => {
  tx(g, 'สินค้าจำเป็นชนะตลาดเด่นชัด', x, y + 30, { s: 30, w: 700 });
  tx(g, 'แล้วดัชนีปรับฐาน ' + N('staples_history', '10%') + ' ขึ้นไป', x, y + 72, { s: 30, w: 700, c: RED });
  const ev = [['2001', 'ฟองสบู่ดอทคอมแตก'], ['2008', 'วิกฤตการเงิน'], ['2016', ''], ['2020', 'โควิด'], ['2022', 'เงินเฟ้อ ดอกเบี้ยขึ้น'], ['ต้นปี 2025', '']];
  const x0 = x + 30, top = y + 120, step = 66;
  g.strokeStyle = LINE; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, top + step * (ev.length - 1)); g.stroke();
  ev.forEach((e, i) => {
    const k = b.sub && b.sub[i] != null ? eo(sgm(u, b.sub[i] - b.tb, b.sub[i] - b.tb + .5)) : reveal(u, i);
    const yy = top + i * step;
    g.save(); g.globalAlpha *= k; g.beginPath(); g.arc(x0, yy, Math.max(0, 13 * back(k)), 0, TAU); g.fillStyle = RED; g.fill();
    tx(g, e[0], x0 + 34, yy + 11, { s: 32, w: 700 }); if (e[1]) tx(g, e[1], x0 + 220, yy + 10, { s: 28, c: MUTE }); g.restore();
  });
};
const ratingCard = (health) => (g, x, y, u) => {
  tx(g, 'มุมมองรายกลุ่มของ Schwab', x, y + 30, { s: 30, w: 700 });
  const rows = [['เทคโนโลยี', 'เป็นกลาง', '#9C8F84'], ['สินค้าจำเป็น', 'เป็นกลาง', '#9C8F84']];
  if (health) rows.push(['สุขภาพ', 'น่าสนใจที่สุด', GREEN]);
  rows.forEach((r, i) => {
    const k = health && i < 2 ? 1 : reveal(u, i), yy = y + 76 + i * 70;
    g.save(); g.globalAlpha *= k; tx(g, r[0], x, yy + 38, { s: 32 }); chip(g, r[1], x + 260, yy + 6, r[2], { s: 26, w: 700 }); g.restore();
  });
  if (health) {
    const yy = y + 310; tx(g, 'คาดการณ์กำไรปี 2027 โต', x, yy, { s: 28, c: MUTE });
    bars({ rows: [{ lab: 'สุขภาพ', s: N('schwab_ratings', '+22.4%') }, { lab: 'S&P ' + N('schwab_ratings', '500'), s: N('schwab_ratings', '+16.4%'), col: '#9C8F84' }], lab: 200 })(g, x, yy + 10, u - .6);
  } else { g.save(); g.globalAlpha *= reveal(u, 2, .4); tx(g, 'เทค: ถูกลงมากแล้ว', x, y + 300, { s: 28 }); tx(g, 'สินค้าจำเป็น: ขึ้นแรงจนความคุ้มค่าลดลง', x, y + 346, { s: 28, max: CW - 72 }); g.restore(); }
};
const TIPS = ['ถือกองทุนดัชนี = มีครบ 11 กลุ่ม', 'อย่าไล่ตามกลุ่มที่ร้อนแรง', 'ปรับสมดุลพอร์ตปีละครั้ง', 'หุ้นรายกลุ่ม = ส่วนเสริมเล็กๆ', 'ทยอยลงทุนทุกเดือน', 'เตรียมเงินสำรองให้พอ'];
const tipsCard = (n, vis) => (g, x, y, u, a, b) => {
  TIPS.forEach((s, i) => {
    const yy = y + i * 52, on = i + 1 === n, done = i + 1 < n;
    if (i + 1 > n) { g.save(); g.globalAlpha *= .35; }
    g.beginPath(); g.arc(x + 18, yy + 22, 18, 0, TAU); g.fillStyle = on ? RED : done ? GREEN : LINE; g.fill();
    tx(g, String(i + 1), x + 18, yy + 23, { s: 22, w: 700, al: 'center', bl: 'middle', c: PAPER });
    tx(g, i === 0 ? 'ถือกองทุนดัชนี = มีครบ ' + N('dec10_selloff', '11') + ' กลุ่ม' : s, x + 52, yy + 33, { s: 28, w: on ? 700 : 500, c: on ? INK : done ? '#5B524C' : MUTE, max: CW - 120 });
    if (i + 1 > n) g.restore();
  });
  g.strokeStyle = LINE; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 326); g.lineTo(x + CW - 72, y + 326); g.stroke();
  if (vis) vis(g, x, y + 340, u, a, b);
};
const pie = (cx, cy, r, parts, u) => g => {
  let a0 = -Math.PI / 2; const k = eo(sgm(u, .3, 1.3));
  parts.forEach(([f, col, lab]) => { const a1 = a0 + TAU * f * k; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a0, a1); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = PAPER; g.lineWidth = 3; g.stroke(); a0 = a1; });
};
const visCore = (g, x, y, u) => { pie(x + 110, y + 100, 90, [[.85, PURPLE], [.15, GOLD]], u)(g); g.save(); g.globalAlpha *= reveal(u, 0, 1); tx(g, 'แกนหลัก: กองทุนดัชนี', x + 240, y + 80, { s: 30, w: 700, c: PURPLE }); tx(g, 'ไม่ต้องเดาว่าเงินจะหมุนไปไหน', x + 240, y + 124, { s: 26, max: CW - 72 - 240 }); g.restore(); };
const visGap = (sector) => (g, x, y, u) => bars({
  rows: sector ? [{ lab: 'ตัวกองทุน', s: N('mind_the_gap', '+10.6%'), col: '#7BA75F' }, { lab: 'นักลงทุนได้จริง', s: N('mind_the_gap', '+9.4%'), col: RED }]
    : [{ lab: 'ตัวกองทุน', s: N('mind_the_gap', '+9.9%'), col: '#7BA75F' }, { lab: 'นักลงทุนได้จริง', s: N('mind_the_gap', '+8.7%'), col: RED }],
  lab: 220, rh: 62, note: sector ? 'กองทุนรายอุตสาหกรรม: ผลตอบแทนต่อปี' : N('mind_the_gap', '10') + ' ปี ถึงสิ้นปี 2025: ผลตอบแทนต่อปี',
  foot: sector ? 'สลับกลุ่มไปมา มักได้น้อยกว่าที่ควร' : 'ห่างกัน ' + N('mind_the_gap', '1.2%') + ' ต่อปี เพราะซื้อแพง ขายถูก',
})(g, x, y, u);
const visRebal = (g, x, y, u) => {
  const tilt = (1 - eo(sgm(u, .8, 2.2))) * .22, cx = x + 300, cy = y + 120;
  g.save(); g.translate(cx, cy); g.rotate(-tilt);
  g.fillStyle = INK; g.fillRect(-230, -5, 460, 10);
  g.fillStyle = BLUE; rr(g, -230, -90, 140, 85, 10); g.fill(); g.fillStyle = PURPLE; rr(g, 90, -70, 140, 65, 10); g.fill();
  tx(g, 'หุ้น', -160, -40, { s: 28, w: 700, al: 'center', bl: 'middle', c: PAPER }); tx(g, 'ส่วนอื่น', 160, -32, { s: 26, w: 700, al: 'center', bl: 'middle', c: PAPER });
  g.restore(); g.beginPath(); g.moveTo(cx, cy + 5); g.lineTo(cx - 30, cy + 60); g.lineTo(cx + 30, cy + 60); g.closePath(); g.fillStyle = INK; g.fill();
  g.save(); g.globalAlpha *= reveal(u, 0, 1.6); tx(g, 'ขายส่วนที่ขึ้นเกิน เติมส่วนที่ลด', x, y + 200, { s: 28, w: 700, max: CW - 72 }); tx(g, 'ได้ขายแพง ซื้อถูก โดยอัตโนมัติ', x, y + 244, { s: 26, c: MUTE }); g.restore();
};
const visSat = (g, x, y, u) => { pie(x + 110, y + 100, 90, [[.9, PURPLE], [.1, GOLD]], u)(g); g.save(); g.globalAlpha *= reveal(u, 0, 1); tx(g, 'หุ้นรายกลุ่ม: ชิ้นเล็กๆ', x + 240, y + 80, { s: 30, w: 700, c: '#8A6A1E' }); tx(g, 'ดูราคาเสมอ เช่น P/E', x + 240, y + 124, { s: 26 }); tx(g, 'อย่าซื้อเพราะกำลังขึ้นตามข่าว', x + 240, y + 166, { s: 26, c: RED, max: CW - 72 - 240 }); g.restore(); };
const visDca = (g, x, y, u) => {
  for (let i = 0; i < 6; i++) { const k = reveal(u, i, .3, .3), cx = x + 50 + i * 100; g.save(); g.globalAlpha *= k; coin2d(g, cx, y + 40 + (1 - k) * -40, 30); tx(g, 'เดือน ' + (i + 1), cx, y + 110, { s: 22, al: 'center', c: MUTE }); g.restore(); }
  g.save(); g.globalAlpha *= reveal(u, 0, 2.2); tx(g, 'ซื้อเท่าๆ กันทุกเดือน ไม่ต้องเดาจังหวะ', x, y + 180, { s: 28, w: 700, max: CW - 72 }); g.restore();
};
const visCash = (g, x, y, u) => { const k = eo(sgm(u, .3, 1.5)); g.fillStyle = GOLD; rr(g, x + 20, y + 170 - 140 * k, 120, 140 * k, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; rr(g, x + 20, y + 30, 120, 140, 10); g.stroke(); tx(g, 'เงินสำรอง', x + 170, y + 80, { s: 30, w: 700 }); tx(g, 'ตลาดปรับฐาน ก็ไม่ต้องขายหุ้นตอนราคาตก', x + 170, y + 124, { s: 26, max: CW - 72 - 170 }); };
const moodCard = (step) => (g, x, y, u) => {
  const rows = [['คนมั่นใจ', 'เงินวิ่งไปฝั่งรุก', 'หวังกำไรสูง', DCOL.O], ['คนเริ่มกังวล', 'เงินถอยมาฝั่งรับ', 'หลบความเสี่ยง', DCOL.D]];
  rows.forEach((r, i) => {
    const on = i + 1 === step, k = i + 1 < step ? 1 : i + 1 === step ? reveal(u, 0, .2) : 0, yy = y + i * 190;
    g.save(); g.globalAlpha *= Math.max(k, 0) * (on ? 1 : .45);
    rr(g, x - 6, yy, CW - 60, 160, 16); g.fillStyle = hex(mix(r[3], '#FFFFFF', .7)); g.fill();
    tx(g, r[0], x + 20, yy + 52, { s: 34, w: 700 }); arrow(g, x + 20, yy + 92, x + 90, yy + 92, INK, 4);
    tx(g, r[1], x + 108, yy + 104, { s: 34, w: 700, c: hex(mix(r[3], INK, .45)) }); tx(g, r[2], x + 108, yy + 144, { s: 26, c: MUTE });
    g.restore();
  });
};
const absorbCard = (g, x, y, u) => {
  tx(g, 'ตลาดร่วง แต่ลงไม่เท่ากัน', x, y + 34, { s: 34, w: 700 });
  const k = eo(sgm(u, .3, 1.5)), pairs = [['เทคโนโลยี', N('dec10_selloff', '-3.8%'), 3.8], ['สินค้าจำเป็น', N('dec10_selloff', '-1.6%'), 1.6]];
  pairs.forEach((p, i) => { const cx = x + 130 + i * 300, top = y + 90, len = 60 * p[2] * k; tx(g, p[0], cx, top + 10, { s: 28, w: 700, al: 'center' }); arrow(g, cx, top + 30, cx, top + 40 + len, i ? PURPLE : RED, 10); tx(g, p[1], cx + 30, top + 44 + len, { s: 34, w: 700, c: RED }); });
  g.save(); g.globalAlpha *= reveal(u, 0, 1.6); tx(g, 'หน้าที่ของหุ้นฝั่งรับ:', x, y + 400, { s: 30, w: 700, c: PURPLE }); tx(g, 'ไม่ใช่ไม่ลงเลย แต่ลงน้อยกว่า', x, y + 446, { s: 32, w: 700 }); g.restore();
};
const logosCard = (g, x, y, u) => {
  tx(g, 'นักวิเคราะห์มองว่า', x, y + 30, { s: 28, c: MUTE });
  tx(g, 'กองทุนสถาบันลดหุ้นที่คนแห่ถือมากไป', x, y + 80, { s: 30, max: CW - 72 });
  tx(g, 'หันไปหาบริษัทเงินสดมั่นคง', x, y + 126, { s: 30, w: 700, c: PURPLE });
  [['PG', 'Procter & Gamble'], ['KO', 'Coca-Cola']].forEach(([k, n], i) => {
    const kk = reveal(u, i, .8, .5), im = IMGS[k], bx = x + i * 300, by = y + 170;
    g.save(); g.globalAlpha *= kk; rr(g, bx, by, 270, 190, 16); g.fillStyle = '#FFFFFF'; g.fill(); g.strokeStyle = LINE; g.lineWidth = 2; g.stroke();
    if (im) { const s = Math.min(200 / im.width, 110 / im.height); g.drawImage(im, bx + 135 - im.width * s / 2, by + 20, im.width * s, im.height * s); }
    tx(g, n, bx + 135, by + 168, { s: 24, al: 'center', c: INK }); g.restore();
  });
};

// ---------- the chapters ----------
// N0: like N, but used while the chapter table is built (DATA not loaded yet): checked in init
const PENDING = [];
function N0(fid, s) { PENDING.push([fid, s]); return s; }
const fl = (a, b, n = 4, r = .42) => ({ a, b, n, r });
const CH_BEATS = {
  1: [
    { say: 'ดัชนี S&P 500', city: 'n', names: 'all', kick: 'S&P ' + '500', h: 500, card: big({ title: ['หุ้นใหญ่ของอเมริกา แบ่งเป็น'], big: '11', bc: INK, unit: 'กลุ่มอุตสาหกรรม', sub: ['เทคโนโลยี การเงิน พลังงาน สุขภาพ', 'สินค้าจำเป็น และอื่นๆ'] }), nf: [['ytd_nov11', '11'], ['ytd_nov11', '500']] },
    { say: 'ลองนึกภาพว่าเงิน', kick: 'นึกภาพง่ายๆ', flows: [fl('XLK', 'XLP', 3), fl('XLE', 'XLC', 3), fl('XLV', 'XLF', 3), fl('XLRE', 'XLY', 3)], h: 420, card: lines({ rows: [['เงิน = น้ำ', BLUE], 'ไม่ได้หายไปไหน', 'แค่ไหลไปหาที่ที่คุ้มกว่า', 'หรือปลอดภัยกว่า'], head: true, s: 40 }) },
    { say: 'การย้ายแบบนี้', kick: 'ชื่อเรียก', h: 420, card: big({ title: ['การย้ายเงินระหว่างกลุ่มหุ้น'], big: 'Money Rotation', bc: BLUE, bs: 70, sub: ['หรือ Sector Rotation'] }) },
    { say: '2 ฝั่ง ฝั่งรุก', hi: 'O', names: true, flows: [], kick: 'ฝั่งรุก', kcol: BLUE, h: 420, card: lines({ rows: [['โตเร็ว แต่ผันผวน', BLUE], 'เทคโนโลยี', 'สินค้าฟุ่มเฟือย', 'เช่น รถยนต์ เสื้อผ้าแบรนด์เนม'], head: true }) },
    { say: 'ส่วนฝั่งรับ', hi: 'D', names: true, kick: 'ฝั่งรับ', kcol: PURPLE, h: 420, card: lines({ rows: [['คนต้องจ่าย ไม่ว่าเศรษฐกิจดีหรือแย่', PURPLE], 'สินค้าจำเป็น: สบู่ ยาสีฟัน อาหาร', 'สุขภาพ', 'สาธารณูปโภค: ไฟฟ้า น้ำประปา'], head: true, s: 34 }) },
    { say: 'ตอนที่คนมั่นใจ', hi: 'O', flows: [fl('XLP', 'XLK', 3), fl('XLV', 'XLY', 3), fl('XLU', 'XLC', 3)], h: 440, card: moodCard(1) },
    { say: 'แต่พอเริ่มกังวล', hi: 'D', flows: [fl('XLK', 'XLP', 3), fl('XLY', 'XLV', 3), fl('XLC', 'XLU', 3)], h: 440, card: moodCard(2) },
    { say: 'ตัวอย่างที่ชัดที่สุดคือปี 2022', city: 'n', flows: [], kick: 'ปี 2022', kcol: RED, h: 460, card: big({ title: ['เงินเฟ้อพุ่ง ดอกเบี้ยขึ้นแรง', 'S&P 500 ทั้งปี'], big: '-18.13%', sub: [] }), nf: [['first_trust_2022', '-18.13%']] },
    { say: 'แต่ข้างในต่างกัน', city: { f: 'first_trust_2022', sc: .045, base: 2.4, v: { XLK: '-28.19%', XLY: '-37.03%', XLC: '-39.89%', XLP: '-0.62%', XLU: '+1.56%', XLE: '+65.43%' } }, kick: 'ปี 2022 รายกลุ่ม', src: 'First Trust', h: 560,
      card: bars({ rows: [{ lab: 'พลังงาน', s: '+65.43%' }, { lab: 'สาธารณูปโภค', s: '+1.56%' }, { lab: 'สินค้าจำเป็น', s: '-0.62%' }, { lab: 'เทคโนโลยี', s: '-28.19%' }, { lab: 'ฟุ่มเฟือย', s: '-37.03%' }, { lab: 'สื่อสาร', s: '-39.89%' }], step: .7 }) },
    { say: 'หัวใจของ Money Rotation', kick: 'หัวใจของเรื่องนี้', h: 440, card: lines({ rows: ['ตัวเลขตลาดรวม บอกไม่หมด', ['บางกลุ่มเจ็บหนัก', RED], ['บางกลุ่มรอด', '#5B524C'], ['บางกลุ่มรวยขึ้น', GREEN]], s: 38, step: .7 }) },
  ],
  2: [
    { say: 'ต้นปี 2026', city: { f: 'ytd_nov11', sc: .05, base: 1.8, v: { XLK: '+40.8%' } }, hi: ['XLK'], kick: 'XLK: ETF หุ้นเทค', kcol: BLUE, src: 'etf.com', h: 460, card: big({ title: ['จุดสูงสุดของปี 6 ต.ค. 2026'], big: '+40.8%', unit: 'จากต้นปี', sub: ['หุ้นเทคยังเป็นพระเอก'] }), nf: [['ytd_nov11', '40.8%']] },
    { say: 'คนเริ่มตั้งคำถาม', kick: 'แล้วคำถามก็มา', kcol: RED, h: 360, card: lines({ rows: [['เงินที่ทุ่มลงไปกับ AI', INK], ['จะคุ้มไหม?', RED]], s: 46, step: .8 }) },
    { say: 'วันที่ 11 พฤศจิกายน', city: { f: 'ytd_nov11', sc: .05, base: 1.8, v: { XLK: '+22.6%' } }, hi: ['XLK'], kick: 'XLK ณ 11 พ.ย. 2026', kcol: BLUE, src: 'etf.com', h: 400,
      card: bars({ rows: [{ lab: 'ยอดสูงสุด', s: N0('ytd_nov11', '+40.8%') }, { lab: '11 พ.ย.', s: N0('ytd_nov11', '+22.6%') }], note: 'บวกจากต้นปี', foot: 'ลงจากยอด ' + N0('ytd_nov11', '-12.9%') }) },
    { say: 'วันเดียวกันนั้น', city: { f: 'ytd_nov11', sc: .05, base: 1.8, v: { XLE: '+43.6%', XLV: '+22.7%', XLK: '+22.6%', XLP: '+18.9%' } }, kick: 'บวกจากต้นปี ถึง 11 พ.ย.', src: 'etf.com', h: 520,
      card: bars({ rows: [{ lab: 'พลังงาน XLE', s: N0('ytd_nov11', '+43.6%') }, { lab: 'สุขภาพ XLV', s: N0('ytd_nov11', '+22.7%') }, { lab: 'เทค XLK', s: N0('ytd_nov11', '+22.6%'), col: BLUE }, { lab: 'สินค้าจำเป็น XLP', s: N0('ytd_nov11', '+18.9%') }, { lab: 'S&P 500', s: N0('ytd_nov11', '+12.5%'), col: '#9C8F84', bold: true }], lab: 250 }) },
    { say: 'พอจบเดือนพฤศจิกายน', city: { f: 'nov_sectors', sc: .12, base: 2.2, v: { XLK: '-9.66%', XLE: '-11.33%', XLP: '+2.45%', XLC: '+5.92%', XLY: '+5.19%' } }, kick: 'ทั้งเดือนพฤศจิกายน', src: 'YCharts', h: 560,
      card: bars({ rows: [{ lab: 'สื่อสาร', s: N0('nov_sectors', '+5.92%') }, { lab: 'ฟุ่มเฟือย', s: N0('nov_sectors', '+5.19%') }, { lab: 'สินค้าจำเป็น', s: N0('nov_sectors', '+2.45%') }, { lab: 'S&P 500', s: N0('nov_sectors', '-3.00%'), col: '#9C8F84', bold: true }, { lab: 'เทคโนโลยี', s: N0('nov_sectors', '-9.66%') }, { lab: 'พลังงาน', s: N0('nov_sectors', '-11.33%') }], step: .5 }) },
    { say: 'แปลว่าเงินไม่ได้ไหลไปที่เดียว', flows: [fl('XLK', 'XLP', 3), fl('XLK', 'XLC', 3), fl('XLE', 'XLY', 3)], kick: 'ความหมาย', h: 360, card: lines({ rows: ['เงินไม่ได้ไหลไปที่เดียว', ['แต่กระจายไปหลายกลุ่ม', GREEN]], s: 42, step: .8 }) },
    { say: '6 เดือน', flows: [fl('XLK', 'XLV', 4), fl('XLK', 'XLF', 3)], city: { f: 'schwab_6m', sc: .07, base: 2.2, v: { XLK: '-10.7%', XLV: '+24.8%', XLF: '+11.9%', XLP: '+11.7%' } }, kick: '6 เดือน ถึง 30 พ.ย.', src: 'Charles Schwab', h: 520,
      card: bars({ rows: [{ lab: 'สุขภาพ', s: N0('schwab_6m', '+24.8%') }, { lab: 'การเงิน', s: N0('schwab_6m', '+11.9%') }, { lab: 'สินค้าจำเป็น', s: N0('schwab_6m', '+11.7%') }, { lab: 'S&P 500', s: N0('schwab_6m', '-2.4%'), col: '#9C8F84', bold: true }, { lab: 'เทคโนโลยี', s: N0('schwab_6m', '-10.7%') }], step: .5 }) },
    { say: 'ล่าสุดวันที่ 10 ธันวาคม', flows: [], city: { f: 'dec10_selloff', sc: .3, base: 2.4, rest: 'red', restH: 1.7, v: { XLK: '-3.8%', XLP: '-1.6%', XLE: '-1.6%' } }, kick: '10 ธ.ค. 2026: ลงทั้ง 11 กลุ่ม', kcol: RED, src: 'Reuters', h: 520,
      card: bars({ rows: [{ lab: 'S&P 500', s: N0('dec10_selloff', '-2.91%'), bold: true }, { lab: 'Nasdaq', s: N0('dec10_selloff', '-3.03%'), bold: true }, { lab: 'เทคโนโลยี', s: N0('dec10_selloff', '-3.8%') }, { lab: 'สินค้าจำเป็น', s: N0('dec10_selloff', '-1.6%'), col: PURPLE }, { lab: 'พลังงาน', s: N0('dec10_selloff', '-1.6%'), col: '#C9873A' }], step: .4 }), nf: [['dec10_selloff', '11']] },
    { say: 'นี่คือหน้าที่ของหุ้นฝั่งรับ', hi: ['XLK', 'XLP'], h: 600, card: absorbCard },
  ],
  3: [
    { say: 'ราคาหุ้นบอกเราได้แค่ครึ่งเดียว', city: 'n', kick: 'อีกครึ่งของเรื่อง', h: 400, card: lines({ rows: [['ราคาหุ้น = ครึ่งเดียว', INK], 'อีกครึ่ง: เงินไหลเข้า', 'หรือไหลออกจากกองทุนจริงๆ'], head: true, s: 40 }) },
    { say: 'LSEG Lipper', kick: 'LSEG Lipper', src: 'Reuters / LSEG Lipper', h: 380, card: big({ title: ['เก็บสถิติเงินเข้าออกกองทุน ทุกสัปดาห์'], big: 'สัปดาห์ที่จบ 9 ธ.ค.', bc: INK, bs: 56, sub: [] }), nf: [['lipper_flows', '9']] },
    { say: '20.92', flows: [fl('XLK', 'OUT', 3, .5), fl('XLF', 'OUT', 3, .5), fl('XLY', 'OUT', 3, .5), fl('XLI', 'OUT', 3, .5), fl('XLE', 'OUT', 2, .5)], kick: 'กองทุนหุ้นสหรัฐ: 1 สัปดาห์', kcol: RED, src: 'LSEG Lipper', h: 440, card: big({ title: ['เงินไหลออกสุทธิ'], big: '-20.92', unit: 'พันล้านดอลลาร์', sub: [] }), nf: [['lipper_flows', '-20.92']] },
    { say: 'ถ้าดูเป็นรายกลุ่ม', flows: [fl('XLF', 'OUT', 4, .5), fl('XLI', 'OUT', 3, .5), fl('XLK', 'OUT', 2, .5)], city: { f: 'lipper_flows', sc: .0025, base: 2.6, v: { XLF: '-790', XLI: '-584', XLK: '-327' } }, kick: 'กองทุนรายกลุ่ม (ล้านดอลลาร์)', src: 'LSEG Lipper', h: 440,
      card: bars({ rows: [{ lab: 'การเงิน', s: N0('lipper_flows', '-790') }, { lab: 'อุตสาหกรรม', s: N0('lipper_flows', '-584') }, { lab: 'เทคโนโลยี', s: N0('lipper_flows', '-327') }], note: 'เงินไหลออก', step: .9 }) },
    { say: 'ฝั่งที่มีเงินไหลเข้า', flows: [fl('OUT', 'XLRE', 4, .5), fl('XLF', 'OUT', 3, .5)], city: { f: 'lipper_flows', sc: .0025, base: 2.6, v: { XLF: '-790', XLI: '-584', XLK: '-327', XLRE: '+674' } }, kick: 'กองทุนรายกลุ่ม (ล้านดอลลาร์)', src: 'LSEG Lipper', h: 500,
      card: bars({ rows: [{ lab: 'อสังหาฯ', s: N0('lipper_flows', '+674') }, { lab: 'การเงิน', s: N0('lipper_flows', '-790') }, { lab: 'อุตสาหกรรม', s: N0('lipper_flows', '-584') }, { lab: 'เทคโนโลยี', s: N0('lipper_flows', '-327') }], note: 'ไหลเข้า / ไหลออก', step: .2 }) },
    { say: 'กองทุนตลาดเงิน', city: 'n', hi: ['CASH'], cash: 4.2, flows: [fl('XLK', 'CASH', 3, .5), fl('XLF', 'CASH', 3, .5), fl('XLY', 'CASH', 3, .5), fl('XLE', 'CASH', 2, .5)], kick: 'กองทุนตลาดเงิน = พักเงินสด', kcol: '#8A6A1E', src: 'LSEG Lipper', h: 460, card: big({ title: ['เงินไหลเข้า'], big: '+8.98', unit: 'พันล้านดอลลาร์', sub: ['เป็นสัปดาห์ที่สองติดกัน'] }), nf: [['lipper_flows', '+8.98']] },
    { say: 'แปลว่าเงินบางส่วน', kick: 'ความหมาย', h: 420, card: lines({ rows: ['ไม่ได้แค่ย้ายกลุ่ม', ['แต่ออกจากหุ้น ไปพักเป็นเงินสด', '#8A6A1E'], ['สัญญาณ: คนเริ่มระวังตัว', RED]], s: 38, step: .9 }) },
    { say: 'นักวิเคราะห์มองว่า', hi: ['XLP'], cash: 4.2, flows: [fl('XLK', 'XLP', 4)], h: 600, card: logosCard },
    { say: 'ข้อควรระวัง', hi: null, flows: [], kick: 'ข้อควรระวัง', kcol: RED, h: 440, card: lines({ rows: [['ตัวเลขรายสัปดาห์เปลี่ยนเร็วมาก', INK], '3 สัปดาห์ล่าสุด: ไหลออก 2 สัปดาห์', ['ควรดูภาพรวมหลายเดือนเสมอ', GREEN]], head: true, s: 34, step: .9 }) },
  ],
  4: [
    { say: 'เหตุผลแรกคือดอกเบี้ย', city: 'n', hi: ['XLK', 'CASH'], cash: 2.2, flows: [fl('XLK', 'CASH', 3)], h: 520, card: withReasons(1, fedCard) },
    { say: '12 ต่อ 0', h: 440, card: withReasons(1, lines({ rows: ['มติเอกฉันท์ ' + N0('fed_dec9', '12') + ' ต่อ 0', 'ปี 2027 อาจขึ้นอีก 2 ถึง 3 ครั้ง', ['เงินเฟ้อ พ.ย. ยังสูง ' + N0('fed_dec9', '3.7%'), RED]], s: 36, step: .9 })) },
    { say: 'ดอกเบี้ยสูงกระทบหุ้นเทค', hi: ['XLK'], h: 520, card: withReasons(1, discountCard(false)) },
    { say: 'พันธบัตรรัฐบาลอายุ 10 ปี', hi: ['XLK', 'CASH'], src: 'YCharts', h: 700, card: withReasons(1, discountCard(true)) },
    { say: 'เหตุผลที่สองคือความกังวลเรื่อง AI', hi: ['XLK'], flows: [], src: 'Reuters', h: 560, card: withReasons(2, nvdaCard) },
    { say: 'เหตุผลที่สามคือวัฏจักรเศรษฐกิจ', hi: ['XLK'], src: 'Fidelity', h: 520, card: withReasons(3, cycleCard(1, [['กลางวัฏจักร', DCOL.O, 30, 700], ['เศรษฐกิจโตดี'], ['หุ้นเทคมักเด่น']])) },
    { say: 'แต่ช่วงปลายวัฏจักร', hi: ['XLE', 'XLV', 'XLP'], flows: [fl('XLK', 'XLE', 3), fl('XLK', 'XLV', 3), fl('XLK', 'XLP', 3)], src: 'Fidelity', h: 520, card: withReasons(3, cycleCard(2, [['ปลายวัฏจักร', '#C9873A', 30, 700], ['เงินเฟ้อสูง ศก. ชะลอ'], ['พลังงาน สุขภาพ'], ['สินค้าจำเป็น ได้เปรียบ']])) },
    { say: 'และถ้าเข้าสู่เศรษฐกิจถดถอย', hi: ['XLP'], flows: [fl('XLK', 'XLP', 3)], src: 'Fidelity', h: 520, card: withReasons(3, cycleCard(3, [['ถดถอย', RED, 30, 700], ['ตลาดลดเฉลี่ยปีละ ' + N0('fidelity_cycle', '15%')], ['สินค้าจำเป็นชนะตลาด'], ['ทุกช่วงถดถอยที่ผ่านมา']])) },
    { say: 'ภาพตอนนี้คล้ายปลายวัฏจักร', hi: null, flows: [], h: 520, card: withReasons(3, cycleCard('q', [['ตอนนี้คล้ายปลายวัฏจักร', INK, 28, 700], ['แต่ยังไม่มีใครรู้แน่'], ['ว่าเศรษฐกิจจะชะลอแค่ไหน']])) },
    { say: 'เหตุผลที่สี่คือราคา', city: { f: 'valuations', sc: .2, base: 0, unit: ' เท่า', col: { XLK: BLUE, XLP: PURPLE }, v: { XLK: '17.2' } }, hi: ['XLK'], src: 'Yahoo Finance', h: 520, card: withReasons(4, peCard(false)) },
    { say: 'ในทางกลับกัน', city: { f: 'valuations', sc: .2, base: 0, unit: ' เท่า', col: { XLK: BLUE, XLP: PURPLE }, v: { XLK: '17.2', XLP: '24.2' } }, hi: ['XLK', 'XLP'], src: 'Yahoo Finance', h: 640, card: withReasons(4, peCard(true)) },
  ],
  5: [
    { say: '25 ปี', city: 'n', hi: ['XLP'], names: true, kick: 'บทเรียนจากอดีต', h: 420, card: big({ title: ['ช่วงที่ผ่านมา'], big: N0('staples_history', '25') + ' ปี', bc: INK, bs: 100, sub: ['ทุกครั้งที่สินค้าจำเป็นชนะ S&P 500 เด่นชัด'] }) },
    { say: 'ตัวอย่างคือปี 2001', sub: ['2001', '2008', '2016', '2020', '2022', 'ต้นปี 2025'], src: 'Motley Fool', h: 580, card: timelineCard },
    { say: 'การหมุนเงินเข้าหุ้นฝั่งรับ', hi: 'D', kick: 'อ่านสัญญาณ', h: 420, card: lines({ rows: [['คนในตลาดเริ่มกังวล ควรฟังไว้', INK], ['แต่ไม่ได้แปลว่า', MUTE], ['ตลาดต้องพังเสมอไป', GREEN]], s: 38, step: .9 }) },
    { say: 'กับดักแรกคือ', city: { f: 'schwab_6m', sc: .1, base: 1.8, v: { XLP: '+21.9%' } }, hi: ['XLP'], kick: 'กับดักที่ 1', kcol: RED, src: 'Charles Schwab', h: 440, card: big({ title: ['วิ่งตามข่าวช้าเกินไป', 'สินค้าจำเป็น ย้อนหลัง 12 เดือน'], big: '+21.9%', sub: [] }), nf: [['schwab_6m', '12']] },
    { say: 'และ P/E ของสินค้าจำเป็น', kick: 'กับดักที่ 1', kcol: RED, src: 'Yahoo Finance', h: 460, card: big({ title: ['P/E สินค้าจำเป็นตอนนี้'], big: N0('valuations', '24.2') + ' เท่า', bc: PURPLE, bs: 96, sub: ['ได้ของปลอดภัย ในราคาแพง', '!ถ้ากำไรไม่โตตาม ราคาก็ลงได้'] }) },
    { say: 'กับดักที่สอง', city: { f: 'first_trust_2022', sc: .05, base: 2.4, v: { XLK: '-28.19%' } }, hi: ['XLK'], kick: 'กับดักที่ 2', kcol: RED, h: 480, card: lines({ rows: [['ขายหุ้นเทคทิ้งหมด เพราะกลัว', INK], ['ปี 2022 เทคร่วง ' + N0('first_trust_2022', '28.19%'), RED], ['แต่ 2023 ถึง 2025', MUTE], ['หุ้นเทคกลับมานำตลาดอีกครั้ง', GREEN]], head: true, s: 36, step: .9 }) },
    { say: 'Schwab ให้ทั้งกลุ่มเทค', city: 'n', hi: ['XLK', 'XLP'], names: true, src: 'Charles Schwab', h: 440, card: ratingCard(false) },
    { say: 'กลุ่มที่ Schwab เพิ่งอัปเกรด', hi: ['XLV'], names: true, src: 'Charles Schwab', h: 560, card: ratingCard(true) },
    { say: 'บทเรียนคือ', hi: null, kick: 'บทเรียน', h: 420, card: lines({ rows: [['การหมุนเงิน ไม่ได้บอกว่า', MUTE], ['เราต้องซื้ออะไร', INK], ['แต่บอกว่าตลาด', MUTE], ['กำลังกังวลเรื่องอะไร', RED]], s: 42, step: .7 }) },
  ],
  6: [
    { say: 'ข้อแรก', city: 'n', hi: 'ALL', ring: 'กองทุนดัชนี S&P ' + '500', kick: 'แนวทางลงทุน', h: 760, card: tipsCard(1, null), nf: [['dec10_selloff', '500']] },
    { say: 'กองทุนดัชนีจึง', ring: 'กองทุนดัชนี S&P ' + '500', kick: 'แนวทางลงทุน', h: 760, card: tipsCard(1, visCore) },
    { say: 'ข้อสอง', flows: [fl('XLK', 'XLE', 3, .7), fl('XLE', 'XLV', 3, .7), fl('XLV', 'XLK', 3, .7)], kick: 'แนวทางลงทุน', src: 'Morningstar', h: 760, card: tipsCard(2, visGap(false)) },
    { say: 'ในกองทุนรายอุตสาหกรรม', kick: 'แนวทางลงทุน', src: 'Morningstar', h: 760, card: tipsCard(2, visGap(true)) },
    { say: 'ข้อสาม', flows: [], kick: 'แนวทางลงทุน', h: 760, card: tipsCard(3, visRebal) },
    { say: 'ข้อสี่', hi: ['XLE'], names: true, kick: 'แนวทางลงทุน', h: 760, card: tipsCard(4, visSat) },
    { say: 'ข้อห้า', hi: 'ALL', flows: [fl('SKY', 'XLK', 2, .35), fl('SKY', 'XLP', 2, .35), fl('SKY', 'XLE', 2, .35), fl('SKY', 'XLV', 2, .35), fl('SKY', 'XLF', 2, .35)], kick: 'แนวทางลงทุน', h: 760, card: tipsCard(5, visDca) },
    { say: 'และข้อหก', hi: ['CASH'], cash: 3.6, flows: [], kick: 'แนวทางลงทุน', h: 760, card: tipsCard(6, visCash) },
  ],
};

// ---------- init / frame ----------
export function init(g, data, imgs, seg_, ch) {
  DATA = data; IMGS = imgs || {}; SEG = seg_; CH = ch; iso = new Iso(g);
  for (const [f, s] of PENDING) N(f, s);
  const list = CH_BEATS[ch] || [];
  let prev = 0, S = EMPTY, flows = [];
  BEATS = list.map((b0, i) => {
    const b = { ...b0 };
    const t = cueT(b.say, prev);
    b.tb = i === 0 ? 0 : t; prev = t;
    if (b.sub) b.sub = b.sub.map(s => cueT(s, t));
    for (const [f, s] of b.nf || []) N(f, s);
    if (b.flows) flows = b.flows; b.flowsX = flows;
    S = derive(S, b); b.S = S;
    return b;
  });
  BEATS.forEach((b, i) => { b.te = i + 1 < BEATS.length ? BEATS[i + 1].tb : SEG.total; });
}
export function frame(g, t) {
  TX.length = 0;
  g.fillStyle = BG; g.fillRect(0, 0, 1920, 1080);
  // faint dot lattice
  g.fillStyle = 'rgba(46,37,34,.07)';
  for (let y = 20; y < 1080; y += 40) for (let x = (y / 40 % 2) * 20; x < 1920; x += 40) g.fillRect(x, y, 3, 3);
  let bi = 0; for (let i = 0; i < BEATS.length; i++) if (t >= BEATS[i].tb) bi = i;
  if (!BEATS.length) return;
  drawCity(g, t, bi);
  header(g, t);
  for (let i = Math.max(0, bi - 1); i <= bi; i++) { const b = BEATS[i]; if (b.card && t < b.te) card(g, b, t, b.h || 500, (gg, x, y, u, a) => b.card(gg, x, y, u, a, b)); }
  // legend for coloured towers
  const S = BEATS[bi].S;
  if (S.legend) {
    g.save(); g.globalAlpha = .9; g.fillStyle = GREEN; g.fillRect(60, 900, 22, 22); tx(g, 'ขึ้น', 92, 919, { s: 24 }); g.fillStyle = RED; g.fillRect(160, 900, 22, 22); tx(g, 'ลง', 192, 919, { s: 24 }); g.restore();
  }
}
export const _test = { CH_BEATS, get BEATS() { return BEATS; }, SEC, CAM, DX, DY };
