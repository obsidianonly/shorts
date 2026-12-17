// วิเคราะห์หุ้น Tesla: Broadcast News Package body film — package parts and drawing helpers (Canvas 2D, deterministic).
// Grammar from the lemo-opuscar "news-package" style (MIT); code written for this episode.
export const W = 1920, H = 1080;
export const C = {
  ink: '#121417', ink2: '#1B1E23', ink3: '#22262C', line: '#454B55',
  lemon: '#F2CF1D', lemonL: '#F8DE4A', lemonD: '#D8B30C', gold: '#D4B064',
  paper: '#F4F1E8', olive: '#6E5A1E', orange: '#FE6B3D', white: '#FFFFFF', grey: '#C9CCD2', grey2: '#7D838D',
};
export const F = {
  t7: s => `700 ${s}px Mitr`, t5: s => `500 ${s}px Mitr`,
  b8: s => `800 ${s}px Barlow`, b6: s => `600 ${s}px Barlow`, mono: s => `500 ${s}px Plex`,
};
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eo = x => 1 - Math.pow(1 - x, 3);
export const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const back = (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
export function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

export let ctx = null;
export function setCtx(g) { ctx = g; }
export let TX = [];
export function resetTX() { TX = []; }

export function text(s, x, y, font, color, align = 'left', ls = 0, id = null) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = ls + 'px'; ctx.fillText(s, x, y);
  const w = ctx.measureText(s).width; ctx.letterSpacing = '0px';
  if (id !== false && ctx.globalAlpha > .5) {
    const m = ctx.getTransform(); const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    const fs = parseInt(font.match(/(\d+)px/)[1]);
    const p0 = m.transformPoint({ x: x0, y: y - fs }), p1 = m.transformPoint({ x: x0 + w, y: y + fs * .25 });
    TX.push({ id: id || s, text: s, x0: Math.min(p0.x, p1.x), y0: Math.min(p0.y, p1.y), x1: Math.max(p0.x, p1.x), y1: Math.max(p0.y, p1.y) });
  }
  return w;
}
export function tw(s, font, ls = 0) { ctx.font = font; ctx.letterSpacing = ls + 'px'; const w = ctx.measureText(s).width; ctx.letterSpacing = '0px'; return w; }
// fit a line into maxW by shrinking the font size
export function fitText(s, x, y, size, maxW, fontFn, color, align = 'left', ls = 0) {
  let sz = size; while (sz > 14 && tw(s, fontFn(sz), ls) > maxW) sz -= 2;
  return text(s, x, y, fontFn(sz), color, align, ls);
}

// —— Background: ink studio with lemon glow, slow diagonal light fins, dot grid ——
export function studioBg(t, glowX = 1300, glowY = 380) {
  ctx.fillStyle = C.ink; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(glowX, glowY, 60, glowX, glowY, 1100);
  rg.addColorStop(0, 'rgba(242,207,29,.14)'); rg.addColorStop(1, 'rgba(242,207,29,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) {
    const x = ((i * 380 + t * (30 + i * 6)) % 2600) - 400, w = 40 + hash(i) * 120;
    ctx.fillStyle = `rgba(242,207,29,${.022 + hash(i + 9) * .03})`;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w - 500, H); ctx.lineTo(x - 500, H); ctx.fill();
  }
  ctx.fillStyle = 'rgba(244,241,232,.05)';
  for (let x = 40 - (t * 12) % 48; x < W; x += 48) for (let y = 24; y < H; y += 48) ctx.fillRect(x, y, 2, 2);
}

