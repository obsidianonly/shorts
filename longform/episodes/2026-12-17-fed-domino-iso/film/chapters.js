// The six chapters on one board. Each returns nothing; it fills keys (camera), st (story state + 3D props) and marks
// (screen-space pins and cards). Every time comes from K(say): the moment the narrator starts the phrase.
import { tri, clamp, lerp, eo, back, seg, TAU, C30, S30, mix, hex } from './engine.js';
import { COL, DOMS, RANGE, coins, blocks, person, sign } from './world.js';
import { tx, pin, card, rr, dashTo, prog, wave, REST, W, H, INK } from './film.js';

// ---------- helpers ----------
const ap = (t, t0, d = .9) => prog(t, t0, d);
const at = (t, list) => { let v = null; for (const [tt, s] of list) if (t >= tt) v = s; return v; };
const ramp = (pts) => t => { let v = pts[0][1]; for (let i = 1; i < pts.length; i++) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; if (t >= t0) v = t >= t1 ? b : a + (b - a) * eo((t - t0) / (t1 - t0)); } return v; };
// a mini isometric box drawn in screen space (cards): origin (ox, oy), s px per unit
function mbox(g, ox, oy, s, x, y, z, w, d, h, c, a = 1) {
  const T = typeof c === 'string' ? tri(c) : c, P = (X, Y, Z) => [ox + (X - Y) * C30 * s, oy + ((X + Y) * S30 - Z) * s];
  const f = (pts, col) => { g.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.fillStyle = col; g.fill(); };
  const X = x + w, Y = y + d, Z = z + h; g.save(); g.globalAlpha *= a;
  f([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], T[1]); f([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], T[2]); f([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], T[0]); g.restore();
}
function arrow(g, x, y, s, col, dir = -1) {   // an up (dir -1) or down (+1) Isotype arrow
  g.save(); g.fillStyle = col; g.beginPath(); g.moveTo(x, y + dir * s * .5); g.lineTo(x + s * .42, y); g.lineTo(x + s * .16, y); g.lineTo(x + s * .16, y - dir * s * .5);
  g.lineTo(x - s * .16, y - dir * s * .5); g.lineTo(x - s * .16, y); g.lineTo(x - s * .42, y); g.closePath(); g.fill(); g.restore();
}
function chip(g, x, y, c) { mbox(g, x, y, 9, -.5, -.5, 0, 1, 1, 1, c); }
// a titled card in screen space with rows of text
function panel(g, t, t0, x, y, w, h, title, draw) {
  const a = ap(t, t0, .5); card(g, x, y, w, h, a); if (a < .6) return;
  chip(g, x + 30, y + 44, COL.red); tx(g, title, x + 52, y + 50, { size: 28, halo: false });
  g.save(); g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 22, y + 68); g.lineTo(x + w - 22, y + 68); g.stroke(); g.restore();
  draw && draw(g, x, y + 68);
}
const P = (iso, x, y, z) => iso.P(x, y, z);
const PIN = (mark, t0, t1, xyz, o) => mark(t0, t1, (g, t, iso) => pin(g, P(iso, ...xyz), { a: ap(t, t0), ...o }));
const KEY = (keys, t, x, y, z, k, d) => keys.push({ t, x, y, z, k, d });
const rateCol = n => n < 4 ? COL.green : n < 12 ? COL.amber : COL.red;

