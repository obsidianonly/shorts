// Body film for "แผนที่หุ้นเทคอเมริกา": one isometric company map, six chapters (?ch=N).
// Every number drawn comes from data.json (N(fact, i)); every reveal is keyed to the moment its subject is
// spoken (cue(kw, after, fb, say): LF.at on measured per-character times, else the old subtitle-cue estimate).
import {
  Iso, COL, TIERCOL, TER, TIER, COMP, ORDER, TX, anchor, topOf, drawWorld, logoCards, arc, callout, card, txt, measure,
  coin, grid, cubes100, mcube, camPath, view, compView, background, tierLabels, leader, rr, F,
  tri, mix, hex, clamp, lerp, seg, ss, eo, eio, back, TAU, Y1, BASE,
} from './world.js';
import { chapterFrame } from './chapters.js';

let DATA = null, IMGS = {}, SEG = null, CH = 1, iso = null;

// ---------- data ----------
export function N(fact, i = 0) {
  const f = DATA.facts[fact];
  if (!f || f.numbers[i] === undefined) throw new Error(`data.json: no number ${i} in fact ${fact}`);
  return f.numbers[i];
}
const V = (fact, i = 0) => parseFloat(N(fact, i).replace(/[%,]/g, ''));

// ---------- cues ----------
const WARN = (window.CUEWARN = window.CUEWARN || []);
let JOIN = null;
function joined() {   // all cues as one string with a time for every character (keywords may span two cues)
  if (JOIN) return JOIN;
  let str = '', tm = [];
  for (const c of SEG.subs) { const n = c.text.length; for (let k = 0; k < n; k++) tm.push(c.start + (c.end - c.start) * k / n); str += c.text; tm.push(c.end); str += ' '; }
  return (JOIN = { str, tm });
}
function cueObj(kw, after = 0) {
  const { str, tm } = joined();
  let i = str.indexOf(kw);
  while (i >= 0 && tm[i] < after - .5) i = str.indexOf(kw, i + 1);
  if (i >= 0) { const s = SEG.subs.find(c => tm[i] >= c.start - 1e-6 && tm[i] <= c.end + 1e-6) || SEG.subs[0]; return { s, t: tm[i] }; }
  { const w = `ch${CH}: cue not found: ${kw} (after ${after.toFixed(1)})`; WARN.push(w); console.warn('[CUEWARN] ' + w); }
  return null;
}
// cue(kw, after, fb, say): the time the narrator starts saying `say` (default kw), spoken at or after `after`.
// With voice v2 timings (seg.ct, measured per character) this is LF.at(seg, say). With old timings (no ct) it
// falls back to keyword kw located proportionally inside its subtitle cue (an estimate).
// `say` is the spoken phrase that introduces a picture (e.g. 'อัลฟาเบต'); kw is the old subtitle keyword.
function cue(kw, after = 0, fb, say) {
  if (SEG.ct) {
    const t = LF.at(SEG, say ?? kw, after);
    if (t !== null) return t;
    const w = `ch${CH}: spoken phrase not found: ${say ?? kw} (after ${after.toFixed(1)}); using the subtitle cue`;
    if (!WARN.includes(w)) { WARN.push(w); console.warn('[CUEWARN] ' + w); }
  }
  const o = cueObj(kw, after); return o ? o.t : (fb ?? after + 1);
}

// ---------- shared drawing ----------
const U = { tier: id => { const T = TIER[id]; return [(T.x0 + T.x1) / 2, 4, T.top]; } };
const WIDE = { x: 17.2, y: 4.2, z: -.4, k: 34 };
const tierView = (id, k = 54, dx = 0, dy = -40) => { const P = U.tier(id); return view([P[0], P[1] - .5, P[2] + .8], k, dx, dy); };
const ONLY = (...ids) => new Set(ids);
const fmtRange = (a, b) => `${a}–${b}`;
const BIL = 'พันล้านดอลลาร์';
const iconKey = (g, x, y, text, col) => { coin(g, x + 12, y + 6, 26, col); return txt(g, text, x + 32, y + 10, { size: 22, w: 500, color: COL.soft }); };