// —— Brand plate (the channel's own: หุ้นอเมริกา) ——
export function plate(cx, cy, s) {
  const w = 520 * s, h = 180 * s, k = h * .28;
  ctx.save(); ctx.translate(cx, cy);
  const path = new Path2D(); path.moveTo(-w / 2 + k, -h / 2); path.lineTo(w / 2 + k, -h / 2); path.lineTo(w / 2 - k, h / 2); path.lineTo(-w / 2 - k, h / 2); path.closePath();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, C.lemonL); g.addColorStop(1, C.lemonD);
  ctx.fillStyle = g; ctx.fill(path);
  ctx.save(); ctx.clip(path);
  const gx = -w / 2 - k;
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(gx + 2 * k, -h / 2); ctx.lineTo(gx + 2 * k + w * .085, -h / 2); ctx.lineTo(gx + w * .085, h / 2); ctx.lineTo(gx, h / 2); ctx.fill();
  ctx.fillStyle = C.gold; ctx.beginPath(); ctx.moveTo(gx + 2 * k + w * .085, -h / 2); ctx.lineTo(gx + 2 * k + w * .11, -h / 2); ctx.lineTo(gx + w * .11, h / 2); ctx.lineTo(gx + w * .085, h / 2); ctx.fill();
  ctx.restore();
  text('หุ้นอเมริกา', w * .08, h * .18, F.t7(h * .42), C.ink, 'center', 0, false);
  ctx.restore();
}
export function bug() {
  ctx.save(); ctx.globalAlpha = .95; plate(1712, 86, .36);
  text('US STOCKS DESK', 1600, 96, F.b8(24), C.white, 'right', 3, false); ctx.restore();
}

// —— Lower-third strap: tab (question + category) and paper strap. The strap body carries the Thai subtitles (DOM layer);
// when no subtitle is on screen it shows the chapter headline. ——
export const STRAP = { x: 96, ty: 856, by: 904, bh: 104, bw: 1608 };
export function strap(tab, headline, subOn, flash = 0) {
  const { x, ty, by, bh, bw } = STRAP;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 8, by + 8, bw + 120, bh);
  ctx.fillStyle = C.paper; ctx.fillRect(x, by, bw, bh);
  ctx.fillStyle = C.lemon; ctx.fillRect(x, by, 14, bh);
  ctx.fillStyle = C.ink; ctx.fillRect(x + bw, by, 120, bh); ctx.fillStyle = C.lemon; ctx.fillRect(x + bw, by, 120, 6);
  text('TSLA', x + bw + 60, by + 68, F.b8(40), C.lemon, 'center', 1, false);
  if (!subOn && headline) text(headline, x + 44, by + 68, F.t7(44), C.ink, 'left', 0, 'strap');
  const w0 = tw(tab[0], F.b8(30), 2), w1 = tw(tab[1], F.t7(28)), w2 = tw(tab[2], F.b8(28), 2);
  const tabW = 40 + w0 + 18 + w1 + 18 + w2;
  ctx.fillStyle = flash > 0 ? `rgb(${Math.round(lerp(242, 255, flash))},${Math.round(lerp(207, 255, flash))},${Math.round(lerp(29, 255, flash))})` : C.lemon;
  ctx.fillRect(x, ty, tabW, by - ty);
  let cx = x + 20;
  cx += text(tab[0], cx, ty + 37, F.b8(30), C.ink, 'left', 2, 'tab0') + 18;
  ctx.fillStyle = C.ink; ctx.fillRect(cx - 10, ty + 12, 2, 26);
  cx += text(tab[1], cx, ty + 36, F.t7(28), C.ink, 'left', 0, 'tab1') + 18;
  text(tab[2], cx, ty + 37, F.b8(28), C.olive, 'left', 2, false);
  ctx.restore();
}
export function sourceLine(s) {
  if (!s) return;
  ctx.save(); ctx.globalAlpha = .8; text('SOURCE: ' + s, 1824, 840, F.mono(15), C.gold, 'right', 1.5, false); ctx.restore();
}
export function cornerTag(kind) {
  if (!kind) return;
  const x = 96, y = 56, h = 64, w = 300;
  ctx.fillStyle = 'rgba(18,20,23,.85)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = C.gold; ctx.fillRect(x, y, 8, h);
  text(kind === 'schematic' ? 'SCHEMATIC' : 'ILLUSTRATION', x + 26, y + 27, F.mono(17), C.gold, 'left', 2, false);
  text(kind === 'schematic' ? 'ภาพจำลอง ไม่ใช่กราฟจริง' : 'ภาพประกอบ', x + 26, y + 54, F.t5(20), C.white, 'left', 0, false);
}

