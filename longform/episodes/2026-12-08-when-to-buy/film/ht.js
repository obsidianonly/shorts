// Halftone Dossier toolkit (Canvas 2D, 1920x1080), written for this episode after the style guide
// (lemo-opuscar styles/halftone-dossier/STYLE.md): cream paper multiplied over everything, flat inks, halftone dots
// for shading, headlines that pop in per character with a misregistered shadow, stamps that slam, folders, simple
// thick-outlined characters and data charts. Every draw helper takes its appearance time `ta` and reads S.t.
export const S = { g: null, t: 0, tx: [], shakes: [], night: false };
export const INK = {
  paper: '#F3E8D2', paper2: '#E9D9B8', navy: '#1E2140', cobalt: '#4361EE', yellow: '#FFC23C', red: '#E5383B',
  teal: '#16A08A', night: '#1A1D3A', nightDot: '#2F3570',
};
export const W = 1920, H = 1080, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const E = {
  back: p => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
  out: p => 1 - Math.pow(1 - p, 3), inOut: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
};
// 0 before ta, then an overshooting 0 -> 1 over d seconds
export function pop(ta, d = .38) {
  if (ta == null || S.t < ta) return 0;
  return E.back(clamp((S.t - ta) / d));
}
export const prog = (ta, d) => ta == null || S.t < ta ? 0 : clamp((S.t - ta) / d);
export function hash(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export function font(size, w = 700) { return `${w} ${size}px Mitr`; }
const SEGM = new Intl.Segmenter('th', { granularity: 'grapheme' });
export function measure(s, size, w = 700) { const g = S.g; g.font = font(size, w); return g.measureText(s).width; }
export function fit(s, size, maxW, w = 700) { const m = measure(s, size, w); return m > maxW ? Math.floor(size * maxW / m) : size; }

// ---------- paper & grain ----------
let PAPER = null;
export function buildPaper() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  // low-frequency mottling: a small random tile scaled up
  const t = document.createElement('canvas'); t.width = 48; t.height = 27;
  const tg = t.getContext('2d'), id = tg.createImageData(48, 27);
  for (let i = 0; i < 48 * 27; i++) { const v = 236 + hash(i * 3.1) * 19; id.data.set([v + 4, v, v - 8, 255], i * 4); }
  tg.putImageData(id, 0, 0);
  g.imageSmoothingEnabled = true; g.drawImage(t, 0, 0, W, H);
  // fine per-pixel noise with a warm bias
  const big = g.getImageData(0, 0, W, H), d = big.data;
  for (let i = 0; i < d.length; i += 4) { const n = (hash(i * .37) - .5) * 14; d[i] += n + 2; d[i + 1] += n; d[i + 2] += n - 3; }
  g.putImageData(big, 0, 0);
  // vignette + a faint centre fold
  const v = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(150,120,80,.32)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(120,95,60,.08)'; g.fillRect(W / 2 - 2, 0, 3, H);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(W / 2 + 1, 0, 2, H);
  PAPER = c;
}
export function paperOver() {           // multiply the paper over the whole frame, then dust on the print
  const g = S.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.drawImage(PAPER, 0, 0);
  g.globalCompositeOperation = 'source-over';
  const f = Math.floor(S.t * 15);         // reseeded every 2 frames
  for (let i = 0; i < 260; i++) {
    const x = hash(f * 1000 + i) * W, y = hash(f * 2000 + i * 7) * H, r = .8 + hash(f + i * 13) * 1.8;
    g.fillStyle = i % 4 ? 'rgba(243,232,210,.55)' : 'rgba(30,33,64,.35)';
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  g.restore();
}
export function ground() {
  const g = S.g; g.fillStyle = S.night ? INK.night : INK.paper; g.fillRect(-60, -60, W + 120, H + 120);
}

// ---------- halftone ----------
// dots over a box: dens(u, v) in 0..1 (u, v = 0..1 inside the box), rotated screen, radius = dens * step * k
export function dots(x, y, w, h, col, dens, o = {}) {
  const g = S.g, step = o.step || 22, ang = (o.ang ?? 15) * Math.PI / 180, k = (o.k ?? .68) * (o.grow ?? 1);
  if (k <= 0) return;
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = col; g.beginPath();
  const cx = x + w / 2, cy = y + h / 2, R = Math.hypot(w, h) / 2 + step, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let a = -R; a <= R; a += step) for (let b = -R; b <= R; b += step) {
    const px = cx + a * ca - b * sa, py = cy + a * sa + b * ca;
    if (px < x - step || px > x + w + step || py < y - step || py > y + h + step) continue;
    const r = clamp(dens((px - x) / w, (py - y) / h)) * step * k;
    if (r < .6) continue;
    g.moveTo(px + r, py); g.arc(px, py, r, 0, TAU);
  }
  g.fill(); g.restore();
}
export const radial = (u0, v0, r0) => (u, v) => 1 - Math.hypot(u - u0, (v - v0) * .56) / r0;
export const edge = (m = .22) => (u, v) => { const d = Math.min(u, v, 1 - u, 1 - v); return 1 - d / m; };
export const ramp = (a = 1, b = 0) => (u, v) => lerp(a, b, v);

