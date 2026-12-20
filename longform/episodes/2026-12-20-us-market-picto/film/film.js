// หุ้นอเมริกาปี 2026 · Pictogram Motion body film. One card = one idea: a pictogram on a sun disc, one huge Thai
// title, one short line. Cards start on the spoken phrase that introduces them (LF.at); grid transitions between.
import * as G from './engine.js';
import { CHAPTERS } from './cards.js';
const { W, H, E, PAL, clamp, lerp, inv, rgba } = G;

export const BEATS = [];
let CARDS = [], TOTAL = 0, CHAP = null, NUM = 1;
const { STAGE, TX } = G;

function mkK(segm, ch) {
  const hay = (segm.text || '').replace(/\s+/g, '');
  return (needle, from = 0) => {
    const v = window.LF.at(segm, needle, from);
    if (v !== null) return v;
    const msg = `ch${ch}: phrase not found "${needle}"`; window.CUEWARN.push(msg); console.warn('[CUEWARN] ' + msg);
    const i = hay.indexOf(needle.replace(/\s+/g, ''));
    return i >= 0 ? segm.total * i / Math.max(1, hay.length) : from;
  };
}

export async function init(data, timings, ch) {
  window.CUEWARN = [];
  const segm = timings.segments['ch' + ch];
  TOTAL = segm.total; NUM = ch;
  CHAP = CHAPTERS[ch]({ K: mkK(segm, ch), total: TOTAL, data });
  CARDS = CHAP.cards;
  CARDS[0].t0 = 0;
  const TR = ['rows', 'quarter', 'cols', 'slide', 'split', 'flip'];
  CARDS.forEach((c, i) => {
    c.i = i; c.t1 = i + 1 < CARDS.length ? CARDS[i + 1].t0 : TOTAL + 1;
    if (!c.tr) c.tr = TR[(i + ch) % TR.length];
    if (c.seed == null) c.seed = ch * 31 + i * 7;
    if (c.text && !Array.isArray(c.text)) c.text = [c.text];
    if (c.text) c.text.forEach((s) => { if (s.at == null) s.at = c.t0; });
  });
  for (let i = 1; i < CARDS.length; i++) if (CARDS[i].t0 <= CARDS[i - 1].t0) {
    const msg = `ch${ch}: card ${i} starts before card ${i - 1}`; window.CUEWARN.push(msg); console.warn('[CUEWARN] ' + msg);
  }
  BEATS.length = 0;
  BEATS.push(...[...new Set(CARDS.flatMap((c) => [c.t0, ...(c.text || []).map((s) => s.at)]).map((v) => +v.toFixed(2)))].sort((a, b) => a - b));
}

// ───────── tones for a hue: disc, icon main, icon far side ─────────
export function tones(P) {
  return P.light ? { disc: P.t[4], c: P.fg, c2: P.t[2], soft: G.rgba(P.fg, 0.35) }
    : { disc: P.t[1], c: G.CREAM, c2: P.t[3], soft: G.rgba(G.CREAM, 0.35) };
}
export function background(g, P, lt, seed, o = {}) {
  g.fillStyle = P.t[2]; g.fillRect(0, 0, W, H);
  G.drawPattern(g, G.pattern(P.key, seed, { spread: o.spread ?? 0.4, density: o.density ?? 0.42 }), G.rowDrift(lt + seed * 0.37, seed));
}

