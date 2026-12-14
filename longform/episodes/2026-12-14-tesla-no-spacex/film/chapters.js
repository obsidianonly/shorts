// The six figures of the Tesla sheet. Each chapter builds its own FIG. with spoken cues (K) and returns camera keys;
// figures of earlier chapters are built with K = () => -1000, so they appear finished on the sheet.
import { INK, RED, WT, DASH, MONO, HAND, prog, easeOut, clamp, poly, rectPts, circPts, knock, hatch, text, dim, balloon, gauge, nib } from './bp.js';

// figure cells (sheet units) and camera framing
const CELL = { 1: [150, 320], 2: [1475, 320], 3: [2800, 320], 4: [150, 1330], 5: [1475, 1330], 6: [2800, 1330] };
const CW = 1250, CHh = 930;
const frameOf = (n, z = .86, dx = 0, dy = 0) => ({ x: CELL[n][0] + CW / 2 + dx, y: CELL[n][1] + CHh / 2 + 70 + dy, z: z * 1.25 });
const WHOLE = { x: 2100, y: 1330, z: .43 };

function kit(els) {
  const at = (t0, draw, o = {}) => { els.push({ t0, draw, ...o }); };
  const line = (t0, pts, d, o = {}) => at(t0, (g, t) => poly(g, pts, prog(t, t0, d), o), o.t1 !== undefined ? { t1: o.t1 } : {});
  const write = (t0, s, x, y, size, o = {}) => at(t0, (g, t) => text(g, s, x, y, size, prog(t, t0, o.d ?? Math.max(.5, s.length * .045)), o), o.t1 !== undefined ? { t1: o.t1 } : {});
  const figLabel = (n, t0, title) => {
    const [x, y] = CELL[n];
    write(t0, `FIG. ${n}`, x + 10, y + 64, 56, { font: MONO });
    write(t0 + .6, title, x + 250, y + 62, 48);
    line(t0 + .3, [[x + 10, y + 84], [x + 760, y + 84]], .9, { w: WT.thin, nonib: true });
  };
  // a horizontal bar drawn as an outline that grows, with optional hatching
  const bar = (t0, x, y, w, h, o = {}) => at(t0, (g, t) => {
    const p = easeOut(prog(t, t0, o.d ?? 1.2)), ww = w * p;
    if (ww <= 0) return;
    const pts = o.vertical ? rectPts(x, y - h * p, w, h * p) : rectPts(x, y, ww, h);
    knock(g, pts); poly(g, pts, 1, { w: WT.det, nonib: true });
    if (o.hatch) hatch(g, pts, 1, { sp: o.sp ?? 16, dash: o.hdash });
  }, o.t1 !== undefined ? { t1: o.t1 } : {});
  const strike = (t0, x1, y1, x2, y2, o = {}) => line(t0, [[x1, y1], [x2, y2]], .45, { w: WT.out, ...o });
  return { at, line, write, figLabel, bar, strike };
}

// ---- generic figures (outline drawings made for this film) ----
function carSide(L, ox, oy, s = 1) {   // side elevation of a generic sedan, length 900·s
  const P = pts => pts.map(([x, y]) => [ox + x * s, oy + y * s]);
  return {
    body: P([[20, 0], [0, -40], [10, -95], [150, -120], [300, -150], [400, -235], [620, -240], [760, -150], [880, -125], [905, -70], [900, 0], [805, 0]]),
    sill: P([[635, 0], [275, 0]]), tail: P([[105, 0], [20, 0]]),
    arch1: circPts(ox + 190 * s, oy, 88 * s, Math.PI, Math.PI * 2, 30), arch2: circPts(ox + 720 * s, oy, 88 * s, Math.PI, Math.PI * 2, 30),
    w1: circPts(ox + 190 * s, oy, 72 * s), w2: circPts(ox + 720 * s, oy, 72 * s),
    hub1: circPts(ox + 190 * s, oy, 30 * s), hub2: circPts(ox + 720 * s, oy, 30 * s),
    glass: P([[330, -150], [420, -222], [605, -226], [715, -150], [330, -150]]), pillar: P([[520, -224], [520, -150]]),
    door: P([[330, -150], [330, -20], [700, -20], [715, -150]]),
    cl: P([[-40, 0], [950, 0]]),
  };
}
function drawCar(K0, kt, c, d = 1) {
  kt.line(K0, c.cl, .8, { w: WT.hair, dash: DASH.centre, nonib: true });
  kt.at(K0 + .4 * d, (g, t) => { const p = prog(t, K0 + .4 * d, 1.6 * d); poly(g, c.body, p, { w: WT.out }); poly(g, c.sill, p, { w: WT.out, nonib: true }); poly(g, c.tail, p, { w: WT.out, nonib: true }); poly(g, c.arch1, p, { w: WT.out, nonib: true }); poly(g, c.arch2, p, { w: WT.out, nonib: true }); });
  kt.at(K0 + 1.6 * d, (g, t) => { const p = prog(t, K0 + 1.6 * d, 1.1 * d); for (const w of [c.w1, c.w2]) { knock(g, w); poly(g, w, p, { w: WT.out, nonib: true }); } for (const h of [c.hub1, c.hub2]) poly(g, h, p, { w: WT.thin, nonib: true }); });
  kt.at(K0 + 2.2 * d, (g, t) => { const p = prog(t, K0 + 2.2 * d, 1.1 * d); poly(g, c.glass, p, { w: WT.det }); poly(g, c.pillar, p, { w: WT.det, nonib: true }); poly(g, c.door, p, { w: WT.thin, nonib: true }); });
}
function rocket(ox, oy, s = 1) {
  const P = pts => pts.map(([x, y]) => [ox + x * s, oy + y * s]);
  return {
    body: P([[-45, 0], [-45, -470], [-30, -540], [0, -600], [30, -540], [45, -470], [45, 0]]),
    fin1: P([[-45, -90], [-110, 0], [-45, 0]]), fin2: P([[45, -90], [110, 0], [45, 0]]),
    win: circPts(ox, oy - 400 * s, 20 * s), band: P([[-45, -300], [45, -300]]), cl: P([[0, 40], [0, -640]]),
  };
}
function megapack(ox, oy, w, h, depth) {   // oblique cabinet: front face + depth (depth factor animates 0 → .5)
  const dx = depth * .75, dy = -depth * .6;
  return {
    front: rectPts(ox, oy - h, w, h),
    top: [[ox, oy - h], [ox + dx, oy - h + dy], [ox + w + dx, oy - h + dy], [ox + w, oy - h]],
    side: [[ox + w, oy - h], [ox + w + dx, oy - h + dy], [ox + w + dx, oy + dy], [ox + w, oy]],
    doors: Array.from({ length: Math.floor(w / 110) - 1 }, (_, i) => [[ox + (i + 1) * w / Math.floor(w / 110), oy - h + 14], [ox + (i + 1) * w / Math.floor(w / 110), oy - 14]]),
  };
}
function robot(ox, oy, s = 1) {
  const P = pts => pts.map(([x, y]) => [ox + x * s, oy + y * s]);
  return {
    head: circPts(ox, oy - 640 * s, 52 * s), neck: P([[-18, -588], [-18, -560], [18, -560], [18, -588]]),
    torso: P([[-110, -560], [110, -560], [90, -330], [60, -300], [-60, -300], [-90, -330], [-110, -560]]),
    armL: P([[-118, -545], [-170, -430], [-180, -310], [-165, -250]]), armR: P([[118, -545], [170, -430], [180, -310], [165, -250]]),
    legL: P([[-55, -300], [-70, -160], [-62, 0], [-110, 0]]), legR: P([[55, -300], [70, -160], [62, 0], [110, 0]]),
    cl: P([[0, 30], [0, -720]]),
  };
}