// ---------- text ----------
// headline: the whole line drops in and squashes (Thai is shaped as one run), wiped in left to right, with a
// misregistered shadow (+7/+7) in cobalt (multiplied on paper)
export function headline(s, x, y, size, ta, o = {}) {
  if (ta == null || S.t < ta) return;
  const g = S.g, col = o.col || (S.night ? INK.paper : INK.navy), sh = o.shadow ?? (S.night ? INK.red : INK.cobalt);
  const maxW = o.maxW || 1700; size = fit(s, size, maxW, o.w || 700);
  g.font = font(size, o.w || 700);
  const total = g.measureText(s).width;
  const x0 = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x;
  const p = clamp((S.t - ta) / .45), dy = (1 - E.out(clamp(p * 1.6))) * -40, sq = 1 + Math.sin(clamp(p * 1.6) * Math.PI) * .08;
  g.save(); g.beginPath(); g.rect(x0 - 20, y - size * 1.4, (total + 60) * E.out(p), size * 2); g.clip();
  g.translate(x0 + total / 2, y + dy); g.scale(1 / sq, sq); g.translate(-(x0 + total / 2), -y);
  g.font = font(size, o.w || 700); g.textBaseline = 'alphabetic';
  g.globalCompositeOperation = S.night ? 'source-over' : 'multiply'; g.globalAlpha = .8;
  g.fillStyle = sh; g.fillText(s, x0 + 7, y + 7);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = col; g.fillText(s, x0, y);
  g.restore();
  S.tx.push({ s, x: x0, y: y - size, w: total, h: size * 1.2 });
}
// plain text (labels): pops as one piece
export function label(s, x, y, size, ta, o = {}) {
  const k = o.now ? 1 : pop(ta, .3); if (k <= 0) return;
  const g = S.g; size = o.maxW ? fit(s, size, o.maxW, o.w || 500) : size;
  g.save(); g.font = font(size, o.w || 500); g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'alphabetic';
  g.translate(x, y); g.scale(k, k);
  if (o.shadow) { g.fillStyle = o.shadow; g.fillText(s, 4, 4); }
  g.fillStyle = o.col || (S.night ? INK.paper : INK.navy); g.fillText(s, 0, 0); g.restore();
  const wd = measure(s, size, o.w || 500), lx = o.align === 'center' ? x - wd / 2 : o.align === 'right' ? x - wd : x;
  S.tx.push({ s, x: lx, y: y - size, w: wd, h: size * 1.2 });
}
// a pill chip: dark ink, paper text (HUD, tags)
export function chip(s, x, y, size, ta, o = {}) {
  const k = o.now ? 1 : pop(ta, .3); if (k <= 0) return;
  const g = S.g, wd = measure(s, size, 500) + size * 1.1, ht = size * 1.55;
  const lx = o.align === 'center' ? x - wd / 2 : o.align === 'right' ? x - wd : x;
  g.save(); g.translate(lx + wd / 2, y); g.scale(k, k);
  g.fillStyle = o.shadow || INK.cobalt; rr(-wd / 2 + 6, -ht / 2 + 6, wd, ht, ht / 2); g.fill();
  g.fillStyle = o.bg || INK.navy; rr(-wd / 2, -ht / 2, wd, ht, ht / 2); g.fill();
  g.fillStyle = o.col || INK.paper; g.font = font(size, 500); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(s, 0, size * .06); g.restore();
  S.tx.push({ s, x: lx, y: y - ht / 2, w: wd, h: ht });
}
export function rr(x, y, w, h, r) { const g = S.g; g.beginPath(); g.roundRect(x, y, w, h, r); }

