// print.js · the print toolkit of this film: shapes with a box, layers pulled by a ragged squeegee front, stamps that
// snap into register, Thai text as ink, the dark info band and the ticket, icons, the map, the diagonal print sweep.
// Built on silk.js (Lemo-Opuscar, MIT). sweepRegion/sweepFront/sweepBlade and contrast/pickInk are adapted from the
// silkscreen-poster demo (film.js, engine/poster.js; MIT, see CREDITS).
import { makeTextures, paperSheet, ink, wipeRegion, wipeFront, squeegee, inkFinish, polyPath, circlePath, ringPath, rectPath, unionPath, bandSteps, clamp, lerp, hash, mix, hex2rgb } from './silk.js';
export { clamp, lerp, hash, mix, bandSteps };

export const W = 1920, H = 1080, SAFE = 880, PAPER = '#F4EBD9';
export const TAU = Math.PI * 2;
// S: the frame state (context, clock, textures, current palette, text registry)
export const S = { g: null, t: 0, T: null, pal: null, tx: [] };
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const eo = x => 1 - Math.pow(1 - clamp(x), 3);
export const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };

export function initPrint(g) { S.g = g; S.T = makeTextures(PAPER, 11); }

// ---------- colour ----------
const lum = h => { const c = hex2rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
export function pickInk(bgs, cands, need = 4.5) {
  bgs = [].concat(bgs); for (const c of cands) if (c && bgs.every(b => contrast(c, b) >= need)) return c;
  return cands.filter(Boolean).sort((a, b) => Math.min(...bgs.map(x => contrast(b, x))) - Math.min(...bgs.map(x => contrast(a, x))))[0];
}
// on(bg): a readable text ink for a background (paper, near, or black)
export const on = (bg, cands) => pickInk(bg, cands || [PAPER, S.pal.near, '#141414'], 4.5);

// ---------- shapes: { path, box:[x,y,w,h], knock? } ----------
function bounds(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return [x0, y0, x1 - x0, y1 - y0]; }
const ubox = list => { const pts = []; for (const [x, y, w, h] of list) pts.push([x, y], [x + w, y + h]); return bounds(pts); };
export const Rect = (x, y, w, h) => ({ path: rectPath(x, y, w, h), box: [x, y, w, h] });
export const Circ = (x, y, r) => ({ path: circlePath(x, y, r), box: [x - r, y - r, 2 * r, 2 * r] });
export const Ring = (x, y, r0, r1) => ({ path: ringPath(x, y, r0, r1), box: [x - r1, y - r1, 2 * r1, 2 * r1] });
export const Poly = pts => ({ path: polyPath(pts), box: bounds(pts) });
export function RRect(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return { path: p, box: [x, y, w, h] }; }
export function Union(list) { list = list.filter(Boolean); return { path: unionPath(list.map(s => s.path)), box: ubox(list.map(s => s.box)) }; }
export function Knock(sh, holes) { return { ...sh, knock: unionPath([].concat(holes).map(s => s.path)) }; }
export function Arc(x, y, r0, r1, a0, a1) { const p = new Path2D(); p.arc(x, y, r1, a0, a1); p.arc(x, y, r0, a1, a0, true); p.closePath(); return { path: p, box: [x - r1, y - r1, 2 * r1, 2 * r1] }; }
export function Wedge(x, y, r, a0, a1) { const p = new Path2D(); p.moveTo(x, y); p.arc(x, y, r, a0, a1); p.closePath(); return { path: p, box: [x - r, y - r, 2 * r, 2 * r] }; }
// an arrow from (x0,y0) to (x1,y1), shaft thickness th, head size hd
export function Arrow(x0, y0, x1, y1, th = 16, hd = 40) {
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, b = L - hd;
  const P = (a, n) => [x0 + ux * a + nx * n, y0 + uy * a + ny * n];
  return Poly([P(0, -th / 2), P(b, -th / 2), P(b, -hd * .62), P(L, 0), P(b, hd * .62), P(b, th / 2), P(0, th / 2)]);
}

// ---------- text as ink (Mitr / Itim; Thai is written as explicit lines, never wrapped by code) ----------
export function Txt(lines, x, y, o = {}) {
  const g = S.g, size = o.size || 32, fw = o.w || 500, fam = o.font || 'Mitr', lh = (o.lh || 1.22) * size, L = [].concat(lines);
  const font = fam === 'Itim' ? `400 ${size}px Itim` : `${fw} ${size}px Mitr`;
  g.save(); g.font = font; g.letterSpacing = o.track ? o.track + 'px' : '0px'; const ws = L.map(s => g.measureText(s).width); g.restore();
  const mw = Math.max(...ws), al = o.align || 'left';
  const x0 = al === 'center' ? x - mw / 2 : al === 'right' ? x - mw : x;
  const paint = (c, col) => {
    c.font = font; c.letterSpacing = o.track ? o.track + 'px' : '0px'; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = col;
    L.forEach((s, i) => c.fillText(s, x, y + i * lh));
  };
  return { paint, box: [x0 - 4, y - size * 1.02, mw + 8, lh * (L.length - 1) + size * 1.42], text: L.join(' '), w: mw, size, lh };
}
export function measure(s, size, fw = 500) { const g = S.g; g.save(); g.font = `${fw} ${size}px Mitr`; const w = g.measureText(s).width; g.restore(); return w; }
// fit a single line into maxW by shrinking (never below min)
export function fitSize(s, size, maxW, fw = 700, min = 24) { while (size > min && measure(s, size, fw) > maxW) size -= 2; return size; }

// ---------- printing ----------
const sdOf = (box, t0) => Math.floor(hash(box[0] * .013 + box[1] * .029 + (t0 || 0) * 3.1) * 997) + 1;
const regOf = (sd, a = 1.6) => [(hash(sd * 1.7) - .5) * 2 * a, (hash(sd * 2.3 + .4) - .5) * 2 * a];
// put(shape, ink, t0, o): one ink layer pulled from t0 (linear, never eased). o: dur, dir, blade (squeegee visible), reg, sheen
export function put(sh, col, t0, o = {}) {
  const { g, t } = S;
  if (t0 == null || t < t0 || !sh) return 0;
  const dur = o.dur ?? (sh.paint ? .32 : .42), p = clamp((t - t0) / dur);
  const [bx, by, bw, bh] = sh.box, m = 26, box = [bx - m, by - m, bw + 2 * m, bh + 2 * m];
  const sd = sdOf(sh.box, t0), dir = o.dir || 'right';
  const clip = p < 1 ? wipeRegion(box, dir, p, sd, o.tail ?? 26) : null;
  ink(g, sh, { color: col, reg: o.reg ?? regOf(sd, sh.paint ? 1.1 : 1.8), clip, sheen: sh.paint ? 0 : (o.sheen ?? 1), trap: sh.paint ? 0 : (o.trap ?? 1), lw: 1.6 });
  if (p < 1 && o.blade) blade(box, dir, p, col, o.blade === true ? 1 : o.blade, sd);
  if (sh.text && p >= 1) reg(sh);
  return p;
}
// draw now, no pull (inside stamps)
export function inkNow(sh, col, o = {}) { ink(S.g, sh, { color: col, reg: o.reg ?? [0, 0], sheen: sh.paint ? 0 : 1, trap: sh.paint ? 0 : (o.trap ?? 1), lw: 1.6 }); if (sh.text) reg(sh); }
function reg(sh) { const [x, y, w, h] = sh.box; S.tx.push({ id: sh.text, text: sh.text, x0: Math.round(x), y0: Math.round(y), x1: Math.round(x + w), y1: Math.round(y + h) }); }
export function blade(box, dir, p, col, scale = 1, sd = 1) {
  const g = S.g, [x, y, w, h] = box, f = wipeFront(box, dir, p, 26), o = 10;
  g.save();
  if (dir === 'right') squeegee(g, [f + o, y - 24], [f + o, y + h + 24], [1, 0], { color: col, roll: f / 30, scale, handle: .3, shadow: .16, seed: sd });
  else if (dir === 'left') squeegee(g, [f - o, y + h + 24], [f - o, y - 24], [-1, 0], { color: col, roll: f / 30, scale, handle: .3, shadow: .16, seed: sd });
  else if (dir === 'down') squeegee(g, [x + w + 24, f + o], [x - 24, f + o], [0, 1], { color: col, roll: f / 30, scale, handle: .3, shadow: .16, seed: sd });
  else squeegee(g, [x - 24, f - o], [x + w + 24, f - o], [0, -1], { color: col, roll: f / 30, scale, handle: .3, shadow: .16, seed: sd });
  g.restore();
}
// several layers in one pass on subdivisions: list = [[shape, ink], ...]
export function pulls(list, t0, step = .12, o = {}) { list.forEach(([sh, col], i) => put(sh, col, t0 + i * step, o)); }

// stamp(t0, cx, cy, draw(k), o): a stamp that hits: big → in register in ~0.22 s (squash, no fade).
// While loose, a ghost in the slip ink sits off-register and snaps under the stamp.
export function stamp(t0, cx, cy, draw, o = {}) {
  const { g, t } = S; if (t0 == null || t < t0) return 0;
  const k = clamp((t - t0) / (o.dur ?? .24)), e = 1 - k;
  const s = k < 1 ? 1 + (o.from ?? .45) * e * e - .06 * Math.sin(k * Math.PI) : 1, rot = (o.rot ?? -.05) + (o.spin ?? .12) * e * e;
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(s, s * (k < 1 ? 1 : 1)); g.translate(-cx, -cy);
  if (k < 1 && o.slip !== false) { g.save(); g.translate(e * 22, -e * 14); draw(k, o.slipInk || S.pal.acc, true); g.restore(); }
  draw(k, null, false);
  g.restore();
  return k;
}

// ---------- the print sweep: a wide squeegee travelling diagonally prints the next poster behind its blade ----------
const SW_BOX = [-500, -500, W + 1000, H + 1000];
export function sweepRegion(p, ang, seed) { const m = new DOMMatrix().translate(W / 2, H / 2).rotate(ang * 180 / Math.PI).translate(-W / 2, -H / 2); const o = new Path2D(); o.addPath(wipeRegion(SW_BOX, 'down', p, seed, 50, 7), m); return o; }
function sweepFront(p, ang) {
  const y = -500 - 50 + p * (H + 1000 + 100), m = new DOMMatrix().translate(W / 2, H / 2).rotate(ang * 180 / Math.PI).translate(-W / 2, -H / 2);
  const a = m.transformPoint(new DOMPoint(-500, y)), b = m.transformPoint(new DOMPoint(W + 500, y)), d = m.transformPoint(new DOMPoint(0, 1)), o = m.transformPoint(new DOMPoint(0, 0));
  return { a: [a.x, a.y], b: [b.x, b.y], lead: [d.x - o.x, d.y - o.y] };
}
export function sweepBlade(p, ang, beads, seed = 3) {
  const g = S.g, f = sweepFront(p, ang), o = 22;
  const bd = beads.length === 1 ? [{ t0: 0, t1: 1, color: beads[0] }] : beads.map((c, i) => ({ t0: i / beads.length + .004, t1: (i + 1) / beads.length, color: c }));
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  squeegee(g, [f.a[0] + f.lead[0] * o, f.a[1] + f.lead[1] * o], [f.b[0] + f.lead[0] * o, f.b[1] + f.lead[1] * o], f.lead, { beads: bd, seed, roll: p * 40, scale: 1.6, handle: .35, shadow: .16 });
  g.restore();
}
export function paper() { paperSheet(S.g, S.T, -80, -80, W + 160, H + 160, .6); }
export function finish() { inkFinish(S.g, S.T, -80, -80, W + 160, H + 160, .6, 1); }

// ---------- scenery ----------
// sky: a flat ink with stepped bands into the next ink (the gradient substitute)
export function sky(t0, a, b, y0 = 0, y1 = 620, o = {}) {
  put(Rect(-40, -40, W + 80, H + 80), a, t0, { dir: 'down', dur: .5, blade: o.blade });
  put({ path: bandSteps(-40, W + 80, y0, y1, o.n || 6, o.curve || 0), box: [-40, y0, W + 80, y1 - y0] }, b, t0 + (o.dt ?? .18), { dir: 'down', dur: .45 });
}
// sun: a disk and concentric rings
export function sun(t0, x, y, r, col, ringCol, n = 3) {
  put(Circ(x, y, r), col, t0, { dur: .3 });
  for (let i = 0; i < n; i++) put(Ring(x, y, r + 26 + i * 42, r + 40 + i * 42 - i * 3), ringCol || col, t0 + .1 + i * .08, { dur: .3 });
}
// a rolling ground/hill band from y (wavy top)
export function hills(y, amp, seed, x0 = -60, x1 = W + 60, n = 9) {
  const pts = [[x0, H + 60]]; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); pts.push([x, y - amp * (.5 + .5 * Math.sin(i * 1.7 + seed)) - amp * .4 * hash(i + seed)]); }
  pts.push([x1, H + 60]); return Poly(pts);
}

