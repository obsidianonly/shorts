// The six chapters: camera keys, timed marks and readings. Every time comes from K(say): the moment the narrator
// starts the phrase that introduces the beat. Every number printed as a reading comes from data.json via N(fact, i).
import { P, PLACES, W, H, AMBER, WHITE, BLUE, line, reticle, label, reading, panel, prog, ease, easeOut, clamp, halo } from './film.js';

export const PLATES_FOR = {
  1: { plates: ['usa', 'dc_wide', 'dc_region', 'dc_city', 'dc_detail'], colour: ['usa'] },
  2: { plates: ['usa', 'phx_wide', 'phx_region', 'phx_city', 'phx_detail'], colour: [] },
  3: { plates: ['usa', 'sv_wide', 'sv_region', 'sv_city', 'sv_detail'], colour: [] },
  4: { plates: ['usa', 'ny_wide', 'ny_region', 'ny_city', 'ny_detail', 'sv_wide', 'sv_region', 'sv_city'], colour: [] },
  5: { plates: ['usa'], colour: ['usa'] },
  6: { plates: ['usa', 'dc_wide', 'dc_region', 'dc_city'], colour: ['usa'] },
};
const CLAIM = '#8FB8F0';           // the claim hue (what was said / a model), never used for anything measured
const KM = { usa: 5200, region: 110, city: 6, detail: 1.15 };

// ---- small builders ----
function kit(DUR) {
  const keys = [], marks = [];
  const at = (t, place, km, o = {}) => { const [lon, lat] = Array.isArray(place) ? place : PLACES[place]; keys.push({ t, lon, lat, km, ...o }); };
  const mark = (t0, t1, draw) => marks.push({ t0, t1, draw });
  const rd = (t0, t1, label_, value, o = {}) => mark(t0, t1, (g, t) => reading(g, t, { t0, t1, label: label_, value, ...o }));
  const chart = (cfg) => mark(cfg.t0, cfg.t1, (g, t) => panel(g, t, cfg));
  // a ground label that holds between t0 and t1 (fades out over 0.4 s)
  const lab = (t0, t1, place, text, o = {}) => mark(t0, t1, (g, t) => {
    const a = t1 ? 1 - prog(t, t1, .4) : 1; if (a <= 0) return;
    const [x, y] = P(...(Array.isArray(place) ? place : PLACES[place]));
    g.save(); g.globalAlpha = a; label(g, x + (o.ox || 0), y + (o.oy || 0), text, prog(t, t0, .9), o); g.restore();
  });
  const lock = (t0, t1, place, r = 70, o = {}) => mark(t0, t1, (g, t) => {
    const a = t1 ? 1 - prog(t, t1, .4) : 1; if (a <= 0) return;
    const [x, y] = P(...(Array.isArray(place) ? place : PLACES[place]));
    g.save(); g.globalAlpha = a; reticle(g, x + (o.ox || 0), y + (o.oy || 0), r, prog(t, t0, .45), o.col); g.restore();
  });
  // the domino path: a ticked range line from one place to the next, its tip chased by a reticle
  const range = (t0, t1, from, to, d = 3.2, o = {}) => mark(t0, t1, (g, t) => {
    const a = t1 ? 1 - prog(t, t1, .5) : 1; if (a <= 0) return;
    let p = ease(prog(t, t0, d)); if (o.back) p = 1 - ease(prog(t, o.back, 2.4)); if (o.max) p = Math.min(p, o.max);
    const A = P(...PLACES[from]), B = P(...PLACES[to]);
    g.save(); g.globalAlpha = a;
    const tip = line(g, [A, B], p, 2.6, WHITE);
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.floor(L * p / 26);
    const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
    for (let k = 1; k <= n; k++) { const x = A[0] + ux * k * 26, y = A[1] + uy * k * 26, l = k % 5 ? 6 : 12; line(g, [[x - uy * l, y + ux * l], [x + uy * l, y - ux * l]], 1, 1.3); }
    if (tip && p < 1 && p > 0) reticle(g, tip[0], tip[1], 18, 1);
    g.restore();
  });
  // a stack of numbered checklist lines (ch6)
  return { keys, marks, at, mark, rd, chart, lab, lock, range };
}
const fade = (pts) => t => { let v = pts[0][1]; for (let i = 1; i < pts.length; i++) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; if (t >= t0) v = t >= t1 ? b : a + (b - a) * ease((t - t0) / (t1 - t0)); } return v; };
const dates = (list) => t => { let d = null; for (const [tt, s] of list) if (t >= tt) d = s; return d; };
const txt = (g, s, x, y, size, col = WHITE, w = 500, align = 'left', a = 1) => {
  g.save(); g.globalAlpha = a; g.font = `${w} ${size}px 'Mitr'`; g.textAlign = align; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(3,5,7,.8)'; g.lineWidth = 7; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); g.restore();
};
const dimRect = (g, a) => { g.fillStyle = `rgba(4,7,9,${.62 * a})`; g.fillRect(0, 0, W, H); };