export const CHAPTERS = {
  // ------------------------------------------------------------ 1. what the Fed pressed
  1: ({ K, N, DUR, st, keys, mark }) => {
    const a1 = K('Fed คือธนาคารกลาง'), a2 = K('ดูแลให้คนมีงานทำ'), a3 = K('คุมไม่ให้ข้าวของแพงขึ้น');
    const b1 = K('เครื่องมือที่ทรงพลังที่สุด'), b2 = K('ดอกเบี้ยนโยบาย'), b3 = K('ต้นทางของดอกเบี้ย');
    const c1 = K('พอดอกเบี้ยตัวนี้ขึ้น'), c2 = K('ดอกเบี้ยบ้านก็ขึ้น'), c3 = K('ผ่อนรถ'), c4 = K('บัตรเครดิต'), c5 = K('บริษัทต้องจ่าย');
    const d1 = K('ลองย้อนดูเส้นทาง'), d2 = K('มีนาคม 2020'), e1 = K('เงินที่ถูกมาก'), e2 = K('ข้าวของก็แพงขึ้นเร็วมาก');
    const f1 = K('หักพวงมาลัยกลับ'), f2 = K('11 ครั้ง'), f3 = K('5.25%');
    const g1 = K('พอเงินเฟ้อเริ่มเย็นลง'), g2 = K('3.5%');
    const h1 = K('แต่ปี 2026'), h2 = K('เดือนกันยายนเป็น'), h3 = K('อีกครั้งในเดือนธันวาคม');
    const i1 = K('ในแถลงการณ์ล่าสุด'), i2 = K('เป้าหมาย 2%');
    const j1 = K('ทุกครั้งที่ Fed ขยับ'), j2 = K('ผลักโดมิโนตัวแรก'), j3 = K('คนซื้อบ้าน');
    // camera
    KEY(keys, 0, 60, 58, 0, 7.2); KEY(keys, a2 - .2, 30, 30, 3, 13, 3.5);
    KEY(keys, b2 + .4, 22, 27, 4.5, 30, 2.6); KEY(keys, c1 + .3, 30, 30, 4, 17, 2);
    KEY(keys, d2 + .2, 47, 12, 5, 32, 2.6); KEY(keys, j1 + .2, 38, 30, 3, 14, 2.4); KEY(keys, j3 + .2, 60, 40, 2, 12, 3.2);
    // the valve turns with every move of the rate
    const valve = ramp([[0, 0], [b2, 0], [b2 + 2, 2.4], [d2, 2.4], [d2 + 1, .6], [f1, .6], [f3, 6], [g2 - .5, 6], [g2 + 1.5, 4.4], [h2, 4.4], [h3 + 1.5, 5.6]]);
    st.fed.valve = 0;
    // rate towers: blocks of 0.25 points
    const TW = [[d2, 1, 'มี.ค. 2020', `${N('fed_path', 0)}–${N('fed_path', 1)}`], [f3 - .6, 22, 'ก.ค. 2023', `${N('fed_path', 3)}–${N('fed_path', 4)}`],
      [g2 - .6, 15, 'ธ.ค. 2025', `${N('fed_path', 5)}–${N('fed_path', 6)}`], [h2, 16, 'ก.ย. 2026', `${N('fed_path', 6)}–${N('fed_path', 7)}`], [h3, 17, 'ธ.ค. 2026', `${N('fed_path', 7)}–${N('fed_path', 8)}`]];
    const towerN = (j, t) => { const [t0, n] = TW[j]; return n * clamp((t - t0) / Math.max(.9, n * .09)); };
    st.props = (iso, t) => {
      st.fed.valve = valve(t);
      if (t > d1 - .5) TW.forEach((w, j) => blocks(iso, 36 + j * 5, 10.5, towerN(j, t), null, { colOf: rateCol }));
    };
    const tw = wave(st, 0, j2 + .2, 1, .16);
    // marks
    PIN(mark, a1 + .2, b1 - .3, [20, 17, 11], { title: 'Fed · ธนาคารกลางสหรัฐอเมริกา', up: 70, dir: 1, len: 60 });
    mark(a2, b1 - .3, (g, t) => panel(g, t, a2, 1240, 150, 560, 250, 'หน้าที่หลัก 2 อย่าง', (g, x, y) => {
      const p1 = ap(t, a2, .6), p2 = ap(t, a3, .6);
      for (let i = 0; i < 6; i++) { g.save(); g.globalAlpha *= clamp(p1 * 6 - i); mbox(g, x + 60 + i * 34, y + 70, 10, 0, 0, 0, 1.4, 1.4, 2.6, i % 2 ? COL.tech : COL.green); g.restore(); }
      tx(g, 'คนมีงานทำ', x + 300, y + 66, { size: 30, a: p1, halo: false });
      if (p2 > 0) { for (let i = 0; i < 5; i++) mbox(g, x + 60 + i * 38, y + 150, 10, 0, 0, 0, 1.8, 1.4, 1 + i * .6 * p2, COL.red, p2); tx(g, 'คุมเงินเฟ้อ', x + 300, y + 146, { size: 30, a: p2, halo: false }); tx(g, '(ข้าวของไม่แพงเร็วเกินไป)', x + 300, y + 178, { size: 22, a: p2, halo: false, col: '#5B5666' }); }
    }));
    PIN(mark, b2 + .5, c1, [22, 29.4, 6.8], { title: 'ดอกเบี้ยนโยบาย', sub: 'ต้นทางของดอกเบี้ยแทบทุกอย่าง', up: 170, dir: 1, len: 70 });
    mark(c1, d1, (g, t) => panel(g, t, c1, 1250, 120, 560, 360, 'ดอกเบี้ยนโยบายขึ้น ↑', (g, x, y) => {
      [[c2, 'ดอกเบี้ยบ้าน', COL.roof], [c3, 'ผ่อนรถ', COL.svb], [c4, 'บัตรเครดิต', COL.tech], [c5, 'เงินกู้ของบริษัท', COL.gold]].forEach(([t0, s, c], i) => {
        const a = ap(t, t0, .5); if (a <= 0) return; const yy = y + 62 + i * 68;
        mbox(g, x + 56, yy + 6, 11, 0, 0, 0, 1.6, 1.6, 1.6 * back(a), c, a); tx(g, s, x + 110, yy + 8, { size: 30, a, halo: false });
        arrow(g, x + 480, yy - 4, 34 * back(a), COL.red, -1);
      });
    }));
    // tower labels + readings
    TW.forEach(([t0, n, date, range], j) => {
      mark(t0, j1, (g, t, iso) => { const a = ap(t, t0, .6); const [x, y] = P(iso, 36.8 + j * 5, 11.3, 0); tx(g, date, x, y + 44, { size: 22, align: 'center', a, col: '#4A4656' }); });
      PIN(mark, t0 + Math.min(2, n * .09) + .2, j1, [36.8 + j * 5, 11.3, n * .42 + .3], { title: '', num: range, ns: 30, up: 40 + (j % 2) * 34, dir: j < 2 ? 1 : -1, len: 22, col: rateCol(n - 1) });
    });
    mark(f2 - .3, g1, (g, t, iso) => { const a = ap(t, f2 - .3, .8); const [x, y] = P(iso, 41.8, 11.3, 10.6); card(g, x - 330, y - 230, 300, 112, a); if (a < .6) return;
      tx(g, `ขึ้น ${N('fed_path', 2)} ครั้ง`, x - 310, y - 182, { size: 30, w: 700, halo: false, col: COL.red });
      for (let i = 0; i < 11; i++) { const q = clamp((t - f2) * 8 - i); if (q > 0) arrow(g, x - 302 + i * 24, y - 145, 20 * back(q), COL.red); } });
    mark(e1, f1, (g, t, iso) => { const a = ap(t, e1, .5); const [x, y] = P(iso, 36.8, 11.3, 1); card(g, x - 380, y - 170, 330, 96, a); if (a < .6) return;
      tx(g, 'เงินถูกมาก → แห่กู้ หุ้นพุ่ง', x - 362, y - 126, { size: 24, halo: false }); tx(g, 'แล้วข้าวของก็แพงขึ้นเร็ว', x - 362, y - 92, { size: 24, halo: false, col: COL.red, a: ap(t, e2, .5) }); });
    mark(i1, j1, (g, t) => panel(g, t, i1, 1290, 150, 520, 260, 'แถลงการณ์ล่าสุดของ Fed', (g, x, y) => {
      tx(g, '“เงินเฟ้อยังสูงอยู่”', x + 40, y + 62, { size: 32, halo: false });
      const a = ap(t, i2, .6); g.save(); g.globalAlpha *= a; g.fillStyle = '#E4E1DA'; rr(g, x + 40, y + 100, 420, 30, 15); g.fill(); g.fillStyle = COL.red; rr(g, x + 40, y + 100, 300, 30, 15); g.fill();
      g.strokeStyle = INK; g.setLineDash([6, 5]); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + 150, y + 90); g.lineTo(x + 150, y + 142); g.stroke(); g.restore();
      tx(g, `เป้าหมาย ${N('fed_dec2026', 3)}`, x + 150, y + 176, { size: 26, align: 'center', a, halo: false });
    }));
    PIN(mark, j2 + .4, tw + 3, [26, 34, 4.2], { title: 'โดมิโนตัวแรก', up: 110, dir: -1, len: 40 });
    PIN(mark, j3, DUR, [77, 47, 3], { title: 'ตัวที่ล้มก่อนใคร: คนซื้อบ้าน', up: 130, dir: 1, len: 50, tcol: COL.red });
  },

  // ------------------------------------------------------------ 2. domino 1: homes
  2: ({ K, N, DUR, st, keys, mark }) => {
    const a1 = K('คนอเมริกันส่วนใหญ่'), a2 = K('30 ปี'), a3 = K('วิ่งตามดอกเบี้ยของ Fed');
    const b1 = K('ต้นปี 2021'), b2 = K('2.65%'), b3 = K('ปี 1971');
    const c1 = K('แต่พอ Fed ขึ้นดอกเบี้ยรัวๆ'), c2 = K('7.08%'), c3 = K('7.79%');
    const d1 = K('ลองคิดเป็นเงินจริง'), d2 = K('400,000'), d3 = K('1,612');
    const e1 = K('แต่บ้านหลังเดิม'), e2 = K('2,877'), e3 = K('78%');
    const f1 = K('ภาพที่เห็นอยู่นี้'), f2 = K('ค่าผ่อนจึงผูกกับดอกเบี้ย');
    const g1 = K('เมื่อค่าผ่อนแพงขึ้น'), g2 = K('เลื่อนการซื้อบ้าน'), g3 = K('ไม่อยากขาย');
    const h1 = K('ตลาดบ้านจึงฝืด'), h2 = K('บริษัทสร้างบ้าน'), h3 = K('ร้านวัสดุก่อสร้าง'), h4 = K('เฟอร์นิเจอร์');
    const i1 = K('ล่าสุดวันที่ 10 ธันวาคม 2026'), i2 = K('7.23%'), i3 = K('2 ครั้งในปีนี้');
    const j1 = K('บ้านคือโดมิโนที่ใกล้ตัว'), j2 = K('โดมิโนตัวต่อไป'), j3 = K('ในหุบเขา');
    KEY(keys, 0, 88, 26, 1, 12); KEY(keys, a2 + .3, 84, 24, 2, 15, 3);
    KEY(keys, b1 + .2, 66, 16, 4.5, 28, 2.4); KEY(keys, d1 + .2, 66, 28, 3.5, 26, 2.2);
    KEY(keys, f1 + .2, 90, 26, 1, 13.5, 2.6); KEY(keys, h1 + .4, 98, 46, 3, 17, 2.4);
    KEY(keys, i1 + .2, 66, 16, 4.5, 26, 2.4); KEY(keys, j1 + .4, 72, 44, 2, 12, 2.2); KEY(keys, j3 + .6, 52, 68, 2, 12, 3.6);
    // mortgage rate column (height ~ rate): 2.65 -> 7.08 -> 7.79 ... 7.23
    const rate = ramp([[0, 0], [b2 - .2, 0], [b2 + 1.2, 2.65], [c2 - .3, 2.65], [c2 + 1.2, 7.08], [c3 - .3, 7.08], [c3 + 1, 7.79], [i2 - .3, 7.79], [i2 + 1.2, 7.23]]);
    const pay1 = t => 16.12 * clamp((t - d3 + .2) / 1.6), pay2 = t => 28.77 * clamp((t - e2 + .2) / 2.2);
    st.homes.lock = 0; st.shops = [0, 0, 0];
    const shopD = [ramp([[0, 0], [h2, 0], [h2 + 1.2, .85]]), ramp([[0, 0], [h3, 0], [h3 + 1.2, .85]]), ramp([[0, 0], [h4, 0], [h4 + 1.2, .85]])];
    const homeD = ramp([[0, 0], [h1, 0], [h1 + 1.5, .45], [i1, .45], [i1 + 1, 0]]);
    const walkers = [[g2, 76, 49], [g2 + .5, 79, 50], [g2 + 1, 74, 51]];
    st.props = (iso, t) => {
      const r = rate(t); st.homes.lock = clamp((t - g3) / 2) * (t < i1 ? 1 : 1);
      st.homes.dim = homeD(t); st.shops = shopD.map(f => f(t));
      if (t > b1 - .6) { iso.box(63.6, 10.6, 0, 2.8, 2.8, .5, tri(COL.stone)); iso.cyl(65, 12, .5, 1.1, Math.max(.05, r * 1.15), tri(hex(mix(COL.green, COL.red, clamp((r - 2.5) / 4.6)))), { n: 20 }); }
      if (t > d1 - .5 && t < f1 + 1) { coins(iso, 64, 24, pay1(t), COL.green); coins(iso, 64, 31, pay2(t), COL.red); iso.flat([[61.5, 21.5], [66.5, 21.5], [66.5, 33.5], [61.5, 33.5]], .03, '#E6E1D4'); }
      for (const [t0, x, y] of walkers) if (t > t0 && t < h1) { const u = clamp((t - t0) / 6); person(iso, x - 10 * u, y + 6 * u, COL.tech, { face: -1 }); }
    };
    const tw = wave(st, 1, j2 + .3, 1, .16);
    PIN(mark, a2, b1 - .2, [88, 20, 5], { title: 'เงินกู้ซื้อบ้าน', num: `${N('mortgage', 0)} ปี`, ns: 46, up: 170, dir: 1 });
    mark(a3, b1 - .2, (g, t, iso) => { const a = ap(t, a3, .6); const [x, y] = P(iso, 88, 20, 5); tx(g, 'ดอกเบี้ยวิ่งตาม Fed และพันธบัตรรัฐบาล', x + 62, y - 82, { size: 24, a, col: '#4A4656' }); });
    PIN(mark, b2, c1, [65, 12, 3.6], { title: 'ดอกเบี้ยผ่อนบ้าน 30 ปี · ต้นปี 2021', num: N('mortgage', 1), sub: `ต่ำที่สุดตั้งแต่ปี 1971`, up: 120, dir: 1, col: COL.green });
    PIN(mark, c2, d1 - .2, [65, 12, 8.4], { title: 'ต.ค. 2022', num: N('mortgage', 2), up: 70, dir: -1, col: COL.amber });
    PIN(mark, c3, d1 - .2, [65, 12, 9.4], { title: 'ต.ค. 2023', num: N('mortgage', 3), up: 90, dir: 1, col: COL.red });
    PIN(mark, d2, f1, [83.5, 31.5, 4.2], { title: 'บ้าน + เงินกู้', num: `$${N('payment', 0)}`, sub: 'ผ่อน 30 ปี', up: 150, dir: 1, len: 40 });
    PIN(mark, d3 + .8, f1, [64, 24, 5.8], { title: `ที่ ${N('payment', 2)} ผ่อนเดือนละ`, num: `$${N('payment', 3)}`, up: 70, dir: 1, len: 40, col: COL.green });
    PIN(mark, e2 + 1.2, f1, [64, 31, 10], { title: `ที่ ${N('payment', 4)} ผ่อนเดือนละ`, num: `$${N('payment', 5)}`, up: 50, dir: -1, col: COL.red });
    mark(e3, f1, (g, t, iso) => { const a = ap(t, e3, .5); const [x, y] = P(iso, 64, 31, 10); card(g, x - 330, y + 40, 240, 92, a); tx(g, `แพงขึ้น ${N('payment', 6)}`, x - 210, y + 98, { size: 34, w: 700, align: 'center', a: clamp(a * 2 - 1), halo: false, col: COL.red }); });
    mark(d3 - .2, f1, (g, t) => { const a = ap(t, d3 - .2, .5); card(g, 60, 860, 330, 62, a); if (a > .6) { coins0(g, 92, 898); tx(g, '1 เหรียญ = $100', 130, 902, { size: 24, halo: false }); } });
    PIN(mark, f1 + .3, g1, [92, 20, 5], { title: 'หมู่บ้านจัดสรร ชานเมืองฟีนิกซ์', sub: 'แอริโซนา · แบบจำลอง', up: 160, dir: 1 });
    PIN(mark, g2 + .3, g3, [72, 52, 2], { title: 'คนเลื่อนการซื้อบ้าน', up: 90, dir: -1 });
    PIN(mark, g3 + .3, h1, [81, 30, 6], { title: 'คนมีบ้านดอกเบี้ยถูก ไม่อยากขาย', up: 110, dir: 1 });
    PIN(mark, h1 + .3, h2, [90, 22, 5], { title: 'ตลาดบ้านฝืด', up: 120, dir: -1, tcol: COL.red });
    PIN(mark, h2 + .2, i1, [94, 48.8, 11], { title: 'บริษัทสร้างบ้าน', up: 60, dir: -1 });
    PIN(mark, h3 + .2, i1, [105.5, 52, 4], { title: 'ร้านวัสดุก่อสร้าง', up: 120, dir: 1 });
    PIN(mark, h4 + .2, i1, [105.5, 60, 4], { title: 'ร้านเฟอร์นิเจอร์', up: 60, dir: 1 });
    PIN(mark, i2, j1 + .3, [65, 12, 8.9], { title: '10 ธ.ค. 2026', num: N('mortgage', 4), sub: 'สูงอีกครั้ง หลัง Fed ขึ้น 2 ครั้ง', up: 80, dir: 1, col: COL.red });
    PIN(mark, j3, DUR, [45, 71, 3], { title: 'ต่อไป: หุบเขาของบริษัทเทค', up: 120, dir: -1 });
  },

  // ------------------------------------------------------------ 3. domino 2: tech
  3: ({ K, N, DUR, st, keys, mark }) => {
    const a1 = K('ซิลิคอนแวลลีย์'), a2 = K('กำไรน้อย'), a3 = K('กำไรก้อนใหญ่');
    const b1 = K('ลองคิดแบบนี้'), b2 = K('ทางเลือกอื่นไม่ให้อะไรเลย');
    const c1 = K('แต่ถ้าพันธบัตรรัฐบาล'), c2 = K('มีค่าน้อยลงทันที');
    const d1 = K('การคิดลดกระแสเงินสด'), d2 = K('ดอกเบี้ยยิ่งสูง');
    const e1 = K('ดูตัวเลขจริงจากปี 2022'), e2 = K('1.52%'), e3 = K('3.88%');
    const f1 = K('ในปีเดียวกัน'), f2 = K('19.4%'), f3 = K('33.1%');
    const g1 = K('เหตุผลข้อที่สอง'), g2 = K('การหาเงินก้อนใหม่');
    const h1 = K('แต่ต้องระวังอย่าเหมารวม'), h2 = K('บริษัทเล็กที่ยังขาดทุน');
    const i1 = K('และเมื่อเงินในหุบเขา'), i2 = K('ถอนเงินฝาก'), i3 = K('โดมิโนตัวที่น่าตกใจ');
    KEY(keys, 0, 40, 76, 2, 12); KEY(keys, a1 + .3, 30, 84, 2, 13.5, 3);
    KEY(keys, b1, 22, 80, 2, 11, 2.4); KEY(keys, g1 + .3, 28, 92, 2, 19, 2.4); KEY(keys, h1 + .3, 30, 86, 2, 15, 2);
    KEY(keys, i1 + .3, 44, 96, 2, 15, 2.4); KEY(keys, i3 + .4, 54, 96, 3, 16, 2.4);
    st.tech.dim = 0;
    const small = ramp([[0, 0], [g2, 0], [g2 + 1.2, .6], [h1 + 2, .6], [i1, .2]]);
    const runners = [0, .5, 1, 1.5, 2, 2.6];
    st.props = (iso, t) => {
      if (t > i2) for (const d of runners) { const u = clamp((t - i2 - d) / 7); if (u > 0 && u < 1) person(iso, lerp(55, 32, u), lerp(107, 99, u), COL.svb, { carry: 1, face: -1 }); }
    };
    // (startups grey under pressure, via a prop-level dim of their own colour)
    st.tech.small = small;
    const tw = wave(st, 2, i3 + .2, 1, .2);
    PIN(mark, a1 + .2, b1 - .2, [34, 76, 3.5], { title: 'ซิลิคอนแวลลีย์', sub: 'แคลิฟอร์เนีย · แบบจำลอง', up: 170, dir: 1 });
    mark(a2, b1 - .2, (g, t) => { const a = ap(t, a2, .5); card(g, 1260, 170, 520, 150, a); if (a < .6) return;
      tx(g, 'กำไรวันนี้: น้อย', 1290, 226, { size: 28, halo: false }); tx(g, 'คนยอมซื้อแพง เพราะเชื่อในกำไรอนาคต', 1290, 270, { size: 24, halo: false, a: ap(t, a3, .5), col: '#4A4656' }); });
    // discounting card: 10 future years, each a stack of 10 coins; the part that is worth less today goes grey
    mark(b1, e1 - .2, (g, t) => panel(g, t, b1, 1060, 90, 780, 520, 'เงินกำไรในอนาคต มีค่าแค่ไหนวันนี้', (g, x, y) => {
      const hi = ap(t, c1, 1.6), r = lerp(.01, .05, hi);
      for (let n = 1; n <= 10; n++) { const v = 1 / Math.pow(1 + r, n), X = x + 40 + n * 62, Y = y + 300;
        for (let c = 0; c < 10; c++) { const live = c < v * 10 - .02 ? 1 : (c < v * 10 ? (v * 10 - c) : 0);
          g.save(); g.globalAlpha *= ap(t, b1 + n * .08, .3); mbox(g, X, Y - c * 13, 9, 0, 0, 0, 2.4, 2.4, 1.1, live > .5 ? COL.money : '#D4D0C8'); g.restore(); }
        tx(g, `ปี ${n}`, X + 2, Y + 44, { size: 20, align: 'center', halo: false, col: '#4A4656' }); }
      tx(g, r < .02 ? 'ดอกเบี้ย 1%: เงินอนาคตเกือบเต็มค่า' : 'ดอกเบี้ย 5%: เงินปีไกลๆ หดค่าลง', x + 40, y + 392, { size: 28, w: 700, halo: false, col: r < .02 ? COL.green : COL.red });
      tx(g, 'ตัวอย่างสมมติ (หลักการคิดลดกระแสเงินสด)', x + 40, y + 430, { size: 21, halo: false, col: '#5B5666' });
    }));
    mark(e1, g1 - .2, (g, t) => panel(g, t, e1, 1100, 120, 720, 520, 'ปี 2022 ในตัวเลขจริง', (g, x, y) => {
      // 10-year yield: two columns (1 block = 0.5 point)
      const b0 = ap(t, e2, 1), b1_ = ap(t, e3, 1.2), X = x + 110, Y = y + 330;
      tx(g, `พันธบัตร ${N('ten_year', 0)} ปี`, x + 40, y + 50, { size: 24, halo: false });
      for (let i = 0; i < Math.round(1.52 / .5 * b0 + .4); i++) mbox(g, X, Y - i * 20, 12, 0, 0, 0, 2.6, 2.6, 1.5, COL.svb);
      for (let i = 0; i < Math.round(3.88 / .5 * b1_); i++) mbox(g, X + 90, Y - i * 20, 12, 0, 0, 0, 2.6, 2.6, 1.5, COL.red);
      tx(g, N('ten_year', 1), X + 4, Y + 52, { size: 26, w: 700, align: 'center', halo: false, a: b0, col: COL.svb }); tx(g, N('ten_year', 2), X + 94, Y + 52, { size: 26, w: 700, align: 'center', halo: false, a: b1_, col: COL.red });
      tx(g, 'สิ้นปี 2021', X + 4, Y + 82, { size: 19, align: 'center', halo: false, a: b0 }); tx(g, 'สิ้นปี 2022', X + 94, Y + 82, { size: 19, align: 'center', halo: false, a: b1_ });
      // the two indexes: loss columns hanging below a zero line (1 block = 2 points)
      const p1 = ap(t, f2, 1.2), p2 = ap(t, f3, 1.6), Z = y + 120, X2 = x + 420;
      g.save(); g.globalAlpha *= ap(t, f1, .5); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(X2 - 50, Z); g.lineTo(X2 + 240, Z); g.stroke(); g.restore();
      tx(g, 'ทั้งปี 2022', X2 - 50, y + 50, { size: 24, halo: false, a: ap(t, f1, .5) });
      for (let i = 0; i < Math.round(19.4 / 2 * p1); i++) mbox(g, X2, Z + 14 + i * 18, 11, 0, 0, 0, 2.8, 2.8, 1.4, COL.amber);
      for (let i = 0; i < Math.round(33.1 / 2 * p2); i++) mbox(g, X2 + 130, Z + 14 + i * 18, 11, 0, 0, 0, 2.8, 2.8, 1.4, COL.red);
      tx(g, `S&P ${N('idx_2022', 0)}`, X2 + 2, Z - 18, { size: 22, align: 'center', halo: false, a: p1 }); tx(g, 'Nasdaq', X2 + 132, Z - 18, { size: 22, align: 'center', halo: false, a: p2 });
      tx(g, `−${N('idx_2022', 1)}`, X2 + 2, Z + 30 + 10 * 18 + 40, { size: 28, w: 700, align: 'center', halo: false, a: p1, col: COL.amber });
      tx(g, `−${N('idx_2022', 2)}`, X2 + 132, Z + 30 + 17 * 18 + 40, { size: 28, w: 700, align: 'center', halo: false, a: p2, col: COL.red });
    }));
    PIN(mark, g2, h1, [26, 97, 2.5], { title: 'บริษัทที่ยังไม่มีกำไร', sub: 'หาเงินก้อนใหม่ ยากขึ้น แพงขึ้น', up: 150, dir: 1, tcol: COL.red });
    PIN(mark, h1 + .3, i1, [34, 76, 3.4], { title: 'บริษัทใหญ่ เงินสดเยอะ', sub: 'ทนดอกเบี้ยสูงได้ดีกว่า', up: 140, dir: -1, tcol: COL.green });
    PIN(mark, h2, i1, [27.6, 97.5, 2.1], { title: 'บริษัทเล็กที่ยังขาดทุน: เจ็บกว่า', up: 70, dir: 1, tcol: COL.red });
    PIN(mark, i2 + .3, i3, [52, 103, 3], { title: 'สตาร์ทอัพถอนเงินฝาก', up: 130, dir: -1 });
    PIN(mark, i3 + .6, DUR, [61, 97.6, 7.6], { title: 'โดมิโนตัวที่น่าตกใจที่สุด', up: 120, dir: 1, tcol: COL.red });
  },

  // ------------------------------------------------------------ 4. domino 3: banks
  4: ({ K, N, DUR, st, keys, mark }) => {
    const a1 = K('ธนาคารเป็นโดมิโน'), a2 = K('ทั้งช่วยและทำร้าย'), a3 = K('เอาเงินไปเก็บไว้แบบไหน');
    const b1 = K('ด้านที่ช่วยคือ'), b2 = K('ปล่อยกู้ได้ดอกเบี้ยสูงขึ้น'), b3 = K('ขึ้นดอกเบี้ยเงินฝากช้ากว่า'), b4 = K('รายได้ดอกเบี้ยสุทธิ');
    const c1 = K('ดูตัวอย่าง JPMorgan'), c2 = K('52.3'), c3 = K('66.7'), c4 = K('89.3'), c5 = K('71%');
    const d1 = K('แต่ด้านที่ทำร้าย'), d2 = K('Silicon Valley Bank'), d3 = K('ลูกค้าส่วนใหญ่เป็นบริษัทเทค');
    const e1 = K('ช่วงปี 2019 ถึง 2021'), e2 = K('ใหญ่ขึ้น 3 เท่า'), e3 = K('ซื้อพันธบัตรระยะยาว');
    const f1 = K('ปัญหาคือ'), f2 = K('ราคาตก');
    const g1 = K('วันที่ 8 มีนาคม 2023'), g2 = K('21 พันล้าน'), g3 = K('1.8');
    const h1 = K('ข่าวนี้แพร่'), h2 = K('40 พันล้าน'), h3 = K('100 พันล้าน');
    const i1 = K('วันที่ 10 มีนาคม 2023'), i2 = K('ถูกสั่งปิด'), i3 = K('212'), i4 = K('สร้างความกลัว');
    const j1 = K('บทเรียนคือ'), j2 = K('โดมิโนที่ล้มแรงที่สุด');
    KEY(keys, 0, 70, 92, 4, 9.5); KEY(keys, b1 + .2, 82, 96, 5, 11, 2.4);
    KEY(keys, c1 + .3, 84, 104, 4, 24, 2.4); KEY(keys, d1 + .3, 58, 100, 4, 22, 2.6);
    KEY(keys, e3 + .2, 57, 102, 3.5, 30, 2.4); KEY(keys, h1 + .3, 52, 102, 3, 18, 2.4);
    KEY(keys, i2 - .2, 60, 100, 3, 21, 1.4); KEY(keys, j1 + .4, 62, 60, 0, 7.4, 3.4);
    const NII = [[c2, 52.3, 'ปี 2021'], [c3, 66.7, 'ปี 2022'], [c4, 89.3, 'ปี 2023']];
    const dep = ramp([[0, 1], [e2 - .3, 1], [e2 + 1.6, 3]]);
    const cut = ramp([[0, 0], [e3, 0], [e3 + 1.2, 1]]);
    const bondC = t => hex(mix(COL.bond, '#C9A9A2', clamp((t - f2) / 1.5)));
    const others = ramp([[0, 0], [d1, 0], [d1 + 1.2, .6], [i2, .6], [i2 + .8, .85], [j1 + 1, 0]]);
    st.bigFall = i2 + .1;
    st.props = (iso, t) => {
      st.svb.cut = cut(t); st.svb.bondCol = bondC(t); st.svb.closed = clamp((t - i2 - .5) / .8);
      const o = others(t); st.bank.dim = t < j1 ? (t > i2 ? o : 0) : o; st.tech.dim = o; st.homes.dim = o; st.fed.dim = o;
      NII.forEach(([t0, v], j) => { if (t > t0 - .3) { const n = v / 5 * clamp((t - t0 + .2) / 1.8); const full = Math.floor(n), f = n - full;
        for (let i = 0; i < full; i++) iso.box(78 + j * 4.6, 105.5, i * .55, 2.8, 1.4, .48, tri(COL.gold)); if (f > .03) iso.box(78 + j * 4.6, 105.5, full * .55 + (1 - eo(f)) * 2, 2.8 * f, 1.4, .48, tri(COL.gold)); } });
      if (t > e1 && t < i2 + 3) blocks(iso, 63, 104, dep(t) * 1 + (dep(t) >= 3 ? 0 : 0), null, { w: 2.2, bh: 1.4, colOf: () => COL.money });
      if (t > h1) { const n = Math.min(22, Math.floor((t - h2 + 1) * 3)); for (let i = 0; i < n; i++) { const u = clamp(((t - h2 + 1) * 3 - i) / 18); person(iso, lerp(55, 18, u) + (i % 3) * .7, lerp(107.5, 113, u) - (i % 2) * .6, i % 2 ? COL.tech : COL.techL, { carry: 1, face: -1 }); } }
    };
    PIN(mark, a2, b1, [90, 80, 22.5], { title: 'ได้ประโยชน์', up: 80, dir: 1, tcol: COL.green });
    PIN(mark, a2 + .6, b1, [55.5, 102.5, 8.5], { title: 'เสียหาย', up: 80, dir: -1, tcol: COL.red });
    mark(b1, c1 - .2, (g, t) => panel(g, t, b1, 1180, 110, 620, 470, 'รายได้ดอกเบี้ยสุทธิ (ภาพประกอบกลไก)', (g, x, y) => {
      const lo = ap(t, b2, 2), dp = ap(t, b3, 2.6) * .55, X = x + 150, Y = y + 330;
      const nL = Math.round(2 + 9 * lo), nD = Math.round(1 + 5 * dp);
      for (let i = 0; i < nL; i++) mbox(g, X, Y - i * 22, 13, 0, 0, 0, 2.8, 2.8, 1.5, COL.gold);
      for (let i = 0; i < nD; i++) mbox(g, X + 210, Y - i * 22, 13, 0, 0, 0, 2.8, 2.8, 1.5, COL.svb);
      tx(g, 'ดอกเบี้ยเงินกู้', X + 6, Y + 60, { size: 22, align: 'center', halo: false }); tx(g, 'ดอกเบี้ยเงินฝาก', X + 216, Y + 60, { size: 22, align: 'center', halo: false });
      const a = ap(t, b4, .6); if (a > 0) { g.save(); g.globalAlpha *= a; g.strokeStyle = COL.green; g.lineWidth = 3; const yT = Y - nL * 22 + 4, yD = Y - nD * 22 + 4;
        g.setLineDash([6, 5]); g.beginPath(); g.moveTo(X + 40, yT); g.lineTo(X + 330, yT); g.moveTo(X + 250, yD); g.lineTo(X + 330, yD); g.stroke(); g.setLineDash([]);
        g.beginPath(); g.moveTo(X + 320, yT); g.lineTo(X + 320, yD); g.stroke(); g.restore(); tx(g, 'ส่วนต่าง', X + 340, (yT + yD) / 2 + 8, { size: 26, w: 700, a, halo: false, col: COL.green }); }
    }));
    NII.forEach(([t0, v, yr], j) => PIN(mark, t0 + 1.2, d1, [79.4 + j * 4.6, 106.2, v / 5 * .55 + .4], { title: yr, num: N('jpm_nii', j), sub: 'พันล้านดอลลาร์', ns: 40, up: [40, 150, 90][j], dir: j < 2 ? -1 : 1, len: [90, 30, 40][j] }));
    PIN(mark, c1 + .3, d1, [90, 80, 20], { title: 'JPMorgan', up: 60, dir: 1 });
    mark(c5, d1, (g, t, iso) => { const a = ap(t, c5, .5); const [x, y] = P(iso, 88.6, 106, 11); card(g, x + 120, y - 40, 230, 96, a); tx(g, `+${N('jpm_nii', 3)}`, x + 235, y + 8, { size: 40, w: 700, align: 'center', a: clamp(a * 2 - 1), halo: false, col: COL.green }); tx(g, 'ใน 2 ปี', x + 235, y + 42, { size: 22, align: 'center', a: clamp(a * 2 - 1), halo: false }); });
    mark(c2, d1, (g, t) => { const a = ap(t, c2, .5); card(g, 60, 860, 380, 62, a); if (a > .6) { mbox(g, 96, 900, 8, 0, 0, 0, 2.8, 1.4, .6, COL.gold); tx(g, '1 แท่ง = 5 พันล้านดอลลาร์', 140, 902, { size: 24, halo: false }); } });
    PIN(mark, d2, e1, [55.5, 102.5, 8.4], { title: 'Silicon Valley Bank (SVB)', sub: 'ลูกค้าส่วนใหญ่: บริษัทเทคและสตาร์ทอัพ', up: 150, dir: 1 });
    PIN(mark, e2, e3, [64, 105, 4.6], { title: 'เงินฝากไหลเข้า', num: `×${N('svb', 0)}`, sub: 'ปี 2019–2021', up: 120, dir: 1, col: COL.green });
    PIN(mark, e3 + .8, f1, [54, 101, 4], { title: 'เอาเงินฝากไปซื้อพันธบัตรระยะยาว', up: 170, dir: 1 });
    PIN(mark, f2, g1, [54, 101, 4], { title: 'พันธบัตรเก่า ดอกเบี้ยต่ำ', sub: 'ดอกเบี้ยขึ้น → ราคาตก', up: 170, dir: 1, tcol: COL.red });
    mark(g1, h1, (g, t) => panel(g, t, g1, 1240, 140, 580, 270, '8 มี.ค. 2023', (g, x, y) => {
      tx(g, `ขายหลักทรัพย์ ${N('svb', 1)} พันล้านดอลลาร์`, x + 40, y + 70, { size: 28, a: ap(t, g2, .5), halo: false });
      tx(g, `ขาดทุนราว ${N('svb', 2)} พันล้านดอลลาร์`, x + 40, y + 140, { size: 32, w: 700, a: ap(t, g3, .5), halo: false, col: COL.red }); }));
    mark(h2, i1, (g, t) => panel(g, t, h2, 1240, 140, 580, 270, 'คนแห่ถอนเงิน', (g, x, y) => {
      const n = Math.round(40 * clamp((t - h2) / 2.2));
      tx(g, `9 มี.ค.: ${n} พันล้านดอลลาร์ ในวันเดียว`, x + 40, y + 70, { size: 28, w: 700, halo: false, col: COL.red });
      tx(g, `คาดว่าจะถอนอีก ${N('svb', 4)} พันล้าน วันถัดไป`, x + 40, y + 140, { size: 26, a: ap(t, h3, .5), halo: false }); }));
    PIN(mark, i2 + .8, j1, [63, 100, 9], { title: '10 มี.ค. 2023 · ถูกสั่งปิด', num: `${N('svb', 5)}`, sub: 'พันล้านดอลลาร์ (สินทรัพย์) · ล้มในไม่ถึง 2 วัน', up: 150, dir: 1, tcol: COL.red, col: COL.red });
    mark(j1 + .4, DUR, (g, t) => panel(g, t, j1 + .4, 1300, 110, 520, 190, 'บทเรียน', (g, x, y) => {
      tx(g, 'ดอกเบี้ยขึ้น ≠ หุ้นธนาคารดีเสมอ', x + 36, y + 58, { size: 27, halo: false });
      tx(g, 'บริหารความเสี่ยงไม่ดี ล้มแรงที่สุด', x + 36, y + 102, { size: 27, halo: false, col: COL.red, a: ap(t, j2, .5) }); }));
  },

  // ------------------------------------------------------------ 5. and when the Fed cuts?
  5: ({ K, N, DUR, st, keys, mark }) => {
    const a1 = K('ถ้าการขึ้นดอกเบี้ย'), a2 = K('ตั้งมันกลับขึ้นมา'), a3 = K('เงินกู้ถูกลง');
    const b1 = K('แต่ตลาดหุ้นมีนิสัยแปลก'), b2 = K('มันวิ่งไปก่อน');
    const c1 = K('ดูปี 2023'), c2 = K('อีก 4 ครั้ง'), c3 = K('24.2%'), c4 = K('รอบขึ้นดอกเบี้ยใกล้จบ');
    const d1 = K('พอ Fed เริ่มลดดอกเบี้ยจริง'), d2 = K('23.3%'), d3 = K('16.4%');
    const e1 = K('แต่การลดดอกเบี้ยไม่ใช่ข่าวดี'), e2 = K('โควิดปี 2020'), e3 = K('หุ้นก็ร่วงหนัก');
    const f1 = K('สิ่งที่ขยับหุ้นแรงจริงๆ'), f2 = K('เซอร์ไพรส์'), f3 = K('ต่างจากที่ตลาดคาดไว้');
    const g1 = K('จำง่ายๆ ว่า'), g2 = K('ข่าวที่ไม่มีใครคาด');
    KEY(keys, 0, 60, 60, 0, 7.2); KEY(keys, b1 + .3, 56, 50, 0, 8, 2);
    KEY(keys, c1 + .2, 47, 12, 5, 30, 2.6); KEY(keys, f1 + .3, 22, 26, 6, 22, 2.6); KEY(keys, g1 + .3, 40, 40, 2, 9.5, 2.4);
    let w = a2 + .3; for (let r = 0; r < 3; r++) w = Math.max(w, wave(st, r, a2 + .3 + r * .5, -1, .07));
    st.bigRise = a2 + 1.8;
    const valve = ramp([[0, 6], [a2, 6], [a2 + 2.5, 1.5]]);
    const SP = [[c3, 24.2, '2023'], [d2, 23.3, '2024'], [d3, 16.4, '2025']];
    st.props = (iso, t) => {
      st.fed.valve = valve(t);
      if (t > c1 - .5) SP.forEach(([t0, v], j) => blocks(iso, 37 + j * 6, 10.5, v / 2 * clamp((t - t0 + .3) / 1.8), COL.green));
      if (t > e2 - .3) { const u = eo(clamp((t - e2) / 1.2)); iso.box(55, 10.5, 0, 1.6, 1.6, .5, tri(COL.stone)); iso.box(55, 10.5, .5 - 0, 1.6, 1.6, .01 + 0 * u, tri(COL.red)); }
      if (t > f2 - .2) { const s = back(clamp((t - f2) / .6), 2); iso.text3('!', 15, 27, 9, { plane: 'xz', size: 9 * s, extrude: .9, tri: tri(COL.red), font: 'Mitr', align: 'center', bias: 30 }); }
    };
    PIN(mark, a2 + 1, b1, [26, 34, 4.4], { title: 'ลดดอกเบี้ย = ตั้งโดมิโนกลับขึ้น', sub: 'เงินกู้ถูกลง บ้านซื้อง่ายขึ้น หุ้นที่พึ่งอนาคตน่าสนใจขึ้น', up: 150, dir: 1, tcol: COL.green });
    mark(b1, c1 - .2, (g, t) => panel(g, t, b1, 1180, 130, 640, 250, 'ตลาดหุ้นวิ่งไปก่อน', (g, x, y) => {
      const a = ap(t, b2, 1.4); g.save(); g.lineWidth = 6; g.lineCap = 'round';
      g.strokeStyle = COL.green; g.beginPath(); g.moveTo(x + 40, y + 70); g.lineTo(x + 40 + 520 * a, y + 70); g.stroke();
      g.strokeStyle = '#8E8A96'; g.beginPath(); g.moveTo(x + 40, y + 140); g.lineTo(x + 40 + 300 * a, y + 140); g.stroke(); g.restore();
      tx(g, 'สิ่งที่ตลาดคาด', x + 40, y + 56, { size: 24, halo: false, a }); tx(g, 'สิ่งที่ Fed ทำจริง', x + 40, y + 126, { size: 24, halo: false, a, col: '#5B5666' }); }));
    SP.forEach(([t0, v, yr], j) => {
      mark(t0, e1, (g, t, iso) => { const [x, y] = P(iso, 37.8 + j * 6, 11.3, 0); tx(g, yr, x, y + 44, { size: 24, align: 'center', a: ap(t, t0, .5), col: '#4A4656' }); });
      PIN(mark, t0 + 1.6, e1, [37.8 + j * 6, 11.3, v / 2 * .42 + .2], { title: 'S&P 500', num: `+${N('sp_years', j + 1)}`, ns: 36, up: 50, dir: j < 1 ? -1 : 1, len: 24, col: COL.green });
    });
    mark(c2, d1, (g, t, iso) => { const a = ap(t, c2, .5); const [x, y] = P(iso, 37.8, 11.3, 6); card(g, x - 420, y - 200, 300, 104, a); if (a < .6) return;
      tx(g, `Fed ยังขึ้นอีก ${N('fed_2023_hikes', 0)} ครั้ง`, x - 400, y - 156, { size: 25, halo: false, col: COL.red }); for (let i = 0; i < 4; i++) arrow(g, x - 390 + i * 30, y - 124, 24 * back(clamp((t - c2) * 4 - i)), COL.red); });
    mark(c4, d1, (g, t, iso) => { const [x, y] = P(iso, 37.8, 11.3, 0); tx(g, 'คนคาดว่ารอบขึ้นใกล้จบ', x - 60, y + 86, { size: 24, a: ap(t, c4, .5), col: COL.green }); });
    PIN(mark, d1 + .3, e1, [49.8, 11.3, 6], { title: 'Fed ลดจริง ก.ย. 2024', up: 130, dir: 1 });
    PIN(mark, e2, f1, [55.8, 11.3, .6], { title: '2020 โควิด: ดอกเบี้ยถูกกดลงแรง', sub: 'แต่หุ้นร่วงหนักไปก่อน', up: 90, dir: 1, tcol: COL.red });
    PIN(mark, f2 + .5, g1, [15.6, 27.5, 15], { title: 'เซอร์ไพรส์', sub: 'Fed ทำต่างจากที่ตลาดคาด → หุ้นเคลื่อนไหวแรงที่สุด', up: 60, dir: 1, tcol: COL.red });
    mark(g1 + .3, DUR, (g, t) => { const a1_ = ap(t, g1 + .3, .5), a2_ = ap(t, g2, .5);
      card(g, 1180, 140, 640, 130, a1_); tx(g, 'ข่าวที่ทุกคนรู้แล้ว → ราคาสะท้อนไปก่อน', 1210, 220, { size: 27, halo: false, a: clamp(a1_ * 2 - 1), col: '#4A4656' });
      card(g, 1180, 300, 640, 130, a2_); tx(g, 'ข่าวที่ไม่มีใครคาด → แรงที่สุด', 1210, 380, { size: 30, w: 700, halo: false, a: clamp(a2_ * 2 - 1), col: COL.red }); });
  },

  // ------------------------------------------------------------ 6. where we are now, what to do
  6: ({ K, N, DUR, st, keys, mark }) => {
    const a1 = K('กลับมาที่ปัจจุบัน'), a2 = K('2 ครั้งติดกัน'), a3 = K('เงินเฟ้อยังสูงเกินเป้า');
    const b1 = K('4.93%'), b2 = K('7.23%'), b3 = K('หลายเท่า');
    const c1 = K('ดัชนี S&P 500 ปิดวันที่'), c2 = K('7,066'), c3 = K('ยังไม่ได้ตื่นตระหนก');
    const d1 = K('แล้วนักลงทุนมือใหม่'), d2 = K('จดวันประชุม Fed'), d3 = K('ปีละ 8 ครั้ง'), d4 = K('ตีสอง');
    const e1 = K('ข้อสอง'), f1 = K('ข้อสาม'), g1 = K('และข้อสุดท้าย'), g2 = K('ล้มทั้งพอร์ต');
    KEY(keys, 0, 26, 30, 4, 16); KEY(keys, b1 - .2, 60, 46, 2, 8.8, 2.6); KEY(keys, d1 + .4, 33, 89, 0, 6.5, 3); KEY(keys, g2 + 1, 32, 90, 0, 6.3, 2.5);
    const valve = ramp([[0, 1.5], [a2, 1.5], [a2 + 2, 4]]);
    const wob = i => i === RANGE[0][0];
    const base = st.tip.bind(st);
    st.tip = (i, t) => wob(i) && t > a2 ? .16 * Math.abs(Math.sin((t - a2) * 2.2)) * Math.exp(-Math.max(0, t - a2 - 6) * .2) + .04 : base(i, t);
    st.props = (iso, t) => { st.fed.valve = valve(t); iso.box(63.6, 10.6, 0, 2.8, 2.8, .5, tri(COL.stone)); iso.cyl(65, 12, .5, 1.1, 7.23 * 1.15, tri(COL.red), { n: 20 }); };
    PIN(mark, a2, b1 - .3, [22, 29.4, 6.8], { title: 'Fed ขึ้นดอกเบี้ย 2 ครั้งติดกัน', sub: 'เงินเฟ้อยังสูงเกินเป้า', up: 160, dir: 1, tcol: COL.red });
    PIN(mark, b1, d1, [12, 22, 6], { title: `พันธบัตร ${N('ten_year', 0)} ปี`, num: N('ten_year', 3), ns: 42, up: 50, dir: -1, col: COL.red });
    PIN(mark, b2, d1, [65, 12, 8.9], { title: 'ผ่อนบ้าน 30 ปี', num: N('mortgage', 4), ns: 42, up: 60, dir: 1, col: COL.red });
    PIN(mark, c2, d1, [90, 80, 22.5], { title: 'S&P 500 · 11 ธ.ค. 2026', num: `${N('sp_years', 4)} จุด`, ns: 42, up: 80, dir: 1, col: COL.green });
    mark(c3, d1, (g, t) => { const a = ap(t, c3, .5); card(g, 1300, 760, 500, 70, a); tx(g, 'ตลาดยังไม่ตื่นตระหนก', 1330, 806, { size: 28, a: clamp(a * 2 - 1), halo: false }); });
    // the checklist: a legend card in the empty corner
    mark(d1 + .3, DUR, (g, t) => panel(g, t, d1 + .3, 50, 50, 650, 520, 'มือใหม่ทำอะไรได้บ้าง', (g, x, y) => {
      const rows = [[d2, `จดวันประชุม Fed (ปีละ ${N('fomc_8', 0)} ครั้ง)`, 'ประกาศผลราวตีสอง เวลาไทย'], [e1, `ดูผลตอบแทนพันธบัตร ${N('ten_year', 0)} ปี`, 'พุ่งเร็ว = หุ้นเทคแพงๆ มักโดนก่อน'],
        [f1, 'สำรวจหุ้นในพอร์ต', 'หนี้เยอะ/ยังขาดทุน มักเจ็บกว่า'], [g1, 'กระจายเงินหลายกลุ่ม', 'โดมิโนตัวเดียวไม่ล้มทั้งพอร์ต']];
      rows.forEach(([t0, s, sub], i) => { const a = ap(t, t0, .5); if (a <= 0) return; const yy = y + 66 + i * 104;
        g.save(); g.globalAlpha *= a; g.strokeStyle = INK; g.lineWidth = 2.5; rr(g, x + 36, yy - 28, 34, 34, 6); g.stroke();
        if (t > t0 + .6) { g.strokeStyle = COL.green; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 43, yy - 12); g.lineTo(x + 52, yy - 2); g.lineTo(x + 66, yy - 24); g.stroke(); } g.restore();
        tx(g, s, x + 90, yy, { size: 28, a, halo: false }); tx(g, sub, x + 90, yy + 38, { size: 22, a, halo: false, col: '#5B5666' });
        if (i === 0 && t > d3) for (let c = 0; c < 8; c++) mbox(g, x + 470 + (c % 4) * 34, yy + 8 + ((c / 4) | 0) * 26, 8, 0, 0, 0, 2.6, 2.6, .5 + .6 * back(clamp((t - d3) * 4 - c)), COL.tech);
      });
    }));
    mark(g2 + .5, DUR, (g, t) => { const a = ap(t, g2 + .5, .6); card(g, 1380, 900, 470, 92, a); tx(g, 'โดมิโนดอกเบี้ย Fed', 1410, 944, { size: 28, w: 700, a: clamp(a * 2 - 1), halo: false }); tx(g, 'แบบจำลอง · ไม่ตามสัดส่วนจริง', 1410, 978, { size: 20, a: clamp(a * 2 - 1), halo: false, col: '#5B5666' }); });
  },
};
function coins0(g, x, y) { for (let i = 0; i < 3; i++) mbox(g, x, y - i * 7, 8, 0, 0, 0, 2.2, 2.2, .6, COL.money); }
