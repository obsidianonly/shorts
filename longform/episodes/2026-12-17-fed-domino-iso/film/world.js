// The board: "the US economy" as one isometric diorama (world units, board 0..120 × 0..120, z up).
// Far corner: the Fed and its rate valve. Right: a housing estate (Phoenix suburb). Left, across the middle: the tech
// valley (Silicon Valley) with SVB at its edge. Near corner: the bank street. A route of standing dominoes joins them.
// drawWorld(iso, st, t) queues everything; st carries the story state the chapters set (see film.js baseState()).
import { tri, mix, hex, clamp, TAU, hash, PAL, eo, back, seg } from './engine.js';

export const COL = {
  marble: '#EFE7D6', stone: '#C9C3B6', lawn: '#CFE0B7', grass: '#A9C98A', hill: '#8DB86E', soil: '#A77850',
  wall: '#F2E6D2', roof: '#C8664A', tech: '#7C7FD6', techL: '#A7A9EC', glass: '#D9E6F6', svb: '#4F86B8',
  gold: '#D6AE52', sand: '#E1CFA6', road: '#D8D3C7', red: '#D2483B', green: '#4FA36B', slate: '#4A4766',
  money: '#5FAE6E', bond: '#F4EEDD', ink: '#26232E', bg: '#E8EDF1', amber: '#E8A93A',
};
const T3 = {}; const t3 = c => (T3[c] ||= tri(c));
// a colour pushed toward pale grey (d = 0..1): stations "go quiet" without the global one-colour hook
export const dm = (c, d) => d > 0 ? hex(mix(c, '#CFCBC4', clamp(d) * .8)) : c;

// ---------------- domino routes ----------------
export const ROUTES = [
  [[26, 34], [46, 38], [66, 44], [77, 47]],      // 0: Fed -> homes
  [[80, 52], [66, 60], [52, 67], [45, 71]],      // 1: homes -> tech valley
  [[46, 84], [52, 92], [57, 95.5]],              // 2: tech -> SVB (ends before the big SVB domino)
];
export const STEP = 2.6, DOM = { th: .7, wd: 2.3, h: 4 };
export const DOMS = []; export const RANGE = [];
ROUTES.forEach((R, r) => {
  const i0 = DOMS.length; let carry = 1.2;
  for (let s = 1; s < R.length; s++) {
    const [ax, ay] = R[s - 1], [bx, by] = R[s], L = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / L, dy = (by - ay) / L;
    let d = carry; for (; d <= L; d += STEP) DOMS.push({ x: ax + dx * d, y: ay + dy * d, dx, dy, r });
    carry = d - L;
  }
  RANGE.push([i0, DOMS.length - 1]);
});
export const BIG = { x: 61, y: 97.6, dx: .82, dy: .57, r: 3, s: 1.9 };   // the SVB domino

