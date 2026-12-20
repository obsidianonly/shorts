// The six chapters as card lists. Every card starts on the phrase that introduces it (K), every change inside a card
// lands on a later phrase. Numbers are written exactly as the narration says them (they come from data.json facts).
import * as G from './engine.js';
import * as I from './picto.js';
import { split, wall, iso, checklist } from './kinds.js';
import { textBlock, background, tones } from './film.js';
const { W, H, E, PAL, clamp, lerp, inv, rgba, STAGE } = G;
const SX = STAGE.x, SY = STAGE.y;

// ════════ chapter 1: the year as one line with stops ════════
function ch1({ K }) {
  const Y = (v) => 850 - (v - 6800) / (7900 - 6800) * 300;
  const ST = [
    { x: 0, v: 6845, at: K('6,845'), title: '6,845', sub: 'สิ้นปี 2025 · จุดเริ่มต้น', meta: '31 DEC 2025' },
    { x: 1150, v: 7819, at: K('ทำสถิติสูงสุด'), title: '7,819', sub: 'สถิติสูงสุด · 6 ต.ค.', meta: '06 OCT 2026', ico: 'peak' },
    { x: 2300, v: 6912, at: K('ร่วงลงราว'), title: '−11.6%', sub: 'ร่วงจนถึง 20 พ.ย.', meta: '20 NOV 2026', ico: 'down' },
    { x: 2900, v: 7290, at: K('ตลาดเด้งกลับ'), wp: true },
    { x: 3500, v: 6896, at: K('วันที่ 15 ธันวาคม'), title: '−11.8%', sub: 'ร่วงอีกรอบ · 15 ธ.ค.', meta: '15 DEC 2026', ico: 'down' },
    { x: 4650, v: 7301, at: K('7,301'), title: '7,301', sub: '18 ธ.ค. · ทั้งปี +7%', meta: '18 DEC 2026', ico: 'up' },
  ];
  // octilinear route: from each stop, run flat, then a 45° leg, then flat into the next stop
  const pts = [[ST[0].x - 1400, Y(ST[0].v)], [ST[0].x, Y(ST[0].v)]];
  for (let i = 1; i < ST.length; i++) {
    const a = ST[i - 1], b = ST[i], dy = Y(b.v) - Y(a.v), mid = (a.x + b.x) / 2, run = Math.abs(dy);
    pts.push([mid - run / 2, Y(a.v)], [mid + run / 2, Y(b.v)], [b.x, Y(b.v)]);
  }
  const camKeys = ST.map((s) => [s.at, s.x]);
  const camX = (t) => {
    let x = ST[0].x;
    for (const [at, to] of camKeys) { const p = E.io3(inv(at, at + 1.3, t)); x = lerp(x, to, p); }
    return x;
  };
  const steps = [{ at: 0, meta: 'S&P 500', title: 'S&P 500', sub: 'ดัชนีหุ้นใหญ่ 500 ตัวของอเมริกา' }]
    .concat(ST.filter((s) => !s.wp).map((s) => ({ at: s.at, meta: s.meta, title: s.title, sub: s.sub })));
  function track(g, t, lt, P, T) {
    background(g, P, lt, 11);
    const cam = camX(t), ox = 1320 - cam;
    const wp = pts.map(([x, y]) => [x + ox, y]);
    // ground band under the line
    g.fillStyle = rgba(P.t[0], 0.55); g.fillRect(0, 900, W, 6);
    // the line exists as far as the head has travelled
    const headX = cam;
    const drawn = [];
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] <= headX) { drawn.push(wp[i]); continue; }
      const a = pts[i - 1], b = pts[i], f = clamp((headX - a[0]) / (b[0] - a[0]));
      drawn.push([lerp(a[0], b[0], f) + ox, lerp(a[1], b[1], f)]); break;
    }
    G.path(g, drawn, 30, P.t[0], 1);
    G.path(g, drawn, 20, G.CREAM, 1);
    // stops
    ST.forEach((s, i) => {
      if (s.wp || s.x > headX + 1) return;
      const x = s.x + ox, y = Y(s.v), here = Math.abs(s.x - cam) < 20;
      G.disc(g, x, y, 22, G.CREAM); G.ring(g, x, y, 22, 9, P.t[0]);
      if (here) { const p = E.oBack(inv(s.at + 1.1, s.at + 1.6, t), 2); G.ring(g, x, y, 46 * p, 7, G.CREAM); }
      // the year label under the stop
      g.font = G.F.mono(22); g.letterSpacing = '2px'; g.textAlign = 'center'; g.fillStyle = rgba(P.fg, 0.85);
      g.fillText(s.meta, x, y + 54);
      // pictogram over the current stop only (it leaves with the camera)
      const nxt = ST.find((q) => q.at > s.at), leave = nxt ? inv(nxt.at, nxt.at + 0.4, t) : 0;
      const pp = E.oBack(inv(s.at + 1.0, s.at + 1.5, t), 1.6) * (1 - leave);
      if (pp <= 0) return;
      const py = y - 190;
      g.save(); g.globalAlpha = clamp(pp);
      if (s.ico === 'peak') I.flagPeak(g, x, py + 20, 230 * pp, G.CREAM, P.t[3], inv(s.at + 1.3, s.at + 1.9, t));
      else if (s.ico === 'down') I.arrow(g, x, py + 30, 150 * pp, G.CREAM, false);
      else if (s.ico === 'up') I.bull(g, x, py + 10, 230 * pp, G.CREAM, P.t[3]);
      else G.disc(g, x, py + 40, 18 * pp, G.CREAM);
      g.restore();
    });
    // where 2026 began: a thin reference line at 6,845
    textBlock(g, t, steps, P, { y: 400, px: 200, spx: 56 });
  }

  // the correction gauge: 0 → −25%, the band between −10% and −20% is "ปรับฐาน"
  function gauge(g, t, lt, P, T, c) {
    const x = SX - 40, y0 = SY - 250, y1 = SY + 250, Yp = (p) => lerp(y0, y1, p / 25);
    G.rrect(g, x - 34, y0 - 10, 68, y1 - y0 + 20, 34, rgba(P.fg, 0.22));
    const band = E.oExp(inv(c.kBand, c.kBand + 0.6, t));
    G.rrect(g, x - 34, Yp(10), 68, (Yp(20) - Yp(10)) * band, 10, G.CREAM);
    G.rrect(g, x - 34, Yp(20), 68, (y1 + 10 - Yp(20)) * E.oExp(inv(c.kBear, c.kBear + 0.6, t)), 10, P.t[0]);
    g.font = G.F.mono(30); g.textAlign = 'left'; g.fillStyle = P.fg; g.letterSpacing = '1px';
    for (const [p, s] of [[0, '0%'], [10, '−10%'], [20, '−20%']]) { G.seg(g, [x + 44, Yp(p)], [x + 80, Yp(p)], 6, P.fg); g.fillText(s, x + 96, Yp(p) + 10); }
    // our dip, −11.6%, slides down to its place
    const m = E.oExp(inv(c.kMark, c.kMark + 0.8, t)), my = lerp(y0, Yp(11.6), m);
    if (m > 0) { G.poly(g, [[x - 60, my], [x - 100, my - 26], [x - 100, my + 26]], G.CREAM); g.textAlign = 'right'; g.font = G.F.th(700, 34); g.fillText('ปีนี้ −11.6%', x - 116, my + 12); }
  }

  const kCorr = K('การร่วงแบบนี้'), kBear = K('ถ้าร่วงเกิน 20%'), kBull = K('ตลาดกระทิง', kBear);
  const kProfit = K('ที่น่าสนใจคือ'), kPrice = K('แต่ราคาหุ้นขึ้น', kProfit), kCheap = K('กำไรโตเร็วกว่าราคาหุ้น');
  return {
    name: 'ตลาดปี 2026', hud: 'S&P 500 INDEX',
    cards: [
      { t0: 0, pk: 'teal', draw: track, text: steps, hud: 'S&P 500 · 2026', seed: 11 },
      { t0: kCorr, pk: 'teal', tr: 'quarter', hero: gauge, kBand: K('การปรับฐาน', kCorr), kMark: K('คือร่วงจากจุดสูงสุด', kCorr), kBear,
        text: [{ meta: 'CORRECTION', title: 'ปรับฐาน', sub: ['ร่วงจากจุดสูงสุด', '10% แต่ไม่ถึง 20%'] }] },
      split({ t0: kBear, seed: 21, hud: 'BEAR · BULL',
        L: { pk: 'navy', title: 'ตลาดหมี', sub: 'ร่วงเกิน 20%', hero: (g, x, y, s, P, T) => I.bear(g, x, y, s, T.c, T.c2) },
        R: { pk: 'teal', at: kBull, title: 'ตลาดกระทิง', sub: 'ขึ้นยาวๆ', hero: (g, x, y, s, P, T) => I.bull(g, x, y, s, T.c, T.c2) } }),
      { t0: K('ตลาดเด้งกลับ'), pk: 'teal', draw: track, text: steps, tr: 'rows', hud: 'S&P 500 · 2026', seed: 11 },
      split({ t0: kProfit, seed: 25, hud: 'EARNINGS VS PRICE',
        L: { pk: 'amber', title: '+34%', sub: 'กำไรบริษัท (คาด)', hero: (g, x, y, s, P, T, hl) => I.coins(g, x, y + s * 0.45, s * 1.1, Math.round(1 + 6 * E.oExp(inv(0.2, 1.6, hl))), T.c, T.c2) },
        R: { pk: 'teal', at: kPrice, title: '+7%', sub: 'ราคาหุ้น', hero: (g, x, y, s, P, T) => I.priceTag(g, x, y, s * 0.9, T.c, T.c2) } }),
      { t0: kCheap, pk: 'amber', tr: 'cols',
        hero(g, t, lt, P, T) {
          const tilt = -E.oBack(inv(0.3, 1.4, lt), 1.4);
          I.scale(g, SX, SY + 10, 520, T.c, T.c2, tilt,
            (x, y) => I.coins(g, x, y - 4, 120, 5, P.t[0], T.c),
            (x, y) => I.priceTag(g, x, y - 34, 110, P.t[0], T.c, -0.2));
          g.font = G.F.th(700, 34); g.textAlign = 'center'; g.fillStyle = P.fg;
          g.fillText('กำไร', SX - 250, SY + 330); g.fillText('ราคา', SX + 250, SY + 330);
        },
        text: [{ meta: 'P/E', title: 'ถูกลง', sub: ['กำไรโตเร็วกว่าราคาหุ้น', 'หุ้นจึงถูกลงเมื่อเทียบกับกำไร'], tag: 'เก็บเบาะแสนี้ไว้ก่อน', tagAt: K('เก็บเบาะแสนี้ไว้ก่อน', kCheap) }] },
    ],
  };
}


