// Chapters 4–6: Nu, the bank with no branches; dLocal, the pipes; the scorecard wall.
import {
  S, W, PAPER, TAU, put, pulls, inkNow, stamp, sky, sun, hills, band, ticket, stat, chip, header, logo, on, pickInk,
  Rect, Circ, Ring, Poly, RRect, Union, Knock, Arc, Wedge, Arrow, Txt, measure,
  person, bank, phone, appGrid, coin, card, parcel, van, tower, dial, landShape, proj, CITY,
  clamp, lerp, hash, seg, eo, ss,
} from './print.js';
import { PAL, BIL, MIL, P, pre, ringStamp, boxStamp, vbar, ground, lightning } from './ch123.js';

// ======================================================================================================
// Chapter 4: Nu, a bank with no branches
// ======================================================================================================
export function CH4({ K, N }) {
  const k = {};
  k.start = K('เริ่มต้นในบราซิล'); k.card = K('บัตรเครดิตสีม่วง'); k.app = K('สมัครผ่านแอป');
  k.cust = K('Nu มีลูกค้า'); k.ctry = K('ในบราซิล เม็กซิโก'); k.add = K('เพิ่มขึ้น 17');
  k.br = K('ในบราซิลมี 113'); k.most = K('มากที่สุดในบรรดา'); k.act = K('86%');
  k.how = K('Nu หาเงินแบบธนาคาร'); k.dep = K('รับเงินฝาก'); k.loan = K('แล้วปล่อยกู้'); k.nim = K('ส่วนต่างดอกเบี้ย');
  k.rev = K('ปี 2025 รายได้'); k.revg = K('โต 45%'); k.ni = K('กำไรสุทธิ'); k.ni0 = K('เพิ่มจาก 2.0');
  k.cost = K('จุดแข็งคือต้นทุนต่ำ'); k.nob = K('ไม่มีสาขา'); k.eff = K('ใช้ค่าใช้จ่ายแค่'); k.roe = K('ทำ ROE');
  k.dp = K('เงินฝากโต 29%'); k.ln = K('ส่วนพอร์ตสินเชื่อ');
  k.weak = K('จุดอ่อนก็มาจากธุรกิจเดียวกัน'); k.npl = K('หนี้ที่ค้างชำระเกิน 90 วัน');
  k.sword = K('ดอกเบี้ยบราซิลที่สูง'); k.hi = K('ปล่อยกู้ได้ดอกเบี้ยสูง'); k.hard = K('แต่ลูกหนี้');
  k.mx = K('ก้าวต่อไปคือเม็กซิโก'); k.mx15 = K('ลูกค้าราว 15%'); k.lic = K('ได้ใบอนุญาตธนาคาร'); k.mxnpl = K('แต่ลูกค้าที่นั่น');
  k.drv = K('หุ้น Nu จึงขยับตาม'); k.q1 = K('คุณภาพหนี้'); k.q2 = K('ความสำเร็จในเม็กซิโก'); k.q3 = K('และการแข่งขัน'); k.mp = K('คู่แข่งตัวสำคัญ');
  k.bk = K('เกร็ดน่ารู้'); k.bk1 = K('เคยลงทุนใน Nubank'); k.bk2 = K('แต่ขายออกหมด');
  return [
    P(0, PAL.nu, 'purple card', t => {
      const c = S.pal;
      sky(.05, c.sky1, c.sky2, 0, 440, { blade: 1 });
      sun(.4, 1790, 175, 62, c.acc, c.far, 1);
      ground(.6, 760, c.near);
      logo(.9, 'NU', 1080, 130, 120);
      put(Txt('Nubank', 1240, 225, { size: 96, w: 700, track: 2 }), c.near, 1.0);
      chip(k.start, ['เริ่มในบราซิล', 'ปี 2013'], 1090, 300, { bg: c.near, size: 40, w: 700 });
      // the purple card, tilted, pulled in two inks
      const g = S.g; g.save(); g.translate(500, 520); g.rotate(-.12); g.translate(-500, -520);
      pulls(card(160, 330, 680, 420, c.mid, c.acc, c.sky2), k.card, .14);
      put(Txt('nu', 700, 410, { size: 70, w: 700 }), c.sky1, k.card + .4);
      g.restore();
      pulls([...phone(1110, 470, 200, 370, c, { screen: c.sky1 }), ...appGrid(1136, 520, 148, 160, 2, 2, c.mid)], k.app, .12);
      put(Txt(['สมัครผ่านแอป', 'ได้ทั้งหมด'], 1360, 560, { size: 46, w: 700 }), c.near, k.app + .4);
    }),
    P(k.cust, PAL.nu, 'customers', t => {
      const c = S.pal, tb = pre(k.cust);
      sky(tb, c.sky1, c.sky2, 0, 380);
      header(tb + .5, 'ลูกค้า Nu สิ้นปี 2025', 60, 170, { size: 64 });
      const crowd = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) crowd.push(person(110 + i * 92 + (j % 2) * 40, 400 + j * 78, 36));
      put(Union(crowd), c.mid, k.cust, { dur: .6, blade: .8 });
      boxStamp(k.most, 600, 290, [['ใหญ่สุดในสถาบันการเงินเอกชนของบราซิล', 32, 700]], c.acc, { rot: -.03, fg: c.near });
      ticket(tb + .3, 1250, 120, 610, 540, 300);
      put(Txt('ลูกค้า', 1300, 190, { size: 40, w: 700 }), PAPER, k.cust + .1);
      put(Txt(N('nu_customers_2025', 0), 1296, 276, { size: 92, w: 700 }), c.acc, k.cust + .3);
      put(Txt('ล้านคน', 1296 + measure(N('nu_customers_2025', 0), 92, 700) + 16, 276, { size: 34 }), PAPER, k.cust + .45);
      let x = 1300; for (const [s, d] of [['บราซิล', 0], ['เม็กซิโก', .25], ['โคลอมเบีย', .5]]) { const b = chip(k.ctry + d, s, x, 350, { bg: c.far, size: 32, fg: c.near }); x += b[2] + 12; }
      put(Txt('เพิ่มขึ้นในปีเดียว', 1300, 500, { size: 34 }), PAPER, k.add);
      put(Txt('+' + N('nu_customers_2025', 1), 1296, 600, { size: 92, w: 700 }), c.mint, k.add + .2);
      put(Txt('ล้านคน', 1296 + measure('+' + N('nu_customers_2025', 1), 92, 700) + 16, 600, { size: 34 }), PAPER, k.add + .35);
      band(tb + .3, 700, 180);
      stat(k.br, 100, 748, 'ในบราซิล', N('nu_customers_2025', 2), 'ล้านคน', { vs: 84, vc: c.acc });
      stat(k.br + .9, 640, 748, 'คิดเป็น', N('nu_customers_2025', 3), 'ของผู้ใหญ่ทั้งประเทศ', { vs: 84, vc: c.sky2 });
      stat(k.act, 1320, 748, 'ใช้งานจริงทุกเดือน', N('nu_customers_2025', 4), '', { vs: 84, vc: c.mint });
    }),
    P(k.how, PAL.nu, 'how a bank earns', t => {
      const c = S.pal, tb = pre(k.how);
      sky(tb, c.sky1, c.sky2, 0, 380);
      header(tb + .5, 'Nu หาเงินแบบธนาคาร', 60, 170, { size: 64 });
      ground(tb + .4, 800, c.near);
      pulls([...phone(820, 250, 280, 500, c, { screen: c.mid })], tb + .6, .12);
      put(Txt('nu', 960, 530, { size: 110, w: 700, align: 'center' }), c.sky1, tb + .9);
      // deposits flow in, loans flow out (the coins travel along the arrows)
      put(Arrow(160, 470, 790, 470, 40, 90), c.far, k.dep, { dur: .5 });
      put(Txt('รับเงินฝาก', 330, 400, { size: 50, w: 700 }), c.near, k.dep + .2);
      if (t > k.dep + .5) for (let i = 0; i < 3; i++) { const u = ((t - k.dep) * .35 + i / 3) % 1; for (const [sh, col] of coin(lerp(190, 700, u), 470, 34, c.acc, c.near)) inkNow(sh, col); }
      put(Arrow(1130, 470, 1470, 470, 40, 90), c.far, k.loan, { dur: .4 });
      pulls(card(1500, 330, 330, 200, c.mid, c.acc, c.sky2), k.loan + .3, .1);
      put(Txt('บัตรเครดิต', 1665, 580, { size: 38, w: 700, align: 'center' }), c.near, k.loan + .4);
      put(Knock(Rect(1560, 620, 210, 140), [Rect(1585, 650, 160, 12), Rect(1585, 680, 120, 12), Rect(1585, 710, 160, 12)]), c.sky2, k.loan + .7);
      put(Txt('สินเชื่อส่วนบุคคล', 1665, 790, { size: 34, w: 700, align: 'center' }), c.near, k.loan + .8);
      chip(k.nim, ['ส่วนต่างดอกเบี้ย', '= รายได้หลัก'], 330, 590, { align: 'center', bg: c.acc, size: 44, w: 700, fg: c.near, tc: true });
    }),
    P(k.rev, PAL.nu, 'results', t => {
      const c = S.pal, tb = pre(k.rev);
      sky(tb, c.sky1, c.sky2, 0, 340);
      header(tb + .5, 'ผลประกอบการ ปี 2025', 60, 170, { size: 64 });
      ground(tb + .4, 760, c.near);
      ticket(k.rev - .2, 90, 230, 700, 500, 330);
      put(Txt('รายได้', 140, 300, { size: 44, w: 700 }), PAPER, k.rev);
      put(Txt(N('nu_fin_2025', 0), 136, 520, { size: 170, w: 700 }), c.acc, k.rev + .2);
      put(Txt(BIL, 144, 590, { size: 36 }), PAPER, k.rev + .4);
      chip(k.revg, 'โต ' + N('nu_fin_2025', 1), 140, 620, { bg: c.mint, size: 44, w: 700, fg: c.near });
      // net income: 2.0 → 2.9 (bars to scale)
      const base = 760, sc = 120;
      put(Txt('กำไรสุทธิ (' + BIL + ')', 1340, 300, { size: 38, w: 700, align: 'center' }), c.near, k.ni);
      vbar(k.ni0, 1000, base, 260, parseFloat(N('nu_fin_2025', 3)) * sc, c.far, { value: N('nu_fin_2025', 3), vs: 80, vc: c.mid });
      vbar(k.ni + .2, 1420, base, 260, parseFloat(N('nu_fin_2025', 2)) * sc, c.mid, { value: N('nu_fin_2025', 2), vs: 80, vc: c.mid });
      put(Txt('ปีก่อน', 1130, 820, { size: 34, w: 700, align: 'center' }), PAPER, k.ni0 + .3);
      put(Txt('ปี 2025', 1550, 820, { size: 34, w: 700, align: 'center' }), PAPER, k.ni + .5);
      put(Arrow(1270, 560, 1400, 500, 18, 44), c.acc, k.ni0 + .6, { dur: .3 });
    }),
    P(k.cost, PAL.nu, 'no branches', t => {
      const c = S.pal, tb = pre(k.cost);
      sky(tb, c.sky1, c.sky2, 0, 340);
      header(tb + .5, 'ต้นทุนต่ำมาก เพราะไม่มีสาขา', 60, 170, { size: 64 });
      put(Rect(-40, 600, W + 80, 100), c.far, tb + .4);
      // a street of branches (the old way) in the far ink, an empty lot where Nu's branch would be
      [190, 520].forEach((x, i) => pulls(bank(x, 600, 95, { near: c.far, mid: c.sky2 }), k.cost + .2 + i * .2, .08));
      put(Txt('ธนาคารแบบเดิม: มีสาขา', 355, 660, { size: 32, w: 700, align: 'center' }), c.near, k.cost + .6);
      pulls(phone(870, 300, 170, 300, c, { screen: c.mid }), k.nob, .1);
      put(Txt('nu', 955, 470, { size: 64, w: 700, align: 'center' }), c.sky1, k.nob + .25);
      boxStamp(k.nob + .3, 960, 655, [['ไม่มีสาขา', 44, 700]], c.acc, { rot: -.06, fg: c.near });
      ticket(tb + .3, 1180, 250, 700, 420, 330);
      put(Txt('ไตรมาสสุดท้ายของปี 2025', 1230, 310, { size: 32, w: 700 }), PAPER, k.eff - .3);
      stat(k.eff, 1230, 400, 'ค่าใช้จ่ายต่อรายได้', N('nu_quality_q4_2025', 1), '', { vs: 96, vc: c.mint });
      stat(k.roe, 1560, 400, 'ROE', N('nu_quality_q4_2025', 0), '', { vs: 96, vc: c.acc });
      put(Txt(['ROE = กำไรเทียบกับ', 'เงินของผู้ถือหุ้น'], 1230, 590, { size: 28, lh: 1.25 }), c.sky2, k.roe + .5);
      ground(tb + .3, 700, c.near);
    }),
    P(k.dp, PAL.nu, 'deposits and loans', t => {
      const c = S.pal, tb = pre(k.dp);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'งบดุล สิ้นปี 2025', 60, 170, { size: 64 });
      ground(tb + .4, 760, c.near);
      const sc = 10.5, base = 760;
      vbar(k.dp, 330, base, 330, parseFloat(N('nu_balance_2025', 2)) * sc, c.far, { value: N('nu_balance_2025', 2), vs: 96, vc: c.mid });
      put(Txt('เงินฝาก (' + BIL + ')', 495, 820, { size: 34, w: 700, align: 'center' }), PAPER, k.dp + .3);
      chip(k.dp + .5, 'โต ' + N('nu_balance_2025', 3), 700, 420, { bg: c.mint, size: 40, w: 700, fg: c.near });
      vbar(k.ln, 1100, base, 330, parseFloat(N('nu_balance_2025', 0)) * sc, c.mid, { value: N('nu_balance_2025', 0), vs: 96, vc: c.mid });
      put(Txt('พอร์ตสินเชื่อ (' + BIL + ')', 1265, 820, { size: 34, w: 700, align: 'center' }), PAPER, k.ln + .3);
      chip(k.ln + .5, 'โต ' + N('nu_balance_2025', 1), 1470, 520, { bg: c.acc, size: 40, w: 700, fg: c.near });
    }),
    P(k.weak, PAL.nuS, 'storm: bad loans', t => {
      const c = S.pal, tb = pre(k.weak);
      sky(tb, c.sky1, c.sky2, 0, 420);
      header(tb + .5, 'จุดอ่อน: หนี้เสีย', 60, 170, { size: 70 });
      ground(tb + .4, 790, c.near);
      ringStamp(k.npl, 420, 520, 230, ['หนี้ค้างเกิน 90 วัน', N('nu_quality_q4_2025', 5), 'ปลายปี 2025'], c.acc, { s1: 34, s2: 150, s3: 30, fg: c.near });
      put(Txt('ดาบสองคม: ดอกเบี้ยบราซิลสูง', 1270, 290, { size: 44, w: 700, align: 'center' }), c.near, k.sword);
      // a two-edged blade: the upper edge (good side) and the lower edge (bad side)
      put(Union([Poly([[860, 470], [1640, 470], [1740, 500], [1640, 530], [860, 530]]), Rect(780, 440, 80, 120), Rect(700, 485, 80, 30)]), c.far, k.sword + .3, { dur: .5, blade: .8 });
      put(Poly([[860, 470], [1640, 470], [1740, 500], [860, 500]]), c.mint, k.hi, { dur: .4 });
      put(Txt('ปล่อยกู้ได้ดอกเบี้ยสูง', 1270, 430, { size: 40, w: 700, align: 'center' }), c.near, k.hi + .2);
      put(Poly([[860, 500], [1740, 500], [1640, 530], [860, 530]]), c.acc, k.hard, { dur: .4 });
      put(Txt('ลูกหนี้จ่ายคืนยากขึ้น', 1270, 610, { size: 40, w: 700, align: 'center' }), c.near, k.hard + .2);
    }),
    P(k.mx, PAL.nu, 'Mexico', t => {
      const c = S.pal, tb = pre(k.mx), g = S.g;
      sky(tb, c.sky1, c.sky2, 0, 340);
      header(tb + .5, 'ก้าวต่อไป: เม็กซิโก', 60, 170, { size: 66 });
      // a window onto Mexico (coastline only; the window's edge cuts the land, not a border)
      const WIN = [60, 220, 980, 520], M = { x0: 10, y0: 222, k: 30 };
      put(Rect(...WIN), c.sky2, tb + .3, { dir: 'down' });
      g.save(); g.beginPath(); g.rect(...WIN); g.clip();
      put(landShape(M), c.far, tb + .5, { dir: 'down', reg: [8, 7] });
      put(landShape(M), c.mid, tb + .6, { dir: 'down', dur: .6 });
      g.restore();
      const [mx, my] = proj(M, ...CITY.mexico);
      put(Circ(mx, my, 16), c.acc, tb + .9, { dur: .2 });
      ground(tb + .4, 760, c.near);
      ticket(tb + .3, 1120, 220, 740, 520, 400);
      put(Txt('ลูกค้า Nu ในเม็กซิโก ราว', 1170, 290, { size: 36, w: 700 }), PAPER, k.mx15 - .3);
      put(Txt(N('nu_customers_2025', 5), 1166, 380, { size: 96, w: 700 }), c.acc, k.mx15);
      put(Txt('ของผู้ใหญ่ทั้งประเทศ', 1166 + measure(N('nu_customers_2025', 5), 96, 700) + 16, 380, { size: 32 }), PAPER, k.mx15 + .2);
      put(Txt('ได้ใบอนุญาตธนาคาร ปี 2025', 1170, 480, { size: 38, w: 700 }), c.mint, k.lic);
      boxStamp(k.mxnpl, 1490, 625, [['แต่หนี้เสียสูงกว่าบราซิล', 38, 700]], c.acc, { rot: -.04, fg: c.near });
    }),
    P(k.drv, PAL.nu, 'drivers and rival', t => {
      const c = S.pal, tb = pre(k.drv);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'อะไรทำให้หุ้น Nu ขยับ', 60, 170, { size: 64 });
      ground(tb + .4, 760, c.near);
      let x = 80; for (const [tt, s] of [[k.q1, 'คุณภาพหนี้'], [k.q2, 'ความสำเร็จในเม็กซิโก'], [k.q3, 'การแข่งขัน']]) { const b = chip(tt, s, x, 230, { bg: [c.mid, c.far, c.near][Math.round((x - 80) / 500) % 3], size: 44, w: 700 }); x += b[2] + 30; }
      logo(k.mp, 'NU', 380, 420, 220);
      logo(k.mp + .4, 'MELI', 1320, 420, 220);
      ringStamp(k.mp + .8, 960, 530, 110, ['', 'VS', ''], c.acc, { s2: 90, fg: c.near });
      put(Txt('Mercado Pago', 1430, 720, { size: 48, w: 700, align: 'center' }), c.near, k.mp + .6);
      put(Txt('คู่แข่งตัวสำคัญ', 1430, 830, { size: 34, w: 700, align: 'center' }), PAPER, k.mp + .7);
    }),
    P(k.bk, PAL.nu, 'Berkshire anecdote', t => {
      const c = S.pal, tb = pre(k.bk);
      sky(tb, c.sky1, c.sky2, 0, 360);
      put(Txt('เกร็ดน่ารู้', 60, 175, { size: 80, font: 'Itim' }), c.near, tb + .5);
      put(Txt('Berkshire Hathaway ของวอร์เรน บัฟเฟตต์', 62, 250, { size: 40, w: 700 }), c.mid, k.bk + .3);
      ground(tb + .4, 780, c.near);
      put(Rect(160, 556, 1600, 16), c.near, k.bk1 - .2, { dur: .6 });
      put(Circ(470, 564, 34), c.mid, k.bk1, { dur: .2 }); put(Circ(1450, 564, 34), c.acc, k.bk2, { dur: .2 });
      put(Txt('ปี 2021', 470, 500, { size: 46, w: 700, align: 'center' }), c.near, k.bk1 + .1);
      put(Txt('ลงทุนใน Nubank', 470, 650, { size: 36, w: 700, align: 'center' }), c.near, k.bk1 + .2);
      put(Txt(N('link_berkshire_nu_2021', 0), 470, 750, { size: 88, w: 700, align: 'center' }), c.mid, k.bk1 + .4);
      put(Txt(MIL, 470 + measure(N('link_berkshire_nu_2021', 0), 88, 700) / 2 + 14, 750, { size: 30 }), c.mid, k.bk1 + .55);
      put(Txt('ปี 2025', 1450, 500, { size: 46, w: 700, align: 'center' }), c.near, k.bk2);
      boxStamp(k.bk2 + .3, 1450, 680, [['ขายออกหมดแล้ว', 50, 700]], c.acc, { rot: -.05, fg: c.near });
    }),
  ];
}

