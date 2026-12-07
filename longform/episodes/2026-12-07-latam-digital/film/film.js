// Body film of "3 หุ้นละตินอเมริกาในตลาดสหรัฐ" (silkscreen-poster): six chapters (?ch=N), each a run of full-bleed
// screen prints. A print is swept in by a diagonal squeegee when its subject is spoken; its layers are pulled one per
// beat, each keyed to the phrase that introduces it (K(say): LF.at on the voice's per-character times, else the old
// subtitle-cue estimate). Every number drawn comes from data.json via N(fact, i).
import { S, initPrint, paper, finish, sweepRegion, sweepBlade, tab, IMGS, clamp } from './print.js';
import { CH1, CH2, CH3 } from './ch123.js';
import { CH4, CH5, CH6 } from './ch456.js';

let DATA = null, SEG = null, CH = 1, TITLE = '', PRINTS = [];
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
function joined() {   // all subtitle cues as one string with a time for every character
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
// cue(kw, after, fb, say): when the narrator starts saying `say` (default kw) at or after `after`. With voice v2 timings
// (seg.ct) this is LF.at(seg, say); with old timings it falls back to kw located proportionally in its subtitle cue.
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
export const BEATS = [];   // resolved beat times, for checks (window.BEATS)
export function init(g, data, seg, ch, imgs) {
  DATA = data; SEG = seg; CH = ch; TITLE = (seg.title || '').replace(/​/g, '');
  initPrint(g); Object.assign(IMGS, imgs);
  let cursor = 0;
  // K(say, o): resolve the next spoken phrase after the previous one (o.kw = old subtitle keyword, o.from = search start,
  // o.keep = do not advance the cursor)
  const K = (say, o = {}) => {
    const t = cue(o.kw ?? say, o.from ?? cursor, o.fb, say);
    if (!o.keep) cursor = t;
    BEATS.push({ say, t: +t.toFixed(2) });
    return t;
  };
  PRINTS = CHAPTERS[ch]({ K, N, V, DUR: seg.total }).sort((a, b) => a.t0 - b.t0);
  PRINTS[0].t0 = 0;
  // reading rule (STYLE §4): a print is not swept away until the last item keyed before it has stood for 2.3 s
  const bt = BEATS.map(b => b.t).sort((a, b) => a - b);
  for (const pr of PRINTS.slice(1)) { const prev = bt.filter(x => x < pr.t0 - .05).pop(); if (prev !== undefined) pr.t0 = Math.max(pr.t0, prev + 2.3); }
  for (let i = 1; i < PRINTS.length; i++) PRINTS[i].t0 = Math.max(PRINTS[i].t0, PRINTS[i - 1].t0 + 3);
}
const LEAD = .15, SWEEP = .62;
function drawPrint(pr, t) {
  const g = S.g; S.pal = pr.pal;
  g.save();
  paper();
  // a slow push into every print (the camera stays inside the full-bleed print)
  const z = 1 + Math.min(.03, Math.max(0, t - pr.t0) * .0024);
  g.translate(960, 430); g.scale(z, z); g.translate(-960, -430);
  pr.draw(t);
  g.restore();
  tab(CH, TITLE);
}
export function frame(g, t) {
  S.t = t; S.tx.length = 0;
  g.setTransform(1, 0, 0, 1, 0, 0);
  let i = 0; for (let j = 1; j < PRINTS.length; j++) if (t >= PRINTS[j].t0 - LEAD) i = j;
  const pr = PRINTS[i], p = i > 0 ? clamp((t - (pr.t0 - LEAD)) / SWEEP) : 1, ang = i % 2 ? -.12 : .1;
  if (p < 1) {
    drawPrint(PRINTS[i - 1], t);
    g.save(); g.clip(sweepRegion(p, ang, 3 + i)); drawPrint(pr, t); g.restore();
  } else drawPrint(pr, t);
  finish();
  if (p < 1) sweepBlade(p, ang, [pr.pal.acc, pr.pal.mid, pr.pal.sky2], 3 + i);
}
export const texts = () => S.tx.slice();
export const prints = () => PRINTS.map(p => ({ t0: +p.t0.toFixed(2), name: p.name || '' }));