// ════════ shared heroes ════════
const cnt = (at, to, dec = 0, o = {}) => (t) => G.fmtNum(lerp(o.from ?? 0, to, E.o3(inv(at, at + 1.1, t))), dec, o);
// capsule columns standing on the stage disc; items [{v, val, label, at, c}]
function vbars(g, t, items, P, T, o = {}) {
  const base = o.base ?? SY + 190, maxH = o.maxH ?? 330, w = o.w ?? 104, gap = o.gap ?? 64, vmax = o.vmax ?? Math.max(...items.map((q) => q.v));
  const n = items.length, x0 = (o.cx ?? SX) - (n * w + (n - 1) * gap) / 2;
  items.forEach((it, i) => {
    const p = E.oExp(inv(it.at, it.at + 0.9, t)); if (p <= 0) return;
    const h = Math.max(8, maxH * it.v / vmax * p), x = x0 + i * (w + gap);
    G.rrect(g, x, base - h, w, h, Math.min(22, h / 2), it.c || T.c);
    g.textAlign = 'center'; g.fillStyle = P.fg; g.letterSpacing = '0px';
    g.font = G.F.th(900, o.vpx || 44); g.fillText(it.val, x + w / 2, base - h - 18);
    g.font = G.F.th(700, 28); g.fillText(it.label, x + w / 2, base + 42);
  });
}
// a vertical drop gauge: 0 → −25%; the −10…−20 band is a correction, past −20 a bear market
function gauge(g, t, P, o) {
  const x = SX - 40, y0 = SY - 250, y1 = SY + 250, Yp = (p) => lerp(y0, y1, p / 25);
  G.rrect(g, x - 34, y0 - 10, 68, y1 - y0 + 20, 34, rgba(P.fg, 0.22));
  G.rrect(g, x - 34, Yp(10), 68, (Yp(20) - Yp(10)) * E.oExp(inv(o.kBand, o.kBand + 0.6, t)), 10, G.CREAM);
  G.rrect(g, x - 34, Yp(20), 68, (y1 + 10 - Yp(20)) * E.oExp(inv(o.kBear, o.kBear + 0.6, t)), 10, P.t[0]);
  g.font = G.F.mono(30); g.textAlign = 'left'; g.fillStyle = P.fg; g.letterSpacing = '1px';
  for (const [p, s] of [[0, '0%'], [10, '−10%'], [20, '−20%']]) { G.seg(g, [x + 44, Yp(p)], [x + 80, Yp(p)], 6, P.fg); g.fillText(s, x + 96, Yp(p) + 10); }
  for (const m of o.marks) {
    const k = E.oExp(inv(m.at, m.at + 0.8, t)), my = lerp(y0, Yp(m.v), k);
    if (k <= 0) continue;
    G.poly(g, [[x - 60, my], [x - 100, my - 26], [x - 100, my + 26]], G.CREAM);
    g.textAlign = 'right'; g.font = G.F.th(700, 34); g.fillText(m.label, x - 116, my + 12);
  }
}
const sectorTile = (key, pk) => ({ icon: (g, x, y, s, c, c2) => I.sector(key).f(g, x, y, s, c, c2), label: I.sector(key).th, pk });

