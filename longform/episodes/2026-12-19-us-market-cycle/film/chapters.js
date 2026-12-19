// The six cells of the sheet. Every number drawn comes from lf/data.json through N(fact, i) or is a plotted
// value listed in that fact's text; every mark lands on the phrase that says it, K(phrase).
import { P } from './engine.js';
import * as E from './engine.js';
import { clamp, lerp, seg, eo, eio } from './lib.js';
import { sheet, retColor, INK, SOFT, BLUE, RED } from './marks.js';

// cell centres on the sheet (world units): two rows of three
export const CELLS = { 1: { x: 0, y: 0 }, 2: { x: 2250, y: 0 }, 3: { x: 4500, y: 0 }, 4: { x: 0, y: 1550 }, 5: { x: 2250, y: 1550 }, 6: { x: 4500, y: 1550 } };
// the pose a chapter starts on: where the previous chapter's camera ended, expressed in this cell's coordinates
const arrive = (n, p) => ({ x: CELLS[n - 1].x - CELLS[n].x + p.x, y: CELLS[n - 1].y - CELLS[n].y + p.y, zoom: p.zoom });
const END = { 1: { x: 300, y: 100, zoom: .9 }, 2: { x: 520, y: 120, zoom: .95 }, 3: { x: 0, y: 40, zoom: .92 }, 4: { x: 250, y: 60, zoom: .92 }, 5: { x: 200, y: 80, zoom: .95 } };
const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const MDAY = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334, 365];
const fmt = v => Math.round(v).toLocaleString('en-US');

