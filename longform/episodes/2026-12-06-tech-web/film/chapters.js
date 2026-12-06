// Chapters 2–6 as beat lists. Every number comes from data.json via N(fact, i).
import { COL, TIERCOL, COMP, ORDER, TIER, anchor, topOf, card, txt, coin, grid, cubes100, mcube, tri, mix, hex, clamp, lerp, seg, ss, eo, back, TAU, C30, S30, rr } from './world.js';
import { T, BIL, WIDE, resolve, runBeats, alphaOf, panel, isoBar, dominoes, hitTime, ringTag } from './beats.js';

const CLOUDS = ['MSFT', 'AMZN', 'GOOGL', 'ORCL'];
const num = (n, unit = BIL, col = COL.ink, s = 56) => [T(n, s, 700, col), T(unit, 24, 500, COL.soft)];
const title = (s, size = 28) => [T(s, size, 700)];
const note = s => [T(s, 22, 500, COL.soft)];
const lab = (s, col = COL.ink, size = 26) => [[T(s, size, 700, col)]];
// Delay (s) from a beat's start to when a later phrase is spoken, for a callout/arc inside the beat that has its
// own subject. The beat starts when `say` is spoken (measured, voice v2); with old timings (no ct) the beat keeps
// its old keyword kw and the element its old delay `old`. `off` shifts the result, `min` floors it.
const gap = (X, kw, say, later, old, off = 0, min = 0) => {
  if (!X.measured) return old;
  const t0 = X.cue(kw, 0, undefined, say);
  return Math.max(min, X.cue(later, t0) - t0 + off);
};

