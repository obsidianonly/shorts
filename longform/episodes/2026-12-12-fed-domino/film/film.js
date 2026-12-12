// Body film of "โดมิโนดอกเบี้ย Fed" in the Satellite Briefing style, drawn on a 2D canvas.
// Ground: real imagery plates (plates/plates.json: Web Mercator tile mosaics, grey = analyst's grade, c = true colour),
// nested coarse -> fine and faded in by resolution. Camera: centre + span (mercator units across the frame), log-zoom.
// Marks: white hairlines with a dark halo, anchored to the ground through one world->screen function (P()).
// One amber reading per screen in the right third. Instruments (altitude, scale bar, credit, date) in screen space.
// Chapters (chapters.js) build camera keys and timed marks, each keyed to the phrase that introduces it (K(say)).
import { CHAPTERS, PLATES_FOR } from './chapters.js';

export const W = 1920, H = 1080;
export const AMBER = '#FFBE55', WHITE = '#F2F5F6', INK = '#070B0E', BLUE = 'rgb(46,112,206)';
const FONT = "'Mitr'", MONO = "'IBM Plex Mono','Mitr'";
export const S = { g: null, t: 0, plates: {}, meta: {}, data: null, series: null, seg: null, ch: 1, tx: [] };

// ---------- geometry ----------
export function merc(lon, lat) {
  const s = Math.sin(lat * Math.PI / 180);
  return [(lon + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)];
}
export const PLACES = {
  usa: [-96.5, 38.2], dc: [-77.0457, 38.8929], phx: [-111.5935, 33.2150], phxc: [-111.95, 33.45],
  sv: [-121.9765, 37.4115], ny: [-74.0090, 40.7065],
};
const kmPerUnit = lat => 40075 * Math.cos(lat * Math.PI / 180);
// span (mercator units across 1920 px) for a view `km` wide at latitude lat
export const spanKm = (km, lat) => km / kmPerUnit(lat);

let CAM = { x: .5, y: .5, s: 1 };
export const P = (lon, lat) => {   // world -> screen
  const [x, y] = merc(lon, lat);
  return [(x - CAM.x) / CAM.s * W + W / 2, (y - CAM.y) / CAM.s * W + H / 2];
};

// ---------- timeline helpers ----------
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
export const easeOut = u => 1 - Math.pow(1 - u, 3);
export const prog = (t, t0, d) => clamp((t - t0) / d);

