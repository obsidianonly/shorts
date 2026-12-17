// วิเคราะห์หุ้น Tesla: body film engine. A chapter = one bulletin item: a list of shots keyed to spoken phrases,
// hard cuts inside the item, a band wipe into the item, the strap (tab + Thai subtitles) and the channel bug throughout.
import { setCtx, resetTX, TX, studioBg, strap, bug, sourceLine, cornerTag, wipeBand, seg, eio, lerp, W, H, ctx } from './news.js';
import { CHAPTERS } from './chapters.js';

let S = null;
export const BEATS = [];

export async function init(g, data, segm, ch) {
  setCtx(g);
  window.CUEWARN = [];
  const hay = (segm.text || '').replace(/\s+/g, '');
  const K = (needle, from = 0) => {
    const v = window.LF.at(segm, needle, from);
    if (v !== null) return v;
    const msg = `ch${ch}: phrase not found "${needle}"`;
    window.CUEWARN.push(msg); console.warn('[CUEWARN] ' + msg);
    const i = hay.indexOf(needle.replace(/\s+/g, ''));
    return i >= 0 ? segm.total * i / Math.max(1, hay.length) : from;
  };
  const N = (fid, i) => {
    const f = data.facts[fid];
    if (!f || f.numbers[i] === undefined) { const msg = `ch${ch}: missing number ${fid}[${i}]`; window.CUEWARN.push(msg); console.warn('[CUEWARN] ' + msg); return '?'; }
    return f.numbers[i];
  };
  S = CHAPTERS[ch]({ K, N, total: segm.total });
  S.shots.sort((a, b) => a.t0 - b.t0);
  S.shots[0].t0 = 0;
  S.subs = segm.subs || [];
  BEATS.length = 0; BEATS.push(...S.shots.map(s => +s.t0.toFixed(2)));
}

function drawShot(sh, t) {
  ctx.save(); sh.draw(t); ctx.restore();
  cornerTag(sh.tag); sourceLine(sh.src);
}

export function frame(g, t) {
  resetTX();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none';
  const shots = S.shots;
  let i = 0; for (let k = 0; k < shots.length; k++) if (t >= shots[k].t0) i = k;
  const nx = shots[i + 1];
  if (t < .45) {
    // into the item: the band brushes the first picture in over the ink
    const bx = lerp(-140, W + 140, eio(seg(t, 0, .45)));
    drawShot(shots[0], t);
    ctx.save(); ctx.beginPath(); ctx.rect(bx, 0, W, H); ctx.clip(); studioBg(t); ctx.restore();
    wipeBand(bx);
  } else if (nx && nx.wipe && t >= nx.t0 - .3) {
    const bx = lerp(-140, W + 140, eio(seg(t, nx.t0 - .3, nx.t0)));
    const n0 = TX.length; drawShot(nx, t); const NEW = TX.splice(n0);
    ctx.save(); ctx.beginPath(); ctx.rect(bx, 0, W, H); ctx.clip(); drawShot(shots[i], t); ctx.restore();
    const OLD = TX.splice(n0); TX.push(...(seg(t, nx.t0 - .3, nx.t0) < .5 ? OLD : NEW));
    wipeBand(bx);
  } else drawShot(shots[i], t);
  const subOn = S.subs.some(c => t >= c.start && t < c.end);
  strap(S.tab, S.headline, subOn, 1 - seg(t, .35, .8));
  bug();
}
export function texts() { return TX.slice(); }