function legend(g, items, a = 1) {
  if (!items || !items.length || a <= 0) return;
  const rows = items.map(([c, t]) => [{ t: '■', s: 26, w: 700, c }, { t, s: 24, w: 500, c: COL.ink }]);
  card(g, 1880, 34, rows, { a, align: 'right', pad: 14, gap: 4 });
}
function chapterTag(g) {
  const title = SEG.title.replace(/​/g, '');
  card(g, 40, 34, [[{ t: `บทที่ ${CH}`, s: 26, w: 700, c: TIERCOL[['', 'mid', 'up', 'mid', 'down', 'mid', 'mid'][CH]] || COL.ink }, { t: title, s: 26, w: 500 }]], { a: 1, pad: 14 });
}
// a pulse ring travelling along an arc
function ringAt(g, iso, P, r, a, col = COL.ink) {
  if (a <= 0) return; const [x, y] = iso.P(...P);
  g.save(); g.globalAlpha = 1 - a; g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, r * a, r * a * .55, 0, 0, TAU); g.stroke(); g.restore();
}
function trackRing(g, iso, P, r, a, t, tag, col = COL.ink) {
  if (a <= 0) return; const [x, y] = iso.P(...P);
  g.save(); g.globalAlpha = clamp(a * 2); g.strokeStyle = col; g.lineWidth = 3; g.setLineDash([r * .32, r * .2]); g.lineDashOffset = -t * r * .5;
  g.beginPath(); g.ellipse(x, y, r * eo(a), r * .6 * eo(a), 0, 0, TAU); g.stroke(); g.setLineDash([]); g.restore();
  if (tag && a > .5) card(g, x + r * .75, y - r * .6, [[{ t: tag, s: 30, w: 700, c: col }]], { a: seg(a, .5, 1), valign: 'bottom', border: col, pad: 12 });
}
// small isometric definition icons (screen space)
function iconBuilding(g, x, y, s) { mcube(g, x - s * .9, y - s * .2, s * .9, tri('#C9B596'), 1.8); }
function iconChip(g, x, y, s) { mcube(g, x - s * .9, y, s * .9, tri(COL.mid), .3); mcube(g, x - s * .5, y - s * .05, s * .5, tri('#AFB6C6'), .3); }
function iconServer(g, x, y, s) { for (let i = 0; i < 3; i++) mcube(g, x - s * .9 + i * s * .32, y - s * .3 + i * s * .18, s * .35, tri(COL.mid), 3); }