// giant numeral: flat fill overprinted with a halftone clipped to the glyphs
const OFF = document.createElement('canvas'); OFF.width = W; OFF.height = H;
export function numeral(s, x, y, size, ta, o = {}) {
  const k = pop(ta, .42); if (k <= 0) return;
  const g = S.g, fill = o.fill || INK.yellow, dot = o.dot || INK.red, align = o.align || 'left';
  size = fit(s, size, o.maxW || (align === 'left' ? Math.min(1700, W - 50 - x) : 1700), 700);
  const og = OFF.getContext('2d'); og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, W, H);
  og.font = font(size, 700); og.textAlign = align; og.textBaseline = 'alphabetic';
  const wd = og.measureText(s).width, lx = align === 'center' ? x - wd / 2 : align === 'right' ? x - wd : x;
  og.fillStyle = fill; og.fillText(s, x, y);
  // dots, multiplied inside the glyphs
  const g2 = S.g; S.g = og; og.globalCompositeOperation = 'source-atop';
  dots(lx - 20, y - size, wd + 40, size * 1.15, dot, ramp(.15, .75), { step: Math.max(14, size / 14), ang: 45 });
  S.g = g2; og.globalCompositeOperation = 'source-over';
  g.save();
  const cx = lx + wd / 2, cy = y - size * .4;
  g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy);
  g.globalCompositeOperation = S.night ? 'source-over' : 'multiply';
  g.drawImage(OFF, 9, 9); g.globalCompositeOperation = 'source-over';
  g.drawImage(OFF, 0, 0);
  if (o.stroke) { g.lineWidth = 6; g.strokeStyle = INK.navy; g.font = font(size, 700); g.textAlign = align; g.strokeText(s, x, y); }
  g.restore();
  S.tx.push({ s, x: lx, y: y - size * .8, w: wd, h: size * .9 });
}