// ───────── the text column: meta line, title (mask slide-up), Thai sub line, chip ─────────
export function textBlock(g, t, steps, P, o = {}) {
  if (!steps) return;
  let i = -1; for (let k = 0; k < steps.length; k++) if (t >= steps[k].at) i = k;
  if (i < 0) return;
  const draw = (s, p, out) => {
    const x = o.x ?? TX.x, y = s.y ?? o.y ?? 470, fg = o.fg || P.fg;
    const title = typeof s.title === 'function' ? s.title(t) : s.title;
    let px = s.px || o.px || 210;
    const maxW = s.maxW || o.maxW || 860;
    const lines = Array.isArray(title) ? title : [title];
    const wmax = Math.max(...lines.map((l) => G.measure(g, typeof s.fit === 'string' ? s.fit : l, G.F.th(900, px), -0.01 * px + 'px')));
    if (wmax > maxW) px = Math.floor(px * maxW / wmax);
    const lh = px * 1.02, al = o.align || 'left';
    if (s.meta) G.maskText(g, s.meta, x + 4, y - px * 1.0 - 28, G.F.mono(24), rgba(fg, 0.78), inv(0, 0.35, p), { ls: '3px', out, align: al });
    lines.forEach((ln, k) => G.maskText(g, ln, x - (al === 'left' ? px * 0.03 : 0), y + k * lh, G.F.th(900, px), fg, inv(0.04 * k, 0.5 + 0.04 * k, p), { ls: -0.01 * px + 'px', out, align: al }));
    let yy = y + (lines.length - 1) * lh;
    if (s.sub) {
      const subs = Array.isArray(s.sub) ? s.sub : [s.sub], spx = s.spx || o.spx || 58;
      // clear the title's lower vowels (อยู่, ปู): drop the first sub line below the title's real descent
      g.save(); g.font = G.F.th(900, px); const desc = g.measureText(lines[lines.length - 1]).actualBoundingBoxDescent; g.restore();
      yy += Math.max(0, desc - px * 0.06);
      subs.forEach((sb, k) => { yy += spx * 1.28; G.maskText(g, sb, x, yy, G.F.th(700, spx), fg, inv(0.12 + 0.05 * k, 0.62 + 0.05 * k, p), { ls: '0.5px', out, align: al }); });
    }
    const tp = s.tagAt != null ? (t - s.tagAt) / 0.9 + 0.3 : p;
    if (s.tag && !out) G.chip(g, x, yy + 34, s.tag, P.light ? G.CREAM : P.t[0], fg, E.oExp(inv(0.3, 0.7, tp)), 30, { align: al });
  };
  const s = steps[i];
  if (i > 0 && t < s.at + 0.28) draw(steps[i - 1], 1, inv(s.at - 0.02, s.at + 0.28, t));
  draw(s, (t - s.at) / 0.9, 0);
}

// ───────── one card ─────────
export function drawCard(g, c, t) {
  const P = PAL[c.pk], lt = t - c.t0, T = tones(P);
  g.save();
  if (c.draw) c.draw(g, t, lt, P, T, c);                 // a card that draws its own frame
  else {
    background(g, P, lt, c.seed);
    if (!c.noStage) G.stageDisc(g, STAGE.x, STAGE.y, STAGE.r, T.disc, lt, inv(0, 0.45, lt));
    if (c.hero) c.hero(g, t, lt, P, T, c);
    textBlock(g, t, c.text, P);
  }
  g.restore();
}

// ───────── HUD: corner meta + a progress bar of N ticks (one per card) ─────────
function hud(g, t, c, P) {
  const fg = P.fg;
  g.save();
  g.font = G.F.mono(19); g.letterSpacing = '3px'; g.fillStyle = rgba(fg, 0.82); g.textAlign = 'left';
  g.fillText('US STOCKS · 2026', 64, 66);
  g.fillText(c.hud || CHAP.hud || '', 64, 94);
  g.textAlign = 'right';
  g.font = G.F.th(500, 24); g.letterSpacing = '0.5px';
  g.fillText(`บทที่ ${NUM} · ${CHAP.name}`, W - 64, 70);
  g.font = G.F.mono(19); g.letterSpacing = '3px';
  g.fillText(`${String(c.i + 1).padStart(2, '0')} / ${String(CARDS.length).padStart(2, '0')}`, W - 64, 96);
  const x0 = 64, x1 = W - 64, y = H - 30, N = CARDS.length;
  for (let i = 0; i < N; i++) {
    const x = lerp(x0, x1, N > 1 ? i / (N - 1) : 0.5), now = i === c.i, done = i < c.i;
    g.fillStyle = rgba(fg, now ? 1 : done ? 0.7 : 0.28);
    g.fillRect(Math.round(x) - (now ? 2 : 1), y - (now ? 14 : 6), now ? 4 : 2, now ? 20 : 12);
  }
  g.restore();
}