// ---------- chapter 2: upstream ----------
function ch2(X) {
  const { N, V } = X;
  return [
    { at: 0, cam: { tier: 'up', k: 58 }, focus: ['up'] },
    { kw: 'ASML', cam: { tk: 'ASML', k: 105, dx: 300 }, focus: ['ASML'], until: 3, ring: { tk: 'ASML', tag: 'เจ้าเดียวในโลก', r: 150, delay: 1.2 } },
    { kw: 'EUV คือ', draw(g, iso, a, t, b) { euvInset(g, 1270, 470, 250, a, t); } },
    { kw: '250', say: 'ราคาเครื่อง', calls: [{ tk: 'ASML', rows: [title('ราคาเครื่องละราว'), num(N('asml_euv', 0), 'ล้านดอลลาร์', COL.ink, 64)], up: 170, dx: 80 }] },
    { kw: 'ลูกค้าคือ', cam: { tier: 'up', k: 62, dx: 300 }, focus: ['ASML', 'TSM', 'SSNLF', 'INTC'], until: 2,
      arcs: [{ f: 'ASML', t: 'TSM', type: 'goods' }, { f: 'ASML', t: 'SSNLF', type: 'goods', delay: .5 }, { f: 'ASML', t: 'INTC', type: 'goods', delay: 1 }] },
    { kw: '61.2%', say: 'ลูกค้าใหญ่แค่สี่ราย', draw(g, iso, a, t, b) {
      panel(g, 1150, 150, 620, 560, a, 'ลูกค้าของ ASML ปี 2025');
      if (a < .5) return; const p = clamp((t - b.tb) / 2) * V('asml_2025', 1);
      cubes100(g, 1460, 240, p, 26, COL.up);
      card(g, 1180, 610, [[T('ลูกค้าใหญ่ 4 ราย =', 28, 500), T(N('asml_2025', 1), 52, 700, COL.up)], [T('ของยอดขายรวม ' + N('asml_2025', 0) + ' พันล้านยูโร', 24, 500, COL.soft)]], { a: seg(a, .5, 1), valign: 'top', pad: 14, border: COL.up });
    } },
    { kw: 'ถัดมาคือ TSMC', cam: { tk: 'TSM', k: 100, dx: 300 }, focus: ['TSM'],
      calls: [{ tk: 'TSM', rows: [title('ฟาวน์ดรี', 40), [T('โรงงานรับจ้างผลิตชิป', 30, 500)], note('ไม่มีชิปของตัวเอง ผลิตตามแบบลูกค้า')], up: 170, dx: 80, delay: .6 }] },
    { kw: 'Nvidia กับแอปเปิล', cam: { P: [14, 4, 1.4], k: 40, dy: -40 }, focus: ['TSM', 'NVDA', 'AAPL'],
      arcs: [{ f: 'NVDA', t: 'TSM', type: 'money' }, { f: 'AAPL', t: 'TSM', type: 'money', delay: .6, label: lab('ออกแบบเอง แต่จ้าง TSMC ผลิต', COL.money), lx: 260, ly: 40 }, { f: 'TSM', t: 'NVDA', type: 'goods', delay: 1.6, h: 1.2 }, { f: 'TSM', t: 'AAPL', type: 'goods', delay: 2, h: 1.6 }] },
    { kw: '19%', say: 'ลูกค้าใหญ่สุดของ TSMC', until: 2, cam: { tk: 'TSM', k: 80, dx: 420 }, focus: ['TSM', 'NVDA', 'AAPL'], draw(g, iso, a, t, b) {
      panel(g, 1010, 140, 820, 600, a, 'สัดส่วนรายได้ของ TSMC (1 ก้อน = 1%)');
      if (a < .4) return;
      const tA = X.cue('แอปเปิล 17%', b.tb, undefined, 'อันดับสองคือแอปเปิล'), t19 = X.measured ? X.cue('19%', b.tb) : b.tb + .6;
      const nv = lerp(V('tsmc_cust', 1), V('tsmc_cust', 0), ss(seg(t, t19, t19 + 1.8)));
      const ap = t < tA ? V('tsmc_cust', 3) : lerp(V('tsmc_cust', 3), V('tsmc_cust', 2), ss(seg(t, tA + .4, tA + 2.2)));
      stackCubes(g, 1150, 640, nv, COL.mid, 'Nvidia', `${N('tsmc_cust', 1)} → ${N('tsmc_cust', 0)}`, 'ลูกค้าอันดับ 1 (สื่อรายงาน)');
      if (t > tA - .2) stackCubes(g, 1520, 640, ap, COL.down, 'แอปเปิล', `${N('tsmc_cust', 3)} → ${N('tsmc_cust', 2)}`, 'อันดับ 2');
      txt(g, 'ปี 2024 → ปี 2025', 1420, 730, { size: 24, color: COL.soft, align: 'center', halo: false });
    } },
    { kw: 'แอปเปิล 17%', say: 'อันดับสองคือแอปเปิล' },
    { kw: 'ซีพียูรุ่นใหม่', cam: { P: [16, 3, 1.6], k: 44, dy: -60 }, focus: ['TSM', 'AMD', 'AVGO', 'GOOGL'],
      arcs: [{ f: 'AMD', t: 'TSM', type: 'money', label: lab('ซีพียูรุ่นใหม่ AMD', COL.money, 24) }, { f: 'AVGO', t: 'TSM', type: 'money', delay: .8, h: 2.6, label: lab('ชิปเอไอของกูเกิล', COL.money, 24), ly: -30 }, { f: 'GOOGL', t: 'AVGO', type: 'goods', dash: [10, 8], delay: .4, label: lab('ออกแบบให้', COL.goods, 24) }] },
    { kw: '46.72', say: 'ไตรมาส 3 ปี 2026 TSMC', cam: { tk: 'TSM', k: 92, dx: 380 }, focus: ['TSM'], draw(g, iso, a, t, b) {
      panel(g, 1040, 150, 720, 600, a, 'TSMC ไตรมาส 3 ปี 2026');
      if (a < .4) return;
      card(g, 1070, 230, [num(N('tsmc_q3', 0), 'พันล้านดอลลาร์ (รายได้)', COL.ink, 64)], { a: seg(a, .4, 1), pad: 10, border: COL.paper });
      cubes100(g, 1400, 350, clamp((t - b.tb - 1.4) / 2) * V('tsmc_q3', 1), 22, COL.mid);
      txt(g, N('tsmc_q3', 1), 1200, 520, { size: 72, w: 700, color: COL.mid, align: 'center' });
      txt(g, 'ชิปประมวลผลสมรรถนะสูง', 1200, 565, { size: 24, align: 'center' });
      txt(g, '(รวมชิปเอไอ)', 1200, 598, { size: 22, color: COL.soft, align: 'center' });
    } },
    { kw: '60 ถึง 64', say: 'ปีนี้ TSMC', cam: { pair: ['TSM', 'ASML'], k: 92, dy: -40 }, focus: ['TSM', 'ASML'],
      arcs: [{ f: 'TSM', t: 'ASML', type: 'money', h: 2.2, tokens: 5, label: [[T('งบลงทุนปีนี้', 24, 500)], [T(`${N('tsmc_q3', 2)}–${N('tsmc_q3', 3)}`, 46, 700, COL.money), T(BIL, 22, 500, COL.soft)]], ly: -26 }] },
    { kw: 'HBM', say: 'ชิ้นสุดท้ายคือ HBM', cam: { tk: 'SKH', k: 108, dx: 320 }, focus: ['SKH'], until: 1, draw(g, iso, a, t) { hbmInset(g, 1280, 470, 250, a, t); } },
    { kw: '50%', say: 'ไตรมาส 2 ปี 2026 SK Hynix', cam: { P: [5, 6.4, 3], k: 62, dy: -120 }, focus: ['SKH', 'SSNLF', 'MU'], until: 'end',
      calls: [{ tk: 'SKH', rows: [title('SK Hynix'), num(N('hbm_share', 0), 'ของตลาด HBM', COL.up, 60)], up: 250, dx: 50 },
        { tk: 'SSNLF', rows: [title('ซัมซุง'), num(N('hbm_share', 1), '', COL.up, 50)], up: 120, dx: 60, dir: -1, delay: gap(X, '50%', 'ไตรมาส 2 ปี 2026 SK Hynix', 'ซัมซุง 33%', .8) },
        { tk: 'MU', rows: [title('ไมครอน'), num(N('hbm_share', 2), '', COL.up, 50)], up: 110, dx: 60, delay: gap(X, '50%', 'ไตรมาส 2 ปี 2026 SK Hynix', 'ไมครอน 18%', 1.6) }],
      draw(g, iso, a, t, b) {
        const tb = X.cue('จองเต็ม', b.tb, undefined, 'SK Hynix ถูกจองเต็ม'); const sa = seg(t, tb, tb + .5); if (sa <= 0) return;
        const [x, y] = iso.P(...anchor('SKH', -.5)); g.save(); g.translate(x + 330, y + 90); g.rotate(-.08); const sc = back(sa, 2); g.scale(sc, sc);
        card(g, 0, 0, [[T('จองเต็มถึงปี 2029', 38, 700, COL.ink)]], { a: 1, align: 'center', valign: 'middle', border: COL.ink, pad: 14 }); g.restore();
        txt(g, 'ไตรมาส 2 ปี 2026', 960, 880, { size: 24, color: COL.soft, align: 'center' });
      } },
  ];
}
function stackCubes(g, x, y, n, col, name, change, sub) {
  const t3 = tri(col), off = tri('#DDD3C2');
  for (let i = 0; i < 25; i++) { const c = i % 5, r = (i / 5) | 0; const px = x + c * 30, py = y - r * 17; const on = i < Math.floor(n), part = !on && i < n ? n - i : 0; mcube(g, px, py, 22, off, .25); if (on) mcube(g, px, py, 22, t3, 1); else if (part) mcube(g, px, py, 22, t3, part); }
  txt(g, name, x + 70, y - 240, { size: 30, w: 700, align: 'center' });
  txt(g, change, x + 70, y - 198, { size: 34, w: 700, color: col, align: 'center' });
  txt(g, sub, x + 70, y + 50, { size: 22, color: COL.soft, align: 'center' });
}
function euvInset(g, cx, cy, R, a, t) {
  const r = R * back(seg(a, 0, .7), 1.4); if (r < 2) return;
  g.save(); g.fillStyle = 'rgba(43,36,33,.14)'; g.beginPath(); g.arc(cx + 7, cy + 10, r, 0, TAU); g.fill();
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = COL.paper; g.fill(); g.clip();
  // wafer (an iso disc with a die grid) and the light beam printing on it
  const wx = cx, wy = cy + r * .35;
  g.fillStyle = '#B9B2C6'; g.beginPath(); g.ellipse(wx, wy + 8, r * .62, r * .31, 0, 0, TAU); g.fill();
  g.fillStyle = '#D9D3E4'; g.beginPath(); g.ellipse(wx, wy, r * .62, r * .31, 0, 0, TAU); g.fill();
  g.save(); g.beginPath(); g.ellipse(wx, wy, r * .62, r * .31, 0, 0, TAU); g.clip(); g.strokeStyle = 'rgba(80,70,110,.35)'; g.lineWidth = 1.2;
  for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(wx + i * 18 - 200 * C30, wy - 200 * S30); g.lineTo(wx + i * 18 + 200 * C30, wy + 200 * S30); g.stroke(); g.beginPath(); g.moveTo(wx + i * 18 + 200 * C30, wy - 200 * S30); g.lineTo(wx + i * 18 - 200 * C30, wy + 200 * S30); g.stroke(); }
  const lit = (t * .6) % 1; g.fillStyle = 'rgba(200,71,155,.55)'; g.beginPath(); g.ellipse(wx - 60 + lit * 120, wy - 4, 26, 13, 0, 0, TAU); g.fill(); g.restore();
  g.fillStyle = 'rgba(200,71,155,.28)'; g.beginPath(); g.moveTo(cx - 30 - 60 + ((t * .6) % 1) * 120 + 30, cy - r * .7); g.lineTo(cx + 30 - 60 + ((t * .6) % 1) * 120 + 30, cy - r * .7); g.lineTo(wx + 26 - 60 + ((t * .6) % 1) * 120, wy - 4); g.lineTo(wx - 26 - 60 + ((t * .6) % 1) * 120, wy - 4); g.closePath(); g.fill();
  mcube(g, cx - 60, cy - r * .78, 60, tri(COL.up), 1.1);
  g.restore();
  g.save(); g.strokeStyle = COL.ink; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); g.arc(cx, cy, r + 8, 0, TAU); g.stroke(); g.restore();
  if (a > .6) card(g, cx, cy + r + 20, [[T('เครื่อง EUV', 34, 700)], [T('ฉายแสงพิมพ์ลายวงจรจิ๋ว ลงบนแผ่นซิลิคอน', 26, 500, COL.soft)]], { a: seg(a, .6, 1), align: 'center', pad: 14 });
}
function hbmInset(g, cx, cy, R, a, t) {
  const r = R * back(seg(a, 0, .7), 1.4); if (r < 2) return;
  g.save(); g.fillStyle = 'rgba(43,36,33,.14)'; g.beginPath(); g.arc(cx + 7, cy + 10, r, 0, TAU); g.fill();
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fillStyle = COL.paper; g.fill(); g.clip();
  mcube(g, cx - 160, cy + 40, 220, tri('#CFC6B6'), .08);              // interposer
  mcube(g, cx - 120, cy + 20, 90, tri(COL.mid), .3);                  // GPU die
  for (let i = 0; i < 6; i++) { const up = clamp((a - .2 - i * .08) * 4); mcube(g, cx + 20, cy + 40 - i * 18 * up - 8, 70, i % 2 ? tri(hex(mix(COL.up, '#231A2C', .15))) : tri(COL.up), .22); }
  g.restore();
  g.save(); g.strokeStyle = COL.ink; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); g.lineWidth = 1; g.setLineDash([3, 5]); g.beginPath(); g.arc(cx, cy, r + 8, 0, TAU); g.stroke(); g.restore();
  if (a > .5) { txt(g, 'ชิปเอไอ', cx - 120, cy - 70, { size: 26, w: 700, align: 'center' }); txt(g, 'HBM', cx + 90, cy - 110, { size: 30, w: 700, align: 'center', color: COL.up }); }
  if (a > .6) card(g, cx, cy + r + 20, [[T('HBM', 34, 700)], [T('หน่วยความจำซ้อนเป็นชั้น วางติดชิปเอไอ', 26, 500, COL.soft)]], { a: seg(a, .6, 1), align: 'center', pad: 14 });
}