// camera keys: [{t, lon, lat, km}] -> CAM at t. Between keys: log-interpolated span, centre moved along with the zoom.
let KEYS = [];
function camAt(t) {
  let i = 0; while (i < KEYS.length - 1 && t >= KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[Math.min(i + 1, KEYS.length - 1)];
  const [ax, ay] = merc(a.lon, a.lat), [bx, by] = merc(b.lon, b.lat);
  const sa = spanKm(a.km, a.lat), sb = spanKm(b.km, b.lat);
  if (a === b || t <= a.t) {   // after the last key: keep creeping in (the camera never stops)
    const c = 1 - Math.min(.05, Math.max(0, t - a.t) * .004);
    return { x: ax, y: ay, s: sa * c };
  }
  const u = (b.ease || ease)(clamp((t - a.t) / (b.t - a.t)));
  const ls = Math.log(sa) + (Math.log(sb) - Math.log(sa)) * u;
  const lr = Math.abs(Math.log(sb / sa));
  // zooming: move the centre with the change of scale so the target arrives as the frame tightens
  const w = lr > .3 ? clamp(sb < sa ? (1 / Math.exp(ls) - 1 / sa) / (1 / sb - 1 / sa) : (Math.exp(ls) - sa) / (sb - sa)) : u;
  return { x: ax + (bx - ax) * w, y: ay + (by - ay) * w, s: Math.exp(ls) };
}

// ---------- plates ----------
function feather(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const m = document.createElement('canvas'); m.width = m.height = 64;
  const mg = m.getContext('2d'), id = mg.createImageData(64, 64);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const d = Math.min(x + .5, y + .5, 63.5 - x, 63.5 - y) / 5;
    id.data[(y * 64 + x) * 4 + 3] = 255 * clamp(d) * clamp(d);
  }
  mg.putImageData(id, 0, 0);
  g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true;
  g.drawImage(m, 0, 0, c.width, c.height);
  return c;
}
const loadImg = src => new Promise((ok, bad) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => bad(new Error(src)); im.src = src; });
export async function loadPlates(names, colour) {
  S.meta = await (await fetch('plates/plates.json')).json();
  await Promise.all(names.map(async n => {
    const m = S.meta[n], first = n === 'usa';
    const g = await loadImg(`plates/${n}_g.jpg`);
    const c = colour.includes(n) ? await loadImg(`plates/${n}_c.jpg`) : null;
    S.plates[n] = { ...m, name: n, g: first ? g : feather(g), c: c ? (first ? c : feather(c)) : null };
  }));
}
const ORDER = ['usa', 'wide', 'region', 'city', 'detail'];
function drawGround(g, colourMix) {
  g.fillStyle = INK; g.fillRect(0, 0, W, H);
  const list = Object.values(S.plates).sort((a, b) => ORDER.indexOf(a.name.split('_').pop() === 'usa' ? 'usa' : a.name.split('_').pop()) -
    ORDER.indexOf(b.name.split('_').pop() === 'usa' ? 'usa' : b.name.split('_').pop()));
  let credit = null;
  for (const p of list) {
    const X0 = (p.x0 - CAM.x) / CAM.s * W + W / 2, X1 = (p.x1 - CAM.x) / CAM.s * W + W / 2;
    const Y0 = (p.y0 - CAM.y) / CAM.s * W + H / 2, Y1 = (p.y1 - CAM.y) / CAM.s * W + H / 2;
    if (X1 < 0 || Y1 < 0 || X0 > W || Y0 > H || X1 - X0 < 6) continue;
    const ratio = (X1 - X0) / p.w;                     // screen px per image px
    const a = p.name === 'usa' ? 1 : clamp((ratio - .07) / .16);
    if (a <= 0) continue;
    g.globalAlpha = a; g.drawImage(p.g, X0, Y0, X1 - X0, Y1 - Y0);
    if (p.c && colourMix > 0) { g.globalAlpha = a * colourMix; g.drawImage(p.c, X0, Y0, X1 - X0, Y1 - Y0); }
    if (a > .5 && X0 < W / 2 && X1 > W / 2) credit = p;
  }
  g.globalAlpha = 1;
  return credit;
}

