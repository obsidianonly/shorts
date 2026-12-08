// Chapters 4–6: the best days hide in the scariest weeks (night cards); measuring fear (Buffett 1986, the VIX gauge,
// VIX vs S&P 500 from FRED for 2020 / 2025 / 2022); the plan (Vanguard, monthly buying, reserve rules, emergency fund).
import {
  S, INK, W, TAU, clamp, lerp, E, pop, prog, dots, radial, edge, ramp, headline, label, chip, rr, numeral, stamp, folder,
  sheet, person, arrow, bar, redact, chart, marker, coin, gauge, shake, font, measure,
} from './ht.js';
import { C, $, titleCard } from './ch123.js';

const argmax = v => v.reduce((b, x, i) => x > v[b] ? i : b, 0);
const argmin = v => v.reduce((b, x, i) => x < v[b] ? i : b, 0);
// a schematic market path (not data): x 0..1 -> drop, recovery
function pathPts(x0, y0, w, h, f) { const P = []; for (let i = 0; i <= 120; i++) { const u = i / 120; P.push([x0 + u * w, y0 + h * f(u)]); } return P; }
function strokePath(P, p, col, lw = 10) {
  const g = S.g, m = Math.floor(p * (P.length - 1)); if (m < 1) return;
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath();
  for (let i = 0; i <= m; i++) i ? g.lineTo(...P[i]) : g.moveTo(...P[i]); g.stroke(); g.restore();
}
const wiggle = u => Math.sin(u * 61) * .02 + Math.sin(u * 23) * .03;
function check(cx, cy, s, ok, ta) {
  const k = pop(ta, .3); if (k <= 0) return; const g = S.g;
  g.save(); g.translate(cx, cy); g.scale(k, k); g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = ok ? INK.teal : INK.red; g.beginPath();
  if (ok) { g.moveTo(-s * .4, 0); g.lineTo(-s * .1, s * .3); g.lineTo(s * .45, -s * .35); } else { g.moveTo(-s * .35, -s * .35); g.lineTo(s * .35, s * .35); g.moveTo(s * .35, -s * .35); g.lineTo(-s * .35, s * .35); }
  g.stroke(); g.restore();
}
function box(x, y, s, ta) { const k = pop(ta, .3); if (k <= 0) return; const g = S.g; g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = S.night ? INK.paper : INK.navy; g.lineWidth = 7; rr(-s / 2, -s / 2, s, s, 12); g.stroke(); g.restore(); }

