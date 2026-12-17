// Body film of "โดมิโนดอกเบี้ย Fed" in the Isometric Infographic style (re-cut). Canvas 2D, true isometric.
// The camera is a world centre + a log-interpolated zoom k (px per unit); the projection never changes.
// Each chapter (chapters.js) gives camera keys, domino waves, station state, 3D props and screen marks, every time keyed
// to the phrase that introduces it (K(say)). Numbers on screen come from data.json via N(fact, i).
import { Iso, tri, clamp, lerp, eo, eio, back, seg, TAU, mix, hex } from './engine.js';
import { drawWorld, DOMS, RANGE, COL } from './world.js';
import { CHAPTERS } from './chapters.js';

export const W = 1920, H = 1080, INK = COL.ink;
export const S = { t: 0, tx: [], iso: null, ch: 1 };
export const prog = (t, t0, d) => clamp((t - t0) / d);
export const REST = 1.05;   // a fallen domino's lean (rad)

// ---------------- camera ----------------
let KEYS = [], CH = null;
function camAt(t) {
  let i = 0; while (i < KEYS.length - 1 && t >= KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  if (a === b || t <= a.t) { const c = 1 + Math.min(.06, Math.max(0, t - a.t) * .004); return { x: a.x, y: a.y, z: a.z || 0, k: a.k * c }; }
  // hold until b.t - b.d, then move over b.d seconds (default 2.4)
  const d = b.d || 2.4, u = eio(clamp((t - (b.t - d)) / d));
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z || 0, b.z || 0, u), k: Math.exp(lerp(Math.log(a.k), Math.log(b.k), u)) * (1 + Math.min(.06, Math.max(0, t - a.t) * .004) * (1 - u)) };
}

// ---------------- screen-space infographic layer (Thai) ----------------
export function tx(g, s, x, y, o = {}) {
  if (!s) return 0; const a = o.a ?? 1; if (a <= 0) return 0;
  g.save(); g.globalAlpha *= a; g.font = `${o.w || 500} ${o.size || 28}px Mitr`; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  if (o.halo !== false) { g.lineJoin = 'round'; g.strokeStyle = o.haloCol || 'rgba(244,246,247,.94)'; g.lineWidth = o.hw || 8; g.strokeText(s, x, y); }
  g.fillStyle = o.col || INK; g.fillText(s, x, y); const w = g.measureText(s).width; g.restore();
  if (a > .5) S.tx.push(s); return w;
}
// label pin: dot on the object -> leader -> rule -> title / big number / note. a = reveal 0..1
export function pin(g, p, o = {}) {
  const a = o.a ?? 1; if (a <= 0) return; const [ax, ay] = p, up = o.up ?? 120, dir = o.dir ?? 1, len = o.len ?? 50;
  const s1 = eo(seg(a, 0, .18)), s2 = eo(seg(a, .12, .42)), s3 = eo(seg(a, .36, .55)), s4 = seg(a, .45, 1);
  g.save(); g.globalAlpha = o.fade ?? 1; g.strokeStyle = INK; g.lineWidth = 2; g.lineCap = 'round';
  if (s2 > 0) { g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, ay - up * s2); if (s3 > 0) g.lineTo(ax + dir * len * s3, ay - up); g.stroke(); }
  const R = 7 * back(s1, 2.2); g.beginPath(); g.arc(ax, ay, Math.max(0, R), 0, TAU); g.fillStyle = '#FBFAF6'; g.fill(); g.stroke();
  g.beginPath(); g.arc(ax, ay, Math.max(0, R * .42), 0, TAU); g.fillStyle = o.dot || INK; g.fill();
  if (s4 > 0) {
    const x = ax + dir * (len + 12), y = ay - up, al = dir > 0 ? 'left' : 'right';
    g.beginPath(); const wv = 1100 * eo(s4); if (dir > 0) g.rect(x - 6, y - 60, wv, 220); else g.rect(x + 6 - wv, y - 60, wv, 220); g.clip();
    tx(g, o.title, x, y - 10, { size: o.ts || 27, align: al, col: o.tcol || INK });
    let yy = y + 2;
    if (o.num) { yy += (o.ns || 50); tx(g, o.num, x, yy, { size: o.ns || 50, w: 700, align: al, col: o.col || INK }); }
    if (o.sub) { yy += 34; tx(g, o.sub, x, yy, { size: 23, align: al, col: '#5B5666' }); }
  }
  g.restore();
}
// a pale map-label card (screen space)
export function card(g, x, y, w, h, a = 1) {
  if (a <= 0) return; const s = back(clamp(a * 1.4), 1.4);
  g.save(); g.globalAlpha *= clamp(a * 2); g.translate(x + w / 2, y + h / 2); g.scale(s, s); g.translate(-w / 2, -h / 2);
  g.fillStyle = 'rgba(38,35,46,.12)'; rr(g, 6, 9, w, h, 12); g.fill();
  g.fillStyle = '#FBFAF6'; rr(g, 0, 0, w, h, 12); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.restore();
}
export function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// a dashed ink route drawn ahead of something moving (screen pts, fraction a)
export function dashTo(g, pts, a, col = INK) {
  if (a <= 0) return; let L = 0; const d = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(l); L += l; }
  let rem = L * clamp(a); g.save(); g.strokeStyle = col; g.lineWidth = 2.5; g.setLineDash([10, 7]); g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / d[i - 1]); g.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)); rem -= d[i - 1]; }
  g.stroke(); g.restore();
}

