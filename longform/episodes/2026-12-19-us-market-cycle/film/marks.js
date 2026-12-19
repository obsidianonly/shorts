// Marks: the few things a pencil can put on the sheet. Each returns a mark {t0, t1, draw(g, u, t) -> tip, pen, p0}.
// Coordinates are local to the chapter's cell. Thai text is written in Mitr, digits and Latin in Caveat (hand)
// or IBM Plex Mono (set type).
import * as E from './engine.js';
import { P } from './engine.js';
import { clamp, lerp, seg, eo, eio, hash } from './lib.js';

export const TH = s => /[\u0E00-\u0E7F]/.test(s);
export const INK = P.ink, SOFT = P.inkSoft, BLUE = P.blue, RED = P.red;
// return → colour: gains blue, losses red (RdBu), never paler than a light tint
export function retColor(v, half = 45, a = 1) {
  const u = -Math.sign(v || 1e-9) * Math.min(1.12, .3 + .7 * Math.abs(v) / half);
  return E.rgb(E.rampRGB(u), a);
}
const fv = (v, t) => (typeof v === 'function' ? v(t) : v);
const handFont = (s, o) => o.font || (TH(s) ? 'Mitr' : 'Caveat');
const handWeight = (s, o) => o.weight || (TH(s) ? 500 : 600);