// ---------- marks ----------
export function halo(g, draw, w = 2) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = w + 4; draw(); g.stroke();
  g.strokeStyle = WHITE; g.lineWidth = w; draw(); g.stroke(); g.restore();
}
// polyline in screen space, drawn on to fraction p
export function line(g, pts, p = 1, w = 2, col = WHITE, dash = null) {
  if (p <= 0 || pts.length < 2) return null;
  let L = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  let rem = L * clamp(p), tip = pts[0];
  const path = () => {
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); let r = rem;
    for (let i = 1; i < pts.length && r > 0; i++) {
      const f = Math.min(1, r / seg[i - 1]);
      tip = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
      g.lineTo(tip[0], tip[1]); r -= seg[i - 1];
    }
  };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash);
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = w + 4; path(); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; path(); g.stroke(); g.restore();
  return tip;
}
// lock-on brackets that snap in with overshoot; p = 0..1 since the lock
export function reticle(g, x, y, r, p, col = WHITE) {
  if (p <= 0) return;
  const k = p < 1 ? 1 + 1.6 * (1 - easeOut(p)) * Math.cos(p * 9) : 1, R = r * k, l = r * .42;
  g.save(); g.globalAlpha = clamp(p * 3);
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
    line(g, [[x + sx * R, y + sy * (R - l)], [x + sx * R, y + sy * R], [x + sx * (R - l), y + sy * R]], 1, 2.4, col);
  g.fillStyle = col; g.fillRect(x - 2, y - 2, 4, 4);
  g.restore();
}
function textHalo(g, s, x, y, font, col = WHITE, align = 'left', a = 1) {
  g.save(); g.globalAlpha = a; g.font = font; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.lineJoin = 'round'; g.strokeStyle = 'rgba(3,5,7,.8)'; g.lineWidth = 7; g.strokeText(s, x, y);
  g.fillStyle = col; g.fillText(s, x, y); g.restore();
  S.tx.push({ text: s, x, y });
}
// ground label with a leader line from the point (x, y) to the text
export function label(g, x, y, s, p, { dx = 90, dy = -90, size = 36, sub = null, col = WHITE } = {}) {
  if (p <= 0) return;
  // flip to the other side (and keep inside the frame) when the text would leave the screen
  g.save(); g.font = `500 ${size}px ${FONT}`; const tw = Math.max(g.measureText(s).width, sub ? 24 * .62 * sub.length : 0); g.restore();
  if (dx >= 0 && x + dx + 34 + tw > W - 50) dx = -Math.abs(dx);
  else if (dx < 0 && x + dx - 34 - tw < 50) dx = Math.abs(dx);
  if (y + dy < 110) dy = Math.abs(dy); else if (y + dy > H - 200) dy = -Math.abs(dy);
  const lp = easeOut(clamp(p * 2)), tp = clamp(p * 2 - .5);
  const ex = x + dx * lp, ey = y + dy * lp;
  line(g, [[x, y], [ex, ey], [ex + (dx >= 0 ? 24 : -24) * lp, ey]], 1, 1.6);
  const tx = ex + (dx >= 0 ? 34 : -34), al = dx >= 0 ? 'left' : 'right';
  textHalo(g, s, tx, ey + size * .36, `500 ${size}px ${FONT}`, col, al, tp);
  if (sub) textHalo(g, sub, tx, ey + size * .36 + 38, `500 24px ${MONO}`, '#B8C0C4', al, tp);
  g.save(); g.globalAlpha = clamp(p * 4); g.fillStyle = WHITE; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.restore();
}
// rolling number: target string like "7.79%", "1,612", "52.3"; p = 0..1 of the roll
export function rollText(target, p) {
  const m = target.match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/);
  if (!m || p >= 1) return target;
  const dec = (m[2].split('.')[1] || '').length, v = parseFloat(m[2].replace(/,/g, '')) * easeOut(p);
  let s = v.toFixed(dec); if (m[2].includes(',')) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  return m[1] + s + m[3];
}
// the reading: label above, amber value, source note below, in the right third
export function reading(g, t, r, x = 1330, y = 470) {
  const p = prog(t, r.t0, .5), out = r.t1 ? 1 - prog(t, r.t1, .4) : 1;
  if (p <= 0 || out <= 0) return;
  const a = Math.min(p, out), roll = prog(t, r.t0 + .1, .9);
  const pop = roll >= 1 ? 1 + .06 * Math.max(0, 1 - (t - r.t0 - 1) * 5) : 1;
  g.save(); g.globalAlpha = a;
  line(g, [[x - 30, y - 150], [x - 30, y + 70]], 1, 1.4);
  const room = W - x - 50, fit = (txt_, px, w) => { g.save(); g.font = `${w} ${px}px ${FONT}`; const m = g.measureText(txt_).width; g.restore(); return m > room ? Math.max(22, Math.floor(px * room / m)) : px; };
  textHalo(g, r.label, x, y - 104, `500 ${fit(r.label, 40, 500)}px ${FONT}`, WHITE);
  g.save(); g.translate(x, y + 20); g.scale(pop, pop);
  textHalo(g, rollText(r.value, r.noroll ? 1 : roll), 0, 0, `700 ${fit(r.value, r.size || 120, 700)}px ${FONT}`, r.col || AMBER);
  g.restore();
  if (r.note) textHalo(g, r.note, x, y + 72, `500 24px ${MONO}`, '#AEB6BA');
  g.restore();
}