export const CHAPTERS = {
  // ───────────────────────── 1. the year in one line ─────────────────────────
  1({ K, N }) {
    const S = sheet(), cam = [];
    // value axis grows down when the bear line has to fit (rescale)
    const tR = K('ถ้าร่วงเกิน 20%');
    const ymin = t => lerp(6600, 6100, eio(seg(t, tR, tR + 1.3)));
    const Y = v => t => 230 - (v - ymin(t)) / (8000 - ymin(t)) * 530;
    const XA = d => -860 + d / 365 * 860, XB = d => 140 + (d - 273) / 92 * 760;
    const D = { start: [0, 6845.5], rec: [279, 7818.93], low: [324, 7818.93 * (1 - .116)], d4: [338, 7297.07], d11: [345, 7066.17], d15: [349, 6893.46], d18: [352, 7301.33] };
    const pA = k => t => [XA(D[k][0]), Y(D[k][1])(t)], pB = k => t => [XB(D[k][0]), Y(D[k][1])(t)];
    const path = (f, ks) => t => ks.map(k => f(k)(t));

    S.header(1, 'ปี 2026 ตลาดเดินทางยังไง', -880, -450, .3);
    cam.push({ t: 0, p: { x: -470, y: -250, zoom: 1.55 } });
    // axes
    const tA = K('เริ่มจากเส้นเดียว');
    S.line([[-860, 230], [0, 230]], tA, 1.0, { color: INK, width: 1.8, passes: 1 });
    S.line([[-860, 230], [-860, -310]], tA + .7, .6, { color: INK, width: 1.8, passes: 1 });
    MON.forEach((m, i) => S.type(m, XA((MDAY[i] + MDAY[i + 1]) / 2), 262, tA + .2 + i * .07, { size: 17, align: 'center' }));
    for (const v of [6500, 7000, 7500, 8000]) {
      S.custom(tA + .9, .5, (g, u, t) => {
        const y = Y(v)(t); if (y > 232 || y < -312) return null;
        g.save(); g.globalAlpha = u * .55; g.setLineDash([3, 7]); g.strokeStyle = P.rule; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-860, y); g.lineTo(900, y); g.stroke(); g.restore();
        E.setType(g, fmt(v), -876, y + 6, { size: 17, color: SOFT, align: 'right', alpha: u }); return null;
      });
    }
    S.type('S&P 500 (จุด)', -860, -330, tA + 1.2, { size: 19, color: INK });
    cam.push({ t: K('6,845') + .2, d: 1.4, p: { x: -430, y: -10, zoom: 1.32 } });
    // the start of the year
    const t0 = K('6,845');
    S.dot(pA('start'), null, t0, { fill: INK });
    S.custom(t0, .6, (g, u, t) => { const [x, y] = pA('start')(t); return E.handText(g, N('sp_years', 2), x + 18, y - 22, { size: 44, color: BLUE, progress: u, font: 'Caveat', weight: 600, zoom: 1.6 }).tip; }, { pen: 'blue', p0: [-840, 120], text: '6,845' });
    S.type('สิ้นปี 2025', t => pA('start')(t)[0] + 18, t => pA('start')(t)[1] + 12, t0 + .4, { size: 20 });
    // up to the record
    const tUp = K('ค่อยๆ ไต่ขึ้นมา'), tRec = K('สถิติสูงสุดตลอดกาล');
    S.line(path(pA, ['start', 'rec']), tUp, Math.max(1, tRec - tUp - .2), { color: INK, width: 2.6 });
    S.type('เส้นตรงเชื่อมจุดที่มีข้อมูล (ไม่ใช่ราคารายวัน)', -600, t => lerp(Y(6845.5)(t), Y(7818.93)(t), .4) + 52, tUp + .6, { size: 17 });
    S.dot(pA('rec'), null, tRec, { fill: RED, r: 10 });
    S.ring(t => pA('rec')(t)[0], t => pA('rec')(t)[1], 22, tRec + .15, .5, { color: RED });
    S.hand('7,819', t => pA('rec')(t)[0] - 34, t => pA('rec')(t)[1] - 6, K('7,819'), { size: 48, color: RED, align: 'right' });
    S.type('สถิติ 6 ต.ค.', t => pA('rec')(t)[0] - 34, t => pA('rec')(t)[1] + 22, K('7,819') + .4, { size: 20, color: RED, align: 'right' });
    // zoom into Oct–Dec: bracket in panel A, magnifier lines, panel B
    const tB = K('แต่หลังจากนั้น');
    S.dash([[XA(273), -320], [0, -320], [0, 228], [XA(273), 228], [XA(273), -320]], tB, .9, { color: SOFT, width: 1.4 });
    S.dash([[0, -320], [140, -320]], tB + .9, .3, { color: SOFT, width: 1.2 });
    S.dash([[0, 228], [140, 228]], tB + 1.0, .3, { color: SOFT, width: 1.2 });
    S.line([[140, 230], [900, 230]], tB + 1.1, .8, { color: INK, width: 1.8, passes: 1 });
    S.line([[140, 230], [140, -310]], tB + 1.3, .5, { color: INK, width: 1.8, passes: 1 });
    [['ต.ค.', 273, 304], ['พ.ย.', 304, 334], ['ธ.ค.', 334, 365]].forEach(([m, a, b], i) => S.type(m, XB((a + b) / 2), 262, tB + 1.3 + i * .1, { size: 17, align: 'center' }));
    S.type('ขยาย 3 เดือนสุดท้าย', 150, -330, tB + 1.4, { size: 19, color: INK });
    cam.push({ t: tB + 1.0, d: 1.5, p: { x: 480, y: 0, zoom: 1.28 } });
    const tDn = K('ร่วงลงราว'), tNov = K('20 พฤศจิกายน');
    S.dot(pB('rec'), null, tB + 1.6, { fill: RED, r: 8 });
    S.line(path(pB, ['rec', 'low']), tDn, Math.max(.8, tNov - tDn), { color: INK, width: 2.6 });
    S.dot(pB('low'), null, tNov, { fill: RED });
    S.hand('−' + N('record_oct6', 2), t => pB('low')(t)[0] - 20, t => pB('low')(t)[1] + 52, K('11.6%'), { size: 46, color: RED, align: 'right' });
    S.type('20 พ.ย.', t => pB('low')(t)[0] - 20, t => pB('low')(t)[1] + 78, K('11.6%') + .3, { size: 19, color: RED, align: 'right' });
    // correction zone (−10 % … −20 % below the record)
    const c10 = 7818.93 * .9, c20 = 7818.93 * .8, tC = K('การปรับฐาน');
    S.dash(t => [[140, Y(c10)(t)], [900, Y(c10)(t)]], tC, .9, { color: RED, width: 1.6 });
    S.type('−10% จากสถิติ', 150, t => Y(c10)(t) - 10, tC + .7, { size: 18, color: RED });
    S.band(140, t => Y(c10)(t), 900, t => Math.min(230, Y(c20)(t)), K('ตั้งแต่ 10%'), { fill: '#FDDBC7', alpha: .55 });
    S.hand('ปรับฐาน', 250, t => Y(c10)(t) + 100, K('ตั้งแต่ 10%') + .2, { size: 34, color: RED });
    cam.push({ t: tR + .2, d: 1.4, p: { x: 0, y: -40, zoom: .99 } });
    S.dash(t => [[-860, Y(c20)(t)], [900, Y(c20)(t)]], tR + 1.3, 1.0, { color: RED, width: 2 });
    S.hand('−20% = ตลาดหมี', 900, t => Y(c20)(t) - 14, K('ตลาดหมี'), { size: 32, color: RED, align: 'right' });
    const tBull = K('ตลาดกระทิง');
    S.hand('ขึ้นยาว ๆ = ตลาดกระทิง', -700, -150, tBull, { size: 32, color: BLUE });
    S.leader([-540, -136], t => { const a = pA('start')(t), b = pA('rec')(t); return [lerp(a[0], b[0], .62), lerp(a[1], b[1], .62) - 6]; }, tBull + 1.2, .45, { color: BLUE });
    // the second drop and the bounce
    const tBo = K('ตลาดเด้งกลับ'), tMid = K('กลางเดือนธันวาคม'), t15 = K('11.8%');
    cam.push({ t: tBo + .3, d: 1.4, p: { x: 520, y: 0, zoom: 1.28 } });
    S.line(path(pB, ['low', 'd4']), tBo, .9, { color: INK, width: 2.6 });
    S.dot(pB('d4'), null, tBo + .9, { fill: INK, r: 7 });
    S.line(path(pB, ['d4', 'd11', 'd15']), tMid, Math.max(.8, t15 - tMid - .3), { color: INK, width: 2.6 });
    S.dot(pB('d11'), null, tMid + .5, { fill: INK, r: 7 });
    S.dot(pB('d15'), null, t15 - .2, { fill: RED });
    S.hand('−' + N('corr_dec15', 1), t => pB('d15')(t)[0] - 8, t => pB('d15')(t)[1] + 56, t15, { size: 44, color: RED, align: 'right' });
    S.type('15 ธ.ค.', t => pB('d15')(t)[0] - 8, t => pB('d15')(t)[1] + 82, t15 + .3, { size: 19, color: RED, align: 'right' });
    const tUp2 = K('แล้วก็เด้งขึ้นอีกครั้ง'), t18 = K('7,301');
    S.line(path(pB, ['d15', 'd18']), tUp2, Math.max(.6, t18 - tUp2 - .2), { color: INK, width: 2.6 });
    S.dot(pB('d18'), null, t18, { fill: BLUE, r: 10 });
    S.hand('7,301', t => pB('d18')(t)[0] + 22, t => pB('d18')(t)[1] - 18, t18 + .1, { size: 46, color: BLUE });
    S.type('18 ธ.ค.', t => pB('d18')(t)[0] + 24, t => pB('d18')(t)[1] + 8, t18 + .4, { size: 19, color: BLUE });
    // panel A gets the same last months, small
    S.line(path(pA, ['rec', 'low', 'd4', 'd11', 'd15', 'd18']), tUp2 + .2, 1.1, { color: INK, width: 2, pen: null });
    // +7 % on the year: level of the start, bracket
    const tY = K('ทั้งปียังบวก');
    S.dash(t => [[140, Y(6845.5)(t)], [880, Y(6845.5)(t)]], tY, .7, { color: BLUE, width: 1.4 });
    S.type('ระดับต้นปี', 150, t => Y(6845.5)(t) - 8, tY + .4, { size: 17, color: BLUE });
    S.line(t => { const a = Y(6845.5)(t), b = Y(7301.33)(t); return [[862, a], [872, a], [872, b], [862, b]]; }, tY + .5, .5, { color: BLUE, width: 2 });
    S.hand('+' + N('close_dec18', 2), 884, t => (Y(6845.5)(t) + Y(7301.33)(t)) / 2 + 14, tY + .9, { size: 44, color: BLUE });
    // earnings vs price: the year's clue
    const tE = K('กำไรของบริษัท'), tP = K('แต่ราคาหุ้นขึ้นแค่');
    cam.push({ t: tE + .2, d: 1.5, p: { x: -90, y: 330, zoom: 1.12 } });
    S.line([[-560, 600], [-120, 600]], tE - .3, .5, { color: INK, width: 1.8, passes: 1 });
    S.bar(-500, 600, -400, 600 - 34 * 6.2, tE + .3, 1.2, { dir: 'v', fill: retColor(34) });
    S.hand('+' + N('factset_eps', 1), -450, 600 - 34 * 6.2 - 20, K('34%'), { size: 50, color: BLUE, align: 'center' });
    S.type('กำไรบริษัท 2026', -450, 632, tE + .8, { size: 21, color: INK, align: 'center' });
    // the Dec 18 dot travels down and becomes the price bar (encoding morph)
    S.custom(tP, 1.4, (g, u, t) => {
      const [x0, y0] = pB('d18')(t), bx = -290, by = 600, h = 7 * 6.2, mv = eio(seg(u, 0, .55)), gr = eo(seg(u, .5, 1));
      if (gr <= 0) { const x = lerp(x0, bx, mv), y = lerp(y0, by - h, mv) - Math.sin(mv * Math.PI) * 120; E.dataDot(g, x, y, 10, BLUE, { ripple: 0 }); return [x, y]; }
      E.morphMark(g, gr, { x: bx, y: by - h, r: 10 }, { x0: bx - 50, x1: bx + 50, y0: by - h, y1: by }, retColor(7));
      if (gr >= 1) E.pencilStroke(g, [[bx - 50, by - h], [bx + 50, by - h], [bx + 50, by], [bx - 50, by], [bx - 50, by - h]], { color: INK, width: 1.5, passes: 1, wobble: .3 });
      return [bx, by - h];
    }, { pen: 'blue', p0: [790, -100] });
    S.hand('+' + N('close_dec18', 2), -290, 600 - 7 * 6.2 - 20, tP + 1.4, { size: 50, color: BLUE, align: 'center' });
    S.type('ราคาหุ้น 2026', -290, 632, tP + 1.2, { size: 21, color: INK, align: 'center' });
    const tCl = K('กำไรโตเร็วกว่าราคาหุ้นมาก');
    S.paperNote(-60, 330, 560, 210, tCl - .3, { rot: -1.5 });
    S.hand('กำไรโตเร็วกว่าราคา', -30, 400, tCl, { size: 34, color: INK });
    S.hand('= หุ้นถูกลงเมื่อเทียบกับกำไร', -30, 452, K('หุ้นโดยรวมถูกลง') - .4, { size: 30, color: BLUE });
    S.type('P/E ล่วงหน้า ' + N('factset_eps', 3) + ' เท่า (FactSet, 4 ธ.ค.)', -30, 500, K('หุ้นโดยรวมถูกลง') + .8, { size: 18 });
    S.ring(-450, 600 - 34 * 3.1, 120, K('เก็บเบาะแส'), .8, { color: BLUE, width: 2 });
    cam.push({ t: K('แล้วไปดูข้างใน') + .4, d: 1.6, p: END[1] });
    return { marks: S.marks, cam };
  },

  // ───────────────────────── 2. sectors ─────────────────────────
  2({ K, N, total }) {
    const S = sheet(), cam = [];
    cam.push({ t: 0, p: arrive(2, END[1]) });
    S.header(2, 'กลุ่มไหนพุ่ง กลุ่มไหนร่วง', -880, -450, 1.3);
    cam.push({ t: 2.0, d: 2.0, p: { x: -160, y: -250, zoom: 1.1 } });
    // eleven sectors as chips
    const SEC = ['เทคโนโลยี', 'พลังงาน', 'สุขภาพ', 'สินค้าจำเป็น', 'การเงิน', 'สื่อสาร', 'สินค้าฟุ่มเฟือย', 'อุตสาหกรรม', 'วัสดุ', 'สาธารณูปโภค', 'อสังหาฯ'];
    const t11 = K('11 กลุ่มธุรกิจ');
    let cx = -880;
    SEC.forEach((s, i) => { const w = 30 + s.length * 11; const x = cx; cx += w + 12;
      S.custom(t11 + i * .12, .3, (g, u) => { g.save(); g.globalAlpha = u; g.strokeStyle = SOFT; g.lineWidth = 1.2; g.beginPath(); g.roundRect(x, -385, w, 40, 20); g.stroke(); g.restore();
        E.setType(g, s, x + w / 2, -357, { size: 19, color: INK, align: 'center', alpha: u, font: 'Mitr', weight: 500 }); return null; }, { text: s }); });
    // bar chart: YTD to Nov 11 (etf.com), x = %, colour = value
    const Z = -230, SC = 12.4, X = v => Z + v * SC;
    const ROWS = { energy: -230, health: -125, tech: -20, staples: 85, comm: 190 };
    const LAB = { energy: ['พลังงาน', 'XLE'], health: ['สุขภาพ', 'XLV'], tech: ['เทคโนโลยี', 'XLK'], staples: ['สินค้าจำเป็น', 'XLP'], comm: ['สื่อสาร', 'XLC'] };
    const tE = K('ลองดูกองทุน ETF');
    cam.push({ t: tE + .3, d: 1.5, p: { x: 40, y: 40, zoom: 1.15 } });
    S.line([[Z, -290], [Z, 250]], tE, .8, { color: INK, width: 1.8, passes: 1 });
    S.type('ผลตอบแทนตั้งแต่ต้นปีถึง 11 พ.ย. 2026 (ETF รายกลุ่ม)', -880, -300, tE + .4, { size: 19, color: INK });
    for (const v of [0, 10, 20, 30, 40]) S.type((v ? '+' : '') + v + '%', X(v), 282, tE + .5 + v * .01, { size: 16, align: 'center' });
    Object.entries(LAB).forEach(([k, [th, tk]], i) => { S.type(th, Z - 108, ROWS[k] + 9, tE + .6 + i * .12, { size: 23, color: INK, align: 'right', font: 'Mitr', weight: 500 });
      S.type(tk, Z - 96, ROWS[k] + 8, tE + .7 + i * .12, { size: 16 }); });
    const bar = (k, v, t, o = {}) => { S.bar(Z, ROWS[k] - 30, X(v), ROWS[k] + 30, t, .9, { fill: retColor(v), ...o }); };
    const lab = (txt, v, row, t, o = {}) => S.hand(txt, v >= 0 ? X(v) + 14 : X(v) - 14, row + 14, t, { size: 40, color: v >= 0 ? BLUE : RED, align: v >= 0 ? 'left' : 'right', ...o });
    const tEn = K('อันดับหนึ่งขาดลอย');
    bar('energy', 43.6, tEn); lab('+' + N('ytd_nov11', 0), 43.6, ROWS.energy, K('43.6%'));
    const tSP = K('12.5%');
    S.dash([[X(12.5), -280], [X(12.5), 246]], tSP, .8, { color: INK, width: 1.6 });
    S.type('ทั้งตลาด S&P 500 +' + N('ytd_nov11', 6), X(12.5) + 8, 246, tSP + .6, { size: 17, color: INK });
    bar('health', 22.7, K('กลุ่มสุขภาพ')); lab('+' + N('ytd_nov11', 1), 22.7, ROWS.health, K('22.7%'));
    bar('staples', 18.9, K('กลุ่มสินค้าจำเป็น')); lab('+' + N('ytd_nov11', 5), 18.9, ROWS.staples, K('18.9%'));
    S.type('อาหาร เครื่องดื่ม ของใช้ในบ้าน', X(18.9) + 120, ROWS.staples + 12, K('อย่างอาหาร'), { size: 17 });
    const tT = K('แล้วกลุ่มเทคล่ะ');
    bar('tech', 22.6, tT); lab('+' + N('ytd_nov11', 2), 22.6, ROWS.tech, K('22.6%'));
    // tech's ghost peak shrinks back to today
    const tPk = K('40.8%');
    S.bar(Z, ROWS.tech - 30, X(40.8), ROWS.tech + 30, tPk - .2, .7, { ghost: true, fill: RED, pen: 'red' });
    S.hand('6 ต.ค. +' + N('ytd_nov11', 3), X(40.8) + 12, ROWS.tech - 34, tPk + .3, { size: 26, color: RED });
    const tFall = K('ลงจากจุดสูงสุดไป');
    S.arrow([[X(40.8) - 6, ROWS.tech + 4], [X(22.6) + 120, ROWS.tech + 4]], tFall, .9, { color: RED, width: 2.4 });
    S.hand('−' + N('ytd_nov11', 4) + ' จากยอด', X(30), ROWS.tech + 60, K('12.9%'), { size: 28, color: RED });
    // November only: a small multiple on the same rows
    const Z2 = 860, SC2 = 15, X2 = v => Z2 + v * SC2, tNv = K('เดือนพฤศจิกายนทั้งเดือน');
    cam.push({ t: tNv + .2, d: 1.4, p: { x: 470, y: 40, zoom: 1.12 } });
    S.line([[Z2, -290], [Z2, 250]], tNv, .7, { color: INK, width: 1.8, passes: 1 });
    S.type('เฉพาะเดือน พ.ย.', Z2 - 150, -300, tNv + .3, { size: 19, color: INK });
    S.bar(Z2, ROWS.tech - 30, X2(-9.66), ROWS.tech + 30, K('ร่วงอีก 9.7%') - .3, .9, { fill: retColor(-9.66), pen: 'red' });
    S.hand('−' + N('nov_sectors', 8), X2(-9.66) - 12, ROWS.tech + 12, K('9.7%'), { size: 36, color: RED, align: 'right' });
    S.bar(Z2, ROWS.comm - 30, X2(5.92), ROWS.comm + 30, K('สื่อสาร 5.9%') - .3, .8, { fill: retColor(5.92) });
    S.hand('+' + N('nov_sectors', 10), X2(5.92) + 10, ROWS.comm + 12, K('5.9%'), { size: 34, color: BLUE });
    S.bar(Z2, ROWS.staples - 30, X2(2.45), ROWS.staples + 30, K('สินค้าจำเป็น 2.45%') - .3, .7, { fill: retColor(2.45) });
    S.hand('+' + N('nov_sectors', 2), X2(2.45) + 10, ROWS.staples + 12, K('2.45%'), { size: 34, color: BLUE });
    const tMv = K('เงินไม่ได้หายไปไหน');
    S.arrow(E.quadPath([X2(-9.66) - 10, ROWS.tech + 36], [X2(-14), ROWS.staples + 60], [Z2 - 14, ROWS.comm - 6], 20), tMv, 1.0, { color: BLUE, width: 2.2 });
    S.hand('เงินแค่ย้ายกลุ่ม', X2(-14) - 170, ROWS.comm + 70, tMv + .9, { size: 32, color: BLUE });
    // the worst of the year
    const tW = K('กลุ่มที่แย่สุดของปี');
    cam.push({ t: tW + .2, d: 1.3, p: { x: -120, y: 40, zoom: 1.12 } });
    bar('comm', -6.9, K('ติดลบ 6.9%') - .5, { pen: 'red' }); lab('−' + N('ytd_nov11', 7), -6.9, ROWS.comm, K('6.9%'), { size: 36 });
    S.type('มี Alphabet, Meta', Z + 12, ROWS.comm + 54, K('Alphabet'), { size: 17 });
    // Dec 9 update pinned on two bars
    const t9 = K('ข้อมูลล่าสุดวันที่ 9 ธันวาคม');
    S.dash([[X(39.75), ROWS.energy - 40], [X(39.75), ROWS.energy + 40]], K('ยังบวกราว 40%') - .3, .4, { color: INK, width: 2.6, dash: 5, gap: 4 });
    S.hand('9 ธ.ค. ≈ +' + N('dec9_etf', 1), X(39.75) - 150, ROWS.energy - 44, K('ยังบวกราว 40%'), { size: 28, color: BLUE });
    S.dash([[X(-5.73), ROWS.comm - 40], [X(-5.73), ROWS.comm + 40]], K('ติดลบราว 6%') - .3, .4, { color: INK, width: 2.6, dash: 5, gap: 4 });
    S.hand('9 ธ.ค. ≈ −' + N('dec9_etf', 4), Z - 108, ROWS.comm + 52, K('ติดลบราว 6%'), { size: 26, color: RED, align: 'right' });
    S.type('แหล่งข้อมูล: etf.com 11 พ.ย. · YCharts (พ.ย.) · ETF tracker 9 ธ.ค.', -880, 330, t9 + 1, { size: 15 });
    // the empty next cell: why?
    const tQ = K('คำถามคือ ทำไม');
    cam.push({ t: tQ + .2, d: 1.4, p: END[2] });
    S.cell(660, 250, 1000, 470, tQ, 1.1);
    S.hand('ทำไม?', 760, 380, K('บางกลุ่มกลับติดลบ'), { size: 54, color: RED });
    return { marks: S.marks, cam };
  },

  // ───────────────────────── 3. five factors (small multiples) ─────────────────────────
  3({ K, N }) {
    const S = sheet(), cam = [];
    cam.push({ t: 0, p: arrive(3, END[2]) });
    S.header(3, 'ห้าปัจจัยที่ขยับตลาด', -880, -470, 1.3);
    const PX = [-610, 0, 610], PY = [-215, 235], PW = 560, PH = 400;
    const panel = (i, j, title, t0) => {
      const x = PX[i], y = PY[j];
      S.dash([[x - PW / 2, y - PH / 2], [x + PW / 2, y - PH / 2], [x + PW / 2, y + PH / 2], [x - PW / 2, y + PH / 2], [x - PW / 2, y - PH / 2]], t0, .9, { color: P.rule, width: 1.4, pen: null });
      S.hand(title, x - PW / 2 + 20, y - PH / 2 + 44, t0 + .2, { size: 32, color: INK });
      return [x, y];
    };
    const zoomOn = (i, j, t, d = 1.4) => cam.push({ t, d, p: { x: PX[i], y: PY[j] + 60, zoom: 1.78 } });
    // 1 oil
    const t1 = K('ปัจจัยที่หนึ่ง');
    zoomOn(0, 0, Math.max(2.4, t1 + .3), 2.2);
    const [ox, oy] = panel(0, 0, '1 น้ำมัน (เบรนท์)', t1);
    const OX = d => ox - 230 + d / 365 * 450, OY = v => oy + 150 - (v - 60) / 70 * 260;
    S.line([[ox - 230, oy + 150], [ox + 225, oy + 150]], t1 + .8, .5, { color: INK, width: 1.4, passes: 1 });
    for (const v of [60, 90, 120]) S.type('$' + v, ox - 240, OY(v) + 5, t1 + 1, { size: 15, align: 'right' });
    S.custom(t1 + 1, .4, (g, u) => { g.save(); g.globalAlpha = u * .5; g.setLineDash([3, 6]); g.strokeStyle = P.rule; g.beginPath(); for (const v of [90, 120]) { g.moveTo(ox - 230, OY(v)); g.lineTo(ox + 225, OY(v)); } g.stroke(); g.restore(); return null; });
    ['ม.ค.', 'มี.ค.', 'มิ.ย.', 'ก.ย.', 'ธ.ค.'].forEach((m, i) => S.type(m, OX([15, 74, 166, 258, 350][i]), oy + 172, t1 + 1.1, { size: 14, align: 'center' }));
    S.hand('ฮอร์มุซ: ราว ' + N('oil_2026', 1) + ' ของพลังงานโลก', ox - 250, oy - 104, K('ราว 20% ของโลก'), { size: 24, color: RED });
    const t102 = K('102 ดอลลาร์');
    S.dot(OX(74), OY(102), t102, { fill: RED, r: 9 });
    S.arrow([[OX(74), OY(102) - 12], [OX(74), OY(102) - 48]], t102 + .2, .4, { color: RED, width: 2 });
    S.hand('เกิน $' + N('oil_2026', 0), OX(74) + 16, OY(102) - 20, t102 + .3, { size: 30, color: RED });
    S.type('มี.ค.', OX(74) + 18, OY(102) + 4, t102 + .6, { size: 15, color: RED });
    S.hand('หุ้นพลังงานนำ ↑', ox - 20, oy + 120, K('หุ้นพลังงานจึงนำ'), { size: 26, color: BLUE });
    const t90 = K('ราว 90 ดอลลาร์');
    S.dot(OX(345), OY(84.77), t90 - .4, { fill: INK, r: 6 });
    S.dot(OX(352), OY(90.02), t90, { fill: INK, r: 8 });
    S.line([[OX(74), OY(102)], [OX(345), OY(84.77)], [OX(352), OY(90.02)]], t90 + .1, .7, { color: INK, width: 1.8, pen: null });
    S.hand('$' + N('oil_2026', 2), OX(352) - 10, OY(90.02) - 18, t90 + .3, { size: 32, color: INK, align: 'right' });
    S.type('18 ธ.ค.', OX(352) - 10, OY(90.02) + 24, t90 + .5, { size: 14, align: 'right' });
    // 2 inflation
    const t2 = K('ปัจจัยที่สอง');
    zoomOn(1, 0, t2 + .2);
    const [ix, iy] = panel(1, 0, '2 เงินเฟ้อ', t2);
    const IY = v => iy + 150 - v * 60;
    S.line([[ix - 200, iy + 150], [ix + 220, iy + 150]], t2 + .8, .5, { color: INK, width: 1.4, passes: 1 });
    const tCPI = K('3.7%');
    S.bar(ix - 120, iy + 150, ix - 20, IY(3.7), K('เงินเฟ้อเดือนพฤศจิกายน'), 1.0, { dir: 'v', fill: retColor(-30), pen: 'red' });
    S.hand(N('cpi_nov', 0), ix - 70, IY(3.7) - 14, tCPI, { size: 48, color: RED, align: 'center' });
    S.type('CPI พ.ย. 2026', ix - 70, iy + 176, tCPI + .3, { size: 16, align: 'center' });
    const t2p = K('เป้า 2%');
    S.dash([[ix - 160, IY(2)], [ix + 220, IY(2)]], t2p, .7, { color: BLUE, width: 2 });
    S.hand('เป้า Fed ' + N('fed_dec2026', 2), ix + 20, IY(2) - 12, t2p + .5, { size: 30, color: BLUE });
    S.type('น้ำมันแพง → ของแพงตาม', ix + 10, iy - 70, K('ของหลายอย่างก็แพงตาม'), { size: 18, color: INK });
    // 3 rates
    const t3 = K('ปัจจัยที่สาม');
    zoomOn(2, 0, t3 + .2);
    const [rx, ry] = panel(2, 0, '3 ดอกเบี้ย', t3);
    const RX = d => rx - 230 + d / 365 * 440, RY = v => ry + 150 - (v - 3) * 120;
    S.line([[rx - 230, ry + 150], [rx + 215, ry + 150]], t3 + .8, .5, { color: INK, width: 1.4, passes: 1 });
    for (const v of [3.5, 4, 4.5, 5]) S.type(v.toFixed(1) + '%', rx - 240, RY(v) + 5, t3 + 1, { size: 15, align: 'right' });
    S.type('เพดานดอกเบี้ย Fed 2026', rx - 230, ry - 120, t3 + 1, { size: 16, color: INK });
    const tSep = K('ในเดือนกันยายน'), tDec = K('ขึ้นอีกครั้งในเดือนธันวาคม');
    S.line([[RX(0), RY(3.75)], [RX(260), RY(3.75)], [RX(260), RY(4)]], tSep - .9, 1.2, { color: INK, width: 2.6 });
    S.hand(N('fed_sep2026', 1), RX(260) - 8, RY(4) - 14, tSep + .3, { size: 28, color: INK, align: 'right' });
    S.type('ก.ย.', RX(260), ry + 170, tSep + .3, { size: 14, align: 'center' });
    S.line([[RX(260), RY(4)], [RX(344), RY(4)], [RX(344), RY(4.25)], [RX(365), RY(4.25)]], tDec, 1.0, { color: RED, width: 2.8 });
    S.type('ธ.ค.', RX(344), ry + 170, tDec + .5, { size: 14, align: 'center' });
    S.hand(N('fed_dec2026', 0), RX(344) - 14, RY(4.25) - 34, K('4.25%'), { size: 34, color: RED, align: 'right' });
    const t10 = K('พันธบัตรรัฐบาล 10 ปี');
    S.dot(RX(344), RY(4.93), t10 + .4, { fill: BLUE, r: 9 });
    S.hand('พันธบัตร 10 ปี ' + N('ten_year', 0), RX(344) - 14, RY(4.93) - 6, K('4.9%'), { size: 26, color: BLUE, align: 'right' });
    // 4 AI spending
    const t4 = K('ปัจจัยที่สี่');
    zoomOn(0, 1, t4 + .2);
    const [ax, ay] = panel(0, 1, '4 การลงทุน AI', t4);
    S.hand('ทุ่มเงินสร้างศูนย์ข้อมูล', ax - 250, ay - 100, K('ทุ่มเงินสร้างศูนย์ข้อมูล'), { size: 26, color: INK });
    S.hand('จะคืนทุนเมื่อไร?', ax - 250, ay - 62, K('จะได้คืนเมื่อไร'), { size: 26, color: RED });
    const AZ = ax + 200, AS = 62, AR = [['Nvidia', -5.5, 0, 6], ['หุ้นเทค', -3.8, 0, 4], ['S&P 500', -2.91, 0, 0], ['สินค้าจำเป็น/พลังงาน', -1.6, 0, 4]];
    const tD10 = K('วันที่ 10 ธันวาคม Nvidia');
    S.type('10 ธ.ค. 2026 วันเดียว', ax - 250, ay - 16, tD10, { size: 17, color: INK });
    S.line([[AZ, ay - 4], [AZ, ay + 175]], tD10, .4, { color: INK, width: 1.6, passes: 1 });
    const cues = [K('หุ้นร่วง 5.5%') - .3, K('5.5%') + .5, K('เกือบ 3%') - .2, K('เกือบ 3%') + .5];
    const vals = [N('dec10_selloff', 5), N('dec10_selloff', 3), N('dec10_selloff', 0), N('dec10_selloff', 4)];
    AR.forEach(([nm, v], i) => { const yy = ay + 22 + i * 42;
      S.bar(AZ, yy - 15, AZ + v * AS, yy + 15, cues[i], .6, { fill: retColor(v, 8), pen: 'red' });
      S.type(nm, AZ + v * AS - 12, yy + 7, cues[i] + .2, { size: 16, color: INK, align: 'right' });
      S.type('−' + vals[i], AZ + 8, yy + 7, cues[i] + .4, { size: 16, color: RED }); });
    // 5 price vs profit
    const t5 = K('ปัจจัยที่ห้า');
    zoomOn(1, 1, t5 + .2);
    const [vx, vy] = panel(1, 1, '5 ราคาเทียบกับกำไร', t5);
    S.hand('เทค: ราคาวิ่งนำกำไร', vx - 250, vy - 90, K('ราคาวิ่งนำกำไร'), { size: 26, color: RED });
    const tFl = K('เงินก็ย้ายไปหา');
    S.custom(tFl, 2.2, (g, u) => { // a stream of dots: money moving from tech to steadier profits
      for (let k = 0; k < 9; k++) { const f = clamp(u * 1.6 - k * .07); if (f <= 0) continue; const p = E.quadPath([vx - 200, vy - 20], [vx, vy - 110 + k * 4], [vx + 170, vy + 10], 30)[Math.round(f * 30)];
        E.dataDot(g, p[0], p[1], 6, BLUE, { ripple: 0, alpha: .4 + .6 * f }); }
      return null; });
    S.arrow(E.quadPath([vx - 200, vy - 6], [vx, vy - 94], [vx + 170, vy + 26], 20), tFl, 1.0, { color: BLUE, width: 2.2 });
    S.hand('สุขภาพ · สินค้าจำเป็น', vx + 20, vy + 66, K('อย่างสุขภาพและสินค้าจำเป็น'), { size: 26, color: BLUE });
    S.hand('Gilead, Merck ≈ +' + N('health_why', 1), vx - 250, vy + 140, K('41%'), { size: 30, color: BLUE });
    S.type('ถึงปลาย ต.ค. 2026', vx - 250, vy + 168, K('41%') + .5, { size: 15 });
    // the checklist in the sixth slot, then pull back to see all five
    const tS = K('สรุปห้าปัจจัย');
    cam.push({ t: tS + .5, d: 1.8, p: { x: 0, y: 20, zoom: .9 } });
    const [kx, ky] = [PX[2], PY[1]];
    S.dash([[kx - PW / 2, ky - PH / 2], [kx + PW / 2, ky - PH / 2], [kx + PW / 2, ky + PH / 2], [kx - PW / 2, ky + PH / 2], [kx - PW / 2, ky - PH / 2]], tS, .8, { color: RED, width: 1.6, pen: null });
    const LST = [['น้ำมัน', 'คือน้ำมัน'], ['เงินเฟ้อ', 'เงินเฟ้อ ดอกเบี้ย'], ['ดอกเบี้ย', 'ดอกเบี้ย การลงทุน'], ['การลงทุน AI', 'การลงทุน AI และ'], ['ราคาเทียบกับกำไร', 'และราคาเทียบกับกำไร']];
    let tt = tS;
    LST.forEach(([s, cue], i) => { const tc = Math.max(tt + .4, K(cue, tS)); tt = tc; const yy = ky - 130 + i * 56;
      S.line([[kx - 230, yy - 10], [kx - 220, yy], [kx - 200, yy - 26]], tc, .3, { color: BLUE, width: 2.6 });
      S.hand(s, kx - 185, yy, tc + .25, { size: 32, color: INK }); });
    S.hand('ใช้ได้ทุกปี', kx + 40, ky + 170, K('ใช้อ่านตลาดได้ทุกปี'), { size: 30, color: RED });
    return { marks: S.marks, cam };
  },

  // ───────────────────────── 4. the cycle ─────────────────────────
  4({ K, N }) {
    const S = sheet(), cam = [];
    cam.push({ t: 0, p: arrive(4, END[3]) });
    S.header(4, 'วัฏจักรตลาด ตอนนี้อยู่ตรงไหน', -880, -470, 1.3);
    const WX = -520, WY = -40, R = 230;
    cam.push({ t: 2.4, d: 2.4, p: { x: -420, y: -90, zoom: 1.18 } });
    // wheel: four phases clockwise from 9 o'clock
    const tW = K('หมุนเป็นวง');
    S.arrow(Array.from({ length: 73 }, (_, i) => { const a = Math.PI + i / 72 * Math.PI * 1.93; return [WX + Math.cos(a) * R, WY + Math.sin(a) * R]; }), tW, 1.8, { color: INK, width: 2.4 });
    const PH = [['ฟื้นตัว', -135, 'ฟื้นตัว'], ['ขยายตัว', -45, 'ขยายตัว'], ['ปลายวัฏจักร', 45, 'ปลายวัฏจักร'], ['ถดถอย', 135, 'และถดถอย']];
    const ang = d => d * Math.PI / 180;
    PH.forEach(([s, d, cue]) => { const x = WX + Math.cos(ang(d)) * (R - 72), y = WY + Math.sin(ang(d)) * (R - 72) + 12;
      S.hand(s, x, y, K(cue), { size: 30, color: INK, align: 'center' }); });
    for (const d of [-90, 0, 90, 180]) S.line([[WX + Math.cos(ang(d)) * (R - 18), WY + Math.sin(ang(d)) * (R - 18)], [WX + Math.cos(ang(d)) * (R + 18), WY + Math.sin(ang(d)) * (R + 18)]], tW + 1.9, .2, { color: INK, width: 1.6, pen: null });
    // who tends to lead in each phase (Fidelity)
    const lead = [['การเงิน, สินค้าฟุ่มเฟือย', -135, K('กลุ่มการเงินและสินค้าฟุ่มเฟือย')], ['เทค', -45, K('กลุ่มเทคมักโดดเด่น')],
      ['พลังงาน, สุขภาพ,', 20, K('กลุ่มพลังงานและกลุ่มป้องกัน')], ['ตลาด −' + N('fidelity_cycle', 1) + '/ปี โดยเฉลี่ย', 135, K('ลดลงเฉลี่ยปีละ')]];
    lead.forEach(([s, d, t]) => { const x = WX + Math.cos(ang(d)) * (R + 50), y = WY + Math.sin(ang(d)) * (R + 40);
      S.type(s, x, y, t, { size: 22, color: BLUE, align: Math.cos(ang(d)) > 0 ? 'left' : 'right', font: 'Mitr', weight: 500 }); });
    S.type('สินค้าจำเป็น, สาธารณูปโภค', WX + Math.cos(ang(20)) * (R + 50), WY + Math.sin(ang(20)) * (R + 40) + 28, K('สินค้าจำเป็นมีโอกาสชนะ'), { size: 22, color: BLUE, font: 'Mitr', weight: 500 });
    S.type('สินค้าจำเป็นชนะตลาดทุกรอบ', WX + Math.cos(ang(135)) * (R + 50), WY + Math.sin(ang(135)) * (R + 40) + 28, K('ชนะตลาดในทุกช่วงถดถอย'), { size: 22, color: BLUE, align: 'right', font: 'Mitr', weight: 500 });
    S.type('ที่มา: Fidelity', WX - R - 120, WY - R - 30, K('ชนะตลาดในทุกช่วงถดถอย') + .6, { size: 15 });
    // this year's evidence -> late cycle
    const tEv = K('ลองเอาปีนี้มาวางเทียบ');
    cam.push({ t: tEv + .2, d: 1.4, p: { x: -250, y: -40, zoom: 1.12 } });
    const EV = [['เงินเฟ้อ ' + N('cpi_nov', 0), 'เงินเฟ้อ 3.7%'], ['Fed ขึ้นดอกเบี้ย', 'Fed ขึ้นดอกเบี้ย'], ['พลังงานนำ', 'พลังงานนำ'], ['สุขภาพ/สินค้าจำเป็นแข็ง', 'สุขภาพกับสินค้าจำเป็นแข็ง'], ['เทคอ่อนแรง', 'ส่วนเทคอ่อนแรง']];
    const ex = -80, ey0 = -180;
    EV.forEach(([s, cue], i) => { const tc = K(cue, tEv); const yy = ey0 + i * 50;
      S.line([[ex, yy - 10], [ex + 10, yy], [ex + 30, yy - 26]], tc, .25, { color: RED, width: 2.4 });
      S.hand(s, ex + 44, yy, tc + .2, { size: 28, color: INK }); });
    const tLate = K('หลายสัญญาณตรงกับภาพ');
    S.line(Array.from({ length: 31 }, (_, i) => { const a = ang(8 + i / 30 * 76); return [WX + Math.cos(a) * (R + 14), WY + Math.sin(a) * (R + 14)]; }), tLate, .9, { color: RED, width: 7, alpha: .55, passes: 1 });
    S.dot(WX + Math.cos(ang(62)) * R, WY + Math.sin(ang(62)) * R, tLate + 1, { fill: RED, r: 13 });
    S.hand('น่าจะอยู่ตรงนี้', WX + Math.cos(ang(62)) * R + 34, WY + Math.sin(ang(62)) * R + 14, K('น่าจะอยู่ช่วงท้าย'), { size: 30, color: RED });
    S.leader([ex - 10, ey0 + 90], [WX + Math.cos(ang(35)) * (R + 30), WY + Math.sin(ang(35)) * (R + 30)], tLate + .5, .5, { color: RED });
    // age of the bull: 2.7 years on average, this one 4.2 (breaks the frame)
    const tAge = K('อายุของตลาดกระทิง');
    cam.push({ t: tAge + .3, d: 1.5, p: { x: 560, y: -170, zoom: 1.2 } });
    const BX = 400, BS = 120, BY = -380, FR = 3.5;
    S.dash([[BX, BY - 40], [BX + FR * BS, BY - 40], [BX + FR * BS, BY + 110], [BX, BY + 110], [BX, BY - 40]], tAge, .9, { color: P.rule, width: 1.4, pen: null });
    for (let y = 0; y <= 3; y++) S.type(y + ' ปี', BX + y * BS, BY + 136, tAge + .4 + y * .1, { size: 15, align: 'center' });
    S.bar(BX, BY - 22, BX + 2.7 * BS, BY + 22, K('2.7 ปี') - .3, 1.0, { fill: retColor(20) });
    S.hand('กระทิงเฉลี่ย ' + N('hartford_bear', 4) + ' ปี', BX + 14, BY + 11, K('2.7 ปี'), { size: 28, color: P.paper, pen: 'blue' });
    S.type('กระทิงขึ้นเฉลี่ย +' + N('hartford_bear', 5) + ' (ตั้งแต่ 1928, Hartford Funds)', BX, BY - 56, K('112%'), { size: 16 });
    const tNow = K('ยาวราว 4.2 ปี');
    S.bar(BX, BY + 46, BX + 4.2 * BS, BY + 90, K('ตลาดกระทิงรอบนี้') + .2, Math.max(1.2, tNow - K('ตลาดกระทิงรอบนี้')), { fill: retColor(35) });
    S.hand('รอบนี้ ' + N('bull_age', 0) + ' ปี', BX + 4.2 * BS + 14, BY + 80, tNow, { size: 32, color: RED });
    S.type('ต.ค. 2022 → วันนี้', BX + 10, BY + 74, tNow + .3, { size: 16, color: P.paper });
    // the drawdowns stay above the bear line
    const tDd = K('ระหว่างทางเคยร่วง');
    cam.push({ t: tDd + .2, d: 1.3, p: { x: 560, y: 0, zoom: 1.2 } });
    const DX = 400, DY = -110, DS = 9.5, DD = v => DY + v * DS;
    S.line([[DX, DY], [DX + 420, DY]], tDd, .6, { color: INK, width: 1.6, passes: 1 });
    S.type('0%', DX - 10, DY + 5, tDd + .2, { size: 15, align: 'right' });
    S.dash([[DX, DD(10)], [DX + 420, DD(10)]], tDd + .3, .5, { color: SOFT, width: 1.4 });
    S.type('−10% ปรับฐาน', DX + 424, DD(10) + 5, tDd + .6, { size: 15 });
    S.dash([[DX, DD(20)], [DX + 420, DD(20)]], tDd + .5, .5, { color: RED, width: 2 });
    S.type('−20% ตลาดหมี', DX + 424, DD(20) + 5, tDd + .8, { size: 15, color: RED });
    [[N('bull_age', 4), 18.9, 'ปี 2025', K('18.9%')], [N('bull_age', 5), 11.8, 'ปี 2026', K('11.8%')]].forEach(([lb, v, yr, t], i) => { const x = DX + 110 + i * 170;
      S.line([[x, DY], [x, DD(v)]], t - .3, .4, { color: RED, width: 2 }); S.dot(x, DD(v), t + .1, { fill: retColor(-v, 30) });
      S.hand('−' + lb, x + 14, DD(v) + 10, t + .2, { size: 30, color: RED }); S.type(yr, x, DY - 12, t + .3, { size: 15, align: 'center' }); });
    S.hand('ยังไม่ถึง −20%', DX + 120, DD(20) + 46, K('แต่ยังไม่ถึง 20%'), { size: 28, color: BLUE });
    // bears: often, deep, short
    const tBr = K('ส่วนตลาดหมี');
    cam.push({ t: tBr + .2, d: 1.3, p: { x: 560, y: -170, zoom: 1.2 } });
    S.bar(BX, BY + 150, BX + (289 / 365) * BS, BY + 190, K('289 วัน') - .3, .7, { fill: retColor(-35), pen: 'red' });
    S.hand('หมีเฉลี่ย ' + N('hartford_bear', 2) + ' วัน, −' + N('hartford_bear', 1) + ', ทุก ~' + N('hartford_bear', 6) + ' ปี', BX + (289 / 365) * BS + 14, BY + 180, K('289 วัน'), { size: 26, color: RED });
    // 2022: same late-cycle smell
    const t22 = K('ปี 2022 ก็เป็นช่วงเงินเฟ้อสูง');
    cam.push({ t: t22 + .2, d: 1.3, p: { x: 560, y: 180, zoom: 1.2 } });
    const GZ = 560, GS = 3.2, GY = 270;
    S.type('ผลตอบแทนปี 2022', GZ - 300, GY - 70, t22, { size: 18, color: INK });
    S.line([[GZ, GY - 50], [GZ, GY + 90]], t22, .4, { color: INK, width: 1.6, passes: 1 });
    S.bar(GZ, GY - 30, GZ + 65.43 * GS, GY + 10, K('พลังงานบวก 65%') - .2, .8, { fill: retColor(65.43, 60) });
    S.type('พลังงาน', GZ - 12, GY - 2, K('พลังงานบวก 65%'), { size: 18, color: INK, align: 'right', font: 'Mitr', weight: 500 });
    S.hand('+' + N('first_trust_2022', 1), GZ + 65.43 * GS + 12, GY + 4, K('65%'), { size: 32, color: BLUE });
    S.bar(GZ, GY + 30, GZ - 28.19 * GS, GY + 70, K('เทคติดลบ 28%') - .2, .8, { fill: retColor(-28.19, 60), pen: 'red' });
    S.type('เทค', GZ + 12, GY + 58, K('เทคติดลบ 28%'), { size: 18, color: INK, font: 'Mitr', weight: 500 });
    S.hand('−' + N('first_trust_2022', 3), GZ - 28.19 * GS - 12, GY + 64, K('28%'), { size: 32, color: RED, align: 'right' });
    S.hand('ปีนี้คล้ายกัน แต่เบากว่ามาก', GZ - 300, GY + 140, K('ปีนี้มีกลิ่นคล้ายกัน'), { size: 28, color: INK });
    const tPr = K('เตรียมใจและเตรียมพอร์ต');
    cam.push({ t: tPr - .5, d: 1.5, p: END[4] });
    S.hand('เตรียมใจ · เตรียมพอร์ต', -700, 380, tPr, { size: 38, color: RED });
    S.line([[-710, 396], [-310, 396]], tPr + 1.1, .5, { color: RED, width: 2 });
    return { marks: S.marks, cam };
  },

  // ───────────────────────── 5. 2027 ─────────────────────────
  5({ K, N }) {
    const S = sheet(), cam = [];
    cam.push({ t: 0, p: arrive(5, END[4]) });
    S.header(5, 'มองไปปี 2027', -880, -470, 1.3);
    cam.push({ t: 2.0, d: 2.0, p: { x: -470, y: -130, zoom: 1.25 } });
    // three slopegraphs on one % scale, 2026 -> 2027 (Fed medians)
    const Y0 = 60, YS = 70, Yp = v => Y0 - v * YS;
    const tF = K('เริ่มจาก Fed');
    S.line([[-880, Y0], [-100, Y0]], tF, .6, { color: INK, width: 1.4, passes: 1 });
    for (const v of [0, 1, 2, 3, 4, 5]) S.type(v + '%', -892, Yp(v) + 5, tF + .3 + v * .05, { size: 15, align: 'right' });
    S.type('คาดการณ์ของ Fed (ค่ากลาง, ธ.ค. 2026)', -880, Yp(5) - 40, tF + .5, { size: 18, color: INK });
    const slope = (x, a, b, la, lb, name, ta, tb, col) => {
      S.type('2026', x, Y0 + 26, ta - .4, { size: 15, align: 'center' }); S.type('2027', x + 150, Y0 + 26, ta - .3, { size: 15, align: 'center' });
      S.dot(x, Yp(a), ta, { fill: col, r: 9 }); S.hand(la, x - 14, Yp(a) + 10, ta + .1, { size: 28, color: INK, align: 'right' });
      S.line([[x, Yp(a)], [x + 150, Yp(b)]], tb - .5, .6, { color: col, width: 3 }); S.dot(x + 150, Yp(b), tb, { fill: col, r: 9 });
      S.hand(lb, x + 166, Yp(b) + 10, tb + .1, { size: 34, color: col });
      S.type(name, x + 75, Y0 + 54, ta, { size: 19, color: INK, align: 'center', font: 'Mitr', weight: 500 });
    };
    slope(-800, 2.9, 2.5, N('fed_sep_dec', 0), N('fed_sep_dec', 1), 'เศรษฐกิจโต (GDP)', K('ปี 2027 ยังโตได้') - .3, K('2.5%'), BLUE);
    S.type('ว่างงาน ~' + N('fed_sep_dec', 2) + ' (2027)', -800, Y0 + 84, K('อัตราว่างงาน'), { size: 16 });
    slope(-530, 3.7, 2.4, N('fed_sep_dec', 3), N('fed_sep_dec', 4), 'เงินเฟ้อ (PCE)', K('จากราว 3.7%'), K('2.4%'), BLUE);
    slope(-260, 4.1, 4.6, N('fed_sep_dec', 5), N('fed_sep_dec', 6), 'ดอกเบี้ย Fed', K('4.1%') - .2, K('4.6%') + .2, RED);
    S.hand('อาจยังไม่ลง', -260, Yp(5) - 6, K('แต่ดอกเบี้ยอาจยังไม่ลง'), { size: 28, color: RED });
    // strategists' targets on one number line
    const tSt = K('นักกลยุทธ์ของสถาบันการเงินใหญ่');
    cam.push({ t: tSt + .2, d: 1.5, p: { x: 450, y: -200, zoom: 1.22 } });
    const LX = v => 40 + (v - 7000) / 2200 * 820, LY = -230;
    S.line([[LX(7000), LY], [LX(9200), LY]], tSt, .9, { color: INK, width: 1.8, passes: 1 });
    for (const v of [7000, 7500, 8000, 8500, 9000]) { S.line([[LX(v), LY - 6], [LX(v), LY + 6]], tSt + .5, .1, { color: INK, width: 1.4, pen: null }); S.type(fmt(v), LX(v), LY + 30, tSt + .5, { size: 15, align: 'center' }); }
    S.type('เป้า S&P 500 สิ้นปี 2027 (' + N('strategists_2027', 6) + ' สถาบัน, CNBC)', LX(7000), LY - 110, tSt + .6, { size: 18, color: INK });
    S.dot(LX(7301.33), LY, tSt + 1, { fill: INK, r: 8 });
    S.type('วันนี้ 7,301', LX(7301.33), LY + 58, tSt + 1.1, { size: 16, color: INK, align: 'center' });
    const tMed = K('8,550');
    S.dot(LX(8550), LY, tMed, { fill: BLUE, r: 12 });
    S.ring(LX(8550), LY, 26, tMed + .2, .5, { color: BLUE });
    S.hand('ค่ากลาง ' + N('strategists_2027', 0), LX(8550), LY - 44, tMed + .3, { size: 34, color: BLUE, align: 'center' });
    S.line([[LX(7301.33), LY - 26], [LX(7301.33), LY - 36], [LX(8550) - 30, LY - 36], [LX(8550) - 30, LY - 26]], K('ขึ้นอีกราว 17%') - .3, .5, { color: BLUE, width: 1.8 });
    S.hand('+' + N('strategists_2027', 5), (LX(7301.33) + LX(8550)) / 2, LY - 50, K('17%'), { size: 32, color: BLUE, align: 'center' });
    // earnings growth: 34 % -> 16 %
    const tEp = K('เหตุผลหลักคือกำไรบริษัท');
    cam.push({ t: tEp + .2, d: 1.3, p: { x: 500, y: 120, zoom: 1.2 } });
    const EB = 360;
    S.line([[100, EB], [430, EB]], tEp, .5, { color: INK, width: 1.6, passes: 1 });
    S.bar(140, EB, 230, EB - 34 * 6, K('ช้าลงจาก 34%') - .4, .8, { dir: 'v', fill: retColor(34) });
    S.hand('+' + N('strategists_2027', 9), 185, EB - 34 * 6 - 14, K('34%'), { size: 34, color: BLUE, align: 'center' });
    S.type('กำไร 2026', 185, EB + 26, K('ช้าลงจาก 34%'), { size: 16, align: 'center' });
    S.bar(290, EB, 380, EB - 16 * 6, K('ยังโตได้ราว 16%') - .3, .8, { dir: 'v', fill: retColor(16) });
    S.hand('+' + N('strategists_2027', 4), 335, EB - 16 * 6 - 14, K('16%'), { size: 34, color: BLUE, align: 'center' });
    S.type('กำไร 2027 (คาด)', 335, EB + 26, K('16%') + .2, { size: 16, align: 'center' });
    // the spread of opinions: JPMorgan slides down, Deutsche Bank sits high
    const tJ = K('JPMorgan เพิ่งลดเป้า');
    cam.push({ t: tJ + .1, d: 1.2, p: { x: 450, y: -200, zoom: 1.22 } });
    S.custom(tJ, 2.2, (g, u) => { const f = eio(seg(u, .35, .9)), x = lerp(LX(8200), LX(7700), f);
      if (u < .35) E.dataDot(g, LX(8200), LY, 9, RED, { alpha: .5, ripple: 0 });
      else { g.save(); g.globalAlpha = .35; E.dataDot(g, LX(8200), LY, 9, P.paper, { ripple: 0, ring: RED }); g.restore(); E.dataDot(g, x, LY, 10, RED, { ripple: 0 }); }
      return [x, LY]; }, { pen: 'red', p0: [LX(8200), LY] });
    S.hand('JPMorgan ' + N('strategists_2027', 2) + ' → ' + N('strategists_2027', 1), LX(7700) - 20, LY + 98, K('7,700 จุด'), { size: 28, color: RED });
    S.dot(LX(9000), LY, K('9,000 จุด'), { fill: BLUE, r: 10 });
    S.hand('Deutsche Bank ' + N('strategists_2027', 3), LX(9000), LY + 98, K('9,000 จุด') + .1, { size: 28, color: BLUE, align: 'center' });
    const tGap = K('ห่างกันถึง 1,300 จุด');
    S.line([[LX(7700), LY + 120], [LX(7700), LY + 132], [LX(9000), LY + 132], [LX(9000), LY + 120]], tGap - .4, .7, { color: INK, width: 1.8 });
    S.hand('ห่าง ' + N('strategists_2027', 7) + ' จุด = มืออาชีพก็เห็นไม่ตรงกัน', LX(7700), LY + 172, tGap + .3, { size: 26, color: INK });
    // Schwab: health care's expected profit growth vs the market
    const tSw = K('ในมุมรายกลุ่ม');
    cam.push({ t: tSw + .2, d: 1.3, p: { x: 520, y: 130, zoom: 1.2 } });
    S.line([[520, EB], [880, EB]], tSw, .5, { color: INK, width: 1.6, passes: 1 });
    S.bar(560, EB, 650, EB - 22.4 * 6, K('22.4%') - .4, .8, { dir: 'v', fill: retColor(22.4) });
    S.hand('+' + N('schwab_ratings', 0), 605, EB - 22.4 * 6 - 14, K('22.4%'), { size: 32, color: BLUE, align: 'center' });
    S.type('สุขภาพ', 605, EB + 26, K('22.4%'), { size: 16, align: 'center' });
    S.bar(710, EB, 800, EB - 16.4 * 6, K('16.4%') - .3, .8, { dir: 'v', fill: retColor(16.4) });
    S.hand('+' + N('schwab_ratings', 1), 755, EB - 16.4 * 6 - 14, K('16.4%'), { size: 32, color: BLUE, align: 'center' });
    S.type('S&P 500', 755, EB + 26, K('16.4%') + .2, { size: 16, align: 'center' });
    S.type('คาดกำไรปี 2027 (Schwab อ้าง FactSet)', 520, EB + 58, K('16.4%') + .4, { size: 15 });
    // three risks, pinned in red
    const tRk = K('ความเสี่ยงที่ต้องจับตา');
    cam.push({ t: tRk + .2, d: 1.4, p: { x: -360, y: 260, zoom: 1.15 } });
    const RK = [['น้ำมันจากสงคราม', 'ราคาน้ำมันจากสงคราม'], ['เงินเฟ้อไม่ลงตามคาด', 'เงินเฟ้อที่อาจไม่ลง'], ['AI ยังไม่ทำกำไร', 'การลงทุน AI ที่อาจ']];
    RK.forEach(([s, cue], i) => { const tc = K(cue, tRk), x = -860 + i * 290, y = 300;
      S.paperNote(x, y, 260, 120, tc - .2, { rot: [-2, 1.5, -1][i], pin: RED });
      S.hand(s, x + 18, y + 74, tc + .1, { size: 28, color: RED }); });
    S.hand('ความเสี่ยง', -860, 280, tRk, { size: 30, color: INK });
    cam.push({ t: K('ไม่ทำกำไรตามที่หวัง') + 1.2, d: 1.6, p: END[5] });
    return { marks: S.marks, cam };
  },

  // ───────────────────────── 6. using it, long term ─────────────────────────
  6({ K, N, total }) {
    const S = sheet(), cam = [];
    cam.push({ t: 0, p: arrive(6, END[5]) });
    S.header(6, 'ใช้ความรู้นี้ลงทุนระยะยาว', -880, -470, 1.3);
    cam.push({ t: 2.0, d: 2.0, p: { x: -500, y: -170, zoom: 1.35 } });
    // 46 years, one dot each, sorted by sign (not by year)
    const t46 = K('ใน 46 ปีหลังสุด');
    const GX = -860, GY = -330;
    S.hand('ร่วงระหว่างปีเฉลี่ย ~' + N('jpm_intrayear', 0), GX, GY - 40, K('ร่วงระหว่างปีราว 14%'), { size: 30, color: RED });
    S.custom(t46, 2.6, (g, u, t) => { let tip = null;
      for (let i = 0; i < 46; i++) { const ti = t46 + i * .05; if (t < ti) break; const x = GX + 14 + (i % 12) * 40, y = GY + 30 + Math.floor(i / 12) * 40;
        E.dataDot(g, x, y, 13, i < 35 ? retColor(20) : retColor(-20), { fresh: t - ti, ripple: .5 }); tip = [x, y]; }
      return tip; }, { pen: 'blue', p0: [GX + 14, GY + 30] });
    S.hand('บวก ' + N('jpm_intrayear', 1) + ' จาก ' + N('jpm_intrayear', 2) + ' ปี', GX, GY + 214, K('ทั้งปีจบบวกถึง 35 ปี'), { size: 34, color: BLUE });
    S.type('1 จุด = 1 ปี (เรียงตามผล ไม่ใช่ตามปี) · J.P. Morgan', GX, GY + 244, K('35 ปี') + .5, { size: 15 });
    // this year in miniature (same points as chapter 1)
    const tThis = K('ปีนี้ก็เป็นแบบนั้น');
    const mini = [[0, 6845.5], [279, 7818.93], [324, 6912], [338, 7297.07], [345, 7066.17], [349, 6893.46], [352, 7301.33]].map(([d, v]) => [-280 + d / 365 * 300, -190 - (v - 6800) / 1100 * 140]);
    S.line(mini, tThis, 1.4, { color: INK, width: 2.2 });
    S.type('S&P 500 ปี 2026', -280, -360, tThis, { size: 16, color: INK });
    S.hand('ร่วงเกิน ' + N('hartford_def', 1) + ' สองรอบ', -270, -100, K('ร่วงเกิน 10% ถึงสองรอบ'), { size: 26, color: RED });
    S.hand('ทั้งปี +' + N('close_dec18', 2), -270, -60, K('ทั้งปียังบวกราว 7%'), { size: 30, color: BLUE });
    // missing the best days
    const tMs = K('อย่าพยายามหนีตลาด');
    cam.push({ t: tMs + .2, d: 1.4, p: { x: 420, y: -170, zoom: 1.3 } });
    const MX = 90, MS = 5.6;
    S.type('ผลตอบแทน 30 ปี (1996–2025) · Hartford Funds', MX, -360, tMs + .3, { size: 16, color: INK });
    S.bar(MX, -320, MX + 100 * MS, -280, tMs + .5, .9, { fill: retColor(40) });
    S.type('อยู่ในตลาดตลอด', MX + 10, -294, tMs + .9, { size: 17, color: P.paper, font: 'Mitr', weight: 500 });
    S.bar(MX, -260, MX + 50 * MS, -220, K('ถ้าพลาดแค่ 10 วัน'), .9, { fill: retColor(15) });
    S.hand('พลาด ' + N('hartford_missing', 0) + ' วันดีสุด → เหลือครึ่งเดียว', MX + 50 * MS + 14, -232, K('ผลตอบแทนจะหายไปราวครึ่งหนึ่ง'), { size: 26, color: RED });
    S.bar(MX, -200, MX + 16 * MS, -160, K('ผลตอบแทนจะหายไปราวครึ่งหนึ่ง') + 1.4, .7, { fill: retColor(5), pen: 'red' });
    S.type('พลาด ' + N('hartford_missing', 1) + ' วัน: −' + N('hartford_missing', 2), MX + 16 * MS + 14, -174, K('ผลตอบแทนจะหายไปราวครึ่งหนึ่ง') + 1.8, { size: 16, color: RED });
    S.hand('ขายตอนกลัว = พลาดตอนเด้ง', MX, -100, K('คนที่ขายตอนกลัว'), { size: 30, color: RED });
    // diversify: the sector bars again, bracketed as one index fund
    const tDv = K('กระจายการลงทุนหลายกลุ่ม');
    cam.push({ t: tDv + .2, d: 1.4, p: { x: -470, y: 190, zoom: 1.25 } });
    const DZ = -640, DS2 = 6, ROW = [['พลังงาน', 43.6], ['สุขภาพ', 22.7], ['เทค', 22.6], ['สินค้าจำเป็น', 18.9], ['สื่อสาร', -6.9]];
    ROW.forEach(([s, v], i) => { const y = 60 + i * 44, tc = tDv + .3 + i * .25;
      S.bar(DZ, y - 15, DZ + v * DS2, y + 15, tc, .5, { fill: retColor(v), pen: v < 0 ? 'red' : 'blue' });
      S.type(s, DZ - 12, y + 7, tc, { size: 17, color: INK, align: 'right', font: 'Mitr', weight: 500 }); });
    S.type('ผลตอบแทนรายกลุ่ม 2026 (ถึง 11 พ.ย.)', DZ - 140, 20, tDv + .2, { size: 15 });
    const tIx = K('กองทุนดัชนีที่ถือทั้งตลาด');
    S.line([[-330, 30], [-310, 30], [-310, 270], [-330, 270]], tIx, .8, { color: BLUE, width: 2.4 });
    S.hand('กองทุนดัชนี = มีครบทุกกลุ่ม', -290, 160, tIx + .7, { size: 32, color: BLUE });
    // the cycle as a map, not an alarm clock
    const tMap = K('ใช้วัฏจักรเป็นแผนที่');
    cam.push({ t: tMap + .2, d: 1.3, p: { x: 330, y: 170, zoom: 1.25 } });
    const CX = 200, CY = 160, CR = 95;
    S.arrow(Array.from({ length: 61 }, (_, i) => { const a = Math.PI + i / 60 * Math.PI * 1.9; return [CX + Math.cos(a) * CR, CY + Math.sin(a) * CR]; }), tMap, 1.1, { color: INK, width: 2 });
    S.dot(CX + Math.cos(1.08) * CR, CY + Math.sin(1.08) * CR, tMap + 1.2, { fill: RED, r: 10 });
    S.hand('แผนที่ ✓', CX + 130, CY - 20, K('ไม่ใช่นาฬิกาปลุก') - .6, { size: 34, color: BLUE });
    S.hand('นาฬิกาปลุก ✗', CX + 130, CY + 26, K('ไม่ใช่นาฬิกาปลุก'), { size: 34, color: RED });
    S.type('ปรับสัดส่วนเล็กน้อย ไม่ใช่ขายหมด/ซื้อหมด', CX - 100, CY + 150, K('เพื่อปรับสัดส่วนเล็กน้อย'), { size: 17, color: INK });
    // five factors to watch
    const tFv = K('ติดตามห้าปัจจัยเดิม');
    cam.push({ t: tFv + .2, d: 1.3, p: { x: 560, y: 190, zoom: 1.2 } });
    const FL = [['น้ำมัน', 'ราคาน้ำมัน'], ['เงินเฟ้อ', 'เงินเฟ้อ ดอกเบี้ย'], ['ดอกเบี้ย Fed', 'ดอกเบี้ย Fed'], ['กำไรบริษัท', 'กำไรบริษัท'], ['ราคาเทียบกำไร', 'และราคาหุ้นเทียบกับกำไร']];
    FL.forEach(([s, cue], i) => { const tc = K(cue, tFv), y = 40 + i * 48, x = 610;
      S.line([[x, y - 10], [x + 10, y], [x + 30, y - 26]], tc, .25, { color: BLUE, width: 2.4 }); S.hand(s, x + 44, y, tc + .2, { size: 28, color: INK }); });
    const tIf = K('ถ้าเงินเฟ้อลดลง');
    S.hand('เงินเฟ้อลง + กำไรโต → มีลุ้น', 610, 310, tIf + .3, { size: 26, color: BLUE });
    S.hand('น้ำมันพุ่ง + เงินเฟ้อไม่ลง → ระวัง', 610, 352, K('แต่ถ้าน้ำมันพุ่งอีก'), { size: 26, color: RED });
    // last: bears vs bulls, then the whole sheet
    const tLast = K('ข้อสุดท้าย');
    S.hand('หมี −' + N('hartford_bear', 1) + '  vs  กระทิง +' + N('hartford_bear', 5), -860, 430, K('ตลาดหมีลงเฉลี่ย 35%'), { size: 36, color: INK });
    S.hand('อยู่ในตลาดได้นาน = ได้เปรียบ', -860, 482, K('และยาวกว่ามาก') + .4, { size: 36, color: BLUE });
    cam.push({ t: tLast + .3, d: 1.4, p: { x: -420, y: 380, zoom: 1.2 } });
    const tPull = K('คนที่อยู่ในตลาดได้นาน') + 1.2;
    cam.push({ t: total - .15, d: Math.max(2.6, total - .15 - tPull), p: { x: -2250, y: -780, zoom: .27 } });
    return { marks: S.marks, cam };
  },
};