export function sheet() {
  const marks = [];
  const add = m => { m.t1 = m.t1 ?? m.t0; marks.push(m); return m; };
  const S = { marks, add };

  // pencil polyline (pts may be a function of t)
  S.line = (pts, t0, dur = 1, o = {}) => {
    const p = fv(pts, t0);
    return add({ t0, t1: t0 + dur, pen: o.pen === undefined ? (o.color === RED ? 'red' : 'blue') : o.pen, p0: p[0], beat: o.beat,
      draw: (g, u, t) => E.pencilStroke(g, fv(pts, t), { color: o.color || P.graphite, width: o.width || 2.4, progress: o.ease === false ? u : eio(u) * .15 + u * .85, seed: o.seed || 3, wobble: o.wobble ?? .5, passes: o.passes || 2, alpha: o.alpha ?? .92 }) });
  };
  // dashed pencil polyline
  S.dash = (pts, t0, dur = .8, o = {}) => {
    const p = fv(pts, t0);
    return add({ t0, t1: t0 + dur, pen: o.pen === undefined ? (o.color === RED ? 'red' : 'blue') : o.pen, p0: p[0],
      draw: (g, u, t) => dashLine(g, fv(pts, t), { progress: u, color: o.color || SOFT, width: o.width || 1.8, dash: o.dash || 10, gap: o.gap || 8, alpha: o.alpha ?? .9 }) });
  };
  // line with an arrow head
  S.arrow = (pts, t0, dur = .8, o = {}) => {
    const m = S.line(pts, t0, dur * .8, o);
    const head = t => { const q = fv(pts, t), b = q[q.length - 1], a = q[q.length - 2], an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = o.head || 18;
      return [[b[0] - Math.cos(an - .45) * L, b[1] - Math.sin(an - .45) * L], b, [b[0] - Math.cos(an + .45) * L, b[1] - Math.sin(an + .45) * L]]; };
    add({ t0: t0 + dur * .8, t1: t0 + dur, pen: m.pen, p0: head(t0)[0],
      draw: (g, u, t) => E.pencilStroke(g, head(t), { color: o.color || P.graphite, width: o.width || 2.4, progress: u, seed: 9, passes: 2, wobble: .3 }) });
    return m;
  };
  // handwriting, revealed left to right
  S.hand = (text, x, y, t0, o = {}) => {
    const dur = o.dur ?? Math.max(.45, Math.min(2.2, [...text].length * (TH(text) ? .05 : .08)));
    const col = o.color || BLUE, size = o.size || 34, align = o.align || 'left';
    return add({ t0, t1: t0 + dur, text, pen: o.pen === undefined ? (col === RED ? 'red' : 'blue') : o.pen, p0: [align === 'right' ? fv(x, t0) - text.length * size * .4 : align === 'center' ? fv(x, t0) - text.length * size * .2 : fv(x, t0), fv(y, t0) - size * .3],
      draw: (g, u, t) => E.handText(g, text, fv(x, t), fv(y, t), { size, color: col, progress: u, align, font: handFont(text, o), weight: handWeight(text, o), zoom: o.zoom || 1.6, alpha: o.alpha ?? 1 }).tip });
  };
  // printed type (ticks, sources, small labels): fades in letter by letter, no pencil
  S.type = (text, x, y, t0, o = {}) => add({ t0, t1: t0 + (o.dur ?? .5), text, pen: null, p0: [fv(x, t0), fv(y, t0)],
    draw: (g, u, t) => { E.setType(g, text, fv(x, t), fv(y, t), { size: o.size || 19, color: o.color || SOFT, align: o.align || 'left', progress: u,
      font: o.font || (TH(text) ? 'Mitr' : 'IBM Plex Mono'), weight: o.weight || (TH(text) ? 500 : 400), alpha: o.alpha ?? 1 }); return null; } });
  // a data dot (pops + ripples when it lands)
  S.dot = (x, y, t0, o = {}) => { const at = t => (y == null ? fv(x, t) : [fv(x, t), fv(y, t)]); return add({ t0: t0 - .18, t1: t0 + .05, pen: o.pen === undefined ? 'blue' : o.pen, p0: at(t0), beat: o.beat,
    draw: (g, u, t) => { const [X, Y] = at(t); E.dataDot(g, X, Y, o.r || 9, o.fill || INK, { fresh: t - t0, ring: o.ring || INK, ripple: 1 }); return [X, Y]; } }); };
  // a bar that grows from its base; dir 'h' grows x0 -> x1, 'v' grows y0 (base) -> y1
  S.bar = (x0, y0, x1, y1, t0, dur = .9, o = {}) => add({ t0, t1: t0 + dur, pen: o.pen === undefined ? 'blue' : o.pen, p0: [fv(x0, t0), fv(y0, t0)], beat: o.beat,
    draw: (g, u, t) => {
      const X0 = fv(x0, t), Y0 = fv(y0, t), X1 = fv(x1, t), Y1 = fv(y1, t), f = eo(u);
      const h = (o.dir || 'h') === 'h';
      const xa = X0, xb = h ? lerp(X0, X1, f) : X1, ya = h ? Y0 : Y0, yb = h ? Y1 : lerp(Y0, Y1, f);
      const rx = Math.min(xa, xb), ry = Math.min(ya, yb), rw = Math.abs(xb - xa), rh = Math.abs(yb - ya);
      if (o.ghost) {
        dashRect(g, rx, ry, rw, rh, { color: o.fill || RED, progress: 1, width: 1.8 });
      } else {
        g.save(); g.fillStyle = o.fill || BLUE; g.globalAlpha = o.alpha ?? 1; g.fillRect(rx, ry, rw, rh);
        g.beginPath(); g.rect(rx, ry, rw, rh); g.clip(); g.strokeStyle = 'rgba(40,30,20,.13)'; g.lineWidth = 1;
        for (let x = rx - rh; x < rx + rw; x += 8) { g.globalAlpha = .55 + .45 * hash(x); g.beginPath(); g.moveTo(x, ry + rh); g.lineTo(x + rh, ry); g.stroke(); }
        g.restore();
        E.pencilStroke(g, [[rx, ry], [rx + rw, ry], [rx + rw, ry + rh], [rx, ry + rh], [rx, ry]], { color: INK, width: 1.5, progress: clamp(u * 1.4 - .4), passes: 1, wobble: .3, seed: 5 });
      }
      return h ? [xb, (ya + yb) / 2] : [(xa + xb) / 2, yb];
    } });
  // hand-drawn ring around a point
  S.ring = (x, y, r, t0, dur = .55, o = {}) => add({ t0, t1: t0 + dur, pen: o.pen === undefined ? (o.color === RED ? 'red' : 'blue') : o.pen, p0: [fv(x, t0) + r * .9, fv(y, t0) - r * .7], beat: o.beat,
    draw: (g, u, t) => E.pencilStroke(g, E.ringPath(fv(x, t), fv(y, t), r, o.seed || 2), { color: o.color || RED, width: o.width || 2.2, progress: u, passes: 2, wobble: .4 }) });
  // curved leader from a (text) to b (mark)
  S.leader = (a, b, t0, dur = .4, o = {}) => add({ t0, t1: t0 + dur, pen: o.pen === undefined ? (o.color === RED ? 'red' : 'blue') : o.pen, p0: fv(a, t0),
    draw: (g, u, t) => E.leader(g, fv(a, t), fv(b, t), { color: o.color || BLUE, progress: u, bend: o.bend ?? .22 }) });
  // pinned paper note (drops onto the sheet; no pencil)
  S.paperNote = (x, y, w, h, t0, o = {}) => add({ t0, t1: t0 + .35, pen: null, p0: [x, y],
    draw: (g, u) => {
      const f = eo(u), dy = (1 - f) * -18, rot = (o.rot ?? -1.2) * Math.PI / 180;
      g.save(); g.translate(x + w / 2, y + h / 2 + dy); g.rotate(rot); g.globalAlpha = f;
      g.fillStyle = 'rgba(70,50,30,.16)'; g.fillRect(-w / 2 + 6, -h / 2 + 8, w, h);
      g.fillStyle = o.fill || '#FBF7E9'; g.fillRect(-w / 2, -h / 2, w, h);
      g.strokeStyle = 'rgba(60,50,40,.25)'; g.lineWidth = 1; g.strokeRect(-w / 2, -h / 2, w, h);
      g.fillStyle = o.pin || RED; g.beginPath(); g.arc(0, -h / 2 + 12, 6, 0, Math.PI * 2); g.fill();
      g.restore(); return null;
    } });
  // dashed empty cell (the next question)
  S.cell = (x0, y0, x1, y1, t0, dur = 1, o = {}) => add({ t0, t1: t0 + dur, pen: o.pen === undefined ? 'red' : o.pen, p0: [x0, y0],
    draw: (g, u) => { E.dashedCell(g, x0, y0, x1, y1, { progress: u, color: o.color || RED }); const per = 2 * (x1 - x0 + y1 - y0), d = u * per;
      return d < x1 - x0 ? [x0 + d, y0] : d < x1 - x0 + y1 - y0 ? [x1, y0 + d - (x1 - x0)] : d < 2 * (x1 - x0) + y1 - y0 ? [x1 - (d - (x1 - x0) - (y1 - y0)), y1] : [x0, y1 - (d - 2 * (x1 - x0) - (y1 - y0))]; } });
  // shaded band (fades in, no pencil)
  S.band = (x0, y0, x1, y1, t0, o = {}) => add({ t0, t1: t0 + (o.dur ?? .6), pen: null, z: -1, p0: [fv(x0, t0), fv(y0, t0)],
    draw: (g, u, t) => { const X0 = fv(x0, t), Y0 = fv(y0, t), X1 = fv(x1, t), Y1 = fv(y1, t); g.save(); g.globalAlpha = u * (o.alpha ?? .35); g.fillStyle = o.fill || '#F4A582';
      g.fillRect(Math.min(X0, X1), Math.min(Y0, Y1), Math.abs(X1 - X0), Math.abs(Y1 - Y0)); g.restore(); return null; } });
  // anything else
  S.custom = (t0, dur, draw, o = {}) => add({ t0, t1: t0 + dur, pen: o.pen ?? null, p0: o.p0 || [0, 0], text: o.text, beat: o.beat, draw });
  // a chapter header: number in set type, title in hand, a rule
  S.header = (n, title, x, y, t0) => {
    S.type(String(n).padStart(2, '0'), x, y, t0, { size: 26, color: RED, weight: 500 });
    S.hand(title, x + 56, y + 2, t0 + .15, { size: 44, color: INK, pen: 'blue', dur: 1.3 });
    S.line([[x, y + 22], [x + 56 + title.length * 22, y + 22]], t0 + 1.4, .5, { color: INK, width: 1.4, passes: 1 });
  };
  // hand label of a number (Caveat) with an optional Thai caption under it
  S.num = (txt, x, y, t0, o = {}) => {
    const m = S.hand(txt, x, y, t0, { size: o.size || 46, color: o.color || BLUE, align: o.align, dur: o.dur });
    if (o.cap) S.type(o.cap, x, y + (o.capDy || 30), t0 + .25, { size: o.capSize || 21, color: o.capColor || SOFT, align: o.align });
    return m;
  };
  return S;
}

// dashed polyline with progress
export function dashLine(g, pts, o = {}) {
  const { progress = 1, color = SOFT, width = 1.8, dash = 10, gap = 8, alpha = .9 } = o;
  if (progress <= 0) return pts[0];
  const R = E.resample(pts, 1.5), end = R.total * clamp(progress);
  g.save(); g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round';
  let tip = pts[0];
  for (let i = 1; i < R.pts.length; i++) {
    if (R.len[i] > end) break;
    tip = R.pts[i];
    if ((R.len[i] % (dash + gap)) < dash) { g.globalAlpha = alpha * (1 - .35 * hash(i)); g.beginPath(); g.moveTo(...R.pts[i - 1]); g.lineTo(...R.pts[i]); g.stroke(); }
  }
  g.restore(); return tip;
}
function dashRect(g, x, y, w, h, o) { dashLine(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], o); }