// ════════ chapter 2: which sectors rose, which fell ════════
function ch2({ K }) {
  const k11 = K('11 กลุ่ม');
  const named = { tech: K('เทคโนโลยี'), energy: K('พลังงาน', k11), health: K('สุขภาพ', k11), staples: K('สินค้าจำเป็น', k11) };
  const PK = { tech: 'violet', energy: 'amber', health: 'teal', staples: 'navy' };
  const kEnergy = K('อันดับหนึ่งขาดลอย'), kE436 = K('43.6%'), kMkt = K('มากกว่าตลาดโดยรวม');
  const kHealth = K('ตามมาด้วยกลุ่มสุขภาพ'), kStaples = K('และกลุ่มสินค้าจำเป็น');
  const kTech = K('แล้วกลุ่มเทคล่ะ'), kPeak = K('เคยบวกถึง'), kMonth = K('ผ่านไปเดือนเดียว'), kNov = K('กลุ่มเทคร่วงอีก');
  const kMove = K('แต่ในเดือนเดียวกัน'), kComm = K('สื่อสาร 5.9%'), kSt245 = K('สินค้าจำเป็น 2.45%'), kMoney = K('แปลว่าเงินไม่ได้หายไปไหน');
  const kWorst = K('ส่วนกลุ่มที่แย่สุด'), kAlpha = K('Alphabet'), kDec9 = K('ข้อมูลล่าสุดวันที่ 9'), kLast = K('กลุ่มสื่อสารยังรั้งท้าย');
  const kWhy = K('คำถามคือ'), kAns = K('คำตอบอยู่ที่ห้าปัจจัย');
  const carU = (t) => {
    let u = 0.62;
    for (const [at, to, d] of [[kPeak, 0.333, 1.6], [kMonth, 0.6, 1.4], [kNov, 0.74, 1.2]]) u = lerp(u, to, E.io3(inv(at, at + d, t)));
    return u;
  };
  return {
    name: 'กลุ่มไหนพุ่ง กลุ่มไหนร่วง', hud: 'S&P 500 SECTORS',
    cards: [
      { ...wall({ t0: 0, pk: 'sky', cols: 4, tile: 150, gap: 20, lpx: 24, cy: 470,
          items: I.SECTORS.map((q) => ({ ...sectorTile(q.key, PK[q.key]), at: named[q.key] ? Math.min(named[q.key], k11) : k11, hiAt: named[q.key] })),
          text: [{ meta: 'S&P 500', title: '11 กลุ่ม', sub: 'ธุรกิจในดัชนี S&P 500' }] }), hud: '11 SECTORS' },
      { t0: K('ปีนี้แต่ละกลุ่มเดินคนละทาง'), pk: 'sky', hud: 'SECTOR ETF · YTD',
        hero(g, t, lt, P, T) {
          I.basket(g, SX, SY + 80, 360, T.c, T.c2, E.oBack(inv(0.4, 1.2, lt), 2));
          ['tech', 'energy', 'health', 'staples'].forEach((k, i) => {
            const p = E.oBack(inv(0.6 + i * 0.25, 1.1 + i * 0.25, lt), 2); if (p <= 0) return;
            const x = SX - 165 + i * 110, y = SY - 150 - (i % 2) * 40;
            G.disc(g, x, y, 48 * p, PAL[PK[k]].t[2]); I.sector(k).f(g, x, y, 56 * p, tones(PAL[PK[k]]).c, PAL[PK[k]].t[1]);
          });
          g.font = G.F.mono(40); g.textAlign = 'center'; g.fillStyle = T.c2; g.fillText('ETF', SX, SY + 170);
        },
        text: [{ meta: 'YTD · 11 NOV 2026', title: 'ETF รายกลุ่ม', sub: ['กองทุนที่ถือหุ้นทั้งกลุ่ม', 'ต้นปี → 11 พ.ย.'] }] },
      { t0: kEnergy, pk: 'amber', hud: 'XLE · YTD 11 NOV',
        hero(g, t, lt, P, T) {
          const m = E.io3(inv(kMkt, kMkt + 0.8, t));
          I.barrel(g, SX - 150 * m, SY - 10, 330 - 90 * m, T.c, T.c2);
          if (m > 0) vbars(g, t, [{ v: 43.6, val: '43.6', label: 'พลังงาน', at: kMkt }, { v: 12.5, val: '12.5', label: 'ตลาดรวม', at: kMkt + 0.3 }], P, T, { cx: SX + 140, w: 90, gap: 46, maxH: 300 });
        },
        text: [{ meta: 'ENERGY · XLE', title: cnt(kE436, 43.6, 1, { sign: true, suf: '%' }), fit: '+43.6%', sub: 'พลังงาน · อันดับ 1', tag: 'มากกว่าตลาดรวมกว่า 3 เท่า', tagAt: K('กว่าสามเท่า') }] },
      split({ t0: kHealth, seed: 33, hud: 'XLV · XLP · YTD 11 NOV',
        L: { pk: 'teal', title: '+22.7%', sub: 'สุขภาพ', hero: (g, x, y, s, P, T) => { I.cross(g, x - 40, y - 20, s * 0.5, T.c); I.pill(g, x + 60, y + 60, s * 0.5, T.c, T.c2); } },
        R: { pk: 'navy', at: kStaples, title: '+18.9%', sub: ['สินค้าจำเป็น', 'อาหาร · เครื่องดื่ม · ของใช้'], hero: (g, x, y, s, P, T, hl) => I.basket(g, x, y + 20, s * 0.9, T.c, T.c2, E.oBack(inv(0.3, 0.9, hl), 2)) } }),
      { t0: kTech, pk: 'violet', hud: 'XLK · 2026',
        hero(g, t, lt, P, T) {
          I.coaster(g, SX, SY + 20, 380, T.c, rgba(P.fg, 0.4), carU(t), E.o3(inv(0, 1.0, lt)), PAL.amber.t[2]);
          I.chipIcon(g, SX - 210, SY - 170, 90, T.c, P.t[1]);
        },
        text: [{ meta: 'TECH · 11 NOV', title: '+22.6%', sub: ['เทค ณ 11 พ.ย.', 'เบื้องหลังคือรถไฟเหาะ'] },
          { at: kPeak, meta: 'TECH · 6 OCT', title: '+40.8%', sub: ['เคยบวกถึง ณ 6 ต.ค.', 'จุดสูงสุดของปี'] },
          { at: kMonth, meta: 'TECH · 1 MONTH', title: '−12.9%', sub: ['ลงจากจุดสูงสุด', 'ในเดือนเดียว'] },
          { at: kNov, meta: 'TECH · NOV', title: '−9.7%', sub: ['ร่วงอีก', 'ทั้งเดือนพฤศจิกายน'] }] },
      { t0: kMove, pk: 'teal', hud: 'NOVEMBER 2026',
        hero(g, t, lt, P, T) {
          const src = [SX - 170, SY + 40], dst = [[SX + 170, SY - 130, 'comm', '+5.9%', kComm], [SX + 170, SY + 190, 'staples', '+2.45%', kSt245]];
          G.disc(g, src[0], src[1], 110, P.t[0]); I.chipIcon(g, src[0], src[1], 120, T.c, P.t[1]);
          g.font = G.F.th(900, 40); g.textAlign = 'center'; g.fillStyle = P.fg; g.fillText('เทค', src[0], src[1] + 160);
          for (const [x, y, k, v, at] of dst) {
            const p = E.oBack(inv(at, at + 0.5, t), 2); if (p <= 0) continue;
            G.disc(g, x, y, 90 * p, G.CREAM); I.sector(k).f(g, x, y, 100 * p, P.t[0], P.t[3]);
            g.font = G.F.th(900, 42); g.textAlign = 'left'; g.fillStyle = P.fg; g.fillText(v, x + 105, y + 14);
            for (let i = 0; i < 3; i++) {                                    // coins hop across
              const ph = ((t - at) * 0.9 + i / 3) % 1; if (t < at) continue;
              const cx = lerp(src[0] + 60, x - 60, ph), cy = lerp(src[1] - 40, y, ph) - Math.sin(ph * Math.PI) * 120;
              I.coin(g, cx, cy, 20, G.CREAM, P.t[1]);
            }
          }
        },
        text: [{ meta: 'NOV 2026', title: 'หลายกลุ่มบวก', sub: 'ในเดือนเดียวกัน' },
          { at: kMoney, meta: 'NOV 2026', title: 'เงินย้ายกลุ่ม', sub: ['เงินไม่ได้หายไปไหน', 'แค่ย้ายกลุ่ม'] }] },
      { t0: kWorst, pk: 'navy', hud: 'XLC · YTD 11 NOV',
        hero(g, t, lt, P, T) { I.antenna(g, SX, SY + 10, 400, T.c, T.c2); G.badge(g, SX + 230, SY - 210, 54, false, inv(0.4, 0.8, lt)); },
        text: [{ meta: 'COMMUNICATION · XLC', title: '−6.9%', sub: ['สื่อสาร · แย่สุดของปี', 'ณ 11 พ.ย.'], tag: 'มี Alphabet · Meta', tagAt: kAlpha }] },
      split({ t0: kDec9, seed: 37, hud: 'LATEST · 9 DEC 2026',
        L: { pk: 'amber', title: '+40%', sub: ['พลังงาน', 'ยังนำ · 9 ธ.ค.'], hero: (g, x, y, s, P, T) => I.barrel(g, x, y, s * 0.95, T.c, T.c2) },
        R: { pk: 'navy', at: kLast, title: '−6%', sub: ['สื่อสาร', 'ยังรั้งท้าย'], hero: (g, x, y, s, P, T) => I.antenna(g, x, y, s * 0.95, T.c, T.c2) } }),
      { t0: kWhy, pk: 'ink', hud: 'NEXT · 5 FACTORS',
        hero(g, t, lt, P, T) {
          I.qmark(g, SX, SY - 20, 360 * E.oBack(inv(0.2, 0.8, lt), 1.8), P.accent);
          for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2, p = E.oBack(inv(kAns + i * 0.15, kAns + 0.4 + i * 0.15, t), 2); G.disc(g, SX + Math.cos(a) * 375, SY + 20 + Math.sin(a) * 375, 26 * p, G.CREAM); }
        },
        text: [{ meta: 'WHY?', title: 'ทำไม?', sub: ['บางกลุ่มบวกเกือบครึ่ง', 'บางกลุ่มกลับติดลบ'], tag: 'คำตอบ: ห้าปัจจัย', tagAt: kAns }] },
    ],
  };
}