// ---------------------------------------------------------------- chapter 4 (night)
export function CH4({ K, N, V, TITLE, CH }) {
  const k = {};
  k.many = K('หลายคนคิดว่า'); k.sell = K('ขายออกมาก่อน'); k.back = K('ค่อยกลับเข้าไป'); k.safe = K('ฟังดูปลอดภัยดี');
  k.data = K('แต่ข้อมูลบอกว่า'); k.hide = K('มักซ่อนอยู่ในช่วงที่น่ากลัวที่สุด');
  k.h42 = K('42%'); k.y20 = K('20 ปีหลัง'); k.bear = K('ระหว่างตลาดหมี'); k.h36 = K('36%'); k.m2 = K('2 เดือนแรก'); k.h76 = K('76%'); k.scary = K('บรรยากาศยังน่ากลัวอยู่');
  k.miss = K('ถ้าพลาดวันเหล่านี้'); k.y30 = K('ในช่วง 30 ปี'); k.m10 = K('พลาดแค่ 10 วัน'); k.half = K('หายไปครึ่งหนึ่ง'); k.m30 = K('พลาด 30 วันที่ดีที่สุด'); k.p84 = K('84%');
  k.jpm = K('J.P. Morgan'); k.near = K('มักอยู่ใกล้กันมาก');
  k.twice = K('ต้องถูกสองครั้ง'); k.first = K('ครั้งแรกคือขายก่อนตลาดลง'); k.second = K('ครั้งที่สองคือกลับเข้าก่อนตลาดเด้ง'); k.only = K('ถ้าถูกแค่ครั้งแรก'); k.worse = K('แย่กว่าการนั่งเฉยๆ');
  shake(k.p84 + .1); shake(k.worse + .1);
  const fall = u => (u < .45 ? .1 + .7 * Math.sin(u / .45 * Math.PI / 2) : .8 - .75 * Math.sin((u - .45) / .55 * Math.PI / 2)) + wiggle(u) * .6;
  return [
    titleCard(CH, TITLE, true),
    C(k.many, 'the plan: sell, then come back', t => {
      const g = S.g, P = pathPts(200, 260, 1500, 520, fall), p = prog(k.many + .2, 3.2);
      dots(0, 0, W, 1080, INK.nightDot, radial(.5, .5, .8), { step: 26 });
      headline('แผนที่ฟังดูปลอดภัย', 120, 175, 56, k.many);
      strokePath(P, p, INK.paper, 10);
      const ex = P[22], bk = P[100];
      if (S.t > k.sell) { arrow(ex[0], ex[1], ex[0] - 20, ex[1] - 140, k.sell, INK.red, { w: 12 }); chip('ขายออกมาก่อน', ex[0] - 20, ex[1] - 200, 34, k.sell + .2, { align: 'center', bg: INK.red, shadow: INK.paper }); }
      if (S.t > k.back) { arrow(bk[0] + 20, bk[1] - 160, bk[0], bk[1] - 20, k.back, INK.teal, { w: 12 }); chip('ค่อยกลับเข้าไป', bk[0] + 20, bk[1] - 210, 34, k.back + .2, { align: 'center', bg: INK.teal, shadow: INK.paper }); }
      label('?', 960, 560, 200, k.safe, { align: 'center', w: 700, col: INK.yellow });
    }, true),
    C(k.data, 'the best days hide in the dark', t => {
      const g = S.g;
      dots(0, 0, W, 1080, INK.nightDot, radial(.5, .5, .8), { step: 26 });
      // stars = the best days, scattered in the dark; a torch beam finds them
      const bx = lerp(300, 1500, E.inOut(prog(k.data + .2, 3))), by = 560;
      for (let i = 0; i < 26; i++) {
        const x = 160 + (i * 389) % 1600, y = 330 + (i * 211) % 480, lit = Math.hypot(x - bx, y - by) < 260 || S.t > k.hide + .6;
        if (S.t < k.data + i * .05) continue;
        g.save(); g.translate(x, y); g.rotate(i); g.fillStyle = lit ? INK.yellow : 'rgba(243,232,210,.18)'; g.beginPath();
        for (let j = 0; j < 10; j++) { const r = j % 2 ? 11 : 26, a = j / 10 * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
      }
      if (S.t < k.hide + .6) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(bx, by, 10, bx, by, 260); gr.addColorStop(0, 'rgba(255,194,60,.25)'); gr.addColorStop(1, 'rgba(255,194,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 1080); g.restore(); }
      headline('วันที่หุ้นขึ้นแรงที่สุด', 960, 210, 70, k.data + .3, { align: 'center' });
      headline('ซ่อนอยู่ในช่วงที่น่ากลัวที่สุด', 960, 880, 66, k.hide, { align: 'center', col: INK.yellow, shadow: INK.red });
    }, true),
    C(k.h42, '100 best days: 42 + 36 = 76', t => {
      const g = S.g, cs = 52, gp = 12, x0 = 150, y0 = 230, a = V('hartford_best_days_bear', 0), b = V('hartford_best_days_bear', 3);
      dots(0, 0, W, 1080, INK.nightDot, radial(.3, .5, .8), { step: 26 });
      for (let i = 0; i < 100; i++) {
        const k0 = pop(k.h42 - .3 + i * .008, .25); if (k0 <= 0) continue;
        const x = x0 + (i % 10) * (cs + gp) + cs / 2, y = y0 + Math.floor(i / 10) * (cs + gp) + cs / 2;
        const col = i < a && S.t > k.bear ? INK.red : i >= a && i < a + b && S.t > k.h36 ? INK.yellow : 'rgba(243,232,210,.3)';
        g.save(); g.translate(x, y); g.scale(k0, k0); g.fillStyle = col; g.beginPath(); g.arc(0, 0, cs / 2, 0, TAU); g.fill(); g.restore();
      }
      label(`วันที่ S&P ${N('hartford_best_days_bear', 1)} ขึ้นแรงที่สุด ช่วง ${N('hartford_best_days_bear', 2)} ปีหลัง`, 150, 190, 34, k.h42 - .3, { w: 500 });
      const R = 900;
      numeral(N('hartford_best_days_bear', 0), R, 380, 130, k.h42, { fill: INK.red, dot: INK.navy });
      label('เกิดระหว่างตลาดหมี', R + 300, 360, 40, k.bear, { w: 700 });
      numeral(N('hartford_best_days_bear', 3), R, 570, 130, k.h36, { fill: INK.yellow, dot: INK.red });
      label('2 เดือนแรกของขาขึ้น', R + 300, 550, 40, k.m2, { w: 700 });
      if (S.t > k.h76 - .2) { g.fillStyle = INK.paper; g.fillRect(R, 620, 900, 6); }
      numeral(N('hartford_missing', 0), R, 790, 150, k.h76, { fill: INK.paper, dot: INK.red });
      label('ตอนที่ยังน่ากลัวอยู่', R + 340, 770, 40, k.scary, { w: 700, col: INK.yellow });
    }, true),
    C(k.miss, 'missing the best days', t => {
      const g = S.g, base = 820, w = 300;
      dots(0, 0, W, 1080, INK.nightDot, radial(.5, .4, .8), { step: 26 });
      headline('ถ้าพลาดวันที่ดีที่สุดไป', 120, 175, 56, k.miss);
      chip(`ช่วง ${N('hartford_missing', 1)} ปี`, 1500, 160, 34, k.y30, { bg: INK.cobalt, shadow: INK.paper });
      const B = [[1, 'อยู่ในตลาดตลอด', INK.teal, k.y30 + .3], [.5, 'พลาด 10 วัน', INK.yellow, k.m10], [1 - V('hartford_missing', 2) / 100, `พลาด ${N('hartford_missing', 1)} วัน`, INK.red, k.m30]];
      B.forEach(([v, s, col, ta], i) => {
        const x = 250 + i * 520, h = bar(x, base, w, 500, v, 1, ta, col);
        chip(s, x + w / 2, base + 46, 34, ta, { align: 'center', bg: INK.paper, col: INK.navy, shadow: col });
        if (i === 0 && h) label('ผลตอบแทนเต็ม', x + w / 2, base - h - 24, 40, ta + .4, { align: 'center', w: 700 });
      });
      label('หายไปครึ่งหนึ่ง', 770 + w / 2, base - 274, 40, k.half, { align: 'center', w: 700, col: INK.yellow });
      numeral('-' + N('hartford_missing', 2), 1290 + w / 2, base - 120, 120, k.p84, { align: 'center', fill: INK.red, dot: INK.navy });
    }, true),
    C(k.jpm, 'worst and best days sit together', t => {
      const g = S.g;
      dots(0, 0, W, 1080, INK.nightDot, radial(.5, .5, .8), { step: 26 });
      headline('J.P. Morgan พบผลแบบเดียวกัน', 120, 175, 56, k.jpm);
      // an illustrative strip of days (not data): the worst day and the best day a few tiles apart
      for (let i = 0; i < 14; i++) {
        const x = 170 + i * 115, y = 470, ta = k.jpm + .3 + i * .04, kind = i === 6 ? 'worst' : i === 8 ? 'best' : '';
        const k0 = pop(ta, .25); if (k0 <= 0) continue;
        g.save(); g.translate(x, y); g.scale(k0, k0);
        g.fillStyle = kind === 'worst' ? INK.red : kind === 'best' ? INK.yellow : 'rgba(243,232,210,.25)';
        rr(-48, -60, 96, 120, 12); g.fill(); g.strokeStyle = INK.paper; g.lineWidth = 4; g.stroke();
        if (kind) { g.fillStyle = INK.navy; g.font = font(60, 700); g.textAlign = 'center'; g.fillText(kind === 'worst' ? '▼' : '▲', 0, 22); }
        g.restore();
      }
      chip('วันที่แย่ที่สุด', 170 + 6 * 115, 610, 32, k.near - .4, { align: 'center', bg: INK.red, shadow: INK.paper });
      chip('วันที่ดีที่สุด', 170 + 8 * 115, 340, 32, k.near - .2, { align: 'center', bg: INK.yellow, col: INK.navy, shadow: INK.paper });
      headline('มักอยู่ใกล้กันมาก', 960, 800, 72, k.near, { align: 'center', col: INK.yellow, shadow: INK.red });
    }, true),
    C(k.twice, 'right twice', t => {
      dots(0, 0, W, 1080, INK.nightDot, radial(.5, .5, .8), { step: 26 });
      headline('จับจังหวะ = ต้องถูกสองครั้ง', 960, 200, 72, k.twice, { align: 'center' });
      box(330, 400, 110, k.first - .2); label('ขายก่อนตลาดลง', 430, 420, 56, k.first, { w: 700 });
      box(330, 580, 110, k.second - .2); label('กลับเข้าก่อนตลาดเด้ง', 430, 600, 56, k.second, { w: 700 });
      check(330, 400, 100, true, k.only);
      check(330, 580, 100, false, k.only + .6);
      stamp([['ผลอาจแย่กว่า', 46], ['นั่งเฉยๆ', 84]], 1450, 720, k.worse, INK.red, -8);
    }, true),
  ];
}

// ---------------------------------------------------------------- chapter 5
const OBOX = { x: 130, y: 270, w: 1150, h: 540 };
function overlay(name, ta, sp, vx, head, draw) {
  return C(ta, name, t => {
    const g = S.g;
    headline(head, 120, 190, 56, ta);
    const k = pop(ta + .1, .35);
    if (k > 0) { g.fillStyle = '#FBF5E8'; g.strokeStyle = INK.navy; g.lineWidth = 5; rr(OBOX.x - 30, OBOX.y - 40, OBOX.w + 60, OBOX.h + 80, 14); g.fill(); g.stroke(); }
    const cs = chart(sp, OBOX, ta + .3, 1.6, INK.navy, { areaCol: 'rgba(67,97,238,.4)' });
    const cv = chart(vx, OBOX, ta + .3, 1.6, INK.red, { area: false, lw: 6 });
    chip('S&P 500', OBOX.x + OBOX.w + 70, OBOX.y + 20, 28, ta + .5, { bg: INK.navy });
    chip('VIX', OBOX.x + OBOX.w + 270, OBOX.y + 20, 28, ta + .6, { bg: INK.red, shadow: INK.navy });
    draw(cs, cv, sp.d[argmin(sp.v)], vx.d[argmax(vx.v)]);
  });
}
export function CH5({ K, N, V, SR, TITLE, CH }) {
  const k = {};
  k.buff = K('วอร์เรน บัฟเฟตต์'); k.y86 = K('ปี 1986'); k.greedy = K('กลัวเมื่อคนอื่นโลภ'); k.fearful = K('โลภเฉพาะตอนที่คนอื่นกลัว');
  k.hard = K('ฟังง่ายแต่ทำยากมาก'); k.vix = K('VIX'); k.opt = K('ราคาออปชัน'); k.ins = K('ซื้อประกันความเสี่ยง'); k.spike = K('ตัวเลขยิ่งพุ่งสูง');
  k.y90 = K('ตั้งแต่ปี 1990'); k.med = K('17.58'); k.p22 = K('2.2%'); k.v40 = K('40 ขึ้นไป');
  k.rec = K('82.69'); k.rec2 = K('80.86'); k.most = K('ตรงกับช่วงที่คนกลัวที่สุดพอดี');
  k.warn = K('แต่ระวัง'); k.v20 = K('ปี 2020 ความกลัวพุ่งสูงสุด'); k.week = K('ราวหนึ่งสัปดาห์');
  k.v25 = K('ปี 2025 VIX'); k.v5233 = K('52.33'); k.same = K('ในวันเดียวกับที่หุ้นต่ำสุด');
  k.v22 = K('แต่ปี 2022'); k.v3645 = K('36.45'); k.mar = K('ตั้งแต่เดือนมีนาคม'); k.oct = K('จนถึงเดือนตุลาคม');
  k.other = K('สัญญาณอื่นที่ดูได้'); k.diff = K('ครั้งนี้ไม่เหมือนครั้งก่อน'); k.quit = K('จะเลิกลงทุนแล้ว');
  k.zone = K('โซนที่คนกลัว'); k.opp = K('มักเป็นโอกาส'); k.cant = K('บอกไม่ได้ว่าพรุ่งนี้'); k.plan = K('เราควรมีแผน');
  shake(k.rec + .1); shake(k.plan + .1);
  const MED = V('vix_record', 2), REC = V('vix_record', 0);
  return [
    titleCard(CH, TITLE),
    C(k.buff, 'Buffett 1986', t => {
      const g = S.g;
      dots(0, 0, W, 1080, 'rgba(67,97,238,.16)', radial(.5, .5, .7), { step: 26 });
      sheet(260, 190, 1400, 640, k.buff - .2, { rot: -1.5 });
      label('“', 330, 420, 260, k.greedy - .2, { w: 700, col: INK.yellow });
      headline('กลัว เมื่อคนอื่นโลภ', 470, 440, 92, k.greedy, { col: INK.navy });
      headline('โลภ เมื่อคนอื่นกลัว', 470, 590, 92, k.fearful, { col: INK.red, shadow: INK.navy });
      label('วอร์เรน บัฟเฟตต์ · จดหมายถึงผู้ถือหุ้น ปี 1986 (แปลความ)', 476, 720, 36, k.y86);
      stamp([['ทำยากมาก', 56]], 1440, 760, k.hard, INK.red, -8);
    }),
    C(k.vix, 'VIX: the fear gauge', t => {
      headline('VIX = ดัชนีความกลัว', 120, 190, 70, k.vix);
      const v = S.t < k.spike ? MED : lerp(MED, 60, E.inOut(prog(k.spike, 1)));
      gauge(620, 720, 330, v, 90, k.vix + .2, { from: MED, vt: k.spike, vd: 1 });
      chip(`คำนวณจากราคาออปชันบน S&P ${N('vix_record', 5)}`, 1120, 400, 34, k.opt, { bg: INK.navy });
      person(1300, 820, .7, INK.cobalt, k.ins, 'worried'); person(1480, 820, .7, '#F28C38', k.ins + .1, 'shock'); person(1660, 820, .7, INK.teal, k.ins + .2, 'worried');
      chip('แห่ซื้อประกันความเสี่ยง', 1480, 500, 34, k.ins + .3, { align: 'center', bg: INK.red, shadow: INK.navy });
      arrow(1120, 640, 1120, 470, k.spike, INK.red, { w: 14 });
    }),
    C(k.y90, 'VIX: normal and records', t => {
      headline('ตั้งแต่ปี 1990', 120, 190, 60, k.y90);
      const v = S.t < k.rec ? MED : lerp(MED, REC, E.inOut(prog(k.rec, .8)));
      gauge(620, 720, 330, v, 90, k.y90 + .1, { from: S.t < k.rec ? 0 : MED, vt: S.t < k.rec ? k.med : k.rec, vd: S.t < k.rec ? .9 : .8 });
      chip(`ค่ากลาง ≈ ${N('vix_record', 2)}`, 1120, 330, 40, k.med, { bg: INK.teal, shadow: INK.navy });
      chip(`ปิดตั้งแต่ ${N('vix_record', 4)} ขึ้นไป แค่ ${N('vix_record', 3)} ของวัน`, 1120, 430, 36, k.p22, { bg: INK.red, shadow: INK.navy });
      label(`สถิติ ${N('vix_record', 0)}`, 1120, 600, 72, k.rec, { w: 700, col: INK.red });
      label('โควิด ปี 2020', 1124, 650, 36, k.rec + .2);
      label(`รองลงมา ${N('vix_record', 1)}`, 1120, 760, 56, k.rec2, { w: 700 });
      label('วิกฤต ปี 2008', 1124, 805, 36, k.rec2 + .2);
    }),
    overlay('VIX vs S&P 2020', k.warn, SR.sp2020, SR.vix2020, 'แต่ระวัง: VIX ไม่ได้บอกจุดต่ำสุดเป๊ะ', (cs, cv, dLow, dFear) => {
      marker(cv, dFear, k.v20 + .2, 'กลัวสุด', INK.red, { dx: 60, dy: 0, align: 'left', bg: INK.red });
      marker(cs, dLow, k.week - .3, 'หุ้นต่ำสุด', INK.yellow, { dy: 64 });
      chip('ปี 2020: ความกลัวพีคก่อน', 1360, 420, 34, k.v20, { bg: INK.red, shadow: INK.navy });
      label('ราวหนึ่งสัปดาห์', 1364, 520, 52, k.week, { w: 700 });
    }),
    overlay('VIX vs S&P 2025', k.v25, SR.sp2025, SR.vix2025, 'ปี 2025', (cs, cv, dLow, dFear) => {
      marker(cv, dFear, k.v5233, N('vix_vs_bottom', 1), INK.red, { dx: 60, dy: 0, align: 'left', bg: INK.red });
      marker(cs, dLow, k.same, 'หุ้นต่ำสุด', INK.yellow, { dy: 64 });
      stamp([['วันเดียวกัน', 54]], 1560, 520, k.same + .3, INK.red, -8);
    }),
    overlay('VIX vs S&P 2022', k.v22, SR.sp2022, SR.vix2022, 'ปี 2022', (cs, cv, dLow, dFear) => {
      marker(cv, dFear, k.v3645, N('vix_vs_bottom', 0), INK.red, { dx: 60, dy: 0, align: 'left', bg: INK.red });
      chip('VIX สูงสุด: มีนาคม', 1360, 420, 34, k.mar, { bg: INK.red, shadow: INK.navy });
      marker(cs, dLow, k.oct, 'หุ้นต่ำสุด', INK.yellow, { dy: 64 });
      chip('หุ้นต่ำสุด: ตุลาคม', 1360, 520, 34, k.oct, { bg: INK.yellow, col: INK.navy, shadow: INK.navy });
    }),
    C(k.other, 'other signs', t => {
      const g = S.g;
      headline('สัญญาณความกลัวอื่นๆ', 120, 190, 60, k.other);
      sheet(140, 270, 800, 520, k.diff - .3, { rot: -3 });
      if (S.t > k.diff) {
        g.save(); g.translate(540, 530); g.rotate(-3 * Math.PI / 180);
        g.fillStyle = INK.navy; g.font = font(34, 700); g.textAlign = 'center'; g.fillText('ข่าวพาดหัว', 0, -170);
        g.fillRect(-340, -150, 680, 6); g.restore();
      }
      headline('“ครั้งนี้ไม่เหมือนครั้งก่อน”', 540, 520, 56, k.diff + .1, { align: 'center', col: INK.red, shadow: INK.navy, maxW: 720 });
      if (S.t > k.diff + .5) { g.save(); g.translate(540, 530); g.rotate(-3 * Math.PI / 180); g.fillStyle = 'rgba(30,33,64,.3)'; for (let l = 0; l < 4; l++) g.fillRect(-320, 60 + l * 40, l % 2 ? 480 : 640, 14); g.restore(); }
      person(1200, 860, .85, INK.cobalt, k.quit - .3, 'sad'); person(1500, 860, .85, '#F28C38', k.quit - .15, 'worried');
      chip('เลิกลงทุนแล้ว!', 1350, 380, 40, k.quit, { align: 'center', bg: INK.navy });
    }),
    C(k.zone, 'have a plan', t => {
      dots(0, 0, W, 1080, 'rgba(229,56,59,.18)', radial(.5, .45, .6), { step: 26 });
      headline('อยู่ในโซนที่คนกลัว', 960, 260, 76, k.zone, { align: 'center' });
      chip('ในอดีตมักเป็นโอกาส', 960, 350, 40, k.opp, { align: 'center', bg: INK.teal, shadow: INK.navy });
      label('พรุ่งนี้ลงต่ออีกเท่าไหร่?', 640, 510, 52, k.cant, { align: 'right', w: 700 });
      redact(680, 465, 600, 64, k.cant + .4);
      stamp([['ไม่ต้องเดาก้นเหว', 44], ['มีแผน', 120]], 960, 740, k.plan, INK.cobalt, -5);
    }),
  ];
}

// ---------------------------------------------------------------- chapter 6
export function CH6({ K, N, V, TITLE, CH }) {
  const k = {};
  k.lump = K('ถ้ามีเงินก้อนอยู่แล้ว'); k.vg = K('Vanguard'); k.v68 = K('68%'); k.up = K('ตลาดขึ้นบ่อยกว่าลง'); k.v69 = K('69%');
  k.dmg = K('ช่วยลดความเสียหาย'); k.regret = K('กลัวความเสียใจ');
  k.monthly = K('มีรายได้ทุกเดือน'); k.auto = K('แบบอัตโนมัติ'); k.s166 = K('166,591'); k.near = K('ใกล้เคียงนักจับจังหวะเทวดา');
  k.reserve = K('กระสุนสำรอง'); k.rules = K('ตั้งกติกาไว้ล่วงหน้า'); k.c10 = K('ปรับฐานลง 10%'); k.b20 = K('ลงถึง 20%'); k.noguess = K('ไม่ต้องเดาจุดต่ำสุด');
  k.emer = K('เงินสำรองฉุกเฉิน'); k.forced = K('ถูกบังคับให้ขายหุ้น');
  k.how = K('แล้วควรรอถึงช่วงไหน'); k.nowait = K('ไม่ต้องรอ'); k.best = K('เวลาที่ดีที่สุดคือตอนที่เรามีเงิน'); k.dip = K('ถ้าตลาดลงแรงหลังจากนั้น'); k.sale = K('ซื้อของดีในราคาลดเพิ่ม');
  k.suits = K('สรุปแบบเหมาะกับใคร'); k.lumpok = K('ลงทันทีมีโอกาสได้ผลดีกว่า'); k.dca = K('ทยอยซื้อใน 3 ถึง 6 เดือน'); k.salary = K('ถ้ามีรายได้ประจำ');
  k.ammo = K('กันกระสุนไว้ใช้'); k.worst = K('รอไปเรื่อยๆ จนไม่ได้เริ่ม');
  shake(k.nowait + .1); shake(k.worst + .1);
  function meter(y, tl, ta, txtA, txtB, pct, colA) {
    const g = S.g, x = 200, w = 1500, h = 90, p = E.inOut(prog(ta, 1));
    if (S.t < tl) return;
    label(txtA, x, y - 30, 40, tl, { w: 700 });
    g.fillStyle = '#FBF5E8'; g.strokeStyle = INK.navy; g.lineWidth = 5; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
    g.fillStyle = colA; g.fillRect(x, y, w * pct / 100 * p, h);
    dots(x, y, w * pct / 100 * p, h, 'rgba(30,33,64,.3)', ramp(.2, .5), { step: 18, ang: 45 });
    g.strokeRect(x, y, w, h);
    label(`ชนะ ${txtB}`, x + 30, y + 64, 46, ta + .6, { w: 700, col: INK.navy });
  }
  return [
    titleCard(CH, TITLE),
    C(k.lump, 'Vanguard: lump sum vs DCA', t => {
      headline('ถ้ามีเงินก้อน: งานวิจัยของ Vanguard', 120, 185, 58, k.lump);
      meter(340, k.vg + .3, k.v68, 'ลงเงินก้อนทันที vs ทยอยซื้อ', `${N('vanguard_ca', 0)} ของเวลา`, V('vanguard_ca', 0), INK.teal);
      meter(580, k.vg + .8, k.v69, 'ทยอยซื้อ vs ถือเงินสดรอเฉยๆ', `${N('vanguard_ca', 1)} ของเวลา`, V('vanguard_ca', 1), INK.cobalt);
      chip('ตลาดขึ้นบ่อยกว่าลง → ยิ่งรอยิ่งเสียโอกาส', 200, 460, 32, k.up, { bg: INK.navy });
      chip('ทยอยซื้อ: ลดความเสียหายถ้าตลาดดิ่งทันที', 200, 780, 32, k.dmg, { bg: INK.navy });
      stamp([['เหมาะกับ', 34], ['คนกลัวเสียใจ', 54]], 1560, 820, k.regret, INK.red, -6);
    }),
    C(k.monthly, 'monthly, automatic', t => {
      const g = S.g, M = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      headline('มีรายได้ทุกเดือน: ซื้อทุกเดือนแบบอัตโนมัติ', 120, 185, 56, k.monthly);
      M.forEach((m, i) => {
        const x = 150 + (i % 6) * 150, y = 290 + Math.floor(i / 6) * 220, ta = k.monthly + .3 + i * .05;
        const k0 = pop(ta, .3); if (k0 <= 0) return;
        g.save(); g.translate(x + 65, y + 90); g.scale(k0, k0);
        g.fillStyle = '#FBF5E8'; g.strokeStyle = INK.navy; g.lineWidth = 5; rr(-65, -90, 130, 180, 12); g.fill(); g.stroke();
        g.fillStyle = INK.red; rr(-65, -90, 130, 46, [12, 12, 0, 0]); g.fill(); g.stroke();
        g.fillStyle = '#FBF5E8'; g.font = font(28, 700); g.textAlign = 'center'; g.fillText(m, 0, -56);
        g.restore();
        coin(x + 65, y + 110, 36, k.auto + i * .22, { drop: 1 });
      });
      label('ไม่ต้องดูข่าว ไม่ต้องเดา', 150, 790, 40, k.auto + .5, { w: 700 });
      const base = 800;
      bar(1180, base, 220, 560, V('schwab_results', 3), V('schwab_results', 1), k.s166, INK.cobalt);
      label($(N('schwab_results', 3)), 1290, base - 560 * V('schwab_results', 3) / V('schwab_results', 1) - 22, 46, k.s166 + .4, { align: 'center', w: 700 });
      chip('ทยอยทุกเดือน', 1290, 850, 30, k.s166, { align: 'center' });
      bar(1480, base, 220, 560, 1, 1, k.near, INK.yellow);
      label($(N('schwab_results', 1)), 1590, base - 560 - 22, 46, k.near + .4, { align: 'center', w: 700 });
      chip('เทวดา', 1590, 850, 30, k.near, { align: 'center' });
    }),
    C(k.reserve, 'reserve rules', t => {
      const g = S.g, x0 = 160, w = 1100, y = p => 300 + p * 22;
      headline('กันกระสุนสำรอง + ตั้งกติกาไว้ก่อน', 120, 185, 58, k.reserve);
      const fall = u => (u < .7 ? 26 * Math.sin(u / .7 * Math.PI / 2) : 26 - 14 * (u - .7) / .3) + wiggle(u) * 40;
      strokePath(pathPts(x0, 300, w, 22, fall), prog(k.rules, 2.6), INK.navy, 9);
      for (const [pct, ta, txt, col] of [[10, k.c10, `-${N('hartford_def', 1)} ใช้บางส่วน`, INK.yellow], [20, k.b20, `-${N('hartford_def', 0)} ใช้เพิ่มอีก`, INK.red]]) {
        const p = E.out(prog(ta - .3, .4)); if (p <= 0) continue;
        g.save(); g.strokeStyle = col; g.lineWidth = 7; g.setLineDash([18, 12]); g.beginPath(); g.moveTo(x0, y(pct)); g.lineTo(x0 + w * p, y(pct)); g.stroke(); g.restore();
        chip(txt, x0 + w - 10, y(pct) - 40, 32, ta, { align: 'right', bg: col, col: col === INK.yellow ? INK.navy : INK.paper, shadow: INK.navy });
      }
      // the jar of reserve coins empties in two steps
      const jx = 1500, jy = 330, jw = 280, jh = 420;
      if (pop(k.reserve, .3) > 0) {
        g.fillStyle = 'rgba(255,255,255,.5)'; g.strokeStyle = INK.navy; g.lineWidth = 7; rr(jx, jy, jw, jh, 40); g.fill(); g.stroke();
        const left = 9 - (S.t > k.c10 + .3 ? 3 : 0) - (S.t > k.b20 + .3 ? 3 : 0);
        for (let i = 0; i < left; i++) coin(jx + 70 + (i % 3) * 70, jy + jh - 60 - Math.floor(i / 3) * 80, 32, k.reserve + .2 + i * .05);
        label('กระสุนสำรอง', jx + jw / 2, jy + jh + 60, 38, k.reserve + .3, { align: 'center', w: 700 });
      }
      stamp([['ไม่ต้องเดาจุดต่ำสุด', 44]], 700, 820, k.noguess, INK.cobalt, -4);
    }),
    C(k.emer, 'emergency fund', t => {
      const g = S.g;
      headline('สำคัญที่สุด: เงินสำรองฉุกเฉิน', 120, 185, 60, k.emer);
      for (const [x, txt, col, ta] of [[300, 'เงินฉุกเฉิน', INK.teal, k.emer + .2], [1120, 'เงินลงทุน', INK.cobalt, k.emer + .5]]) {
        const k0 = pop(ta, .35); if (k0 <= 0) continue;
        g.save(); g.translate(x + 250, 560); g.scale(k0, k0);
        g.fillStyle = col; g.strokeStyle = INK.navy; g.lineWidth = 7; rr(-250, -230, 500, 400, 40); g.fill(); g.stroke();
        dots(-250, -230, 500, 400, 'rgba(30,33,64,.25)', edge(.3), { step: 20 });
        g.fillStyle = INK.paper; g.font = font(56, 700); g.textAlign = 'center'; g.fillText(txt, 0, -20); g.restore();
      }
      if (S.t > k.emer + .7) { g.fillStyle = INK.navy; g.fillRect(950, 310, 18, 440); }
      label('แยกกัน', 959, 290, 34, k.emer + .7, { align: 'center', w: 700 });
      stamp([['ไม่ถูกบังคับ', 40], ['ให้ขายตอนถูก', 56]], 1370, 820, k.forced, INK.red, -6);
    }),
    C(k.how, 'no need to wait', t => {
      dots(0, 0, W, 1080, 'rgba(255,194,60,.3)', radial(.5, .5, .6), { step: 26 });
      headline('ควรรอถึงช่วงไหน?', 960, 240, 80, k.how, { align: 'center' });
      stamp([['ไม่ต้องรอ', 150]], 960, 470, k.nowait, INK.red, -5);
      chip('เวลาที่ดีที่สุด = ตอนมีเงิน และถือยาวได้จริง', 960, 680, 40, k.best, { align: 'center', bg: INK.navy });
      chip('ตลาดลงแรงทีหลัง = ได้ซื้อของดีราคาลด', 960, 800, 40, k.sale, { align: 'center', bg: INK.teal, shadow: INK.navy });
    }),
    C(k.suits, 'who it suits', t => {
      const g = S.g;
      headline('เหมาะกับใคร', 120, 185, 64, k.suits);
      const rows = [
        [k.lumpok, 'มีเงินก้อน + รับความผันผวนได้', 'ลงทันที', INK.teal],
        [k.dca, 'กลัวเสียใจ', 'ทยอยซื้อใน 3–6 เดือน', INK.cobalt],
        [k.salary, 'มีรายได้ประจำ', 'ซื้อทุกเดือนอัตโนมัติ', INK.yellow],
      ];
      rows.forEach(([ta, who, how, col], i) => {
        const y = 300 + i * 150;
        box(170, y, 80, ta - .3); check(170, y, 70, true, ta + .3);
        label(who, 250, y + 16, 42, ta - .2, { w: 500, maxW: 640 });
        arrow(900, y, 990, y, ta, INK.navy, { w: 8 });
        chip(how, 1020, y, 40, ta + .1, { bg: col, col: col === INK.yellow ? INK.navy : INK.paper, shadow: INK.navy });
      });
      chip('+ กันกระสุนไว้ใช้ตอนตลาดกลัว', 1020, 570, 32, k.ammo, { bg: INK.navy });
      stamp([['แย่ที่สุด', 40], ['รอไปเรื่อยๆ', 76]], 1500, 790, k.worst, INK.red, -7);
    }),
  ];
}
