// Card kinds shared by the chapters: split screen, icon wall, isotype grid, checklist.
import * as G from './engine.js';
import { textBlock, tones } from './film.js';
import { check, warn as I_warn } from './picto.js';
const { W, H, E, PAL, clamp, lerp, inv, rgba } = G;

// Split screen along the centre grid line: two hues, one idea each; the right half waits (pattern only) until R.at.
export function split(o) {
  return {
    t0: o.t0, pk: o.L.pk, tr: o.tr || 'split', hud: o.hud,
    text: [{ at: o.t0, title: o.L.title, sub: o.L.sub }],
    draw(g, t, lt) {
      const halves = [[o.L, 0], [o.R, W / 2]];
      for (const [h, x0] of halves) {
        const P = PAL[h.pk], T = tones(P), at = h.at ?? o.t0, hl = t - at;
        g.save(); g.beginPath(); g.rect(x0, 0, W / 2, H); g.clip();
        g.fillStyle = P.t[2]; g.fillRect(x0, 0, W / 2, H);
        G.drawPattern(g, G.pattern(h.pk, (o.seed || 5) + (x0 ? 3 : 0), { spread: 0.4, density: 0.42 }), G.rowDrift(lt + (x0 ? 4 : 0), x0 ? 2 : 1));
        const cx = x0 + W / 4;
        if (t >= at) {
          G.stageDisc(g, cx, 700, 205, T.disc, hl, inv(0, 0.45, hl));
          if (h.hero) h.hero(g, cx, 700, 270, P, T, hl, t);
          const steps = h.steps || [{ at, title: h.title, sub: h.sub, meta: h.meta }];
          textBlock(g, t, steps, P, { x: cx, y: 300, align: 'center', px: h.px || 160, spx: 48, maxW: W / 2 - 160 });
        }
        g.restore();
      }
      g.fillStyle = rgba(G.CREAM, 0.9); g.fillRect(W / 2 - 3, 0, 6, H * E.ioExp(inv(0, 0.4, lt)));
    },
  };
}

// Icon wall: tiles on the right that light up as they are named; the text column stays on the left.
export function wall(o) {
  const n = o.items.length, cols = o.cols || Math.min(4, n), rows = Math.ceil(n / cols);
  const ts = o.tile || 178, gap = o.gap || 22, x0 = o.x0 ?? 1000, cx = x0 + (W - 90 - x0) / 2, cy = o.cy || 520;
  const gw = cols * ts + (cols - 1) * gap, gh = rows * (ts + 46) + (rows - 1) * gap;
  return {
    t0: o.t0, pk: o.pk, tr: o.tr, hud: o.hud, text: o.text, noStage: true,
    hero(g, t, lt, P, T) {
      o.items.forEach((it, i) => {
        const r = Math.floor(i / cols), cI = i % cols, inRow = Math.min(cols, n - r * cols);
        const x = cx - (inRow * ts + (inRow - 1) * gap) / 2 + cI * (ts + gap), y = cy - gh / 2 + r * (ts + 46 + gap);
        const enter = E.oExp(inv(0.05 * i, 0.4 + 0.05 * i, lt)), lit = it.at == null ? 1 : E.oBack(inv(it.at, it.at + 0.35, t), 2.2);
        const on = it.at == null || t >= it.at, hi = it.pk && t >= (it.hiAt ?? it.at ?? -1);
        g.save(); g.globalAlpha = enter * (on ? 1 : 0.38);
        const k = on ? lerp(1, 1.0, lit) * (1 + 0.08 * Math.sin(Math.PI * clamp((t - it.at) / 0.35))) : 1;
        g.translate(x + ts / 2, y + ts / 2); g.scale(k, k); g.translate(-(x + ts / 2), -(y + ts / 2));
        const bg = hi ? PAL[it.pk].t[2] : on ? T.disc : P.t[1];
        G.rrect(g, x, y + (1 - enter) * 40, ts, ts, 26, bg);
        const ip = hi ? tones(PAL[it.pk]) : T;
        it.icon(g, x + ts / 2, y + ts / 2 + (1 - enter) * 40, ts * 0.62, ip.c, hi ? PAL[it.pk].t[1] : P.light ? P.t[3] : P.t[2], t);
        if (it.warn && on) { const wp = E.oBack(inv(it.at + 0.2, it.at + 0.6, t), 2); if (wp > 0) { G.disc(g, x + ts - 8, y + 8, 38 * wp, G.CREAM); I_warn(g, x + ts - 8, y + 6, 50 * wp, '#ec6a55', G.CREAM); } }
        if (it.label) { g.font = G.F.th(700, o.lpx || 30); g.textAlign = 'center'; g.fillStyle = P.fg; g.fillText(it.label, x + ts / 2, y + ts + 40); }
        g.restore();
      });
    },
  };
}

// Isotype grid: n small pictograms; state(i, t) → 0 off, 1 on (main), 2 alt.
export function iso(g, o, t, P, T) {
  const { n, cols, x0, y0, step, size } = o;
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), c = i % cols, x = x0 + c * step, y = y0 + r * step;
    const st = o.state(i, t), a = E.oExp(inv(o.at + i * (o.stagger ?? 0.015), o.at + 0.3 + i * (o.stagger ?? 0.015), t));
    if (a <= 0) continue;
    g.save(); g.globalAlpha = a;
    o.draw(g, x, y, size * (0.6 + 0.4 * a), st);
    g.restore();
  }
}

// Checklist: rows that tick as they are said. rows: [{at, label, icon?}]
export function checklist(g, rows, t, P, T, o = {}) {
  const x = o.x ?? 1010, y0 = o.y0 ?? 260, dy = o.dy ?? 112;
  rows.forEach((r, i) => {
    const p = inv(r.at, r.at + 0.45, t);
    if (t < r.at - 0.01) { G.rrect(g, x, y0 + i * dy, 70, 70, 16, rgba(P.fg, 0.16)); return; }
    G.rrect(g, x, y0 + i * dy, 70, 70, 16, T.disc);
    check(g, x + 35, y0 + i * dy + 35, 64, P.fg, p);
    G.maskText(g, r.label, x + 100, y0 + i * dy + 52, G.F.th(700, o.px || 46), P.fg, p, { ls: '0.5px' });
  });
}