// ---------- the dark information band and the ticket ----------
// band(t0, y, h, x, w): near ink with a row of perforations knocked out along its top edge
export function band(t0, y = 690, h = 190, x = -40, w = W + 80, col) {
  const holes = []; for (let xx = x + 40; xx < x + w - 20; xx += 26) holes.push(Circ(xx, y + 14, 4.5));
  put(Knock(Rect(x, y, w, h), holes), col || S.pal.near, t0, { dir: 'right', dur: .45, blade: .9 });
}
// ticket(t0, x, y, w, h, notchY): a stub with two half-round notches and a perforation row
export function ticket(t0, x, y, w, h, notchY, col) {
  const k = new Path2D(), ny = notchY ?? y + 120;
  k.arc(x, ny, 18, -Math.PI / 2, Math.PI / 2); k.closePath();
  k.moveTo(x + w, ny - 18); k.arc(x + w, ny, 18, -Math.PI / 2, Math.PI / 2, true); k.closePath();
  for (let xx = x + 34; xx < x + w - 26; xx += 22) { k.moveTo(xx + 4.5, ny); k.arc(xx, ny, 4.5, 0, TAU); }
  put({ path: rectPath(x, y, w, h), knock: k, box: [x, y, w, h] }, col || S.pal.near, t0, { dir: 'down', dur: .42, blade: .8 });
}
// stat(t0, x, y, label, value, unit, o): label (small) above a big value with its unit; printed left to right
export function stat(t0, x, y, label, value, unit, o = {}) {
  const bg = o.bg || S.pal.near, vs = o.vs || 84, ls = o.ls || 28;
  const lc = o.lc || on(bg, [PAPER, S.pal.sky1]), vc = o.vc || pickInk(bg, [S.pal.acc, PAPER], 3);
  let dy = 0;
  if (label) { put(Txt(label, x, y, { size: ls, w: 500, align: o.align }), lc, t0); dy = ls * .4 + vs * .95; }
  const al = o.align || 'left';
  const V = Txt(value, x, y + dy, { size: vs, w: 700, align: al });
  put(V, vc, t0 + .14, { dur: .28 });
  if (unit) {
    const us = o.us || 28, ux = al === 'center' ? x + V.w / 2 + 12 : al === 'right' ? x + 12 : x + V.w + 12;
    if (al === 'center') { put(Txt(unit, x, y + dy + us * 1.25, { size: us, w: 500, align: 'center' }), lc, t0 + .26); }
    else put(Txt(unit, ux, y + dy, { size: us, w: 500 }), lc, t0 + .26);
  }
}
// chip(t0, text, x, y, o): a flat rectangle of ink with text printed on it half a beat later
export function chip(t0, text, x, y, o = {}) {
  const size = o.size || 30, L = [].concat(text), pad = o.pad ?? 16;
  const T0 = Txt(L, 0, 0, { size, w: o.w || 500 });
  const wd = (o.minW ? Math.max(o.minW, T0.w) : T0.w) + pad * 2, ht = T0.lh * (L.length - 1) + size * 1.5 + pad * .6;
  const X = o.align === 'center' ? x - wd / 2 : o.align === 'right' ? x - wd : x;
  const bg = o.bg || S.pal.mid, fg = o.fg || on(bg);
  put(Rect(X, y, wd, ht), bg, t0, { dur: .3 });
  put(Txt(L, o.tc ? X + wd / 2 : X + pad, y + size * 1.12 + pad * .3, { size, w: o.w || 500, align: o.tc ? 'center' : 'left', lh: T0.lh / size }), fg, t0 + .12);
  return [X, y, wd, ht];
}
// a printed tab at the top-left: chapter number + title
export function tab(n, title) {
  const bg = S.pal.near, fg = on(bg, [PAPER, S.pal.sky1]);
  const s1 = `บทที่ ${n}`, w1 = measure(s1, 26, 700), w2 = measure(title, 26, 500);
  inkNow(Rect(36, 26, w1 + w2 + 60, 50), bg);
  inkNow(Txt(s1, 54, 61, { size: 26, w: 700 }), pickInk(bg, [S.pal.acc, PAPER], 3));
  inkNow(Txt(title, 54 + w1 + 18, 61, { size: 26, w: 500 }), fg);
}
// a header printed into the sky
export function header(t0, lines, x = 60, y = 168, o = {}) {
  const col = o.col || pickInk([S.pal.sky1, S.pal.sky2], [S.pal.near, S.pal.mid, PAPER], 3);
  put(Txt(lines, x, y, { size: o.size || 76, w: 700, align: o.align, lh: 1.15 }), col, t0, { dur: .4 });
}

