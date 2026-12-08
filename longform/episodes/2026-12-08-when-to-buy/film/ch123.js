// Chapters 1–3: the Schwab experiment; five crash files (1987, 2008, and FRED closes for 2020 / 2022 / 2025);
// how often bear markets come (Hartford Funds / Ned Davis Research table). A chapter returns its cards
// [{ t0, name, night, draw(t) }]; K(say) resolves the spoken phrases in narration order.
import {
  S, INK, W, TAU, clamp, lerp, E, pop, prog, dots, radial, edge, ramp, headline, label, chip, rr, numeral, stamp, folder,
  sheet, person, arrow, bar, redact, chart, marker, reveal, coin, shake, font, measure,
} from './ht.js';

export const C = (t0, name, draw, night = false) => ({ t0, name, draw, night });
export const $ = s => '$' + s;

// the opening card of a chapter: a case folder with the chapter title
export function titleCard(CH, TITLE, night = false) {
  return C(0, 'title', t => {
    const g = S.g;
    dots(0, 0, W, 1080, night ? INK.nightDot : 'rgba(67,97,238,.16)', radial(.5, .55, .75), { step: 26, ang: 20 });
    folder(360, 250, 1200, 540, .05, `แฟ้มที่ ${CH}`, { fill: night ? '#C9B27E' : undefined });
    sheet(430, 330, 520, 380, .3, { rot: -4, pin: false });
    g.save(); g.strokeStyle = 'rgba(30,33,64,.25)'; g.lineWidth = 6;
    for (let i = 0; i < 6; i++) if (S.t > .4 + i * .05) { g.beginPath(); g.moveTo(470, 420 + i * 46); g.lineTo(470 + (i % 2 ? 300 : 400), 420 + i * 46 - (i * 4)); g.stroke(); }
    g.restore();
    headline(TITLE, 960, 560, 92, .5, { align: 'center', maxW: 1080, col: INK.navy, shadow: INK.yellow });
    stamp([['แฟ้มลับ', 46]], 1380, 700, 1.1, INK.red, 8);
  }, night);
}
// arg max / arg min helpers on a series
const argmin = v => v.reduce((b, x, i) => x < v[b] ? i : b, 0);
function crashPoints(sr) {
  const tr = argmin(sr.v);
  let pk = 0; for (let i = 0; i <= tr; i++) if (sr.v[i] > sr.v[pk]) pk = i;
  let rec = sr.v.findIndex((x, i) => i > tr && x >= sr.v[pk]); if (rec < 0) rec = sr.v.length - 1;
  const d1 = new Date(sr.d[tr]); d1.setFullYear(d1.getFullYear() + 1);
  const iso = d1.toISOString().slice(0, 10);
  let y1 = sr.d.findIndex(d => d >= iso); if (y1 < 0) y1 = sr.v.length - 1;
  return { pk, tr, rec, y1 };
}
const BOX = { x: 130, y: 260, w: 1150, h: 560 };
function evidenceFrame(ta) {
  const k = pop(ta, .35); if (k <= 0) return;
  const g = S.g; g.save(); g.globalAlpha = clamp(k);
  g.fillStyle = 'rgba(30,33,64,.18)'; rr(BOX.x - 30 + 12, BOX.y - 40 + 12, BOX.w + 60, BOX.h + 80, 14); g.fill();
  g.fillStyle = '#FBF5E8'; g.strokeStyle = INK.navy; g.lineWidth = 5; rr(BOX.x - 30, BOX.y - 40, BOX.w + 60, BOX.h + 80, 14); g.fill(); g.stroke();
  g.restore();
}
const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
function monthAxis(c, sr, ta) {
  if (S.t < ta) return;
  const g = S.g; g.save(); g.font = font(24, 500); g.fillStyle = INK.navy; g.textAlign = 'center'; g.globalAlpha = .75;
  let last = '';
  sr.d.forEach((d, i) => {
    const m = d.slice(0, 7); if (m === last) return; last = m;
    const mo = +d.slice(5, 7);
    if (mo % 3 !== 1 || c.X(i) < BOX.x + 50) return;
    g.fillText(mo === 1 ? d.slice(0, 4) : MONTHS[mo - 1], c.X(i), BOX.y + BOX.h + 32);
  });
  g.restore();
}