// ════════ chapter 3: five factors ════════
function ch3({ K }) {
  const f1 = 0, f2 = K('ปัจจัยที่สอง'), f3 = K('ปัจจัยที่สาม'), f4 = K('ปัจจัยที่สี่'), f5 = K('ปัจจัยที่ห้า'), kSum = K('สรุปห้าปัจจัย');
  const kBlock = K('ถูกปิดล้อม'), kMar = K('เดือนมีนาคม'), kDec18 = K('ล่าสุดวันที่ 18 ธันวาคม');
  const kCpi = K('3.7%', f2), kTarget = K('สูงกว่าเป้า', f2);
  const kSep = K('ในเดือนกันยายน', f3), kDecHike = K('ขึ้นอีกครั้งในเดือนธันวาคม', f3), k425 = K('4.25%', f3), kBond = K('ผลตอบแทนพันธบัตร');
  const kPay = K('จะได้คืนเมื่อไร', f4), kNv = K('วันที่ 10 ธันวาคม'), kNvDrop = K('หุ้นร่วง 5.5%');
  const kMoveTo = K('เงินก็ย้ายไปหา', f5), kPharma = K('ถึงปลายเดือนตุลาคม');
  const hud = (n) => `FACTOR ${n} / 5`;
  return {
    name: 'ห้าปัจจัยที่ขยับตลาด', hud: 'FIVE FACTORS',
    cards: [
      { t0: f1, pk: 'amber', hud: hud(1),
        hero(g, t, lt, P, T) {
          g.save(); g.beginPath(); g.arc(SX, SY, STAGE.r * E.oBack(inv(0, 0.45, lt), 1.2), 0, Math.PI * 2); g.clip();
          G.poly(g, [[SX - 400, SY - 400], [SX + 400, SY - 400], [SX + 400, SY - 170], [SX + 60, SY - 170], [SX - 20, SY - 90], [SX - 400, SY - 90]], P.t[3]);
          G.poly(g, [[SX - 400, SY + 400], [SX + 400, SY + 400], [SX + 400, SY + 110], [SX + 80, SY + 110], [SX + 10, SY + 180], [SX - 400, SY + 180]], P.t[3]);
          const x = lerp(SX - 420, SX - 60, E.o3(inv(0.4, kBlock - 0.2, t))) + (t > kBlock ? Math.sin((t - kBlock) * 3) * 4 : 0);
          I.waves(g, SX, SY + 75, 700, 140, rgba(P.fg, 0.35), lt, 2);
          I.ship(g, x, SY + 30, 230, T.c, T.c2);
          const b = E.oBack(inv(kBlock, kBlock + 0.5, t), 2);
          if (b > 0) { for (let i = 0; i < 3; i++) G.seg(g, [SX + 90, SY - 160 + i * 6], [SX + 90, SY - 160 + 270 * b], 16, P.t[0]); I.warn(g, SX + 210, SY - 20, 130 * b, P.t[0], P.t[4]); }
          g.restore();
        },
        text: [{ meta: hud(1), title: 'น้ำมัน', sub: ['ขัดแย้งกับอิหร่าน', 'ช่องแคบฮอร์มุซถูกปิดล้อม'], tag: 'ทางผ่านพลังงาน ~20% ของโลก', tagAt: K('ทางผ่านของพลังงาน') }] },
      { t0: kMar, pk: 'amber', hud: hud(1),
        hero(g, t, lt, P, T) { I.barrel(g, SX - 40, SY + 30, 360, T.c, T.c2); I.drop(g, SX - 40, SY - 210, 34, T.c); I.arrow(g, SX + 190, SY - 90, 190 * E.oBack(inv(0.3, 0.9, lt), 2), P.t[0], true); },
        text: [{ meta: 'BRENT · MAR 2026', title: cnt(kMar + 1.2, 102, 0, { pre: '$', from: 70 }), fit: '$102', sub: ['เกินต่อบาร์เรล (เบรนท์)', 'บริษัทน้ำมันกำไรพุ่ง'], tag: 'หุ้นพลังงานจึงนำมาทั้งปี', tagAt: K('หุ้นพลังงานจึงนำ') }] },
      { t0: kDec18, pk: 'amber', hud: hud(1),
        hero(g, t, lt, P, T) {
          const a = Math.sin(lt * 2.2) * 0.22;
          g.save(); g.translate(SX, SY + 40); g.rotate(a); I.barrel(g, 0, 0, 330, T.c, T.c2); g.restore();
          I.arrow(g, SX - 230, SY - 120, 120, a < 0 ? P.t[0] : rgba(P.t[0], 0.25), true);
          I.arrow(g, SX + 230, SY + 160, 120, a > 0 ? P.t[0] : rgba(P.t[0], 0.25), false);
          g.font = G.F.th(700, 30); g.textAlign = 'center'; g.fillStyle = P.fg; g.fillText('ข่าวสงคราม', SX - 230, SY - 10); g.fillText('ข่าวหยุดยิง', SX + 230, SY + 270);
        },
        text: [{ meta: 'BRENT · 18 DEC 2026', title: '$90', sub: ['ยังสูง', 'แกว่งขึ้นลงตามข่าว'] }] },
      { t0: f2, pk: 'teal', hud: hud(2),
        hero(g, t, lt, P, T) {
          const lv = lerp(0.2, 3.7 / 5, E.o3(inv(kCpi - 0.6, kCpi + 0.8, t)));
          I.thermo(g, SX, SY + 10, 520, T.c, T.c2, lv, t > kTarget ? 0.4 : null);
          if (t > kTarget) { g.font = G.F.th(700, 34); g.textAlign = 'right'; g.fillStyle = P.fg; g.fillText('เป้า Fed 2%', SX - 215, SY + 4 + 12); }
          I.priceTag(g, SX - 220, SY - 130, 150, T.c, P.t[1]);
        },
        text: [{ meta: hud(2), title: 'เงินเฟ้อ', sub: ['น้ำมันแพง', 'ของหลายอย่างก็แพงตาม'] },
          { at: kCpi, meta: 'CPI · NOV 2026', title: '3.7%', sub: ['เงินเฟ้อ พ.ย.', 'สูงกว่าเป้า 2% ของ Fed มาก'] }] },
      { t0: f3, pk: 'navy', hud: hud(3),
        hero(g, t, lt, P, T) {
          I.bank(g, SX - 90, SY + 40, 360, T.c, T.c2, true);
          [[kSep, 'ก.ย.'], [kDecHike, 'ธ.ค.']].forEach(([at, lab], i) => {
            const p = E.oBack(inv(at, at + 0.5, t), 2); if (p <= 0) return;
            const x = SX + 170 + i * 0, y = SY + 60 - i * 170;
            G.disc(g, x, y, 62 * p, G.CREAM); I.arrow(g, x, y, 70 * p, P.t[0], true);
            g.font = G.F.th(700, 32); g.textAlign = 'left'; g.fillStyle = P.fg; g.fillText(lab, x + 80, y + 12);
          });
        },
        text: [{ meta: hud(3), title: 'ดอกเบี้ย', sub: ['Fed ขึ้นดอกเบี้ย', 'เพื่อสู้เงินเฟ้อ'] },
          { at: k425, meta: 'FED · DEC 2026', title: '4.25%', sub: ['เพดานดอกเบี้ย Fed', 'ขึ้น ก.ย. และ ธ.ค.'] }] },
      { t0: kBond, pk: 'navy', hud: hud(3),
        hero(g, t, lt, P, T) { I.bond(g, SX, SY, 420, T.c, T.c2); },
        text: [{ meta: 'US 10Y', title: '4.9%', sub: ['ผลตอบแทนพันธบัตร', 'รัฐบาล 10 ปี'], tag: 'หุ้นแพง น่าสนใจน้อยลง', tagAt: K('หุ้นที่ราคาแพง') }] },
      { t0: f4, pk: 'violet', hud: hud(4),
        hero(g, t, lt, P, T) {
          I.rack(g, SX - 60, SY + 40, 420, T.c, T.c2, lt);
          for (let i = 0; i < 5; i++) { const ph = (lt * 0.8 + i / 5) % 1; I.coin(g, SX - 60 + (i - 2) * 50, SY - 330 + ph * 170, 22, G.CREAM, P.t[1]); }
          const q = E.oBack(inv(kPay, kPay + 0.5, t), 2); if (q > 0) { G.disc(g, SX + 200, SY - 150, 90 * q, G.CREAM); I.qmark(g, SX + 200, SY - 150, 130 * q, P.t[1]); }
        },
        text: [{ meta: hud(4), title: 'AI', px: 260, sub: ['เทคยักษ์ใหญ่ทุ่มเงิน', 'สร้างศูนย์ข้อมูลมหาศาล'], tag: 'เงินที่จ่ายไป จะได้คืนเมื่อไร?', tagAt: kPay }] },
      { t0: kNv, pk: 'violet', hud: 'NVDA · 10 DEC 2026',
        hero(g, t, lt, P, T) {
          [[K('หาเงินทุน', kNv), 'เงินทุน', (x, y) => I.coin(g, x, y, 66, T.c, P.t[1])], [K('ที่ดิน', kNv), 'ที่ดิน', (x, y) => I.plot(g, x, y + 14, 170, T.c, P.t[1])], [K('ไฟฟ้า', kNv), 'ไฟฟ้า', (x, y) => I.bolt(g, x + 6, y - 74, 148, T.c)]]
            .forEach(([at, lab, f], i) => {
              const p = E.oBack(inv(at, at + 0.5, t), 2); if (p <= 0) return;
              const x = SX - 215 + i * 215, y = SY - 40;
              g.save(); g.translate(x, y); g.scale(p, p); g.translate(-x, -y); f(x, y); g.restore();
              g.font = G.F.th(700, 38); g.textAlign = 'center'; g.fillStyle = P.fg; g.fillText(lab, x, y + 140);
              I.warn(g, x + 66, y - 86, 72 * p, '#ec6a55', G.CREAM);
            });
          G.badge(g, SX, SY + 220, 56, false, inv(kNvDrop, kNvDrop + 0.4, t));
        },
        text: [{ meta: 'NVDA · 10 DEC', title: '10 ธ.ค.', sub: ['Nvidia เตือนว่าพันธมิตร', 'หาเงินทุน ที่ดิน ไฟฟ้ายากขึ้น'] },
          { at: kNvDrop, meta: 'NVDA · 10 DEC', title: '−5.5%', sub: ['หุ้น Nvidia ร่วงในวันเดียว'], tag: 'ทั้งตลาดลงเกือบ 3% ในวันเดียว', tagAt: K('ทั้งตลาดลงเกือบ') }] },
      { t0: f5, pk: 'sky', hud: hud(5),
        hero(g, t, lt, P, T) {
          const m = E.io3(inv(kMoveTo, kMoveTo + 0.8, t));
          if (m < 1) { g.save(); g.globalAlpha = 1 - m;
            I.scale(g, SX, SY + 10, 500, T.c, T.c2, E.oBack(inv(0.3, 1.4, lt), 1.4), (x, y) => I.coins(g, x, y - 4, 110, 2, P.t[0], T.c2), (x, y) => I.priceTag(g, x, y - 34, 120, P.t[0], T.c2, -0.2));
            g.font = G.F.th(700, 32); g.textAlign = 'center'; g.fillStyle = P.fg; g.fillText('กำไร', SX - 250, SY + 330); g.fillText('ราคา', SX + 250, SY + 330); g.restore(); }
          if (m > 0) [['health', 'teal'], ['staples', 'navy']].forEach(([k, pk], i) => {
            const x = SX - 140 + i * 280, y = SY, p = E.oBack(inv(kMoveTo + 0.2 * i, kMoveTo + 0.6 + 0.2 * i, t), 2);
            G.disc(g, x, y, 110 * p, PAL[pk].t[2]); I.sector(k).f(g, x, y, 130 * p, G.CREAM, PAL[pk].t[1]);
            g.font = G.F.th(700, 32); g.textAlign = 'center'; g.fillStyle = P.fg; g.fillText(I.sector(k).th, x, y + 170);
            for (let j = 0; j < 2; j++) { const ph = ((t - kMoveTo) * 0.8 + j / 2) % 1; if (t > kMoveTo) I.coin(g, x, y - 260 + ph * 140, 20 * (1 - ph * 0.5), P.t[0], P.t[4]); }
          });
        },
        text: [{ meta: hud(5), title: 'ราคา vs กำไร', sub: ['ราคาหุ้นเทค', 'วิ่งนำกำไรไปมาก'] },
          { at: kMoveTo, meta: hud(5), title: 'ย้ายไปหา', sub: ['หุ้นที่กำไรมั่นคงกว่า', 'สุขภาพ · สินค้าจำเป็น'] }] },
      { t0: kPharma, pk: 'teal', hud: 'PHARMA · OCT 2026',
        hero(g, t, lt, P, T) { I.pill(g, SX - 30, SY - 20, 420, T.c, T.c2, -0.6); I.cross(g, SX + 170, SY + 170, 120, T.c); },
        text: [{ meta: 'GILEAD · MERCK', title: '+41%', sub: ['หุ้นยา ถึงปลาย ต.ค.', 'Gilead · Merck'], tag: 'ใช้ยา ไม่ว่าเศรษฐกิจดีหรือแย่', tagAt: K('เพราะคนต้องใช้ยา') }] },
      wall({ t0: kSum, pk: 'ink', cols: 3, tile: 190, gap: 26, cy: 470, hud: 'SUMMARY',
        items: [
          { icon: I.barrel, label: 'น้ำมัน', pk: 'amber', at: K('น้ำมัน', kSum) },
          { icon: (g, x, y, s, c, c2) => I.thermo(g, x, y, s, c, c2, 0.7), label: 'เงินเฟ้อ', pk: 'teal', at: K('เงินเฟ้อ', kSum) },
          { icon: (g, x, y, s, c, c2) => I.bank(g, x, y, s, c, c2, true), label: 'ดอกเบี้ย', pk: 'navy', at: K('ดอกเบี้ย', kSum) },
          { icon: (g, x, y, s, c, c2, t) => I.rack(g, x, y, s, c, c2, t), label: 'การลงทุน AI', pk: 'violet', at: K('การลงทุน AI', kSum) },
          { icon: (g, x, y, s, c, c2) => I.scale(g, x, y, s * 0.9, c, c2, 0.4), label: 'ราคา/กำไร', pk: 'sky', at: K('ราคาเทียบกับกำไร', kSum) },
        ],
        text: [{ meta: 'FIVE FACTORS', title: '5 ปัจจัย', sub: ['ใช้อ่านตลาดได้ทุกปี', 'ไม่ใช่แค่ปีนี้'] }] }),
    ],
  };
}