// ---------- chapter 3: midstream ----------
function ch3(X) {
  const { N, V } = X;
  return [
    { at: 0, cam: { tier: 'mid', k: 58 }, focus: ['mid'] },
    { kw: 'Nvidia ออกแบบ', cam: { tk: 'NVDA', k: 100, dx: 360 }, focus: ['NVDA'], until: 2,
      calls: [{ tk: 'NVDA', delay: 1.5, rows: [title('รายได้ไตรมาสที่จบ ต.ค. 2026'), num(N('nvda_q3fy27', 0), BIL, COL.ink, 60), [T('โต ' + N('nvda_q3fy27', 1), 34, 700, COL.money), T('จากปีก่อน', 22, 500, COL.soft)]], up: 190, dx: 80 }] },
    { kw: '115.8', say: 'ไตรมาสที่จบตุลาคม' },
    { kw: '107.6', say: 'ในนั้น', cam: { tk: 'NVDA', k: 92, dx: 420 }, draw(g, iso, a, t, b) {
      panel(g, 1000, 130, 820, 640, a, 'Nvidia (พันล้านดอลลาร์)');
      if (a < .4) return; const gr = k => ss(seg(t, b.tb + k, b.tb + k + 1)), s = 3.1;
      isoBar(g, 1120, 660, V('nvda_q3fy27', 0), s, COL.mid, { grow: gr(.3), value: N('nvda_q3fy27', 0), label: ['รายได้ทั้งหมด', 'ไตรมาสล่าสุด'] });
      isoBar(g, 1370, 660, V('nvda_q3fy27', 2), s, COL.money, { grow: gr(.8), value: N('nvda_q3fy27', 2), label: ['ศูนย์ข้อมูล', 'ไตรมาสล่าสุด'] });
      const tq = X.cue('130', b.tb, undefined, 'คาดไตรมาสถัดไป'); if (t > tq - .3) isoBar(g, 1620, 660, V('nvda_q3fy27', 3), s, COL.mid, { ghost: 1, grow: ss(seg(t, tq, tq + 1)), value: '≈' + N('nvda_q3fy27', 3), label: ['คาดไตรมาสถัดไป', 'ราว'] });
    } },
    { kw: 'ลูกค้าตรง', say: 'ใครซื้อ', draw(g, iso, a, t, b) {
      panel(g, 1000, 160, 800, 520, a, 'ลูกค้าตรงของ Nvidia ปีงบ 2026');
      if (a < .4) return;
      [[N('nvda_cust_fy26', 0), 1170], [N('nvda_cust_fy26', 1), 1560]].forEach(([p, x], i) => {
        const s = back(seg(t, b.tb + .6 + i * .6, b.tb + 1.2 + i * .6), 2); if (s <= 0) return;
        g.save(); g.translate(x, 470); g.scale(s, s); mcube(g, -95, 0, 110, tri('#B9B0A2'), 1.1); g.restore();
        txt(g, '?', x - 20, 330, { size: 80, w: 700, align: 'center', color: COL.ink });
        txt(g, p, x, 620, { size: 60, w: 700, align: 'center', color: COL.mid });
        txt(g, 'ของรายได้', x, 655, { size: 22, align: 'center', color: COL.soft });
      });
      txt(g, 'Nvidia ไม่บอกชื่อ', 1400, 728, { size: 26, w: 700, align: 'center' });
    } },
    { kw: '60.1', say: 'ไตรมาสล่าสุด กลุ่มยักษ์คลาวด์', cam: { P: [22, 3.5, 1], k: 40, dy: -80 }, focus: ['NVDA', ...CLOUDS], until: 2,
      arcs: CLOUDS.map((c, i) => ({ f: 'NVDA', t: c, type: 'goods', delay: i * .3, h: 2.6 + i * .5, tokens: 2, ...(i === 1 ? { label: [[T('กลุ่มยักษ์คลาวด์', 24, 700)], [T(N('nvda_hyperscale', 0), 46, 700, COL.goods), T(BIL, 22, 500, COL.soft)]], ly: -30 } : {}) })) },
    { kw: '47.5', say: 'ที่เหลือ', focus: ['NVDA', ...CLOUDS, 'CRWV'],
      arcs: [{ f: 'NVDA', t: 'CRWV', type: 'goods', h: 5.4, tokens: 3, label: [[T('คลาวด์เอไอรายใหม่ + องค์กร', 24, 700)], [T(N('nvda_hyperscale', 1), 46, 700, COL.goods), T(BIL, 22, 500, COL.soft)]], lx: 220, ly: -10 }] },
    { kw: 'คู่แข่งคือ AMD', cam: { tk: 'AMD', k: 100, dx: 340 }, focus: ['AMD'],
      calls: [{ tk: 'AMD', delay: 1, rows: [title('AMD ศูนย์ข้อมูล ไตรมาส 3'), num(N('amd_q3', 0), BIL, COL.ink, 60), [T('โต ' + N('amd_q3', 1), 34, 700, COL.money)]], up: 190, dx: 80 }] },
    { kw: 'ลูกค้ามีทั้ง', cam: { P: [22, 4, 1], k: 42, dy: -60 }, focus: ['AMD', 'OPENAI', 'META', 'ORCL'],
      arcs: [['OPENAI', 3.2], ['META', 2.4], ['ORCL', 4]].map(([c, h], i) => ({ f: 'AMD', t: c, type: 'goods', delay: i * .5, h, tokens: 2 })) },
    { kw: 'ชิปสั่งตัด', say: 'อีกทางคือชิปสั่งตัด', cam: { tk: 'AVGO', k: 100, dx: 340 }, focus: ['AVGO'],
      calls: [{ tk: 'AVGO', delay: .8, rows: [title('ชิปสั่งตัด', 40), [T('ชิปที่ออกแบบเฉพาะ ให้ลูกค้ารายเดียว', 28, 500)]], up: 180, dx: 80 }] },
    { kw: 'เจ้าใหญ่คือบรอดคอม', cam: { P: [23.5, 4, 1], k: 44, dy: -60 }, focus: ['AVGO', 'GOOGL', 'META', 'OPENAI'],
      arcs: [['GOOGL', 2.6], ['META', 2.2], ['OPENAI', 3.4]].map(([c, h], i) => ({ f: 'AVGO', t: c, type: 'goods', delay: i * .5, h, tokens: 2 })) },
    { kw: '16.7', say: 'ไตรมาสที่จบเดือนสิงหาคม', cam: { tk: 'AVGO', k: 100, dx: 340 }, focus: ['AVGO'],
      calls: [{ tk: 'AVGO', delay: .3, rows: [title('รายได้ชิปเอไอ (ไตรมาสจบ ส.ค.)'), num(N('avgo_q3', 0), BIL, COL.ink, 60), [T('โต ' + N('avgo_q3', 1), 34, 700, COL.money)]], up: 190, dx: 80 }] },
    { kw: 'มาร์เวล', cam: { pair: ['MRVL', 'AMZN'], k: 52, dy: -60 }, focus: ['MRVL', 'AMZN'], until: 2,
      arcs: [{ f: 'MRVL', t: 'AMZN', type: 'goods', h: 3, tokens: 3, label: lab('สัญญา 5 ปี กับ AWS', COL.goods), ly: -24 }] },
    { kw: '84%', calls: [{ tk: 'MRVL', dz: .2, rows: [num(N('mrvl_q3', 0), '', COL.mid, 60), [T('ของรายได้ มาจากศูนย์ข้อมูล', 24, 500)]], up: -150, dx: 80 }] },
    { kw: 'อาร์มขาย', cam: { tk: 'ARM', k: 100, dx: 340 }, focus: ['ARM'],
      calls: [{ tk: 'ARM', delay: .6, rows: [title('ขายแบบพิมพ์เขียวซีพียู', 34), [T('แล้วเก็บค่าลิขสิทธิ์', 28, 500)]], up: 170, dx: 80 }] },
    { kw: 'ซีพียูศูนย์ข้อมูล', cam: { P: [18, 4, 1.4], k: 42, dy: -60 }, focus: ['ARM', 'NVDA', 'AMZN', 'GOOGL'],
      arcs: [['NVDA', 1.6], ['AMZN', 3.6], ['GOOGL', 4.4]].map(([c, h], i) => ({ f: 'ARM', t: c, type: 'goods', dash: [10, 8], delay: i * .5, h, tokens: 0, ...(i === 2 ? { label: lab('ใช้แบบซีพียูของอาร์ม', COL.goods, 24), ly: -20 } : {}) })) },
    { kw: 'ประกอบเป็นเซิร์ฟเวอร์', say: 'ชิปเสร็จแล้ว', cam: { tk: 'DELL', k: 96, dx: 300 }, focus: ['DELL', 'NVDA'], until: 2,
      arcs: [{ f: 'NVDA', t: 'DELL', type: 'goods', h: 2.4, tokens: 3, label: lab('ชิป → ประกอบเป็นเซิร์ฟเวอร์', COL.goods, 24), lx: 260, ly: 80 }] },
    { kw: 'ที่มีออร์เดอร์', focus: ['DELL'], world(st, t, b) { const n = V('dell_q3', 0) / 10, m = clamp((t - b.tb) / 3.5) * n; st.extra = iso => crates(iso, COMP.DELL.x - .5, COMP.DELL.y + 2.0, n, m); },
      calls: [{ tk: 'DELL', dz: .3, delay: .5, rows: [title('ออร์เดอร์เซิร์ฟเวอร์เอไอ ค้างส่ง'), num(N('dell_q3', 0), BIL, COL.ink, 60), note('1 ลัง = 10 ' + BIL)], up: 200, dx: 90 }] },
    { kw: 'ซูเปอร์ไมโคร', cam: { tk: 'SMCI', k: 96, dx: 380 }, focus: ['SMCI'], until: 'end',
      calls: [{ tk: 'SMCI', delay: .6, rows: [title('รายได้ไตรมาสล่าสุด'), num(N('smci_q1', 0), BIL, COL.ink, 56)], up: 220, dx: 90 }],
      draw(g, iso, a, t, b) {
        const tb = X.cue('ลูกค้ารายเดียว', b.tb); const pa = seg(t, tb - .2, tb + .6); if (pa <= 0) return;
        panel(g, 1240, 440, 560, 420, pa, 'ลูกค้ารายเดียว');
        if (pa > .5) { cubes100(g, 1560, 500, clamp((t - tb) / 1.8) * V('smci_q1', 1), 19, COL.mid); txt(g, N('smci_q1', 1), 1330, 700, { size: 64, w: 700, color: COL.mid, align: 'center' }); txt(g, 'ของรายได้', 1330, 740, { size: 22, color: COL.soft, align: 'center' }); }
      } },
  ];
}
function crates(iso, x0, y0, n, m) {
  for (let i = 0; i < Math.ceil(n); i++) {
    const c = i % 5, r = (i / 5) | 0; const land = clamp((m - i) * 1.4); if (land <= 0) continue;
    const z = (1 - land) * (1 - land) * 4 + (TIER.mid.top), fr = Math.min(1, n - i);
    iso.box(x0 + c * .62, y0 + r * .62 + (r > 1 ? 0 : 0), z, .5, .5 * fr, .42, tri('#B58A57'), { bias: 1 });
  }
}

