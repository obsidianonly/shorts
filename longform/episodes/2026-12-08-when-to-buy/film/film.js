// Body film of "ซื้อหุ้นตอนไหนดีที่สุด?" (halftone-dossier): six chapters (?ch=N), each a run of cards on cream paper.
// A card appears through a halftone dot-wipe when its subject is spoken; its pieces pop in one per beat, each keyed to
// the phrase that introduces it (K(say): LF.at on the voice's per-character times, else the subtitle-cue estimate).
// Every number drawn comes from data.json via N(fact, i); the index charts are FRED daily closes (series.json).
import { S, INK, W, H, TAU, clamp, hash, buildPaper, paperOver, ground, chip, shakeOffset, font, measure } from './ht.js';
import { CH1, CH2, CH3 } from './ch123.js';
import { CH4, CH5, CH6 } from './ch456.js';

let DATA = null, SEG = null, CH = 1, TITLE = '', CARDS = [];
const CHAPTERS = { 1: CH1, 2: CH2, 3: CH3, 4: CH4, 5: CH5, 6: CH6 };

// ---------- data ----------
export function N(fact, i = 0) {
  const f = DATA.facts[fact];
  if (!f || f.numbers[i] === undefined) throw new Error(`data.json: no number ${i} in fact ${fact}`);
  return f.numbers[i];
}
const V = (fact, i = 0) => parseFloat(N(fact, i).replace(/[%,]/g, ''));

// ---------- cues (the pilot's mechanism) ----------
const WARN = (window.CUEWARN = window.CUEWARN || []);
let JOIN = null;
function joined() {
  if (JOIN) return JOIN;
  let str = '', tm = [];
  for (const c of SEG.subs) { const n = c.text.length; for (let k = 0; k < n; k++) tm.push(c.start + (c.end - c.start) * k / n); str += c.text; tm.push(c.end); str += ' '; }
  return (JOIN = { str: str.replace(/\s+/g, m => ' '.repeat(m.length)), tm });
}
function cueObj(kw, after = 0) {
  const { str, tm } = joined();
  const hay = str.replace(/\s/g, ''), idx = []; for (let i = 0; i < str.length; i++) if (!/\s/.test(str[i])) idx.push(i);
  const pin = kw.replace(/\s+/g, '');
  for (let k = hay.indexOf(pin); k >= 0; k = hay.indexOf(pin, k + 1)) if (tm[idx[k]] >= after - .5) return tm[idx[k]];
  const w = `ch${CH}: cue not found: ${kw} (after ${after.toFixed(1)})`; if (!WARN.includes(w)) { WARN.push(w); console.warn('[CUEWARN] ' + w); }
  return null;
}
function cue(kw, after = 0, fb, say) {
  if (SEG.ct) {
    const t = LF.at(SEG, say ?? kw, after);
    if (t !== null) return t;
    const w = `ch${CH}: spoken phrase not found: ${say ?? kw} (after ${after.toFixed(1)}); using the subtitle cue`;
    if (!WARN.includes(w)) { WARN.push(w); console.warn('[CUEWARN] ' + w); }
  }
  const t = cueObj(kw, after); return t !== null ? t : (fb ?? after + 1);
}

// ---------- init / frame ----------
export const BEATS = [];
export function init(g, data, seg, ch, series) {
  DATA = data; SEG = seg; CH = ch; TITLE = (seg.title || '').replace(/​/g, '');
  S.g = g; S.shakes.length = 0; buildPaper();
  let cursor = 0;
  const K = (say, o = {}) => {
    const t = cue(o.kw ?? say, o.from ?? cursor, o.fb, say);
    if (!o.keep) cursor = t;
    BEATS.push({ say, t: +t.toFixed(2) });
    return t;
  };
  CARDS = CHAPTERS[ch]({ K, N, V, DUR: seg.total, SR: series, TITLE, CH: ch }).sort((a, b) => a.t0 - b.t0);
  CARDS[0].t0 = 0;
  // reading rule: a card is not wiped away until the last item keyed before it has stood for 2.3 s; min 3 s per card
  const bt = BEATS.map(b => b.t).sort((a, b) => a - b);
  for (const c of CARDS.slice(1)) { const prev = bt.filter(x => x < c.t0 - .05).pop(); if (prev !== undefined) c.t0 = Math.max(c.t0, prev + 2.3); }
  for (let i = 1; i < CARDS.length; i++) CARDS[i].t0 = Math.max(CARDS[i].t0, CARDS[i - 1].t0 + 3);
}
const WIPE = .44;
function drawCard(c, t) {
  const g = S.g; S.night = !!c.night;
  g.save(); ground();
  // a slow push into every card
  const z = 1 + Math.min(.025, Math.max(0, t - c.t0) * .002);
  g.translate(960, 500); g.scale(z, z); g.translate(-960, -500);
  c.draw(t);
  g.restore();
}
// halftone dot wipe: a grid of dots grows from the centre outward, revealing the next card inside them
function wipeClip(p, seed) {
  const g = S.g, step = 80; g.beginPath();
  const ox = seed % 2 ? 0 : W, oy = H / 2;
  for (let y = 0; y <= H + step; y += step) for (let x = 0; x <= W + step; x += step) {
    const d = Math.hypot(x - ox, y - oy) / Math.hypot(W, H);
    const r = clamp(p * 2.1 - d * 1.1) * 62;
    if (r > .5) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }
  }
  g.clip();
}
function hud(t) {
  const g = S.g;
  chip(`แฟ้มที่ ${CH}`, 40, 64, 26, 0, { now: 1, bg: INK.red, shadow: INK.navy });
  g.save(); g.font = font(26, 500); g.fillStyle = S.night ? INK.paper : INK.navy; g.textBaseline = 'middle';
  g.fillText(TITLE, 40 + measure(`แฟ้มที่ ${CH}`, 26, 500) + 50, 66); g.restore();
  if ((t % 1.2) < .8) { g.fillStyle = INK.red; g.beginPath(); g.arc(1846, 64, 13, 0, TAU); g.fill(); }
  g.save(); g.font = font(24, 700); g.fillStyle = S.night ? INK.paper : INK.navy; g.textAlign = 'right'; g.textBaseline = 'middle';
  g.fillText('REC', 1822, 66); g.restore();
}
export function frame(g, t) {
  S.t = t; S.tx.length = 0;
  g.setTransform(1, 0, 0, 1, 0, 0);
  let i = 0; for (let j = 1; j < CARDS.length; j++) if (t >= CARDS[j].t0 - WIPE / 2) i = j;
  const c = CARDS[i], p = i > 0 ? clamp((t - (c.t0 - WIPE / 2)) / WIPE) : 1;
  const [dx, dy] = shakeOffset(t);
  g.save(); g.translate(dx, dy);
  if (p < 1) {
    const keep = S.tx.length; drawCard(CARDS[i - 1], t); S.tx.length = keep;   // the old card's texts are leaving
    g.save(); wipeClip(p, i); drawCard(c, t); g.restore();
  } else drawCard(c, t);
  g.restore();
  S.night = !!c.night;
  hud(t);
  paperOver();
}
export const texts = () => S.tx.slice();
export const prints = () => CARDS.map(p => ({ t0: +p.t0.toFixed(2), name: p.name || '' }));
export const _hash = hash;
