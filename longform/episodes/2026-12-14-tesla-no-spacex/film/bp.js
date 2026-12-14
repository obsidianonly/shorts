// Blueprint drafting engine (2D canvas). Sheet coordinates in "units"; the camera maps them to the 1920×1080 frame.
// White line work on a procedural cyanotype sheet; ink drawn on its own canvas so solids can occlude lines.
export const W = 1920, H = 1080;
export const SHEET = { w: 4200, h: 2600 };
export const INK = '#E7F0F9', RED = '#C23B2E';
export const WT = { out: 4.4, det: 3.0, thin: 1.9, hair: 1.3 };
export const DASH = { centre: [34, 7, 6, 7], hidden: [11, 7], phantom: [30, 6, 5, 6, 5, 6] };
export const HAND = 'Itim', MONO = "'IBM Plex Mono'";

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const prog = (t, t0, d) => clamp((t - t0) / Math.max(d, 1e-3));
export const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
export const easeOut = p => 1 - Math.pow(1 - p, 3);

// ---------- paper ----------
let PAPER = null, GRAIN = null;
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function makePaper() {
  const sc = .5, pw = SHEET.w * sc, ph = SHEET.h * sc;
  PAPER = document.createElement('canvas'); PAPER.width = pw; PAPER.height = ph;
  const g = PAPER.getContext('2d'), r = rng(20261214);
  // low-frequency fbm: noise grids at 4 octaves, upscaled with smoothing
  const A = [24, 59, 107], B = [42, 88, 166];
  g.fillStyle = `rgb(${A})`; g.fillRect(0, 0, pw, ph);
  for (const [cells, a] of [[6, .55], [14, .35], [34, .22], [80, .12]]) {
    const n = document.createElement('canvas'); n.width = cells; n.height = Math.round(cells * ph / pw) + 1;
    const ng = n.getContext('2d'), id = ng.createImageData(n.width, n.height);
    for (let i = 0; i < id.data.length; i += 4) { const v = r(); id.data[i] = B[0]; id.data[i + 1] = B[1]; id.data[i + 2] = B[2]; id.data[i + 3] = v * 255 * a; }
    ng.putImageData(id, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(n, 0, 0, pw, ph);
  }
  // coating streaks (horizontal), left-to-right fade
  for (let i = 0; i < 70; i++) { const y = r() * ph, hh = 2 + r() * 10; g.fillStyle = `rgba(${r() < .5 ? '12,30,70' : '70,120,190'},${.04 + r() * .05})`; g.fillRect(0, y, pw, hh); }
  const fade = g.createLinearGradient(0, 0, pw, 0); fade.addColorStop(0, 'rgba(10,25,60,.18)'); fade.addColorStop(1, 'rgba(90,140,210,.06)');
  g.fillStyle = fade; g.fillRect(0, 0, pw, ph);
  // fibres and specks
  for (let i = 0; i < 900; i++) {
    const x = r() * pw, y = r() * ph, a = r() * Math.PI, l = 3 + r() * 14;
    g.strokeStyle = `rgba(200,225,255,${.05 + r() * .08})`; g.lineWidth = .6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < .6 ? '230,240,255' : '5,15,40'},${.08 + r() * .2})`; g.fillRect(r() * pw, r() * ph, 1 + r() * 1.6, 1 + r() * 1.6); }
  // fold creases: one vertical, one horizontal (bright edge + dark edge + worn whitening)
  const fold = (x0, y0, x1, y1) => {
    for (const [d, c, w] of [[-1.5, 'rgba(4,12,35,.35)', 2], [1.5, 'rgba(210,230,255,.22)', 2], [0, 'rgba(160,195,240,.10)', 14]]) {
      g.strokeStyle = c; g.lineWidth = w; g.beginPath();
      const nx = y1 - y0 ? 1 : 0, ny = y1 - y0 ? 0 : 1;
      g.moveTo(x0 + nx * d, y0 + ny * d); g.lineTo(x1 + nx * d, y1 + ny * d); g.stroke();
    }
  };
  fold(pw * .5, 0, pw * .5, ph); fold(0, ph * .5, pw, ph * .5);
  // bleached edges
  const e = 40;
  for (const [x, y, w2, h2, gx0, gy0, gx1, gy1] of [[0, 0, pw, e, 0, 0, 0, e], [0, ph - e, pw, e, 0, ph, 0, ph - e], [0, 0, e, ph, 0, 0, e, 0], [pw - e, 0, e, ph, pw, 0, pw - e, 0]]) {
    const gr = g.createLinearGradient(gx0, gy0, gx1, gy1); gr.addColorStop(0, 'rgba(150,185,230,.30)'); gr.addColorStop(1, 'rgba(150,185,230,0)');
    g.fillStyle = gr; g.fillRect(x, y, w2, h2);
  }
  GRAIN = document.createElement('canvas'); GRAIN.width = 512; GRAIN.height = 512;
  const gg = GRAIN.getContext('2d'), id = gg.createImageData(512, 512), r2 = rng(7);
  for (let i = 0; i < id.data.length; i += 4) { const v = r2() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 12; }
  gg.putImageData(id, 0, 0);
}

// ---------- camera ----------
// keys: {t, x, y, z, d}: from t, move to (x,y,z) over d seconds (ease in-out); zoom interpolated in log space.
let KEYS = [];
export function camAt(t) {
  let c = { x: KEYS[0].x, y: KEYS[0].y, z: KEYS[0].z };
  for (let i = 1; i < KEYS.length; i++) {
    const k = KEYS[i]; if (t < k.t) break;
    const p = ease(prog(t, k.t, k.d ?? 2.2));
    c = { x: c.x + (k.x - c.x) * p, y: c.y + (k.y - c.y) * p, z: Math.exp(Math.log(c.z) + (Math.log(k.z) - Math.log(c.z)) * p) };
  }
  return c;
}
let CAM = { x: 0, y: 0, z: 1 };
const lw = w => w * Math.pow(CAM.z, .65) / CAM.z;   // screen width = sheet width × zoom^0.65
const dash = d => d ? d.map(v => v * Math.pow(CAM.z, .65) / CAM.z * 1.0) : [];

// ---------- draw-on primitives (all in sheet units, on the ink canvas) ----------
const segLen = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
function partial(pts, p) {
  if (p >= 1) return { pts, head: null };
  const L = segLen(pts) * p; let acc = 0; const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + d >= L) { const f = (L - acc) / (d || 1); const q = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; out.push(q); return { pts: out, head: q }; }
    acc += d; out.push(pts[i]);
  }
  return { pts: out, head: null };
}
export function nib(g, x, y) {
  const r = lw(9);
  const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.4); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.35, 'rgba(210,235,255,.45)'); gr.addColorStop(1, 'rgba(210,235,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill();
}
export function poly(g, pts, p, o = {}) {
  if (p <= 0 || pts.length < 2) return;
  const { pts: q, head } = partial(pts, p);
  g.save(); g.strokeStyle = o.color || INK; g.lineWidth = lw(o.w ?? WT.det); g.lineCap = 'round'; g.lineJoin = 'round';
  g.setLineDash(dash(o.dash)); g.globalAlpha *= o.alpha ?? 1;
  g.beginPath(); g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) g.lineTo(q[i][0], q[i][1]); if (o.close && p >= 1) g.closePath(); g.stroke();
  g.restore();
  if (head && !o.nonib) nib(g, head[0], head[1]);
}
export const rectPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
export const circPts = (cx, cy, r, a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2, n = 72) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
export function knock(g, pts) {   // fill with "paper": removes ink underneath
  g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); g.restore();
}
export function hatch(g, pts, p, o = {}) {
  if (p <= 0) return;
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const sp = o.sp ?? 14, ang = o.ang ?? Math.PI / 4, span = (x1 - x0) + (y1 - y0);
  g.save(); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) g.lineTo(q[0], q[1]); g.closePath(); g.clip();
  g.strokeStyle = INK; g.lineWidth = lw(o.w ?? WT.hair); g.globalAlpha *= o.alpha ?? .85; g.setLineDash(dash(o.dash));
  const n = Math.floor(span / sp), m = Math.ceil(n * p);
  for (let i = 0; i < m; i++) { const c = x0 - (y1 - y0) + i * sp; g.beginPath(); g.moveTo(c, y1); g.lineTo(c + (y1 - y0) / Math.tan(ang), y0); g.stroke(); }
  g.restore();
}
// write-on lettering: clip grows left to right with a nib at the edge
export function text(g, s, x, y, size, p, o = {}) {
  if (p <= 0) return 0;
  g.save(); g.font = `${o.weight || 400} ${size}px ${o.font || HAND}`; g.textBaseline = o.base || 'alphabetic';
  const w = g.measureText(s).width, al = o.align || 'left', x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  if (o.plate) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(x0 - size * .25, y - size * .95, w + size * .5, size * 1.25); g.restore(); }
  if (p < 1) { g.beginPath(); g.rect(x0 - 4, y - size * 1.4, w * p + 4, size * 2); g.clip(); }
  g.fillStyle = o.color || INK; g.globalAlpha *= o.alpha ?? 1; g.fillText(s, x0, y);
  g.restore();
  if (p < 1 && !o.nonib) nib(g, x0 + w * p, y - size * .35);
  return w;
}
export function measure(g, s, size, font = HAND) { g.save(); g.font = `400 ${size}px ${font}`; const w = g.measureText(s).width; g.restore(); return w; }
// dimension line between two points with extension offset `off` (perpendicular), label centred on a paper plate
export function dim(g, x1, y1, x2, y2, label, p, o = {}) {
  if (p <= 0) return;
  const off = o.off ?? 0, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * off, ny = dx / L * off;
  const a = [x1 + nx, y1 + ny], b = [x2 + nx, y2 + ny];
  if (off) { poly(g, [[x1, y1], [a[0] + nx * .12, a[1] + ny * .12]], prog(p, 0, .3), { w: WT.hair, nonib: true }); poly(g, [[x2, y2], [b[0] + nx * .12, b[1] + ny * .12]], prog(p, 0, .3), { w: WT.hair, nonib: true }); }
  const q = prog(p, .2, .5);
  // grow from the middle outwards
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  poly(g, [m, [m[0] + (a[0] - m[0]) * q, m[1] + (a[1] - m[1]) * q]], 1, { w: WT.thin, nonib: true });
  poly(g, [m, [m[0] + (b[0] - m[0]) * q, m[1] + (b[1] - m[1]) * q]], 1, { w: WT.thin, nonib: true });
  if (q >= 1) for (const [pt, s] of [[a, 1], [b, -1]]) {   // arrowheads
    const ux = dx / L * s, uy = dy / L * s, al = 22, aw = 7;
    g.save(); g.fillStyle = INK; g.beginPath(); g.moveTo(pt[0], pt[1]); g.lineTo(pt[0] + ux * al - uy * aw, pt[1] + uy * al + ux * aw); g.lineTo(pt[0] + ux * al + uy * aw, pt[1] + uy * al - ux * aw); g.closePath(); g.fill(); g.restore();
  }
  if (label) {
    const ang = Math.atan2(dy, dx), up = ang > Math.PI / 2 || ang < -Math.PI / 2 ? ang + Math.PI : ang;
    g.save(); g.translate(m[0], m[1]); g.rotate(up);
    text(g, label, 0, (o.size ?? 40) * .36 + (o.lift ?? 0), o.size ?? 40, prog(p, .55, .45), { align: 'center', plate: true, font: o.font || MONO, nonib: true });
    g.restore();
  }
}
// numbered balloon with leader
export function balloon(g, n, x, y, tx, ty, p, o = {}) {
  if (p <= 0) return;
  const r = o.r ?? 34;
  poly(g, [[tx, ty], [x - (x - tx) / Math.hypot(x - tx, y - ty) * r, y - (y - ty) / Math.hypot(x - tx, y - ty) * r]], prog(p, 0, .5), { w: WT.hair });
  if (prog(p, 0, .5) >= 1) { g.save(); g.fillStyle = INK; g.beginPath(); g.arc(tx, ty, lw(5), 0, 7); g.fill(); g.restore(); }
  knock(g, circPts(x, y, r, 0, 7, 36));
  poly(g, circPts(x, y, r), prog(p, .4, .4), { w: WT.thin, nonib: true });
  text(g, String(n), x, y + r * .42, r * 1.1, prog(p, .7, .3), { align: 'center', font: MONO, nonib: true });
}
// gauge: semicircle 0..max with a needle
export function gauge(g, cx, cy, r, max, val, p, o = {}) {
  if (p <= 0) return;
  poly(g, circPts(cx, cy, r, Math.PI, Math.PI * 2, 60), prog(p, 0, .4), { w: WT.det });
  const ticks = o.ticks ?? 4;
  for (let i = 0; i <= ticks; i++) { const a = Math.PI + Math.PI * i / ticks, q = prog(p, .2 + i * .04, .2); poly(g, [[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22)]], q, { w: WT.thin, nonib: true }); if (q >= 1 && o.labels) text(g, `${Math.round(max * i / ticks)}`, cx + Math.cos(a) * (r + 30), cy + Math.sin(a) * (r + 30) + 10, 26, 1, { align: 'center', font: MONO, nonib: true, alpha: .7 }); }
  const n = easeOut(prog(p, .45, .55)), a = Math.PI + Math.PI * clamp(val / max) * n;
  if (n > 0) { poly(g, [[cx, cy], [cx + Math.cos(a) * (r - 30), cy + Math.sin(a) * (r - 30)]], 1, { w: WT.out, nonib: true }); g.save(); g.fillStyle = INK; g.beginPath(); g.arc(cx, cy, 10, 0, 7); g.fill(); g.restore(); }
}

// ---------- sheet furniture ----------
export const REVS = ['ดีลล่ม', 'รถยนต์', 'พลังงาน', 'FSD / Robotaxi', 'Optimus', 'ราคาหุ้น'];
function furniture(g, ch, T, t) {
  const W2 = SHEET.w, H2 = SHEET.h;
  // border (static), drawn on at ch1 start
  const pb = ch === 1 ? prog(t, .3, 2.2) : 1;
  poly(g, rectPts(60, 60, W2 - 120, H2 - 120), pb, { w: WT.out, nonib: true });
  poly(g, rectPts(84, 84, W2 - 168, H2 - 168), pb, { w: WT.hair, nonib: true });
  // header
  const ph = ch === 1 ? prog(t, 1.2, 2.4) : 1;
  text(g, 'TESLA, INC.  ·  GENERAL ARRANGEMENT', 150, 205, 96, ph, { font: HAND });
  poly(g, [[150, 232], [150 + 1700 * ph, 232]], 1, { w: WT.det, nonib: true }); poly(g, [[150, 246], [150 + 1700 * ph, 246]], 1, { w: WT.hair, nonib: true });
  text(g, 'ถอดชิ้นส่วนบริษัท หลังดีลควบรวม SpaceX ล่ม  ·  ข้อมูลถึง 11 ธ.ค. 2026', 2000, 200, 44, ch === 1 ? prog(t, 2.6, 1.6) : 1, { font: HAND, alpha: .85 });
  // title block (bottom right)
  const bx = 2760, by = 2300, bw = 1340, bh = 200;
  poly(g, rectPts(bx, by, bw, bh), pb, { w: WT.det, nonib: true });
  for (let i = 1; i < 6; i++) poly(g, [[bx + i * bw / 6, by + 60], [bx + i * bw / 6, by + bh]], pb, { w: WT.hair, nonib: true });
  poly(g, [[bx, by + 60], [bx + bw, by + 60]], pb, { w: WT.hair, nonib: true });
  text(g, 'REV.', bx + 18, by + 44, 30, pb, { font: MONO, nonib: true }); text(g, 'STATUS:', bx + 640, by + 44, 30, pb, { font: MONO, nonib: true });
  for (let i = 0; i < 6; i++) {
    const done = i + 1 < ch, now = i + 1 === ch, q = done ? 1 : now ? prog(t, 3, 1.2) : 0;
    text(g, `${i + 1}`, bx + i * bw / 6 + 18, by + 104, 28, q, { font: MONO, nonib: true });
    text(g, REVS[i], bx + i * bw / 6 + 18, by + 160, 30, q, { font: HAND, nonib: true });
  }
  // general notes (bottom left)
  text(g, 'GENERAL NOTES', 150, 2360, 40, pb, { font: MONO, nonib: true });
  text(g, '1. ตัวเลขทั้งหมดเป็นดอลลาร์สหรัฐ จากเอกสาร Tesla ต่อ ก.ล.ต. สหรัฐ (8-K, 10-Q, Q3 2026 Update)', 150, 2420, 34, pb, { nonib: true, alpha: .85 });
  text(g, '2. ราคาหุ้นและความเห็นนักวิเคราะห์จากข่าว  ·  เพื่อการศึกษา ไม่ใช่คำแนะนำการลงทุน', 150, 2470, 34, pb, { nonib: true, alpha: .85 });
}

// ---------- page state ----------
const S = { ch: 1, els: [], t: 0, tx: [] };
let INKC = null, IG = null;
export const BEATS = [];
// an element: {t0, t1?, fade?, draw(g, t)}; elements of earlier figures come pre-drawn (t0 = -1e3)
export function init(g, data, seg, ch, CHAPTERS) {
  S.ch = ch;
  makePaper();
  INKC = document.createElement('canvas'); INKC.width = W; INKC.height = H; IG = INKC.getContext('2d');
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
  const PAST = () => -1e3;
  const N = (fact, i = 0) => {
    const f = data.facts[fact];
    if (!f || f.numbers[i] === undefined) throw new Error(`data.json: no number ${i} in fact ${fact}`);
    return f.numbers[i];
  };
  const els = [];
  for (let k = 1; k < ch; k++) CHAPTERS[k]({ K: PAST, N, DUR: seg.total, els, past: true });
  const keys = CHAPTERS[ch]({ K, N, DUR: seg.total, els, past: false });
  S.els = els; KEYS = keys.sort((a, b) => a.t - b.t);
}
export function frame(g, t) {
  S.t = t;
  CAM = camAt(t);
  const tr = (gg) => gg.setTransform(CAM.z, 0, 0, CAM.z, W / 2 - CAM.x * CAM.z, H / 2 - CAM.y * CAM.z);
  // table + sheet shadow + paper
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0D1116'; g.fillRect(0, 0, W, H);
  tr(g);
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40 * CAM.z; g.shadowOffsetY = 16 * CAM.z; g.fillStyle = '#18336B'; g.fillRect(0, 0, SHEET.w, SHEET.h); g.restore();
  g.imageSmoothingEnabled = true; g.drawImage(PAPER, 0, 0, SHEET.w, SHEET.h);
  // ink
  IG.setTransform(1, 0, 0, 1, 0, 0); IG.clearRect(0, 0, W, H); tr(IG);
  furniture(IG, S.ch, 0, t);
  for (const e of S.els) {
    if (t < e.t0) continue;
    const fo = e.t1 !== undefined ? 1 - prog(t, e.t1, e.fade ?? .7) : 1;
    if (fo <= 0) continue;
    IG.save(); IG.globalAlpha = fo; e.draw(IG, t); IG.restore();
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.save(); g.filter = 'blur(1.6px)'; g.globalAlpha = .55; g.drawImage(INKC, 0, 0); g.restore();
  g.globalAlpha = .95; g.drawImage(INKC, 0, 0); g.globalAlpha = 1;
  // overlays on top of ink (stamp etc.)
  tr(g);
  for (const e of S.els) if (e.over && t >= e.t0) e.over(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const v = g.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.1); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'overlay'; g.drawImage(GRAIN, -((t * 397) % 512), -((t * 211) % 512), W + 1024, H + 1024); g.restore();
}
export const texts = () => S.tx.slice();