// ════════ chapter 4: the cycle ════════
const WX = 1390, WY = 520, WR = 300;
const PH = [
  { th: 'ฟื้นตัว', a0: Math.PI, ico: (g, x, y, s, c, c2) => I.seedling(g, x, y, s, c, c2), secs: ['fin', 'disc'] },
  { th: 'ขยายตัว', a0: Math.PI * 1.5, ico: (g, x, y, s, c) => I.sunIcon(g, x, y, s * 0.24, c), secs: ['tech'] },
  { th: 'ปลายวัฏจักร', a0: 0, ico: (g, x, y, s, c, c2, t) => I.flame(g, x, y, s, c, c2, t), secs: ['energy', 'health', 'staples'] },
  { th: 'ถดถอย', a0: Math.PI * 0.5, ico: (g, x, y, s, c, c2, t) => I.rainCloud(g, x, y, s, c, c2, t), secs: ['staples'] },
];
function wheel(g, t, lt, P, o) {
  const grow = E.oBack(inv(0, 0.6, lt), 1.3);
  // the rim: arrows going round, clockwise
  g.save(); g.strokeStyle = rgba(P.fg, 0.45); g.lineWidth = 10; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.25 + lt * 0.08, b = a + Math.PI / 2 - 0.5, r = (WR + 44) * grow;
    g.beginPath(); g.arc(WX, WY, r, a, b); g.stroke();
    G.poly(g, [[WX + Math.cos(b + 0.06) * r, WY + Math.sin(b + 0.06) * r], [WX + Math.cos(b - 0.06) * (r - 22), WY + Math.sin(b - 0.06) * (r - 22)], [WX + Math.cos(b - 0.06) * (r + 22), WY + Math.sin(b - 0.06) * (r + 22)]], rgba(P.fg, 0.45));
  }
  g.restore();
  PH.forEach((ph, i) => {
    const on = E.oBack(inv(o.kQ[i], o.kQ[i] + 0.5, t), 1.6); if (on <= 0) return;
    const act = o.active(t) === i, bis = ph.a0 + Math.PI / 4, off = act ? 18 : 8;
    const cx = WX + Math.cos(bis) * off, cy = WY + Math.sin(bis) * off, r = WR * on * (act ? 1.04 : 1);
    g.fillStyle = act ? P.t[4] : P.t[1];
    g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, ph.a0, ph.a0 + Math.PI / 2); g.closePath(); g.fill();
    const ix = cx + Math.cos(bis) * r * 0.5, iy = cy + Math.sin(bis) * r * 0.5 - 18;
    ph.ico(g, ix, iy, 130 * on, act ? P.t[0] : P.far, act ? P.t[3] : P.t[2], t);
    g.font = G.F.th(700, 34); g.textAlign = 'center'; g.fillStyle = act ? P.t[0] : P.far; g.fillText(ph.th, ix, iy + 92);
    // sector chips just outside the rim of the active phase
    if (act && o.chips) ph.secs.forEach((k, j) => {
      const p = E.oBack(inv(o.chips[i] + j * 0.2, o.chips[i] + 0.45 + j * 0.2, t), 2); if (p <= 0) return;
      const a = bis + (j - (ph.secs.length - 1) / 2) * 0.32, x = WX + Math.cos(a) * (WR + 110), y = WY + Math.sin(a) * (WR + 110);
      G.disc(g, x, y, 50 * p, G.CREAM); I.sector(k).f(g, x, y, 60 * p, P.t[1], P.t[3]);
    });
  });
  if (o.pin != null) {
    const p = E.oBack(inv(o.pin, o.pin + 0.6, t), 2); if (p > 0) {
      const a = Math.PI / 4, x = WX + Math.cos(a) * WR * 0.86, y = WY + Math.sin(a) * WR * 0.86 - 120 * (1 - Math.min(1, p));
      G.ring(g, x, y + 46, 30 + 14 * Math.sin(lt * 4), 6, G.CREAM);
      G.disc(g, x, y - 20, 34 * p, P.t[0]); G.poly(g, [[x - 30 * p, y - 6], [x + 30 * p, y - 6], [x, y + 44 * p]], P.t[0]); G.disc(g, x, y - 20, 13 * p, G.CREAM);
    }
  }
}
function ch4({ K }) {
  const kQ = [K('ฟื้นตัว'), K('ขยายตัว'), K('ปลายวัฏจักร'), K('ถดถอย')];
  const kRec = K('ช่วงฟื้นตัว'), kExp = K('ช่วงขยายตัว'), kLate = K('ช่วงปลายวัฏจักร'), kRecess = K('ส่วนช่วงถดถอย');
  const kNow = K('ลองเอาปีนี้มาวางเทียบ'), kMatch = K('หลายสัญญาณตรงกับ');
  const kAge = K('อีกมุมหนึ่งคืออายุ'), kThis = K('ตลาดกระทิงรอบนี้เริ่ม'), kDips = K('ระหว่างทางเคยร่วง'), kBear = K('ส่วนตลาดหมี');
  const k2022 = K('ปี 2022 ก็เป็นช่วง'), kOld = K('กระทิงที่อายุมาก');
  const active = (t) => (t >= kRecess ? 3 : t >= kLate ? 2 : t >= kExp ? 1 : t >= kRec ? 0 : -1);
  return {
    name: 'วัฏจักรตลาด', hud: 'MARKET CYCLE',
    cards: [
      { t0: 0, pk: 'violet', noStage: true, hud: 'BUSINESS CYCLE · FIDELITY',
        hero: (g, t, lt, P) => wheel(g, t, lt, P, { kQ, active, chips: [kRec, kExp, kLate, kRecess] }),
        text: [{ meta: 'FIDELITY', title: '4 ช่วง', sub: ['วัฏจักรเศรษฐกิจ', 'หมุนเป็นวงเหมือนฤดูกาล'] },
          { at: kRec, meta: 'PHASE 1', title: 'ฟื้นตัว', sub: ['การเงิน · สินค้าฟุ่มเฟือย', 'มักนำ'] },
          { at: kExp, meta: 'PHASE 2', title: 'ขยายตัว', sub: ['กลุ่มเทค', 'มักโดดเด่น'] },
          { at: kLate, meta: 'PHASE 3', title: 'ปลายวัฏจักร', sub: ['เงินเฟ้อสูง ดอกเบี้ยขึ้น', 'พลังงาน · สุขภาพ · สินค้าจำเป็น'] },
          { at: kRecess, meta: 'PHASE 4', title: 'ถดถอย', sub: ['ตลาดลดลงเฉลี่ยปีละ 15%', 'สินค้าจำเป็นชนะตลาดทุกครั้ง'] }] },
      { t0: kNow, pk: 'violet', noStage: true, hud: '2026 VS THE CYCLE',
        hero: (g, t, lt, P, T) => checklist(g, [
          { at: K('เงินเฟ้อ 3.7%', kNow), label: 'เงินเฟ้อ 3.7%' }, { at: K('Fed ขึ้นดอกเบี้ย', kNow), label: 'Fed ขึ้นดอกเบี้ย' },
          { at: K('พลังงานนำ', kNow), label: 'พลังงานนำ' }, { at: K('สุขภาพกับสินค้าจำเป็นแข็ง', kNow), label: 'สุขภาพ · สินค้าจำเป็นแข็ง' },
          { at: K('ส่วนเทคอ่อนแรง', kNow), label: 'เทคอ่อนแรง' }], t, P, T, { x: 1040, y0: 230, dy: 118 }),
        text: [{ meta: '2026', title: 'ปีนี้', sub: ['เอามาวางเทียบ', 'กับวัฏจักร'] }] },
      { t0: kMatch, pk: 'violet', noStage: true, tr: 'quarter', hud: 'WE ARE HERE',
        hero: (g, t, lt, P) => wheel(g, t, lt, P, { kQ: [0, 0, 0, 0].map(() => kMatch - 1), active: () => 2, pin: kMatch + 0.6 }),
        text: [{ meta: 'LATE CYCLE', title: 'ปลายวัฏจักร', sub: ['ไม่ได้แปลว่าพรุ่งนี้ถดถอย', 'แต่น่าจะอยู่ช่วงท้ายของรอบ'] }] },
      { t0: kAge, pk: 'violet', noStage: true, hud: 'BULL MARKETS SINCE 1928',
        hero(g, t, lt, P, T) {
          const x0 = 1010, u = 168;
          [[2.7, 'เฉลี่ย', K('ยาวเฉลี่ยราว 2.7 ปี', kAge), P.t[4], 360], [4.2, 'รอบนี้', kThis, G.CREAM, 640]].forEach(([v, lab, at, col, y]) => {
            const p = E.o3(inv(at, at + 1.6, t)); if (t < at - 0.6) return;
            g.font = G.F.th(700, 34); g.textAlign = 'left'; g.fillStyle = P.fg; g.fillText(lab, x0, y - 70);
            G.rrect(g, x0, y - 40, u * 4.4, 80, 40, rgba(P.fg, 0.14));
            G.rrect(g, x0, y - 40, Math.max(80, u * v * p), 80, 40, col);
            g.font = G.F.th(900, 44); g.fillStyle = P.t[0]; g.textAlign = 'right'; g.fillText(G.fmtNum(v * p, 1) + ' ปี', x0 + Math.max(80, u * v * p) - 26, y + 16);
            if (lab === 'รอบนี้') I.bull(g, x0 + Math.max(80, u * v * p) + 70, y - 6, 120 * E.oBack(inv(at + 1.2, at + 1.7, t), 2), G.CREAM, P.t[1]);
          });
        },
        text: [{ meta: 'SINCE 1928', title: '2.7 ปี', sub: ['ตลาดกระทิงยาวเฉลี่ย', 'ตั้งแต่ปี 1928'], tag: 'ขึ้นเฉลี่ย 112%', tagAt: K('ขึ้นเฉลี่ย 112%', kAge) },
          { at: kThis, meta: 'SINCE 12 OCT 2022', title: '4.2 ปี', sub: ['กระทิงรอบนี้ ยาวกว่าค่าเฉลี่ย', 'เริ่ม 12 ต.ค. 2022'] }] },
      { t0: kDips, pk: 'violet', hud: 'PULLBACKS IN THIS BULL',
        hero: (g, t, lt, P) => gauge(g, t, P, { kBand: kDips, kBear: kDips, marks: [{ v: 18.9, label: '2025 −18.9%', at: K('18.9%', kDips) }, { v: 11.8, label: '2026 −11.8%', at: K('11.8%', kDips) }] }),
        text: [{ meta: 'STILL THE SAME BULL', title: 'ไม่ถึง 20%', sub: ['เคยร่วงแต่ยังไม่ถึง 20%', 'จึงยังเป็นกระทิงรอบเดิม'] }] },
      { t0: kBear, pk: 'navy', hud: 'BEAR MARKETS · AVERAGE',
        hero(g, t, lt, P, T) { I.bear(g, SX, SY, 440, T.c, T.c2); },
        text: [{ meta: 'BEAR MARKET', title: 'ทุก 3.5 ปี', sub: ['ตลาดหมีมาเฉลี่ย'] },
          { at: K('ลงเฉลี่ย 35%', kBear), meta: 'BEAR MARKET', title: '−35%', sub: ['ลงเฉลี่ย'] },
          { at: K('289 วัน', kBear), meta: 'BEAR MARKET', title: '289 วัน', sub: ['ยาวเฉลี่ย', 'สั้นกว่าตลาดกระทิงมาก'] }] },
      split({ t0: k2022, seed: 41, hud: '2022 · INFLATION YEAR',
        L: { pk: 'amber', at: K('กลุ่มพลังงานบวก 65%', k2022), title: '+65%', sub: 'พลังงาน ปี 2022', hero: (g, x, y, s, P, T) => I.barrel(g, x, y, s * 0.95, T.c, T.c2) },
        R: { pk: 'violet', at: K('กลุ่มเทคติดลบ 28%', k2022), title: '−28%', sub: 'เทค ปี 2022', hero: (g, x, y, s, P, T) => I.chipIcon(g, x, y, s * 0.95, T.c, T.c2) } }),
      { t0: kOld, pk: 'violet', hud: 'BE READY',
        hero(g, t, lt, P, T) { I.bull(g, SX, SY - 10, 460, T.c, T.c2); I.hourglass(g, SX + 230, SY + 190, 150, T.c, P.t[1], (lt * 0.15) % 1); },
        text: [{ meta: 'OLD BULL', title: 'เตรียมพร้อม', sub: ['กระทิงอายุมาก ไม่ได้แปลว่าต้องจบเร็ว', 'เตรียมใจ · เตรียมพอร์ต'] }] },
    ],
  };
}