// a domino tipped by angle a about its front-bottom edge (falls along +d). Faces built in world space.
function domino(iso, D, a, col, s = 1) {
  const { th, wd, h } = DOM, T = th * s, Wd = wd * s, Hh = h * s, px = -D.dy, py = D.dx;
  const a0 = T / 2, c = Math.cos(a), sn = Math.sin(a);
  const V = (u, v, w) => { const uu = a0 + (u - a0) * c + w * sn, ww = -(u - a0) * sn + w * c; return [D.x + D.dx * uu + px * v, D.y + D.dy * uu + py * v, ww]; };
  const u0 = -T / 2, u1 = T / 2, v0 = -Wd / 2, v1 = Wd / 2;
  const F = [
    [[u0, v0, Hh], [u1, v0, Hh], [u1, v1, Hh], [u0, v1, Hh]], [[u1, v0, 0], [u1, v1, 0], [u1, v1, Hh], [u1, v0, Hh]],
    [[u0, v0, 0], [u0, v0, Hh], [u0, v1, Hh], [u0, v1, 0]], [[u0, v1, 0], [u0, v1, Hh], [u1, v1, Hh], [u1, v1, 0]],
    [[u0, v0, 0], [u1, v0, 0], [u1, v0, Hh], [u0, v0, Hh]],
  ];
  const OUT = [[0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
  const ctr = V(0, 0, Hh / 2), tt = t3(col);
  iso.add(ctr[0] + ctr[1] + ctr[2], () => {
    const fs = F.map((f, i) => { const W = f.map(p => V(...p)); const o = OUT[i]; const on = V(o[0] + a0 * 0, o[1], o[2]); const b = V(0, 0, 0);
      const ow = [D.dx * (o[0] * c + o[2] * sn) + px * o[1], D.dy * (o[0] * c + o[2] * sn) + py * o[1], -o[0] * sn + o[2] * c];
      const m = W.reduce((A, p) => [A[0] + p[0] / 4, A[1] + p[1] / 4, A[2] + p[2] / 4], [0, 0, 0]); return [m[0] + m[1] + m[2], W, ow]; });
    fs.sort((A, B) => A[0] - B[0]);
    for (const [, W, ow] of fs) iso.face3(W, tt, { out: ow });
    // two pips on the top face (reads as a domino, not a plank)
    if (iso.cam.k * s > 9) for (const q of [-.5, .5]) { const p = V(u0 + T * .5, q * Wd * .5, Hh + .01); const [sx, sy] = iso.P(...p); iso.g.beginPath(); iso.g.ellipse(sx, sy, .2 * s * iso.cam.k, .11 * s * iso.cam.k, 0, 0, TAU); iso.g.fillStyle = iso.col('#F6F1E6'); iso.g.fill(); }
  });
}

// ---------------- small builders ----------------
function house(iso, x, y, d, o = {}) {
  iso.box(x, y, 0, 5, 4.4, 2.6, t3(dm(COL.wall, d)), { decal: I => { if (I.cam.k < 12) return; const g = I.g; g.fillStyle = I.col(dm('#8FB3D9', d)); for (const wx of [1, 3.2]) { const a = I.P(x + wx, y + 4.41, 1.2), b = I.P(x + wx + .9, y + 4.41, 1.2), c = I.P(x + wx + .9, y + 4.41, 2), e = I.P(x + wx, y + 4.41, 2); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...e); g.fill(); } } });
  iso.roof(x, y, 2.6, 5, 4.4, 1.8, t3(dm(o.roof || COL.roof, d)), { over: .25 });
}
function tree(iso, x, y, s = 1, d = 0) { iso.cyl(x, y, 0, .18 * s, .8 * s, t3(dm('#8A6A4A', d)), { n: 6 }); iso.sphere(x, y, 1.5 * s, .9 * s, t3(dm(COL.hill, d))); }
function office(iso, x, y, w, dd, h, c, d) {
  iso.box(x, y, 0, w, dd, h, t3(dm(c, d)), { decal: I => { if (I.cam.k < 10) return; const g = I.g; g.strokeStyle = I.col(dm(COL.glass, d), .85); g.lineWidth = Math.max(1, I.cam.k * .12);
    for (let z = 1; z < h - .4; z += 1.3) { g.beginPath(); g.moveTo(...I.P(x + .4, y + dd + .01, z)); g.lineTo(...I.P(x + w - .4, y + dd + .01, z)); g.moveTo(...I.P(x + w + .01, y + .4, z)); g.lineTo(...I.P(x + w + .01, y + dd - .4, z)); g.stroke(); } } });
}
export function sign(iso, x, y, z, text, o = {}) {   // a little standing sign (billboard), Thai text
  iso.bill(x, y, z, (g, I, k) => { const s = 1 / k; g.scale(s, s); const sz = o.size || 15;
    g.font = `700 ${sz}px Mitr`; const w = g.measureText(text).width + 14;
    g.fillStyle = I.col(o.bg || COL.red); g.fillRect(-w / 2, -sz * 1.5, w, sz * 1.4); g.fillStyle = I.col('#FFFFFF'); g.textAlign = 'center'; g.fillText(text, 0, -sz * .38);
    g.fillStyle = I.col(COL.ink); g.fillRect(-1, -sz * .1, 2, sz * .1 + (o.pole || 0) * k); }, { bias: o.bias || 2 });
}
export function coins(iso, x, y, n, c, o = {}) {      // n stacked coins (fractional n pops the top one in)
  const full = Math.floor(n), f = n - full, h = .34;
  for (let i = 0; i < full; i++) iso.cyl(x, y, (o.z || 0) + i * h, 1.5, h * .82, t3(c), { n: 20 });
  if (f > 0) iso.cyl(x, y, (o.z || 0) + full * h + (1 - back(f, 2)) * 1.6, 1.5, h * .82, t3(c), { n: 20 });
}
export function blocks(iso, x, y, n, c, o = {}) {     // a tower of n blocks (Isotype unit), fractional = the next one dropping in
  const bh = o.bh || .42, w = o.w || 1.6, full = Math.floor(n), f = n - full, cf = o.colOf;
  for (let i = 0; i < full; i++) iso.box(x, y, (o.z || 0) + i * bh, w, w, bh * .86, t3(cf ? cf(i) : c));
  if (f > .02) iso.box(x, y, (o.z || 0) + full * bh + (1 - eo(f)) * 2.5, w, w, bh * .86, t3(cf ? cf(full) : c));
}
export function person(iso, x, y, body, o = {}) {
  iso.bill(x, y, 0, (g, I) => { const h = o.h || 2.6; g.scale(o.face || 1, 1);
    g.fillStyle = I.col('#3F3A48'); g.fillRect(-.13 * h, -.26 * h, .1 * h, .26 * h); g.fillRect(.03 * h, -.26 * h, .1 * h, .26 * h);
    const B = t3(body); g.beginPath(); g.moveTo(-.24 * h, -.22 * h); g.lineTo(-.15 * h, -.66 * h); g.lineTo(.15 * h, -.66 * h); g.lineTo(.24 * h, -.22 * h); g.closePath(); g.fillStyle = I.col(B[1]); g.fill();
    g.beginPath(); g.moveTo(.02 * h, -.22 * h); g.lineTo(.02 * h, -.66 * h); g.lineTo(.15 * h, -.66 * h); g.lineTo(.24 * h, -.22 * h); g.closePath(); g.fillStyle = I.col(B[2]); g.fill();
    g.beginPath(); g.arc(0, -.78 * h, .12 * h, 0, TAU); g.fillStyle = I.col('#C98B62'); g.fill();
    if (o.carry) { g.fillStyle = I.col(COL.money); g.fillRect(.14 * h, -.5 * h, .22 * h, .16 * h); }
  }, { r: 2 });
}

// ---------------- the world ----------------
export function drawWorld(iso, st, t) {
  const L = { layer: 0 };
  if (st.props) st.props(iso, t);   // first: props also set this frame's station state
  // board with strata at its two front edges
  iso.box(0, 0, -1, 120, 120, 1, t3('#EEE9DD'), { layer: -1, cull: false });
  iso.box(0, 0, -3.4, 120, 120, 2.4, t3(COL.soil), { layer: -2, cull: false });
  iso.box(0, 0, -5.2, 120, 120, 1.8, t3('#8E8577'), { layer: -3, cull: false });
  // zones
  const Z = (x0, y0, x1, y1, c, d = 0) => iso.flat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], .01, dm(c, d), L);
  Z(5, 5, 33, 33, COL.lawn); Z(67, 5, 116, 43, COL.lawn, st.homes.dim); Z(5, 59, 49, 113, '#C3DAA8', st.tech.dim);
  Z(68, 70, 116, 116, '#DDD8CE', st.bank.dim); Z(34, 5, 62, 17, '#E6E1D4');
  // roads (the route runs along them)
  for (const R of ROUTES) for (let s = 1; s < R.length; s++) {
    const [ax, ay] = R[s - 1], [bx, by] = R[s], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l * 2, ny = (bx - ax) / l * 2;
    iso.flat([[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]], .02, COL.road, L);
  }
  iso.flat([[70, 86], [116, 86], [116, 90], [70, 90]], .02, COL.road, L);   // the bank street

  // ---- the Fed (far corner) ----
  const fd = st.fed.dim;
  iso.box(9, 9, 0, 22, 18, 1.2, t3(dm(COL.stone, fd)));
  iso.box(11, 11, 1.2, 18, 11.5, 6.5, t3(dm(COL.marble, fd)));
  for (let x = 11.4; x < 28.6; x += 2.1) iso.box(x, 22.9, 1.2, .9, .9, 6.5, t3(dm('#F7F1E4', fd)));
  for (let y = 11.4; y < 22; y += 2.1) iso.box(29.1, y, 1.2, .9, .9, 6.5, t3(dm('#F7F1E4', fd)));
  iso.box(10.6, 10.6, 7.7, 19.6, 13.4, 1, t3(dm(COL.marble, fd)));
  iso.roof(10.6, 10.6, 8.7, 19.6, 13.4, 2, t3(dm('#E4DBC6', fd)));
  // the rate valve on the lawn: a red wheel that turns when the rate moves
  iso.box(20.4, 28.6, 0, 3.2, 2.2, 2.4, t3(dm(COL.stone, fd)));
  iso.cyl(22, 29.4, 4.6, 2.2, .55, t3(dm(COL.red, fd * .5)), { axis: 'y', n: 24, spin: st.fed.valve, stripe: i => i % 6 === 0 ? dm('#7E2219', fd) : null });
  iso.cyl(22, 29.95, 4.6, .45, .3, t3(dm(COL.slate, fd)), { axis: 'y', n: 12 });
  tree(iso, 7.5, 30, 1); tree(iso, 31, 7.5, 1); tree(iso, 7.5, 7.5, .9);

  // ---- housing estate (right) ----
  const hd = st.homes.dim;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = 70 + c * 11, y = 8 + r * 11.5; house(iso, x, y, hd, { roof: (r + c) % 3 === 1 ? '#B9573F' : COL.roof });
    tree(iso, x + 7.6, y + 2, .8, hd);
    if (st.homes.sale > 0 && (r * 4 + c) % 3 !== 1) { const a = clamp(st.homes.sale * 3 - ((r * 4 + c) % 5) * .4); if (a > 0) sign(iso, x + 5.6, y + 5.2, (.4 + 1.8 * back(a)), 'ขาย', { size: 13, pole: 1.6 }); }
    if (st.homes.lock > 0 && (r * 4 + c) % 3 === 1) { const a = clamp(st.homes.lock * 3 - c * .4); if (a > 0) sign(iso, x + 2.5, y + 2.2, 5.6 + 1.2 * back(a), 'ไม่ขาย', { size: 12, bg: COL.slate }); }
  }
  // the chain: builder (crane), hardware store, furniture store
  const sd = st.shops;
  iso.box(102, 47, 0, 7, 5, 3.4, t3(dm('#E7C27A', sd[1])));  sign(iso, 105.5, 52.2, 3.8, 'วัสดุก่อสร้าง', { size: 11, bg: dm('#C9822F', sd[1]) });
  iso.box(102, 55, 0, 7, 5, 3.4, t3(dm('#D9A7C7', sd[2]))); sign(iso, 105.5, 60.2, 3.8, 'เฟอร์นิเจอร์', { size: 11, bg: dm('#9B5A86', sd[2]) });
  iso.box(92, 47, 0, 4, 4, 1.4, t3(dm(COL.stone, sd[0])));   // a site with a crane
  iso.box(93.4, 48.4, 1.4, .8, .8, 9, t3(dm(COL.amber, sd[0])));
  iso.box(87, 48.4, 10.4, 10, .8, .7, t3(dm(COL.amber, sd[0])), { bias: 6 });
  iso.box(87.5, 48.6, 6.2, 1.4, 1.4, 1.4, t3(dm(COL.wall, sd[0])), { bias: 6 });
  iso.line3([[88.2, 49.3, 7.6], [88.2, 49.3, 10.4]], COL.ink, 1.4, { bias: 6 });

  // ---- tech valley (left) ----
  const td = st.tech.dim;
  for (const [x, y, w, d, h] of [[6, 60, 10, 14, 4.2], [6, 74, 8, 14, 3], [6, 88, 10, 24, 5], [16, 104, 12, 8, 2.2]]) iso.box(x, y, 0, w, d, h, t3(dm(COL.hill, td)), { bias: -8 });
  iso.cyl(34, 76, 0, 6, 3.2, t3(dm(COL.tech, td)), { n: 36 });                    // the big round campus
  iso.cyl(34, 76, 3.2, 3.6, .05, t3(dm(COL.grass, td)), { n: 28 });
  office(iso, 22, 64, 6, 5, 6, COL.tech, td); office(iso, 42, 62, 5, 5, 4.4, COL.techL, td); office(iso, 22, 84, 5, 4, 3.6, COL.techL, td);
  const sm = Math.max(td, st.tech.small ? st.tech.small(t) : 0);
  for (const [x, y] of [[20, 94], [26, 96], [32, 92], [38, 98]]) office(iso, x, y, 3.2, 3, 2, COL.techL, sm);   // small start-ups
  tree(iso, 46, 78, .8, td); tree(iso, 44, 104, .9, td); tree(iso, 30, 108, .8, td);
  // SVB at the valley's edge
  const vd = st.svb.dim;
  if (st.svb.cut > 0) {   // cutaway: the near skin slides out, the vault of long bonds shows
    const c = st.svb.cut, o = eo(seg(c, .1, .9)) * 5, sk = t3(dm(COL.svb, vd)), inner = t3(dm('#9DB9D3', vd));
    iso.box(52, 99, 0, 7, .35, 7, inner); iso.box(52, 99, 0, .35, 7, 7, inner); iso.box(52, 99, 0, 7, 7, .3, t3(dm('#E9E4DA', vd)));
    for (let z = 0; z < 4; z++) for (let i = 0; i < 4; i++) iso.cyl(53, 100.2 + i * 1.5, 1 + z * 1.4, .62, 5.4, t3(dm(st.svb.bondCol || COL.bond, vd * .3)), { axis: 'x', n: 14 });
    if (c < .98) { iso.box(52, 106 + o, 0, 7, .3, 7, sk, { bias: 8 }); iso.box(59 + o, 99, 0, .3, 7, 7, sk, { bias: 8 }); iso.box(52, 99, 7 + o * 1.2, 7, 7, .3, sk, { bias: 8 }); }
  } else iso.box(52, 99, 0, 7, 7, 7, t3(dm(COL.svb, vd)), { decal: I => { if (I.cam.k < 10) return; const g = I.g; g.fillStyle = I.col('#BFD6EA'); for (let z = 1.2; z < 6.5; z += 1.5) for (let x = 52.8; x < 58.6; x += 1.5) { const a = I.P(x, 106.01, z), b = I.P(x + .9, 106.01, z), c2 = I.P(x + .9, 106.01, z + .8), e = I.P(x, 106.01, z + .8); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c2); g.lineTo(...e); g.fill(); } } });
  sign(iso, 55.5, 106.2, 7.6, 'SVB', { size: 15, bg: dm(COL.svb, vd), bias: 10 });
  if (st.svb.closed > 0) sign(iso, 55.5, 106.4, 4.2, 'ปิด', { size: 18 * back(clamp(st.svb.closed * 2)), bg: COL.red, bias: 12 });

  // ---- bank street (near corner) ----
  const bd = st.bank.dim;
  iso.box(86, 76, 0, 8, 8, 18, t3(dm(COL.gold, bd)), { decal: I => { if (I.cam.k < 9) return; const g = I.g; g.strokeStyle = I.col('#F6E4B4', .9); g.lineWidth = Math.max(1, I.cam.k * .1); for (let x = 87; x < 94; x += 1.4) { g.beginPath(); g.moveTo(...I.P(x, 84.01, 1)); g.lineTo(...I.P(x, 84.01, 17)); g.stroke(); } } });
  iso.box(87.5, 77.5, 18, 5, 5, 2.4, t3(dm(COL.gold, bd))); iso.box(89, 79, 20.4, 2, 2, 1.6, t3(dm('#B88F38', bd)));
  iso.box(100, 74, 0, 10, 8, 8, t3(dm(COL.stone, bd)));
  for (let x = 100.4; x < 110; x += 1.9) iso.box(x, 82.2, 0, .8, .8, 6.6, t3(dm('#F1ECE1', bd)));
  iso.box(99.6, 73.6, 6.6, 10.8, 9.4, 1, t3(dm(COL.stone, bd)));
  iso.box(74, 94, 0, 7, 7, 11, t3(dm(COL.sand, bd))); iso.box(98, 94, 0, 9, 8, 6, t3(dm('#C9BFAE', bd))); iso.box(86, 98, 0, 7, 6, 8.5, t3(dm('#DCC9A4', bd)));
  tree(iso, 112, 100, .9, bd); tree(iso, 72, 112, .9, bd);

  // ---- dominoes ----
  DOMS.forEach((D, i) => { const a = st.tip(i, t); domino(iso, D, a, st.domCol(i, a)); });
  { const a = st.bigTip(t); domino(iso, BIG, a, a > .05 ? COL.red : COL.slate, BIG.s); }

}