// ---------- hairline chart panel (locked nadir, ground dimmed) ----------
export function ym(s) { const [y, m] = s.split('-').map(Number); return y + (m - 1) / 12; }
export function panel(g, t, c) {
  const a = Math.min(prog(t, c.t0, .7), c.t1 ? 1 - prog(t, c.t1, .6) : 1);
  if (a <= 0) return;
  const { x0 = 170, x1 = 1220, y0 = 230, y1 = 800, from, to, lo, hi } = c;
  const X = d => x0 + (ym(d) - ym(from)) / (ym(to) - ym(from)) * (x1 - x0);
  const Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0);
  g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(4,7,9,.62)'; g.fillRect(0, 0, W, H);
  // axes and ticks
  line(g, [[x0, y1], [x1, y1]], 1, 1.4); line(g, [[x0, y0], [x0, y1]], 1, 1.4);
  for (let yr = Math.ceil(ym(from)); yr <= ym(to); yr++) {
    const x = X(`${yr}-01`); line(g, [[x, y1], [x, y1 + 12]], 1, 1.4);
    textHalo(g, String(yr), x, y1 + 46, `500 26px ${MONO}`, '#AEB6BA', 'center');
  }
  for (const v of c.ticks || []) {
    const y = Y(v); g.save(); g.globalAlpha = a * .35; line(g, [[x0, y], [x1, y]], 1, 1, WHITE, [4, 8]); g.restore();
    textHalo(g, (c.fmt || (q => q + '%'))(v), x0 - 18, y + 9, `500 24px ${MONO}`, '#AEB6BA', 'right');
  }
  if (c.title) textHalo(g, c.title, x0, y0 - 40, `500 34px ${FONT}`, WHITE);
  if (c.src) textHalo(g, c.src, x1, y1 + 84, `500 22px ${MONO}`, '#8E979B', 'right');
  // traces: {key, until: [[t, 'YYYY-MM'], ...], col, w, step, base}: at each cue t the trace grows (1.4 s) to that date
  for (const tr of c.traces) {
    const all = S.series[tr.key].data.filter(d => d[0] >= from && d[0] <= to);
    let i = -1; tr.until.forEach(([tt], k) => { if (t >= tt) i = k; });
    if (i < 0) continue;
    const prevD = i ? ym(tr.until[i - 1][1]) : ym(from), curD = ym(tr.until[i][1]);
    const grow = easeOut(prog(t, tr.until[i][0], tr.dur || 1.4)), lim = prevD + (curD - prevD) * grow;
    const base = tr.base ? S.series[tr.key].data.find(d => d[0] === tr.base)[1] : null;
    const val = v => base ? (v / base - 1) * 100 : v;
    const pts = [];
    for (const d of all) {
      if (ym(d[0]) > lim + 1e-6) break;
      const x = X(d[0]), y = tr.hi !== undefined ? y1 - (val(d[1]) - tr.lo) / (tr.hi - tr.lo) * (y1 - y0) : Y(val(d[1]));
      if (tr.step && pts.length) pts.push([x, pts[pts.length - 1][1]]);
      pts.push([x, y]);
    }
    if (pts.length < 2) continue;
    const tip = line(g, pts, 1, tr.w || 3, tr.col || WHITE);
    if (tip && tr.label) textHalo(g, tr.label, tip[0] + 16, tip[1] - 14, `500 28px ${FONT}`, tr.col || WHITE);
    if (tip && grow < 1) reticle(g, tip[0], tip[1], 16, 1);
  }
  // annotations: {t, at: 'YYYY-MM', v, text, dy}
  for (const n of c.notes || []) {
    const p = prog(t, n.t, .6); if (p <= 0) continue;
    const x = X(n.at), y = Y(n.v);
    label(g, x, y, n.text, p, { dx: n.dx ?? 60, dy: n.dy ?? -70, size: 30 });
  }
  g.restore();
}