// ════════ chapter 5: looking at 2027 ════════
function ch5({ K }) {
  const kFed = K('Fed คาดว่าเศรษฐกิจ'), kJob = K('อัตราว่างงาน', kFed), kInf = K('Fed คาดว่าเงินเฟ้อ'), kInf24 = K('เหลือราว 2.4%');
  const kRate = K('แต่ดอกเบี้ยอาจยังไม่ลง'), k46 = K('4.6%', kRate), k41 = K('4.1%', kRate);
  const kStrat = K('ส่วนนักกลยุทธ์'), k8550 = K('8,550'), kEps = K('เหตุผลหลักคือกำไร');
  const kSplit = K('แต่ความเห็นยังต่างกัน'), kJpm = K('JPMorgan'), kDb = K('Deutsche Bank'), kGap = K('เป้าสูงสุดกับต่ำสุด');
  const kSchwab = K('ในมุมรายกลุ่ม'), kRisk = K('ความเสี่ยงที่ต้องจับตา');
  return {
    name: 'มองไปปี 2027', hud: 'OUTLOOK 2027',
    cards: [
      { t0: 0, pk: 'navy', hud: 'OUTLOOK 2027',
        hero(g, t, lt, P, T) { I.binoculars(g, SX, SY + 20, 440, T.c, T.c2); },
        text: [{ meta: 'OUTLOOK', title: '2027', px: 250, sub: ['ไม่มีใครรู้อนาคตแน่นอน', 'แต่ดูได้ว่ามืออาชีพคาดไว้อย่างไร'], tag: 'เริ่มจาก Fed', tagAt: K('เริ่มจาก Fed') }] },
      { t0: kFed, pk: 'navy', hud: 'FED PROJECTIONS · DEC 2026',
        hero(g, t, lt, P, T) { I.bank(g, SX, SY + 20, 440, T.c, T.c2, true); },
        text: [{ meta: 'GDP 2027 (FED)', title: '+2.5%', sub: ['เศรษฐกิจปี 2027 ยังโต', 'ไม่ใช่ภาวะถดถอย'] },
          { at: kJob, meta: 'UNEMPLOYMENT 2027 (FED)', title: '4.2%', sub: ['อัตราว่างงาน (คาด)'] }] },
      { t0: kInf, pk: 'teal', hud: 'FED PROJECTIONS · DEC 2026',
        hero(g, t, lt, P, T) { I.thermo(g, SX, SY + 10, 520, T.c, T.c2, lerp(3.7 / 5, 2.4 / 5, E.io3(inv(kInf24 - 0.4, kInf24 + 1.2, t))), 0.4); g.font = G.F.th(700, 34); g.textAlign = 'right'; g.fillStyle = P.fg; g.fillText('เป้า 2%', SX - 215, SY + 16); I.arrow(g, SX + 200, SY, 150 * E.oBack(inv(kInf24, kInf24 + 0.5, t), 2), G.CREAM, false); },
        text: [{ meta: 'INFLATION', title: '3.7%', sub: ['เงินเฟ้อปีนี้'] },
          { at: kInf24, meta: 'INFLATION 2027 (FED)', title: '2.4%', sub: ['เงินเฟ้อปี 2027 (คาด)', 'ค่อยๆ ลดลง'] }] },
      { t0: kRate, pk: 'navy', hud: 'FED DOT PLOT · MEDIAN',
        hero(g, t, lt, P, T) { vbars(g, t, [{ v: 4.1, val: '4.1%', label: 'สิ้นปีนี้', at: kRate + 0.6 }, { v: 4.6, val: '4.6%', label: 'สิ้นปี 2027', at: k46 }], P, T, { vmax: 5, maxH: 380, w: 130, gap: 90 }); },
        text: [{ meta: 'FED FUNDS RATE', title: 'ยังไม่ลง?', sub: ['ดอกเบี้ยอาจยังไม่ลง'] },
          { at: k46, meta: 'END 2027 (MEDIAN)', title: '4.6%', sub: ['ดอกเบี้ยสิ้นปี 2027', 'สูงกว่าสิ้นปีนี้ที่ราว 4.1%'] }] },
      { t0: kStrat, pk: 'navy', noStage: true, hud: 'S&P 500 TARGETS · END 2027',
        hero(g, t, lt, P, T) {
          iso(g, { n: 13, cols: 5, x0: 1090, y0: 270, step: 165, size: 130, at: kStrat + 0.3, stagger: 0.08, state: () => 1,
            draw: (g2, x, y, s) => I.target(g2, x, y, s, G.CREAM, P.t[1], 1) }, t, P, T);
        },
        text: [{ meta: '13 STRATEGISTS', title: '13 แห่ง', sub: ['นักกลยุทธ์', 'สถาบันการเงินใหญ่'] },
          { at: k8550, meta: 'MEDIAN TARGET · END 2027', title: cnt(k8550, 8550, 0, { from: 7301 }), fit: '8,550', sub: ['ค่ากลางเป้า S&P 500', 'สิ้นปี 2027'], tag: 'ขึ้นอีกราว 17% จากตอนนี้', tagAt: K('ขึ้นอีกราว 17%') }] },
      { t0: kEps, pk: 'amber', hud: 'EPS GROWTH',
        hero(g, t, lt, P, T) { vbars(g, t, [{ v: 34, val: '34%', label: 'ปีนี้', at: kEps + 0.3 }, { v: 16, val: '16%', label: 'ปีหน้า', at: K('16%', kEps) }], P, T, { vmax: 40, maxH: 380, w: 130, gap: 90 }); },
        text: [{ meta: 'EARNINGS 2027', title: '+16%', sub: ['กำไรบริษัทปีหน้า (คาด)', 'ช้าลงจาก 34% ปีนี้'] }] },
      split({ t0: kSplit, seed: 45, hud: 'TARGETS DISAGREE',
        L: { pk: 'navy', at: kJpm, title: '7,700', sub: ['JPMorgan', 'ลดจาก 8,200'], hero: (g, x, y, s, P, T) => I.target(g, x, y, s * 1.1, T.c, T.c2, 1) },
        R: { pk: 'teal', at: kDb, title: '9,000', sub: ['Deutsche Bank', 'สูงสุด'], hero: (g, x, y, s, P, T) => I.target(g, x, y, s * 1.1, T.c, T.c2, 1) } }),
      { t0: kGap, pk: 'navy', noStage: true, hud: 'HIGH VS LOW TARGET',
        hero(g, t, lt, P, T) {
          const x0 = 1000, x1 = 1790, X = (v) => lerp(x0, x1, (v - 7500) / 1700), y = 600;
          G.seg(g, [x0, y], [x1, y], 8, rgba(P.fg, 0.4));
          for (const v of [7500, 8000, 8500, 9000]) { G.seg(g, [X(v), y - 14], [X(v), y + 14], 5, rgba(P.fg, 0.6)); g.font = G.F.mono(30); g.textAlign = 'center'; g.fillStyle = rgba(P.fg, 0.8); g.fillText(G.fmtNum(v), X(v), y + 52); }
          const p = E.io3(inv(0.3, 1.4, lt));
          G.rrect(g, X(7700), y - 150, (X(9000) - X(7700)) * p, 30, 15, G.CREAM);
          for (const [v, lab] of [[7700, 'JPMorgan'], [9000, 'Deutsche Bank']]) { I.flagPeak(g, X(v), y - 78, 120, G.CREAM, P.t[3], 1); g.font = G.F.th(700, 34); g.fillStyle = P.fg; g.fillText(lab, X(v), y + 110); }
          g.font = G.F.th(900, 76); g.fillStyle = G.CREAM; g.fillText('1,300', (X(7700) + X(9000)) / 2, y - 190);
        },
        text: [{ meta: 'SPREAD', title: '1,300 จุด', sub: ['เป้าสูงสุดกับต่ำสุดห่างกัน', 'มืออาชีพก็ยังเห็นไม่ตรงกัน'], tag: 'เป้าเปลี่ยนได้ตลอด', tagAt: K('เป้าพวกนี้เปลี่ยนได้ตลอด') }] },
      { t0: kSchwab, pk: 'teal', hud: 'SECTOR VIEW · SCHWAB',
        hero(g, t, lt, P, T) { I.pill(g, SX - 20, SY + 10, 420, T.c, T.c2, -0.6); I.star(g, SX + 190, SY - 180, 80 * E.oBack(inv(0.4, 0.9, lt), 2), PAL.amber.t[2]); },
        text: [{ meta: 'HEALTH CARE · 2027 EPS', title: '+22.4%', sub: ['กำไรกลุ่มสุขภาพปี 2027 (คาด)', 'Schwab ชอบที่สุด'], tag: 'ตลาดรวม +16.4%', tagAt: K('มากกว่าตลาด', kSchwab) }] },
      wall({ t0: kRisk, pk: 'ink', cols: 3, tile: 200, gap: 30, cy: 470, hud: 'RISKS TO WATCH',
        items: [
          { icon: I.barrel, label: 'น้ำมันจากสงคราม', pk: 'amber', at: K('ราคาน้ำมันจากสงคราม'), warn: true },
          { icon: (g, x, y, s, c, c2) => I.thermo(g, x, y, s, c, c2, 0.75), label: 'เงินเฟ้อไม่ลง', pk: 'teal', at: K('เงินเฟ้อที่อาจไม่ลง'), warn: true },
          { icon: (g, x, y, s, c, c2, t) => I.rack(g, x, y, s, c, c2, t), label: 'AI ยังไม่ทำกำไร', pk: 'violet', at: K('การลงทุน AI ที่อาจ'), warn: true },
        ], lpx: 28,
        text: [{ meta: 'RISKS', title: '3 ความเสี่ยง', sub: ['ที่ต้องจับตา'] }] }),
    ],
  };
}