// ---------- chapter 4: downstream ----------
function ch4(X) {
  const { N, V } = X;
  return [
    { at: 0, cam: { tier: 'down', k: 52 }, focus: ['down'] },
    { kw: 'สร้างคลาวด์', say: 'คนซื้อชิป', focus: [...CLOUDS, 'CRWV'], cards: [{ x: 960, y: 120, rows: [[T('สร้างคลาวด์ ปล่อยเช่า', 38, 700, COL.down)], [T('Microsoft · Amazon · Google · Oracle · CoreWeave', 24, 500, COL.soft)]], align: 'center' }] },
    { kw: 'ใช้เอง', say: 'คนซื้อมาใช้เอง', focus: ['META', 'AAPL', 'TSLA'], cards: [{ x: 960, y: 120, rows: [[T('ซื้อมาใช้เอง', 38, 700, COL.down)], [T('เช่น เมตาใช้เอไอเลือกโฆษณาในแอป', 24, 500, COL.soft)]], align: 'center' }] },
    { kw: 'เจ้าใหญ่สุดคืออเมซอน', cam: { tk: 'AMZN', k: 96, dx: 380 }, focus: ['AMZN'], until: 2,
      calls: [{ tk: 'AMZN', delay: 1.2, rows: [title('AWS ไตรมาส 3 ปี 2026'), num(N('amzn_q3', 0), BIL, COL.ink, 58), [T('โต ' + N('amzn_q3', 1), 34, 700, COL.money)]], up: 200, dx: 80 }] },
    { kw: 'สัญญารอใช้', until: 2, draw(g, iso, a, t, b) {
      a *= 1 - seg(t, X.cue('กูเกิลคลาวด์', b.tb) - .5, X.cue('กูเกิลคลาวด์', b.tb));
      panel(g, 1420, 140, 420, 720, a, null);
      if (a < .4) return;
      txt(g, 'AWS (พันล้านดอลลาร์)', 1630, 200, { size: 28, w: 700, align: 'center', halo: false });
      isoBar(g, 1520, 760, V('amzn_q3', 2), .82, COL.down, { grow: ss(seg(t, b.tb + .3, b.tb + 2)), value: N('amzn_q3', 2), label: ['สัญญารอใช้'] });
      isoBar(g, 1700, 760, V('amzn_q3', 0), .82, COL.down, { grow: 1, value: N('amzn_q3', 0), vs: 30, label: ['รายได้', '1 ไตรมาส'] });
    } },
    { kw: 'Azure', cam: { pair: ['MSFT', 'GOOGL'], k: 58, dy: -60 }, focus: ['MSFT', 'GOOGL'],
      calls: [{ tk: 'MSFT', delay: .4, rows: [title('Azure ของไมโครซอฟท์'), [T('โต', 34, 500), T(N('msft_q1fy27', 0), 64, 700, COL.money)]], up: 200, dx: 60, dir: -1 },
        { tk: 'GOOGL', delay: Math.max(.8, X.cue('กูเกิลคลาวด์', 0) - X.cue('Azure', 0)), rows: [title('Google Cloud รายได้'), num(N('googl_q3', 3), BIL, COL.ink, 58)], up: 200, dx: 60 }] },
    { kw: '51.4', say: 'อัลฟาเบต', cam: { P: [19, 3, 1.2], k: 44, dy: -60 }, focus: ['GOOGL', 'NVDA', 'AVGO'],
      arcs: [{ f: 'GOOGL', t: 'AVGO', type: 'money', h: 2.4, tokens: 4 }, { f: 'GOOGL', t: 'NVDA', type: 'money', h: 4.4, tokens: 4, delay: .4, label: [[T('อัลฟาเบต: งบลงทุนไตรมาสเดียว', 24, 700)], [T(N('googl_q3', 2), 46, 700, COL.money), T(BIL, 22, 500, COL.soft)]], ly: -30 }] },
    { kw: 'ออราเคิลมาทีหลัง', cam: { tk: 'ORCL', k: 96, dx: 400 }, focus: ['ORCL'], until: 3,
      calls: [{ tk: 'ORCL', delay: 1, rows: [title('คลาวด์โครงสร้างพื้นฐาน'), [T('โต', 34, 500), T(N('orcl_q1', 2), 60, 700, COL.money)]], up: 230, dx: 80 }] },
    { kw: '664', say: 'สัญญารอรับรู้', calls: [{ tk: 'ORCL', dz: -.3, rows: [title('สัญญารอรับรู้รายได้'), num(N('orcl_q1', 0), BIL, COL.ink, 56)], up: -170, dx: 140 }] },
    { kw: 'ติดลบ', say: 'กระแสเงินสดอิสระ', draw(g, iso, a, t, b) {
      panel(g, 1300, 560, 520, 330, a, 'กระแสเงินสดอิสระ');
      if (a < .4) return; const gr = ss(seg(t, b.tb + .4, b.tb + 1.4));
      g.save(); g.strokeStyle = COL.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(1340, 660); g.lineTo(1780, 660); g.stroke(); g.restore();
      txt(g, '0', 1330, 668, { size: 22, align: 'right', color: COL.soft });
      g.fillStyle = '#5B524A'; g.fillRect(1400, 660, 90, 150 * gr); g.fillStyle = '#7A7068'; g.fillRect(1490, 660, 22, 150 * gr);
      txt(g, 'ติดลบ ~5 พันล้าน', 1540, 760, { size: 34, w: 700 });
      txt(g, 'เงินสดจากธุรกิจ ไม่พอจ่ายค่าลงทุน', 1540, 800, { size: 20, color: COL.soft });
    } },
    { kw: 'แอปเปิลเป็นลูกค้า', cam: { P: [13, 5.5, 1.6], k: 40, dy: -40 }, focus: ['AAPL', 'TSM', 'GOOGL'], until: 2,
      arcs: [{ f: 'AAPL', t: 'TSM', type: 'money', h: 4, tokens: 3, label: [[T('ลูกค้าอันดับ 2 ของ TSMC', 24, 700)], [T(N('tsmc_cust', 2), 40, 700, COL.money), T('ของรายได้', 22, 500, COL.soft)]], ly: -26 }] },
    { kw: 'เจมิไน', say: 'ใช้โมเดลเจมิไน', focus: ['AAPL', 'TSM', 'GOOGL'], until: 2,
      arcs: [{ f: 'AAPL', t: 'GOOGL', type: 'money', h: 2.6, tokens: 3, label: [[T('ใช้เจมิไนกับสิริ', 24, 700)], [T('≈1', 40, 700, COL.money), T('พันล้านดอลลาร์/ปี', 22, 500, COL.soft)], [T('(บลูมเบิร์กรายงาน)', 20, 500, COL.soft)]], lx: 160, ly: 10 }] },
    { kw: 'กลับกัน', cam: { pair: ['AAPL', 'GOOGL'], k: 70, dy: -40 },
      arcs: [{ f: 'GOOGL', t: 'AAPL', type: 'money', h: 4.4, tokens: 4, delay: .6, label: [[T('กูเกิลจ่ายแอปเปิล ปี 2022', 24, 700)], [T(N('google_apple_search', 0), 46, 700, COL.money), T(BIL, 22, 500, COL.soft)], [T('เป็นเสิร์ชหลักบนซาฟารี', 20, 500, COL.soft)]], lx: -150, ly: -30 }] },
    { kw: 'เทสลา', cam: { P: [14, 5.5, 1.6], k: 38, dy: -40 }, focus: ['TSLA', 'TSM', 'SSNLF'],
      arcs: [{ f: 'TSLA', t: 'TSM', type: 'money', h: 5, tokens: 3, label: lab('จ้าง TSMC ผลิต', COL.money, 24), ly: -20 }, { f: 'TSLA', t: 'SSNLF', type: 'money', h: 3, tokens: 3, delay: gap(X, 'เทสลา', 'เทสลา', 'เซ็นสัญญา', 1.5), label: [[T('สัญญาให้ซัมซุงผลิต ถึงปี 2033', 22, 700)], [T('≈' + N('tesla_chips', 0), 42, 700, COL.money), T(BIL, 22, 500, COL.soft)]], ly: 120, lx: 40 }] },
    { kw: 'ทำชิปเอง', say: 'ปลายน้ำหลายราย', cam: { wide: 1, k: 36 }, focus: ['GOOGL', 'AMZN', 'META', 'TSLA', 'NVDA', 'AVGO'], until: 'end',
      arcs: [{ f: 'GOOGL', t: 'NVDA', type: 'money', h: 4, tokens: 2 }, { f: 'AMZN', t: 'NVDA', type: 'money', h: 3, tokens: 2, delay: .3 }, { f: 'META', t: 'AVGO', type: 'money', h: 3, tokens: 2, delay: .6 }],
      cards: [{ x: 960, y: 110, align: 'center', delay: 1, rows: [[T('ลูกค้า', 40, 700, COL.money), T('และ', 30, 500), T('คู่แข่ง', 40, 700, COL.ink)], [T('ยักษ์ปลายน้ำซื้อชิปจากกลางน้ำ แต่ก็ออกแบบชิปเองด้วย', 24, 500, COL.soft)]] }] },
  ];
}

