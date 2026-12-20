// Screen-space type for the dividend film: readings pinned to objects, verdicts, unit brackets, source line.
// Every reading = a dot on the object, a thin leader, a material swatch, a Thai label, value + unit, on a paper plate.
import { W, H, INK, INK2, ACC, PAPER, clamp, lerp, eo, seg } from './engine.js';

export const F = {
  val: s => `500 ${s}px Kanit`, valB: s => `700 ${s}px Kanit`, th: s => `500 ${s}px Mitr`, thB: s => `700 ${s}px Mitr`,
  mono: s => `600 ${s}px "IBM Plex Mono"`,
};
const SWATCH = { brass: '#d9ad57', alu: '#c3c8ce', slate: '#4a4d52', ruler: '#b8743f', paper: '#f1ede4', hot: '#e07a40' };
export function makeOverlay(g) {
  let TXT = [];
  const o = {
    begin() { g.clearRect(0, 0, W, H); TXT = []; },
    texts() { return TXT; },
    width(s, font) { g.font = font; return g.measureText(s).width; },
    text(s, x, y, font, color, a = 1, align = 'left') {
      if (a <= .01) return 0;
      g.globalAlpha = a; g.font = font; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y);
      const w = g.measureText(s).width, sz = parseFloat(font.split(' ')[1]);
      const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
      if (a > .5) TXT.push({ text: s, x0, y0: y - sz, x1: x0 + w, y1: y + sz * .3 });
      g.globalAlpha = 1; return w;
    },
    line(pts, a, color = INK, w = 1.6) { if (a <= .01) return; g.globalAlpha = a; g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.globalAlpha = 1; },
    dot(x, y, a, color = INK, r = 4) { if (a <= .01) return; g.globalAlpha = a; g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; },
    plate(x, y, w, h, a, fill = PAPER, alpha = .86) { if (a <= .01) return; g.globalAlpha = a * alpha; g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, 6); g.fill(); g.globalAlpha = 1; },
    swatch(x, y, mat, a) { if (a <= .01) return; g.globalAlpha = a; g.fillStyle = SWATCH[mat] || mat; g.strokeStyle = INK; g.lineWidth = 1; g.fillRect(x, y - 18, 18, 18); g.strokeRect(x + .5, y - 17.5, 17, 17); g.globalAlpha = 1; },
    // a reading pinned to screen point p=[x,y]; side -1 left / +1 right; lift = how far up the plate sits
    reading(p, r, a) {
      if (!p || a <= .01) return null;
      const k = eo(a), side = r.side || 1, vs = r.vsize || 64;
      const fV = F.val(vs), fU = F.mono(Math.round(vs * .4)), fL = F.th(30);
      const wv = o.width(r.value, fV), wu = r.unit ? o.width(r.unit, fU) + 12 : 0, wl = r.label ? o.width(r.label, fL) + 30 : 0;
      const tw = Math.max(wv + wu, wl), ph = vs + (r.label ? 52 : 22);
      let ex = p[0] + side * (r.dx ?? 90), ey = p[1] - (r.lift ?? 80);
      let x0 = side < 0 ? ex - tw : ex;
      x0 = clamp(x0, 80, W - 80 - tw); ey = clamp(ey, 170 + ph, 860);
      const lx = side < 0 ? x0 + tw + 16 : x0 - 16, ly = ey - ph / 2 + 10;
      o.plate(x0 - 18, ey - ph - 4, tw + 36, ph + 22, a);
      o.dot(p[0], p[1], a, r.accent ? ACC : INK);
      o.line([[p[0], p[1]], [lerp(p[0], lx, k), lerp(p[1], ly, k)]], a * .85, r.accent ? ACC : INK, 1.6);
      if (r.label) { o.swatch(x0, ey - vs - 18, r.mat || 'brass', a); o.text(r.label, x0 + 28, ey - vs - 18, fL, INK2, a); }
      const w = o.text(r.value, x0, ey, fV, r.accent ? ACC : INK, a);
      if (r.unit) o.text(r.unit, x0 + w + 12, ey - 4, fU, INK2, a);
      return [x0, ey - ph, x0 + tw, ey];
    },
    // the screen's verdict: upper-left, accent, on its own plate, underlined by a growing rule
    verdict(s, a, y = 250, size = 58, sub) {
      if (a <= .01) return;
      const x = 120, f = F.thB(size), w = o.width(s, f), ws = sub ? o.width(sub, F.th(32)) : 0, ww = Math.max(w, ws);
      o.plate(x - 28, y - size - 22, ww + 56, size + 52 + (sub ? 52 : 0), a);
      o.line([[x, y + 18], [x + w * eo(a), y + 18]], a, ACC, 3);
      o.text(s, x, y, f, ACC, a);
      if (sub) o.text(sub, x, y + 64, F.th(32), INK2, a);
    },
    // a title line for the exhibit (what this pile is), top-left, ink
    title(s, a, sub, y = 150) {
      if (a <= .01) return;
      o.text(s, 120, y, F.thB(44), INK, a);
      if (sub) o.text(sub, 122, y + 46, F.mono(22), INK2, a);
    },
    // the unit rule: a bracket clamped on a span of a stack ([x, yTop], [x, yBottom]), label to the side
    bracket(pTop, pBot, label, a, side = -1) {
      if (!pTop || !pBot || a <= .01) return;
      const x = (side < 0 ? Math.min(pTop[0], pBot[0]) - 34 : Math.max(pTop[0], pBot[0]) + 34);
      o.line([[x - side * 12, pTop[1]], [x, pTop[1]], [x, pBot[1]], [x - side * 12, pBot[1]]], a, INK, 2);
      const my = (pTop[1] + pBot[1]) / 2, f = F.th(34), w = o.width(label, f);
      const tx = side < 0 ? x - 26 - w : x + 26;
      o.plate(tx - 16, my - 36, w + 32, 54, a);
      o.text(label, tx, my + 4, f, INK, a);
    },
    source(s, a) { if (a <= .01) return; o.text(s, W - 80, 64, F.mono(19), INK2, a * .9, 'right'); },
    hud(chap, name, a = 1) { o.text(`บทที่ ${chap}`, 120, 70, F.mono(20), INK2, a); o.text(name, 120 + o.width(`บทที่ ${chap}`, F.mono(20)) + 16, 70, F.th(22), INK2, a); },
    // a quote/note card in screen space
    note(lines, a, x = 120, y = 300, w = 860) {
      if (a <= .01) return;
      const lh = 56, h = lines.length * lh + 40;
      o.plate(x - 28, y - 56, w, h, a);
      o.line([[x - 12, y - 36], [x - 12, y - 56 + h - 20]], a, ACC, 3);
      lines.forEach(([s, font, col], i) => o.text(s, x + 8, y + i * lh, font, col || INK, a));
    },
    vignette() {
      const gr = g.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * .95);
      gr.addColorStop(0, 'rgba(40,30,20,0)'); gr.addColorStop(1, 'rgba(40,30,20,.22)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    },
  };
  return o;
}