// ---------- stamps ----------
const STAMPS = new Map();
function stampImage(key, lines, col) {
  if (STAMPS.has(key)) return STAMPS.get(key);
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const L = lines.map(([s, sz]) => ({ s, sz })); let wd = 0, ht = 0;
  for (const l of L) { g.font = font(l.sz, 700); wd = Math.max(wd, g.measureText(l.s).width); ht += l.sz * 1.18; }
  const pad = 34; c.width = Math.ceil(wd + pad * 2 + 20); c.height = Math.ceil(ht + pad * 1.4 + 20);
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 10;
  g.beginPath(); g.roundRect(10, 10, c.width - 20, c.height - 20, 22); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.roundRect(24, 24, c.width - 48, c.height - 48, 14); g.stroke();
  let yy = 10 + pad * .7; g.textAlign = 'center'; g.textBaseline = 'top';
  for (const l of L) { g.font = font(l.sz, 700); g.fillText(l.s, c.width / 2, yy + l.sz * .02); yy += l.sz * 1.18; }
  // rough ink: punch speckles out of the print
  g.globalCompositeOperation = 'destination-out';
  let n = 0; for (const ch of key) n = (n * 31 + ch.charCodeAt(0)) % 99991;
  for (let i = 0; i < 520; i++) {
    const x = hash(n + i) * c.width, y = hash(n * 2 + i * 3) * c.height, r = .6 + hash(n + i * 5) * 2.6;
    g.globalAlpha = .4 + hash(i + n) * .6; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  STAMPS.set(key, c); return c;
}
// stamp([[text, size], ...], cx, cy, ta, col, rot deg): slams in (2.6x -> 1x in 0.09 s, then a small bounce)
export function stamp(lines, cx, cy, ta, col = INK.red, rot = -8) {
  if (ta == null || S.t < ta) return;
  const img = stampImage(lines.map(l => l.join('|')).join('/') + col, lines, col);
  const k = S.t - ta, sc = k < .09 ? lerp(2.6, 1, (k / .09) ** 2) : 1 + .05 * Math.exp(-(k - .09) * 12) * Math.cos((k - .09) * 40);
  const g = S.g; g.save(); g.translate(cx, cy); g.rotate(rot * Math.PI / 180); g.scale(sc, sc);
  g.globalAlpha = .93 * clamp(k / .05); g.globalCompositeOperation = S.night ? 'source-over' : 'multiply';
  g.drawImage(img, -img.width / 2, -img.height / 2); g.restore();
  S.tx.push({ s: lines.map(l => l[0]).join(' '), x: cx - img.width / 2, y: cy - img.height / 2, w: img.width, h: img.height, stamp: 1 });
}

// ---------- props ----------
// a manila case folder with a tab label
export function folder(x, y, w, h, ta, tab, o = {}) {
  const k = pop(ta, .42); if (k <= 0) return;
  const g = S.g; g.save();
  g.translate(x + w / 2, y + h); g.scale(1, k); g.translate(-(x + w / 2), -(y + h));
  g.fillStyle = INK.cobalt; rr(x + 10, y + 10, w, h, 18); g.fill();
  g.fillStyle = o.fill || '#EBCB8B'; g.strokeStyle = INK.navy; g.lineWidth = 6;
  g.beginPath(); g.moveTo(x, y + 40); g.lineTo(x + 40, y); g.lineTo(x + 360, y); g.lineTo(x + 390, y + 40);
  g.lineTo(x + w, y + 40); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); g.fill(); g.stroke();
  dots(x, y + 40, w, h - 40, 'rgba(160,110,40,.35)', edge(.25), { step: 20 });
  if (tab) { g.fillStyle = INK.navy; g.font = font(32, 700); g.textBaseline = 'middle'; g.fillText(tab, x + 52, y + 24); }
  g.restore();
}
// a sheet of paper (exhibit card) with a pin
export function sheet(x, y, w, h, ta, o = {}) {
  const k = pop(ta, .38); if (k <= 0) return;
  const g = S.g; g.save(); const cx = x + w / 2, cy = y + h / 2;
  g.translate(cx, cy); g.rotate((o.rot || 0) * Math.PI / 180); g.scale(k, k); g.translate(-cx, -cy);
  g.fillStyle = 'rgba(30,33,64,.25)'; rr(x + 12, y + 12, w, h, 10); g.fill();
  g.fillStyle = o.fill || '#FBF5E8'; g.strokeStyle = INK.navy; g.lineWidth = 5; rr(x, y, w, h, 10); g.fill(); g.stroke();
  if (o.pin !== false) { g.fillStyle = INK.red; g.beginPath(); g.arc(cx, y + 18, 13, 0, TAU); g.fill(); g.stroke(); }
  g.restore();
}
// a chunky investor: capsule body, round head, glossy eyes; face: happy | calm | sad | worried | shock
export function person(cx, by, s, col, ta, face = 'calm', o = {}) {
  const k = pop(ta, .4); if (k <= 0) return;
  const g = S.g, f = Math.floor(S.t * 10), j = (n) => (hash(f * 7 + n + cx) - .5) * 3;   // line boil, 10 fps
  const br = 1 + Math.sin(S.t * 2.2 + cx) * .015;
  g.save(); g.translate(cx, by); g.scale(k * s, k * s * br);
  g.lineWidth = 7; g.strokeStyle = INK.navy; g.lineJoin = 'round';
  g.fillStyle = col; g.beginPath(); g.roundRect(-70 + j(1), -170, 140, 175, 60); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(0, -80, 40, 50, 0, 0, TAU); g.fill();
  g.fillStyle = '#F6D7B5'; g.beginPath(); g.arc(j(2), -235, 72, 0, TAU); g.fill(); g.stroke();
  if (o.hat) { g.fillStyle = o.hat; g.beginPath(); g.ellipse(0, -300, 78, 20, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-48, -360, 96, 62, 12); g.fill(); g.stroke(); }
  if (o.halo) { g.strokeStyle = INK.yellow; g.lineWidth = 10; g.beginPath(); g.ellipse(0, -322, 62, 16, 0, 0, TAU); g.stroke(); g.strokeStyle = INK.navy; g.lineWidth = 7; }
  const blink = ((S.t + cx * .013) % 3.7) < .12, sq = face === 'happy';
  for (const ex of [-26, 26]) {
    if (blink || sq) { g.beginPath(); g.arc(ex, -238, 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    g.fillStyle = INK.navy; g.beginPath(); g.ellipse(ex, -240, 11, face === 'shock' ? 16 : 13, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 4, -245, 4, 0, TAU); g.fill(); g.beginPath(); g.arc(ex - 3, -235, 2, 0, TAU); g.fill();
  }
  g.beginPath();
  if (face === 'happy' || face === 'calm') g.arc(0, -212, face === 'happy' ? 24 : 16, .15 * Math.PI, .85 * Math.PI);
  else if (face === 'sad') g.arc(0, -190, 18, 1.2 * Math.PI, 1.8 * Math.PI);
  else if (face === 'shock') { g.ellipse(0, -200, 12, 16, 0, 0, TAU); }
  else { g.moveTo(-18, -200); g.quadraticCurveTo(-6, -210, 0, -200); g.quadraticCurveTo(6, -190, 18, -200); }
  g.stroke();
  if (face === 'worried' || face === 'sad') { g.fillStyle = '#7FC8F8'; g.beginPath(); g.ellipse(52, -262, 9, 14, 0, 0, TAU); g.fill(); }
  g.restore();
}
// arrow from (x1,y1) to (x2,y2), drawn over d seconds
export function arrow(x1, y1, x2, y2, ta, col = INK.navy, o = {}) {
  const p = E.out(prog(ta, o.d || .35)); if (p <= 0) return;
  const g = S.g, x = lerp(x1, x2, p), y = lerp(y1, y2, p), a = Math.atan2(y2 - y1, x2 - x1), w = o.w || 12;
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = w; g.lineCap = 'round';
  if (o.dash) g.setLineDash(o.dash);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x - Math.cos(a) * w * 1.6, y - Math.sin(a) * w * 1.6); g.stroke();
  g.setLineDash([]); g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a - .5) * w * 3.2, y - Math.sin(a - .5) * w * 3.2);
  g.lineTo(x - Math.cos(a + .5) * w * 3.2, y - Math.sin(a + .5) * w * 3.2); g.closePath(); g.fill(); g.restore();
}
// a bar growing up from base y (value v of max m), halftone shaded
export function bar(x, base, w, hMax, v, m, ta, col, o = {}) {
  const p = E.out(prog(ta, o.d || .6)); if (p <= 0) return 0;
  const g = S.g, h = hMax * v / m * p;
  g.fillStyle = INK.cobalt; g.globalCompositeOperation = 'multiply'; g.fillRect(x + 8, base - h + 8, w, h);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = col; g.fillRect(x, base - h, w, h);
  dots(x, base - h, w, h, 'rgba(30,33,64,.35)', ramp(.1, .55), { step: 18, ang: 45 });
  g.strokeStyle = INK.navy; g.lineWidth = 5; g.strokeRect(x, base - h, w, h);
  return h;
}
// a redaction bar that prints over (or lifts off) a region
export function redact(x, y, w, h, ta, o = {}) {
  const p = E.out(prog(ta, .3)); if (p <= 0) return;
  const g = S.g; g.fillStyle = INK.navy; g.fillRect(x, y, w * p, h);
}
// a line chart of a dated series in a box; reveal p (0..1); returns a helper to place markers
export function chart(sr, box, ta, dur, col, o = {}) {
  const { x, y, w, h } = box, n = sr.v.length, lo = o.lo ?? Math.min(...sr.v) * .97, hi = o.hi ?? Math.max(...sr.v) * 1.02;
  const X = i => x + w * i / (n - 1), Y = v => y + h - h * (v - lo) / (hi - lo);
  const p = o.upto != null ? clamp(o.upto) : ta == null || S.t < ta ? 0 : E.inOut(clamp((S.t - ta) / dur));
  const g = S.g;
  if (o.upto != null ? o.upto > 0 || S.t >= ta : S.t >= (ta ?? 1e9) - .3) {
    g.strokeStyle = S.night ? 'rgba(243,232,210,.25)' : 'rgba(30,33,64,.18)'; g.lineWidth = 2;
    for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(x, y + h * k / 4); g.lineTo(x + w, y + h * k / 4); g.stroke(); }
  }
  const m = Math.max(1, Math.floor(p * (n - 1)));
  if (p > 0) {
    if (o.area !== false) {
      g.save(); g.beginPath(); g.moveTo(X(0), y + h);
      for (let i = 0; i <= m; i++) g.lineTo(X(i), Y(sr.v[i])); g.lineTo(X(m), y + h); g.closePath(); g.clip();
      dots(x, y, w, h, o.areaCol || col, ramp(.2, .7), { step: 18, ang: 30, k: .5 }); g.restore();
    }
    g.save(); g.strokeStyle = col; g.lineWidth = o.lw || 8; g.lineJoin = 'round'; g.beginPath();
    for (let i = 0; i <= m; i++) i ? g.lineTo(X(i), Y(sr.v[i])) : g.moveTo(X(i), Y(sr.v[i]));
    g.stroke(); g.restore();
  }
  const idx = d => { let i = sr.d.indexOf(d); if (i < 0) i = sr.d.findIndex(z => z >= d); return i; };
  return { X, Y, idx, shown: i => i <= m && p > 0, pt: d => { const i = idx(d); return [X(i), Y(sr.v[i])]; } };
}
// a marker dot + label at a point once the chart has reached it
export function marker(c, d, ta, txt, col, o = {}) {
  const i = c.idx(d); if (!c.shown(i) || S.t < ta) return;
  const [px, py] = c.pt(d), k = pop(ta, .3), g = S.g;
  g.save(); g.fillStyle = col; g.strokeStyle = INK.navy; g.lineWidth = 5;
  g.beginPath(); g.arc(px, py, 14 * k, 0, TAU); g.fill(); g.stroke(); g.restore();
  if (txt) chip(txt, px + (o.dx ?? 0), py + (o.dy ?? -60), o.size || 34, ta + .1, { bg: o.bg || INK.navy, align: o.align || 'center' });
}
// a semicircular gauge (VIX), value v of max m, needle eased toward v from ta
export function gauge(cx, cy, r, v, m, ta, o = {}) {
  const k = pop(ta, .4); if (k <= 0) return;
  const g = S.g; g.save(); g.translate(cx, cy); g.scale(k, k);
  const zones = o.zones || [[0, 20, INK.teal], [20, 30, INK.yellow], [30, 40, '#F28C38'], [40, m, INK.red]];
  for (const [a, b, c] of zones) {
    g.strokeStyle = c; g.lineWidth = 70; g.beginPath(); g.arc(0, 0, r, Math.PI + Math.PI * a / m, Math.PI + Math.PI * b / m); g.stroke();
  }
  g.strokeStyle = INK.navy; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, r + 38, Math.PI, TAU); g.stroke();
  g.beginPath(); g.arc(0, 0, r - 38, Math.PI, TAU); g.stroke();
  g.fillStyle = INK.navy; g.font = font(28, 500); g.textAlign = 'center';
  for (const tk of o.ticks || [0, 20, 40, 60, 80]) { const a = Math.PI + Math.PI * tk / m; g.fillText(String(tk), Math.cos(a) * (r + 72), Math.sin(a) * (r + 72) + 10); }
  const val = o.from != null ? lerp(o.from, v, E.inOut(prog(o.vt ?? ta, o.vd ?? .9))) : v * E.out(prog(ta + .2, .9));
  const a = Math.PI + Math.PI * Math.min(val, m) / m;
  g.strokeStyle = INK.navy; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (r - 20), Math.sin(a) * (r - 20)); g.stroke();
  g.fillStyle = INK.red; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill(); g.stroke();
  g.restore();
}
// coin with a $ sign
export function coin(cx, cy, r, ta, o = {}) {
  const k = pop(ta, .3); if (k <= 0) return;
  const g = S.g; g.save(); g.translate(cx, cy + (o.drop ? (1 - E.out(prog(ta, .35))) * -120 : 0)); g.scale(k, k);
  g.fillStyle = o.col || INK.yellow; g.strokeStyle = INK.navy; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = INK.navy; g.font = font(r * 1.2, 700); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, r * .05);
  g.restore();
}
// screen shake registered by stamps and hits: [t0, amp px, dur]
export function shake(t0, amp = 14, dur = .35) { S.shakes.push([t0, amp, dur]); return t0; }
export function shakeOffset(t) {
  let dx = 0, dy = 0;
  for (const [t0, a, d] of S.shakes) { const k = (t - t0) / d; if (k < 0 || k > 1) continue; const q = (1 - k) * (1 - k) * a; dx += Math.sin(t * 91) * q; dy += Math.cos(t * 73) * q; }
  return [dx, dy];
}
// piecewise reveal of a series: steps [[t0, t1, i0, i1], ...] in index space, returns 0..1 of n points
export function reveal(n, steps) {
  let i = 0;
  for (const [t0, t1, i0, i1] of steps) { if (S.t < t0) break; i = lerp(i0, i1, E.inOut(clamp((S.t - t0) / Math.max(.01, t1 - t0)))); }
  return i / (n - 1);
}