// ---------- chapter 5: money links ----------
function ch5(X) {
  const { N, V } = X;
  const inv = (f, t, label, o = {}) => ({ f, t, type: 'invest', tokens: 3, label, ...o });
  return [
    { at: 0, cam: { tier: 'down', k: 48 }, focus: ['*'], cards: [{ x: 960, y: 110, align: 'center', rows: [[T('■', 34, 700, COL.invest), T('เส้นเงิน: ลงทุน · ถือหุ้น · ให้กู้', 34, 700)]] }] },
    { kw: 'ไมโครซอฟท์กับ OpenAI', cam: { pair: ['MSFT', 'OPENAI'], k: 66, dy: -40 }, focus: ['MSFT', 'OPENAI'], until: 2,
      arcs: [inv('MSFT', 'OPENAI', null, { h: 3.4 })] },
    { kw: '27%', say: 'ไมโครซอฟท์ถือหุ้น', until: 2, arcs: [inv('MSFT', 'OPENAI', [[T('ถือหุ้นราว', 22, 500), T(N('msft_openai', 0), 44, 700, COL.invest)], [T('มูลค่าราว ' + N('msft_openai', 1) + ' ' + BIL, 22, 500, COL.soft)]], { h: 3.4, fin: .01, lx: -60, ly: -20 })] },
    { kw: 'สัญญาซื้อ Azure', say: 'OpenAI สัญญาซื้อ', until: 2, arcs: [{ f: 'OPENAI', t: 'MSFT', type: 'money', h: 1.6, tokens: 4, label: [[T('ซื้อ Azure เพิ่ม', 22, 500), T(N('msft_openai', 2), 40, 700, COL.money), T('พันล้าน', 22, 500, COL.soft)]], lx: 120, ly: 60 }] },
    { kw: '625', say: 'ต้นปี 2026', draw(g, iso, a, t, b) {
      panel(g, 1250, 150, 600, 560, a, 'สัญญารอรับรู้รายได้ ไมโครซอฟท์');
      if (a < .4) return; cubes100(g, 1550, 250, clamp((t - b.tb) / 2) * V('msft_rpo_openai', 1), 25, COL.invest);
      card(g, 1280, 600, [[T(N('msft_rpo_openai', 0), 44, 700), T(BIL, 22, 500, COL.soft)], [T('ราว', 22, 500), T(N('msft_rpo_openai', 1), 40, 700, COL.invest), T('มาจาก OpenAI', 22, 500)]], { a: seg(a, .4, 1), pad: 12, border: COL.paper });
    } },
    { kw: 'ฝั่งแอนโทรปิก', cam: { pair: ['AMZN', 'ANTH'], k: 54, dy: -40 }, focus: ['AMZN', 'ANTH'], until: 2,
      arcs: [inv('AMZN', 'ANTH', [[T('ลงทุนเพิ่มได้ถึง', 22, 500), T(N('amzn_anthropic', 0), 42, 700, COL.invest), T('พันล้าน', 22, 500, COL.soft)]], { h: 3.6, lx: -40, ly: -20 })] },
    { kw: 'มากกว่า 100', say: 'แลกกับสัญญาใช้ AWS', arcs: [{ f: 'ANTH', t: 'AMZN', type: 'money', h: 1.6, tokens: 4, label: [[T('ใช้ AWS มากกว่า', 22, 500), T(N('amzn_anthropic', 1), 40, 700, COL.money), T('พันล้าน / 10 ปี', 22, 500, COL.soft)]], lx: 60, ly: 70 }] },
    { kw: 'กูเกิลประกาศ', cam: { P: [24, 4.5, 1], k: 40, dy: -60 }, focus: ['GOOGL', 'NVDA', 'MSFT', 'ANTH'], until: 3,
      arcs: [inv('GOOGL', 'ANTH', [[T('กูเกิล ถึง', 22, 500), T(N('googl_anthropic', 0), 40, 700, COL.invest), T('พันล้าน', 22, 500, COL.soft)]], { h: 3, lx: 150, ly: -10 })] },
    { kw: 'Nvidia กับไมโครซอฟท์', until: 2,
      arcs: [inv('NVDA', 'ANTH', lab('Nvidia ถึง 10 พันล้าน', COL.invest, 24), { h: 6.5, ly: -24 }), inv('MSFT', 'ANTH', lab('ไมโครซอฟท์ ถึง 5 พันล้าน', COL.invest, 24), { h: 4.6, delay: .6, lx: -120, ly: -10 })] },
    { kw: 'Azure 30', say: 'โดยแอนโทรปิก', arcs: [{ f: 'ANTH', t: 'MSFT', type: 'money', h: 1.8, tokens: 4, label: [[T('ซื้อ Azure', 22, 500), T(N('anth_msft_nvda', 0), 40, 700, COL.money), T('พันล้าน', 22, 500, COL.soft)]], lx: -40, ly: 70 }] },
    { kw: 'ดีลวงกลม', say: 'ที่นักวิเคราะห์จับตา', cam: { tier: 'down', k: 44, dy: 60 }, focus: ['*'], until: 2, draw(g, iso, a, t) { loopDiagram(g, 960, 420, a, t); } },
    { kw: 'ยอดขายจึงดูดี', draw(g, iso, a, t) { loopDiagram(g, 960, 420, 1, t); card(g, 960, 730, [[T('ยอดขายดูดี', 32, 700, COL.money), T('แต่ความเสี่ยงผูกกันแน่นขึ้น', 32, 700, COL.invest)]], { a, align: 'center', pad: 14 }); } },
    { kw: 'เคยประกาศ', say: 'ปี 2025 Nvidia', cam: { P: [20.5, 4, 1.4], k: 40, dy: -60 }, focus: ['NVDA', 'OPENAI'], until: 3,
      arcs: [inv('NVDA', 'OPENAI', null, { h: 5 })],
      draw(g, iso, a, t, b) {
        const tr = X.cue('รายงานล่าสุด', b.tb), tA = X.cue('AMD ให้สิทธิ์', b.tb);
        a *= 1 - seg(t, tA + 2, tA + 2.5);
        panel(g, 1360, 470, 470, 420, a, null);
        if (a < .4) return;
        isoBar(g, 1460, 790, V('nvda_openai_loi', 0), 2.3, COL.invest, { ghost: 1, value: N('nvda_openai_loi', 0), label: ['แผนเดิม (ปี 2025)', 'สูงสุด'] });
        if (t > tr - .2) isoBar(g, 1660, 790, V('nvda_openai_30', 0), 2.3, COL.invest, { grow: ss(seg(t, tr + .3, tr + 1.5)), value: N('nvda_openai_30', 0), label: ['ลงจริงปีนี้', '(รายงานล่าสุด)'] });
        txt(g, 'Nvidia → OpenAI (พันล้านดอลลาร์)', 1595, 515, { size: 22, w: 700, align: 'center', halo: false });
      } },
    { kw: 'รายงานล่าสุด' },
    { kw: 'AMD ให้สิทธิ์', cam: { P: [21, 4, 1.4], k: 42, dy: -60 }, focus: ['AMD', 'OPENAI'], until: 2,
      arcs: [inv('AMD', 'OPENAI', [[T('สิทธิ์ซื้อหุ้น AMD ถึง', 22, 500)], [T(N('amd_openai', 0), 40, 700, COL.invest), T('ล้านหุ้น · หุ้นละ 1 เซนต์', 22, 500, COL.soft)]], { h: 5.5, ly: -20 })] },
    { kw: '6 กิกะวัตต์', say: 'แลกกับการซื้อชิป', arcs: [{ f: 'OPENAI', t: 'AMD', type: 'money', h: 2.4, tokens: 4, label: lab('ซื้อชิป AMD 6 กิกะวัตต์', COL.money, 26), lx: 100, ly: 80 }] },
    { kw: 'คอร์วีฟ', say: 'Nvidia ซื้อหุ้น', cam: { pair: ['NVDA', 'CRWV'], k: 42, dy: -60 }, focus: ['NVDA', 'CRWV'], until: 2,
      arcs: [inv('NVDA', 'CRWV', lab('ซื้อหุ้นเพิ่ม 2 พันล้าน', COL.invest, 26), { h: 5.5, ly: -20 })] },
    { kw: '6.3', say: 'สัญญาซื้อพลังประมวลผล', arcs: [{ f: 'NVDA', t: 'CRWV', type: 'money', h: 2.6, tokens: 4, label: [[T('รับซื้อพลังประมวลผลที่ขายไม่ออก', 22, 500)], [T(N('nvda_coreweave', 0), 40, 700, COL.money), T('พันล้าน', 22, 500, COL.soft)]], ly: 40 }] },
    { kw: 'อีกเส้นคือหนี้', cam: { pair: ['ORCL', 'OPENAI'], k: 74, dy: -40 }, focus: ['ORCL', 'OPENAI'], until: 2,
      arcs: [{ f: 'OPENAI', t: 'ORCL', type: 'money', h: 2.2, tokens: 4, label: [[T('สัญญาใช้คลาวด์ราว', 22, 500)], [T(N('orcl_openai', 0), 44, 700, COL.money), T('พันล้าน · ราว 5 ปี', 22, 500, COL.soft)], [T('(วอลล์สตรีทเจอร์นัลรายงาน)', 20, 500, COL.soft)]], lx: 170, ly: 20 }] },
    { kw: '45 ถึง 50', say: 'ออราเคิลจึงวางแผน', arcs: [{ P0: [36, -2, 2], t: 'ORCL', type: 'invest', h: 3, tokens: 4, label: [[T('ระดมทุนปีนี้', 22, 500)], [T(`${N('orcl_financing', 0)}–${N('orcl_financing', 1)}`, 44, 700, COL.invest), T(BIL, 22, 500, COL.soft)], [T('หุ้นกู้ + ขายหุ้นเพิ่ม', 20, 500, COL.soft)]], lx: 40, ly: -10 }] },
    { kw: 'บลูโอวล์', say: 'เมตาตั้งบริษัทร่วมทุน', cam: { tk: 'META', k: 80, dx: 120, dy: -60 }, focus: ['META'],
      arcs: [{ P0: [16, 12, 1.5], t: 'META', type: 'invest', h: 2.5, tokens: 4, delay: .6, label: [[T('กองทุนบลูโอวล์: หนี้ราว', 22, 500)], [T(N('meta_blueowl', 0), 44, 700, COL.invest), T('พันล้าน', 22, 500, COL.soft)]], ly: -20 }],
      calls: [{ tk: 'META', delay: gap(X, 'บลูโอวล์', 'เมตาตั้งบริษัทร่วมทุน', 'เมตาถือแค่', Math.max(1.6, X.cue('เมตาถือแค่', 0) - X.cue('บลูโอวล์', 0) - 1.5), -1.5, 1.6), rows: [title('ศูนย์ข้อมูลร่วมทุน'), [T('เมตาถือแค่', 24, 500), T(N('meta_blueowl', 1), 48, 700, COL.down)]], up: 200, dx: 120 }] },
    { kw: 'ภาพรวมคือ', cam: { wide: 1, k: 30 }, focus: ['*'], until: 'end', draw(g, iso, a, t, b) { scaleWall(g, X, a, t, b); } },
  ];
}
function loopDiagram(g, cx, cy, a, t) {
  if (a <= 0) return;
  panel(g, cx - 460, cy - 270, 920, 500, a, null);
  if (a < .4) return;
  txt(g, 'ดีลวงกลม (เวนเดอร์ไฟแนนซิง)', cx, cy - 215, { size: 32, w: 700, align: 'center', halo: false });
  const L = [cx - 320, cy], R = [cx + 320, cy];
  for (const [p, s, col] of [[L, 'คนขาย', COL.mid], [R, 'ลูกค้า', COL.down]]) { mcube(g, p[0] - 50, p[1] + 20, 60, tri(col), 1.2); txt(g, s, p[0], p[1] + 110, { size: 32, w: 700, align: 'center', halo: false }); }
  const x0 = L[0] + 80, x1 = R[0] - 80;
  const arcP = (up, u) => [lerp(x0, x1, u), cy - 10 + (up ? -1 : 1) * (30 + Math.sin(u * Math.PI) * 90)];
  for (const [up, col, label] of [[1, COL.invest, 'คนขายให้เงินลงทุน'], [0, COL.money, 'ลูกค้าเอาเงินกลับมาซื้อของ']]) {
    g.save(); g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 40; i++) { const u = up ? i / 40 : 1 - i / 40, p = arcP(up, u); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
    const hd = arcP(up, up ? 1 : 0), pv = arcP(up, up ? .95 : .05), an = Math.atan2(hd[1] - pv[1], hd[0] - pv[0]);
    g.fillStyle = col; g.beginPath(); g.moveTo(hd[0] + Math.cos(an) * 12, hd[1] + Math.sin(an) * 12); g.lineTo(hd[0] - Math.cos(an - .5) * 26, hd[1] - Math.sin(an - .5) * 26); g.lineTo(hd[0] - Math.cos(an + .5) * 26, hd[1] - Math.sin(an + .5) * 26); g.closePath(); g.fill();
    for (let k = 0; k < 3; k++) { const u = ((t * .35 + k / 3) % 1), p = arcP(up, up ? u : 1 - u); coin(g, p[0], p[1] + 8, 30, col); }
    g.restore();
    const m = arcP(up, .5); txt(g, label, m[0], m[1] + (up ? -26 : 54), { size: 28, w: 700, align: 'center', color: col });
  }
}
function scaleWall(g, X, a, t, b) {
  const { N, V } = X;
  panel(g, 180, 110, 1560, 760, a, null);
  if (a < .4) return;
  const tc = b.tb, tr = X.cue('แอ็กซิออส', b.tb, undefined, 'ขณะที่แอ็กซิออส');
  const nC = V('openai_commit', 0) * 1000 / 10, nR = V('openai_arr', 0) / 10;   // 1 กอง = 10 พันล้านดอลลาร์
  // accelerating fill: the wall grows faster and faster
  const f = clamp((t - tc - .6) / 5), m = nC * f * f;
  txt(g, 'OpenAI: ภาระด้านพลังประมวลผล ใน 8 ปี', 230, 180, { size: 32, w: 700, halo: false });
  txt(g, '≈' + N('openai_commit', 0) + ' ล้านล้านดอลลาร์', 230, 236, { size: 52, w: 700, color: COL.invest, halo: false });
  grid(g, 250, 300, nC, m, 20, 70, 50, (g, x, y, i, lit, frac) => lit ? coin(g, x, y, 40, COL.invest, frac) : null);
  const ra = seg(t, tr - .3, tr + .6); if (ra <= 0) return;
  card(g, 1700, 840, [[T('รายได้ต่อปี (แอ็กซิออส)', 24, 700)], [T('เกือบ ' + N('openai_arr', 0), 46, 700, COL.money), T(BIL, 22, 500, COL.soft)], [T(' ', 50)]], { a: ra, align: 'right', valign: 'bottom', pad: 16, border: COL.money, minW: 420 });
  if (ra > .6) grid(g, 1330, 818, nR, clamp((t - tr) / 1) * nR, 7, 48, 50, (g, x, y, i, lit, frac) => coin(g, x, y, 36, lit ? COL.money : '#DDD3C2', frac));
  txt(g, '1 กอง = 10 ' + BIL, 230, 845, { size: 22, color: COL.soft, halo: false });
}

