// ภาพรวมหุ้นอเมริกา 2026: body film. One analyst's sheet of cream paper; every chapter is one cell on it.
// A chapter = a list of marks (each drawn in pencil over [t0, t1], keyed to the spoken phrase) + camera keys.
// Cells of earlier chapters stay on the paper, finished, so the camera can travel across the whole year.
import * as E from './engine.js';
import { P, W, H } from './engine.js';
import { clamp, lerp, seg, eio, eo, ss, vnoise } from './lib.js';
import { CHAPTERS, CELLS } from './chapters.js';

export const BEATS = [];
let CUR = null, DONE = [], TOTAL = 0;
const TX = [];

function mkCtx(data, segm, ch, warn) {
  const hay = (segm.text || '').replace(/\s+/g, '');
  const K = (needle, from = 0) => {
    const v = window.LF.at(segm, needle, from);
    if (v !== null) return v;
    if (warn) { const msg = `ch${ch}: phrase not found "${needle}"`; window.CUEWARN.push(msg); console.warn('[CUEWARN] ' + msg); }
    const i = hay.indexOf(needle.replace(/\s+/g, ''));
    return i >= 0 ? segm.total * i / Math.max(1, hay.length) : from;
  };
  const N = (fid, i) => {
    const f = data.facts[fid];
    if (!f || f.numbers[i] === undefined) {
      if (warn) { const msg = `ch${ch}: missing number ${fid}[${i}]`; window.CUEWARN.push(msg); console.warn('[CUEWARN] ' + msg); }
      return '?';
    }
    return f.numbers[i];
  };
  return { K, N, total: segm.total, n: ch };
}

export async function init(g, data, timings, ch) {
  window.CUEWARN = [];
  const segm = timings.segments['ch' + ch];
  TOTAL = segm.total;
  CUR = CHAPTERS[ch](mkCtx(data, segm, ch, true));
  CUR.n = ch; prep(CUR);
  DONE = [];
  for (let k = 1; k < ch; k++) {                       // earlier cells, finished, on the same sheet
    const s = timings.segments['ch' + k];
    if (!s || !CHAPTERS[k]) continue;
    const c = CHAPTERS[k](mkCtx(data, s, k, false)); c.n = k; c.end = s.total; prep(c); DONE.push(c);
  }
  BEATS.length = 0;
  BEATS.push(...[...new Set(CUR.cam.map(k => +k.t.toFixed(2)).concat(CUR.marks.filter(m => m.beat).map(m => +m.t0.toFixed(2))))].sort((a, b) => a - b));
}
function prep(c) {
  c.marks.sort((a, b) => (a.z || 0) - (b.z || 0) || a.t0 - b.t0);
  c.pen = c.marks.filter(m => m.pen).sort((a, b) => a.t0 - b.t0);
  c.cam.sort((a, b) => a.t - b.t);
}

// ---------- camera: hold, then ease into each key over its d seconds; slow drift while holding ----------
// long trips across the sheet pull back on the way (the sheet stays readable instead of smearing past)
function mixPose(a, b, f) {
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  let zoom = Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), f));
  if (dist > 1400) { const zm = Math.max(.3, Math.min(.6, 1900 / dist)); zoom = Math.exp(lerp(Math.log(zoom), Math.log(Math.min(zoom, zm)), Math.sin(f * Math.PI))); }
  return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), zoom, roll: lerp(a.roll || 0, b.roll || 0, f) };
}
function camAt(c, t) {
  const keys = c.cam;
  let pose = keys[0].p;
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i], d = k.d ?? 1.3;
    if (t >= k.t) { pose = k.p; continue; }
    if (t > k.t - d) pose = mixPose(pose, k.p, eio(seg(t, k.t - d, k.t)));
    break;
  }
  const o = CELLS[c.n];
  const drift = 1 + .012 * Math.sin(t * .21) , dx = (vnoise(t * .13) - .5) * 6, dy = (vnoise(t * .11 + 9) - .5) * 5;
  return { x: o.x + pose.x + dx / pose.zoom, y: o.y + pose.y + dy / pose.zoom, zoom: pose.zoom * drift, roll: (pose.roll || 0) * Math.PI / 180, sx: 0, sy: 0 };
}

