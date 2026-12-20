// The six stations of the dividend film. Each chapter = one long walnut table; exhibits are laid along x and
// appear on the phrase that introduces them (K). Brass coins = dividends paid, aluminium plates = capital or
// price, slate = the losing side, orange ('hot') = the new increment. Every number on screen is in data.json.
import { W, TOP, PITCH, seg, puck, card, tablePatch, canvasTex } from './engine.js';
import { F } from './overlay.js';

const win = (t, a, b, fi = .5, fo = .5) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
const END = 1e9;

// ——— shared kit: camera cuts, timed marks (readings, verdicts, brackets, notes) ———
function kit(ctx, num, name) {
  const { P, stage, objs, total } = ctx;
  const shots = [], marks = [];
  let prev = null, lastT = 0, O = null, pj = null;
  // a view of point (cx, cy, z) from distance d; el = elevation, az = azimuth (− = from the left), ox = target sits
  // left of the exhibit so the exhibit reads right of centre (the verdict column is on the left)
  const view = (cx, cy, d, o = {}) => {
    const el = o.el ?? .27, az = o.az ?? -.2, tx = cx - (o.ox ?? .5), tz = o.z ?? 0;
    return [tx + d * Math.sin(az) * Math.cos(el), cy + d * Math.sin(el), tz + d * Math.cos(az) * Math.cos(el), tx, cy, tz];
  };
  const creep = (v, k) => { const c = v.slice(); for (let i = 0; i < 3; i++) c[i] = v[i + 3] + (v[i] - v[i + 3]) * k; return c; };
  const cut = (t, v, dur = 2.2) => {
    if (!prev) { shots.push([0, v]); prev = v; lastT = 0; return; }
    t = Math.max(t, lastT + .2);
    shots.push([t, creep(prev, .93)]);     // the hold is a slow push-in: the camera never stops
    shots.push([t + dur, v]); prev = v; lastT = t + dur;
  };
  const M = (a, b, fn, kind) => marks.push({ a, b: b ?? END, fn, kind });
  const at = (s, dy = .02) => t => [s.x, P.topY(s, t) + dy, s.z];
  const atN = (arr, dy = .02) => t => [arr[0].x, TOP + arr.reduce((n, s) => n + P.count(s, t), 0) * PITCH + dy, arr[0].z];
  const pt = (x, y, z = 0) => () => [x, y, z];
  const P2 = (f, t) => { const w = f(t); return pj(w[0], w[1], w[2]); };
  const k = {
    view, cut, M, at, atN, pt,
    key: (t, v) => { shots.push([t, v]); prev = v; lastT = t; },
    R: (a, b, f, r) => M(a, b, (al, t) => O.reading(P2(f, t), r, al)),
    V: (a, b, s, sub, y = 300, size = 58) => M(a, b, al => O.verdict(s, al, y, size, sub), 'V'),
    T: (a, b, s, sub) => M(a, b, al => O.title(s, al, sub, 160), 'T'),
    L: (a, b, s) => M(a, b, al => O.text(s, W - 80, 110, F.th(26), '#1c1d20', al * .9, 'right'), 'L'),
    S: (a, b, s) => M(a, b, al => O.source(s, al), 'S'),
    B: (a, b, fTop, fBot, label, side = -1) => M(a, b, (al, t) => O.bracket(P2(fTop, t), P2(fBot, t), label, al, side)),
    N: (a, b, lines, x, y, w) => M(a, b, al => O.note(lines, al, x, y, w), 'V'),
    pk: o => { const p = puck(stage, o); objs.push(p); return p; },
    cd: o => { const c = card(stage, o); objs.push(c); return c; },
    patch: (x, z, w, d, color, a, b) => { const p = tablePatch(stage, x, z, w, d, color); objs.push({ update(t) { p.set(win(t, a, b ?? END, .6, .6)); return false; } }); },
    finish(len) {
      // one title, one verdict/note, one legend, one source at a time: each ends where the next of its kind begins
      for (const kind of ['T', 'V', 'L', 'S']) {
        const ms = marks.filter(m => m.kind === kind).sort((u, v) => u.a - v.a);
        for (let i = 0; i + 1 < ms.length; i++) if (ms[i].b > ms[i + 1].a) ms[i].b = ms[i + 1].a;
      }
      // the pull-back: the whole table, every exhibit still standing
      cut(total - 3.8, view(len / 2, .6, len * 1.05, { el: .34, az: -.08, ox: 0 }), 3.6);
      return {
        shots,
        draw(t, o, p) {
          O = k.O = o; pj = k.pj = p;
          O.hud(num, name, 1);
          for (const m of marks) { const al = win(t, m.a, m.b); if (al > .01) m.fn(al, t); }
        },
      };
    },
  };
  return k;
}
const coinFace = (big, small, extra) => [[big, `700 ${big.length > 5 ? 210 : 280}px Kanit`, extra ? 520 : 580], [small, '500 96px Mitr', extra ? 670 : 730], ...(extra ? [[extra, '600 70px "IBM Plex Mono"', 800]] : [])];