// ───────── grid transitions (from the style's grammar: rows, cols, slide, split, quarter, flip) ─────────
const S = G.CELL, TA = 0.12, TB = 0.28;
let bufA, bufB;
function composite(g, type, p, A, B) {
  if (type === 'rows') {
    g.drawImage(A, 0, 0);
    for (let j = 0; j < 6; j++) {
      const pj = E.ioExp(clamp(p * 1.5 - j * 0.1)), dir = j % 2 ? 1 : -1;
      g.drawImage(A, 0, j * S, W, S, dir * W * 0.25 * pj, j * S, W, S);
      g.drawImage(B, 0, j * S, W, S, -dir * W * (1 - pj), j * S, W, S);
    }
  } else if (type === 'cols') {
    const cw = 240; g.drawImage(A, 0, 0);
    for (let i = 0; i < 8; i++) {
      const pj = E.ioExp(clamp(p * 1.5 - i * 0.07)), dir = i % 2 ? 1 : -1;
      g.drawImage(B, i * cw, 0, cw, H, i * cw, -dir * H * (1 - pj), cw, H);
    }
  } else if (type === 'slide') {
    const pj = E.ioExp(p);
    g.drawImage(A, -W * 0.3 * pj, 0); g.drawImage(B, W * (1 - pj), 0);
    g.fillStyle = `rgba(0,0,0,${0.15 * (1 - Math.abs(pj - 0.5) * 2)})`; g.fillRect(W * (1 - pj) - 8, 0, 8, H);
  } else if (type === 'split') {
    const pj = E.ioExp(p); g.drawImage(A, 0, 0);
    g.drawImage(B, 0, 0, W / 2, H, 0, -H * (1 - pj), W / 2, H);
    g.drawImage(B, W / 2, 0, W / 2, H, W / 2, H * (1 - pj), W / 2, H);
  } else if (type === 'quarter') {
    g.drawImage(A, 0, 0);
    g.save(); g.beginPath();
    for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) {
      const d = (i + j) * 0.035, r = S * 1.42 * E.o3(clamp((p - d) / 0.55));
      if (r <= 0) continue;
      const corner = (i + j) % 4, cx = i * S + (corner === 1 || corner === 2 ? S : 0), cy = j * S + (corner >= 2 ? S : 0);
      g.moveTo(cx, cy); g.arc(cx, cy, r, 0, Math.PI * 2);
    }
    g.clip(); g.drawImage(B, 0, 0); g.restore();
  } else if (type === 'flip') {
    const cols = 11, rows = 6;
    g.drawImage(B, 0, 0); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(0, 0, W, H);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const d = ((i * 0.6 + j) / (cols * 0.6 + rows)) * 0.5, pc = clamp((p - d) / 0.5);
      const src = pc < 0.5 ? A : B, sx = Math.abs(Math.cos(pc * Math.PI)), x = i * S, y = j * S, w = S * sx;
      g.drawImage(src, x, y, S, S, x + (S - w) / 2, y, Math.max(1, w), S);
      if (pc > 0 && pc < 1) { g.fillStyle = `rgba(0,0,0,${0.3 * (1 - sx)})`; g.fillRect(x + (S - w) / 2, y, w, S); }
    }
  } else g.drawImage(B, 0, 0);
}
const cardAt = (t) => { for (let i = CARDS.length - 1; i >= 0; i--) if (t >= CARDS[i].t0) return CARDS[i]; return CARDS[0]; };

export function frame(g, t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const c = cardAt(t), nx = CARDS[c.i + 1], pv = CARDS[c.i - 1];
  let tr = null;
  if (nx && nx.tr !== 'cut' && t >= nx.t0 - TA) tr = [c, nx];
  else if (pv && c.tr !== 'cut' && t < c.t0 + TB) tr = [pv, c];
  if (tr) {
    if (!bufA) { bufA = G.canvas(); bufB = G.canvas(); }
    const ca = bufA.getContext('2d'), cb = bufB.getContext('2d');
    ca.setTransform(1, 0, 0, 1, 0, 0); cb.setTransform(1, 0, 0, 1, 0, 0);
    const [a, b] = tr, p = clamp((t - (b.t0 - TA)) / (TA + TB));
    drawCard(ca, a, Math.min(t, b.t0 - 0.001)); drawCard(cb, b, Math.max(t, b.t0));
    composite(g, b.tr, p, bufA, bufB);
  } else drawCard(g, c, t);
  hud(g, t, c, PAL[c.pk]);
  CUR = c;
}
let CUR = null;
// subtitle band colour: the chapter's darkest tone (an ink band on light hues)
export function bandColour() { const P = PAL[(CUR || CARDS[0]).pk]; return P.light ? PAL.ink.t[1] : P.t[0]; }
export function texts() {
  const c = CUR; if (!c || !c.text) return [];
  const s = [...c.text].reverse().find((q) => q.at <= (window.__t || 0)) || c.text[0];
  const title = typeof s.title === 'function' ? s.title(window.__t || 0) : s.title;
  return [{ id: 'title' + c.i, text: [].concat(title).join(' ') + (s.sub ? ' ' + [].concat(s.sub).join(' ') : ''), x0: 110, y0: 220, x1: 1000, y1: 860 }];
}