// ---------------------------------------------------------------- chapter 1
export function CH1({ K, N, V, TITLE, CH }) {
  const k = {};
  k.schwab = K('Charles Schwab'); k.five = K('นักลงทุน 5 คน'); k.money = K('2,000 ดอลลาร์'); k.sp = K('S&P 500'); k.y20 = K('ติดต่อกัน 20 ปี');
  k.p1 = K('นักจับจังหวะเทวดา'); k.p2 = K('ซื้อทันที'); k.p3 = K('ทยอยซื้อเท่าๆ กันทุกเดือน'); k.p4 = K('ดวงซวยที่สุด'); k.p5 = K('ถือเงินสดรอ');
  k.r1 = K('186,077'); k.r2 = K('170,555'); k.gap = K('15,522'); k.y700 = K('700 ดอลลาร์ต่อปี'); k.r3 = K('166,591'); k.r4 = K('151,343');
  k.r5 = K('47,357'); k.lose = K('แพ้แม้แต่คนที่ซื้อแพงที่สุด');
  k.all = K('ทุกช่วง 20 ปี'); k.p80 = K('รวม 80 ช่วง'); k.p70 = K('70 ช่วง');
  k.up = K('75.6%'); k.wait = K('การรอจึงมักแปลว่า');
  k.lesson = K('เวลาที่อยู่ในตลาด'); k.why = K('ทำไมคนส่วนใหญ่ยังรอ'); k.fear = K('คำตอบคือความกลัว');
  shake(k.fear); shake(k.lose);
  const P5 = [
    { n: 'เทวดา', col: INK.yellow, face: 'happy', halo: 1 }, { n: 'ซื้อทันที', col: INK.teal, face: 'calm' },
    { n: 'ทยอยทุกเดือน', col: INK.cobalt, face: 'calm' }, { n: 'ซื้อจุดสูงสุด', col: '#F28C38', face: 'sad' },
    { n: 'ถือเงินสดรอ', col: '#9AA0B5', face: 'worried' },
  ];
  const RES = [1, 2, 3, 4, 5].map(i => N('schwab_results', i)), RV = [1, 2, 3, 4, 5].map(i => V('schwab_results', i));
  const RT = [k.r1, k.r2, k.r3, k.r4, k.r5];
  return [
    titleCard(CH, TITLE),
    C(k.schwab, 'setup: five investors', t => {
      headline('การทดลองของ Charles Schwab', 120, 220, 70, k.schwab);
      dots(80, 300, 1000, 560, 'rgba(67,97,238,.18)', radial(.5, .7, .6), { step: 24 });
      P5.forEach((p, i) => person(190 + i * 200, 820, .78, p.col, k.five + i * .12, 'calm'));
      label(`นักลงทุน ${N('schwab_setup', 0)} คน`, 590, 880, 40, k.five + .5, { align: 'center', w: 700 });
      coin(1300, 410, 78, k.money, { drop: 1 });
      label($(N('schwab_setup', 1)), 1410, 445, 100, k.money + .1, { w: 700 });
      label('ทุกต้นปี', 1414, 510, 40, k.money + .3);
      chip(`ลงทุนในดัชนี S&P ${N('schwab_setup', 2)}`, 1230, 610, 38, k.sp);
      stamp([['ติดต่อกัน', 40], [`${N('schwab_setup', 3)} ปี`, 86]], 1520, 780, k.y20, INK.red, -7);
    }),
    C(k.p1, 'line-up', t => {
      const g = S.g;
      headline('ต่างกันแค่วิธีเลือกจังหวะซื้อ', 960, 175, 58, k.p1 - .3, { align: 'center' });
      g.save(); g.strokeStyle = 'rgba(30,33,64,.22)'; g.lineWidth = 4;
      for (let y = 260; y <= 740; y += 60) { g.beginPath(); g.moveTo(80, y); g.lineTo(1840, y); g.stroke(); }
      g.restore();
      const T = [k.p1, k.p2, k.p3, k.p4, k.p5];
      P5.forEach((p, i) => {
        const x = 240 + i * 360;
        person(x, 760, .95, p.col, T[i], p.face, { halo: p.halo });
        chip(p.n, x, 815, 34, T[i] + .15, { align: 'center' });
        label(`#${i + 1}`, x, 880, 30, T[i] + .2, { align: 'center', w: 700 });
      });
      // the cash holder holds a jar of cash
      if (S.t > k.p5 + .3) coin(1680 + 95, 660, 34, k.p5 + .3, { col: '#C8E6C9' });
    }),
    C(k.r1, 'results after 20 years', t => {
      const g = S.g, base = 800, w = 210;
      headline(`ผ่านไป ${N('schwab_results', 0)} ปี มีเงินเท่าไหร่`, 120, 175, 60, k.r1 - .4);
      g.strokeStyle = INK.navy; g.lineWidth = 6; g.beginPath(); g.moveTo(110, base); g.lineTo(1810, base); g.stroke();
      P5.forEach((p, i) => {
        const x = 170 + i * 330, h = bar(x, base, w, 470, RV[i], RV[0], RT[i], p.col);
        if (h) label($(RES[i]), x + w / 2, base - h - 22, 48, RT[i] + .4, { align: 'center', w: 700 });
        chip(p.n, x + w / 2, 850, 30, RT[i] + .1, { align: 'center', bg: INK.navy });
      });
      // the gap between the timer and the instant buyer
      if (S.t > k.gap) {
        const y0 = base - 470, y1 = base - 470 * RV[1] / RV[0], x = 170 + w + 40;
        g.save(); g.strokeStyle = INK.red; g.lineWidth = 6; g.setLineDash([12, 10]);
        g.beginPath(); g.moveTo(170, y0); g.lineTo(500 + w, y0); g.stroke(); g.restore();
        chip(`ห่างแค่ ${$(N('schwab_results', 6))}`, 960, 250, 38, k.gap, { bg: INK.red, shadow: INK.navy });
      }
      chip(`≈ ${$(N('schwab_results', 7))} ต่อปี`, 1360, 250, 38, k.y700, { bg: INK.yellow, col: INK.navy, shadow: INK.navy });
      stamp([['แพ้ทุกคน', 52]], 1595, 560, k.lose, INK.red, -10);
    }),
    C(k.all, '80 periods', t => {
      const g = S.g;
      headline('ทดสอบทุกช่วง 20 ปี ย้อนไปถึงปี 1926', 120, 190, 60, k.all);
      const n = V('schwab_periods', 1), same = V('schwab_periods', 2), cols = 16, cs = 70, gap = 14, x0 = 960 - (cols * (cs + gap) - gap) / 2, y0 = 290;
      for (let i = 0; i < n; i++) {
        const k0 = pop(k.p80 + i * .018, .25); if (k0 <= 0) continue;
        const x = x0 + (i % cols) * (cs + gap) + cs / 2, y = y0 + Math.floor(i / cols) * (cs + gap) + cs / 2;
        const on = i < same && S.t > k.p70 + i * .012;
        g.save(); g.translate(x, y); g.scale(k0, k0);
        g.fillStyle = on ? INK.teal : '#FBF5E8'; g.strokeStyle = INK.navy; g.lineWidth = 4; rr(-cs / 2, -cs / 2, cs, cs, 10); g.fill(); g.stroke();
        if (on) { g.strokeStyle = '#FBF5E8'; g.lineWidth = 7; g.beginPath(); g.moveTo(-15, 0); g.lineTo(-4, 12); g.lineTo(17, -12); g.stroke(); }
        g.restore();
      }
      label(`${N('schwab_periods', 1)} ช่วง`, 960, 760, 44, k.p80 + .8, { align: 'center', w: 700 });
      chip(`ลำดับผลเหมือนเดิม ${N('schwab_periods', 2)} จาก ${N('schwab_periods', 1)} ช่วง`, 960, 850, 40, k.p70 + .6, { align: 'center', bg: INK.teal, shadow: INK.navy });
    }),
    C(k.up, '75.6% of the time up', t => {
      dots(0, 200, W, 760, 'rgba(22,160,138,.22)', radial(.5, .45, .55), { step: 26 });
      headline(`ในช่วง ${N('schwab_up_years', 0)} เดือนทั่วไป ตลาดหุ้นอเมริกาขึ้น`, 960, 220, 60, k.up - .5, { align: 'center' });
      numeral(N('schwab_up_years', 1), 960, 630, 330, k.up, { align: 'center', fill: INK.teal, dot: INK.navy });
      label('ของเวลา', 960, 720, 50, k.up + .4, { align: 'center', w: 700 });
      arrow(1580, 820, 1580, 560, k.wait, INK.red, { w: 16 });
      chip('รอ = มักต้องซื้อแพงขึ้น', 1380, 860, 40, k.wait + .2, { align: 'center', bg: INK.red, shadow: INK.navy });
    }),
    C(k.lesson, 'lesson: fear', t => {
      headline('เวลาที่อยู่ในตลาด', 960, 330, 104, k.lesson, { align: 'center' });
      headline('สำคัญกว่าจับจังหวะเป๊ะ', 960, 470, 84, k.lesson + .7, { align: 'center', col: INK.cobalt, shadow: INK.yellow });
      label('แล้วทำไมคนส่วนใหญ่ยังรอ?', 960, 590, 50, k.why, { align: 'center', w: 700 });
      stamp([['ความกลัว', 120]], 960, 760, k.fear, INK.red, -6);
    }),
  ];
}

