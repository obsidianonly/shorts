// The film's pictogram set: flat, round-capped bars, discs, capsules; at most two tones each (c = main, c2 = far side).
// Every function draws centred on (x, y) inside a box about s tall.
import { disc, seg, ring, poly, rrect, path, clamp, lerp, E } from './engine.js';

const TAU = Math.PI * 2;
const at = (ctx, x, y, rot, f) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); f(); ctx.restore(); };

// ── sectors ──
export function barrel(ctx, x, y, s, c, c2) {                 // energy: an oil barrel with two ribs and a lip
  const w = s * 0.62, h = s * 0.86;
  rrect(ctx, x - w / 2, y - h / 2, w, h, s * 0.1, c);
  for (const k of [-0.2, 0.2]) rrect(ctx, x - w / 2 - s * 0.03, y + k * s - s * 0.035, w + s * 0.06, s * 0.07, s * 0.035, c2);
  rrect(ctx, x - w * 0.3, y - h / 2 + s * 0.06, w * 0.18, s * 0.05, s * 0.025, c2);
}
export function drop(ctx, x, y, r, c) {
  ctx.fillStyle = c; ctx.beginPath();
  ctx.moveTo(x, y - r * 2.5);
  ctx.quadraticCurveTo(x + r * 0.95, y - r * 0.9, x + r, y);
  ctx.arc(x, y, r, 0, Math.PI);
  ctx.quadraticCurveTo(x - r * 0.95, y - r * 0.9, x, y - r * 2.5);
  ctx.fill();
}
export function pill(ctx, x, y, s, c, c2, rot = -0.6) {          // health: a two-tone capsule
  at(ctx, x, y, rot, () => {
    const w = s * 0.95, h = s * 0.36;
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.clip();
    ctx.fillStyle = c; ctx.fillRect(-w / 2, -h / 2, w / 2, h); ctx.fillStyle = c2; ctx.fillRect(0, -h / 2, w / 2, h);
    ctx.restore();
  });
}
export function cross(ctx, x, y, s, c) {                       // health cross
  const k = s * 0.3;
  rrect(ctx, x - k / 2, y - s / 2, k, s, k * 0.25, c); rrect(ctx, x - s / 2, y - k / 2, s, k, k * 0.25, c);
}
export function basket(ctx, x, y, s, c, c2, fill = 0) {          // staples: a shopping basket (fill = goods inside)
  const w = s * 0.9, h = s * 0.5, top = y - h * 0.15;
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, top, w * 0.36, Math.PI, 0); ctx.stroke();
  if (fill > 0) { disc(ctx, x - w * 0.2, top - s * 0.02, s * 0.14 * fill, c2); disc(ctx, x + w * 0.12, top - s * 0.05, s * 0.17 * fill, c2); disc(ctx, x + w * 0.32, top + s * 0.02, s * 0.1 * fill, c2); }
  poly(ctx, [[x - w / 2, top], [x + w / 2, top], [x + w * 0.38, top + h], [x - w * 0.38, top + h]], c);
  for (let i = -2; i <= 2; i++) seg(ctx, [x + i * w * 0.14, top + h * 0.22], [x + i * w * 0.115, top + h * 0.8], s * 0.045, c2);
}
export function chipIcon(ctx, x, y, s, c, c2) {                 // technology: a microchip
  const k = s * 0.56;
  for (let i = -1; i <= 1; i++) {
    const d = i * k * 0.32;
    seg(ctx, [x + d, y - k / 2 - s * 0.14], [x + d, y + k / 2 + s * 0.14], s * 0.06, c);
    seg(ctx, [x - k / 2 - s * 0.14, y + d], [x + k / 2 + s * 0.14, y + d], s * 0.06, c);
  }
  rrect(ctx, x - k / 2, y - k / 2, k, k, s * 0.08, c);
  rrect(ctx, x - k * 0.26, y - k * 0.26, k * 0.52, k * 0.52, s * 0.04, c2);
}
export function antenna(ctx, x, y, s, c, c2) {                  // communication: a mast sending waves
  poly(ctx, [[x, y - s * 0.18], [x + s * 0.2, y + s * 0.45], [x - s * 0.2, y + s * 0.45]], c);
  seg(ctx, [x - s * 0.12, y + s * 0.2], [x + s * 0.12, y + s * 0.2], s * 0.04, c2);
  disc(ctx, x, y - s * 0.22, s * 0.08, c);
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
  for (let i = 1; i <= 2; i++) for (const side of [-1, 1]) {
    const a0 = side > 0 ? 0 : Math.PI; ctx.beginPath(); ctx.arc(x, y - s * 0.22, s * 0.16 * i, a0 - 0.7, a0 + 0.7); ctx.stroke();
  }
}
export function bank(ctx, x, y, s, c, c2, sign = false) {        // finance / the Fed: a columned building
  const w = s * 0.92;
  poly(ctx, [[x - w / 2, y - s * 0.2], [x, y - s * 0.48], [x + w / 2, y - s * 0.2]], c);
  rrect(ctx, x - w / 2, y - s * 0.19, w, s * 0.07, s * 0.02, c);
  for (let i = 0; i < 4; i++) rrect(ctx, x - w * 0.38 + i * w * 0.253 - s * 0.04, y - s * 0.09, s * 0.08, s * 0.42, s * 0.03, c);
  rrect(ctx, x - w / 2, y + s * 0.35, w, s * 0.07, s * 0.02, c);
  rrect(ctx, x - w * 0.56, y + s * 0.43, w * 1.12, s * 0.06, s * 0.02, c);
  if (sign) disc(ctx, x, y - s * 0.3, s * 0.06, c2);
}
export function bag(ctx, x, y, s, c, c2) {                      // consumer discretionary: a shopping bag
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.06; ctx.beginPath(); ctx.arc(x, y - s * 0.18, s * 0.16, Math.PI, 0); ctx.stroke();
  rrect(ctx, x - s * 0.34, y - s * 0.18, s * 0.68, s * 0.62, s * 0.06, c);
  disc(ctx, x - s * 0.16, y - s * 0.06, s * 0.035, c2); disc(ctx, x + s * 0.16, y - s * 0.06, s * 0.035, c2);
}
export function gear(ctx, x, y, s, c, c2) {                      // industrials
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; seg(ctx, [x + Math.cos(a) * s * 0.28, y + Math.sin(a) * s * 0.28], [x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42], s * 0.15, c); }
  disc(ctx, x, y, s * 0.33, c); disc(ctx, x, y, s * 0.13, c2);
}
export function gem(ctx, x, y, s, c, c2) {                       // materials
  poly(ctx, [[x - s * 0.42, y - s * 0.12], [x - s * 0.2, y - s * 0.36], [x + s * 0.2, y - s * 0.36], [x + s * 0.42, y - s * 0.12], [x, y + s * 0.42]], c);
  poly(ctx, [[x - s * 0.2, y - s * 0.12], [x + s * 0.2, y - s * 0.12], [x, y + s * 0.42]], c2);
}
export function bulb(ctx, x, y, s, c, c2) {                      // utilities
  disc(ctx, x, y - s * 0.1, s * 0.3, c);
  rrect(ctx, x - s * 0.15, y + s * 0.12, s * 0.3, s * 0.2, s * 0.05, c);
  rrect(ctx, x - s * 0.11, y + s * 0.34, s * 0.22, s * 0.08, s * 0.04, c);
  bolt(ctx, x, y - s * 0.3, s * 0.36, c2);
}
export function house(ctx, x, y, s, c, c2) {                     // real estate
  poly(ctx, [[x - s * 0.44, y - s * 0.02], [x, y - s * 0.42], [x + s * 0.44, y - s * 0.02]], c);
  rrect(ctx, x - s * 0.33, y - s * 0.06, s * 0.66, s * 0.48, s * 0.03, c);
  rrect(ctx, x - s * 0.08, y + s * 0.14, s * 0.16, s * 0.28, s * 0.03, c2);
}
export function bolt(ctx, x, y, s, c) {                          // (x, y) = top, s = height
  poly(ctx, [[x + s * 0.12, y], [x - s * 0.22, y + s * 0.56], [x + 0.02 * s, y + s * 0.56], [x - s * 0.14, y + s], [x + s * 0.3, y + s * 0.38], [x + s * 0.06, y + s * 0.38], [x + s * 0.3, y]], c);
}
// the eleven sectors, in a fixed order, so walls and baskets agree
export const SECTORS = [
  { key: 'tech', th: 'เทคโนโลยี', f: chipIcon }, { key: 'energy', th: 'พลังงาน', f: barrel }, { key: 'health', th: 'สุขภาพ', f: (g, x, y, s, c, c2) => cross(g, x, y, s * 0.8, c) },
  { key: 'staples', th: 'สินค้าจำเป็น', f: basket }, { key: 'comm', th: 'สื่อสาร', f: antenna }, { key: 'fin', th: 'การเงิน', f: bank },
  { key: 'disc', th: 'ฟุ่มเฟือย', f: bag }, { key: 'ind', th: 'อุตสาหกรรม', f: gear }, { key: 'mat', th: 'วัสดุ', f: gem },
  { key: 'util', th: 'สาธารณูปโภค', f: bulb }, { key: 're', th: 'อสังหาฯ', f: house },
];
export const sector = (k) => SECTORS.find((q) => q.key === k);