// ---------- chapter 6: dominoes ----------
function ch6(X) {
  const { N, V, cue } = X;
  const t1 = cue('สายแรก'), tN = cue('Nvidia โดนก่อน', t1), tT = cue('ต่อไปคือ TSMC', tN), tS = cue('SK Hynix', tT), tA = cue('แล้วถึง ASML', tS), tF = cue('ยิ่งขึ้นต้นน้ำ', tA);
  const t2 = cue('สายที่สอง', tF), tM = cue('ไมโครซอฟท์จะรู้สึก', t2), tO = cue('ออราเคิลอาจ', tM), tAMD = cue('AMD', tO, undefined, 'แรงจะส่งต่อ'), tAV = cue('บรอดคอม', tAMD), tNV = cue('Nvidia ที่ลงเงิน', tAV), tDark = cue('ด้านมืด', tNV, undefined, 'นี่คือด้านมืด');
  const t3 = cue('สายที่สาม', tDark), tNv3 = cue('Nvidia ก็ส่ง', t3), tD = cue('เดลล์', tNv3), tSM = cue('ซูเปอร์ไมโคร', tD), tC = cue('สุดท้ายยักษ์', tSM), tL = cue('บทเรียน', tC), tQ1 = cue('ใครเป็นลูกค้า', tL), tQ2 = cue('ใครเป็นคนขาย', tQ1), tQ3 = cue('ใครมีเงินผูก', tQ2), tZ = cue('โดมิโนจะล้ม', tQ3);
  // chain hops (dominoes run along the river: lane keeps parallel runs apart)
  const H = {
    c1a: { a: 'AMZN', b: 'NVDA', t0: tN - .2, lane: 0, tEnd: t2 - .2, dt: .14 },
    c1b: { a: 'NVDA', b: 'TSM', t0: tT, lane: -.25, tEnd: t2 - .2 },
    c1c: { a: 'NVDA', b: 'SKH', t0: tS, lane: .3, tEnd: t2 - .2 },
    c1d: { a: 'TSM', b: 'ASML', t0: tA, lane: -.25, tEnd: t2 - .2 },
    c2a: { a: 'OPENAI', b: 'MSFT', t0: tM, lane: 0, tEnd: t3 - .2, dt: .12 },
    c2b: { a: 'OPENAI', b: 'ORCL', t0: tO, lane: .3, tEnd: t3 - .2 },
    c2c: { a: 'OPENAI', b: 'AMD', t0: tAMD, lane: -.3, tEnd: t3 - .2, dt: .1 },
    c2d: { a: 'OPENAI', b: 'AVGO', t0: tAV, lane: .3, tEnd: t3 - .2, dt: .1 },
    c2e: { a: 'OPENAI', b: 'NVDA', t0: tNV, lane: 0, tEnd: t3 - .2, dt: .09 },
    c3a: { a: 'TSM', b: 'NVDA', t0: tNv3 - .4, lane: -.25, tEnd: tL - .2 },
    c3b: { a: 'SKH', b: 'NVDA', t0: tNv3 - .4, lane: .3, tEnd: tL - .2 },
    c3c: { a: 'NVDA', b: 'DELL', t0: tD, lane: .3, tEnd: tL - .2 },
    c3d: { a: 'NVDA', b: 'SMCI', t0: tSM, lane: -.25, tEnd: tL - .2 },
    c3e: { a: 'DELL', b: 'MSFT', t0: tC, lane: .3, tEnd: tL - .2, dt: .12 },
    c3f: { a: 'SMCI', b: 'GOOGL', t0: tC + .2, lane: -.25, tEnd: tL - .2, dt: .12 },
  };
  const hops = Object.values(H);
  hops.forEach(h => { h.tShow = h.t0 - 1.2; h.hitT = hitTime(h); });
  const hitsOf = (tk, from, to) => hops.filter(h => h.b === tk && h.hitT >= from && h.hitT < to).map(h => h.hitT);
  const redOf = (tk, t) => {
    let r = 0;
    const win = [[t1, t2], [t2, t3], [t3, tL]];
    const origin = { 0: CLOUDS.map(c => [c, t1 + .3]), 1: [['OPENAI', t2 + .4]], 2: [['TSM', t3 + .4], ['SKH', t3 + .6]] };
    win.forEach(([a, b], i) => {
      const hs = [...hitsOf(tk, a, b), ...origin[i].filter(o => o[0] === tk).map(o => o[1])];
      if (tk === 'MSFT' && i === 2 || tk === 'GOOGL' && i === 2) hs.push(...hitsOf(tk, a, b));
      for (const h of hs) r = Math.max(r, seg(t, h, h + .35) * (1 - seg(t, b - .4, b + .2)));
    });
    return r;
  };
  const beats = [
    { at: 0, cam: { wide: 1 }, focus: [], cards: [{ x: 960, y: 110, align: 'center', rows: [[T('อธิบายความเชื่อมโยง ไม่ใช่การทำนาย', 30, 700)]] }] },
    { kw: 'สายแรก', cam: { P: [17, 4, 1.4], k: 44, dy: -40 }, cards: [{ x: 40, y: 110, rows: [[T('สายที่ 1', 34, 700, COL.shock)], [T('ยักษ์คลาวด์ลดงบลงทุน', 26, 500)]] }], until: 6 },
    { kw: 'Nvidia โดนก่อน', calls: [{ tk: 'NVDA', delay: .8, rows: [[T('ยักษ์คลาวด์ซื้อ', 22, 500)], [T(N('nvda_hyperscale', 0), 44, 700, COL.shock), T('จาก ' + N('nvda_hyperscale', 2) + ' พันล้าน', 24, 500, COL.soft)]], up: 150, dx: 40 }], until: 4 },
    { kw: 'ต่อไปคือ TSMC', cam: { P: [9, 4, 2], k: 54, dy: -40 }, calls: [{ tk: 'TSM', delay: .9, rows: [[T('Nvidia ≈', 22, 500), T(N('tsmc_cust', 0), 40, 700, COL.shock)], note('ของรายได้ TSMC')], up: 130, dx: 40 }], until: 3 },
    { kw: 'SK Hynix', calls: [{ tk: 'SKH', delay: .9, rows: [[T('HBM ≈', 22, 500), T(N('hbm_share', 0), 40, 700, COL.shock)], note('ส่วนแบ่งตลาด')], up: 110, dx: 40, dir: -1 }], until: 2 },
    { kw: 'แล้วถึง ASML', cam: { P: [5, 4, 2.4], k: 60, dy: -40 }, calls: [{ tk: 'ASML', delay: .9, rows: [[T('ลูกค้า 4 ราย =', 22, 500), T(N('asml_2025', 1), 40, 700, COL.shock)], note('ของยอดขาย')], up: 130, dx: 40 }] },
    { kw: 'ยิ่งขึ้นต้นน้ำ', cam: { wide: 1 }, cards: [{ x: 960, y: 110, align: 'center', rows: [[T('ยิ่งขึ้นต้นน้ำ ลูกค้ายิ่งน้อยราย', 32, 700)], [T('แรงกระแทกยิ่งกระจุก', 32, 700, COL.shock)]] }] },
    { kw: 'สายที่สอง', cam: { P: [24, 4, 1], k: 46, dy: -40 }, cards: [{ x: 40, y: 110, rows: [[T('สายที่ 2', 34, 700, COL.shock)], [T('OpenAI เลื่อนแผนเช่าคลาวด์', 26, 500)]] }], until: 7 },
    { kw: 'ไมโครซอฟท์จะรู้สึก', calls: [{ tk: 'MSFT', delay: 1.4, rows: [[T('≈', 22, 500), T(N('msft_rpo_openai', 1), 40, 700, COL.shock), T('ของ ' + N('msft_rpo_openai', 0) + ' พันล้าน', 22, 500, COL.soft)], note('สัญญารอรับรู้รายได้ ผูกกับ OpenAI')], up: 130, dx: 40, dir: -1 }], until: 2 },
    { kw: 'ออราเคิลอาจ', calls: [{ tk: 'ORCL', delay: 1, rows: [[T('สัญญา', 22, 500), T(N('orcl_openai', 0), 40, 700, COL.shock), T('พันล้าน', 22, 500, COL.soft)], note('ทั้งที่กระแสเงินสดยังติดลบ')], up: 130, dx: 40 }], world(st, t, b) { st.shake = st.shake || {}; st.shake.ORCL = seg(t, b.tb + 1, b.tb + 1.3) * (1 - seg(t, b.tb + 2.4, b.tb + 3)); } },
    { kw: 'AMD', say: 'แรงจะส่งต่อ', cam: { P: [20, 4, 1.4], k: 40, dy: -40 }, calls: [{ tk: 'AMD', delay: 1.6, rows: lab('ดีล 6 กิกะวัตต์', COL.shock, 28), up: 110, dx: 30, dir: -1 }], until: 3 },
    { kw: 'บรอดคอม', calls: [{ tk: 'AVGO', delay: 1.3, rows: lab('ชิป 10 กิกะวัตต์', COL.shock, 28), up: 140, dx: 30 }], until: 2 },
    { kw: 'Nvidia ที่ลงเงิน', calls: [{ tk: 'NVDA', delay: 1.6, rows: [[T('ลงเงินแล้ว', 22, 500), T(N('nvda_openai_30', 0), 40, 700, COL.shock), T('พันล้าน', 22, 500, COL.soft)]], up: 150, dx: 30, dir: -1 }] },
    { kw: 'ด้านมืด', say: 'นี่คือด้านมืด', cam: { wide: 1 }, cards: [{ x: 960, y: 110, align: 'center', rows: [[T('บริษัทเดียว เป็นทั้งลูกค้า และผู้ถูกลงทุน', 30, 700)], [T('ปัญหาจุดเดียว กระจายได้หลายทาง', 30, 700, COL.shock)]] }],
      arcs: [['MSFT', 3], ['NVDA', 6], ['AMD', 5.4]].map(([f, h], i) => ({ f, t: 'OPENAI', type: 'invest', col: COL.shock, h, tokens: 3, delay: i * .3 })) },
    { kw: 'สายที่สาม', cam: { P: [12, 4, 1.8], k: 48, dy: -40 }, cards: [{ x: 40, y: 110, rows: [[T('สายที่ 3', 34, 700, COL.shock)], [T('TSMC หรือ HBM ติดขัด', 26, 500)]] }], until: 6 },
    { kw: 'Nvidia ก็ส่ง', until: 4 },
    { kw: 'เดลล์', cam: { P: [17, 5, 1.6], k: 54, dy: -40 }, calls: [{ tk: 'DELL', delay: 1.3, rows: [[T('ค้างส่ง', 22, 500), T(N('dell_q3', 0), 40, 700, COL.shock), T('พันล้าน', 22, 500, COL.soft)]], up: 120, dx: 30, dir: -1 }], until: 3 },
    { kw: 'ซูเปอร์ไมโคร', calls: [{ tk: 'SMCI', delay: 1.1, rows: [[T('ลูกค้ารายเดียว', 22, 500), T(N('smci_q1', 1), 40, 700, COL.shock)]], up: 140, dx: 30 }], until: 2 },
    { kw: 'สุดท้ายยักษ์', cam: { P: [21, 4, 1], k: 42, dy: -40 }, cards: [{ x: 960, y: 110, align: 'center', delay: 1, rows: [[T('ยักษ์คลาวด์สร้างศูนย์ข้อมูลช้ากว่าแผน', 30, 700, COL.shock)]] }] },
    { kw: 'บทเรียน', cam: { wide: 1 }, until: 'end',
      arcs: [{ f: 'MSFT', t: 'NVDA', type: 'money', h: 3.4, tokens: 3, delay: tQ1 - tL }, { f: 'TSM', t: 'NVDA', type: 'goods', h: 2.4, tokens: 3, delay: tQ2 - tL }, { f: 'NVDA', t: 'OPENAI', type: 'invest', h: 5.6, tokens: 3, delay: tQ3 - tL }],
      draw(g, iso, a, t, b) {
        const rows = [[T('ข่าวบริษัทเดียว ให้ถามต่อว่า', 28, 700)]];
        const q = [[tQ1, COL.money, 'ใครเป็นลูกค้า'], [tQ2, COL.goods, 'ใครเป็นคนขาย'], [tQ3, COL.invest, 'ใครมีเงินผูกอยู่กับเขา']];
        for (const [tq, c, s] of q) if (t > tq - .2) rows.push([T('■', 30, 700, c), T(s, 34, 700, c)]);
        card(g, 1880, 34, rows, { a, align: 'right', pad: 18, gap: 6 });
        const za = seg(t, tZ, tZ + .8);
        if (za > 0) card(g, 960, 120, [[T('ขึ้นกับความต้องการเอไอของผู้ใช้ ซึ่งตอนนี้ยังโตอยู่', 30, 700, COL.money)], [T('NOT TO SCALE · ข้อมูล ณ ต้นเดือนธันวาคม 2026', 20, 500, COL.soft)]], { a: za, align: 'center', pad: 16 });
      } },
  ];
  beats.H = H; beats.hops = hops; beats.redOf = redOf; beats.tZ = tZ;
  return beats;
}

