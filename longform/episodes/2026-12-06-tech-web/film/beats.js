// A small beat engine: each chapter is a list of beats keyed to the narration (say / kw, see resolve).
// A beat shows its arcs / callouts / cards from its cue until the next beat (or `until` beats later).
import {
  COL, TIERCOL, TER, TIER, COMP, ORDER, anchor, topOf, topAt, arc, callout, card, txt, measure, coin, grid, cubes100, mcube,
  camPath, view, compView, rr, F, tri, mix, hex, clamp, lerp, seg, ss, eo, eio, back, TAU, C30, S30, Y1, RV0, RV1,
} from './world.js';

export const WIDE = { x: 17.2, y: 4.2, z: -.4, k: 34 };
export const T = (t, s = 26, w = 500, c = COL.ink) => ({ t, s, w, c });
export const BIL = 'พันล้านดอลลาร์';

export function camOf(c) {
  if (!c) return null;
  if (c.wide) return { ...WIDE, ...(c.k ? { k: c.k } : {}) };
  if (c.tier) { const T0 = TIER[c.tier]; return view([(T0.x0 + T0.x1) / 2, 3.5, T0.top + .8], c.k ?? 54, c.dx ?? 0, c.dy ?? -40); }
  if (c.tk) return compView(c.tk, c.k ?? 100, c.dx ?? 260, c.dy ?? -30);
  if (c.pair) { const A = COMP[c.pair[0]], B = COMP[c.pair[1]]; return view([(A.x + B.x) / 2, (A.y + B.y) / 2, (topOf(c.pair[0]) + topOf(c.pair[1])) / 2], c.k ?? 60, c.dx ?? 0, c.dy ?? -60); }
  if (c.P) return view(c.P, c.k ?? 60, c.dx ?? 0, c.dy ?? 0);
  return null;
}

// resolve beat times after the previous beat: when the narrator starts saying `say` (the spoken phrase that
// introduces the beat's picture; measured, voice v2), else keyword kw in the subtitle cues (old timings)
export function resolve(beats, cue, DUR) {
  let prev = 0;
  for (const b of beats) { b.tb = b.at !== undefined ? b.at : cue(b.kw, prev, undefined, b.say); prev = b.tb; }
  beats.forEach((b, i) => {
    const u = b.until === 'end' ? beats.length : i + (b.until ?? 1);
    b.te = u < beats.length ? beats[u].tb : DUR + 5;
  });
  return beats;
}
export const alphaOf = (b, t, delay = 0, fin = .8) => seg(t, b.tb + delay, b.tb + delay + fin) * (1 - seg(t, b.te - .35, b.te));

export function runBeats(beats, t, base = {}) {
  const keys = [{ t: 0, ...(camOf(beats[0].cam) || WIDE) }];
  for (const b of beats.slice(1)) if (b.cam) keys.push({ t: b.tb - .25, d: b.cam.d ?? 1.8, ...camOf(b.cam) });
  const cam = camPath(t, keys);
  // focus: the latest beat (started) that sets focus
  let focus = null, ft = 0;
  for (const b of beats) if (b.tb <= t + 1e-6 && b.focus !== undefined) { focus = b.focus; ft = b.tb; }
  const desat = focus && focus.length ? (base.desatIn ?? 1) : 0;
  const keep = new Set(focus || []);
  const world = { desat, keep, keepOnlyComp: false, cardKeep: keep, ...(base.world || {}) };
  for (const b of beats) if (b.world && t >= b.tb - .5) b.world(world, t, b);
  return {
    cam, world,
    over(g, iso) {
      for (const b of beats) {
        if (t < b.tb - .1 || t > b.te + .1) continue;
        for (const A of b.arcs || []) {
          const a = alphaOf(b, t, A.delay || 0, A.fin || 1.1); if (a <= 0) continue;
          const draw = seg(t, b.tb + (A.delay || 0), b.tb + (A.delay || 0) + (A.fin || 1.1)), fade = 1 - seg(t, b.te - .35, b.te);
          const P0 = A.P0 || anchor(A.f), P1 = A.P1 || anchor(A.t);
          arc(g, iso, P0, P1, { type: A.type || 'money', a: draw, alpha: fade, tokens: A.tokens ?? 3, t, dash: A.dash, h: A.h, label: A.label && fade > .3 ? A.label : null, lx: A.lx, ly: A.ly, col: A.col });
        }
        for (const C of b.calls || []) {
          const a = alphaOf(b, t, C.delay || 0, 1); if (a <= 0) continue;
          const P = C.P || anchor(C.tk, C.dz ?? .35);
          callout(g, iso, P, C.rows, { a, up: C.up, dx: C.dx, dir: C.dir, border: C.border, minW: C.minW });
        }
        for (const K of b.cards || []) {
          const a = alphaOf(b, t, K.delay || 0, .8); if (a <= 0) continue;
          card(g, K.x, K.y, K.rows, { a, align: K.align, valign: K.valign, border: K.border, chip: K.chip, pad: K.pad, center: K.center, minW: K.minW });
        }
        if (b.ring) { const a = alphaOf(b, t, b.ring.delay || 0, .8); if (a > 0) ringTag(g, iso, anchor(b.ring.tk, -.4), b.ring.r || 120, a, t, b.ring.tag, b.ring.col); }
        if (b.draw) { const a = alphaOf(b, t, 0, .8); if (a > 0) b.draw(g, iso, a, t, b); }
      }
      base.over && base.over(g, iso);
    },
  };
}