// ---------- logos (owner-supplied PNGs) on a paper plate ----------
export const IMGS = {};
export function logo(t0, key, x, y, s, o = {}) {
  const im = IMGS[key]; if (!im) return;
  const r = im.width / im.height, w = s * r, h = s, pad = o.pad ?? s * .12;
  if (o.plate !== false) put(Rect(x - pad, y - pad, w + 2 * pad, h + 2 * pad), o.plate || PAPER, t0, { dur: .3 });
  put({ paint: c => c.drawImage(im, x, y, w, h), box: [x, y, w, h] }, '#000', t0 + .1, { dur: .3 });
}

// ---------- icons (flat shapes; each returns [[shape, ink], ...] in print order) ----------
export function person(x, y, s) {   // feet at y
  const head = Circ(x, y - s * 1.62, s * .3);
  const b = new Path2D(); b.moveTo(x - s * .48, y); b.lineTo(x - s * .48, y - s * .9); b.arc(x, y - s * .9, s * .48, Math.PI, 0); b.lineTo(x + s * .48, y); b.closePath();
  return Union([head, { path: b, box: [x - s * .48, y - s * 1.38, s * .96, s * 1.38] }]);
}
export function bank(x, y, s, c) {  // base centre x, ground y
  const roof = Poly([[x - s * 1.25, y - s * 1.55], [x, y - s * 2.15], [x + s * 1.25, y - s * 1.55]]);
  const beam = Rect(x - s * 1.15, y - s * 1.55, s * 2.3, s * .18);
  const cols = []; for (let i = 0; i < 4; i++) cols.push(Rect(x - s * .95 + i * s * .58, y - s * 1.32, s * .22, s * 1.1));
  const base = Union([Rect(x - s * 1.2, y - s * .22, s * 2.4, s * .12), Rect(x - s * 1.35, y - s * .1, s * 2.7, s * .1)]);
  return [[Union([roof, beam]), c.near], [Union(cols), c.mid], [base, c.near]];
}
export function phone(x, y, w, h, c, o = {}) {   // top-left
  const body = RRect(x, y, w, h, w * .14), scr = RRect(x + w * .08, y + h * .08, w * .84, h * .8, w * .05);
  const out = [[Knock(body, scr), c.near]];
  if (o.screen !== false) out.push([scr, o.screen || c.sky1]);
  return out;
}
export function appGrid(x, y, w, h, n, m, col) {
  const out = [], gw = w / n, gh = h / m;
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) out.push(RRect(x + i * gw + gw * .14, y + j * gh + gh * .14, gw * .72, gh * .72, gw * .16));
  return [[Union(out), col]];
}
export function coin(x, y, r, c1, c2) { return [[Circ(x, y, r), c1], [Ring(x, y, r * .74, r * .84), c2]]; }
export function card(x, y, w, h, body, chipCol, stripe) {
  const out = [[RRect(x, y, w, h, h * .09), body], [RRect(x + w * .1, y + h * .3, w * .16, h * .22, h * .03), chipCol]];
  if (stripe) out.push([Rect(x + w * .1, y + h * .7, w * .5, h * .07), stripe]);
  return out;
}
export function warehouse(x, y, w, h, c) {   // ground at y, left x
  const n = 4, tw = w / n, pts = [[x, y], [x, y - h * .62]];
  for (let i = 0; i < n; i++) { pts.push([x + i * tw + tw * .82, y - h]); pts.push([x + (i + 1) * tw, y - h * .62]); }
  pts.push([x + w, y]);
  const body = Poly(pts);
  const lit = []; for (let i = 0; i < n; i++) lit.push(Poly([[x + i * tw, y - h * .62], [x + i * tw + tw * .82, y - h], [x + i * tw + tw * .82, y - h * .62]]));
  const doors = []; for (let i = 0; i < 3; i++) doors.push(Rect(x + w * .1 + i * w * .3, y - h * .4, w * .2, h * .4));
  return [[body, c.mid], [Union(lit), c.far], [Union(doors), c.near]];
}
export function parcel(x, y, s, c) {   // bottom-left corner of the front face
  const f = Rect(x, y - s, s, s), top = Poly([[x, y - s], [x + s * .3, y - s * 1.25], [x + s * 1.3, y - s * 1.25], [x + s, y - s]]);
  const side = Poly([[x + s, y - s], [x + s * 1.3, y - s * 1.25], [x + s * 1.3, y - s * .25], [x + s, y]]);
  const tape = Union([Rect(x + s * .42, y - s, s * .16, s), Poly([[x + s * .42, y - s], [x + s * .58, y - s], [x + s * .88, y - s * 1.25], [x + s * .72, y - s * 1.25]])]);
  return [[f, c.band], [Union([top]), c.lit || c.sky1], [side, c.far], [tape, c.near]];
}
export function van(x, y, s, c, bodyCol) {   // wheels on y, rear-left x
  const body = Union([Rect(x, y - s * 1.1, s * 1.7, s * .95), Poly([[x + s * 1.7, y - s * .15], [x + s * 1.7, y - s * .95], [x + s * 2.05, y - s * .95], [x + s * 2.35, y - s * .55], [x + s * 2.35, y - s * .15]])]);
  const win = Poly([[x + s * 1.8, y - s * .85], [x + s * 2.02, y - s * .85], [x + s * 2.22, y - s * .58], [x + s * 1.8, y - s * .58]]);
  const wheels = Union([Circ(x + s * .45, y - s * .12, s * .22), Circ(x + s * 1.85, y - s * .12, s * .22)]);
  return [[Knock(body, win), bodyCol || c.band], [wheels, c.near]];
}
export function tower(x, y, w, h, c, col) {   // ground y
  const body = Rect(x, y - h, w, h), wins = [];
  for (let j = 0; j < Math.floor(h / 46) - 1; j++) for (let i = 0; i < 3; i++) wins.push(Rect(x + w * .14 + i * w * .26, y - h + 28 + j * 46, w * .16, 22));
  return [[Knock(body, wins), col || c.mid], [Rect(x - w * .06, y - h - 14, w * 1.12, 16), c.near]];
}
export function dial(x, y, r, frac, c, col) {   // centre of the half circle at (x, y); frac 0..1 needle
  const out = [[Arc(x, y, r * .7, r, Math.PI, TAU), c.far]];
  out.push([Arc(x, y, r * .7, r, Math.PI, Math.PI + Math.PI * frac), col || c.acc]);
  const a = Math.PI + Math.PI * frac, L = r * .92;
  out.push([Union([Poly([[x + Math.cos(a + Math.PI / 2) * 9, y + Math.sin(a + Math.PI / 2) * 9], [x + Math.cos(a) * L, y + Math.sin(a) * L], [x + Math.cos(a - Math.PI / 2) * 9, y + Math.sin(a - Math.PI / 2) * 9]]), Circ(x, y, 18)]), c.near]);
  return out;
}