// ================= chapters =================
// Each returns {cam, world, under(g,iso), over(g,iso), legend}
function ch1(t) {
  const L1 = 0, tUp = cue('ต้นน้ำคือ'), tMid = cue('กลางน้ำคือ', tUp), tDown = cue('ปลายน้ำคือ', tMid);
  const l2 = cue('ต้นน้ำ คือเครื่องจักร', tDown), l3 = cue('กลางน้ำ คือคนออกแบบ', l2), l4 = cue('ปลายน้ำ คือคนซื้อ', l3);
  const land = {};
  const at = (tk, kw, after) => { land[tk] = clamp((t - cue(kw, after)) / .7); };
  at('ASML', 'ASML', l2); at('TSM', 'TSMC', l2); at('SKH', 'SK Hynix', l2); at('SSNLF', 'ซัมซุง', l2);
  const upEnd = cue('ซัมซุง', l2) + .4; land.INTC = clamp((t - upEnd) / .7); land.MU = clamp((t - upEnd - .25) / .7);
  at('NVDA', 'Nvidia', l3); at('AMD', 'AMD', l3); at('AVGO', 'บรอดคอม', l3); at('ARM', 'อาร์ม', l3); at('DELL', 'เดลล์', l3);
  const midEnd = cue('เดลล์', l3) + .3; land.MRVL = clamp((t - midEnd) / .7); land.SMCI = clamp((t - midEnd - .25) / .7);
  at('MSFT', 'ไมโครซอฟท์', l4); at('AMZN', 'อเมซอน', l4); at('GOOGL', 'กูเกิล', l4); at('META', 'เมตา', l4); at('ORCL', 'ออราเคิล', l4); at('OPENAI', 'OpenAI', l4); at('ANTH', 'แอนโทรปิก', l4);
  const dEnd = cue('แอนโทรปิก', l4) + .3; land.AAPL = clamp((t - dEnd) / .7); land.TSLA = clamp((t - dEnd - .2) / .7); land.CRWV = clamp((t - dEnd - .4) / .7);
  const rise = { up: seg(t, tUp - .3, tUp + .9), mid: seg(t, tMid - .3, tMid + .9), down: seg(t, tDown - .3, tDown + .9) };
  const tMoney = cue('เงินไหล', l4), tAmzn = cue('อเมซอนคาด', tMoney), tGoog = cue('อัลฟาเบต', tAmzn), tMeta = cue('เมตา', tGoog), tMsft = cue('ไมโครซอฟท์', tMeta);
  const tSum = cue('รวมตัวเลข', tMsft), t725 = cue('725', tSum, undefined, 'รวมตัวเลข'), tCap = cue('งบลงทุน หรือ', t725), tNv = cue('ดู Nvidia', tCap), t1937 = cue('193.7', tNv, undefined, 'มาจากศูนย์ข้อมูล'), tEnd = cue('ข่าวบริษัทหนึ่ง', tNv);
  const cam = camPath(t, [
    { ...WIDE, k: 30, z: 0.4 },
    { t: .2, d: tDown + 1, ...WIDE },
    { t: l2 - .2, d: 1.6, ...tierView('up') },
    { t: l3 - .3, d: 1.8, ...tierView('mid') },
    { t: l4 - .3, d: 1.8, ...tierView('down', 52) },
    { t: tMoney - .2, d: 1.8, ...WIDE },
    { t: tAmzn - .4, d: 1.6, ...view([26.5, 4, .8], 46, 0, -200) },
    { t: tCap - .2, d: 1.4, ...view([26.5, 4, .8], 40, 0, -200) },
    { t: tNv - .3, d: 2.0, ...compView('NVDA', 92, 330, -40) },
    { t: tEnd - .2, d: 2.6, ...WIDE },
  ]);
  const world = { rise, land, desat: 0 };
  const money = seg(t, tMoney, tMoney + 2.2);
  const caps = [['AMZN', V('amzn_q3', 3), N('amzn_q3', 3), tAmzn], ['GOOGL', V('googl_q3', 0), fmtRange(N('googl_q3', 0), N('googl_q3', 1)), tGoog], ['META', V('meta_q3', 0), fmtRange(N('meta_q3', 0), N('meta_q3', 1)), tMeta], ['MSFT', V('msft_capex', 0), N('msft_capex', 0), tMsft]];
  const panelA = seg(t, tAmzn - .3, tAmzn + .5) * (1 - seg(t, tCap - .4, tCap));
  return {
    cam, world, legend: [[COL.goods, 'แม่น้ำ = ชิปและเครื่องจักร ไหลลง'], [COL.money, 'เงินจ่ายค่าของ ไหลย้อนขึ้น']], legendA: seg(t, tMoney, tMoney + .6) * (1 - seg(t, tAmzn - .4, tAmzn)) + seg(t, tEnd, tEnd + .6),
    under(g, iso) {
      // the river line draws before the terraces rise (a line leads)
      const ra = seg(t, .2, tUp - .2) * (1 - seg(t, tDown + .5, tDown + 1.2));
      if (ra > 0) { const a = iso.P(0, 4, 2.4), b = iso.P(33, 4, .8), n = ra; g.save(); g.strokeStyle = COL.water; g.lineWidth = 6; g.setLineDash([16, 10]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(lerp(a[0], b[0], n), lerp(a[1], b[1], n)); g.stroke(); g.restore(); }
      tierLabels(g, iso, { up: seg(t, tUp + .5, tUp + 1.3) * (1 - seg(t, l2 - .5, l2)), mid: seg(t, tMid + .5, tMid + 1.3) * (1 - seg(t, l2 - .5, l2)), down: seg(t, tDown + .5, tDown + 1.3) * (1 - seg(t, l2 - .5, l2)) });
    },
    over(g, iso) {
      // money climbs back upstream
      if (money > 0 && t < tNv + 1) {
        const fade = 1 - seg(t, tAmzn - .4, tAmzn);
        for (const [a, b, d] of [['AMZN', 'NVDA', 0], ['NVDA', 'TSM', .5], ['TSM', 'ASML', 1]]) arc(g, iso, anchor(a), anchor(b), { type: 'money', a: seg(t, tMoney + d, tMoney + d + 1.2), tokens: 4, t, alpha: fade });
      }
      // capex panel: one coin stack = 10 พันล้านดอลลาร์ (low end of each range)
      if (panelA > 0) {
        const X0 = 200, Y0 = 120, colW = 400;
        g.save(); g.globalAlpha = panelA; g.fillStyle = 'rgba(43,36,33,.12)'; rr(g, X0 - 44, Y0 - 56, 4 * colW + 40, 590, 16); g.fill(); g.fillStyle = COL.paper; rr(g, X0 - 50, Y0 - 62, 4 * colW + 40, 590, 16); g.fill(); g.lineWidth = 2.5; g.strokeStyle = COL.ink; g.stroke(); g.restore();
        card(g, X0 - 30, Y0 - 40, [[{ t: 'งบลงทุนปี 2026', s: 40, w: 700 }, { t: '(ใช้ตัวเลขต่ำสุดของช่วง)', s: 26, w: 500, c: COL.soft }]], { a: panelA, pad: 16 });
        caps.forEach(([tk, v, label, tc], i) => {
          const a = seg(t, tc - .2, tc + .6); if (a <= 0) return;
          const x = X0 + i * colW, y = Y0 + 70;
          const m = clamp((t - tc) / 2.2) * (v / 10);
          const sumA = seg(t, t725 - .3, t725 + .8);
          g.save(); g.globalAlpha = panelA;
          card(g, x, y, [[{ t: COMP[tk].name, s: 30, w: 700 }], [{ t: label, s: 46, w: 700, c: COL.money }], [{ t: BIL, s: 22, w: 500, c: COL.soft }]], { a, pad: 14, gap: 0, chip: COL.down });
          grid(g, x + 30, y + 175, v / 10, m, 8, 42, 30, (g, x, y, i, lit, frac) => coin(g, x, y, 34, lit ? COL.money : '#D9CFBF', frac));
          g.restore();
        });
        iconKey(g, X0 - 20, Y0 + 470, '1 กอง = 10 ' + BIL, COL.money);
        const sa = seg(t, t725 - .3, t725 + .6);
        if (sa > 0) { g.save(); g.globalAlpha = panelA; card(g, X0 + 2 * colW - 30, Y0 + 372, [[{ t: 'รวม ≈', s: 32, w: 500 }, { t: N('capex_sum', 0), s: 72, w: 700, c: COL.money }, { t: BIL + ' ในปีเดียว', s: 32, w: 500 }]], { a: sa, align: 'center', pad: 14, border: COL.money }); g.restore(); }
      }
      // capex = big things used for years
      const ca = seg(t, tCap, tCap + .8) * (1 - seg(t, tNv - .5, tNv));
      if (ca > 0) {
        const c = card(g, 960, 150, [[{ t: 'งบลงทุน (แคปเอ็กซ์)', s: 44, w: 700 }], [{ t: 'เงินซื้อของชิ้นใหญ่ ที่ใช้ได้หลายปี', s: 30, w: 500, c: COL.soft }], [{ t: ' ', s: 130 }], [{ t: ' ', s: 30 }]], { a: ca, align: 'center', pad: 22, minW: 640 });
        if (c && ca > .6) { const yy = c.y + 205; iconBuilding(g, c.x + 130, yy, 46); iconChip(g, c.x + c.w / 2, yy + 10, 56); iconServer(g, c.x + c.w - 150, yy, 56);
          const ly = c.y + c.h - 26; txt(g, 'ตึก', c.x + 130, ly, { size: 30, align: 'center', halo: false }); txt(g, 'ชิป', c.x + c.w / 2, ly, { size: 30, align: 'center', halo: false }); txt(g, 'เซิร์ฟเวอร์', c.x + c.w - 150, ly, { size: 30, align: 'center', halo: false }); }
      }
      // Nvidia: where the money lands
      const na = seg(t, tNv + .6, tNv + 1.4) * (1 - seg(t, tEnd - .3, tEnd + .2));
      if (na > 0) {
        const tot = V('nvda_fy26', 0), dc = V('nvda_fy26', 1);
        const P = anchor('NVDA', .4);
        const c = callout(g, iso, P, [[{ t: 'Nvidia ปีงบ 2026', s: 30, w: 700 }, { t: '(จบ ม.ค. 2026)', s: 22, w: 500, c: COL.soft }], [{ t: 'รายได้', s: 28 }, { t: N('nvda_fy26', 0), s: 58, w: 700 }, { t: BIL, s: 22, c: COL.soft }], [{ t: 'จากศูนย์ข้อมูล', s: 28 }, { t: N('nvda_fy26', 1), s: 58, w: 700, c: COL.money }, { t: BIL, s: 22, c: COL.soft }], [{ t: ' ', s: 150 }]], { a: na, up: 150, dx: 90, minW: 560 });
        if (c && na > .7) {
          const m = clamp((t - tNv - 1.6) / 2.5) * tot / 10, md = seg(t, t1937, t1937 + 2) * dc / 10;
          grid(g, c.x + 34, c.y + c.h - 120, tot / 10, m, 11, 46, 52, (g, x, y, i, lit, frac) => coin(g, x, y, 36, i < md ? COL.money : lit ? '#9C9387' : '#DDD3C2', frac));
        }
      }
      // last line: a pulse runs through the whole map
      const pa = seg(t, tEnd + .4, tEnd + 4);
      if (pa > 0) for (const tk of ORDER) { const c = COMP[tk]; const d = Math.hypot(c.x - 21.4, c.y - 1.6) / 30; ringAt(g, iso, [c.x, c.y, TIER[c.tier].top], 90, clamp((pa - d * .5) * 2), COL.ink); }
    },
  };
}

// ---------- main frame ----------
const LEG = { 2: [[COL.goods, 'ส่งของ / ชิป'], [COL.money, 'จ่ายเงินซื้อ']], 3: [[COL.goods, 'ส่งของ / ชิป'], [COL.money, 'จ่ายเงินซื้อ']], 4: [[COL.goods, 'ส่งของ / ชิป'], [COL.money, 'จ่ายเงินซื้อ']], 5: [[COL.money, 'จ่ายเงินซื้อ'], [COL.invest, 'ลงทุน / ถือหุ้น / ให้กู้']], 6: [[COL.shock, 'แรงกระแทก']] };
const X = { N: (f, i) => N(f, i), V: (f, i) => V(f, i), cue: (k, a, fb, say) => cue(k, a, fb, say), get measured() { return Array.isArray(SEG.ct); }, get DUR() { return SEG.total; } };
export const CUE = X;   // for checks outside the page (resolve beat times with node)
const CHAPTERS = { 1: ch1, 2: t => chapterFrame(2, X, t), 3: t => chapterFrame(3, X, t), 4: t => chapterFrame(4, X, t), 5: t => chapterFrame(5, X, t), 6: t => chapterFrame(6, X, t) };
export function init(g, data, imgs, seg_, ch) { DATA = data; IMGS = imgs; SEG = seg_; CH = ch; iso = new Iso(g); }
export function frame(g, t) {
  TX.length = 0;
  const S = (CHAPTERS[CH] || ch1)(t);
  iso.cam = S.cam;
  background(g, iso);
  drawWorld(iso, t, S.world);
  iso.flush();
  S.under && S.under(g, iso);
  logoCards(g, iso, IMGS, S.world);
  S.over && S.over(g, iso);
  chapterTag(g);
  legend(g, S.legend || LEG[CH], S.legendA ?? 1);
}