export const CHAPTERS = {
  // FIG. 1 · general arrangement: Tesla + rocket, the merger link struck out, revenue vs profit, ×430
  1({ K, N, els, past }) {
    const kt = kit(els), [x, y] = CELL[1];
    const t0 = past ? -1e3 : 0;
    // opening: a single centre line crosses the empty sheet
    kt.line(t0 + .2, [[100, 1300], [4100, 1300]], 2.4, { w: WT.hair, dash: DASH.centre, nonib: false, t1: t0 + 6 });
    const tA = K('Elon Musk');
    kt.figLabel(1, tA - 1.4, 'ภาพรวม: Tesla และดีลที่ไม่เกิด');
    // Tesla block: a car on a plinth labelled TESLA
    const car = carSide(null, x + 70, y + 520, .5);
    drawCar(tA, kt, car, .7);
    kt.line(tA + .3, rectPts(x + 40, y + 560, 520, 90), 1, { w: WT.det });
    kt.write(tA + 1.2, 'TESLA', x + 300, y + 625, 54, { font: MONO, align: 'center' });
    const rk = rocket(x + 1000, y + 650, .78);
    const tLink = K('รวมเป็นหนึ่ง'), tRk = K('จรวดและดาวเทียม'), tUp = K('ราคาหุ้นจึงวิ่งขึ้น');
    const tNo = K('ตกลงเงื่อนไขกันไม่ได้'), tVal = K('มีมูลค่าเท่าไร');
    const erase = tVal + 1.2;
    kt.at(tA + .5, (g, t) => { const p = prog(t, tA + .5, 1.8); for (const k of ['body', 'fin1', 'fin2']) poly(g, rk[k], p, { w: WT.det, dash: DASH.phantom }); poly(g, rk.cl, p, { w: WT.hair, dash: DASH.centre, nonib: true }); }, { t1: erase, fade: 1.6 });
    kt.at(tRk, (g, t) => { const p = prog(t, tRk, 1); poly(g, rk.win, p, { w: WT.thin, nonib: true }); poly(g, rk.band, p, { w: WT.thin, nonib: true }); balloon(g, 'X', x + 1150, y + 170, x + 1030, y + 250, prog(t, tRk + .4, 1)); text(g, 'SpaceX', x + 1150, y + 270, 40, prog(t, tRk + 1, .8), { align: 'center' }); }, { t1: erase, fade: 1.6 });
    // dashed merger link
    kt.line(tLink, [[x + 580, y + 470], [x + 900, y + 470]], 1.1, { w: WT.det, dash: DASH.hidden, t1: erase });
    kt.write(tLink + .8, 'ควบรวม?', x + 740, y + 440, 42, { align: 'center', t1: erase });
    kt.at(tUp, (g, t) => { const p = prog(t, tUp, .9); poly(g, [[x + 640, y + 380], [x + 640, y + 380 - 120 * p]], 1, { w: WT.det, nonib: true }); if (p >= 1) poly(g, [[x + 618, y + 284], [x + 640, y + 258], [x + 662, y + 284]], 1, { w: WT.det, nonib: true }); text(g, 'ราคาหุ้นวิ่งขึ้นรอข่าว', x + 680, y + 300, 36, prog(t, tUp + .5, 1)); }, { t1: tNo - .2 });
    kt.strike(tNo, x + 620, y + 520, x + 860, y + 420, { t1: erase });
    kt.strike(tNo + .2, x + 620, y + 420, x + 860, y + 520, { t1: erase });
    kt.write(tNo + .6, '8-K · 7 ธ.ค. 2026: ยุติการเจรจา', x + 560, y + 720, 38, { d: 1.4 });
    // what is left: the small SpaceX stake
    const tSt = K('หุ้น SpaceX ที่ Tesla ซื้อไว้');
    kt.at(tSt, (g, t) => { const p = prog(t, tSt, .8); poly(g, rectPts(x + 980, y + 600, 40, 40), p, { w: WT.det }); balloon(g, 1, x + 1110, y + 520, x + 1020, y + 600, prog(t, tSt + .5, 1)); });
    kt.write(tSt + 1.4, `หุ้น SpaceX ${N('spacex_stake', 0)} พันล้าน`, x + 620, y + 560, 34);
    kt.write(tSt + 2.2, `น้อยกว่า ${N('spacex_stake', 1)} ของบริษัท`, x + 620, y + 602, 34);
    // price tag
    const tPr = K(`ปิดที่ราว ${N('price_dec11', 0)}`);
    kt.at(tPr, (g, t) => { const p = prog(t, tPr, .8); knock(g, rectPts(x + 40, y + 140, 470, 150)); poly(g, rectPts(x + 40, y + 140, 470, 150), p, { w: WT.det }); text(g, `TSLA ≈ ${N('price_dec11', 0)} USD`, x + 70, y + 200, 44, prog(t, tPr + .4, 1), { font: MONO }); });
    const tMc = K('ล้านล้านดอลลาร์');
    kt.write(tMc - .4, `มูลค่า ≈ ${N('price_dec11', 1)} ล้านล้าน`, x + 70, y + 264, 38);
    // revenue vs profit: two vertical bars in the lower part of the cell (scale: 100 B = 300 units)
    const tRev = K('ย้อนหลัง 4 ไตรมาส'), tPro = K(`กำไรสุทธิราว ${N('ttm', 1)}`), tX = K(`ราว ${N('pe', 0)} เท่า`);
    const bx = x + 60, by = y + 910;
    kt.bar(tRev + 1, bx, by, 120, 200, { vertical: true, hatch: true, d: 1.4 });
    kt.write(tRev + 1.8, `รายได้ > ${N('ttm', 0)} พันล้าน`, bx + 140, by - 160, 36);
    kt.bar(tPro, bx + 420, by, 120, 6.4, { vertical: true, d: .8 });
    kt.write(tPro + .4, `กำไร ${N('ttm', 1)} พันล้าน`, bx + 400, by - 30, 36);
    kt.at(tX, (g, t) => { text(g, `มูลค่าบริษัท ÷ กำไร ≈ ${N('pe', 0)} เท่า`, bx + 640, by - 80, 42, prog(t, tX, 1.4)); });
    const tEnd = K('เริ่มจากชิ้นที่ใหญ่ที่สุด');
    const keys = [
      { t: 0, ...WHOLE }, { t: 1.2, ...frameOf(1, .62, 0, -60), d: 3.5 },
      { t: tA - .6, ...frameOf(1, .9, -40, -130), d: 2.4 },
      { t: tSt - .8, ...frameOf(1, 1.15, 330, -10), d: 2 },
      { t: tPr - .6, ...frameOf(1, 1.05, -260, -200), d: 1.8 },
      { t: tRev - .4, ...frameOf(1, .95, 120, 230), d: 2.2 },
      { t: tEnd, ...frameOf(2, .62, -300, 0), d: 3.5 },
    ];
    return keys;
  },
  // FIG. 2 · the car
  2({ K, N, els, past }) {
    const kt = kit(els), [x, y] = CELL[2];
    const tR = K(`รายได้รวม ${N('q3_mix', 0)}`);
    kt.figLabel(2, tR - 1.6, 'ชิ้นที่ 1: รถยนต์');
    const car = carSide(null, x + 80, y + 470, .85);
    drawCar(tR - 1, kt, car, .8);
    kt.at(tR + 2.2, (g, t) => dim(g, x + 80, y + 470, x + 850, y + 470, '', prog(t, tR + 2.2, 1), { off: 140 }));
    // revenue split bar: 1000 units = 28.0 B
    const yb = y + 690, xb = x + 140, Wb = 1000;
    const t73 = K(N('q3_mix', 2)), t16 = K(N('q3_mix', 6)), t10 = K(N('q3_mix', 4));
    const segs = [[t73, 0, .733, `รถยนต์ ${N('q3_mix', 1)}`, true, 0], [t16, .733, .164, `บริการ ${N('q3_mix', 5)}`, false, 0], [t10, .897, .103, `พลังงาน ${N('q3_mix', 3)}`, false, 44]];
    for (const [ts, a, w, lab, h, dy] of segs) {
      kt.bar(ts, xb + a * Wb, yb, w * Wb, 70, { hatch: h, d: .9 });
      kt.write(ts + .5, lab, xb + (a + w / 2) * Wb, yb + 112 + dy, 32, { align: 'center' });
    }
    kt.at(t73 + .6, (g, t) => text(g, `${N('q3_mix', 2)}`, xb + .36 * Wb, yb + 50, 40, prog(t, t73 + .6, .5), { align: 'center', font: MONO, plate: true, nonib: true }));
    kt.at(tR, (g, t) => text(g, `รายได้ Q3/2026 = ${N('q3_mix', 0)} พันล้านดอลลาร์`, xb, yb - 30, 36, prog(t, tR, 1.4)));
    // deliveries −2 %, revenue −3 %
    const tD = K(N('auto', 0)), tR3 = K(`ลดลง ${N('auto', 2)}`);
    kt.write(tD, `ส่งมอบ ${N('auto', 0)} คัน  (−${N('auto', 1)})`, x + 60, y + 170, 40);
    kt.write(tR3, `รายได้รถยนต์ −${N('auto', 2)}`, x + 60, y + 222, 40);
    // S / X discontinued; battery bottleneck
    const tSX = K('Model S'), tBat = K('แบตเตอรี่ไม่พอ');
    kt.at(tSX, (g, t) => { const p = prog(t, tSX, .9); for (const [cx, lab] of [[x + 760, 'S'], [x + 960, 'X']]) { const c = carSide(null, cx, y + 210, .19); poly(g, c.body, p, { w: WT.thin, dash: DASH.phantom }); text(g, lab, cx + 85, y + 150, 34, p, { font: MONO, nonib: true }); } });
    kt.strike(tSX + 1.2, x + 740, y + 220, x + 1150, y + 130);
    kt.write(tSX + 1.6, 'เลิกผลิตกลางปี 2026', x + 820, y + 260, 30);
    kt.at(tBat, (g, t) => { const p = prog(t, tBat, .9); poly(g, rectPts(x + 930, y + 330, 100, 54), p, { w: WT.det }); poly(g, rectPts(x + 1030, y + 346, 14, 22), p, { w: WT.det, nonib: true }); hatch(g, rectPts(x + 930, y + 330, 30, 54), p, { sp: 9 }); text(g, 'คอขวด: แบตเตอรี่', x + 980, y + 430, 32, prog(t, tBat + .5, 1), { align: 'center' }); });
    // gross margin gauge
    const tG = K(`${N('auto', 3)} ของยอดขาย`);
    kt.at(tG, (g, t) => { gauge(g, x + 1100, y + 600, 95, 40, 18.5, prog(t, tG, 1.8), { labels: true }); text(g, `กำไรขั้นต้น ${N('auto', 3)}`, x + 1100, y + 645, 32, prog(t, tG + 1, .8), { align: 'center' }); });
    const t10m = K('คันที่ 10 ล้าน');
    kt.at(t10m, (g, t) => { balloon(g, 10, x + 60, y + 300, x + 100, y + 400, prog(t, t10m, 1)); text(g, 'คันที่ 10,000,000', x + 110, y + 312, 30, prog(t, t10m + .6, .8)); });
    // carbon credits 417 → 113
    const tC = K('เครดิตคาร์บอน'), tC2 = K(`เหลือแค่ ${N('auto', 4)}`);
    kt.at(tC, (g, t) => {
      const p = prog(t, tC, 1), sh = easeOut(prog(t, tC2, 1.2)), wA = 417 * .9, wB = 113 * .9, ww = wA + (wB - wA) * sh, x0 = x + 140, y0 = y + 880;
      text(g, 'เครดิตคาร์บอน (ล้านดอลลาร์)', x0, y0 - 24, 32, p);
      if (p >= .5) { knock(g, rectPts(x0, y0, ww, 46)); poly(g, rectPts(x0, y0, ww, 46), 1, { w: WT.det, nonib: true }); }
      if (sh > 0) poly(g, rectPts(x0, y0, wA, 46), 1, { w: WT.hair, dash: DASH.hidden, nonib: true });
      text(g, sh > .5 ? `${N('auto', 5)} → ${N('auto', 4)}  (−${N('auto', 6)})` : `${N('auto', 5)}`, x0 + Math.max(ww, wA * (sh > 0 ? 1 : 0)) + 24, y0 + 38, 34, p, { font: MONO, nonib: true });
    });
    const tEnd = K('สรุปชิ้นแรก');
    return [
      { t: 0, ...frameOf(2, .62, -300, 0) }, { t: .2, ...frameOf(2, .86, 0, -40), d: 2.6 },
      { t: tD - .4, ...frameOf(2, 1.05, 100, -170), d: 2 },
      { t: tG - .6, ...frameOf(2, .9, 100, 60), d: 2 },
      { t: tEnd, ...frameOf(2, .8, 0, 0), d: 2.4 },
    ];
  },
  // FIG. 3 · Megapack and the data centre
  3({ K, N, els, past }) {
    const kt = kit(els), [x, y] = CELL[3];
    const tM = K('Megapack');
    kt.figLabel(3, tM - 1.6, 'ชิ้นที่ 2: แบตเตอรี่และพลังงาน');
    const ox = x + 120, oy = y + 560, w = 620, h = 250;
    kt.at(tM, (g, t) => {
      const p = prog(t, tM, 1.4), turn = easeOut(prog(t, tM + 1.8, 2)) * .5, mp = megapack(ox, oy, w, h, 300 * turn);
      if (turn > 0) { knock(g, mp.top); knock(g, mp.side); poly(g, [...mp.top, mp.top[0]], 1, { w: WT.det, nonib: true }); poly(g, [...mp.side, mp.side[0]], 1, { w: WT.det, nonib: true }); }
      knock(g, mp.front); poly(g, mp.front, p, { w: WT.out });
      for (const d of mp.doors) poly(g, d, prog(t, tM + .9, .8), { w: WT.thin, nonib: true });
    });
    const tBox = K('ตู้คอนเทนเนอร์');
    kt.at(tBox, (g, t) => { dim(g, ox, oy, ox + w, oy, 'ขนาดราวตู้คอนเทนเนอร์', prog(t, tBox, 1.2), { off: 70, font: HAND, size: 34 }); });
    // the data centre
    const tDC = K('ศูนย์ข้อมูล');
    const dx0 = x + 860, dy0 = y + 560;
    kt.at(tDC, (g, t) => {
      const p = prog(t, tDC, 1.4);
      knock(g, rectPts(dx0, dy0 - 330, 300, 330)); poly(g, rectPts(dx0, dy0 - 330, 300, 330), p, { w: WT.out });
      for (let i = 0; i < 4; i++) poly(g, rectPts(dx0 + 24 + i * 68, dy0 - 290, 48, 250), prog(t, tDC + .6 + i * .12, .6), { w: WT.thin, nonib: true });
      text(g, 'ศูนย์ข้อมูล AI', dx0 + 150, dy0 + 50, 34, prog(t, tDC + .8, .8), { align: 'center' });
      poly(g, [[ox + w + 160, oy - 120], [dx0, dy0 - 120]], prog(t, tDC + 1, .8), { w: WT.det, dash: DASH.hidden });
    });
    // deployments and the new factory
    const tG = K(N('energy', 4)), tF = K(`${N('energy', 5)} กิกะวัตต์ชั่วโมง`);
    kt.at(tG, (g, t) => { balloon(g, 1, x + 120, y + 170, ox + 80, oy - h + 40, prog(t, tG, 1)); text(g, `ติดตั้ง Q3: ${N('energy', 4)} GWh`, x + 175, y + 182, 36, prog(t, tG + .6, 1)); });
    kt.at(tF, (g, t) => { const p = prog(t, tF, 1.2), fx = x + 700, fy = y + 230; poly(g, [[fx, fy], [fx, fy - 70], [fx + 60, fy - 100], [fx + 60, fy - 70], [fx + 120, fy - 100], [fx + 120, fy - 70], [fx + 180, fy - 100], [fx + 180, fy], [fx, fy]], p, { w: WT.det }); text(g, `โรงงานเท็กซัส ${N('energy', 5)} GWh/ปี`, fx + 210, fy - 70, 34, prog(t, tF + .6, 1)); });
    // revenue −16 %
    const tRv = K(`${N('energy', 0)} พันล้านดอลลาร์`);
    kt.write(tRv, `รายได้ Q3: ${N('energy', 0)} พันล้าน (−${N('energy', 1)})`, x + 120, y + 700, 38);
    const tTax = K('ภาษีนำเข้า');
    kt.write(tTax, '· คืนภาษีนำเข้าให้ลูกค้า  · ราคาต่อตู้ต่ำลง', x + 120, y + 748, 30, { alpha: .9 });
    // margins: energy 33.1 % vs car 18.5 %
    const tM2 = K(N('energy', 3)), tTwo = K('เกือบเท่าตัว');
    kt.at(tM2, (g, t) => { gauge(g, x + 300, y + 930, 110, 40, 33.1, prog(t, tM2, 1.8), { labels: true }); text(g, `พลังงาน ${N('energy', 3)}`, x + 300, y + 975, 32, prog(t, tM2 + 1, .8), { align: 'center' }); });
    kt.at(tM2 + 1.2, (g, t) => { gauge(g, x + 650, y + 930, 110, 40, 18.5, prog(t, tM2 + 1.2, 1.8), { labels: true }); text(g, `รถยนต์ ${N('energy', 6)}`, x + 650, y + 975, 32, prog(t, tM2 + 2.2, .8), { align: 'center' }); });
    kt.write(tTwo, 'เกือบ 2 เท่า', x + 800, y + 880, 44);
    const tGP = K(`${N('energy', 2)} ล้านดอลลาร์`), tBk = K('สูงที่สุดเป็นประวัติการณ์');
    kt.write(tGP, `กำไรขั้นต้น ${N('energy', 2)} ล้าน / ไตรมาส`, x + 800, y + 930, 32);
    kt.write(tBk, 'ยอดรอส่งมอบ: สูงสุดเป็นประวัติการณ์', x + 800, y + 975, 32);
    const tEnd = K('สรุปชิ้นที่สอง');
    return [
      { t: 0, ...frameOf(2, .8, 0, 0) }, { t: .2, ...frameOf(3, .86, 0, -60), d: 3 },
      { t: tG - .4, ...frameOf(3, .95, 60, -160), d: 2 },
      { t: tRv - .4, ...frameOf(3, .98, 0, 120), d: 2 },
      { t: tM2 - .4, ...frameOf(3, 1.05, 60, 300), d: 2 },
      { t: tEnd, ...frameOf(3, .8, 0, 0), d: 2.4 },
    ];
  },
  // FIG. 4 · FSD and the Cybercab on a city grid
  4({ K, N, els, past }) {
    const kt = kit(els), [x, y] = CELL[4];
    const tF = K('FSD');
    kt.figLabel(4, Math.max(tF - 1.6, past ? -1e3 : .3), 'ชิ้นที่ 3: FSD และ Robotaxi');
    // a car top view with sensor arcs
    const cx = x + 260, cy = y + 380;
    kt.at(tF, (g, t) => {
      const p = prog(t, tF, 1.3);
      const body = [[cx - 90, cy - 200], [cx + 90, cy - 200], [cx + 110, cy - 120], [cx + 110, cy + 150], [cx + 85, cy + 210], [cx - 85, cy + 210], [cx - 110, cy + 150], [cx - 110, cy - 120], [cx - 90, cy - 200]];
      knock(g, body); poly(g, body, p, { w: WT.out });
      poly(g, rectPts(cx - 75, cy - 90, 150, 170), prog(t, tF + .8, .8), { w: WT.thin, nonib: true });
      for (let i = 1; i <= 3; i++) poly(g, circPts(cx, cy - 200, 80 * i, -Math.PI * .75, -Math.PI * .25, 24), prog(t, tF + 1 + i * .25, .6), { w: WT.hair, dash: DASH.hidden, nonib: true });
      text(g, 'FSD (Supervised)', cx, cy + 290, 36, prog(t, tF + 1.4, .9), { align: 'center' });
      text(g, 'คนขับต้องคุมตลอด', cx, cy + 336, 32, prog(t, tF + 1.9, .9), { align: 'center' });
    });
    // paying users 1.04 → 1.74 M (vertical bars, 1 M = 250 units)
    const tU = K(`${N('fsd', 0)} ล้านราย`), tP = K(N('fsd', 2));
    const bx = x + 440, by = y + 860;
    kt.bar(tU + .6, bx, by, 110, 1.04 * 250, { vertical: true, d: 1 });
    kt.bar(tU, bx + 180, by, 110, 1.74 * 250, { vertical: true, hatch: true, d: 1.2 });
    kt.write(tU + .9, `${N('fsd', 1)}`, bx + 55, by - 1.04 * 250 - 18, 34, { align: 'center', font: MONO });
    kt.write(tU + .4, `${N('fsd', 0)}`, bx + 235, by - 1.74 * 250 - 18, 34, { align: 'center', font: MONO });
    kt.write(tU + .2, 'ผู้ใช้ FSD ที่จ่ายเงิน (ล้าน)', bx - 20, by + 50, 30);
    kt.write(tU + .2, 'Q3/2025     Q3/2026', bx + 10, by + 92, 26, { font: MONO });
    kt.write(tP, `+${N('fsd', 2)}`, bx + 235, by - 1.74 * 250 - 80, 46, { font: MONO, align: 'center' });
    const tEU = K('ประเทศในยุโรป');
    kt.at(tEU, (g, t) => { for (let i = 0; i < 9; i++) poly(g, rectPts(x + 120 + (i % 3) * 46, y + 790 + Math.floor(i / 3) * 46, 34, 34), prog(t, tEU + i * .08, .4), { w: WT.thin, nonib: true }); text(g, `${N('fsd', 3)} ประเทศในยุโรป`, x + 120, y + 960, 30, prog(t, tEU + .8, .8)); });
    // Robotaxi on a city grid, then the Cybercab and its route
    const tRt = K('แท็กซี่ไร้คนขับ'), tCy = K('Cybercab'), tMi = K('เกือบ 2 ล้านไมล์');
    const gx = x + 780, gy = y + 160, gw = 430, gh = 560;
    kt.at(tRt, (g, t) => {
      for (let i = 0; i <= 4; i++) poly(g, [[gx, gy + i * gh / 4], [gx + gw, gy + i * gh / 4]], prog(t, tRt + i * .1, .8), { w: WT.hair, nonib: true });
      for (let i = 0; i <= 3; i++) poly(g, [[gx + i * gw / 3, gy], [gx + i * gw / 3, gy + gh]], prog(t, tRt + .4 + i * .1, .8), { w: WT.hair, nonib: true });
      text(g, 'ออสติน · มิ.ย. 2025', gx, gy - 24, 32, prog(t, tRt + .6, .9));
    });
    kt.at(tCy, (g, t) => {
      const p = prog(t, tCy, 1.2), px = gx + gw / 3, py = gy + gh / 2;
      const pod = circPts(px, py - 40, 34, Math.PI, Math.PI * 2, 16).concat(circPts(px, py + 40, 34, 0, Math.PI, 16)); pod.push(pod[0]);
      knock(g, pod); poly(g, pod, p, { w: WT.out });
      poly(g, rectPts(px - 22, py - 30, 44, 22), prog(t, tCy + .6, .5), { w: WT.hair, nonib: true }); poly(g, rectPts(px - 22, py + 8, 44, 22), prog(t, tCy + .7, .5), { w: WT.hair, nonib: true });
      balloon(g, 2, gx + 20, gy + gh + 56, px - 30, py + 40, prog(t, tCy + .8, 1));
      text(g, 'Cybercab · ไม่มีพวงมาลัย', gx + 70, gy + gh + 68, 30, prog(t, tCy + 1.4, .9));
    });
    kt.at(tMi, (g, t) => {
      const route = [[gx + gw / 3, gy + gh / 2], [gx + gw / 3, gy + gh / 4], [gx + 2 * gw / 3, gy + gh / 4], [gx + 2 * gw / 3, gy + 3 * gh / 4], [gx + gw, gy + 3 * gh / 4], [gx + gw, gy], [gx, gy], [gx, gy + gh], [gx + gw / 3, gy + gh]];
      const p = prog(t, tMi, 4); poly(g, route, p, { w: WT.out, dash: DASH.hidden });
      const miles = Math.round(2e6 * easeOut(p) / 1000) * 1000;
      text(g, `≈ ${miles.toLocaleString('en-US')} ไมล์ ไม่มีคนคุม`, gx + 20, gy + gh + 130, 34, prog(t, tMi, .6), { font: MONO, nonib: true });
    });
    const tRev = K('ยังไม่แยกรายได้');
    kt.at(tRev, (g, t) => { const p = prog(t, tRev, 1.2); poly(g, rectPts(x + 440, y + 170, 290, 110), p, { w: WT.det }); text(g, 'รายได้ = ?', x + 585, y + 242, 46, prog(t, tRev + .6, .8), { align: 'center' }); });
    const tEnd = K('สรุปชิ้นที่สาม');
    return [
      { t: 0, ...frameOf(3, .8, 0, 0) }, { t: .2, ...frameOf(4, .9, -280, -80), d: 3.4 },
      { t: tU - .5, ...frameOf(4, .95, 60, 200), d: 2 },
      { t: tRt - .5, ...frameOf(4, 1.0, 380, -20), d: 2.2 },
      { t: tRev - .4, ...frameOf(4, .86, 100, -40), d: 2 },
      { t: tEnd, ...frameOf(4, .8, 0, 0), d: 2.4 },
    ];
  },
  // FIG. 5 · Optimus in hidden line, the costs growing beside it
  5({ K, N, els, past }) {
    const kt = kit(els), [x, y] = CELL[5];
    const tO = K('Optimus หุ่นยนต์');
    kt.figLabel(5, Math.max(tO - 1.4, past ? -1e3 : .3), 'ชิ้นที่ 4: หุ่นยนต์ Optimus');
    const rb = robot(x + 260, y + 870, .95);
    kt.at(tO, (g, t) => {
      const p = prog(t, tO, 2.2);
      poly(g, rb.cl, p, { w: WT.hair, dash: DASH.centre, nonib: true });
      for (const k of ['head', 'neck', 'torso', 'armL', 'armR', 'legL', 'legR']) poly(g, rb[k], prog(t, tO + .3, 2.2), { w: WT.det, dash: DASH.hidden });
    });
    const tFr = K('Fremont');
    kt.write(tFr, 'เริ่มผลิต: Fremont', x + 40, y + 132, 34);
    kt.write(tFr + .8, 'เท็กซัส: กำลังก่อสร้าง', x + 40, y + 174, 30, { alpha: .85 });
    const tZero = K('ยังไม่มีรายได้');
    kt.at(tZero, (g, t) => { dim(g, x + 470, y + 300, x + 470, y + 870, '', prog(t, tZero, 1), { off: 0 }); text(g, 'รายได้ = 0', x + 500, y + 600, 52, prog(t, tZero + .6, 1)); });
    // R&D 1.63 → 2.76 ; capex 6.1 → 13.0 (horizontal bars; 1 B = 50 units)
    const tRD = K(`${N('optimus', 0)} พันล้านดอลลาร์`), tCx = K(`${N('optimus', 3)} พันล้านดอลลาร์`);
    const bx = x + 700;
    kt.write(tRD - .3, 'ค่าวิจัยและพัฒนา / ไตรมาส (พันล้าน)', bx, y + 200, 30);
    kt.bar(tRD - .2, bx, y + 220, 1.63 * 120, 44, { d: .8 });
    kt.bar(tRD, bx, y + 280, 2.76 * 120, 44, { hatch: true, d: 1.2 });
    kt.write(tRD + .6, `${N('optimus', 1)}`, bx + 1.63 * 120 + 16, y + 254, 30, { font: MONO });
    kt.write(tRD + 1, `${N('optimus', 0)}  (+${N('optimus', 2)})`, bx + 2.76 * 120 + 16, y + 314, 30, { font: MONO });
    kt.write(tCx - .3, 'เงินลงทุน 9 เดือน (พันล้าน)', bx, y + 400, 30);
    kt.bar(tCx - .2, bx, y + 420, 6.1 * 30, 44, { d: .8 });
    kt.bar(tCx, bx, y + 480, 13.0 * 30, 44, { hatch: true, d: 1.2 });
    kt.write(tCx + .6, `${N('optimus', 4)}`, bx + 6.1 * 30 + 16, y + 454, 30, { font: MONO });
    kt.write(tCx + 1, `${N('optimus', 3)}`, bx + 13 * 30 + 16, y + 514, 30, { font: MONO });
    // profit shrinks
    const tPf = K(`${N('profit_q3', 0)} ล้านดอลลาร์`), tOp = K(`ลดลง ${N('profit_q3', 3)}`);
    kt.at(tPf, (g, t) => {
      const sh = easeOut(prog(t, tPf + .4, 1.4)), wA = 1373 * .25, wB = 787 * .25, ww = wA + (wB - wA) * sh, x0 = bx, y0 = y + 640;
      text(g, 'กำไรสุทธิ Q3 (ล้าน)', x0, y0 - 20, 30, prog(t, tPf, .8));
      poly(g, rectPts(x0, y0, wA, 44), 1, { w: WT.hair, dash: DASH.hidden, nonib: true });
      knock(g, rectPts(x0, y0, ww, 44)); poly(g, rectPts(x0, y0, ww, 44), 1, { w: WT.det, nonib: true });
      text(g, `${N('profit_q3', 0)}  (−${N('profit_q3', 1)})`, x0 + wA + 16, y0 + 34, 30, prog(t, tPf + 1, .6), { font: MONO, nonib: true });
    });
    kt.write(tOp, `กำไรจากการดำเนินงาน −${N('profit_q3', 3)}`, bx, y + 750, 30);
    const tCash = K(N('cash', 0));
    kt.at(tCash, (g, t) => { const p = prog(t, tCash, 1); const tk = [[bx + 20, y + 800], [bx + 380, y + 800], [bx + 380, y + 900], [bx + 20, y + 900], [bx + 20, y + 800]]; poly(g, tk, p, { w: WT.det }); hatch(g, tk, prog(t, tCash + .6, 1), { sp: 18 }); text(g, `เงินสด ${N('cash', 0)} พันล้าน`, bx + 400, y + 868, 34, prog(t, tCash + .8, .8)); });
    const tEnd = K('สรุปชิ้นที่สี่');
    return [
      { t: 0, ...frameOf(4, .8, 0, 0) }, { t: .2, ...frameOf(5, .95, -260, -110), d: 3.2 },
      { t: tRD - .5, ...frameOf(5, 1.05, 260, -170), d: 2 },
      { t: tPf - .5, ...frameOf(5, 1.05, 260, 200), d: 2 },
      { t: tEnd, ...frameOf(5, .8, 0, 0), d: 2.4 },
    ];
  },
  // FIG. 6 · the share price as a dimensioned column; the stamp
  6({ K, N, els, past, DUR }) {
    const kt = kit(els), [x, y] = CELL[6];
    const tWB = K('William Blair');
    kt.figLabel(6, Math.max(tWB - 1.4, past ? -1e3 : .3), 'ราคาหุ้น = ธุรกิจวันนี้ + ความหวัง');
    const cx = x + 220, base = y + 880, U = 1.3;   // 1 USD = 1.3 units
    const top = base - 349 * U, cut = base - 80 * U;
    kt.at(tWB, (g, t) => {
      const p = prog(t, tWB, 1.4);
      poly(g, [[cx - 60, base + 30], [cx + 560, base + 30]], p, { w: WT.out });
      for (let v = 0; v <= 400; v += 100) { poly(g, [[cx - 40, base - v * U], [cx - 10, base - v * U]], prog(t, tWB + .5 + v / 800, .4), { w: WT.thin, nonib: true }); text(g, `${v}`, cx - 50, base - v * U + 12, 28, prog(t, tWB + .6 + v / 800, .4), { align: 'right', font: MONO, nonib: true }); }
      text(g, 'ดอลลาร์ต่อหุ้น', cx - 130, base - 445 * U, 28, prog(t, tWB + 1, .8));
    });
    const t80 = K(`ราว ${N('wb_80', 0)} ดอลลาร์ต่อหุ้น`);
    kt.at(t80, (g, t) => { const p = easeOut(prog(t, t80, 1.2)), pts = [[cx, base], [cx + 200, base], [cx + 200, base - 80 * U * p], [cx, base - 80 * U * p], [cx, base]]; knock(g, pts); poly(g, pts, 1, { w: WT.out, nonib: true }); hatch(g, pts, 1, { sp: 10, w: WT.thin }); text(g, `รถ + พลังงาน ≈ ${N('wb_80', 0)}`, cx + 240, cut + 30, 38, prog(t, t80 + .8, 1)); });
    const tTop = K(`ราว ${N('wb_80', 1)} ดอลลาร์`), tHope = K(N('wb_80', 2));
    kt.at(tTop, (g, t) => { const p = prog(t, tTop, 1.4); poly(g, [[cx, cut], [cx, top], [cx + 200, top], [cx + 200, cut]], p, { w: WT.out }); dim(g, cx, top, cx, base, `${N('wb_80', 1)}`, prog(t, tTop + .6, 1.2), { off: 170, size: 40 }); });
    kt.at(tHope, (g, t) => { const pts = [[cx, cut], [cx + 200, cut], [cx + 200, top], [cx, top], [cx, cut]]; hatch(g, pts, prog(t, tHope, 2), { sp: 26, dash: DASH.hidden, w: WT.hair }); poly(g, [[cx - 20, cut], [cx + 220, cut]], prog(t, tHope, .6), { w: WT.det, dash: DASH.phantom, nonib: true }); text(g, `ความหวัง ≈ ${N('wb_80', 2)}`, cx + 240, top + 140, 44, prog(t, tHope + .6, 1)); text(g, 'Robotaxi + หุ่นยนต์', cx + 240, top + 190, 34, prog(t, tHope + 1.2, 1), { alpha: .9 }); });
    const tQ = K('สามในสี่');
    kt.write(tQ, '≈ 3/4 ของราคา', cx + 240, top + 250, 40, { font: HAND });
    // analyst targets as tick marks on the scale
    const tWF = K('Wells Fargo'), tBN = K('BNP Paribas');
    const tick = (v, lab, t0, o = {}) => kt.at(t0, (g, t) => { const p = prog(t, t0, .8), yy = base - v * U; poly(g, [[cx + 210, yy], [cx + 210 + 300 * p, yy]], 1, { w: WT.thin, dash: DASH.hidden, nonib: true }); text(g, lab, cx + 530, yy + 12, 30, prog(t, t0 + .4, .8), { font: MONO }); }, o);
    tick(345, `Wells Fargo ${N('targets', 0)}`, tWF);
    tick(420, `BNP เดิม ${N('targets', 2)}`, tBN - .2, { t1: tBN + 2.2 });
    kt.strike(tBN + 1.4, cx + 520, base - 420 * U + 20, cx + 800, base - 420 * U - 10, { t1: tBN + 2.2 });
    tick(268, `BNP ${N('targets', 1)}`, tBN + 1.8);
    // three checks for beginners
    const c1 = K('รู้ว่ากำลังจ่ายเงินซื้ออะไร'), c2 = K('ดูหลักฐานทีละชิ้น'), c3 = K('แกว่งแรง');
    const box = (t0, i, s) => kt.at(t0, (g, t) => { const yy = y + 160 + i * 64, p = prog(t, t0, .6); poly(g, rectPts(x + 640, yy - 30, 36, 36), p, { w: WT.det, nonib: true }); if (prog(t, t0 + .5, .4) > 0) poly(g, [[x + 646, yy - 12], [x + 658, yy], [x + 684, yy - 36]], prog(t, t0 + .5, .4), { w: WT.out }); text(g, s, x + 700, yy, 34, prog(t, t0 + .3, 1)); });
    box(c1, 0, 'รู้ว่ากำลังซื้ออะไร'); box(c2, 1, 'ดูหลักฐานทีละชิ้น'); box(c3, 2, 'อย่าใส่เงินเกินที่รับไหว');
    // the stamp: the film's only red, in the title block
    const tS = c3 + 3.2;
    els.push({ t0: tS, draw: () => {}, over: (g, t) => {
      const p = prog(t, tS, .25); if (p <= 0) return;
      const s = 1.25 - .25 * easeOut(p);
      g.save(); g.translate(3420, 2400); g.rotate(-.06); g.scale(s, s); g.globalAlpha = .88 * p;
      g.strokeStyle = RED; g.fillStyle = RED; g.lineWidth = 7; g.strokeRect(-330, -70, 660, 140); g.lineWidth = 2.5; g.strokeRect(-314, -56, 628, 112);
      g.font = `400 70px ${HAND}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ความหวัง ≈ 3/4', 0, 4);
      // dry-ink breakup
      g.globalCompositeOperation = 'destination-out'; let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 260; i++) g.fillRect(-330 + r() * 660, -70 + r() * 140, 2 + r() * 5, 1 + r() * 3);
      g.restore();
    } });
    return [
      { t: 0, ...frameOf(5, .8, 0, 0) }, { t: .2, ...frameOf(6, .92, -120, 140), d: 3 },
      { t: tWF - .6, ...frameOf(6, .9, 160, 120), d: 2 },
      { t: c1 - .6, ...frameOf(6, .95, 220, -20), d: 2 },
      { t: tS - 1, x: 3430, y: 2200, z: .78, d: 1.4 },
      { t: tS + 1.6, ...WHOLE, d: Math.max(2, DUR - tS - 3) },
    ];
  },
};