// ---------- drawing ----------
function drawCell(g, c, t, tips) {
  const o = CELLS[c.n];
  g.save(); g.translate(o.x, o.y);
  for (const m of c.marks) {
    if (t < m.t0) continue;
    const u = m.t1 > m.t0 ? clamp((t - m.t0) / (m.t1 - m.t0)) : 1;
    g.save(); const tip = m.draw(g, u, t); g.restore();
    if (tips && tip) tips.set(m, [tip[0] + o.x, tip[1] + o.y]);
  }
  g.restore();
}
function cellVisible(c, cam) {
  const [x0, y0, x1, y1] = E.viewRect(cam, 0), o = CELLS[c.n];
  return !(o.x + 1150 < x0 || o.x - 1150 > x1 || o.y + 760 < y0 || o.y - 760 > y1);
}

// the red–blue pencil: draws the active mark, travels (lifted) between marks, rests on long pauses
function pencil(g, c, t, tips, cam) {
  const pm = c.pen; if (!pm.length) return;
  const w2 = p => { const o = CELLS[c.n]; return E.w2s(cam, p[0] + o.x, p[1] + o.y); };
  const tipOf = m => tips.get(m) ? E.w2s(cam, ...tips.get(m)) : w2(m.p0);
  const flipOf = m => (m.pen === 'red' ? 1 : 0);
  let tip, lift = .05, flip = 0, alpha = 1;
  let act = null; for (const m of pm) if (t >= m.t0 && t < m.t1) act = m;
  const prev = [...pm].reverse().find(m => m.t1 <= t), next = pm.find(m => m.t0 > t);
  if (act) { tip = tipOf(act); flip = flipOf(act); lift = .04 + .03 * Math.abs(Math.sin(t * 29)); }
  else if (!prev) {                                    // enters from the lower right before its first mark
    const n0 = w2(next.p0), f = eo(seg(t, next.t0 - 1.1, next.t0));
    tip = [lerp(W + 260, n0[0], f), lerp(H + 160, n0[1], f)]; lift = lerp(.6, .05, f); flip = flipOf(next);
    if (f <= 0) return;
  } else {
    const a = tipOf(prev);
    if (!next) {                                       // rests, then leaves the paper
      const f = ei2(seg(t, prev.t1 + 1.6, prev.t1 + 2.8));
      tip = [lerp(a[0] + 40, W + 300, f), lerp(a[1] + 30, H + 200, f)]; lift = .25 + f * .4; flip = flipOf(prev);
      if (f >= 1) return;
    } else {
      const b = w2(next.p0), gap = next.t0 - prev.t1;
      if (gap > 4) {                                   // long pause: the pencil leaves the chart, comes back for the next mark
        const off = [W + 220, H * .78];
        const fo = eio(seg(t, prev.t1 + .3, prev.t1 + 1.2)), fi = eio(seg(t, next.t0 - 1.2, next.t0));
        if (fi <= 0) { tip = [lerp(a[0], off[0], fo), lerp(a[1], off[1], fo)]; lift = .08 + .4 * fo; flip = flipOf(prev); if (fo >= 1) return; }
        else { tip = [lerp(off[0], b[0], fi), lerp(off[1], b[1], fi)]; lift = .48 - .4 * fi; flip = flipOf(next); }
      } else {
        const f = eio(seg(t, prev.t1, next.t0));
        tip = [lerp(a[0], b[0], f), lerp(a[1], b[1], f) - Math.sin(f * Math.PI) * 40];
        lift = .08 + .32 * Math.sin(f * Math.PI);
        flip = lerp(flipOf(prev), flipOf(next), ss(seg(f, .2, .8)));
      }
    }
  }
  E.drawPencil(g, { tip, s: clamp(cam.zoom * .72, .55, 1.05), lift, flip, alpha });
}
const ei2 = x => x * x * x;

export function frame(g, t) {
  TX.length = 0;
  const cam = camAt(CUR, t);
  E.drawPaper(g, cam, { dots: .55 });
  E.applyCam(g, cam);
  for (const c of DONE) if (cellVisible(c, cam)) drawCell(g, c, 1e6, null);
  const tips = new Map();
  drawCell(g, CUR, t, tips);
  g.setTransform(1, 0, 0, 1, 0, 0);
  pencil(g, CUR, t, tips, cam);
  // text on screen this frame (for the long-form text checks)
  for (const m of CUR.marks) if (m.text && t >= m.t0) TX.push(m.text);
}
export function texts() { return TX.slice(); }