// ---------- instruments (screen space) ----------
function instruments(g, credit, t) {
  const km = CAM.s * kmPerUnit(38) ;
  // altitude readout (a nominal camera height for this field of view)
  const alt = km * 1.05;
  textHalo(g, `ALT ${alt >= 100 ? Math.round(alt).toLocaleString('en-US') : alt.toFixed(alt >= 10 ? 1 : 2)} km`, 60, 72, `500 26px ${MONO}`, '#C9D0D3');
  // scale bar: a round length near 1/6 of the frame
  const per = km / W, target = W / 6 * per, mag = Math.pow(10, Math.floor(Math.log10(target)));
  const len = [1, 2, 5, 10].map(k => k * mag).filter(v => v <= target).pop();
  const px = len / per, x = W - 70 - px, y = H - 70;
  line(g, [[x, y - 10], [x, y], [x + px, y], [x + px, y - 10]], 1, 2);
  textHalo(g, len >= 1 ? `${len} km` : `${Math.round(len * 1000)} m`, x + px, y - 20, `500 24px ${MONO}`, '#C9D0D3', 'right');
  if (credit) {
    const yr = credit.name === 'usa' ? 'NASA MODIS 2025' : credit.source;
    textHalo(g, `ภาพ: ${yr}`, W - 70, 72, `500 22px ${MONO}`, '#AEB6BA', 'right');
  }
  if (S.date) textHalo(g, S.date, W - 70, 108, `500 24px ${MONO}`, '#C9D0D3', 'right');
}

// ---------- frame ----------
let VIG = null, GRAIN = null, CH = null;
function overlays() {
  VIG = document.createElement('canvas'); VIG.width = W; VIG.height = H;
  const v = VIG.getContext('2d'), gr = v.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); v.fillStyle = gr; v.fillRect(0, 0, W, H);
  GRAIN = document.createElement('canvas'); GRAIN.width = 512; GRAIN.height = 512;
  const gg = GRAIN.getContext('2d'), id = gg.createImageData(512, 512);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < id.data.length; i += 4) { const n = rnd() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = n; id.data[i + 3] = 14; }
  gg.putImageData(id, 0, 0);
}
export const BEATS = [];
export async function init(g, data, seg, ch, series) {
  S.g = g; S.data = data; S.seg = seg; S.ch = ch; S.series = series;
  const need = PLATES_FOR[ch];
  await loadPlates(need.plates, need.colour);
  overlays();
  const WARN = (window.CUEWARN = window.CUEWARN || []);
  let cursor = 0;
  const K = (say, o = {}) => {
    let t = seg.ct ? LF.at(seg, say, o.from ?? cursor) : null;
    if (t === null) {
      if (seg.ct) { const w = `ch${ch}: spoken phrase not found: ${say}`; if (!WARN.includes(w)) { WARN.push(w); console.warn('[CUEWARN] ' + w); } }
      // fallback (silent drafts / old timings): proportional position of the phrase in the chapter text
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
  CH = CHAPTERS[ch]({ K, N, DUR: seg.total, P, PLACES });
  KEYS = CH.keys.sort((a, b) => a.t - b.t);
}
export function frame(g, t) {
  S.t = t; S.tx.length = 0;
  g.setTransform(1, 0, 0, 1, 0, 0);
  CAM = camAt(t);
  // whip pans: directional blur when the ground moves faster than ~60 px per frame
  const c2 = camAt(t + 1 / 24), vx = (c2.x - CAM.x) / CAM.s * W, vy = (c2.y - CAM.y) / CAM.s * W, sp = Math.hypot(vx, vy);
  const colour = CH.colour ? CH.colour(t) : 0;
  S.date = CH.date ? CH.date(t) : null;
  let credit;
  if (sp > 60) {
    const base = { ...CAM };
    for (let k = 0; k < 5; k++) {
      CAM = { ...base, x: base.x + (k - 2) / 4 * (vx / W) * base.s * .9, y: base.y + (k - 2) / 4 * (vy / W) * base.s * .9 };
      g.globalAlpha = k ? .45 : 1; credit = drawGround(g, colour);
    }
    g.globalAlpha = 1; CAM = base;
  } else credit = drawGround(g, colour);
  const dim = CH.dim ? CH.dim(t) : 0;
  if (dim > 0) { g.fillStyle = `rgba(4,7,9,${dim})`; g.fillRect(0, 0, W, H); }
  for (const m of CH.marks) if (t >= m.t0 - .01 && (!m.t1 || t < m.t1 + 1)) m.draw(g, t);
  g.drawImage(VIG, 0, 0);
  g.save(); g.globalCompositeOperation = 'overlay'; g.drawImage(GRAIN, -((t * 397) % 512), -((t * 211) % 512), W + 1024, H + 1024); g.restore();
  instruments(g, credit, t);
}
export const texts = () => S.tx.slice();