// —— Cards, chips, stamps, ticks ——
export function card(x, y, w, h, top = C.lemon, fill = C.ink2) {
  ctx.fillStyle = 'rgba(0,0,0,.42)'; ctx.fillRect(x + 16, y + 20, w, h);
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  if (top) { ctx.fillStyle = top; ctx.fillRect(x, y, w, 6); }
}
export function eyebrow(s, x, y, color = C.gold) { return text(s, x, y, F.mono(19), color, 'left', 3, false); }
export function chip(x, y, s, font, bg, fg, align = 'left', padX = 22, h = 58) {
  const w = tw(s, font) + padX * 2; const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  ctx.fillStyle = bg; ctx.fillRect(x0, y, w, h);
  text(s, x0 + padX, y + h * .7, font, fg, 'left');
  return w;
}
// arrow triangle: dir 1 = up, -1 = down
export function tri(x, y, s, dir, color) {
  ctx.fillStyle = color; ctx.beginPath();
  if (dir > 0) { ctx.moveTo(x, y - s * .6); ctx.lineTo(x + s * .6, y + s * .45); ctx.lineTo(x - s * .6, y + s * .45); }
  else { ctx.moveTo(x, y + s * .6); ctx.lineTo(x + s * .6, y - s * .45); ctx.lineTo(x - s * .6, y - s * .45); }
  ctx.fill();
}
// a change badge like ▼15%: dir -1 orange, +1 lemon
export function delta(x, y, s, dir, size = 64, align = 'left') {
  const col = dir < 0 ? C.orange : C.lemon;
  const w = tw(s, F.b8(size)) + size * .9;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  tri(x0 + size * .35, y - size * .33, size * .55, dir, col);
  text(s, x0 + size * .8, y, F.b8(size), col, 'left');
  return w;
}
export function stamp(cx, cy, s, t0, t, size = 64, rot = -8) {
  const k = seg(t, t0, t0 + .16); if (k <= 0) return;
  const sc = lerp(1.9, 1, eo(k));
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot * Math.PI / 180); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 3);
  const w = tw(s, F.t7(size)) + 70, h = size * 1.55;
  ctx.fillStyle = C.lemon; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.strokeRect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20);
  text(s, 0, size * .36, F.t7(size), C.ink, 'center', 0, 'stamp');
  ctx.restore();
  const r = seg(t, t0 + .12, t0 + .6);
  if (r > 0 && r < 1) { ctx.strokeStyle = `rgba(242,207,29,${1 - r})`; ctx.lineWidth = 5 * (1 - r) + 1; ctx.beginPath(); ctx.ellipse(cx, cy, 160 + r * 260, 60 + r * 120, -.14, 0, Math.PI * 2); ctx.stroke(); }
}
export function tick(cx, cy, k, r = 30) {
  if (k <= 0) return;
  const s = back(clamp(k), 2.6); ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = C.lemon; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = r * .23; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-r * .43, 0); ctx.lineTo(-r * .1, r * .36); ctx.lineTo(r * .5, -r * .33); ctx.stroke(); ctx.restore();
}
export function cross(cx, cy, k, r = 30) {
  if (k <= 0) return;
  const s = back(clamp(k), 2.6); ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.fillStyle = C.ink3; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.orange; ctx.lineWidth = r * .22; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-r * .38, -r * .38); ctx.lineTo(r * .38, r * .38); ctx.moveTo(r * .38, -r * .38); ctx.lineTo(-r * .38, r * .38); ctx.stroke(); ctx.restore();
}
// text pushed up from a mask (no rolling counters on prices)
export function push(s, x, y, font, color, t0, t, align = 'left', ls = 0, d = .3) {
  const k = seg(t, t0, t0 + d); if (k <= 0) return 0;
  const fs = parseInt(font.match(/(\d+)px/)[1]);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 2000, y - fs * 1.15, 4000, fs * 1.45); ctx.clip();
  ctx.translate(0, (1 - eo(k)) * fs * 1.3);
  const w = text(s, x, y, font, color, align, ls); ctx.restore(); return w;
}
// appear: alpha + slight rise
export function rise(t0, t, fn, d = .3, dy = 30) {
  const k = seg(t, t0, t0 + d); if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(k * 2); ctx.translate(0, (1 - eo(k)) * dy); fn(k); ctx.restore();
}
// flip in vertically (rundown rows)
export function flipIn(t0, t, y, fn, d = .3) {
  const k = seg(t, t0, t0 + d); if (k <= 0) return;
  const sy = back(k, 2.0);
  ctx.save(); ctx.translate(0, y); ctx.scale(1, Math.max(.02, sy)); ctx.translate(0, -y); fn(k); ctx.restore();
}
export function sweep(x, y, w, h, k) {
  if (k <= 0 || k >= 1) return;
  const gx = x + w * eio(k); const g = ctx.createLinearGradient(gx - 160, 0, gx, 0);
  g.addColorStop(0, 'rgba(242,207,29,0)'); g.addColorStop(1, 'rgba(242,207,29,.3)');
  ctx.fillStyle = g; ctx.fillRect(Math.max(x, gx - 160), y, Math.min(160, gx - x), h);
}
// split-flap tile (from the style's board): old value top-half falls to reveal the new one
export function flipTile(x, y, w, h, from, to, t0, t, font, col) {
  const p = from === null ? 1 : seg(t, t0, t0 + .26);
  const half = (s, top, sc = 1) => {
    if (s === null) return;
    ctx.save(); ctx.beginPath(); ctx.rect(x, top ? y : y + h / 2, w, h / 2); ctx.clip();
    ctx.translate(0, y + h / 2); ctx.scale(1, sc); ctx.translate(0, -(y + h / 2));
    ctx.fillStyle = top ? '#2B3038' : '#262A31'; ctx.fillRect(x, y, w, h);
    text(s, x + w / 2, y + h * .76, font, col, 'center', 0, false);
    ctx.restore();
  };
  if (p >= 1) { half(to, true); half(to, false); }
  else if (p <= 0) { half(from, true); half(from, false); }
  else { half(to, true); half(from, false); if (p < .5) half(from, true, 1 - p * 2); else half(to, false, (p - .5) * 2); }
  ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x, y + h / 2 - 1.5, w, 3);
}
// a row of flip tiles spelling a value, each tile a little later than the last
export function flipBoard(x, y, from, to, t0, t, tw_ = 120, th = 170, gap = 10, col = C.lemon, size = 140) {
  const n = Math.max(from.length, to.length);
  const a = from.padStart(n, ' '), b = to.padStart(n, ' ');
  for (let i = 0; i < n; i++) flipTile(x + i * (tw_ + gap), y, tw_, th, a[i], b[i], t0 + i * .07, t, F.b8(size), col);
  TX.push({ id: 'board', text: to, x0: x, y0: y, x1: x + n * (tw_ + gap), y1: y + th });
  return n * (tw_ + gap) - gap;
}
export function wipeBand(bx) {
  ctx.fillStyle = C.lemon; ctx.fillRect(bx - 84, 0, 84, H);
  ctx.fillStyle = C.ink; ctx.fillRect(bx, 0, 5, H);
  ctx.fillStyle = C.gold; ctx.fillRect(bx + 5, 0, 14, H);
}
// horizontal bar that grows from x
export function hbar(x, y, w, h, k, color) { if (k <= 0) return; ctx.fillStyle = color; ctx.fillRect(x, y, w * eo(clamp(k)), h); }
export function vbar(x, yBase, w, h, k, color) { if (k <= 0) return; const hh = h * eo(clamp(k)); ctx.fillStyle = color; ctx.fillRect(x, yBase - hh, w, hh); }
export function dashed(x0, y0, x1, y1, color, lw = 4, dash = [14, 10]) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
}