// ---------------- story state ----------------
// fallen[r] at the chapter's start; waves: {r, t0, dir: 1 fall / -1 rise, dt}
function baseState(ch) {
  const fallen = [ch >= 2 && ch <= 5, ch >= 3 && ch <= 5, ch >= 4 && ch <= 5];
  const waves = [];
  const st = {
    fed: { dim: 0, valve: 0 }, homes: { dim: 0, sale: 0, lock: 0 }, shops: [0, 0, 0], tech: { dim: 0 }, bank: { dim: 0 },
    svb: { dim: 0, cut: 0, closed: 0, bondCol: null }, bigFall: ch === 5 ? -1 : null, bigRise: null,
    waves, fallen,
    tip(i, t) {
      const D = DOMS[i], r = D.r, j = i - RANGE[r][0];
      let a = fallen[r] ? REST : 0;
      for (const w of waves) if (w.r === r) {
        const ti = w.t0 + j * (w.dt || .14);
        if (w.dir > 0 && t >= ti) a = REST * Math.pow(clamp((t - ti) / .3), 2);
        if (w.dir < 0 && t >= ti) a = REST * (1 - eo(clamp((t - ti) / .45)));
      }
      return a;
    },
    domCol: (i, a) => a > .02 ? hex(mix(COL.slate, COL.red, clamp(a / REST))) : COL.slate,
    bigTip(t) {
      if (st.bigFall === -1) return st.bigRise != null ? 1.5 * (1 - eo(clamp((t - st.bigRise) / .6))) : 1.5;
      return st.bigFall != null && t >= st.bigFall ? 1.5 * Math.pow(clamp((t - st.bigFall) / .55), 2) : 0;
    },
    props: null,
  };
  return st;
}
export const wave = (st, r, t0, dir = 1, dt = .14) => { st.waves.push({ r, t0, dir, dt }); return t0 + (RANGE[r][1] - RANGE[r][0]) * dt + .3; };

// ---------------- frame ----------------
let BGC = null;
function background(g) {
  if (!BGC) { BGC = document.createElement('canvas'); BGC.width = W; BGC.height = H; const b = BGC.getContext('2d');
    const gr = b.createRadialGradient(W / 2, H * .45, 200, W / 2, H / 2, 1250); gr.addColorStop(0, '#F1F4F6'); gr.addColorStop(1, '#DCE3E8'); b.fillStyle = gr; b.fillRect(0, 0, W, H); }
  g.drawImage(BGC, 0, 0);
}
function lattice(g, iso) {   // faint isometric dot lattice on the ground plane, tied to the camera
  const k = iso.cam.k; if (k > 30) return; const sp = k < 9 ? 8 : 4;
  g.fillStyle = 'rgba(80,90,110,.16)';
  const c = iso.cam, R = Math.ceil(1500 / k / sp) * sp, x0 = Math.floor((c.x - R) / sp) * sp, y0 = Math.floor((c.y - R) / sp) * sp;
  for (let x = x0; x < c.x + R; x += sp) for (let y = y0; y < c.y + R; y += sp) {
    if (x > -2 && x < 122 && y > -2 && y < 122) continue; const [sx, sy] = iso.P(x, y, -5.2); if (sx < -5 || sx > W + 5 || sy < -5 || sy > H + 5) continue; g.fillRect(sx - 1.2, sy - 1.2, 2.4, 2.4);
  }
}
function boardShadow(g, iso) {
  const P = [[0, 0], [120, 0], [120, 120], [0, 120]].map(([x, y]) => iso.P(x + 3, y + 3, -6.5));
  g.save(); g.filter = `blur(${Math.max(8, iso.cam.k * 3)}px)`; g.fillStyle = 'rgba(40,46,60,.22)'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.restore();
}
export const BEATS = [];
export async function init(g, data, seg, ch) {
  S.ch = ch; S.iso = new Iso(g, W, H);
  const WARN = (window.CUEWARN = window.CUEWARN || []);
  let cursor = 0;
  const K = (say, o = {}) => {
    let t = seg.ct ? LF.at(seg, say, o.from ?? cursor) : null;
    if (t === null) {
      if (seg.ct) { const w = `ch${ch}: spoken phrase not found: ${say}`; if (!WARN.includes(w)) { WARN.push(w); console.warn('[CUEWARN] ' + w); } }
      const all = (seg.subs || []).map(s => s.text).join('').replace(/\s/g, ''), k = all.indexOf(say.replace(/\s/g, ''));
      t = k >= 0 ? seg.total * k / Math.max(all.length, 1) : (o.fb ?? cursor + 2);
    }
    if (!o.keep) cursor = t;
    BEATS.push({ say, t: +t.toFixed(2) });
    return t;
  };
  const N = (fact, i = 0) => {
    const f = data.facts[fact];
    if (!f || f.numbers[i] === undefined) throw new Error(`data.json: no number ${i} in fact ${fact}`);
    return f.numbers[i];
  };
  const st = baseState(ch), keys = [], marks = [];
  const mark = (t0, t1, draw) => marks.push({ t0, t1, draw });
  CH = CHAPTERS[ch]({ K, N, DUR: seg.total, st, keys, mark, iso: S.iso }) || {};
  CH.st = st; CH.marks = marks; KEYS = keys.sort((a, b) => a.t - b.t);
}
export function frame(g, t) {
  S.t = t; S.tx.length = 0; const iso = S.iso;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  background(g);
  iso.cam = camAt(t);
  iso.desat = CH.desat ? CH.desat(t) : 0;
  lattice(g, iso); boardShadow(g, iso);
  drawWorld(iso, CH.st, t); iso.flush();
  for (const m of CH.marks) if (t >= m.t0 - .01 && (m.t1 == null || t < m.t1 + .45)) {
    const a = m.t1 == null ? 1 : 1 - prog(t, m.t1, .4); if (a <= 0) continue;
    g.save(); g.globalAlpha = a; m.draw(g, t, iso); g.restore();
  }
}
export const texts = () => S.tx.slice();