// ======================================================================================================
// Chapter 5: dLocal, the payment pipes
// ======================================================================================================
function pipe(x0, y0, x1, y1, th) { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy * th / 2, ny = ux * th / 2; return Poly([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]); }
// moving paper dashes along a pipe (money flowing); dir +1 = from (x0,y0) to (x1,y1)
function flow(t, x0, y0, x1, y1, col, n = 6, speed = .5, dir = 1, w = 26, h = 10) {
  const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), g = S.g;
  for (let i = 0; i < n; i++) {
    let u = ((t * speed * 200 / L + i / n) % 1); if (dir < 0) u = 1 - u;
    const x = lerp(x0, x1, u), y = lerp(y0, y1, u);
    g.save(); g.translate(x, y); g.rotate(a); inkNow(Rect(-w / 2, -h / 2, w, h), col); g.restore();
  }
}
const PORTS = [['บราซิล', 250], ['ไนจีเรีย', 440], ['อินโดนีเซีย', 630]];
export function CH5({ K, N }) {
  const k = {};
  k.uy = K('บริษัทจากอุรุกวัย'); k.nocons = K('ไม่ได้ขายอะไร');
  k.us = K('ลองนึกถึงบริษัทใหญ่จากสหรัฐ'); k.p1 = K('ในบราซิล'); k.p2 = K('ไนจีเรีย'); k.p3 = K('อินโดนีเซีย'); k.m1 = K('วิธีจ่ายเงิน'); k.m2 = K('กฎหมาย'); k.m3 = K('ค่าเงินของตัวเอง');
  k.solve = K('dLocal รับเรื่องยุ่งยาก'); k.one = K('เชื่อมต่อจุดเดียว'); k.in = K('รับเงินจากลูกค้าท้องถิ่น'); k.back = K('แล้วโอนกลับให้บริษัทแม่'); k.ipo = K('ตอนเข้าตลาดหุ้นปี 2021');
  k.fee = K('เก็บค่าธรรมเนียมเป็นเปอร์เซ็นต์'); k.m40 = K('กว่า 40 ตลาด'); k.reg = K('ทั้งในละตินอเมริกา');
  k.y25 = K('ปี 2025 เงินไหลผ่าน'); k.tpvg = K('โต 60%'); k.rev = K('รายได้ทะลุ'); k.first = K('เป็นครั้งแรก'); k.ni = K('กำไรสุทธิ 197'); k.nig = K('โต 63%');
  k.str = K('จุดแข็งคือลูกค้าเดิม'); k.nrr = K('อัตรารักษารายได้ NRR'); k.div = K('จ่ายปันผล'); k.bb = K('อนุมัติซื้อหุ้นคืน');
  k.weak = K('แต่จุดอ่อนก็ชัด'); k.tpv60 = K('เงินไหลผ่านโต 60%'); k.gp = K('แต่กำไรขั้นต้นโตแค่'); k.disc = K('เพราะลูกค้ารายใหญ่ได้ส่วนลด');
  k.g26 = K('และสำหรับปี 2026'); k.g26v = K('22.5');
  k.conc = K('อีกเรื่องคือพึ่งลูกค้าใหญ่'); k.top = K('ลูกค้า 10 อันดับแรก'); k.lose = K('เสียไปแค่รายเดียว');
  k.vol = K('และหุ้นตัวนี้ผันผวนสูง'); k.mw = K('กองทุน Muddy Waters'); k.drop = K('หุ้นร่วงราว 50%'); k.deny = K('ซึ่งบริษัทปฏิเสธ');
  k.arnt = K('ต่อมาบริษัทได้ Pedro Arnt'); k.cfo = K('อดีตผู้บริหารการเงินของ MercadoLibre'); k.ceo = K('มานั่งซีอีโอ'); k.link = K('เป็นอีกเส้นที่เชื่อม');
  k.tug = K('ตัวขับหุ้น dLocal'); k.vs = K('จึงเป็นการชิงกัน'); k.fast = K('เงินที่ไหลผ่านซึ่งโตเร็ว'); k.sq = K('ค่าธรรมเนียมต่อดอลลาร์');
  const hubX = 960, hubY = 450, twX = 300;
  return [
    P(0, PAL.dlo, 'emblem', t => {
      const c = S.pal;
      sky(.05, c.sky1, c.sky2, 0, 400, { blade: 1 });
      ground(.5, 640, c.mid);
      // pipes nobody sees: they run under the ground
      put(Union([pipe(-40, 760, 1960, 760, 60), pipe(500, 640, 500, 760, 50), pipe(1400, 640, 1400, 760, 50)]), c.far, .9, { dur: .6 });
      if (t > 1.4) flow(t, -40, 760, 1960, 760, c.sky1, 12, .8);
      logo(.7, 'DLO', 150, 180, 300, { pad: 20 });
      chip(k.uy, 'บริษัทจากอุรุกวัย', 1000, 250, { bg: c.near, size: 48, w: 700 });
      put(Txt(['คนทั่วไปอาจไม่รู้จัก', 'เพราะทำงานอยู่เบื้องหลัง'], 1000, 420, { size: 40, w: 700, lh: 1.3 }), c.near, k.uy + 1);
      boxStamp(k.nocons, 1380, 600, [['ไม่ได้ขายอะไรให้ผู้บริโภคโดยตรง', 38, 700]], c.acc, { rot: -.04, fg: c.near });
    }),
    P(k.us, PAL.dlo, 'the tangle', t => {
      const c = S.pal, tb = pre(k.us);
      sky(tb, c.sky1, c.sky2, 0, 320);
      header(tb + .5, 'ขายบริการทั่วโลก ยุ่งยากแค่ไหน?', 60, 170, { size: 60 });
      ground(tb + .4, 760, c.near);
      pulls(tower(140, 760, 250, 480, c, c.mid), k.us, .12);
      put(Txt('บริษัทใหญ่จากสหรัฐ', 265, 830, { size: 34, w: 700, align: 'center' }), PAPER, k.us + .3);
      [k.p1, k.p2, k.p3].forEach((tt, i) => {
        const [name, y] = PORTS[i];
        // a tangled route from the tower to each country
        const pts = []; for (let s = 0; s <= 8; s++) pts.push([lerp(420, 1330, s / 8), y + 35 + Math.sin(s * 2.3 + i) * 55 * (s > 0 && s < 8)]);
        for (let s = 0; s < 8; s++) put(pipe(...pts[s], ...pts[s + 1], 14), c.far, tt + .1 + s * .04, { dur: .15 });
        put(Rect(1340, y - 40, 520, 150), c.mid, tt, { dur: .35 });
        put(Txt(name, 1600, y + 58, { size: 56, w: 700, align: 'center' }), PAPER, tt + .2);
      });
      [[k.m1, 'วิธีจ่ายเงิน'], [k.m2, 'กฎหมาย'], [k.m3, 'ค่าเงิน']].forEach(([tt, s], i) => chip(tt, s + 'ต่างกัน', 860, 230 + i * 190, { align: 'center', bg: c.acc, size: 38, w: 700, fg: c.near }));
    }),
    P(k.solve, PAL.dlo, 'the pipes', t => {
      const c = S.pal, tb = pre(k.solve);
      sky(tb, c.sky1, c.sky2, 0, 300);
      ground(tb + .4, 760, c.near);
      pulls(tower(140, 760, 250, 480, c, c.mid), tb + .4, .1);
      put(Txt('บริษัทแม่', 265, 830, { size: 34, w: 700, align: 'center' }), PAPER, tb + .6);
      // one pipe to dLocal's hub, then a fan of pipes to the local ports
      put(pipe(390, hubY, hubX - 120, hubY, 56), c.far, k.one, { dur: .4, blade: .7 });
      put(Txt('เชื่อมต่อจุดเดียว', 620, hubY - 60, { size: 40, w: 700, align: 'center' }), c.near, k.one + .3);
      const ports = PORTS.map(([n, y]) => [n, y + 35]);
      for (const [, y] of ports) put(pipe(hubX + 100, hubY, 1340, y, 36), c.far, k.solve + .5, { dur: .4 });
      put(Circ(hubX, hubY, 130), c.mid, k.solve + .2, { dur: .35 });
      put(Circ(hubX, hubY, 104), PAPER, k.solve + .3, { dur: .3 });
      logo(k.solve + .4, 'DLO', hubX - 85, hubY - 85, 170, { plate: false });
      ports.forEach(([n, y], i) => { put(Rect(1340, y - 75, 520, 150), c.mid, k.solve + .4 + i * .1, { dur: .3 }); put(Txt(n, 1600, y + 22, { size: 50, w: 700, align: 'center' }), PAPER, k.solve + .5 + i * .1); });
      // money flowing: in from the ports, back to the parent company
      if (t > k.in) for (const [, y] of ports) flow(t, 1340, y, hubX + 100, hubY, c.acc, 5, .6);
      put(Txt('รับเงินจากลูกค้าท้องถิ่น', 1400, 190, { size: 34, w: 700, align: 'center' }), c.near, k.in);
      if (t > k.back) flow(t, hubX - 120, hubY, 390, hubY, c.acc, 6, .6);
      put(Txt('โอนกลับให้บริษัทแม่', 620, hubY + 100, { size: 34, w: 700, align: 'center' }), c.near, k.back);
      chip(k.ipo, 'ลูกค้าตอนเข้าตลาดหุ้นปี 2021: Amazon, Microsoft', 450, 660, { bg: c.near, size: 32, w: 700 });
      // the toll: a valve on the hub pipe with a percent sign
      put(Rect(700, hubY - 52, 70, 104), c.acc, k.fee, { dir: 'down', dur: .3 });
      put(Txt('%', 735, hubY + 22, { size: 64, w: 700, align: 'center' }), c.near, k.fee + .2);
      put(Txt('ค่าธรรมเนียม', 735, hubY + 160, { size: 34, w: 700, align: 'center' }), c.near, k.fee + .3);
      // more than 40 markets: small ports stamped down the right edge
      // more than 40 markets: a chip in the band and a block of small ports stamped beside it
      chip(k.m40, 'กว่า ' + N('dlo_markets', 0) + ' ตลาด', 880, 772, { align: 'center', bg: c.acc, size: 44, w: 700, fg: c.near });
      for (let i = 0; i < 14; i++) { const x = 1080 + (i % 7) * 38, y = 784 + Math.floor(i / 7) * 38; stamp(k.m40 + .2 + i * .06, x + 14, y + 14, (q, slip) => { if (!slip) inkNow(Rect(x, y, 28, 28), c.sky1); }, { slip: false, from: .8 }); }
      chip(k.reg, 'ละตินอเมริกา · แอฟริกา · เอเชีย', 1600, 780, { align: 'center', bg: c.sky1, size: 32, w: 700, fg: c.near });
    }),
    P(k.y25, PAL.dlo, 'results', t => {
      const c = S.pal, tb = pre(k.y25);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'dLocal ปี 2025', 60, 170, { size: 70 });
      const T3 = [[k.y25, 75, 'เงินไหลผ่าน', N('dlo_fin_2025', 0), BIL, k.tpvg, 'โต ' + N('dlo_fin_2025', 1)], [k.rev, 690, 'รายได้ทะลุ', '1', BIL, k.first, 'เป็นครั้งแรก'], [k.ni, 1305, 'กำไรสุทธิ', N('dlo_fin_2025', 4), MIL, k.nig, 'โต ' + N('dlo_fin_2025', 5)]];
      for (const [tt, x, lab, v, u, tg, g] of T3) {
        ticket(tt - .1, x, 230, 540, 560, 360);
        put(Txt(lab, x + 40, 310, { size: 44, w: 700 }), PAPER, tt + .1);
        put(Txt(v, x + 36, 540, { size: 150, w: 700 }), c.acc, tt + .3);
        put(Txt(u, x + 42, 610, { size: 34 }), PAPER, tt + .45);
        chip(tg, g, x + 40, 660, { bg: c.sky2, size: 42, w: 700, fg: c.near });
      }
    }),
    P(k.str, PAL.dlo, 'NRR and payouts', t => {
      const c = S.pal, tb = pre(k.str);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'จุดแข็ง: ลูกค้าเดิมใช้มากขึ้นทุกปี', 60, 170, { size: 58 });
      ground(tb + .4, 760, c.near);
      const sc = 3.0, base = 760;
      put(Rect(150, base - 100 * sc, 260, 100 * sc), c.far, k.str + .3, { dir: 'up', dur: .5 });
      put(Txt(['ลูกค้าเดิม', 'ปีก่อน'], 280, base - 100 * sc - 80, { size: 34, w: 700, align: 'center' }), c.near, k.str + .5);
      vbar(k.nrr, 500, base, 260, parseFloat(N('dlo_markets', 1)) * sc, c.mid, { value: N('dlo_markets', 1), vs: 84, vc: c.mid });
      put(Txt('NRR ปี 2025', 630, 820, { size: 34, w: 700, align: 'center' }), PAPER, k.nrr + .3);
      put(Txt(['NRR = รายได้จากลูกค้าเดิม', 'เทียบกับปีก่อน'], 820, 430, { size: 30, w: 500, lh: 1.25 }), c.near, k.nrr + .8);
      ticket(tb + .3, 1250, 220, 620, 520, 470);
      stat(k.div, 1300, 300, 'ปันผลรวม', N('dlo_payout_2025', 0), MIL, { vs: 96 });
      stat(k.bb, 1300, 560, 'อนุมัติซื้อหุ้นคืนสูงสุด', N('dlo_payout_2025', 1), MIL, { vs: 96 });
    }),
    P(k.weak, PAL.dloS, 'storm: the squeeze', t => {
      const c = S.pal, tb = pre(k.weak);
      sky(tb, c.sky1, c.sky2, 0, 320);
      header(tb + .5, 'จุดอ่อน: ค่าธรรมเนียมถูกบีบ', 60, 170, { size: 62 });
      ground(tb + .4, 690, c.near);
      // a wide pipe squeezed by a clamp into a narrow one (widths to scale: 60 vs 37)
      const y = 420, w1 = parseFloat(N('dlo_fin_2025', 1)) * 3.6, w2 = parseFloat(N('dlo_fin_2025', 3)) * 3.6;
      put(Rect(60, y - w1 / 2, 760, w1), c.far, k.tpv60, { dur: .5, blade: .8 });
      put(Poly([[820, y - w1 / 2], [960, y - w2 / 2], [960, y + w2 / 2], [820, y + w1 / 2]]), c.far, k.gp, { dur: .3 });
      put(Rect(960, y - w2 / 2, 900, w2), c.mid, k.gp + .1, { dur: .5, blade: .8 });
      if (t > k.tpv60 + .5) flow(t, 80, y, 800, y, c.sky1, 7, .7, 1, 40, 18);
      if (t > k.gp + .6) flow(t, 980, y, 1840, y, c.sky1, 5, .35, 1, 40, 14);
      put(Union([Rect(850, y - w1 / 2 - 70, 60, 70), Rect(850, y + w1 / 2, 60, 70), Rect(800, y - w1 / 2 - 90, 160, 26)]), c.near, k.gp + .2, { dir: 'down' });
      // the labels sit on plates of the pipe ink, so the flowing dashes never cross the words
      const L1 = 'เงินไหลผ่าน โต ' + N('dlo_fin_2025', 1), L2 = 'กำไรขั้นต้น โต ' + N('dlo_fin_2025', 3), m1 = measure(L1, 52, 700), m2 = measure(L2, 44, 700);
      put(Rect(440 - m1 / 2 - 24, y - 40, m1 + 48, 80), c.far, k.tpv60 + .35, { dur: .2, trap: 0, sheen: 0 });
      put(Txt(L1, 440, y + 12, { size: 52, w: 700, align: 'center' }), c.near, k.tpv60 + .4);
      put(Rect(1410 - m2 / 2 - 24, y - 34, m2 + 48, 68), c.mid, k.gp + .45, { dur: .2, trap: 0, sheen: 0 });
      put(Txt(L2, 1410, y + 14, { size: 44, w: 700, align: 'center' }), PAPER, k.gp + .5);
      chip(k.disc, 'ลูกค้ารายใหญ่ได้ส่วนลดตามปริมาณ', 1410, 560, { align: 'center', bg: c.red, size: 36, w: 700, fg: c.near });
      band(k.g26 - .2, 700, 180);
      put(Txt('ปี 2026 บริษัทคาดกำไรขั้นต้นโตเพียง', 100, 790, { size: 40, w: 700 }), PAPER, k.g26);
      put(Txt(N('dlo_guidance_2026', 0) + '–' + N('dlo_guidance_2026', 1), 1100, 820, { size: 100, w: 700 }), c.acc, k.g26v);
    }),
    P(k.conc, PAL.dlo, 'top customers', t => {
      const c = S.pal, tb = pre(k.conc);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'พึ่งลูกค้าใหญ่ไม่กี่ราย', 60, 170, { size: 66 });
      const n61 = parseFloat(N('dlo_concentration_2025', 0)), lit = Math.floor(clamp((t - k.top - .3) / 2) * n61);
      for (let i = 0; i < 100; i++) { const x = 130 + (i % 10) * 56, y = 260 + Math.floor(i / 10) * 56; put(Circ(x, y, 22), i < lit ? c.acc : c.far, k.conc + .2 + (i % 10) * .03 + Math.floor(i / 10) * .02, { dur: .15 }); }
      put(Txt('1 จุด = 1% ของรายได้ ปี 2025', 382, 850, { size: 30, w: 700, align: 'center' }), c.near, k.conc + .8);
      put(Txt('ลูกค้า 10 อันดับแรก', 900, 340, { size: 52, w: 700 }), c.near, k.top);
      put(Txt(N('dlo_concentration_2025', 0), 896, 520, { size: 170, w: 700 }), c.acc, k.top + .3);
      put(Txt('ของรายได้', 900 + measure(N('dlo_concentration_2025', 0), 170, 700) + 20, 520, { size: 44, w: 700 }), c.near, k.top + .5);
      boxStamp(k.lose, 1300, 690, [['เสียไปแค่รายเดียว ก็กระทบหนัก', 42, 700]], c.near, { rot: -.04 });
    }),
    P(k.vol, PAL.dloS, 'volatility', t => {
      const c = S.pal, tb = pre(k.vol);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'หุ้นผันผวนสูง', 60, 170, { size: 70 });
      ground(tb + .4, 760, c.near);
      // an illustrative price line: up and down, then the cliff (no axes: a picture, not data)
      const pts = [[60, 560], [180, 470], [280, 520], [380, 380], [470, 430], [560, 300], [640, 340], [700, 300], [700, 560], [780, 600], [880, 540], [980, 590]];
      const p = clamp((t - k.vol - .2) / 1.4), m = Math.max(1, Math.floor(p * (pts.length - 1)));
      for (let i = 0; i < m && i < pts.length - 1; i++) inkNow(pipe(...pts[i], ...pts[i + 1], 18), i >= 7 ? c.red : c.mid);
      for (let i = 1; i < m && i < pts.length - 1; i++) inkNow(Circ(...pts[i], 9), i >= 7 ? c.red : c.mid);
      put(Txt('ปี 2022', 700, 260, { size: 40, w: 700, align: 'center' }), c.near, k.mw);
      chip(k.mw + .3, ['กองทุน Muddy Waters ออกรายงาน', 'ตั้งคำถามเรื่องการเปิดเผยข้อมูล'], 1100, 260, { bg: c.near, size: 34, w: 700 });
      boxStamp(k.drop, 1420, 520, [['หุ้นร่วงราว', 36, 500], [N('dlo_muddy_waters_2022', 1), 110, 700], ['ในวันเดียว', 36, 500]], c.red, { rot: -.05, fg: c.near });
      chip(k.deny, 'บริษัทปฏิเสธข้อกล่าวหา', 1100, 680, { bg: c.mid, size: 36, w: 700 });
    }),
    P(k.arnt, PAL.dlo, 'the link', t => {
      const c = S.pal, tb = pre(k.arnt);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'อีกเส้นที่เชื่อมสามบริษัท', 60, 170, { size: 62 });
      ground(tb + .4, 780, c.near);
      logo(tb + .6, 'MELI', 150, 420, 190);
      logo(tb + .7, 'DLO', 1560, 420, 190);
      // the route from MercadoLibre to dLocal, stamped dash by dash, and the person walking it
      for (let i = 0; i < 16; i++) put(Rect(380 + i * 72, 506, 44, 18), c.mid, k.cfo + i * .08, { dur: .1 });
      const px = lerp(460, 1440, ss(seg(t, k.ceo - .4, k.ceo + 1.2)));
      if (t > k.arnt) inkNow(person(px, 490, 80), c.acc);
      put(Txt('Pedro Arnt', 960, 350, { size: 56, w: 700, align: 'center' }), c.near, k.arnt + .2);
      put(Txt('อดีตผู้บริหารการเงินของ MercadoLibre', 960, 600, { size: 36, w: 700, align: 'center' }), c.near, k.cfo + .3);
      chip(k.ceo, 'ซีอีโอ dLocal', 1655, 680, { align: 'center', bg: c.acc, size: 40, w: 700, fg: c.near });
      logo(k.link, 'NU', 875, 640, 120);
      put(Union([pipe(250, 640, 860, 700, 12), pipe(1010, 700, 1650, 640, 12)]), c.far, k.link + .2, { dur: .4 });
    }),
    P(k.tug, PAL.dlo, 'tug of war', t => {
      const c = S.pal, tb = pre(k.tug);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'ตัวขับหุ้น dLocal', 60, 170, { size: 70 });
      ground(tb + .4, 700, c.near);
      const sway = 40 * Math.sin((t - k.tug) * 1.6) * seg(t, k.sq, k.sq + 1);
      put(Rect(300, 508, 1320, 26), c.near, k.vs, { dur: .5 });
      put(person(240 + sway, 700, 200), c.acc, k.fast);
      put(person(1680 + sway, 700, 200), c.mid, k.sq);
      if (t > k.vs + .5) inkNow(Rect(950 + sway, 490, 20, 62), c.acc);
      put(Txt('การชิงกัน', 960, 815, { size: 60, w: 700, align: 'center' }), PAPER, k.vs + .3);
      put(Txt(['เงินที่ไหลผ่าน', 'โตเร็ว'], 420, 340, { size: 48, w: 700 }), c.near, k.fast + .2);
      put(Txt(['ค่าธรรมเนียมต่อดอลลาร์', 'ถูกบีบลง'], 1520, 340, { size: 48, w: 700, align: 'right' }), c.near, k.sq + .2);
    }),
  ];
}