export function ringTag(g, iso, P, r, a, t, tag, col = COL.ink) {
  if (a <= 0) return; const [x, y] = iso.P(...P);
  g.save(); g.globalAlpha = clamp(a * 2); g.strokeStyle = col; g.lineWidth = 3.5; g.setLineDash([r * .3, r * .18]); g.lineDashOffset = -t * r * .5;
  g.beginPath(); g.ellipse(x, y, r * eo(a), r * .58 * eo(a), 0, 0, TAU); g.stroke(); g.setLineDash([]); g.restore();
  if (tag && a > .4) { const qx = x - r * .85, qy = y + r * .5; card(g, qx, qy, [[T(tag, 32, 700, col)]], { a: seg(a, .4, 1), align: 'right', valign: 'top', border: col, pad: 12 }); }
}

// ---------- panels ----------
export function panel(g, x, y, w, h, a, title) {
  if (a <= 0) return;
  const wipe = ss(seg(a, 0, .6));
  g.save(); g.beginPath(); g.rect(x - 14, y - 14, (w + 34) * wipe, h + 34); g.clip();
  g.fillStyle = 'rgba(43,36,33,.13)'; rr(g, x + 7, y + 9, w, h, 16); g.fill();
  g.fillStyle = COL.paper; rr(g, x, y, w, h, 16); g.fill(); g.lineWidth = 2.5; g.strokeStyle = COL.ink; rr(g, x, y, w, h, 16); g.stroke();
  if (title) txt(g, title, x + 26, y + 52, { size: 34, w: 700, halo: false, reg: a > .99 });
  g.restore();
}
// an isometric column (bar) of value v; s px per unit; returns top y
export function isoBar(g, x, y, v, s, col, o = {}) {
  const t3 = tri(col), w = o.w || 46, d = o.d || 30, h = v * s * (o.grow ?? 1);
  const P = (X, Y, Z) => [x + (X - Y) * C30, y + (X + Y) * S30 - Z];
  const f = (pts, c) => { g.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = c; g.fill(); };
  g.save();
  if (o.ghost) { g.globalAlpha = .9; g.setLineDash([7, 6]); g.strokeStyle = col; g.lineWidth = 2.5; const pts = [[0, d, 0], [w, d, 0], [w, d, h], [w, 0, h], [0, 0, h], [0, d, h]]; g.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.stroke(); g.setLineDash([]); }
  else { f([[0, d, 0], [w, d, 0], [w, d, h], [0, d, h]], t3[1]); f([[w, 0, 0], [w, d, 0], [w, d, h], [w, 0, h]], t3[2]); f([[0, 0, h], [w, 0, h], [w, d, h], [0, d, h]], t3[0]); }
  g.restore();
  const top = P(w / 2, d / 2, h);
  if (o.value && (o.grow ?? 1) > .3) txt(g, o.value, top[0], top[1] - 18, { size: o.vs || 40, w: 700, align: 'center', color: o.vc || COL.ink });
  if (o.label) { const b = P(w / 2, d, 0); (Array.isArray(o.label) ? o.label : [o.label]).forEach((l, i) => txt(g, l, b[0], b[1] + 36 + i * 30, { size: i ? 22 : 26, w: i ? 500 : 700, align: 'center', color: i ? COL.soft : COL.ink })); }
  return top[1];
}