// ---------------------------------------------------------------- chapter 2
function crashCard(name, ta, sr, head, kk, draw) {
  return C(ta, name, t => {
    const P = crashPoints(sr), n = sr.v.length;
    headline(head, 120, 190, 58, ta);
    evidenceFrame(ta + .2);
    const c = chart(sr, BOX, ta + .3, 1, INK.navy, { upto: reveal(n, kk.steps(P)), areaCol: 'rgba(67,97,238,.55)' });
    monthAxis(c, sr, ta + .3);
    draw(c, P);
  });
}
export function CH2({ K, N, V, SR, TITLE, CH }) {
  const k = {};
  k.f1 = K('แฟ้มแรก'); k.mon = K('วันจันทร์ทมิฬ'); k.d87 = K('33.5%'); k.d101 = K('101 วัน'); k.bull = K('ลากยาวไปจนถึงปี 2000');
  k.f2 = K('แฟ้มที่สอง'); k.bank = K('ธนาคารใหญ่ล้ม'); k.news = K('ข่าวพาดหัวทุกวัน'); k.hi = K('1,565.15'); k.lo = K('676.53'); k.d57 = K('57%');
  k.nobody = K('แทบไม่มีใครกล้าซื้อ'); k.r68 = K('68%'); k.y2013 = K('ปี 2013');
  k.f3 = K('แฟ้มที่สาม'); k.lock = K('ล็อกดาวน์'); k.d339 = K('33.9%'); k.d33 = K('33 วัน'); k.rec148 = K('148 วัน'); k.r748 = K('74.8%');
  k.f4 = K('แฟ้มที่สี่'); k.inf = K('เงินเฟ้อสูง'); k.d282 = K('282 วัน'); k.d254 = K('25.4%'); k.nobot = K('ไม่มีวันไหนที่ดูเหมือนก้นเหว'); k.r216 = K('21.6%');
  k.f5 = K('แฟ้มที่ห้า'); k.tar = K('ภาษีนำเข้า'); k.d189 = K('18.9%'); k.d48 = K('48 วัน'); k.rec80 = K('80 วัน'); k.r361 = K('36.1%');
  k.common = K('ทั้งห้าแฟ้มมีจุดร่วม'); k.scary = K('ข่าวน่ากลัวที่สุด'); k.cheap = K('หุ้นถูกที่สุด'); k.noone = K('ไม่มีใครรู้ว่าตรงไหนคือก้นเหว');
  for (const x of [k.d87, k.d57, k.d339, k.d254, k.d189]) shake(x + .1, 10, .3);
  const RIGHT = 1370;
  return [
    titleCard(CH, TITLE),
    C(k.f1, 'file 01: 1987', t => {
      folder(110, 160, 1700, 720, k.f1 - .2, 'แฟ้ม 01 · ปี 1987');
      dots(110, 200, 1700, 680, 'rgba(229,56,59,.18)', radial(.25, .6, .5), { step: 24 });
      headline('วันจันทร์ทมิฬ', 190, 350, 110, k.mon, { col: INK.navy, shadow: INK.red });
      label('ตุลาคม 1987 · ตลาดหุ้นทั่วโลกดิ่งพร้อมกัน', 196, 430, 40, k.mon + .4);
      numeral('-' + N('crash_1987', 1), 190, 690, 230, k.d87, { fill: INK.red, dot: INK.navy });
      chip(`S&P ${N('crash_1987', 0)} ร่วงใน ${N('crash_1987', 2)} วัน`, 200, 790, 38, k.d101);
      arrow(1100, 620, 1520, 290, k.bull - .1, INK.teal, { w: 18, d: .6 });
      stamp([['ขาขึ้นลากยาว', 46], ['ถึงปี 2000', 76]], 1500, 730, k.bull + .3, INK.teal, -6);
    }),
    C(k.f2, 'file 02: 2008', t => {
      const g = S.g;
      folder(110, 160, 1700, 720, k.f2 - .2, 'แฟ้ม 02 · ปี 2008');
      headline('ธนาคารใหญ่ล้ม คนตกงานทั่วโลก', 190, 320, 64, k.bank, { col: INK.navy, shadow: INK.red });
      [['ข่าวร้าย', -6], ['ข่าวร้าย', 4], ['ข่าวร้าย', -2]].forEach(([s, r], i) => {
        const x = 1170 + i * 190, y = 380 + i * 34, ta = k.news + i * .25;
        sheet(x, y, 300, 230, ta, { rot: r, pin: false });
        if (S.t > ta + .2) {
          g.save(); g.translate(x + 150, y + 115); g.rotate(r * Math.PI / 180);
          g.fillStyle = INK.red; g.font = font(44, 700); g.textAlign = 'center'; g.fillText(s + '!!', 0, -40);
          g.fillStyle = 'rgba(30,33,64,.35)'; for (let l = 0; l < 4; l++) g.fillRect(-110, -8 + l * 30, l % 2 ? 160 : 220, 12);
          g.restore();
        }
      });
      // the fall, from the peak to the March 2009 low
      const A = [260, 450], B = [880, 760];
      if (S.t > k.hi) { g.fillStyle = INK.navy; g.beginPath(); g.arc(A[0], A[1], 16, 0, TAU); g.fill(); }
      arrow(A[0], A[1], B[0], B[1], k.lo - .4, INK.red, { w: 16, d: .5 });
      chip(`${N('crash_2008', 1)} จุด`, A[0] + 30, A[1] - 50, 38, k.hi);
      chip(`${N('crash_2008', 2)} จุด · มี.ค. 2009`, B[0] - 380, B[1] + 70, 38, k.lo, { bg: INK.red, shadow: INK.navy });
      numeral('-' + N('crash_2008', 3), 1150, 820, 210, k.d57, { fill: INK.red, dot: INK.navy });
    }),
    C(k.nobody, '2009: the rebound', t => {
      dots(0, 300, W, 600, 'rgba(22,160,138,.22)', radial(.5, .6, .5), { step: 26 });
      headline('ตอนนั้นแทบไม่มีใครกล้าซื้อ', 960, 230, 70, k.nobody, { align: 'center' });
      person(330, 800, .9, '#9AA0B5', k.nobody + .3, 'worried');
      person(1590, 800, .9, '#9AA0B5', k.nobody + .45, 'shock');
      label('หนึ่งปีหลังจุดต่ำสุด', 960, 380, 46, k.r68 - .6, { align: 'center', w: 700 });
      numeral('+' + N('rebound_2009', 1), 960, 640, 280, k.r68, { align: 'center', fill: INK.teal, dot: INK.navy });
      chip('กลับไปทำจุดสูงสุดใหม่ ปี 2013', 960, 790, 40, k.y2013, { align: 'center', bg: INK.cobalt, shadow: INK.navy });
    }),
    crashCard('file 03: 2020 chart', k.f3, SR.sp2020, 'แฟ้ม 03 · โควิด ปี 2020', {
      steps: P => [[k.f3 + .3, k.d339 + .2, 0, P.tr], [k.rec148 - .5, k.rec148 + .8, P.tr, P.rec], [k.r748 - .3, k.r748 + .8, P.rec, P.y1]],
    }, (c, P) => {
      chip('เมืองทั่วโลกล็อกดาวน์', BOX.x + 20, BOX.y + 30, 32, k.lock, { bg: INK.red, shadow: INK.navy });
      marker(c, SR.sp2020.d[P.pk], k.f3 + .6, 'จุดสูงสุด', INK.yellow, { dy: -50 });
      marker(c, SR.sp2020.d[P.tr], k.d339 + .1, 'ต่ำสุด', INK.red, { dx: 70, dy: 0, align: 'left', bg: INK.red });
      marker(c, SR.sp2020.d[P.rec], k.rec148 + .8, null, INK.teal);
      marker(c, SR.sp2020.d[P.y1], k.r748 + .8, null, INK.teal);
      numeral('-' + N('crash_2020', 1), RIGHT, 420, 150, k.d339, { fill: INK.red, dot: INK.navy, maxW: 460 });
      chip(`ใน ${N('crash_2020', 2)} วัน`, RIGHT, 480, 36, k.d33);
      chip(`คืนจุดสูงสุดใน ${N('crash_2020', 3)} วัน`, RIGHT, 580, 34, k.rec148, { bg: INK.teal, shadow: INK.navy });
      numeral('+' + N('crash_2020', 4), RIGHT, 770, 140, k.r748, { fill: INK.teal, dot: INK.navy, maxW: 460 });
      label('1 ปีหลังจุดต่ำสุด', RIGHT + 4, 830, 32, k.r748 + .3);
    }),
    crashCard('file 04: 2022 chart', k.f4, SR.sp2022, 'แฟ้ม 04 · เงินเฟ้อ + ดอกเบี้ยขึ้น ปี 2022', {
      steps: P => [[k.f4 + .3, k.d254 + .2, 0, P.tr], [k.r216 - .3, k.r216 + .9, P.tr, P.y1]],
    }, (c, P) => {
      marker(c, SR.sp2022.d[P.pk], k.f4 + .6, 'จุดสูงสุด', INK.yellow, { dy: -50 });
      marker(c, SR.sp2022.d[P.tr], k.d254 + .1, 'ต่ำสุด', INK.red, { dx: 70, dy: 0, align: 'left', bg: INK.red });
      marker(c, SR.sp2022.d[P.y1], k.r216 + .9, null, INK.teal);
      chip(`ไหลลงนาน ${N('crash_2022', 2)} วัน`, RIGHT, 330, 36, k.d282);
      numeral('-' + N('crash_2022', 1), RIGHT, 500, 150, k.d254, { fill: INK.red, dot: INK.navy, maxW: 460 });
      label('ไม่มีวันไหนดูเหมือนก้นเหว', RIGHT, 580, 32, k.nobot, { w: 700, maxW: 520 });
      numeral('+' + N('crash_2022', 3), RIGHT, 770, 140, k.r216, { fill: INK.teal, dot: INK.navy, maxW: 460 });
      label('1 ปีหลังจุดต่ำสุด', RIGHT + 4, 830, 32, k.r216 + .3);
    }),
    crashCard('file 05: 2025 chart', k.f5, SR.sp2025, 'แฟ้ม 05 · ภาษีนำเข้า ปี 2025', {
      steps: P => [[k.f5 + .3, k.d48 + .2, 0, P.tr], [k.rec80 - .4, k.rec80 + .8, P.tr, P.rec], [k.r361 - .3, k.r361 + .8, P.rec, P.y1]],
    }, (c, P) => {
      chip('ตลาดตกใจ', BOX.x + 20, BOX.y + 30, 32, k.tar, { bg: INK.red, shadow: INK.navy });
      marker(c, SR.sp2025.d[P.pk], k.f5 + .6, 'จุดสูงสุด', INK.yellow, { dy: -50 });
      marker(c, SR.sp2025.d[P.tr], k.d189 + .1, 'ต่ำสุด', INK.red, { dx: 70, dy: 0, align: 'left', bg: INK.red });
      marker(c, SR.sp2025.d[P.rec], k.rec80 + .8, null, INK.teal);
      marker(c, SR.sp2025.d[P.y1], k.r361 + .8, null, INK.teal);
      numeral('-' + N('crash_2025', 1), RIGHT, 420, 150, k.d189, { fill: INK.red, dot: INK.navy, maxW: 460 });
      chip(`ใน ${N('crash_2025', 2)} วัน`, RIGHT, 480, 36, k.d48);
      chip(`คืนจุดสูงสุดใน ${N('crash_2025', 3)} วัน`, RIGHT, 580, 34, k.rec80, { bg: INK.teal, shadow: INK.navy });
      numeral('+' + N('crash_2025', 4), RIGHT, 770, 140, k.r361, { fill: INK.teal, dot: INK.navy, maxW: 460 });
      label('1 ปีหลังจุดต่ำสุด', RIGHT + 4, 830, 32, k.r361 + .3);
    }),
    C(k.common, 'evidence board', t => {
      const g = S.g;
      const F = [['1987', N('crash_1987', 1)], ['2008', N('crash_2008', 3)], ['2020', N('crash_2020', 1)], ['2022', N('crash_2022', 1)], ['2025', N('crash_2025', 1)]];
      const pins = [];
      F.forEach(([y, d], i) => {
        const x = 150 + i * 340, yy = 190 + (i % 2) * 40, ta = k.common + i * .15, r = [-4, 3, -2, 4, -3][i];
        sheet(x, yy, 280, 260, ta, { rot: r });
        pins.push([x + 140, yy + 18]);
        label(y, x + 140, yy + 110, 56, ta + .1, { align: 'center', w: 700 });
        label('-' + d, x + 140, yy + 200, 64, ta + .2, { align: 'center', w: 700, col: INK.red });
      });
      const p = prog(k.common + .9, .8);
      if (p > 0) {
        g.save(); g.strokeStyle = INK.red; g.lineWidth = 4; g.beginPath(); g.moveTo(...pins[0]);
        const m = p * (pins.length - 1);
        for (let i = 1; i <= Math.ceil(m); i++) { const a = pins[i - 1], b = pins[i], q = Math.min(1, m - (i - 1)); g.lineTo(lerp(a[0], b[0], q), lerp(a[1], b[1], q)); }
        g.stroke(); g.restore();
      }
      headline('ช่วงข่าวน่ากลัวที่สุด', 960, 620, 66, k.scary, { align: 'center' });
      headline('มักเป็นช่วงที่หุ้นถูกที่สุด', 960, 710, 66, k.cheap, { align: 'center', col: INK.teal, shadow: INK.navy });
      label('ก้นเหวอยู่ตรงไหน?', 640, 840, 48, k.noone, { align: 'right', w: 700 });
      redact(680, 795, 640, 60, k.noone + .3);
      stamp([['ไม่มีใครรู้', 50]], 1480, 820, k.noone + .8, INK.red, -8);
    }),
  ];
}