const DEFS = { 2: ch2, 3: ch3, 4: ch4, 5: ch5, 6: ch6 };
let CACHE = null;
// resolved beat times of the chapter on this page (for checks: node scripts and the browser console)
export const beatTimes = () => (CACHE || []).map(b => ({ kw: b.kw, say: b.say, tb: b.tb }));
export function chapterFrame(ch, X, t) {
  if (!CACHE) { CACHE = DEFS[ch](X); resolve(CACHE, X.cue, X.DUR); }
  const beats = CACHE;
  const base = {};
  if (ch === 6) {
    base.world = { red: Object.fromEntries(ORDER.map(tk => [tk, beats.redOf(tk, t)])), extra: iso => dominoes(iso, t, beats.hops) };
    // dominoes stand back up at the end
  }
  const S = runBeats(beats, t, base);
  if (ch === 6) { S.world.extra = iso => { dominoes(iso, t, beats.hops); }; S.world.shake = { ...(S.world.shake || {}), ...Object.fromEntries(ORDER.map(tk => [tk, Math.max((S.world.shake || {})[tk] || 0, beats.redOf(tk, t) > 0 && beats.redOf(tk, t) < 1 ? 1 : 0)])) }; }
  if (ch === 6) { const L = beats.find(b => b.kw === 'บทเรียน'); if (L) S.legendA = 1 - seg(t, L.tb - .4, L.tb); }
  return S;
}