// ---------- dominoes ----------
// path from building a to building b through the river (lane = y offset)
function hopPath(a, b, lane = 0) {
  const A = COMP[a], B = COMP[b], ry = 4 + lane;
  const pts = [[A.x, A.y], [A.x, ry], [B.x, ry], [B.x, B.y]];
  return pts;
}
export function tilesOf(a, b, lane = 0, gap = .95) {
  const P = hopPath(a, b, lane), out = [];
  let acc = 0;
  for (let i = 1; i < P.length; i++) {
    const [x0, y0] = P[i - 1], [x1, y1] = P[i], L = Math.hypot(x1 - x0, y1 - y0); if (L < 1e-6) continue;
    const dx = (x1 - x0) / L, dy = (y1 - y0) / L;
    for (let s = (i === 1 ? 1.5 : gap * .5); s < L - (i === P.length - 1 ? 1.5 : 0); s += gap) {
      const x = x0 + dx * s, y = y0 + dy * s; out.push({ x, y, dx, dy });
    }
  }
  return out;
}
// one tile standing at (x,y,z), falling toward (dx,dy) by angle th (0..~1.25)
export function tile(iso, x, y, z, dx, dy, th, col, sc = 1) {
  const w = .62 * sc, d = .16 * sc, H = 1.0 * sc;
  const px = -dy, py = dx;               // across the path
  const c = Math.cos(th), s = Math.sin(th);
  const corner = (u, v, h) => {          // u along path (0..d), v across (-w/2..w/2), h up
    const uu = d + (u - d) * c + h * s, hh = -(u - d) * s + h * c;
    return [x + dx * (uu - d / 2) + px * v, y + dy * (uu - d / 2) + py * v, z + hh];
  };
  const C = [[0, -w / 2, 0], [d, -w / 2, 0], [d, w / 2, 0], [0, w / 2, 0], [0, -w / 2, H], [d, -w / 2, H], [d, w / 2, H], [0, w / 2, H]].map(q => corner(...q));
  const faces = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]];
  const cx = C.reduce((a, p) => a + p[0], 0) / 8, cy = C.reduce((a, p) => a + p[1], 0) / 8, cz = C.reduce((a, p) => a + p[2], 0) / 8;
  const t3 = tri(col);
  iso.add(cx + cy + cz + 2, () => {
    for (const f of faces) {
      const pts = f.map(i => C[i]);
      const m = pts.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]);
      iso.face3(pts, t3, { out: [m[0] - cx, m[1] - cy, m[2] - cz] });
    }
    // the pips: a dark line across the face
  }, 1);
}
// hops: [{a, b, t0, lane, dt}] ; returns hit times per hop (when the last tile falls)
export function dominoes(iso, t, hops, o = {}) {
  for (const h of hops) {
    const tl = h.tiles || (h.tiles = tilesOf(h.a, h.b, h.lane || 0));
    const n = tl.length;
    tl.forEach((p, i) => {
      // accelerate: each tile falls a bit sooner than the one before
      const ti = h.t0 + (h.dt || .16) * i * Math.pow(.97, i);
      const f = clamp((t - ti) / .32), th = 1.28 * f * f;
      const gone = h.tEnd ? ss(seg(t, h.tEnd, h.tEnd + .6)) : 0; if (gone >= 1) return;
      const stand = h.tUp ? 1 - ss(seg(t, h.tUp + i * .02, h.tUp + .5 + i * .02)) : 1;
      const col = f > .95 ? hex(mix('#EDE3D0', COL.shock, .55 * (1 - (h.tUp ? seg(t, h.tUp, h.tUp + .4) : 0)))) : '#F4ECDD';
      if (t < (h.tShow ?? h.t0 - 1.5)) return;
      tile(iso, p.x, p.y, topAt(p.x), p.dx, p.dy, th * stand, col, 1.35 * (1 - gone));
    });
  }
}
export function hitTime(h) { const tl = h.tiles || (h.tiles = tilesOf(h.a, h.b, h.lane || 0)), n = tl.length; return h.t0 + (h.dt || .16) * (n - 1) * Math.pow(.97, n - 1) + .32; }