// ---------------------------------------------------------------- chapter 3
// S&P 500 declines of 20% or more since 1929: [start year + month / 12, decline %] (Hartford Funds, from Ned Davis
// Research, 3/25). Drawn as bars only; the narration quotes the table's count and averages.
const BEARS = [[1929.67, 44.67], [1930.25, 44.29], [1931.08, 32.86], [1931.42, 43.1], [1931.83, 61.81], [1932.67, 40.6],
  [1933.5, 29.75], [1934.08, 31.81], [1937.17, 54.5], [1938.83, 26.18], [1939.75, 31.95], [1940.83, 34.47], [1946.33, 28.78],
  [1948.42, 20.57], [1956.58, 21.63], [1961.92, 27.97], [1966.08, 22.18], [1968.83, 36.06], [1973, 48.2], [1980.83, 27.11],
  [1987.58, 33.51], [2000.17, 36.77], [2002, 33.75], [2007.75, 51.93], [2009, 27.62], [2020.08, 33.92], [2022, 25.43]];
export function CH3({ K, N, V, TITLE, CH }) {
  const k = {};
  k.c10 = K('10% ถึง 19.9%'); k.corr = K('เรียกว่าการปรับฐาน'); k.b20 = K('ตั้งแต่ 20% ขึ้นไป'); k.bear = K('เรียกว่าตลาดหมี'); k.scared = K('กลัวที่สุด');
  k.hart = K('Hartford Funds'); k.n27 = K('27 ครั้ง'); k.e35 = K('ทุก 3.5 ปี');
  k.a35 = K('ลงเฉลี่ย 35%'); k.d289 = K('289 วัน'); k.m96 = K('9.6 เดือน'); k.bull = K('ตลาดกระทิง'); k.d988 = K('988 วัน'); k.y27 = K('2.7 ปี'); k.u112 = K('112%');
  k.p78 = K('78% ของเวลา');
  k.jpm = K('J.P. Morgan'); k.i14 = K('14%'); k.y35 = K('35 จาก 46');
  k.norm = K('ไม่ใช่เรื่องผิดปกติ'); k.price = K('ราคาที่ต้องจ่าย'); k.real = K('ปัญหาจริง'); k.what = K('สิ่งที่เราทำตอนตลาดลง');
  shake(k.bear + .1); shake(k.what + .1);
  return [
    titleCard(CH, TITLE),
    C(k.c10, 'ruler: correction vs bear', t => {
      const g = S.g, y = p => 250 + p * 14, x0 = 330, x1 = 1560;
      headline('ลดลงจากจุดสูงสุดเท่าไหร่', 120, 175, 56, k.c10 - .4);
      if (S.t > k.c10 - .3) {
        g.save(); g.strokeStyle = INK.navy; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y(0)); g.lineTo(x1, y(0)); g.stroke(); g.restore();
        label('จุดสูงสุด', x0 - 20, y(0) + 14, 34, k.c10 - .3, { align: 'right', w: 700 });
      }
      const band = (a, b, col, ta, txt, sub) => {
        const p = E.out(prog(ta, .5)); if (p <= 0) return;
        g.fillStyle = col; g.fillRect(x0, y(a), (x1 - x0) * p, y(b) - y(a));
        dots(x0, y(a), (x1 - x0) * p, y(b) - y(a), 'rgba(30,33,64,.3)', ramp(.1, .6), { step: 20, ang: 45 });
        g.strokeStyle = INK.navy; g.lineWidth = 5; g.strokeRect(x0, y(a), (x1 - x0) * p, y(b) - y(a));
        label(txt, x0 + 40, y(a) + (y(b) - y(a)) / 2 + 22, 64, ta + .4, { w: 700, col: INK.navy });
        label(sub, x1 - 40, y(a) + (y(b) - y(a)) / 2 + 16, 40, ta + .5, { w: 500, align: 'right', col: INK.navy });
      };
      band(10, 19.9, INK.yellow, k.c10, 'การปรับฐาน', `ลง ${N('hartford_def', 1)} ถึง ${N('hartford_def', 2)}`);
      band(20, 44, INK.red, k.b20, 'ตลาดหมี', `ลงตั้งแต่ ${N('hartford_def', 0)} ขึ้นไป`);
      label('-' + N('hartford_def', 1), x0 - 20, y(10) + 14, 34, k.c10, { align: 'right', w: 700 });
      label('-' + N('hartford_def', 0), x0 - 20, y(20) + 14, 34, k.b20, { align: 'right', w: 700 });
      person(1720, 890, .7, '#9AA0B5', k.scared, 'shock');
    }),
    C(k.hart, 'timeline: 27 bear markets', t => {
      const g = S.g, X = yr => 150 + (yr - 1928) / (2026 - 1928) * 1620, top = 270;
      headline(`S&P ${N('hartford_bear', 0)} · ตลาดหมีตั้งแต่ปี 1928`, 120, 175, 56, k.hart);
      if (S.t > k.hart + .2) {
        g.save(); g.strokeStyle = INK.navy; g.lineWidth = 6; g.beginPath(); g.moveTo(130, top); g.lineTo(1790, top); g.stroke();
        g.font = font(26, 500); g.fillStyle = INK.navy; g.textAlign = 'center';
        for (const yr of [1930, 1950, 1970, 1990, 2010]) { g.fillRect(X(yr) - 2, top - 14, 4, 14); g.fillText(String(yr), X(yr), top - 24); }
        g.restore();
      }
      const crash = new Set([1987.58, 2007.75, 2020.08, 2022]);
      BEARS.forEach(([yr, d], i) => {
        const p = E.out(prog(k.hart + .5 + i * .09, .4)); if (p <= 0) return;
        const h = d * 7 * p, c = crash.has(yr) ? INK.red : INK.cobalt;
        g.fillStyle = c; g.fillRect(X(yr) - 11, top, 22, h);
        g.strokeStyle = INK.navy; g.lineWidth = 3; g.strokeRect(X(yr) - 11, top, 22, h);
      });
      numeral(N('hartford_bear', 1), 160, 860, 170, k.n27, { fill: INK.red, dot: INK.navy });
      label('ครั้ง', 400, 860, 60, k.n27 + .2, { w: 700 });
      chip(`เฉลี่ยทุก ${N('hartford_bear', 8)} ปี`, 1100, 830, 44, k.e35, { bg: INK.cobalt, shadow: INK.navy });
    }),
    C(k.a35, 'bear vs bull', t => {
      const g = S.g, x0 = 170, base = 600, sx = 1.2, sy = 3.5;
      headline('ตลาดหมีเฉลี่ย vs ตลาดกระทิงเฉลี่ย', 120, 170, 52, k.a35 - .4);
      const bw = V('hartford_bear', 3) * sx, uw = V('hartford_bear', 5) * sx;
      const pb = E.out(prog(k.a35, .6)), pu = E.out(prog(k.bull, .8));
      if (pb > 0) {
        const h = V('hartford_bear', 2) * sy * pb; g.fillStyle = INK.red; g.fillRect(x0, base, bw, h);
        dots(x0, base, bw, h, 'rgba(30,33,64,.3)', ramp(.1, .6), { step: 18, ang: 45 }); g.strokeStyle = INK.navy; g.lineWidth = 5; g.strokeRect(x0, base, bw, h);
      }
      label('-' + N('hartford_bear', 2), x0 + bw / 2, base + 90, 64, k.a35 + .3, { align: 'center', w: 700, col: INK.paper });
      chip(`${N('hartford_bear', 3)} วัน`, x0 + bw / 2, base + 180, 36, k.d289, { align: 'center' });
      chip(`≈ ${N('hartford_bear', 4)} เดือน`, x0 + bw / 2, base + 250, 32, k.m96, { align: 'center', bg: INK.red, shadow: INK.navy });
      if (pu > 0) {
        const h = V('hartford_bear', 7) * sy * pu, x = x0 + bw + 20; g.fillStyle = INK.teal; g.fillRect(x, base - h, uw * pu, h);
        dots(x, base - h, uw * pu, h, 'rgba(30,33,64,.28)', ramp(.6, .1), { step: 18, ang: 45 }); g.strokeStyle = INK.navy; g.lineWidth = 5; g.strokeRect(x, base - h, uw * pu, h);
      }
      const ux = x0 + bw + 20 + uw / 2;
      label('ตลาดกระทิง', ux, base - 300, 56, k.bull + .3, { align: 'center', w: 700, col: INK.paper });
      chip(`${N('hartford_bear', 5)} วัน ≈ ${N('hartford_bear', 6)} ปี`, ux, base + 70, 40, k.d988, { align: 'center' });
      label('+' + N('hartford_bear', 7), ux, base - 150, 110, k.u112, { align: 'center', w: 700, col: INK.paper });
      g.strokeStyle = INK.navy; g.lineWidth = 6; if (S.t > k.a35) { g.beginPath(); g.moveTo(130, base); g.lineTo(1800, base); g.stroke(); }
    }),
    C(k.p78, '78% of the time rising', t => {
      const g = S.g, cx = 640, cy = 540, r = 250, f = V('hartford_bear', 9) / 100, p = E.inOut(prog(k.p78, 1.1));
      if (p > 0) {
        g.lineWidth = 120; g.strokeStyle = INK.red; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5); g.stroke();
        g.strokeStyle = INK.teal; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * f * p); g.stroke();
        g.lineWidth = 6; g.strokeStyle = INK.navy; g.beginPath(); g.arc(cx, cy, r + 60, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, r - 60, 0, TAU); g.stroke();
      }
      numeral(N('hartford_bear', 9), cx, cy + 50, 140, k.p78 + .3, { align: 'center', fill: INK.teal, dot: INK.navy });
      headline('ของเวลา หุ้นอยู่ในขาขึ้น', 1060, 480, 64, k.p78 + .4);
      label('นับรวมตลาดหมีและกระทิงทุกรอบ', 1064, 560, 38, k.p78 + .7);
    }),
    C(k.jpm, 'J.P. Morgan: dips inside good years', t => {
      const g = S.g;
      headline('J.P. Morgan: แม้แต่ในปีปกติ', 120, 175, 56, k.jpm);
      numeral('-' + N('jpm_intrayear', 0), 160, 560, 220, k.i14, { fill: INK.red, dot: INK.navy });
      label('ร่วงระหว่างปีโดยเฉลี่ย', 170, 640, 42, k.i14 + .3, { w: 700 });
      const n = V('jpm_intrayear', 2), pos = V('jpm_intrayear', 1), cols = 8, cs = 74, gp = 12, x0 = 1010, y0 = 260;
      for (let i = 0; i < n; i++) {
        const k0 = pop(k.y35 - .2 + i * .02, .25); if (k0 <= 0) continue;
        const x = x0 + (i % cols) * (cs + gp) + cs / 2, y = y0 + Math.floor(i / cols) * (cs + gp) + cs / 2, up = i < pos;
        g.save(); g.translate(x, y); g.scale(k0, k0); g.fillStyle = up ? INK.teal : INK.red; g.strokeStyle = INK.navy; g.lineWidth = 4;
        rr(-cs / 2, -cs / 2, cs, cs, 10); g.fill(); g.stroke();
        g.fillStyle = '#FBF5E8'; g.beginPath(); if (up) { g.moveTo(0, -18); g.lineTo(18, 12); g.lineTo(-18, 12); } else { g.moveTo(0, 18); g.lineTo(18, -12); g.lineTo(-18, -12); } g.fill();
        g.restore();
      }
      chip(`ทั้งปีเป็นบวก ${N('jpm_intrayear', 1)} จาก ${N('jpm_intrayear', 2)} ปีหลังสุด`, 1350, 850, 38, k.y35 + .6, { align: 'center', bg: INK.teal, shadow: INK.navy });
    }),
    C(k.norm, 'the real problem', t => {
      const g = S.g;
      headline('ตลาดหมีไม่ใช่เรื่องผิดปกติ', 960, 260, 80, k.norm, { align: 'center' });
      chip('เป็นราคาที่ต้องจ่าย เพื่อผลตอบแทนระยะยาว', 960, 370, 40, k.price, { align: 'center', bg: INK.cobalt, shadow: INK.navy });
      label('ปัญหา = ตลาดลง', 960, 540, 64, k.real - .2, { align: 'center', w: 700 });
      const p = E.out(prog(k.real + .3, .3));
      if (p > 0) { const w = measure('ปัญหา = ตลาดลง', 64, 700); g.strokeStyle = INK.red; g.lineWidth = 12; g.beginPath(); g.moveTo(960 - w / 2 - 20, 520); g.lineTo(960 - w / 2 - 20 + (w + 40) * p, 520); g.stroke(); }
      stamp([['ปัญหาจริง', 44], ['สิ่งที่เราทำตอนตลาดลง', 64]], 960, 730, k.what, INK.red, -4);
    }),
  ];
}