// ── market ──
export function bull(ctx, x, y, s, c, c2) {                      // horns up: the rising market
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.11; ctx.lineCap = 'round';
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * s * 0.2, y - s * 0.16); ctx.quadraticCurveTo(x + k * s * 0.52, y - s * 0.2, x + k * s * 0.44, y - s * 0.48); ctx.stroke(); }
  for (const k of [-1, 1]) { ctx.save(); ctx.translate(x + k * s * 0.34, y - s * 0.04); ctx.rotate(k * 0.5); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.13, s * 0.07, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  poly(ctx, [[x - s * 0.26, y - s * 0.2], [x + s * 0.26, y - s * 0.2], [x + s * 0.2, y + s * 0.24], [x - s * 0.2, y + s * 0.24]], c);
  rrect(ctx, x - s * 0.23, y + s * 0.12, s * 0.46, s * 0.3, s * 0.13, c2);
  disc(ctx, x - s * 0.09, y + s * 0.27, s * 0.04, c); disc(ctx, x + s * 0.09, y + s * 0.27, s * 0.04, c);
  disc(ctx, x - s * 0.11, y - s * 0.04, s * 0.035, c2); disc(ctx, x + s * 0.11, y - s * 0.04, s * 0.035, c2);
}
export function bear(ctx, x, y, s, c, c2) {                      // round ears: the falling market
  for (const k of [-1, 1]) { disc(ctx, x + k * s * 0.27, y - s * 0.27, s * 0.13, c); disc(ctx, x + k * s * 0.27, y - s * 0.27, s * 0.06, c2); }
  disc(ctx, x, y, s * 0.36, c);
  ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(x, y + s * 0.13, s * 0.17, s * 0.13, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y + s * 0.08, s * 0.06, s * 0.04, 0, 0, TAU); ctx.fill();
  disc(ctx, x - s * 0.13, y - s * 0.07, s * 0.035, c2); disc(ctx, x + s * 0.13, y - s * 0.07, s * 0.035, c2);
}
export function flagPeak(ctx, x, y, s, c, c2, p = 1) {           // a summit with a flag (record high)
  poly(ctx, [[x - s * 0.5, y + s * 0.42], [x, y - s * 0.22], [x + s * 0.5, y + s * 0.42]], c);
  poly(ctx, [[x, y - s * 0.22], [x + s * 0.5, y + s * 0.42], [x + s * 0.18, y + s * 0.42]], c2);
  const ph = E.oBack(p, 2);
  seg(ctx, [x, y - s * 0.22], [x, y - s * 0.22 - s * 0.32 * ph], s * 0.04, c);
  if (p > 0.3) poly(ctx, [[x, y - s * 0.54 * ph], [x + s * 0.24 * ph, y - s * 0.47 * ph], [x, y - s * 0.4 * ph]], c);
}
export function arrow(ctx, x, y, s, c, up = true) {              // a thick chevron arrow
  const k = up ? 1 : -1;
  poly(ctx, [[x, y - k * s * 0.5], [x + s * 0.42, y - k * s * 0.05], [x + s * 0.16, y - k * s * 0.05], [x + s * 0.16, y + k * s * 0.5], [x - s * 0.16, y + k * s * 0.5], [x - s * 0.16, y - k * s * 0.05], [x - s * 0.42, y - k * s * 0.05]], c);
}
export function coins(ctx, x, y, s, n, c, c2) {                  // a stack of n coins, (x, y) = bottom centre
  const h = s * 0.13, w = s * 0.62;
  for (let i = 0; i < n; i++) {
    const yy = y - (i + 1) * h * 0.92;
    rrect(ctx, x - w / 2, yy, w, h, h / 2, c);
    seg(ctx, [x - w * 0.3, yy + h * 0.5], [x + w * 0.3, yy + h * 0.5], h * 0.18, c2);
  }
}
export function coin(ctx, x, y, r, c, c2) { disc(ctx, x, y, r, c); ring(ctx, x, y, r * 0.66, r * 0.14, c2); }
export function priceTag(ctx, x, y, s, c, c2, rot = -0.35) {
  at(ctx, x, y, rot, () => {
    poly(ctx, [[-s * 0.5, -s * 0.24], [s * 0.26, -s * 0.24], [s * 0.5, 0], [s * 0.26, s * 0.24], [-s * 0.5, s * 0.24]], c);
    disc(ctx, s * 0.26, 0, s * 0.06, c2);
  });
}
export function scale(ctx, x, y, s, c, c2, tilt, left, right) {  // a balance: tilt > 0 = right pan down
  seg(ctx, [x, y - s * 0.38], [x, y + s * 0.42], s * 0.06, c);
  rrect(ctx, x - s * 0.24, y + s * 0.4, s * 0.48, s * 0.07, s * 0.03, c);
  disc(ctx, x, y - s * 0.4, s * 0.06, c);
  const a = tilt * 0.32, L = s * 0.52;
  const ends = [-1, 1].map((k) => [x + k * Math.cos(a) * L, y - s * 0.38 + k * Math.sin(a) * L]);
  seg(ctx, ends[0], ends[1], s * 0.05, c);
  ends.forEach(([ex, ey], i) => {
    const py = ey + s * 0.3;
    seg(ctx, [ex, ey], [ex - s * 0.15, py], s * 0.02, c); seg(ctx, [ex, ey], [ex + s * 0.15, py], s * 0.02, c);
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(ex, py, s * 0.19, 0, Math.PI); ctx.fill();
    const item = i ? right : left; if (item) item(ex, py);
  });
}
// a rollercoaster track; u in 0..1 = where the car is. Returns nothing; the track lives in a box w × h.
export const COASTER = [[-0.5, 0.3], [-0.38, 0.12], [-0.27, -0.28], [-0.16, -0.38], [-0.05, -0.18], [0.06, 0.18], [0.16, 0.3], [0.28, 0.12], [0.38, 0.22], [0.5, 0.26]];
export function coaster(ctx, x, y, s, c, c2, u, drawn = 1, c3 = c) {
  const pts = smooth(COASTER).map(([px, py]) => [x + px * s * 1.7, y + py * s]);
  for (let i = 0; i < pts.length; i += 6) seg(ctx, [pts[i][0], pts[i][1] + s * 0.03], [pts[i][0], y + s * 0.45], s * 0.025, c2);
  path(ctx, pts, s * 0.05, c, drawn);
  if (u == null) return;
  const f = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), r = f - i;
  const cx = lerp(pts[i][0], pts[i + 1][0], r), cy = lerp(pts[i][1], pts[i + 1][1], r), ang = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
  at(ctx, cx, cy, ang, () => { rrect(ctx, -s * 0.16, -s * 0.24, s * 0.32, s * 0.16, s * 0.05, c3); disc(ctx, -s * 0.09, -s * 0.07, s * 0.045, c3); disc(ctx, s * 0.09, -s * 0.07, s * 0.045, c3); });
}
function smooth(P) {                                             // Catmull-Rom through the control points
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  out.push(P[P.length - 1]); return out;
}