// ---------- the map: Mexico, Central America, the Caribbean and South America; coastlines only, no borders ----------
// (lon, lat), simplified by hand; equirectangular. The land runs off the top edge at 24.5° N (nothing north of it drawn).
const MAINLAND = [[-108.4, 25.5], [-97.6, 25.5], [-97.4, 22.0], [-96.2, 19.2], [-94.5, 18.2], [-92.0, 18.6], [-90.5, 19.8], [-90.3, 21.0], [-87.5, 21.5], [-87.4, 20.0], [-88.0, 18.5], [-88.3, 17.0], [-88.6, 15.8], [-86.0, 15.9], [-83.3, 15.0], [-83.6, 12.5], [-83.0, 10.0], [-81.5, 9.0], [-79.5, 9.6], [-77.4, 8.6], [-76.0, 9.4], [-75.5, 10.5], [-74.2, 11.2], [-72.0, 12.3], [-71.2, 11.2], [-71.6, 10.4], [-70.0, 11.6], [-68.0, 10.6], [-64.0, 10.6], [-61.8, 10.6], [-60.0, 8.5], [-57.0, 6.0], [-54.0, 5.8], [-51.5, 4.5], [-50.0, 1.8], [-49.0, 0.0], [-47.5, -0.7], [-44.0, -2.5], [-41.0, -2.9], [-38.5, -3.7], [-35.3, -5.4], [-34.8, -7.5], [-35.7, -9.6], [-37.0, -11.0], [-38.5, -13.0], [-39.0, -15.5], [-39.7, -19.0], [-40.3, -20.3], [-41.0, -22.0], [-43.2, -23.0], [-45.5, -23.8], [-48.5, -26.0], [-48.6, -28.5], [-50.2, -30.5], [-52.1, -32.2], [-53.5, -33.8], [-54.9, -34.9], [-56.2, -34.9], [-57.8, -34.4], [-58.4, -34.6], [-57.3, -35.6], [-56.7, -36.5], [-57.5, -38.0], [-59.0, -38.6], [-62.2, -38.8], [-62.3, -40.6], [-65.0, -41.0], [-64.0, -42.5], [-65.0, -45.0], [-67.5, -46.5], [-65.8, -48.0], [-68.0, -50.2], [-69.0, -51.6], [-68.3, -52.4], [-68.6, -54.0], [-66.5, -54.9], [-68.5, -55.5], [-71.5, -54.5], [-74.5, -52.0], [-75.5, -48.5], [-75.5, -46.0], [-73.8, -43.5], [-73.7, -41.5], [-73.5, -39.0], [-73.2, -37.0], [-71.7, -33.0], [-71.5, -30.0], [-71.2, -27.0], [-70.4, -23.6], [-70.2, -20.2], [-70.3, -18.4], [-71.4, -17.6], [-74.0, -15.6], [-76.2, -13.5], [-77.2, -12.0], [-78.9, -8.4], [-79.9, -6.5], [-81.3, -4.6], [-80.4, -3.4], [-80.9, -2.2], [-80.1, 0.0], [-79.8, 1.0], [-78.8, 1.8], [-77.3, 3.8], [-77.4, 6.5], [-77.9, 7.4], [-78.4, 8.3], [-79.5, 8.9], [-80.5, 7.4], [-82.9, 8.3], [-84.7, 9.6], [-85.8, 10.8], [-86.8, 12.2], [-87.6, 13.2], [-89.4, 13.5], [-91.4, 13.9], [-92.3, 14.6], [-94.0, 16.0], [-96.5, 15.7], [-98.5, 16.3], [-101.0, 17.3], [-103.5, 18.3], [-105.3, 19.5], [-105.6, 20.6], [-105.3, 21.6], [-106.4, 23.2], [-107.4, 24.3], [-108.4, 25.5]];
const BAJA = [[-112.4, 25.5], [-110.6, 25.5], [-110.4, 24.2], [-109.9, 23.4], [-109.9, 22.9], [-110.3, 23.2], [-111.6, 24.4]];
const CUBA = [[-84.9, 21.9], [-83.0, 22.9], [-80.0, 23.1], [-77.5, 21.9], [-75.6, 21.1], [-74.1, 20.2], [-75.0, 19.9], [-77.7, 19.8], [-78.6, 21.4], [-81.5, 22.2], [-84.0, 21.6]];
const HISP = [[-74.5, 19.8], [-72.8, 19.9], [-70.0, 19.7], [-68.4, 18.6], [-70.0, 18.2], [-71.5, 17.6], [-74.4, 18.4]];
export const CITY = { mexico: [-99.1, 19.4], saopaulo: [-46.6, -23.5], buenosaires: [-58.4, -34.6], montevideo: [-56.2, -34.9], bogota: [-74.1, 4.7], brasilia: [-47.9, -15.8] };
// proj(o): lon/lat → screen with o = { x0, y0, k } (x0 = screen x of lon −118, y0 = screen y of lat 24.5)
export const proj = (o, lon, lat) => [o.x0 + (lon + 118) * o.k, o.y0 + (24.5 - lat) * o.k];
export function landShape(o) {
  return Union([MAINLAND, BAJA, CUBA, HISP].map(L => Poly(L.map(([a, b]) => proj(o, a, b)))));
}