// ════════ chapter 6: lessons for the long run ════════
function ch6({ K }) {
  const k14 = K('ร่วงระหว่างปีราว'), k46 = K('46 ปี'), k35 = K('จบบวกถึง 35 ปี'), kThisYr = K('ปีนี้ก็เป็นแบบนั้น');
  const k2 = K('ข้อสอง'), kHalf = K('ผลตอบแทนจะหายไป'), kNear = K('เพราะวันที่ดีที่สุด');
  const k3 = K('ข้อสาม'), kOnlyTech = K('ใครถือแต่หุ้นเทค'), kMixed = K('ใครมีพลังงาน'), kIndex = K('วิธีง่ายที่สุด'), kFund = K('กองทุนดัชนี');
  const k4 = K('ข้อสี่'), kAlarm = K('ไม่ใช่นาฬิกาปลุก'), k5 = K('ข้อห้า');
  const kIf = K('ถ้าเงินเฟ้อลดลง'), kBut = K('แต่ถ้าน้ำมันพุ่งอีก'), kLast = K('ข้อสุดท้าย'), kBull = K('แต่ตลาดกระทิงขึ้นเฉลี่ย'), kEnd = K('คนที่อยู่ในตลาดได้นาน');
  const DOWN = new Set([3, 9, 14, 20, 23, 27, 31, 36, 39, 42, 44]);   // 11 of 46 years end lower (placement is illustrative)
  return {
    name: 'ลงทุนระยะยาว', hud: 'LONG-TERM LESSONS',
    cards: [
      { t0: 0, pk: 'ink', hud: 'LESSON 1 / 6',
        hero(g, t, lt, P, T) {
          const m = E.io3(inv(k46 - 0.3, k46 + 0.4, t));
          if (m < 1) { g.save(); g.globalAlpha = 1 - m; I.waves(g, SX, SY + 70, 560, 200, rgba(G.CREAM, 0.5), lt, 3); I.boat(g, SX, SY + 40, 300, G.CREAM, P.accent, lt); g.restore(); }
          if (m > 0) iso(g, { n: 46, cols: 8, x0: SX - 3.5 * 78, y0: SY - 2.5 * 78 - 10, step: 78, size: 62, at: k46, stagger: 0.02, state: (i) => (DOWN.has(i) ? 2 : t >= k35 ? 1 : 0),
            draw: (g2, x, y, s, st) => { G.disc(g2, x, y, s * 0.5, st === 1 ? P.accent : st === 2 ? P.t[4] : P.t[3]); I.arrow(g2, x, y, s * 0.5, st === 1 ? P.t[0] : G.CREAM, st !== 2); } }, t, P, T);
        },
        text: [{ meta: 'LESSON 1', title: 'ผันผวน', sub: ['เป็นเรื่องปกติ'] },
          { at: k14, meta: 'AVERAGE INTRA-YEAR DROP', title: '−14%', sub: ['ร่วงระหว่างปี', 'โดยเฉลี่ย'] },
          { at: k46, meta: 'LAST 46 YEARS', title: '35 ปี', sub: ['จาก 46 ปีหลังสุด', 'ทั้งปีจบบวก'] }] },
      { t0: kThisYr, pk: 'teal', hud: 'LESSON 1 / 6',
        hero(g, t, lt, P, T) {
          const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([SX - 300 + u * 600, SY + 60 + Math.sin(u * Math.PI * 4 - 0.5) * 70 * (u < 0.85 ? 1 : 0.4) - u * 90]); }
          G.path(g, pts, 14, rgba(G.CREAM, 0.6), E.o3(inv(0, 1.2, lt)));
          const u = E.io(inv(0.4, 4.5, lt)), k = Math.min(59, Math.floor(u * 60));
          I.boat(g, pts[k][0], pts[k][1] - 10, 140, G.CREAM, P.t[0], lt);
        },
        text: [{ meta: '2026', title: '+7%', sub: ['ร่วงเกิน 10% สองรอบ', 'แต่ทั้งปียังบวก'] }] },
      { t0: k2, pk: 'amber', hud: 'LESSON 2 / 6',
        hero(g, t, lt, P, T) {
          const kc = K('10 วันที่ดีที่สุด', k2), gone = [2, 5, 9, 11, 15, 18, 20, 23, 26, 28].filter((_, i) => t > kc + i * 0.12);
          I.calendar(g, SX, SY + 10, 460, T.c, P.t[4] === T.disc ? P.t[3] : T.c2, gone);
        },
        text: [{ meta: 'LESSON 2', title: 'อย่าหนีตลาด', sub: ['ทุกครั้งที่กลัว'] },
          { at: kHalf, meta: 'MISS THE 10 BEST DAYS · 30 YRS', title: 'ครึ่งหนึ่ง', sub: ['ผลตอบแทนที่หายไป', 'ถ้าพลาด 10 วันที่ดีที่สุด'] }] },
      { t0: kNear, pk: 'amber', noStage: false, hud: 'LESSON 2 / 6',
        hero(g, t, lt, P, T) {
          const vals = [0.2, -0.3, 0.25, -0.15, -1, 1, 0.3, -0.2, 0.15], base = SY + 20, bw = 46;
          vals.forEach((v, i) => {
            const p = E.oExp(inv(0.2 + i * 0.07, 0.7 + i * 0.07, lt)), x = SX - 4 * 62 + i * 62 - bw / 2, h = Math.abs(v) * 220 * p;
            G.rrect(g, x, v > 0 ? base - h : base, bw, Math.max(4, h), 10, v === -1 ? '#ec6a55' : v === 1 ? '#3fbf8f' : rgba(P.fg, 0.4));
          });
          G.seg(g, [SX - 290, base], [SX + 290, base], 4, P.fg);
          const b = E.o3(inv(1.2, 1.8, lt));
          if (b > 0) { G.ring(g, SX - 31, base, 150 * b, 8, P.t[0]); g.font = G.F.th(700, 30); g.textAlign = 'center'; g.fillStyle = P.fg; g.fillText('แย่สุด · ดีสุด', SX - 31, base + 200); }
        },
        text: [{ meta: 'BEST & WORST DAYS', title: 'อยู่ใกล้กัน', sub: ['วันดีที่สุด มักอยู่ใกล้วันแย่ที่สุด', 'ขายตอนกลัว จึงพลาดตอนเด้ง'] }] },
      { t0: k3, pk: 'teal', hud: 'LESSON 3 / 6',
        hero(g, t, lt, P, T) {
          const only = t >= kOnlyTech && t < kMixed, mixed = E.oBack(inv(kMixed, kMixed + 0.8, t), 2);
          I.basket(g, SX, SY + 110, 400, T.c, T.c2, 0);
          const balls = [['violet', -110, 0], ['violet', -20, -30], ['violet', 80, 5], ['amber', -70, -90], ['teal', 30, -110], ['navy', 120, -70]];
          balls.forEach(([pk, dx, dy], i) => {
            const show = i < 3 ? (t >= kOnlyTech ? 1 : 0) : mixed; if (show <= 0) return;
            G.disc(g, SX + dx, SY + 40 + dy - (only ? Math.abs(Math.sin(lt * 3)) * 6 : 0), 52 * Math.min(1, show), PAL[pk].t[i < 3 ? 1 : 3]);
          });
        },
        text: [{ meta: 'LESSON 3', title: 'กระจาย', sub: ['ลงทุนหลายกลุ่ม'] },
          { at: kMixed, meta: 'LESSON 3', title: 'นิ่งกว่า', sub: ['มีพลังงาน สุขภาพ สินค้าจำเป็นปน', 'พอร์ตจะนิ่งกว่า'] }] },
      { ...wall({ t0: kIndex, pk: 'teal', cols: 4, tile: 150, gap: 20, lpx: 24, cy: 470,
          items: I.SECTORS.map((q, i) => ({ ...sectorTile(q.key), at: kFund + 0.4 + i * 0.12 })),
          text: [{ meta: 'INDEX FUND', title: 'กองทุนดัชนี', sub: ['ถือทั้งตลาด มีครบทุกกลุ่ม', 'ไม่ต้องเดาว่ากลุ่มไหนชนะ'] }] }), hud: 'LESSON 3 / 6' },
      split({ t0: k4, seed: 51, hud: 'LESSON 4 / 6',
        L: { pk: 'teal', title: 'แผนที่', sub: ['รู้ว่าอยู่ช่วงไหน', 'ปรับสัดส่วนเล็กน้อย'], hero: (g, x, y, s, P, T, hl) => { I.mapIcon(g, x, y, s, T.c, T.c2); I.check(g, x + s * 0.5, y + s * 0.42, s * 0.5, G.CREAM, inv(0.4, 0.9, hl)); } },
        R: { pk: 'ink', at: kAlarm, title: 'นาฬิกาปลุก', sub: ['ไม่ใช่ขายหมด', 'หรือซื้อหมด'], hero: (g, x, y, s, P, T, hl) => { I.alarm(g, x, y, s, T.c, P.t[1], hl); I.xmark(g, x + s * 0.48, y + s * 0.42, s * 0.42, '#ec6a55', inv(0.4, 1.0, hl)); } } }),
      wall({ t0: k5, pk: 'ink', cols: 3, tile: 190, gap: 26, cy: 470, hud: 'LESSON 5 / 6',
        items: [
          { icon: I.barrel, label: 'ราคาน้ำมัน', pk: 'amber', at: K('ราคาน้ำมัน', k5) },
          { icon: (g, x, y, s, c, c2) => I.thermo(g, x, y, s, c, c2, 0.7), label: 'เงินเฟ้อ', pk: 'teal', at: K('เงินเฟ้อ', k5) },
          { icon: (g, x, y, s, c, c2) => I.bank(g, x, y, s, c, c2, true), label: 'ดอกเบี้ย Fed', pk: 'navy', at: K('ดอกเบี้ย Fed', k5) },
          { icon: (g, x, y, s, c, c2) => I.coins(g, x, y + s * 0.45, s, 5, c, c2), label: 'กำไรบริษัท', pk: 'violet', at: K('กำไรบริษัท', k5) },
          { icon: (g, x, y, s, c, c2) => I.scale(g, x, y, s * 0.9, c, c2, 0.4), label: 'ราคา/กำไร', pk: 'sky', at: K('ราคาหุ้นเทียบกับกำไร', k5) },
        ],
        text: [{ meta: 'LESSON 5', title: 'ติดตาม', sub: ['ห้าปัจจัยเดิม', 'เป็นประจำ'] }] }),
      split({ t0: kIf, seed: 55, hud: 'TWO PATHS',
        L: { pk: 'teal', title: 'มีลุ้น', sub: ['เงินเฟ้อลดตามที่ Fed คาด', 'และกำไรยังโต'], hero: (g, x, y, s, P, T) => { I.thermo(g, x - 60, y, s * 0.9, T.c, T.c2, 0.35); I.coins(g, x + 90, y + s * 0.4, s * 0.8, 5, T.c, T.c2); } },
        R: { pk: 'amber', at: kBut, title: 'ระวัง', sub: ['น้ำมันพุ่งอีก', 'เงินเฟ้อไม่ลง'], hero: (g, x, y, s, P, T) => { I.barrel(g, x - 50, y + 10, s * 0.85, T.c, T.c2); I.warn(g, x + 110, y - 90, s * 0.45, P.t[0], P.t[4]); } } }),
      split({ t0: kLast, seed: 59, hud: 'LESSON 6 / 6',
        L: { pk: 'navy', title: '−35%', sub: ['ตลาดหมี ลงเฉลี่ย', 'ฟังน่ากลัว'], hero: (g, x, y, s, P, T) => I.bear(g, x, y, s * 1.1, T.c, T.c2) },
        R: { pk: 'teal', at: kBull, title: '+112%', sub: ['ตลาดกระทิง ขึ้นเฉลี่ย', 'และยาวกว่ามาก'], hero: (g, x, y, s, P, T) => I.bull(g, x, y, s * 1.1, T.c, T.c2) } }),
      { t0: kEnd, pk: 'ink', tr: 'quarter', hud: 'THE END',
        draw(g, t, lt, P, T, c) {
          g.fillStyle = P.t[2]; g.fillRect(0, 0, W, H);
          const pat = G.pattern('ink', 61, { spread: 0.45, density: 0.44 });
          G.drawPattern(g, pat, (j) => { const stop = E.o3(inv(1.2 + j * 0.35, 2.2 + j * 0.35, lt)); return (j % 2 ? 1 : -1) * Math.min(lt, 1.2 + j * 0.35 + (1 - stop)) * 22; });
          G.stageDisc(g, SX, SY, STAGE.r, T.disc, lt, inv(0, 0.45, lt));
          I.bull(g, SX - 40, SY - 30, 420, G.CREAM, P.t[3]);
          I.hourglass(g, SX + 200, SY + 180, 160, P.accent, P.t[1], E.io(inv(0.5, 6, lt)));
          textBlock(g, t, c.text, P);
        },
        text: [{ meta: 'TIME IN THE MARKET', title: 'อยู่ให้นาน', sub: ['คนที่อยู่ในตลาดได้นาน', 'คือคนที่ได้เปรียบ'] }] },
    ],
  };
}

export const CHAPTERS = { 1: ch1, 2: ch2, 3: ch3, 4: ch4, 5: ch5, 6: ch6 };