// ── factors ──
export function ship(ctx, x, y, s, c, c2) {                      // a tanker
  poly(ctx, [[x - s * 0.55, y - s * 0.02], [x + s * 0.6, y - s * 0.02], [x + s * 0.48, y + s * 0.18], [x - s * 0.5, y + s * 0.18]], c);
  rrect(ctx, x - s * 0.5, y - s * 0.26, s * 0.18, s * 0.25, s * 0.03, c);
  rrect(ctx, x - s * 0.46, y - s * 0.36, s * 0.05, s * 0.12, s * 0.02, c);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(x - s * 0.13 + i * s * 0.22, y - s * 0.02, s * 0.09, Math.PI, 0); ctx.fill(); }
}
export function waves(ctx, x, y, w, s, c, t = 0, n = 3) {
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
  for (let r = 0; r < n; r++) {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) { const px = x - w / 2 + (w * i) / 40, py = y + r * s * 0.16 + Math.sin(i * 0.9 + t * 2 + r) * s * 0.03; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
  }
}
export function thermo(ctx, x, y, s, c, c2, level, mark = null) { // a thermometer; level 0..1; mark = target level
  const tw = s * 0.2, top = y - s * 0.5, bot = y + s * 0.26;
  rrect(ctx, x - tw / 2, top, tw, bot - top + tw / 2, tw / 2, c2);
  disc(ctx, x, bot + s * 0.08, s * 0.17, c2);
  const lv = bot - (bot - top - tw * 0.4) * clamp(level);
  rrect(ctx, x - tw * 0.27, lv, tw * 0.54, bot - lv + s * 0.05, tw * 0.27, c);
  disc(ctx, x, bot + s * 0.08, s * 0.12, c);
  for (let i = 1; i <= 4; i++) seg(ctx, [x + tw * 0.75, bot - (bot - top) * i / 5], [x + tw * 1.15, bot - (bot - top) * i / 5], s * 0.025, c2);
  if (mark != null) { const my = bot - (bot - top - tw * 0.4) * mark; seg(ctx, [x - tw * 1.9, my], [x - tw * 0.7, my], s * 0.03, c); poly(ctx, [[x - tw * 0.55, my], [x - tw * 0.85, my - tw * 0.22], [x - tw * 0.85, my + tw * 0.22]], c); }
}
export function bond(ctx, x, y, s, c, c2) {                      // a government bond certificate
  rrect(ctx, x - s * 0.36, y - s * 0.46, s * 0.72, s * 0.86, s * 0.05, c);
  for (let i = 0; i < 4; i++) rrect(ctx, x - s * 0.24, y - s * 0.3 + i * s * 0.13, s * (i === 0 ? 0.48 : 0.36), s * 0.045, s * 0.02, c2);
  poly(ctx, [[x + s * 0.12, y + s * 0.3], [x + s * 0.08, y + s * 0.5], [x + s * 0.16, y + s * 0.44], [x + s * 0.24, y + s * 0.5], [x + s * 0.2, y + s * 0.3]], c2);
  disc(ctx, x + s * 0.16, y + s * 0.24, s * 0.11, c2); disc(ctx, x + s * 0.16, y + s * 0.24, s * 0.05, c);
}
export function rack(ctx, x, y, s, c, c2, t = 0) {               // a data-centre rack with blinking lights
  rrect(ctx, x - s * 0.3, y - s * 0.48, s * 0.6, s * 0.96, s * 0.05, c);
  for (let i = 0; i < 5; i++) {
    const yy = y - s * 0.4 + i * s * 0.17;
    rrect(ctx, x - s * 0.24, yy, s * 0.48, s * 0.12, s * 0.02, c2);
    if (Math.sin(t * 6 + i * 2.1) > -0.3) disc(ctx, x + s * 0.15, yy + s * 0.06, s * 0.025, c);
    seg(ctx, [x - s * 0.18, yy + s * 0.06], [x + s * 0.04, yy + s * 0.06], s * 0.025, c);
  }
}
export function plot(ctx, x, y, s, c, c2) {                       // a piece of land
  poly(ctx, [[x - s * 0.45, y + s * 0.1], [x, y - s * 0.12], [x + s * 0.45, y + s * 0.1], [x, y + s * 0.32]], c);
  seg(ctx, [x, y + s * 0.04], [x, y - s * 0.34], s * 0.05, c2); poly(ctx, [[x, y - s * 0.34], [x + s * 0.18, y - s * 0.27], [x, y - s * 0.2]], c2);
}
export function warn(ctx, x, y, s, c, c2) {                      // a warning sign
  ctx.fillStyle = c; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.12;
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.4); ctx.lineTo(x + s * 0.44, y + s * 0.36); ctx.lineTo(x - s * 0.44, y + s * 0.36); ctx.closePath(); ctx.fill(); ctx.stroke();
  seg(ctx, [x, y - s * 0.12], [x, y + s * 0.12], s * 0.09, c2); disc(ctx, x, y + s * 0.26, s * 0.05, c2);
}
export function qmark(ctx, x, y, s, c) {                          // a question mark built from an arc and a dot
  ctx.strokeStyle = c; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y - s * 0.2, s * 0.2, Math.PI * 1.05, Math.PI * 2.35); ctx.lineTo(x, y + s * 0.12); ctx.stroke();
  disc(ctx, x, y + s * 0.36, s * 0.08, c);
}