// ======================================================================================================
// Chapter 6: the scorecard wall
// ======================================================================================================
const COLS = [['MELI', 'MercadoLibre', PAL.meli], ['NU', 'Nu', PAL.nu], ['DLO', 'dLocal', PAL.dlo]];
const CX = [420, 906, 1392], CW = 474, RY = [215, 315, 415, 515, 615], RH = 92;
function cell(t0, ci, ri, lines, o = {}) {
  const c = S.pal, x = CX[ci], y = RY[ri], pc = COLS[ci][2];
  put(Rect(x, y, CW, RH), o.bg || pc.sky1, t0, { dur: .3 });
  const L = [].concat(lines), sz = o.size || (L.length > 1 ? 28 : 34);
  if (o.dots) { for (let i = 0; i < 3; i++) put(Circ(x + 50 + i * 52, y + RH / 2, 18), i < o.dots ? pc.mid : '#D9D0BE', t0 + .1 + i * .08, { dur: .15 }); }
  const tx = o.dots ? x + 200 : x + 26;
  put(Txt(L, tx, y + (L.length > 1 ? 38 : 58), { size: sz, w: 700, lh: 1.2 }), o.fg || pc.near, t0 + .15);
}
export function CH6({ K, N }) {
  const k = {};
  k.rows = [K('ขนาดธุรกิจ'), K('การเติบโต'), K('ความสามารถทำกำไร'), K('ความเสี่ยง'), K('ความผันผวนของหุ้น')];
  k.m = K('MercadoLibre ใหญ่'); k.mrg = K('อัตรากำไรที่ถูกกด'); k.war = K('สงครามราคา'); k.mfit = K('เหมาะกับคนที่อยากได้'); k.mswing = K('รับการเหวี่ยง');
  k.n = K('Nu ทำกำไรเก่ง'); k.nbank = K('แต่เป็นธุรกิจธนาคาร'); k.ncycle = K('ขึ้นลงตามวงจร'); k.nfit = K('เหมาะกับคนที่เข้าใจหุ้นธนาคาร');
  k.d = K('dLocal เล็กที่สุด'); k.dvol = K('ผันผวนที่สุด'); k.shovel = K('คนขายจอบขายเสียม'); k.dfit = K('เหมาะกับคนที่รับความผันผวน'); k.dsq = K('ค่าธรรมเนียมที่ลดลง');
  k.risk = K('ทั้งสามตัวมีความเสี่ยงร่วมกัน'); k.r1 = K('ค่าเงินท้องถิ่น'); k.r2 = K('ดอกเบี้ย'); k.r3 = K('และการเมือง'); k.split = K('ควรแบ่งสัดส่วน');
  k.watch = K('ทุกครั้งที่บริษัทประกาศงบ'); k.w1 = K('อัตรากำไรของ MercadoLibre'); k.w2 = K('หนี้เสียของ Nu'); k.w3 = K('กำไรขั้นต้นของ dLocal');
  const ROWS = ['ขนาดธุรกิจ', 'การเติบโต', 'ความสามารถทำกำไร', 'ความเสี่ยง', 'ความผันผวนของหุ้น'];
  return [
    P(0, PAL.wall, 'the scorecard', t => {
      const c = S.pal;
      sky(.05, c.sky1, c.sky2, 0, 120, { n: 3 });
      header(.5, 'ตารางคะแนน', 52, 172, { size: 54 });
      // column heads in each company's colourway
      COLS.forEach(([lg, name, pc], i) => {
        put(Rect(CX[i], 100, CW, 104), pc.near, .8 + i * .15, { dir: 'down', dur: .35 });
        logo(1.0 + i * .15, lg, CX[i] + 22, 120, 64, { pad: 6 });
        put(Txt(name, CX[i] + 120, 170, { size: 40, w: 700 }), pc.sky2, 1.1 + i * .15);
      });
      k.rows.forEach((tt, r) => { put(Rect(40, RY[r], 365, RH), c.near, tt, { dur: .3 }); put(Txt(ROWS[r], 60, RY[r] + 58, { size: 33, w: 700 }), c.sky1, tt + .12); });
      put(Rect(40, 717, 365, 150), c.mid, k.mfit - .1, { dur: .3 }); put(Txt('เหมาะกับ', 64, 805, { size: 40, w: 700 }), c.sky1, k.mfit);
      // MercadoLibre
      cell(k.m, 0, 0, 'ใหญ่สุด หลากหลายสุด', { dots: 3, size: 28 });
      cell(k.m + .5, 0, 1, 'รายได้ โต ' + N('meli_rev_2025', 1));
      cell(k.mrg, 0, 2, 'อัตรากำไรถูกกด');
      cell(k.war, 0, 3, 'สงครามราคา');
      cell(k.mswing, 0, 4, 'กำไรระยะสั้นเหวี่ยง');
      fit(k.mfit, 0, ['อยากได้ตัวแทนการเติบโต', 'ของผู้บริโภคละตินอเมริกา']);
      // Nu
      cell(k.n, 1, 2, 'ทำกำไรเก่ง ต้นทุนต่ำ');
      cell(k.n + .4, 1, 0, '', { dots: 2 });
      cell(k.n + .8, 1, 1, 'รายได้ โต ' + N('nu_fin_2025', 1));
      cell(k.nbank, 1, 3, ['หนี้เสีย', '+ ดอกเบี้ยบราซิล']);
      cell(k.ncycle, 1, 4, 'ตามวงจรหนี้เสีย');
      fit(k.nfit, 1, ['เข้าใจหุ้นธนาคาร', 'เชื่อว่าจะไปได้ดีในเม็กซิโก']);
      // dLocal
      cell(k.d, 2, 0, 'เล็กที่สุด', { dots: 1 });
      cell(k.dvol, 2, 4, 'ผันผวนที่สุด', { bg: c.acc, fg: c.near });
      cell(k.shovel, 2, 1, ['เงินไหลผ่าน', 'โต ' + N('dlo_fin_2025', 1)]);
      cell(k.shovel + .4, 2, 2, ['กำไรขั้นต้น', 'โต ' + N('dlo_fin_2025', 3)]);
      fit(k.dfit, 2, ['รับความผันผวนได้สูง', 'พร้อมติดตามใกล้ชิด']);
      cell(k.dsq, 2, 3, ['ค่าธรรมเนียมถูกบีบ', 'พึ่งลูกค้าใหญ่']);
      // the "sells shovels" aside on dLocal's head
      boxStamp(k.shovel, 1782, 152, [['คนขาย', 24, 700], ['จอบขายเสียม', 24, 700]], c.acc, { rot: .04, fg: c.near });
    }),
    P(k.risk, PAL.wall, 'shared risks', t => {
      const c = S.pal, tb = pre(k.risk);
      sky(tb, c.sky1, c.sky2, 0, 120, { n: 3 });
      header(tb + .5, 'ความเสี่ยงร่วมกันของทั้งสามตัว', 60, 170, { size: 62 });
      COLS.forEach(([lg, name, pc], i) => { put(Rect(120 + i * 580, 230, 520, 150), pc.near, tb + .6 + i * .1); logo(tb + .8 + i * .1, lg, 150 + i * 580, 260, 90, { pad: 8 }); put(Txt(name, 280 + i * 580, 330, { size: 42, w: 700 }), pc.sky2, tb + .9 + i * .1); });
      // the storm band printed across all three
      put(Rect(-40, 420, W + 80, 200), c.near, k.risk + .2, { dur: .5, blade: 1 });
      put({ path: (() => { const p = new Path2D(); for (let i = 0; i < 40; i++) p.rect(-40 + i * 52, 430 + (i % 3) * 6, 24, 6); return p; })(), box: [-40, 430, W + 80, 20] }, c.mid, k.risk + .4);
      [[k.r1, 'ค่าเงินท้องถิ่น'], [k.r2, 'ดอกเบี้ย'], [k.r3, 'การเมือง']].forEach(([tt, s], i) => stamp(tt, 340 + i * 620, 540, (q, slip) => { inkNow(Rect(340 + i * 620 - 250, 490, 500, 100), slip || c.acc); if (!slip) inkNow(Txt(s, 340 + i * 620, 562, { size: 54, w: 700, align: 'center' }), c.near); }));
      // spread the eggs: one pie in four slices
      const px = 580, py = 760;
      [[c.mid, 0], [PAL.meli.sky2, 1], [PAL.nu.mid, 2], [PAL.dlo.mid, 3]].forEach(([col, i]) => put(Wedge(px, py, 90, -Math.PI / 2 + i * TAU / 4 + .04, -Math.PI / 2 + (i + 1) * TAU / 4 - .04), col, k.split + i * .12, { dur: .2 }));
      put(Txt(['ถ้าจะลงทุน ควรแบ่งสัดส่วนให้พอดี', 'ไม่ทุ่มหมดหน้าตัก'], 730, 740, { size: 46, w: 700, lh: 1.25 }), c.near, k.split + .4);
    }),
    P(k.watch, PAL.wall, 'numbers to watch', t => {
      const c = S.pal, tb = pre(k.watch);
      sky(tb, c.sky1, c.sky2, 0, 120, { n: 3 });
      header(tb + .5, 'ตัวเลขที่ควรดู ทุกครั้งที่ประกาศงบ', 60, 170, { size: 60 });
      const T3 = [[k.w1, 75, 'MELI', 'อัตรากำไร', ['อัตรากำไรจากการดำเนินงาน', 'ปี 2025: ' + N('meli_rev_2025', 3)], PAL.meli], [k.w2, 690, 'NU', 'หนี้เสีย', ['หนี้ค้างเกิน 90 วัน', 'ปลายปี 2025: ' + N('nu_quality_q4_2025', 5)], PAL.nu], [k.w3, 1305, 'DLO', 'กำไรขั้นต้น', ['ปี 2026 บริษัทคาดโต', N('dlo_guidance_2026', 0) + '–' + N('dlo_guidance_2026', 1)], PAL.dlo]];
      for (const [tt, x, lg, big, small, pc] of T3) {
        ticket(tt, x, 230, 540, 600, 390, pc.near);
        logo(tt + .2, lg, x + 40, 260, 100, { pad: 8 });
        put(Txt(big, x + 40, 520, { size: 74, w: 700 }), pc.sky2, tt + .35);
        put(Txt(small[0], x + 40, 640, { size: 32, w: 500 }), PAPER, tt + .5);
        put(Txt(small[1], x + 40, 720, { size: 50, w: 700 }), pc.acc, tt + .6);
      }
    }),
  ];
}
function fit(t0, ci, lines) {
  const x = CX[ci], pc = COLS[ci][2];
  put(Rect(x, 717, CW, 150), pc.near, t0, { dur: .35 });
  put(Txt(lines, x + 24, 775, { size: 30, w: 700, lh: 1.3 }), pc.sky2, t0 + .2);
}