export const CHAPTERS = {
  // ---------------------------------------------------------------- 1. what the Fed pressed
  1: ({ K, N, DUR }) => {
    const k = kit(DUR);
    const tA = K('Fed คือธนาคารกลาง'), tA1 = K('เงินเฟ้อ');
    const tB = K('เครื่องมือที่ทรงพลัง'), tB2 = K('ดอกเบี้ยนโยบาย'), tB3 = K('ต้นทางของดอกเบี้ย');
    const tC = K('พอดอกเบี้ยตัวนี้ขึ้น'), tC1 = K('ดอกเบี้ยบ้าน'), tC2 = K('ผ่อนรถ'), tC3 = K('บัตรเครดิต'), tC4 = K('บริษัทต้องจ่าย');
    const tD = K('ลองย้อนดูเส้นทาง'), tD1 = K('มีนาคม 2020'), tD2 = K('0% ถึง 0.25%');
    const tE = K('เงินที่ถูกมาก');
    const tF = K('หักพวงมาลัย'), tF1 = K('11 ครั้ง'), tF2 = K('5.25%');
    const tG = K('เงินเฟ้อเริ่มเย็นลง'), tG1 = K('3.5%');
    const tH = K('แต่ปี 2026'), tH1 = K('เดือนกันยายน'), tH2 = K('เดือนธันวาคม');
    const tI = K('ในแถลงการณ์ล่าสุด'), tI1 = K('เป้าหมาย 2%');
    const tJ = K('ทุกครั้งที่ Fed ขยับ'), tJ1 = K('คนซื้อบ้าน');
    // camera: orbit (true colour) -> dive to the Fed's block -> hold under the chart -> climb back to the continent
    k.at(0, 'usa', KM.usa); k.at(tA1 + .4, 'usa', KM.usa * .9);
    k.at(tB + 1.2, 'dc', KM.region); k.at(tB2 - .2, 'dc', KM.city); k.at(tB2 + 2.6, 'dc', KM.detail);
    k.at(tD, 'dc', KM.detail * .9); k.at(tI, 'dc', KM.detail * .8); k.at(tJ - .2, 'dc', KM.detail * .78);
    k.at(tJ + 4.5, [-90, 37.5], KM.usa * .95); k.at(DUR, [-90, 37.5], KM.usa * .9);
    k.lock(tA + .8, tB + 1.4, 'dc', 34);
    k.lab(tA + 1.2, tB + 1.4, 'dc', 'วอชิงตัน ดี.ซี.', { dx: 80, dy: -80 });
    k.lock(tB2 + 2.2, tD, 'dc', 150);
    k.lab(tB2 + 2.6, tC, 'dc', 'อาคารสำนักงานใหญ่ Fed', { dx: 230, dy: -230, sub: '38.893°N  77.046°W' });
    // the rays: one decision, every loan in the country
    const rays = [[tC1, 'ดอกเบี้ยบ้าน', -1, -1], [tC2, 'ผ่อนรถ', 1, -1], [tC3, 'บัตรเครดิต', 1, 1], [tC4, 'เงินกู้บริษัท', -1, 1]];
    k.mark(tC, tD + .6, (g, t) => {
      const a = 1 - prog(t, tD, .5), [x, y] = P(...PLACES.dc);
      g.save(); g.globalAlpha = a;
      reticle(g, x, y, 150, 1);
      for (const [t0, s, sx, sy] of rays) {
        const p = easeOut(prog(t, t0, .8)); if (p <= 0) continue;
        const ex = x + sx * 520 * p, ey = y + sy * 300 * p;
        line(g, [[x + sx * 150, y + sy * 150], [ex, ey]], 1, 2.2);
        txt(g, s, ex + sx * 22, ey + (sy > 0 ? 50 : -20), 44, WHITE, 500, sx > 0 ? 'left' : 'right', clamp(p * 2 - 1));
      }
      g.restore();
    });
    // the rate path, 2019-2026, as a measured trace over the dimmed block
    const st = [[tD + .4, '2020-02'], [tD1, '2020-04'], [tE, '2022-02'], [tF, '2023-08'], [tG, '2025-12'], [tH, '2026-08'], [tH1, '2026-10'], [tH2, '2026-12']];
    k.chart({ t0: tD, t1: tI, from: '2019-06', to: '2026-12', lo: 0, hi: 6, ticks: [0, 1, 2, 3, 4, 5, 6],
      title: 'ดอกเบี้ยนโยบายของ Fed (กรอบบน-ล่าง)', src: 'FRED: DFEDTARU / DFEDTARL',
      traces: [{ key: 'fed_upper', until: st, step: true, w: 3.2 }, { key: 'fed_lower', until: st, step: true, w: 1.6, col: '#9AA3A7' }],
      notes: [{ t: tF + .6, at: '2022-03', v: .5, text: 'เริ่มขึ้น มี.ค. 2022', dx: 40, dy: -150 },
              { t: tH1 + .4, at: '2026-09', v: 4, text: 'ขึ้นอีกครั้ง', dx: -60, dy: -110 }] });
    const rg = (i, j) => `${N('fed_path', i)} – ${N('fed_path', j)}`;
    k.rd(tD2, tF - .2, 'มี.ค. 2020 · ช่วงโควิด', rg(0, 1), { noroll: true, size: 100 });
    k.rd(tF1, tF2 - .1, 'ขึ้นดอกเบี้ย มี.ค. 2022 – ก.ค. 2023', `${N('fed_path', 2)} ครั้ง`);
    k.rd(tF2, tG - .2, 'จุดสูงสุด ก.ค. 2023', rg(3, 4), { noroll: true, size: 100 });
    k.rd(tG1, tH - .2, 'หลังลดดอกเบี้ย ธ.ค. 2025', rg(5, 6), { noroll: true, size: 100 });
    k.rd(tH2, tI + .4, 'ล่าสุด 10 ธ.ค. 2026', rg(7, 8), { noroll: true, size: 100 });
    // the statement: the claim layer, in the claim hue
    k.lab(tI + .6, tJ, 'dc', '“Inflation remains elevated.”', { dx: 230, dy: -230, col: CLAIM, sub: 'แถลงการณ์ FOMC · 9 ธ.ค. 2026' });
    k.lock(tI + .3, tJ, 'dc', 150);
    k.rd(tI1, tJ + 1, 'เป้าหมายเงินเฟ้อของ Fed', N('fed_dec2026', 3));
    k.lock(tJ + 3.5, null, 'dc', 30);
    k.range(tJ1, null, 'dc', 'phxc', 3, { max: .22 });
    return { keys: k.keys, marks: k.marks, colour: fade([[0, 1], [tA1, 1], [tB + .8, 0]]),
      date: dates([[0, '2026-12-09'], [tD, null], [tI, '2026-12-09']]) };
  },

  // ---------------------------------------------------------------- 2. domino 1: homes
  2: ({ K, N, DUR }) => {
    const k = kit(DUR);
    const a = K('คนอเมริกันส่วนใหญ่'), a2 = K('พันธบัตรรัฐบาลอย่างใกล้ชิด');
    const b = K('ต้นปี 2021'), b1 = K('2.65%'), b2 = K('ปี 1971');
    const c = K('Fed ขึ้นดอกเบี้ยรัวๆ'), c1 = K('7.08%'), c2 = K('7.79%');
    const d = K('ลองคิดเป็นเงินจริง'), d1 = K('400,000'), d2 = K('1,612');
    const e = K('แต่บ้านหลังเดิม'), e1 = K('2,877'), e2 = K('78%');
    const f = K('ภาพที่เห็นอยู่นี้'), f1 = K('ชานเมืองฟีนิกซ์'), f2 = K('ผูกกับดอกเบี้ย');
    const g_ = K('เมื่อค่าผ่อนแพงขึ้น'), g1 = K('ไม่อยากขาย');
    const h = K('ตลาดบ้านจึงฝืด'), h1 = K('บริษัทสร้างบ้าน'), h2 = K('ร้านวัสดุก่อสร้าง'), h3 = K('เฟอร์นิเจอร์');
    const i = K('ล่าสุดวันที่ 10 ธันวาคม'), i1 = K('7.23%');
    const j = K('บ้านคือโดมิโน'), j1 = K('ไกลออกไปทางตะวันตก');
    k.at(0, [-90, 37.5], KM.usa * .9); k.at(a + 4.2, [-100, 36], KM.usa * .82);
    k.at(b - .3, 'phxc', KM.region * 1.1); k.at(d, 'phxc', KM.region);
    k.at(d + 3.5, 'phx', KM.city); k.at(f - .4, 'phx', KM.detail * 1.1); k.at(h, 'phx', KM.detail * .95);
    k.at(h + 3, 'phx', KM.city * 1.3); k.at(i, 'phx', KM.city * 1.25); k.at(j, 'phx', KM.city * 1.2);
    k.at(j + 4.5, [-112, 36], KM.usa * .5); k.at(DUR, [-114, 36.5], KM.usa * .46);
    // the signature: the domino path grows from the Fed's roof to Phoenix, the reticle strikes
    k.lock(0, a + 4.5, 'dc', 30);
    k.range(.2, b, 'dc', 'phxc', a + 3.4);
    k.lock(a + 3.6, b + .5, 'phxc', 36);
    k.lab(a + 3.9, b, 'phxc', 'ฟีนิกซ์ รัฐแอริโซนา', { dx: -90, dy: -90 });
    k.rd(a2 - .5, b - .2, 'โดมิโนตัวที่ 1', 'บ้าน', { noroll: true, size: 110 });
    // the mortgage rate trace
    k.chart({ t0: b, t1: d, from: '2019-06', to: '2024-06', lo: 2, hi: 8.5, ticks: [2, 4, 6, 8],
      title: 'ดอกเบี้ยเงินกู้บ้าน 30 ปี (เฉลี่ยรายสัปดาห์ · ปลายเดือน)', src: 'FRED: MORTGAGE30US (Freddie Mac)',
      traces: [{ key: 'mortgage', until: [[b + .3, '2021-01'], [c, '2022-10'], [c2, '2023-10']], w: 3.2 }] });
    k.rd(b1, c, 'ม.ค. 2021 · ต่ำสุดตั้งแต่ปี 1971', N('mortgage', 1));
    k.rd(c1, c2 - .1, 'ต.ค. 2022', N('mortgage', 2));
    k.rd(c2, d, 'ต.ค. 2023', N('mortgage', 3));
    // the payment
    k.rd(d1, d2 - .1, 'เงินกู้ซื้อบ้าน · ผ่อน 30 ปี', `$${N('payment', 0)}`, { note: 'ตัวอย่างคำนวณ' });
    k.rd(d2, e1 - .1, `ค่าผ่อน/เดือน ที่ดอกเบี้ย ${N('payment', 2)}`, `$${N('payment', 3)}`, { note: 'คำนวณจากสูตรผ่อนชำระ' });
    k.rd(e1, e2 - .1, `ค่าผ่อน/เดือน ที่ดอกเบี้ย ${N('payment', 4)}`, `$${N('payment', 5)}`, { note: 'คำนวณจากสูตรผ่อนชำระ' });
    k.rd(e2, f + 1.5, 'ค่าผ่อนแพงขึ้น · บ้านหลังเดิม', `+${N('payment', 6)}`);
    // the subdivision: measured outline of one block of roofs
    k.lock(f + .2, h + .5, 'phx', 210);
    k.lab(f1, h, 'phx', 'หมู่บ้านจัดสรร ชานเมืองฟีนิกซ์', { dx: 260, dy: -250, sub: '33.215°N  111.594°W · USGS NAIP' });
    k.rd(f2, h, 'ค่าผ่อนของทุกหลัง', 'ผูกกับดอกเบี้ย', { noroll: true, size: 76 });
    // the chain of smaller dominoes: who feels it next
    const chain = [[h1, 'บริษัทสร้างบ้าน'], [h2, 'ร้านวัสดุก่อสร้าง'], [h3, 'เฟอร์นิเจอร์']];
    k.mark(h, i, (g, t) => {
      const a_ = 1 - prog(t, i - .4, .4); g.save(); g.globalAlpha = a_;
      chain.forEach(([t0, s], n) => {
        const p = prog(t, t0, .5); if (p <= 0) return;
        const x = 1330 + n * 150, y = 640, fall = n < chain.length - 1 ? ease(prog(t, chain[n + 1][0] - .2, .5)) * 0.42 : 0;
        g.save(); g.translate(x + 40, y); g.rotate(fall); g.globalAlpha *= clamp(p * 2);
        halo(g, () => { g.beginPath(); g.rect(-40, -150, 50, 150); }, 2.2);
        g.restore();
        txt(g, s, x + 15, y + 60 + n * 46, 34, WHITE, 500, 'left', clamp(p * 2 - .6));
      });
      txt(g, 'ตลาดบ้านฝืด กระทบต่อเป็นทอด', 1330, 420, 40, WHITE, 500, 'left', prog(t, h, .6));
      g.restore();
    });
    k.rd(i1, j + 1, 'ดอกเบี้ยบ้าน 30 ปี · 10 ธ.ค. 2026', N('mortgage', 4));
    k.range(j1, null, 'phxc', 'sv', 3, { max: .35 });
    return { keys: k.keys, marks: k.marks, date: dates([[0, null], [i, '2026-12-10'], [j, null]]) };
  },

  // ---------------------------------------------------------------- 3. domino 2: tech
  3: ({ K, N, DUR }) => {
    const k = kit(DUR);
    const a = K('ซิลิคอนแวลลีย์ในแคลิฟอร์เนีย'), a1 = K('กำไรก้อนใหญ่');
    const b = K('ลองคิดแบบนี้'), b1 = K('ทางเลือกอื่น');
    const c = K('แต่ถ้าพันธบัตรรัฐบาล'), c1 = K('มีค่าน้อยลงทันที');
    const d = K('การคิดลดกระแสเงินสด'), d1 = K('ดอกเบี้ยยิ่งสูง');
    const e = K('ดูตัวเลขจริงจากปี 2022'), e1 = K('1.52%'), e2 = K('3.88%');
    const f = K('ในปีเดียวกัน'), f1 = K('19.4%'), f2 = K('Nasdaq'), f3 = K('33.1%');
    const g_ = K('เหตุผลข้อที่สอง'), g1 = K('ยากขึ้นและแพงขึ้น');
    const h = K('แต่ต้องระวังอย่าเหมารวม'), h1 = K('บริษัทเล็กที่ยังขาดทุน');
    const i = K('และเมื่อเงินในหุบเขา'), i1 = K('ถอนเงินฝาก'), i2 = K('น่าตกใจที่สุด');
    k.at(0, [-114, 36.5], KM.usa * .46); k.at(Math.max(a - .2, 2.6), [-118, 37], KM.usa * .4);
    k.at(a + 1.4, 'sv', KM.region); k.at(a1, 'sv', KM.city); k.at(b, 'sv', KM.detail * 1.2);
    k.at(e, 'sv', KM.detail); k.at(g_, 'sv', KM.detail * .9); k.at(i, 'sv', KM.detail * .82);
    k.at(i2 + .2, 'sv', KM.city * .9); k.at(DUR, 'sv', KM.city);
    k.range(0, a + 1, 'phxc', 'sv', 2.4, { back: null });
    k.lock(2.3, a + 2, 'sv', 34);
    k.lab(a + .4, b, 'sv', 'ซิลิคอนแวลลีย์ แคลิฟอร์เนีย', { dx: 90, dy: -100 });
    k.rd(a + .4, b - .2, 'โดมิโนตัวที่ 2', 'หุ้นเทค', { noroll: true, size: 110 });
    // the discount: what 100 paid in each future year is worth today, at a low and a high rate (illustration)
    const rate = t => .01 + .04 * ease(prog(t, c1 - .6, 1.6));
    k.mark(b, e, (g, t) => {
      const a_ = Math.min(prog(t, b, .6), 1 - prog(t, e - .5, .5)); if (a_ <= 0) return;
      g.save(); g.globalAlpha = a_; dimRect(g, 1);
      const r = rate(t), x0 = 200, y1 = 800, hMax = 430;
      txt(g, t < d ? 'เงิน 100 ที่จะได้ในแต่ละปีข้างหน้า มีค่าเท่าไหร่ในวันนี้' : 'การคิดลดกระแสเงินสด', x0, 230, 44);
      txt(g, 'ภาพประกอบ (ตัวอย่างสมมติ)', x0, 276, 26, '#AEB6BA');
      for (let n = 1; n <= 10; n++) {
        const v = 100 / Math.pow(1 + r, n), x = x0 + (n - 1) * 100, hh = hMax * v / 100;
        g.fillStyle = 'rgba(255,190,85,.55)'; g.fillRect(x, y1 - hh, 60, hh);
        halo(g, () => { g.beginPath(); g.rect(x, y1 - hMax, 60, hMax); }, 1.2);
        txt(g, `ปี ${n}`, x + 30, y1 + 44, 26, '#C9D0D3', 500, 'center');
      }
      reading(g, t, { t0: b + .3, label: 'ดอกเบี้ย (สมมติ)', value: `${(r * 100).toFixed(0)}%`, noroll: true, size: 120, note: `ปีที่ 10 เหลือ ${(100 / Math.pow(1 + r, 10)).toFixed(0)} จาก 100` });
      if (t > d1) txt(g, 'ดอกเบี้ยยิ่งสูง เงินในอนาคตยิ่งด้อยค่า', x0, 900, 40, AMBER, 500, 'left', prog(t, d1, .6));
      g.restore();
    });
    k.chart({ t0: e, t1: f, from: '2020-06', to: '2023-06', lo: 0, hi: 5, ticks: [0, 1, 2, 3, 4, 5],
      title: 'ผลตอบแทนพันธบัตรรัฐบาลสหรัฐ 10 ปี', src: 'FRED: DGS10',
      traces: [{ key: 'ten_year', until: [[e1, '2021-12'], [e2, '2022-12']], w: 3.2 }] });
    k.rd(e1, e2 - .1, 'สิ้นปี 2021', N('ten_year', 1));
    k.rd(e2, f, 'สิ้นปี 2022', N('ten_year', 2));
    k.chart({ t0: f, t1: g_, from: '2021-12', to: '2022-12', lo: -40, hi: 5, ticks: [0, -10, -20, -30, -40], fmt: v => v + '%',
      title: 'ปี 2022: เทียบกับสิ้นปี 2021', src: 'FRED: SP500, NASDAQCOM',
      traces: [{ key: 'sp500', base: '2021-12', until: [[f + .4, '2022-12']], w: 3, label: 'S&P 500', dur: 2.5 },
               { key: 'nasdaq', base: '2021-12', until: [[f2, '2022-12']], w: 3, col: AMBER, label: 'Nasdaq', dur: 2.5 }] });
    k.rd(f1, f3 - .1, 'S&P 500 · ปี 2022', `-${N('idx_2022', 1)}`, { col: WHITE });
    k.rd(f3, g_, 'Nasdaq · ปี 2022', `-${N('idx_2022', 2)}`);
    k.lock(g_ + .3, i, 'sv', 160);
    k.lab(g_ + .6, h, 'sv', 'บริษัทที่ยังขาดทุน ต้องหาเงินก้อนใหม่', { dx: 220, dy: -220 });
    k.rd(g1, h, 'เมื่อเงินแพงขึ้น', 'ระดมทุนยากขึ้น', { noroll: true, size: 76 });
    k.rd(h + .4, i, 'บริษัทใหญ่ที่มีกำไรและเงินสด', 'ทนได้ดีกว่า', { noroll: true, size: 86 });
    k.lab(h1, i, 'sv', 'บริษัทเล็กที่ยังขาดทุน เจ็บกว่า', { dx: -240, dy: 200 });
    // deposits leave: hairlines run out of the valley
    k.mark(i1, null, (g, t) => {
      const [x, y] = P(...PLACES.sv);
      for (let n = 0; n < 7; n++) {
        const ang = -2.6 + n * .55, p = easeOut(prog(t, i1 + n * .18, 1.4)), r0 = 60, r1 = 60 + 420 * p;
        line(g, [[x + Math.cos(ang) * r0, y + Math.sin(ang) * r0], [x + Math.cos(ang) * r1, y + Math.sin(ang) * r1]], 1, 1.8, WHITE, [10, 8]);
      }
      txt(g, 'ถอนเงินฝาก', x + 40, y - 300, 44, AMBER, 500, 'left', prog(t, i1 + .5, .6));
    });
    k.rd(i2, null, 'โดมิโนตัวที่ 3', 'ธนาคาร', { noroll: true, size: 110 });
    return { keys: k.keys, marks: k.marks, date: dates([[0, null], [e, null]]) };
  },

  // ---------------------------------------------------------------- 4. domino 3: banks
  4: ({ K, N, DUR }) => {
    const k = kit(DUR);
    const a = K('ธนาคารเป็นโดมิโน'), a1 = K('เก็บไว้แบบไหน');
    const b = K('ด้านที่ช่วยคือ'), b1 = K('ส่วนต่างนี้');
    const c = K('ดูตัวอย่าง JPMorgan'), c1 = K('52.3'), c2 = K('66.7');
    const d = K('89.3'), d1 = K('71%');
    const e = K('แต่ด้านที่ทำร้าย'), e1 = K('Silicon Valley Bank');
    const f = K('ช่วงปี 2019 ถึง 2021'), f1 = K('3 เท่า'), f2 = K('พันธบัตรระยะยาว');
    const g_ = K('ปัญหาคือ'), g1 = K('ราคาตก');
    const h = K('วันที่ 8 มีนาคม 2023'), h1 = K('21 พันล้าน'), h2 = K('1.8 พันล้าน');
    const i = K('ข่าวนี้แพร่'), i1 = K('40 พันล้าน'), i2 = K('100 พันล้าน');
    const j = K('วันที่ 10 มีนาคม 2023'), j1 = K('212 พันล้าน');
    const kk = K('บทเรียนคือ'), k1 = K('ล้มแรงที่สุด');
    k.at(0, [-98, 38.5], KM.usa * .95); k.at(a + 3.6, [-80, 40], KM.usa * .7);
    k.at(a1, 'ny', KM.region); k.at(b, 'ny', KM.city); k.at(b + 3, 'ny', KM.detail * 1.1); k.at(e, 'ny', KM.detail * .9);
    k.at(e + 2.2, [-98, 39], KM.usa * .95, { ease: easeOut }); k.at(e1 + 1.6, 'sv', KM.region); k.at(f, 'sv', KM.city);
    k.at(kk, 'sv', KM.city * .8); k.at(kk + 4, [-98, 38.5], KM.usa * .95); k.at(DUR, [-98, 38.5], KM.usa * .9);
    k.range(.3, a + 4, 'sv', 'ny', 3.2);
    k.lock(3.5, a1 + 1, 'ny', 34);
    k.lab(a1 - .5, b + 2, 'ny', 'นิวยอร์ก', { dx: 80, dy: -90 });
    k.lab(b + 3, c, 'ny', 'ย่านการเงิน แมนฮัตตันตอนล่าง', { dx: 230, dy: -230, sub: '40.707°N  74.009°W · USGS NAIP' });
    k.lock(b + 2.6, c, 'ny', 150);
    // the spread: what loans earn vs what deposits are paid (an illustration of the mechanism)
    k.mark(b + .6, c + .6, (g, t) => {
      const a_ = Math.min(prog(t, b + .6, .6), 1 - prog(t, c, .5)); if (a_ <= 0) return;
      g.save(); g.globalAlpha = a_;
      const x = 1330, y = 760, up = ease(prog(t, b + 1, 2.2));
      const hl = 120 + 250 * up, hd = 70 + 110 * up;
      g.fillStyle = 'rgba(255,190,85,.6)'; g.fillRect(x, y - hl, 120, hl); g.fillStyle = 'rgba(242,245,246,.35)'; g.fillRect(x + 200, y - hd, 120, hd);
      halo(g, () => { g.beginPath(); g.rect(x, y - hl, 120, hl); g.rect(x + 200, y - hd, 120, hd); }, 1.6);
      txt(g, 'ดอกเบี้ยเงินกู้', x + 60, y + 44, 30, WHITE, 500, 'center'); txt(g, 'ดอกเบี้ยเงินฝาก', x + 260, y + 44, 30, WHITE, 500, 'center');
      const sp = prog(t, b1, .6);
      if (sp > 0) { line(g, [[x + 330, y - hl], [x + 360, y - hl], [x + 360, y - hd], [x + 330, y - hd]], sp, 2, AMBER); txt(g, 'ส่วนต่าง', x + 376, y - (hl + hd) / 2 + 12, 34, AMBER, 500, 'left', sp); }
      txt(g, 'ภาพประกอบกลไก', x, y + 90, 24, '#AEB6BA');
      g.restore();
    });
    // JPMorgan's net interest income: three measured bars
    const nii = [[c1, '2021', N('jpm_nii', 0)], [c2, '2022', N('jpm_nii', 1)], [d, '2023', N('jpm_nii', 2)]];
    k.mark(c, e + .6, (g, t) => {
      const a_ = Math.min(prog(t, c, .6), 1 - prog(t, e, .5)); if (a_ <= 0) return;
      g.save(); g.globalAlpha = a_; dimRect(g, 1);
      txt(g, 'JPMorgan · รายได้ดอกเบี้ยสุทธิ (พันล้านดอลลาร์)', 200, 230, 42);
      txt(g, 'ที่มา: JPMorgan Chase งบการเงินปี 2023', 200, 900, 24, '#8E979B');
      halo(g, () => { g.beginPath(); g.moveTo(220, 800); g.lineTo(1120, 800); }, 1.4);
      nii.forEach(([t0, yr, v], n) => {
        const x = 260 + n * 300, y1 = 800;
        txt(g, yr, x + 80, y1 + 46, 30, '#C9D0D3', 500, 'center');
        const p = easeOut(prog(t, t0 - .4, 1)); if (p <= 0) return;
        const hh = 520 * parseFloat(v) / 100 * p;
        g.fillStyle = n === 2 ? 'rgba(255,190,85,.7)' : 'rgba(242,245,246,.3)'; g.fillRect(x, y1 - hh, 160, hh);
        halo(g, () => { g.beginPath(); g.rect(x, y1 - hh, 160, hh); }, 1.6);
        txt(g, v, x + 80, y1 - hh - 20, 44, n === 2 ? AMBER : WHITE, 700, 'center', clamp(p * 2 - 1));
      });
      g.restore();
    });
    k.rd(d1, e, 'เพิ่มขึ้นใน 2 ปี (2021 → 2023)', `+${N('jpm_nii', 3)}`);
    // the other side: Silicon Valley Bank
    k.range(e + .4, j1 + 2, 'ny', 'sv', 1.6);
    k.lab(e1 + 1.8, g_, 'sv', 'ซานตาคลารา · ซิลิคอนแวลลีย์', { dx: 220, dy: -200, sub: 'ลูกค้าของ SVB ส่วนใหญ่: บริษัทเทคและสตาร์ทอัพ' });
    k.lock(e1 + 1.4, null, 'sv', 150);
    k.rd(f1, f2 + 1.2, 'SVB ปี 2019 → 2021', `ใหญ่ขึ้น ${N('svb', 0)} เท่า`, { noroll: true, size: 96 });
    k.rd(f2 + 1.2, g_, 'เงินฝากถูกนำไปซื้อ', 'พันธบัตรระยะยาว', { noroll: true, size: 76 });
    // the seesaw: rates up, old bond prices down
    k.mark(g_, h + .6, (g, t) => {
      const a_ = Math.min(prog(t, g_, .5), 1 - prog(t, h, .5)); if (a_ <= 0) return;
      g.save(); g.globalAlpha = a_; dimRect(g, .8);
      const cx = 760, cy = 600, tilt = -.26 * ease(prog(t, g_ + .8, 1.6)), L = 420;
      const A = [cx - L * Math.cos(tilt), cy - L * Math.sin(tilt)], B = [cx + L * Math.cos(tilt), cy + L * Math.sin(tilt)];
      line(g, [A, B], 1, 3); line(g, [[cx - 40, cy + 70], [cx, cy], [cx + 40, cy + 70], [cx - 40, cy + 70]], 1, 2);
      txt(g, 'ดอกเบี้ยใหม่ ▲', B[0], B[1] - 30, 40, WHITE, 500, 'center');
      txt(g, 'ราคาพันธบัตรเก่า ▼', A[0], A[1] + 70, 40, AMBER, 500, 'center', prog(t, g1 - .3, .6));
      g.restore();
    });
    k.rd(h1, h2 - .1, '8 มี.ค. 2023 · SVB ขายหลักทรัพย์', `$${N('svb', 1)}B`, { note: 'พันล้านดอลลาร์' });
    k.rd(h2, i, 'ขาดทุนหลังหักภาษี', `$${N('svb', 2)}B`, { note: 'พันล้านดอลลาร์' });
    k.rd(i1, i2 - .1, '9 มี.ค. 2023 · ถอนออกใน 1 วัน', `$${N('svb', 3)}B+`, { note: 'พันล้านดอลลาร์' });
    k.rd(i2, j, 'คาดว่าจะถอนอีกในวันถัดไป', `$${N('svb', 4)}B+`, { note: 'พันล้านดอลลาร์' });
    k.mark(j, kk + .5, (g, t) => {   // the lock turns amber: closed
      const a_ = 1 - prog(t, kk, .5); if (a_ <= 0) return;
      const [x, y] = P(...PLACES.sv); g.save(); g.globalAlpha = a_; reticle(g, x, y, 110, prog(t, j, .4), AMBER);
      txt(g, 'SVB ถูกสั่งปิด · 10 มี.ค. 2023', x + 140, y + 160, 44, AMBER, 500, 'left', prog(t, j + .3, .5)); g.restore();
    });
    k.rd(j1, kk, 'สินทรัพย์ของ SVB', `$${N('svb', 5)}B`, { note: 'พันล้านดอลลาร์ · ล้มในไม่ถึง 2 วัน' });
    k.rd(k1 - .5, null, 'บทเรียน', 'ความเสี่ยงสำคัญกว่า', { noroll: true, size: 76 });
    return { keys: k.keys, marks: k.marks,
      date: dates([[0, null], [h, '2023-03-08'], [i, '2023-03-09'], [j, '2023-03-10'], [kk, null]]) };
  },

  // ---------------------------------------------------------------- 5. the turn: cuts
  5: ({ K, N, DUR }) => {
    const k = kit(DUR);
    const a = K('ถ้าการขึ้นดอกเบี้ย'), a1 = K('ตั้งมันกลับขึ้นมา'), a2 = K('เงินกู้ถูกลง');
    const b = K('แต่ตลาดหุ้นมีนิสัยแปลก'), b1 = K('วิ่งไปก่อน');
    const c = K('ดูปี 2023'), c1 = K('4 ครั้ง'), c2 = K('24.2%');
    const d = K('พอ Fed เริ่มลดดอกเบี้ยจริง'), d1 = K('23.3%'), d2 = K('16.4%');
    const e = K('แต่การลดดอกเบี้ยไม่ใช่ข่าวดี'), e1 = K('ช่วงโควิดปี 2020');
    const f = K('สิ่งที่ขยับหุ้นแรงจริงๆ'), f1 = K('เซอร์ไพรส์');
    const g_ = K('จำง่ายๆ'), g1 = K('ไม่มีใครคาด');
    k.at(0, [-98, 38.5], KM.usa * .9); k.at(b, [-96, 38], KM.usa * .82); k.at(f, [-96, 38], KM.usa * .76);
    k.at(DUR, [-96, 38.2], KM.usa * .66);
    // the path redraws backwards: the dominoes stand up again
    const back = a1 - .2;
    k.range(0, b, 'dc', 'phxc', .01, { back }); k.range(0, b, 'phxc', 'sv', .01, { back: back + .5 }); k.range(0, b, 'sv', 'ny', .01, { back: back + 1 });
    for (const pl of ['dc', 'phxc', 'sv', 'ny']) k.lock(0, b, pl, 26);
    k.rd(a2, b, 'เมื่อ Fed ลดดอกเบี้ย', 'เงินกู้ถูกลง', { noroll: true, size: 86 });
    const st = [[b + .5, '2022-12'], [c, '2023-12'], [d, '2024-12'], [d2, '2025-12'], [e, '2026-11']];
    k.chart({ t0: b, t1: f, from: '2019-06', to: '2026-12', lo: 2000, hi: 7600, ticks: [3000, 4000, 5000, 6000, 7000],
      fmt: v => v.toLocaleString('en-US'), title: 'S&P 500 (ปลายเดือน) กับดอกเบี้ย Fed', src: 'FRED: SP500, DFEDTARU',
      traces: [{ key: 'sp500', until: st, w: 3.2, label: 'S&P 500' },
               { key: 'fed_upper', until: st, w: 2, col: CLAIM, step: true, lo: 0, hi: 18, label: 'ดอกเบี้ย Fed' }],
      notes: [{ t: e1, at: '2020-03', v: 2585, text: 'โควิด 2020', dx: 60, dy: -120 }] });
    k.rd(c1, c2 - .1, 'ปี 2023 Fed ยังขึ้นดอกเบี้ย', `${N('fed_2023_hikes', 0)} ครั้ง`);
    k.rd(c2, d, 'S&P 500 · ปี 2023', `+${N('sp_years', 1)}`);
    k.rd(d1, d2 - .1, 'S&P 500 · ปี 2024', `+${N('sp_years', 2)}`);
    k.rd(d2, e, 'S&P 500 · ปี 2025', `+${N('sp_years', 3)}`);
    k.rd(e1, f, 'ลดดอกเบี้ยเพราะเศรษฐกิจแย่', 'หุ้นร่วงก่อน', { noroll: true, size: 86 });
    k.rd(f1, null, 'สิ่งที่ผลักโดมิโนแรงที่สุด', 'เซอร์ไพรส์', { noroll: true, size: 110 });
    k.lab(g1, null, 'usa', 'ข่าวที่ทุกคนรู้แล้ว ราคามักสะท้อนไปก่อน', { dx: -300, dy: 260, size: 38 });
    // colour returns where the story turns
    return { keys: k.keys, marks: k.marks, colour: fade([[0, 0], [a1, 0], [a1 + 4, 1]]), date: () => null };
  },

  // ---------------------------------------------------------------- 6. where we are now
  6: ({ K, N, DUR }) => {
    const k = kit(DUR);
    const a = K('กลับมาที่ปัจจุบัน'), a1 = K('2 ครั้งติดกัน');
    const b = K('ผลตอบแทนพันธบัตรรัฐบาล 10 ปี'), b1 = K('4.93%'), b2 = K('7.23%');
    const c = K('ขณะที่ดัชนี S&P 500'), c1 = K('7,066');
    const d = K('แล้วนักลงทุนมือใหม่'), d1 = K('จดวันประชุม Fed'), d2 = K('8 ครั้ง');
    const e = K('ข้อสอง'), f = K('ข้อสาม'), h = K('และข้อสุดท้าย'), h1 = K('กระจายเงิน');
    k.at(0, [-96, 38.2], KM.usa * .66); k.at(a + 1, [-90, 38.5], KM.usa * .62);
    k.at(a1 + .5, 'dc', KM.region); k.at(b, 'dc', KM.city * 1.6); k.at(d, 'dc', KM.city * 1.3);
    k.at(h, 'dc', KM.city * 1.2); k.at(h1 + 5, 'usa', KM.usa * 1.05); k.at(DUR, 'usa', KM.usa);
    k.lock(a1 - .3, d, 'dc', 60);
    k.lab(a1, b, 'dc', 'Fed · ขึ้นดอกเบี้ย ก.ย. และ ธ.ค. 2026', { dx: 120, dy: -140 });
    k.rd(b1, b2 - .1, 'พันธบัตร 10 ปี · 10 ธ.ค. 2026', N('ten_year', 3));
    k.rd(b2, c, 'ดอกเบี้ยบ้าน 30 ปี · 10 ธ.ค. 2026', N('mortgage', 4));
    k.rd(c1, d, 'S&P 500 · ปิด 11 ธ.ค. 2026', N('sp_years', 4));
    // the checklist: four instruments the viewer can watch themselves
    const items = [[d1, `จดวันประชุม Fed · ปีละ ${N('fomc_8', 0)} ครั้ง`, 'ประกาศผลราวตีสอง เวลาไทย'], [e, 'ดูผลตอบแทนพันธบัตร 10 ปี', 'พุ่งเร็ว = หุ้นเทคราคาแพงโดนก่อน'],
      [f, 'เช็กหนี้และเงินสดของหุ้นที่ถือ', 'หนี้เยอะหรือยังขาดทุน เจ็บกว่า'], [h, 'กระจายเงินไว้หลายกลุ่ม', 'โดมิโนตัวเดียวไม่ล้มทั้งพอร์ต']];
    k.mark(d, null, (g, t) => {
      const a_ = prog(t, d, .6) * (1 - .55 * prog(t, h1 + 3, 2)); if (a_ <= 0) return;
      g.save(); g.globalAlpha = a_; dimRect(g, 1 - .6 * prog(t, h1 + 3, 2));
      txt(g, 'สิ่งที่มือใหม่ทำได้ เมื่อ Fed ขยับ', 200, 230, 46);
      items.forEach(([t0, s, sub], n) => {
        const p = prog(t, t0, .6); if (p <= 0) return;
        const y = 340 + n * 150;
        halo(g, () => { g.beginPath(); g.rect(200, y - 40, 50, 50); }, 2);
        if (t > t0 + .5) line(g, [[210, y - 14], [224, y + 2], [246, y - 32]], prog(t, t0 + .5, .3), 3, AMBER);
        txt(g, s, 280, y, 46, WHITE, 500, 'left', p); txt(g, sub, 280, y + 46, 28, '#AEB6BA', 500, 'left', p);
      });
      g.restore();
    });
    return { keys: k.keys, marks: k.marks, colour: fade([[0, 1], [a + 1, 0], [h1 + 3, 0], [h1 + 7, 1]]),
      date: dates([[0, null], [b, '2026-12-10'], [c, '2026-12-11'], [d, null]]) };
  },
};