// ── cycle ──
export function seedling(ctx, x, y, s, c, c2) {
  seg(ctx, [x, y + s * 0.42], [x, y - s * 0.08], s * 0.07, c);
  for (const k of [-1, 1]) { ctx.save(); ctx.translate(x + k * s * 0.17, y - s * 0.14); ctx.rotate(k * -0.6); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.2, s * 0.09, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  rrect(ctx, x - s * 0.3, y + s * 0.38, s * 0.6, s * 0.08, s * 0.04, c2);
}
export function sunIcon(ctx, x, y, r, c, spin = 0) {
  disc(ctx, x, y, r, c);
  for (let i = 0; i < 12; i++) { const a = spin + (i / 12) * TAU; seg(ctx, [x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a) * r * 1.72, y + Math.sin(a) * r * 1.72], r * 0.2, c); }
}
export function flame(ctx, x, y, s, c, c2, t = 0) {
  const f = (k, w, h, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + s * 0.4); ctx.bezierCurveTo(x - w, y + s * 0.4, x - w * 1.1, y, x + Math.sin(t * 5 + k) * s * 0.04, y - h); ctx.bezierCurveTo(x + w * 1.1, y, x + w, y + s * 0.4, x, y + s * 0.4); ctx.fill(); };
  f(0, s * 0.32, s * 0.5, c); f(1, s * 0.17, s * 0.18, c2);
}
export function cloud(ctx, x, y, s, c) {                        // (x, y) = base centre, s = half width
  ctx.fillStyle = c; ctx.beginPath();
  ctx.arc(x - s * 0.48, y - s * 0.32, s * 0.36, 0, TAU); ctx.arc(x + s * 0.05, y - s * 0.52, s * 0.5, 0, TAU); ctx.arc(x + s * 0.55, y - s * 0.28, s * 0.32, 0, TAU);
  ctx.fill(); ctx.beginPath(); ctx.roundRect(x - s * 0.84, y - s * 0.4, s * 1.7, s * 0.4, s * 0.2); ctx.fill();
}
export function rainCloud(ctx, x, y, s, c, c2, t = 0) {
  cloud(ctx, x, y, s * 0.5, c);
  for (let i = 0; i < 3; i++) { const ph = (t * 1.2 + i * 0.37) % 1; drop(ctx, x - s * 0.22 + i * s * 0.22, y + s * 0.1 + ph * s * 0.28, s * 0.045, c2); }
}
export function hourglass(ctx, x, y, s, c, c2, p = 0.5) {
  rrect(ctx, x - s * 0.32, y - s * 0.48, s * 0.64, s * 0.07, s * 0.03, c);
  rrect(ctx, x - s * 0.32, y + s * 0.41, s * 0.64, s * 0.07, s * 0.03, c);
  poly(ctx, [[x - s * 0.24, y - s * 0.41], [x + s * 0.24, y - s * 0.41], [x + s * 0.03, y], [x + s * 0.24, y + s * 0.41], [x - s * 0.24, y + s * 0.41], [x - s * 0.03, y]], c2);
  const a = 1 - clamp(p);
  poly(ctx, [[x - s * 0.24 * a, y - s * 0.41 * a], [x + s * 0.24 * a, y - s * 0.41 * a], [x, y]], c);
  poly(ctx, [[x - s * 0.24, y + s * 0.41], [x + s * 0.24, y + s * 0.41], [x + s * 0.24 * (1 - a * 0.6), y + s * 0.41 - s * 0.34 * (1 - a)], [x - s * 0.24 * (1 - a * 0.6), y + s * 0.41 - s * 0.34 * (1 - a)]], c);
}