export const CHAPTERS = {
  // ———————————————— 1 · เงินปันผลคืออะไร ————————————————
  1: { len: 27, make(ctx) {
    const { K, P, inlay } = ctx, k = kit(ctx, 1, 'เงินปันผลคืออะไร');
    const { cut, view, R, V, T, L, S, B, at, atN, pt } = k;
    // A · profit splits two ways
    const t0 = K('บริษัทมีกำไร'), tBiz = K('เก็บไว้ขยายธุรกิจ'), tSh = K('แบ่งส่วนหนึ่งคืน'), tDiv = K('คือเงินปันผล');
    const src = P.stack({ x: 2, z: .25, n: 20, t0: t0 + .2, t1: t0 + 1.6 });
    const biz = P.stack({ x: 1.15, z: -.35, n: 0, t0: 0 }), sh = P.stack({ x: 2.85, z: -.35, n: 0, t0: 0 });
    P.move(src, biz, 12, tBiz + .2, 1.3); P.move(src, sh, 8, tSh + .3, 1.1);
    inlay.text(2, .75, 'กำไร', .17); inlay.text(1.15, .02, 'เก็บไว้ขยายธุรกิจ', .1); inlay.text(2.85, .02, 'คืนผู้ถือหุ้น', .1);
    cut(0, view(2, .35, 4.6, { el: .42 }));
    T(t0, tSh + 2, 'บริษัทมีกำไร เอาไปได้สองทาง');
    R(tBiz + 1, K('จ่ายปันผลทุกไตรมาส'), at(biz), { value: 'ขยายธุรกิจ', label: 'เก็บไว้', mat: 'brass', side: -1, vsize: 52 });
    R(tDiv, K('จ่ายปันผลทุกไตรมาส'), at(sh), { value: 'เงินปันผล', label: 'ส่วนที่แบ่งคืน', mat: 'brass', side: 1, vsize: 60, accent: true });
    // B · four quarters, then J&J's real numbers (1 coin = 2 cents)
    const tQ = K('จ่ายปันผลทุกไตรมาส'), tJ = K('Johnson & Johnson'), t130 = K('จาก 1.30'), t134 = K('เป็น 1.34'), t536y = K('รวมทั้งปีได้ 5.36');
    const qx = [5.6, 6.35, 7.1, 7.85], Q = [], Hh = [];
    qx.forEach((x, i) => {
      Q.push(P.stack({ x, n: 65, ruler: 10, t0: tQ + .4 + i * .55, t1: tQ + 1.7 + i * .55 }));
      Hh.push(P.stack({ x, n: 2, mat: 'hot', from: 65, t0: t134 + .3 + i * .3, t1: t134 + .9 + i * .3, drop: .3 }));
      inlay.text(x, .55, `ไตรมาส ${i + 1}`, .095);
    });
    inlay.line([[5.3, .4], [8.15, .4]], .01);
    cut(tQ - .4, view(6.7, .95, 6.6));
    T(tQ, tJ - .3, 'ปีละ 4 ครั้ง', 'จ่ายทุกไตรมาส');
    T(tJ, K('ถ้าเราถือ 100 หุ้น'), 'Johnson & Johnson', 'ปันผลต่อหุ้น รายไตรมาส · เม.ย. 2026');
    L(tJ, K('ถ้าเราถือ 100 หุ้น'), '1 เหรียญ = 2 เซนต์');
    S(tJ, K('ถ้าเราถือ 100 หุ้น'), 'ที่มา: Johnson & Johnson · 8-K (14 เม.ย. 2026)');
    R(t130, t536y, at(Q[0]), { value: '1.30', unit: 'ดอลลาร์', label: 'เดิม', mat: 'brass', side: -1, dx: 110 });
    R(t134 + 1, t536y, atN([Q[3], Hh[3]]), { value: '1.34', unit: 'ดอลลาร์', label: 'ใหม่ · เพิ่มขึ้น 3.1%', mat: 'hot', side: 1, accent: true });
    R(t536y + .3, K('ถ้าเราถือ 100 หุ้น') + 1.5, pt(6.72, TOP + 67 * PITCH + .02), { value: '5.36', unit: 'ดอลลาร์ / หุ้น / ปี', label: 'รวม 4 ไตรมาส', mat: 'brass', side: 1, dx: 180, lift: 120 });
    // C · 100 shares → $536 a year, shares untouched
    const t100 = K('ถ้าเราถือ 100 หุ้น'), t536 = K('ปีละ 536'), tKeep = K('โดยไม่ต้องขายหุ้น');
    const sh100 = P.stack({ x: 10.6, z: -.1, n: 100, geo: 'plate', mat: 'alu', ruler: 10, t0: t100 + .2, t1: t100 + 2.4 });
    k.pk({ x: 11.85, z: .25, r: .5, at: t536 + .2, lines: coinFace('536', 'ดอลลาร์ / ปี') });
    cut(t100 - .3, view(11.1, 1.45, 10));
    L(t100, K('ต้องมีหุ้นอยู่ก่อน'), '1 แผ่น = 1 หุ้น');
    R(t100 + 1.5, K('ต้องมีหุ้นอยู่ก่อน'), at(sh100), { value: '100', unit: 'หุ้น', label: 'หุ้น J&J ที่ถือ', mat: 'alu', side: 1, lift: -20 });
    R(t536 + .8, K('ต้องมีหุ้นอยู่ก่อน'), pt(11.85, TOP + .1, .25), { value: '536', unit: 'ดอลลาร์ / ปี', label: 'ปันผลทั้งปี', mat: 'brass', side: 1, lift: 200 });
    V(tKeep, K('ต้องมีหุ้นอยู่ก่อน'), 'ได้เงินสด โดยหุ้นยังอยู่ครบ', null, 330);
    // D · the XD date: hold the share before it
    const tHold = K('ต้องมีหุ้นอยู่ก่อน'), tXD = K('วัน XD คือ 26'), tPay = K('จ่ายเงินจริง'), tLate = K('ถ้าซื้อในวัน XD'), tY = K('dividend yield');
    const dx = d => 13.8 + d * .2;  // d = days from 18 May; 26 May = 8, 9 Jun = 22
    inlay.line([[13.6, .45], [19.2, .45]], .012);
    for (let d = 0; d <= 26; d++) inlay.line([[dx(d), .45], [dx(d), d === 8 || d === 22 ? .62 : .52]], d === 8 || d === 22 ? .016 : .008);
    inlay.text(dx(8), .76, '26 พ.ค.', .12); inlay.text(dx(8), .94, 'วัน XD', .1);
    inlay.text(dx(22), .76, '9 มิ.ย.', .12); inlay.text(dx(22), .94, 'วันจ่ายเงิน', .1);
    const early = P.stack({ x: dx(3), z: -.05, n: 1, geo: 'plate', mat: 'alu', t0: tHold + .4, t1: tHold + .8, drop: .4 });
    const late = P.stack({ x: dx(11), z: -.05, n: 1, geo: 'plate', mat: 'slate', t0: tLate + .3, t1: tLate + .7, drop: .4 });
    const pay = P.stack({ x: dx(22), z: -.2, n: 67, ruler: 10, t0: tPay + .3, t1: tPay + 1.6 });
    k.patch(dx(8) - .1, .3, dx(26) - dx(8) + .2, .32, '#d4521c', tLate + .2, tY - .3);
    cut(tHold - .3, view(16.7, .75, 8.4, { el: .34 }));
    T(tHold, tY - .4, 'วัน XD (ขึ้นเครื่องหมาย)', 'ต้องมีหุ้นก่อนวันนี้ จึงได้ปันผลรอบนั้น');
    R(tHold + 1, tLate, at(early), { value: 'ถือก่อน XD', label: 'ได้ปันผลรอบนี้', mat: 'alu', side: -1, vsize: 46 });
    R(tPay + 1.2, tY - .3, at(pay), { value: '1.34', unit: 'ดอลลาร์ / หุ้น', label: 'เงินเข้า 9 มิ.ย.', mat: 'brass', side: 1 });
    R(tLate + .8, tY - .3, at(late), { value: 'รอบนี้ไม่ได้', label: 'ซื้อวัน XD หรือหลังจากนั้น', mat: 'slate', side: -1, vsize: 46, accent: true });
    S(tHold, tY - .3, 'ที่มา: Johnson & Johnson · 8-K (14 เม.ย. 2026)');
    // E · dividend yield = dividend ÷ price (1 plate = $1, 1 coin = $1)
    const tP = K('หุ้นราคา 100'), tD = K('จ่ายปันผลปีละ 3'), t3 = K('อัตราปันผลคือ 3%'), tMk = K('ถ้าดูทั้งตลาด');
    const price = P.stack({ x: 21.2, n: 100, geo: 'plate', mat: 'alu', ruler: 10, t0: tP + .2, t1: tP + 2.2 });
    const div3 = P.stack({ x: 22.05, z: .1, n: 3, t0: tD + .3, t1: tD + 1.1, drop: .4 });
    cut(tY - .5, view(21.9, 1.45, 10));
    T(tY, tMk, 'อัตราปันผล (dividend yield)', 'ปันผลทั้งปี ÷ ราคาหุ้น');
    L(tP, tMk, '1 แผ่น = 1 ดอลลาร์ · 1 เหรียญ = 1 ดอลลาร์');
    R(tP + 1.6, tMk, at(price), { value: '100', unit: 'ดอลลาร์', label: 'ราคาหุ้น', mat: 'alu', side: 1, lift: -20 });
    R(tD + 1, tMk, at(div3), { value: '3', unit: 'ดอลลาร์ / ปี', label: 'ปันผลทั้งปี', mat: 'brass', side: 1, lift: -60, dx: 140 });
    V(t3, tMk, '3 ÷ 100 = 3%', 'เงินทุก 100 ดอลลาร์ ให้เงินสดปีละ 3 ดอลลาร์', 330);
    // F · the whole market's median
    const t283 = K('ราว 2.83%'), tNone = K('บางตัวไม่จ่ายเลย');
    k.pk({ x: 24.6, z: .1, r: .55, at: tMk + .8, lines: coinFace('2.83%', 'ค่ากลาง', 'S&P 500') });
    inlay.ring(25.9, .05, .2, .012, [.04, .03]); inlay.text(25.9, .45, 'ไม่จ่าย', .1);
    cut(tMk - .2, view(25, .3, 5.6, { el: .36 }));
    R(t283 + .4, END, pt(24.6, TOP + .1, .1), { value: '2.83%', label: 'ค่ากลางอัตราปันผล S&P 500 · 1960–2025', mat: 'brass', side: -1, lift: 150, dx: 60 });
    R(tNone + .3, END, pt(25.9, TOP, .05), { value: 'ไม่จ่ายเลย', label: 'บางบริษัท', mat: 'slate', side: 1, vsize: 46, lift: 120 });
    S(tMk, END, 'ที่มา: Hartford Funds (2026)');
    return k.finish(27);
  } },

  // ———————————————— 2 · ขึ้นปันผลติดต่อกันหลายสิบปี ————————————————
  2: { len: 17, make(ctx) {
    const { K, P, inlay } = ctx, k = kit(ctx, 2, 'ขึ้นปันผลติดต่อกันหลายสิบปี');
    const { cut, view, R, V, T, L, S, B, at, atN, pt } = k;
    // A · P&G: 136 years paid (alu), the last 70 raised every year (brass). 1 plate = 1 year
    const tPG = K('Procter & Gamble'), t136 = K('136 ปี'), t70 = K('ขึ้นปันผลติดต่อกันมาแล้ว 70'), t3 = K('ขึ้นอีก 3%');
    const tUp = K('ขึ้นปันผลให้ทุกปี');
    for (let i = 0; i < 8; i++) P.stack({ x: -2.3 + i * .36, z: .1, n: 4 + i * 3, ruler: 10, t0: tUp - .4 + i * .32, t1: tUp + .4 + i * .32 });
    inlay.text(-1.04, .6, 'ขึ้นทุกปี', .12);
    const pg0 = P.stack({ x: 2, n: 66, geo: 'plate', mat: 'alu', ruler: 10, t0: t136 - .2, t1: t136 + 2.2 });
    const pg1 = P.stack({ x: 2, n: 70, geo: 'plate', mat: 'brass', ruler: 10, from: 66, t0: t70 + .1, t1: t70 + 2.6 });
    inlay.text(2, .55, 'P&G', .14, { f: 'Kanit', w: 700 });
    cut(0, view(-1.0, .45, 5.4, { el: .3 }));
    cut(tPG - .3, view(2.1, 1.0, 7.0), 2.4);
    cut(t136 + .2, view(2.2, 2.0, 12.4), 3.0);
    T(tPG, t70, 'Procter & Gamble (P&G)', 'Pampers · Tide · Gillette · Oral-B');
    L(t136, K('Coca-Cola ขึ้นปันผล'), '1 แผ่น = 1 ปี');
    S(t136, K('Coca-Cola ขึ้นปันผล'), 'ที่มา: P&G · 8-K (เม.ย. 2026)');
    R(t136 + 1.4, t70, at(pg0), { value: '136 ปี', label: 'จ่ายปันผลต่อเนื่อง ตั้งแต่ 1890', mat: 'alu', side: 1 });
    B(t70 + 2.4, K('Coca-Cola ขึ้นปันผล') + 2, at(pg0, 0), atN([pg0, pg1], 0), '70 ปี ขึ้นทุกปี', -1);
    R(t3, K('Coca-Cola ขึ้นปันผล'), atN([pg0, pg1]), { value: '1.0885', unit: 'ดอลลาร์ / ไตรมาส', label: 'ล่าสุด เม.ย. 2026 · +3%', mat: 'brass', side: 1 });
    // B · Coca-Cola 64, J&J 64 (brass = years of increases)
    const tKO = K('Coca-Cola ขึ้นปันผล'), t053 = K('0.53'), t212 = K('รวมทั้งปี 2.12'), tJ = K('ก็ขึ้นปันผลติดต่อกันมา 64'), tSame = K('สามบริษัทนี้');
    const ko = P.stack({ x: 3.5, n: 64, geo: 'plate', mat: 'brass', ruler: 10, t0: tKO + .2, t1: tKO + 2.4 });
    const jj = P.stack({ x: 4.7, n: 64, geo: 'plate', mat: 'brass', ruler: 10, t0: tJ + .1, t1: tJ + 2.2 });
    inlay.text(3.5, .55, 'Coca-Cola', .12, { f: 'Kanit', w: 700 }); inlay.text(4.7, .55, 'J&J', .14, { f: 'Kanit', w: 700 });
    cut(tKO - .3, view(3.4, 1.9, 10.8), 2.4);
    L(tKO, K('Coca-Cola บริษัทเดียว'), '1 แผ่น = 1 ปี · ทองเหลือง = ปีที่ขึ้นปันผล');
    R(tKO + 1.8, t053, at(ko), { value: '64 ปี', label: 'Coca-Cola ขึ้นติดต่อกัน', mat: 'brass', side: 1 });
    R(t053, tJ, at(ko), { value: '0.53', unit: 'ดอลลาร์ / ไตรมาส', label: 'Coca-Cola ปี 2026', mat: 'brass', side: 1 });
    V(t212, tJ + .2, 'ทั้งปี 2.12 ดอลลาร์', 'ปีก่อน 2.04 ดอลลาร์', 330, 50);
    R(tJ + 1.6, tSame, at(jj), { value: '64 ปี', label: 'Johnson & Johnson ขึ้นติดต่อกัน', mat: 'brass', side: 1 });
    S(tKO, K('Coca-Cola บริษัทเดียว'), 'ที่มา: Coca-Cola 10-K (ก.พ. 2026) · J&J 8-K (เม.ย. 2026)');
    // everyday things: paper tags in front of each tower
    const tag = (x, z, word, at, yaw = 0) => k.cd({ w: .92, d: .36, x, z, at, yaw, draw: (g, w, h) => {
      g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1c1d20'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = '#1c1d20'; g.font = '500 170px Mitr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, w / 2, h / 2 + 8);
    } });
    tag(1.5, .78, 'แปรงฟัน', K('แปรงฟัน'), .08); tag(2.5, .78, 'ผ้าอ้อม', K('ซื้อผ้าอ้อม'), -.06);
    tag(3.5, .78, 'น้ำอัดลม', K('ดื่มน้ำอัดลม'), .05); tag(4.7, .78, 'ยา', K('กินยา'), -.04);
    cut(tSame - .2, view(3.3, .7, 7.4, { el: .46, ox: .2 }), 2.4);
    T(tSame, K('Coca-Cola บริษัทเดียว'), 'ของที่คนใช้ทุกวัน', 'เศรษฐกิจดีหรือแย่ ก็ยังต้องใช้');
    V(K('รายได้เลยค่อนข้าง'), K('Coca-Cola บริษัทเดียว'), 'รายได้สม่ำเสมอ → วางแผนปันผลได้ยาว', null, 330, 50);
    // C · Coca-Cola's 2025 cash: 88 coins (1 coin = 100 million dollars), then it spreads out to holders
    const tCash = K('8,779'), tFlow = K('ไปหาผู้ถือหุ้น'), tAr = K('Dividend Aristocrats');
    const cash = P.stack({ x: 8.2, n: 88, ruler: 10, t0: tCash + .1, t1: tCash + 2.6 });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, d = P.stack({ x: 8.2 + Math.cos(a) * .95, z: Math.sin(a) * .75, n: 0, t0: 0 });
      P.move(cash, d, 11, tFlow + .2 + i * .35, .9);
    }
    cut(tCash - .4, view(8.2, 1.25, 8.4, { el: .32 }));
    cut(tFlow - .2, view(8.2, .5, 6.4, { el: .42 }), 2.4);
    L(tCash, tAr, '1 เหรียญ = 100 ล้านดอลลาร์');
    S(tCash, tAr, 'ที่มา: Coca-Cola 10-K (ก.พ. 2026)');
    R(tCash + 2.2, tAr, pt(8.2, TOP + 88 * PITCH, 0), { value: '8,779', unit: 'ล้านดอลลาร์', label: 'Coca-Cola จ่ายปันผลรวม ปี 2025', mat: 'brass', side: 1, lift: 40 });
    V(tFlow + 1, tAr, 'เงินสดจริง ไหลไปหาผู้ถือหุ้น', null, 330, 50);
    // D · the aristocrats: ≥25 years (gauge), at least 40 companies, equal weight, reviewed each January
    const t25 = K('อย่างน้อย 25 ปี'), t40 = K('อย่างน้อย 40 บริษัท'), tEq = K('น้ำหนักเท่าๆ'), tJan = K('ทบทวนรายชื่อ'), tETF = K('กองทุน ETF');
    const gauge = P.stack({ x: 11.1, n: 25, geo: 'plate', mat: 'alu', ruler: 5, t0: t25 + .1, t1: t25 + 1.3 });
    inlay.text(11.1, .55, 'เกณฑ์', .11);
    inlay.rect(11.85, -1.0, 3.3, 1.95, .014); inlay.text(13.5, 1.22, 'ดัชนีขุนนางปันผล', .13);
    const grid = [];
    for (let c = 0; c < 8; c++) for (let r = 0; r < 5; r++) {
      const i = c * 5 + r;
      grid.push(P.stack({ x: 12.2 + c * .37, z: -.74 + r * .36, n: 10, t0: t40 + .2 + i * .07, t1: t40 + .7 + i * .07, drop: .25 }));
    }
    k.cd({ w: 1.05, d: .5, x: 12.4, z: 1.45, x1: 12.6, z1: 1.2, at: tETF + .1, moveAt: tETF + .7, yaw: .08, draw: (g, w, h) => {
      g.fillStyle = '#f4efe6'; g.fillRect(0, 0, w, h); g.fillStyle = '#d4521c'; g.fillRect(0, 0, 22, h);
      g.fillStyle = '#1c1d20'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '700 250px Kanit'; g.fillText('ETF', 70, h * .44);
      g.font = '500 82px Mitr'; g.fillText('ลงทุนตามดัชนีนี้', 520, h * .44);
    } });
    cut(tAr - .3, view(13.9, .45, 8.0, { el: .42, ox: .3 }), 2.4);
    T(tAr, tETF + 4, 'Dividend Aristocrats · ขุนนางปันผล', 'หุ้นใน S&P 500 ที่ขึ้นปันผลทุกปี');
    R(t25 + 1, tJan, at(gauge), { value: '25 ปี', label: 'ขึ้นติดต่อกันอย่างน้อย', mat: 'alu', side: -1, lift: 60 });
    R(t40 + 2.4, tEq, pt(14.8, TOP + 10 * PITCH, -.74), { value: '40', unit: 'บริษัทขึ้นไป', label: 'อย่างน้อย', mat: 'brass', side: 1, lift: 120 });
    R(tEq, tETF + 4, pt(14.8, TOP + 10 * PITCH, -.74), { value: 'เท่าๆ กัน', label: 'น้ำหนักทุกบริษัท', mat: 'brass', side: 1, vsize: 52, lift: 120 });
    V(tJan, tETF + 4, 'ทบทวนรายชื่อทุกมกราคม', null, 330, 46);
    S(t25, END, 'ที่มา: ProShares NOBL · หนังสือชี้ชวน (ก.ย. 2026)');
    return k.finish(17);
  } },

  // ———————————————— 3 · ปันผลทบต้น เงินงอกแค่ไหน ————————————————
  3: { len: 19, make(ctx) {
    const { K, P, inlay } = ctx, k = kit(ctx, 3, 'ปันผลทบต้น เงินงอกแค่ไหน');
    const { cut, view, R, V, T, L, S, B, at, atN, pt, N } = k;
    // A · the loop: dividends buy more shares, which pay more dividends
    const tA = K('ปันผลปีละไม่กี่'), tBuy = K('ถ้าเอาไปซื้อหุ้นเพิ่ม'), tMore = K('ก็จะจ่ายปันผลให้เราอีก'), tComp = K('แบบทบต้น');
    const base = P.stack({ x: 2, n: 12, geo: 'plate', mat: 'alu', t0: tA + .1, t1: tA + 1.2 });
    const rounds = [[tBuy - .4, 2], [tMore - .2, 3], [tComp + .1, 4]];
    rounds.forEach(([t, n], i) => {
      const c = P.stack({ x: 2.9, z: .25, n, t0: t, t1: t + .6, drop: .35 });
      P.move(c, base, n, t + 1.0, .7);
    });
    inlay.text(2, .55, 'หุ้น', .12); inlay.text(2.9, .7, 'ปันผล', .11);
    cut(0, view(2.3, .45, 4.4, { el: .36 }));
    T(tA, tComp + 3.5, 'ปันผล → ซื้อหุ้นเพิ่ม → ปันผลมากขึ้น', 'เหรียญทองเหลืองในกอง = หุ้นที่ซื้อด้วยปันผล');
    // B · Hartford: $10,000 in 1960 → 1.14 M (price only) vs 7.58 M (reinvested). 1 plate = $100,000
    const tH = K('Hartford Funds คำนวณ'), t114 = K('1.14 ล้าน'), tRe = K('แต่ถ้าเอาปันผลไปลงทุนต่อ'), t66 = K('6.6 เท่า'), t85 = K('ราว 85%'), tBH = K('วอร์เรน บัฟเฟตต์');
    const t10k = K('ถ้าลงทุน 10,000'), A = P.stack({ x: 5.9, n: 11, geo: 'plate', mat: 'alu', ruler: 10, t0: t10k + .6, t1: Math.max(t10k + 3, t114 + .6) });
    const B0 = P.stack({ x: 7.1, n: 11, geo: 'plate', mat: 'alu', ruler: 10, t0: tRe + .2, t1: tRe + 1.2 });
    const B1 = P.stack({ x: 7.1, n: 65, geo: 'plate', mat: 'brass', ruler: 10, from: 11, t0: tRe + 1.4, t1: tRe + 4.4 });
    inlay.text(6.5, 1.0, 'เริ่ม 10,000 ดอลลาร์ ปี 1960', .11);
    inlay.text(5.9, .55, 'ไม่ลงทุนต่อ', .1); inlay.text(7.1, .55, 'ลงทุนต่อ', .1);
    cut(tH - .3, view(6.6, 1.0, 7.6));
    T(tH, t66, 'ลงทุน 10,000 ดอลลาร์ ใน S&P 500', 'ปี 1960 ถึงสิ้นปี 2025');
    L(tH, tBH, '1 แผ่น = 100,000 ดอลลาร์');
    S(tH, tBH, 'ที่มา: Hartford Funds · The Power of Dividends (2026)');
    R(Math.max(t10k + 3, t114 + .6), tBH, at(A), { value: '1.14', unit: 'ล้านดอลลาร์', label: 'ไม่เอาปันผลลงทุนต่อ', mat: 'alu', side: -1, lift: 30 });
    R(tRe + 4, tBH, atN([B0, B1]), { value: '7.58', unit: 'ล้านดอลลาร์', label: 'เอาปันผลลงทุนต่อ', mat: 'brass', side: 1 });
    V(t66, t85, 'มากกว่าราว 6.6 เท่า', 'จากเงินก้อนเดียวกัน', 300);
    B(t85, tBH, atN([B0, B1], 0), at(B0, 0), 'ราว 85%', -1);
    V(t85 + .4, tBH, 'ราว 85% มาจากปันผลที่ลงทุนต่อ', 'และพลังของการทบต้น', 300, 50);
    // C · Berkshire & Coca-Cola. 1 plate / 1 coin = 25 million dollars
    const t1300 = K('ใช้เงินราว 1,300'), t75 = K('ได้ปันผลจากโค้ก 75'), t704 = K('704'), t816 = K('816'), t63 = K('ราว 63%'), t28k = K('28,000'), tQ = K('บัฟเฟตต์เขียนไว้'), tL = K('บทเรียนคือ');
    const tBuy0 = K('ทยอยซื้อ'), cost = P.stack({ x: 10.4, n: 52, geo: 'plate', mat: 'alu', ruler: 10, t0: tBuy0 + .2, t1: Math.max(tBuy0 + 2, t1300 + .4) });
    const c94 = P.stack({ x: 11.35, n: 3, t0: t75 + .2, t1: t75 + .8 });
    const c22 = P.stack({ x: 11.95, n: 28, ruler: 10, t0: t704 + .1, t1: t704 + 1.4 });
    const c25 = P.stack({ x: 12.55, n: 33, ruler: 10, t0: t816 + .1, t1: t816 + 1.5 });
    const val = P.stack({ x: 14.6, n: 1120, geo: 'plate', mat: 'alu', ruler: 100, t0: t28k + .2, t1: t28k + 3.4, drop: .3 });
    inlay.text(10.4, .55, 'เงินที่ลงไป', .1); inlay.text(11.35, .55, '1994', .1, { f: 'IBM Plex Mono', w: 600 });
    inlay.text(11.95, .55, '2022', .1, { f: 'IBM Plex Mono', w: 600 }); inlay.text(12.55, .55, '2025', .1, { f: 'IBM Plex Mono', w: 600 });
    inlay.text(14.6, .55, 'มูลค่าหุ้นที่ถือ', .1);
    cut(tBH - .3, view(11.1, .75, 6.4));
    T(tBH, t28k, 'Berkshire ถือหุ้น Coca-Cola', 'ซื้อครบ 400 ล้านหุ้น ปี 1994');
    L(t1300, tQ, '1 แผ่น / 1 เหรียญ = 25 ล้านดอลลาร์');
    S(tBH, tL, 'ที่มา: จดหมายผู้ถือหุ้น Berkshire ปี 2022 และ 2025');
    R(t1300 + 1.6, t75, at(cost), { value: '1,300', unit: 'ล้านดอลลาร์', label: 'เงินที่ลงไป', mat: 'alu', side: -1 });
    R(t75 + .8, t704, at(c94), { value: '75', unit: 'ล้าน', label: 'ปันผลปี 1994', mat: 'brass', side: 1, lift: 60 });
    R(t704 + 1.3, t816, at(c22), { value: '704', unit: 'ล้าน', label: 'ปันผลปี 2022', mat: 'brass', side: 1 });
    R(t816 + 1.4, t28k, at(c25), { value: '816', unit: 'ล้าน', label: 'ปันผลปี 2025', mat: 'brass', side: 1 });
    // 2025's dividend measured against the money put in: a level line from the coin pile to the cost stack
    k.M(t63, t28k, (al, t) => {
      const y = TOP + 33 * PITCH, a = k.pj(12.55, y, 0), b = k.pj(10.4, y, 0), c = k.pj(10.4, TOP + 52 * PITCH, 0);
      if (!a || !b || !c) return;
      k.O.line([a, b], al, '#d4521c', 2.4); k.O.line([[b[0] - 30, c[1]], [b[0] + 30, c[1]]], al, '#1c1d20', 2);
    });
    V(t63, t28k, 'ปันผลปีเดียว ≈ 63%', 'ของเงินที่ลงไปตอนแรก', 300, 54);
    // the market value tower: crane up with the landing top, then the whole needle
    cut(t28k - .4, view(14.0, 1.2, 9.0, { ox: 0 }), 1.0);
    // the camera rides the top of the landing pile: height at fraction f of the cascade is H·f^(1/.85)
    for (const f of [.25, .5, .75, 1]) k.key(t28k + .2 + 3.2 * f, view(14.6, TOP + 1120 * PITCH * Math.pow(f, 1 / .85) - .3, 9.5, { el: .12, ox: 0 }));
    k.cut(t28k + 3.6, view(13.6, 14.4, 72, { el: .05, ox: 0 }), 2.6);
    R(t28k + 3.2, tL, at(val), { value: '28,000', unit: 'ล้านดอลลาร์', label: 'มูลค่าหุ้นโค้ก สิ้นปี 2025', mat: 'alu', side: 1, lift: -40 });
    R(t28k + 5.6, tL, at(cost), { value: '1,300', unit: 'ล้าน', label: 'ทุน', mat: 'alu', side: -1, lift: 90, vsize: 48 });
    // the quote and the lesson
    cut(tL - .3, view(11.9, .7, 6.8, { el: .3 }), 3.0);
    N(tQ + .3, tL, [['“สิ่งที่ต้องทำ มีแค่เอาเช็คปันผลของโค้ก', F.th(38)], ['ไปขึ้นเงินทุกไตรมาส', F.th(38)], ['ปันผลโตขึ้นทุกปี แน่นอนเหมือนวันเกิด”', F.thB(38), '#d4521c'], ['— วอร์เรน บัฟเฟตต์ (ถอดความ, จดหมายปี 2022)', F.mono(22), 'rgba(28,29,32,.62)']], 120, 260, 860);
    V(tL, END, 'อย่าดูแค่ปันผลวันนี้', 'ดูว่าปันผลโตขึ้นได้ทุกปีไหม', 300);
    return k.finish(17);
  } },

  // ———————————————— 4 · ตลาดแย่ ปันผลช่วยอะไร ————————————————
  4: { len: 18, make(ctx) {
    const { K, P, inlay } = ctx, k = kit(ctx, 4, 'ตลาดแย่ ปันผลช่วยอะไร');
    const { cut, view, R, V, T, L, S, B, at, atN, pt } = k;
    // 0 · when the market tires, the dividend keeps coming (illustration, no numbers)
    const tTired = K('แต่ช่วงที่ตลาดเหนื่อย'), tHero = K('กลายเป็นพระเอก');
    const px0 = P.stack({ x: -2.3, n: 60, geo: 'plate', mat: 'alu', ruler: 10, t0: .4, t1: Math.min(3.2, tTired - .2) });
    P.remove(px0, 22, tTired + .2, 1.2, [-.4, 1, -1]);
    const hero = P.stack({ x: -1.4, z: .1, n: 14, ruler: 10, t0: tHero - .3, t1: tHero + .8, drop: .3 });
    inlay.text(-2.3, .55, 'ราคาหุ้น', .1); inlay.text(-1.4, .65, 'ปันผล', .1);
    // A · share of total return from dividends: 1 plate = 1 percentage point of 100
    const t33 = K('ราว 33%'), t73 = K('ถึง 73%'), t00 = K('ทศวรรษ 2000'), t18 = K('ราว 1.8%'), tDn = K('แล้วตอนตลาดร่วงแรง');
    const tH4 = K('Hartford ดูข้อมูล'), a0 = P.stack({ x: 2, n: 67, geo: 'plate', mat: 'alu', t0: tH4 + .4, t1: Math.max(tH4 + 2.6, t33 - .2) });
    const a1 = P.stack({ x: 2, n: 33, geo: 'plate', mat: 'brass', from: 67, t0: Math.max(tH4 + 2.7, t33), t1: Math.max(tH4 + 3.8, t33 + 1.2) });
    const b0 = P.stack({ x: 3.2, n: 27, geo: 'plate', mat: 'alu', t0: t73 - .3, t1: t73 + .6 });
    const b1 = P.stack({ x: 3.2, n: 73, geo: 'plate', mat: 'brass', from: 27, t0: t73 + .7, t1: t73 + 2.3 });
    inlay.text(2, .55, '1940–2025', .1, { f: 'IBM Plex Mono', w: 600 }); inlay.text(3.2, .55, 'ทศวรรษ 1970', .1);
    cut(0, view(-1.8, 1.0, 7.2));
    cut(tH4 - .4, view(2.6, 1.45, 10), 3);
    R(tHero + .9, tH4, at(hero), { value: 'พระเอก', label: 'ปันผลยังจ่ายเข้ามา', mat: 'brass', side: 1, vsize: 52, accent: true });
    T(K('Hartford ดูข้อมูล'), t00, 'ปันผล คิดเป็นกี่ % ของผลตอบแทนรวม', 'S&P 500');
    L(tH4, tDn, '100 แผ่น = ผลตอบแทนรวม · ทองเหลือง = ส่วนที่มาจากปันผล');
    S(tH4, END, 'ที่มา: Hartford Funds (2026)');
    B(Math.max(tH4 + 3.8, t33 + 1.2), t00 + 1, atN([a0, a1], 0), at(a0, 0), 'ราว 33%', -1);
    R(t73 + 2.3, t00 + 1, atN([b0, b1]), { value: '73%', label: 'ทศวรรษ 1970 ตลาดให้ผลต่ำ', mat: 'brass', side: 1 });
    // B · the 2000s: total return negative, dividends still ~1.8%/yr
    const tStill = K('แต่ปันผลยังให้'); k.pk({ x: 5.4, z: .1, r: .5, at: tStill + .2, lines: coinFace('1.8%', 'ต่อปี', 'ปันผล 2000s') });
    inlay.ring(6.6, .05, .24, .012, [.05, .035]); inlay.text(6.6, .5, 'ผลตอบแทนรวม', .09);
    cut(t00 - .3, view(5.9, .4, 6.2, { el: .36 }));
    R(t00 + 2, tDn + 1.2, pt(6.6, TOP, .05), { value: 'ติดลบ', label: 'ผลตอบแทนรวม ทศวรรษ 2000', mat: 'slate', side: 1, vsize: 52, lift: 140 });
    R(tStill + .9, tDn + 1.2, pt(5.4, TOP + .1, .1), { value: '1.8%', unit: 'ต่อปี', label: 'ปันผล ยังจ่ายอยู่', mat: 'brass', side: -1, lift: 150 });
    // C · drawdowns ≥10% since 1973: payers −14.4%, equal-weight −19%, non-payers −28.2%. 1 plate = 1% of value
    const t144 = K('ลดลงเฉลี่ยราว 14.4'), t19 = K('ลดลงราว 19'), t282 = K('28.2'), tCalm = K('ไม่ได้แปลว่า'), tPol = K('แบ่งหุ้นตามนโยบายปันผล');
    const dd = [['brass', 8.6, 14, t144, '−14.4%', 'จ่ายปันผล'], ['alu', 9.8, 19, t19, '−19%', 'ดัชนีน้ำหนักเท่ากัน'], ['slate', 11.0, 28, t282, '−28.2%', 'ไม่จ่ายปันผล']]
      .map(([mat, x, n, t, v, lab], i) => {
        const s = P.stack({ x, n: 100, geo: 'plate', mat, ruler: mat === 'slate' ? 0 : 10, t0: tDn + .6 + i * .5, t1: tDn + 2.6 + i * .5 });
        P.remove(s, n, t + .3, 1.0, [0, 1, -1]);
        inlay.text(x, .55, lab, .095);
        return { s, t, v, lab, mat };
      });
    cut(tDn + .6, view(9.8, 1.45, 10, { ox: 1.4 }));
    T(tDn, tCalm, 'ตอน S&P 500 ร่วงตั้งแต่ 10% ขึ้นไป', 'เฉลี่ยตั้งแต่ปี 1973');
    L(tDn, tPol, '1 แผ่น = 1% ของมูลค่า');
    dd.forEach((d, i) => R(d.t + 1.2, tPol, at(d.s), { value: d.v, label: d.lab, mat: d.mat, side: i === 2 ? 1 : -1, accent: i === 0, vsize: 56, lift: i === 1 ? 140 : 70, dx: 70 }));
    V(tCalm + .3, tPol, 'ร่วงน้อยกว่า และยังได้เงินสดระหว่างทาง', null, 820, 46);
    // D · $100 in 1973: raisers → 17,375; non-payers → 888. 1 plate = $100
    const t102 = K('10.2%'), tIn = K('ถ้าลงทุน 100 ดอลลาร์'), t173 = K('17,375'), t888 = K('888'), tCav = K('แต่ต้องจำไว้');
    const g0 = P.stack({ x: 14.7, n: 1, geo: 'plate', mat: 'brass', t0: tIn + .2, t1: tIn + .6, drop: .4 });
    const g1 = P.stack({ x: 14.7, n: 173, geo: 'plate', mat: 'brass', ruler: 10, from: 1, t0: t173 - .2, t1: t173 + 3.6 });
    const n0 = P.stack({ x: 15.9, n: 1, geo: 'plate', mat: 'slate', t0: tIn + .5, t1: tIn + .9, drop: .4 });
    const n1 = P.stack({ x: 15.9, n: 8, geo: 'plate', mat: 'slate', from: 1, t0: t888 + .1, t1: t888 + .9 });
    inlay.text(14.7, .55, 'ขึ้น/เริ่มจ่ายปันผล', .095); inlay.text(15.9, .55, 'ไม่จ่ายปันผล', .095);
    cut(tPol - .3, view(14.5, .55, 6.6));
    T(tPol, tCav, 'แบ่งหุ้นตามนโยบายปันผล', '1973–2025');
    k.pk({ x: 13.3, z: .15, r: .5, at: t102 + .2, lines: coinFace('10.2%', 'ต่อปี', '1973–2025') });
    R(t102 + .9, tIn + 1, pt(13.3, TOP + .1, .15), { value: '10.2%', unit: 'ต่อปี', label: 'กลุ่มที่ขึ้นหรือเริ่มจ่ายปันผล', mat: 'brass', side: 1, lift: 160 });
    V(K('แกว่งน้อยที่สุด'), tIn, 'แกว่งน้อยที่สุด', null, 300, 50);
    L(tIn, END, '1 แผ่น = 100 ดอลลาร์');
    cut(t173 + .4, view(15.2, 2.45, 13, { ox: 1.1 }), 3.0);
    R(t173 + 3.4, tCav + .2, atN([g0, g1]), { value: '17,375', unit: 'ดอลลาร์', label: 'ขึ้นหรือเริ่มจ่ายปันผล', mat: 'brass', side: -1, lift: 20 });
    R(t888 + .6, tCav + .2, atN([n0, n1]), { value: '888', unit: 'ดอลลาร์', label: 'ไม่จ่ายปันผล', mat: 'slate', side: 1, lift: 100 });
    V(tCav + .5, END, 'อดีต ไม่รับประกันอนาคต', 'บางช่วง หุ้นปันผลวิ่งช้ากว่าหุ้นเทค', 300, 50);
    return k.finish(18);
  } },

  // ———————————————— 5 · กับดักที่มือใหม่ชอบพลาด ————————————————
  5: { len: 23, make(ctx) {
    const { K, P, inlay } = ctx, k = kit(ctx, 5, 'กับดักที่มือใหม่ชอบพลาด');
    const { cut, view, R, V, T, L, S, B, at, atN, pt, N } = k;
    // A · the yield trap: price halves, dividend unchanged → 3% becomes 6%. 1 plate = $1, 1 coin = $1
    const tA = K('กับดักแรก'), tF = K('จำสูตรได้ไหม'), t50 = K('เหลือ 50'), t6 = K('เป็น 6%'), tPr = K('ตัวเลขดูสวย'), tQ = K('งานวิจัยที่ Hartford อ้างถึง');
    const price = P.stack({ x: 2, n: 100, geo: 'plate', mat: 'alu', ruler: 10, t0: tA + .6, t1: tA + 2.6 });
    const div = P.stack({ x: 2.85, z: .1, n: 3, t0: tA + 2.4, t1: tA + 3.1, drop: .4 });
    P.remove(price, 50, t50 + .2, 1.4, [-.3, 1, -1]);
    inlay.text(2, .55, 'ราคา', .1); inlay.text(2.85, .65, 'ปันผล', .1);
    cut(0, view(2.5, 1.45, 10));
    T(tA, tF, 'กับดักที่ 1', 'เลือกหุ้นที่อัตราปันผลสูงที่สุด');
    L(tF, tQ, '1 แผ่น = 1 ดอลลาร์ · 1 เหรียญ = 1 ดอลลาร์');
    R(tF, t50 + .3, at(price), { value: '100', unit: 'ดอลลาร์', label: 'ราคาหุ้น', mat: 'alu', side: 1, lift: 40 });
    R(t50 + 1.8, tQ, at(price), { value: '50', unit: 'ดอลลาร์', label: 'ราคาร่วง', mat: 'alu', side: 1, lift: 40, accent: true });
    R(tF + .6, tQ, at(div), { value: '3', unit: 'ดอลลาร์ / ปี', label: 'ปันผลเท่าเดิม', mat: 'brass', side: 1, lift: 40 });
    V(tF + 2.6, t6, 'อัตราปันผล 3%', null, 300);
    V(t6, tPr, 'อัตราปันผล 6%', 'เพราะราคาร่วง ไม่ใช่เพราะปันผลเพิ่ม', 300);
    V(tPr, tQ, 'ตัวเลขสวย อาจเป็นสัญญาณอันตราย', 'ปันผลก้อนนั้นอาจถูกตัด', 300, 50);
    // B · five yield groups: wins vs S&P 500 out of 10 periods (group 2: 6; the others: half)
    const t6of10 = K('6 ใน 10'), tPay = K('payout ratio');
    const Qs = [5, 6, 5, 5, 5].map((w, i) => {
      const s = P.stack({ x: 5.6 + i * .78, n: 10, geo: 'plate', mat: kk => kk < w ? 'brass' : 'slate', t0: tQ + 1 + i * .4, t1: tQ + 2 + i * .4, drop: .2 });
      inlay.text(5.6 + i * .78, .5, `กลุ่ม ${i + 1}`, .1);
      return s;
    });
    inlay.text(5.6, .7, 'ปันผลสูงสุด', .085); inlay.text(5.6 + 4 * .78, .7, 'ปันผลต่ำสุด', .085);
    cut(tQ - .3, view(7.2, .3, 6.2, { el: .3, ox: .1 }));
    T(tQ, tPay, 'แบ่งหุ้นปันผลเป็น 5 กลุ่ม ตามอัตราปันผล', 'ชนะ S&P 500 กี่ช่วง จาก 10 ช่วงเวลา');
    L(tQ, tPay, 'ทองเหลือง = ช่วงที่ชนะ S&P 500 · เทา = แพ้');
    S(tQ, END, 'ที่มา: Hartford Funds / Wellington (2026)');
    R(K('ไม่ใช่กลุ่มที่ชนะ'), tPay, at(Qs[0]), { value: '5 ใน 10', label: 'กลุ่ม 20% ปันผลสูงสุด', mat: 'brass', side: -1, vsize: 52, lift: 120 });
    R(t6of10, tPay, at(Qs[1]), { value: '6 ใน 10', label: 'กลุ่มรองลงมา · ชนะบ่อยสุด', mat: 'brass', side: 1, vsize: 52, accent: true, lift: 150 });
    // C · payout ratio: 100 plates = profit; coins = the share paid out (72 vs 49); profit falls → can't cover it
    const t72 = K('72%'), t49 = K('ราว 49%'), tFall = K('ถ้าวันไหนกำไรลดลง'), tW = K('Walgreens');
    const pr1 = P.stack({ x: 10.2, n: 100, geo: 'plate', mat: 'alu', ruler: 10, t0: tPay + .2, t1: tPay + 2 });
    const pa1 = P.stack({ x: 10.95, n: 72, ruler: 10, t0: t72 - .2, t1: t72 + 1.6 });
    const pr2 = P.stack({ x: 12.2, n: 100, geo: 'plate', mat: 'alu', ruler: 10, t0: tPay + .5, t1: tPay + 2.3 });
    const pa2 = P.stack({ x: 12.95, n: 49, ruler: 10, t0: t49 - .2, t1: t49 + 1.4 });
    P.remove(pr1, 35, tFall + .3, 1.2);
    inlay.text(10.6, .55, 'กลุ่มปันผลสูงสุด', .1); inlay.text(12.6, .55, 'กลุ่มรองลงมา', .1);
    cut(tPay - .3, view(11.6, 1.45, 10.4));
    T(tPay, tW, 'payout ratio', 'สัดส่วนปันผลต่อกำไร');
    L(tPay, tW, 'แผ่น = กำไร 100% · เหรียญ = ส่วนที่จ่ายเป็นปันผล');
    R(t72 + 1.4, tFall, at(pa1), { value: '72%', unit: 'ของกำไร', label: 'กลุ่มปันผลสูงสุด', mat: 'brass', side: -1, dx: 160 });
    R(t49 + 1.2, tW, at(pa2), { value: '49%', unit: 'ของกำไร', label: 'กลุ่มรองลงมา', mat: 'brass', side: 1 });
    R(tFall + 1.6, tW, at(pa1), { value: 'กำไรไม่พอจ่าย', label: 'ต้องตัดปันผล', mat: 'brass', side: -1, accent: true, vsize: 46, dx: 160 });
    // D · Walgreens: −48% to $0.25, then suspended (1 coin = 1 cent)
    const t48 = K('ลดปันผลลง 48%'), tStop = K('หยุดจ่ายปันผลไปเลย'), tI = K('Intel');
    const wba = P.stack({ x: 15.6, n: 48, ruler: 10, t0: tW + .1, t1: tW + 1.4 });
    P.remove(wba, 23, t48 + .5, 1.0); P.remove(wba, 48, tStop + .3, 1.0);
    inlay.text(15.6, .55, 'Walgreens', .11, { f: 'Kanit', w: 700 });
    cut(tW - .3, view(15.9, .6, 5.6, { el: .32 }));
    T(tW, tI, 'Walgreens', 'เครือร้านขายยาใหญ่ของอเมริกา · ปันผลรายไตรมาส');
    L(tW, tI, '1 เหรียญ = 1 เซนต์');
    R(t48 + 1.6, tStop, at(wba), { value: '0.25', unit: 'ดอลลาร์', label: 'ลด 48% · ม.ค. 2024', mat: 'brass', side: 1 });
    R(tStop + 1.4, tI + .5, pt(15.6, TOP, 0), { value: '0', unit: 'ดอลลาร์', label: 'หยุดจ่าย 30 ม.ค. 2025', mat: 'slate', side: 1, accent: true, lift: 120 });
    // E · Intel: layoffs >15%, dividend suspended from Q4
    const tCut = K('กลุ่มที่ลดหรือยกเลิกปันผล');
    const intc = P.stack({ x: 17.6, n: 30, ruler: 10, t0: tI - .2, t1: tI + 1.2 });
    P.remove(intc, 30, K('หยุดจ่ายปันผลตั้งแต่ไตรมาสที่ 4') + .3, 1.0);
    inlay.text(17.6, .55, 'Intel', .12, { f: 'Kanit', w: 700 });
    cut(tI - .3, view(17.7, .55, 5.4, { el: .32 }));
    T(tI, tCut, 'Intel · ปี 2024', 'ลดพนักงานกว่า 15% · หยุดจ่ายปันผลตั้งแต่ไตรมาสที่ 4');
    R(K('หยุดจ่ายปันผลตั้งแต่ไตรมาสที่ 4') + 1.6, tCut, pt(17.6, TOP, 0), { value: 'หยุดจ่าย', label: 'ตั้งแต่ไตรมาสที่ 4', mat: 'slate', side: 1, accent: true, vsize: 52, lift: 120 });
    // F · cutters since 1973: −0.96%/yr, $100 → ~$60 (1 plate = $1)
    const t60 = K('เหลือแค่ราว 60'), tChk = K('ให้ดูสามเรื่อง');
    const cutS = P.stack({ x: 20.2, n: 100, geo: 'plate', mat: 'slate', t0: tCut + .4, t1: tCut + 2.4 });
    P.remove(cutS, 40, t60 + .2, 1.6);
    inlay.text(20.2, .55, 'ลด/ยกเลิกปันผล', .1);
    cut(tCut - .3, view(20.4, 1.45, 10));
    T(tCut, tChk, 'กลุ่มที่ลดหรือยกเลิกปันผล', 'ตั้งแต่ปี 1973 · เฉลี่ยติดลบราว 0.96% ต่อปี');
    L(tCut, tChk, '1 แผ่น = 1 ดอลลาร์');
    R(tCut + 2.2, t60 + .4, at(cutS), { value: '100', unit: 'ดอลลาร์', label: 'เงินเริ่มต้น', mat: 'slate', side: -1 });
    R(t60 + 1.4, tChk + 3, at(cutS), { value: '60', unit: 'ดอลลาร์', label: 'เหลือแค่ราว', mat: 'slate', side: -1, accent: true });
    // the three checks
    cut(tChk - .3, view(18, .6, 9.6, { el: .34 }), 3);
    N(tChk + .3, END, [['ก่อนซื้อหุ้นปันผล ดูสามเรื่อง', F.thB(40), '#d4521c'], ['1.  ปันผลโตต่อเนื่องไหม', F.th(38)], ['2.  จ่ายเกือบหมดกำไรหรือเปล่า', F.th(38)], ['3.  ธุรกิจยังไปต่อได้ไหม', F.th(38)]], 120, 280, 760);
    return k.finish(23);
  } },

  // ———————————————— 6 · นักลงทุนไทย เริ่มยังไง ————————————————
  6: { len: 21, make(ctx) {
    const { K, P, inlay } = ctx, k = kit(ctx, 6, 'นักลงทุนไทย เริ่มยังไง');
    const { cut, view, R, V, T, L, S, B, at, atN, pt, N } = k;
    // A · withholding on $1 of dividend: 30% default vs 15% under the treaty (1 coin = 1 cent)
    const tTax = K('ก่อนเริ่ม'), t30 = K('คือ 30%'), t15 = K('ไม่เกิน 15%'), tW8 = K('W-8BEN');
    const left = P.stack({ x: 2, n: 100, ruler: 10, t0: tTax + 1, t1: tTax + 3 });
    const right = P.stack({ x: 3.2, n: 100, ruler: 10, t0: tTax + 1.3, t1: tTax + 3.3 });
    P.remove(left, 30, t30 + .3, 1.2, [-.5, 1, -1]); P.remove(right, 15, t15 + .3, .9, [.5, 1, -1]);
    inlay.text(2, .55, 'อัตราปกติ', .1); inlay.text(3.2, .55, 'ตามอนุสัญญา', .1);
    cut(0, view(2.6, 1.45, 10));
    T(tTax, tW8, 'ปันผล 1 ดอลลาร์ ถูกหักภาษีที่อเมริกาก่อน', 'หัก ณ ที่จ่าย ก่อนเข้าบัญชีเรา');
    L(tTax, tW8, '1 เหรียญ = 1 เซนต์');
    S(tTax, tW8, 'ที่มา: IRS · อนุสัญญาภาษีไทย–สหรัฐฯ ข้อ 10');
    R(t30 + 1.6, tW8, at(left), { value: '−30%', label: 'คนต่างชาติ อัตราปกติ', mat: 'brass', side: -1 });
    R(t15 + 1.4, tW8, at(right), { value: '−15%', label: 'คนไทย ตามอนุสัญญาภาษีซ้อน', mat: 'brass', side: 1, accent: true });
    // B · the W-8BEN goes to the broker, not to the IRS
    const tBro = K('แล้วยื่นให้โบรกเกอร์'), tNo = K('ไม่ต้องส่งให้สรรพากร'), tJ = K('ย้อนไปที่ตัวอย่าง');
    inlay.rect(6.2, -.85, 1.3, .9, .014); inlay.text(6.85, -.4, 'โบรกเกอร์', .12);
    inlay.rect(6.2, .35, 1.3, .7, .01); inlay.text(6.85, .7, 'สรรพากรอเมริกา', .1);
    k.cd({ w: .9, d: .62, x: 4.9, z: .3, x1: 6.85, z1: -.4, at: tW8 + .2, moveAt: tBro + .2, yaw: .1, draw: (g, w, h) => {
      g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c1d20'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.font = '600 52px "IBM Plex Mono"'; g.fillText('Form', 60, 110); g.font = '700 190px Kanit'; g.fillText('W-8BEN', 56, 300);
      g.font = '500 60px Mitr'; g.fillText('ยืนยันว่าเป็นคนต่างชาติ', 60, 420);
      g.strokeStyle = 'rgba(28,29,32,.35)'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(60, 500 + i * 60); g.lineTo(w - 60, 500 + i * 60); g.stroke(); }
    } });
    cut(tW8 - .3, view(5.9, .3, 5.2, { el: .55, ox: .1 }));
    T(tW8, tJ, 'แบบฟอร์ม W-8BEN', 'ยื่นให้โบรกเกอร์ ไม่ต้องส่ง IRS');
    S(tW8, tJ, 'ที่มา: IRS · คำแนะนำแบบฟอร์ม W-8BEN');
    R(tNo, tJ, pt(6.85, TOP, .7), { value: 'ไม่ต้องส่ง', label: 'สรรพากรอเมริกา (IRS)', mat: 'slate', side: 1, accent: true, vsize: 46, lift: 120 });
    // C · J&J 100 shares: $536 → about $456 after 15% (1 coin = $10)
    const t456 = K('จะเหลือราว 456'), tTh = K('ส่วนภาษีฝั่งไทย'), tTwo = K('ทางเลือกในการเริ่ม');
    const jj = P.stack({ x: 9.4, n: 54, ruler: 10, t0: tJ + .3, t1: tJ + 1.8 });
    P.remove(jj, 8, K('หลังหัก 15%') + .2, .9, [.4, 1, -1]);
    inlay.text(9.4, .55, 'J&J 100 หุ้น', .11);
    cut(tJ - .3, view(9.6, .75, 5.6));
    L(tJ, tTh, '1 เหรียญ = 10 ดอลลาร์');
    R(tJ + 1.6, K('หลังหัก 15%') + .3, at(jj), { value: '536', unit: 'ดอลลาร์ / ปี', label: 'ปันผลก่อนหักภาษี', mat: 'brass', side: 1 });
    R(t456 + .3, tTh + .4, at(jj), { value: '456', unit: 'ดอลลาร์ / ปี', label: 'หลังหัก 15% เหลือราว', mat: 'brass', side: 1, accent: true });
    N(tTh + .3, tTwo, [['ภาษีฝั่งไทย', F.thB(40)], ['ขึ้นกับกฎการนำเงินได้จากต่างประเทศเข้าไทย', F.th(34)], ['ถามผู้เชี่ยวชาญ หรือกรมสรรพากรก่อน', F.th(34), '#d4521c']], 120, 280, 860);
    // D · single stocks vs an ETF of ≥ 40 companies
    const tEtf = K('แบบที่สอง'), tDrip = K('และถ้ายังไม่ต้องใช้เงิน');
    [[12.0, 30], [12.45, 22], [12.9, 26]].forEach(([x, n], i) => P.stack({ x, n, ruler: 10, t0: tTwo + 1 + i * .3, t1: tTwo + 2 + i * .3 }));
    inlay.text(12.45, .55, 'หุ้นรายตัว', .11);
    inlay.rect(13.75, -.95, 3.1, 1.85, .014); inlay.text(15.3, 1.15, 'ETF ขุนนางปันผล', .12);
    for (let c = 0; c < 8; c++) for (let r = 0; r < 5; r++) {
      const i = c * 5 + r;
      P.stack({ x: 14.05 + c * .36, z: -.72 + r * .34, n: 8, t0: tEtf + .6 + i * .06, t1: tEtf + 1.1 + i * .06, drop: .25 });
    }
    cut(tTwo - .3, view(14.2, .35, 7.6, { el: .42, ox: .1 }), 2.4);
    T(tTwo, tDrip, 'เริ่มได้สองแบบ', 'หุ้นรายตัว หรือ ETF');
    R(tTwo + 2.6, tEtf, pt(12.45, TOP + 30 * PITCH, 0), { value: 'หุ้นรายตัว', label: 'ขึ้นปันผลต่อเนื่อง ไม่จ่ายเกือบหมดกำไร', mat: 'brass', side: -1, vsize: 46 });
    R(tEtf + 3.6, tDrip, pt(16.57, TOP + 8 * PITCH, -.72), { value: '40', unit: 'บริษัทขึ้นไป', label: 'ETF กองเดียว กระจายความเสี่ยง', mat: 'brass', side: 1, lift: 120 });
    // E · DRIP: dividends buy more shares automatically
    const tEnd = K('สุดท้าย');
    const sh = P.stack({ x: 18.6, n: 14, geo: 'plate', mat: 'alu', t0: tDrip + .2, t1: tDrip + 1.2 });
    [[K('DRIP') - .2, 2], [K('DRIP') + 1.6, 3], [K('ทำงานทบต้น') - .4, 4]].forEach(([t, n]) => {
      const c = P.stack({ x: 19.4, z: .25, n, t0: t, t1: t + .5, drop: .35 });
      P.move(c, sh, n, t + .9, .7);
    });
    inlay.text(18.6, .55, 'หุ้น', .11); inlay.text(19.4, .7, 'ปันผล', .1);
    cut(tDrip - .3, view(18.9, .55, 4.8, { el: .34 }));
    T(tDrip, tEnd, 'DRIP', 'เอาปันผลซื้อหุ้นเพิ่มอัตโนมัติ');
    // the ending: a row of piles that grows each year, like fruit on a tree
    [6, 9, 13, 18, 24, 31].forEach((n, i) => P.stack({ x: 19.9 + i * .38, z: -.5, n, ruler: 10, t0: tEnd + .8 + i * .9, t1: tEnd + 1.6 + i * .9 }));
    inlay.text(20.85, .2, 'ปีต่อปี', .11);
    cut(tEnd - .3, view(20.6, .6, 6.4, { el: .3, ox: .2 }), 2.6);
    V(tEnd + .3, END, 'ไม่ใช่ทางรวยเร็ว', 'แต่ให้เวลาทำงานแทนเรา', 300);
    return k.finish(21);
  } },
};