// ── outlook ──
export function binoculars(ctx, x, y, s, c, c2) {
  for (const k of [-1, 1]) { rrect(ctx, x + k * s * 0.22 - s * 0.13, y - s * 0.32, s * 0.26, s * 0.4, s * 0.08, c); disc(ctx, x + k * s * 0.22, y + s * 0.14, s * 0.2, c); disc(ctx, x + k * s * 0.22, y + s * 0.14, s * 0.12, c2); }
  rrect(ctx, x - s * 0.12, y - s * 0.12, s * 0.24, s * 0.14, s * 0.04, c);
}
export function target(ctx, x, y, s, c, c2, hit = 1) {
  disc(ctx, x, y, s * 0.42, c); disc(ctx, x, y, s * 0.3, c2); disc(ctx, x, y, s * 0.18, c); disc(ctx, x, y, s * 0.07, c2);
  if (hit > 0) { const d = (1 - E.o3(hit)) * s * 0.8; seg(ctx, [x + d + s * 0.02, y - d - s * 0.02], [x + d + s * 0.38, y - d - s * 0.38], s * 0.05, c); poly(ctx, [[x + d + s * 0.38, y - d - s * 0.38], [x + d + s * 0.5, y - d - s * 0.34], [x + d + s * 0.42, y - d - s * 0.5]], c); }
}
export function star(ctx, x, y, r, c) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * TAU, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  ctx.lineJoin = 'round'; poly(ctx, pts, c);
}

// ── lessons ──
export function boat(ctx, x, y, s, c, c2, t = 0) {
  const bob = Math.sin(t * 2.2) * s * 0.03, rock = Math.sin(t * 1.7) * 0.06;
  at(ctx, x, y + bob, rock, () => {
    poly(ctx, [[-s * 0.42, 0], [s * 0.42, 0], [s * 0.3, s * 0.16], [-s * 0.3, s * 0.16]], c);
    seg(ctx, [0, 0], [0, -s * 0.55], s * 0.035, c);
    poly(ctx, [[s * 0.03, -s * 0.52], [s * 0.34, -s * 0.06], [s * 0.03, -s * 0.06]], c2);
    poly(ctx, [[-s * 0.03, -s * 0.42], [-s * 0.26, -s * 0.06], [-s * 0.03, -s * 0.06]], c2);
  });
}
export function calendar(ctx, x, y, s, c, c2, gone = []) {        // a month; `gone` = indices of cut-out days
  rrect(ctx, x - s * 0.46, y - s * 0.42, s * 0.92, s * 0.86, s * 0.06, c2);
  rrect(ctx, x - s * 0.46, y - s * 0.42, s * 0.92, s * 0.18, s * 0.06, c);
  for (const k of [-1, 1]) seg(ctx, [x + k * s * 0.24, y - s * 0.5], [x + k * s * 0.24, y - s * 0.36], s * 0.05, c);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
    const n = j * 6 + i, cx = x - s * 0.36 + i * s * 0.144, cy = y - s * 0.14 + j * s * 0.12;
    if (gone.includes(n)) { ring(ctx, cx + s * 0.04, cy + s * 0.035, s * 0.04, s * 0.012, c); continue; }
    rrect(ctx, cx, cy, s * 0.085, s * 0.07, s * 0.015, c);
  }
}
export function mapIcon(ctx, x, y, s, c, c2) {                   // a folded map with a route and a pin
  const w = s * 0.3;
  for (let i = 0; i < 3; i++) poly(ctx, [[x - s * 0.45 + i * w, y - s * 0.32 + (i % 2) * s * 0.06], [x - s * 0.45 + (i + 1) * w, y - s * 0.32 + ((i + 1) % 2) * s * 0.06], [x - s * 0.45 + (i + 1) * w, y + s * 0.38 + ((i + 1) % 2) * s * 0.06], [x - s * 0.45 + i * w, y + s * 0.38 + (i % 2) * s * 0.06]], i % 2 ? c2 : c);
  ctx.setLineDash([s * 0.05, s * 0.05]); path(ctx, [[x - s * 0.34, y + s * 0.24], [x - s * 0.12, y + s * 0.02], [x + s * 0.08, y + s * 0.14], [x + s * 0.26, y - s * 0.08]], s * 0.03, c2 === c ? c : '#121620'); ctx.setLineDash([]);
  disc(ctx, x + s * 0.26, y - s * 0.16, s * 0.08, '#121620'); poly(ctx, [[x + s * 0.2, y - s * 0.13], [x + s * 0.32, y - s * 0.13], [x + s * 0.26, y - s * 0.02]], '#121620');
}
export function alarm(ctx, x, y, s, c, c2, t = 0) {               // an alarm clock, ringing
  const sh = Math.sin(t * 40) * s * 0.012;
  for (const k of [-1, 1]) disc(ctx, x + k * s * 0.24 + sh, y - s * 0.3, s * 0.11, c);
  for (const k of [-1, 1]) seg(ctx, [x + k * s * 0.18, y + s * 0.3], [x + k * s * 0.26, y + s * 0.42], s * 0.06, c);
  disc(ctx, x + sh, y, s * 0.36, c); disc(ctx, x + sh, y, s * 0.28, c2);
  seg(ctx, [x + sh, y], [x + sh, y - s * 0.18], s * 0.05, c); seg(ctx, [x + sh, y], [x + sh + s * 0.13, y + s * 0.06], s * 0.05, c);
}
export function magnifier(ctx, x, y, s, c, c2) {
  seg(ctx, [x + s * 0.12, y + s * 0.12], [x + s * 0.4, y + s * 0.4], s * 0.12, c);
  disc(ctx, x - s * 0.08, y - s * 0.08, s * 0.3, c); disc(ctx, x - s * 0.08, y - s * 0.08, s * 0.21, c2);
}
export function check(ctx, x, y, s, c, p = 1) { path(ctx, [[x - s * 0.36, y], [x - s * 0.1, y + s * 0.26], [x + s * 0.38, y - s * 0.3]], s * 0.14, c, p); }
export function xmark(ctx, x, y, s, c, p = 1) {
  seg(ctx, [x - s * 0.32, y - s * 0.32], [x - s * 0.32 + s * 0.64 * clamp(p * 2), y - s * 0.32 + s * 0.64 * clamp(p * 2)], s * 0.13, c);
  if (p > 0.5) seg(ctx, [x + s * 0.32, y - s * 0.32], [x + s * 0.32 - s * 0.64 * clamp(p * 2 - 1), y - s * 0.32 + s * 0.64 * clamp(p * 2 - 1)], s * 0.13, c);
}
