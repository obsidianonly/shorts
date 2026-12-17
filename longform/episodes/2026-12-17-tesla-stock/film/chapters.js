// วิเคราะห์หุ้น Tesla: the six bulletin items. Every on-screen number comes from lf/data.json through N(fact, i);
// every beat is keyed to the phrase that introduces it through K(phrase).
import {
  C, F, ctx, text, tw, fitText, studioBg, card, eyebrow, chip, tri, delta, stamp, tick, cross, push, rise, flipIn, sweep,
  flipBoard, hbar, vbar, dashed, seg, lerp, eo, eio, back, clamp, hash,
} from './news.js';

const ROWS = [
  ['01', 'ราคานี้แพงหรือถูก', 'VALUATION'],
  ['02', 'เงินจริงมาจากไหน', 'REVENUE'],
  ['03', 'ราคาคือความหวังกี่ส่วน', 'EXPECTATIONS'],
  ['04', 'ความเสี่ยงที่ต้องรู้', 'RISK'],
  ['05', 'นักวิเคราะห์มองยังไง', 'ANALYSTS'],
];
// the rundown: opens the bulletin (rows flip in) and closes it (rows ticked off)
function rundown(t, t0, mode, hl = 0) {
  studioBg(t, 1400, 300);
  const x = 110, open = mode === 'open';
  const m = (a, b) => open ? eo(seg(t, t0 + a, t0 + b)) : 1;
  const tab = open ? 'วิเคราะห์ 5 ข้อ' : 'ทวนครบ 5 ข้อ';
  const tabW = 40 + tw(tab, F.t7(30));
  ctx.fillStyle = C.lemon; ctx.fillRect(x, 150, tabW * m(0, .25), 52);
  if (m(0, .25) > .9) text(tab, x + 20, 188, F.t7(30), C.ink);
  const r = (y, h, k, fn) => { if (k <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(0, y - h, 760, h + 24); ctx.clip(); ctx.translate(0, (1 - k) * (h + 24)); fn(); ctx.restore(); };
  r(420, 200, m(.2, .5), () => text('TSLA', x - 8, 420, F.b8(220), C.white, 'left', 4));
  r(500, 70, m(.35, .65), () => text('TESLA, INC. · NASDAQ', x, 496, F.b8(52), C.lemon, 'left', 4));
  ctx.save(); ctx.globalAlpha = m(.5, .8); text('DATA AS OF 14 DEC 2026', x, 552, F.mono(22), C.gold, 'left', 3, false); ctx.restore();
  r(650, 80, m(.6, .9), () => text('วิเคราะห์หุ้น Tesla', x, 650, F.t7(64), C.white));
  const X0 = 800, RW = 1010, RH = 108;
  ROWS.forEach(([n, th, en], i) => {
    const a = t0 + .5 + i * .3, y = 120 + i * 128;
    const k = open ? seg(t, a, a + .3) : 1; if (k <= 0) return;
    const draw = () => {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(X0 + 10, y + 10, RW, RH);
      ctx.fillStyle = C.ink2; ctx.fillRect(X0, y, RW, RH);
      ctx.fillStyle = C.lemon; ctx.fillRect(X0, y, 130, RH);
      text(n, X0 + 65, y + 82, F.b8(76), C.ink, 'center');
      text(th, X0 + 162, y + 62, F.t7(42), C.white, 'left', 0, 'row' + i);
      text(en, X0 + 164, y + 94, F.b6(22), C.gold, 'left', 2, false);
      if (open) sweep(X0 + 130, y, RW - 130, RH, seg(t, a + .05, a + .45));
      if (!open) tick(X0 + RW - 64, y + RH / 2, seg(t, t0 + .3 + i * .35, t0 + .52 + i * .35));
    };
    if (open) flipIn(a, t, y, draw); else draw();
  });
  if (open && hl) {
    const k = seg(t, hl, hl + .25);
    if (k > 0) { ctx.strokeStyle = C.lemon; ctx.lineWidth = 5; ctx.globalAlpha = .6 + .4 * Math.cos((t - hl) * Math.PI * 3); ctx.strokeRect(X0 - 5, 115, RW * eo(k) + 10, RH + 10); ctx.globalAlpha = 1; }
  }
}
// a labelled tall column split into two parts (ch3)
function bigStat(x, y, label, value, unit, t0, t, col = C.lemon, size = 150) {
  rise(t0, t, () => {
    text(label, x, y, F.t7(40), C.white);
    const w = text(value, x - 4, y + size + 10, F.b8(size), col);
    if (unit) text(unit, x + w + 16, y + size + 4, F.t7(Math.round(size * .34)), C.grey);
  });
}
const SRC = {
  q: 'TESLA 10-Q / Q3 2026 UPDATE', px: 'GOTRADE · TSLA CLOSES DEC 2026', wb: 'WILLIAM BLAIR VIA YAHOO FINANCE',
  tg: 'WELLS FARGO · BNP PARIBAS, DEC 2026', aj: 'AL JAZEERA 7 DEC · GOTRADE',
};

export const CHAPTERS = {
  // ——— 1 · ราคานี้แพงหรือถูก ———
  1: ({ K, N }) => {
    const c = {
      price: K('ที่ราคาราว'), mv: K('มูลค่าราว'), low: K('ราคานี้ต่ำกว่า'), seem: K('ดูเผินๆ'), how: K('แต่การดูว่า'),
      cmp: K('เทียบกับกำไร'), cafe: K('เหมือนซื้อร้านกาแฟ'), cafeP: K('ทำกำไรปีละ'), ttm: K('ย้อนหลัง'), prof: K('กำไรสุทธิราว'),
      pe: K('ถ้าเอามูลค่า'), pe400: K('กว่า 400 เท่า'), peW: K('P/E'), yrs: K('แปลว่าถ้ากำไร'), wait: K('ต้องรอกว่า'),
      ans: K('คำตอบข้อแรก'), exp: K('แพงมาก'), fut: K('คนที่ซื้อหุ้นนี้'), fut2: K('แต่ซื้อเพราะ'), next: K('งั้นมาดูว่า'),
    };
    const P = N('price_dec14', 0), MV = N('price_dec14', 1), PROF = N('ttm', 1), PE = N('pe', 0);
    return {
      tab: ['01', 'ราคานี้แพงหรือถูก', 'VALUATION'], headline: 'ข้อ 1 ราคานี้แพงหรือถูก',
      shots: [
        { t0: 0, draw: t => rundown(t, -.2, 'open', 2.0) },
        { t0: c.price + 1.2, src: SRC.px, draw: t => {
          studioBg(t);
          const x = 270, y = 150; card(x, y, 1380, 640);
          eyebrow('NASDAQ: TSLA · CLOSE · USD', x + 56, y + 62);
          text('ราคาหุ้น Tesla', x + 56, y + 140, F.t7(58), C.white);
          const flip = c.price + 1.6;
          text(t < flip + .2 ? '3 ธ.ค. 2026' : '14 ธ.ค. 2026', x + 56, y + 216, F.t5(32), C.gold);
          flipBoard(x + 56, y + 240, '$' + N('price_dec3', 0), '$' + P, flip, t, 150, 210, 12, C.white, 172);
          rise(flip + .5, t, () => { delta(x + 740, y + 380, N('price_dec14', 3), -1, 120); text('ไม่ถึง 2 สัปดาห์', x + 760, y + 436, F.t5(34), C.grey); });
          rise(c.mv, t, () => { ctx.fillStyle = C.ink3; ctx.fillRect(x + 56, y + 500, 1268, 96); ctx.fillStyle = C.lemon; ctx.fillRect(x + 56, y + 500, 10, 96);
            text('มูลค่าทั้งบริษัท', x + 96, y + 563, F.t7(40), C.white); text('$' + MV + ' ล้านล้าน', x + 1290, y + 568, F.b8(64), C.lemon, 'right'); });
        } },
        { t0: c.low - .1, src: SRC.px, draw: t => {
          studioBg(t);
          const x0 = 220, x1 = 1700, Y = 470, sc = v => lerp(x0, x1, v / 520);
          eyebrow('TSLA · 52-WEEK HIGH vs 14 DEC 2026 · USD', x0, 200);
          text('ราคาตอนนี้ เทียบกับจุดสูงสุดในรอบปี', x0, 270, F.t7(52), C.white);
          const k = eo(seg(t, c.low, c.low + .6));
          ctx.fillStyle = C.ink3; ctx.fillRect(x0, Y - 14, (x1 - x0) * k, 28);
          [0, 100, 200, 300, 400, 500].forEach(v => { if (sc(v) <= lerp(x0, x1, k)) { ctx.fillStyle = C.line; ctx.fillRect(sc(v) - 1, Y + 20, 2, 18); text('$' + v, sc(v), Y + 70, F.b6(28), C.grey2, 'center', 1, false); } });
          const hi = +N('high_52w', 0), now = +P;
          rise(c.low + .5, t, () => { ctx.fillStyle = C.gold; ctx.fillRect(sc(hi) - 4, Y - 120, 8, 134); text('สูงสุดในรอบปี', sc(hi), Y - 196, F.t5(30), C.gold, 'center'); text('$' + hi, sc(hi), Y - 140, F.b8(56), C.gold, 'center'); });
          rise(c.low + 1.0, t, () => { ctx.fillStyle = C.lemon; ctx.fillRect(sc(now) - 4, Y - 120, 8, 134); text('ตอนนี้', sc(now), Y - 196, F.t5(30), C.lemon, 'center'); text('$' + now, sc(now), Y - 140, F.b8(56), C.lemon, 'center'); });
          const kb = eo(seg(t, c.low + 1.6, c.low + 2.1));
          if (kb > 0) { ctx.fillStyle = 'rgba(254,107,61,.25)'; ctx.fillRect(sc(now), Y - 14, (sc(hi) - sc(now)) * kb, 28);
            dashed(sc(now), Y + 120, sc(now) + (sc(hi) - sc(now)) * kb, Y + 120, C.orange, 4);
            ctx.save(); ctx.globalAlpha = kb; delta((sc(now) + sc(hi)) / 2, Y + 200, N('high_52w', 1), -1, 76, 'center'); ctx.restore(); }
          rise(c.seem, t, () => chip(x0, 690, 'ดูเผินๆ เหมือนลดราคาแล้ว…?', F.t7(38), C.ink3, C.white, 'left', 26, 70));
        } },
        { t0: c.how - .1, draw: t => {
          studioBg(t);
          text('ดูว่าหุ้นแพงหรือถูก ต้องเทียบกับอะไร?', 960, 200, F.t7(56), C.white, 'center');
          const box = (x, th, good, t0) => rise(t0, t, () => {
            card(x, 270, 700, 380, good ? C.lemon : C.line, good ? C.ink2 : '#17191C');
            text(th, x + 350, 460, F.t7(54), good ? C.lemon : C.grey2, 'center');
            if (good) tick(x + 350, 560, seg(t, t0 + .3, t0 + .55), 40); else cross(x + 350, 560, seg(t, t0 + .3, t0 + .55), 40);
          });
          box(220, 'เทียบกับราคาเก่า', false, c.how + .4);
          box(1000, 'เทียบกับกำไรจริง', true, c.cmp);
        } },
        { t0: c.cafe - .1, tag: 'illustration', draw: t => {
          studioBg(t);
          // a coffee shop drawn in code: awning, window, a cup
          const sx = 260, sy = 250;
          rise(c.cafe, t, () => {
            ctx.fillStyle = C.ink3; ctx.fillRect(sx, sy + 90, 520, 400);
            for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? C.paper : C.lemon; ctx.beginPath(); ctx.moveTo(sx - 30 + i * 72.5, sy); ctx.lineTo(sx - 30 + (i + 1) * 72.5, sy); ctx.lineTo(sx - 30 + (i + 1) * 72.5, sy + 90); ctx.arc(sx - 30 + (i + .5) * 72.5, sy + 90, 36.25, 0, Math.PI); ctx.closePath(); ctx.fill(); }
            ctx.fillStyle = '#2E333B'; ctx.fillRect(sx + 50, sy + 190, 220, 300); ctx.fillStyle = '#39404A'; ctx.fillRect(sx + 310, sy + 190, 170, 180);
            ctx.fillStyle = C.paper; ctx.fillRect(sx + 345, sy + 250, 80, 90); ctx.fillRect(sx + 425, sy + 268, 26, 46);
            ctx.fillStyle = '#39404A'; ctx.fillRect(sx + 430, sy + 276, 14, 30);
            text('ร้านกาแฟ', sx + 260, sy + 560, F.t7(44), C.white, 'center');
          });
          const row = (y, th, q, t0, col) => rise(t0, t, () => { card(900, y, 780, 150, col); text(th, 940, y + 96, F.t7(48), C.white); text(q, 1640, y + 104, F.b8(84), col, 'right'); });
          row(250, 'ราคาที่ต้องจ่ายซื้อร้าน', '$ ?', c.cafe + .8, C.grey);
          row(450, 'ร้านทำกำไรปีละเท่าไร', '$ ?', c.cafeP, C.lemon);
          rise(c.cafeP + 1.2, t, () => text('→ ต้องใช้กี่ปี กำไรจึงจะคืนทุน', 940, 720, F.t7(44), C.lemon));
        } },
        { t0: c.ttm - .1, src: SRC.q, draw: t => {
          studioBg(t);
          const x = 200, w = 1520;
          eyebrow('SAME SCALE · USD · MARKET VALUE 14 DEC 2026 vs NET PROFIT Q4/25–Q3/26', x, 190);
          text('มูลค่าบริษัท เทียบกับกำไร บนสเกลเดียวกัน', x, 262, F.t7(52), C.white);
          text('มูลค่าบริษัท', x, 360, F.t7(40), C.white); text('$' + MV + ' ล้านล้าน', x + w, 362, F.b8(56), C.paper, 'right');
          hbar(x, 382, w, 92, seg(t, c.ttm + .2, c.ttm + 1.0), C.paper);
          rise(c.prof, t, () => { text('กำไรสุทธิ 4 ไตรมาส', x, 580, F.t7(40), C.white); text('$' + PROF + ' พันล้าน', x + w, 582, F.b8(56), C.lemon, 'right'); });
          const pw = Math.max(4, w * (+PROF) / (+MV * 1000));
          hbar(x, 602, pw, 92, seg(t, c.prof + .2, c.prof + .5), C.lemon);
          const kc = seg(t, c.prof + .7, c.prof + 1.1);
          if (kc > 0) { ctx.save(); ctx.globalAlpha = kc; ctx.strokeStyle = C.lemon; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + 2, 648, 70 * eo(kc), 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x + 52, 698); ctx.lineTo(x + 140, 760); ctx.stroke(); text('เล็กจนแทบมองไม่เห็น', x + 160, 780, F.t7(38), C.lemon); ctx.restore(); }
        } },
        { t0: c.pe - .1, src: SRC.q, draw: t => {
          studioBg(t, 960, 420);
          rise(c.pe, t, () => text('$' + MV + ' ล้านล้าน  ÷  $' + PROF + ' พันล้าน', 960, 260, F.t7(58), C.white, 'center'));
          const k = seg(t, c.pe400, c.pe400 + .3);
          if (k > 0) { ctx.save(); ctx.translate(960, 520); ctx.scale(back(k, 2), back(k, 2)); text('กว่า ' + PE + ' เท่า', 0, 70, F.t7(190), C.lemon, 'center', 0, 'pe'); ctx.restore(); }
          rise(c.peW, t, () => { chip(960, 650, 'นักลงทุนเรียกตัวเลขนี้ว่า  P/E', F.t7(44), C.paper, C.ink, 'center', 30, 78); });
        } },
        { t0: c.yrs - .1, tag: 'schematic', draw: t => {
          studioBg(t);
          text('ถ้ากำไรเท่าเดิมไปตลอด ต้องรอกี่ปีถึงคืนทุน?', 960, 230, F.t7(54), C.white, 'center');
          const x0 = 200, x1 = 1720, Y = 470;
          ctx.fillStyle = C.ink3; ctx.fillRect(x0, Y - 20, x1 - x0, 40);
          const k = eio(seg(t, c.wait, c.wait + 3.2));
          ctx.fillStyle = C.lemon; ctx.fillRect(x0, Y - 20, (x1 - x0) * k, 40);
          for (let i = 0; i <= 4; i++) { const x = lerp(x0, x1, i / 4); ctx.fillStyle = C.grey2; ctx.fillRect(x - 2, Y + 26, 4, 26); text(String(2026 + i * 100), x, Y + 96, F.b8(44), i / 4 <= k + .001 ? C.white : C.grey2, 'center', 1, false); }
          rise(c.wait + .2, t, () => text('ต้องรอกว่า ' + PE + ' ปี', 960, 720, F.t7(80), C.lemon, 'center'));
        } },
        { t0: c.ans - .1, draw: t => {
          studioBg(t, 960, 400);
          text('ข้อ 1 · ราคานี้แพงหรือถูก?', 960, 260, F.t7(60), C.white, 'center');
          rise(c.ans + .6, t, () => text('ถ้าดูจากกำไรวันนี้', 960, 400, F.t7(54), C.grey, 'center'));
          stamp(960, 560, 'แพงมาก', c.exp, t, 120, -7);
        } },
        { t0: c.fut - .1, draw: t => {
          studioBg(t);
          text('คนซื้อหุ้น Tesla กำลังซื้ออะไร?', 960, 220, F.t7(56), C.white, 'center');
          rise(c.fut + .3, t, () => { card(220, 320, 640, 240, C.line, '#17191C'); text('กำไรวันนี้', 540, 470, F.t7(64), C.grey2, 'center');
            const s = eo(seg(t, c.fut + 1.2, c.fut + 1.6)); ctx.strokeStyle = C.orange; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(300, 450); ctx.lineTo(300 + 480 * s, 450); ctx.stroke(); });
          rise(c.fut2, t, () => { const k = eo(seg(t, c.fut2, c.fut2 + .5)); ctx.fillStyle = C.lemon; ctx.beginPath(); ctx.moveTo(900, 425); ctx.lineTo(900 + 120 * k, 425); ctx.lineTo(900 + 120 * k, 395); ctx.lineTo(960 + 120 * k, 440); ctx.lineTo(900 + 120 * k, 485); ctx.lineTo(900 + 120 * k, 455); ctx.lineTo(900, 455); ctx.fill();
            card(1100, 320, 640, 240); text('กำไรในอนาคต', 1420, 470, F.t7(64), C.lemon, 'center'); });
          rise(c.next, t, () => chip(960, 680, 'ต่อไป  ข้อ 2 · เงินจริงมาจากไหน', F.t7(40), C.ink3, C.gold, 'center', 30, 74));
        } },
      ],
    };
  },

  // ——— 2 · เงินจริงมาจากไหน ———
  2: ({ K, N }) => {
    const c = {
      rev: K('มีรายได้'), car: K('มาจากการขายรถ'), svc: K('อีกราว'), ins: K('และประกัน'), tech: K('แปลว่าทุกวันนี้'), techP: K('เหมือนบริษัทเทคโนโลยี'),
      prof: K('ธุรกิจรถยังทำกำไร'), deliv: K('ยอดส่งมอบ'), autoRev: K('รายได้จากรถลดลง'), flat: K('ไม่โตแล้ว'),
      mp: K('อีกส่วนที่หลายคน'), cust: K('ลูกค้าคือ'), dc: K('ศูนย์ข้อมูล'), share: K('ส่วนนี้มีรายได้'), gm: K('กำไรขั้นต้นสูงถึง'), gmCar: K('เกือบเท่าตัว'),
      bl: K('และ Tesla บอกว่า'), sum: K('สรุปข้อสอง'), star: K('ดาวรุ่ง'), notAll: K('ยังอธิบายราคาหุ้น'),
    };
    const mix = [['รถยนต์', N('q3_mix', 2), C.lemon, c.car], ['บริการและอื่นๆ', N('q3_mix', 6), C.paper, c.svc], ['พลังงาน', N('q3_mix', 4), C.gold, c.ins]];
    return {
      tab: ['02', 'เงินจริงมาจากไหน', 'REVENUE'], headline: 'ข้อ 2 เงินจริงมาจากไหน',
      shots: [
        { t0: 0, src: SRC.q, draw: t => {
          studioBg(t);
          const x = 200, w = 1520;
          eyebrow('TESLA · REVENUE Q3 2026 · USD', x, 190);
          rise(.4, t, () => text('รายได้ไตรมาส 3 ปี 2026', x, 270, F.t7(54), C.white));
          rise(c.rev, t, () => text('$' + N('q3_mix', 0) + ' พันล้าน', x + w, 276, F.b8(92), C.lemon, 'right'));
          ctx.fillStyle = C.ink3; ctx.fillRect(x, 380, w, 150);
          let acc = 0;
          mix.forEach(([th, p, col, t0], i) => {
            const v = parseFloat(p) / 100, k = eo(seg(t, t0, t0 + .5));
            if (k > 0) { ctx.fillStyle = col; ctx.fillRect(x + acc * w, 380, v * w * k, 150); }
            const cx = x + (acc + v / 2) * w;
            if (k > .6) {
              if (v > .2) text(p, cx, 482, F.b8(96), C.ink, 'center');
              rise(t0 + .2, t, () => { const ly = 600 + i * 70; ctx.fillStyle = col; ctx.fillRect(x, ly - 34, 34, 34); text(th, x + 56, ly, F.t7(42), C.white); text(p, x + 640, ly, F.b8(52), col, 'right'); });
            }
            acc += v;
          });
        } },
        { t0: c.tech - .1, draw: t => {
          studioBg(t);
          rise(c.tech + .2, t, () => { card(200, 260, 680, 300); text('ตัวธุรกิจจริง', 540, 360, F.t5(38), C.grey, 'center'); text('บริษัทขายรถ', 540, 470, F.t7(76), C.lemon, 'center'); });
          rise(c.techP, t, () => { text('≠', 960, 460, F.b8(160), C.orange, 'center', 0, false);
            card(1040, 260, 680, 300, C.gold); text('ราคาหุ้นถูกตั้งเหมือน', 1380, 360, F.t5(38), C.grey, 'center'); text('บริษัทเทคโนโลยี', 1380, 470, F.t7(70), C.gold, 'center'); });
        } },
        { t0: c.prof - .1, src: SRC.q, draw: t => {
          studioBg(t);
          eyebrow('AUTOMOTIVE · Q3 2026 vs Q3 2025', 200, 190);
          text('ธุรกิจรถ: ยังมีกำไร แต่ไม่โต', 200, 268, F.t7(56), C.white);
          const tile = (x, th, p, t0) => rise(t0, t, () => { card(x, 330, 720, 330, C.orange); text(th, x + 50, 420, F.t7(44), C.white); delta(x + 50, 590, p, -1, 150); text('จากปีก่อน', x + 470, 590, F.t5(36), C.grey); });
          tile(200, 'ยอดส่งมอบรถ', N('auto', 1), c.deliv);
          tile(1000, 'รายได้จากรถ', N('auto', 2), c.autoRev);
          stamp(1560, 250, 'ไม่โตแล้ว', c.flat, t, 60, -6);
        } },
        { t0: c.mp - .1, tag: 'illustration', draw: t => {
          studioBg(t);
          // a battery container drawn in code
          rise(c.mp, t, () => {
            const x = 200, y = 300, w = 820, h = 330;
            ctx.fillStyle = '#E9E6DD'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#CFCBC0'; ctx.fillRect(x, y + h - 26, w, 26);
            for (let i = 0; i < 4; i++) { ctx.fillStyle = '#D8D4C9'; ctx.fillRect(x + 30 + i * 200, y + 40, 170, h - 100); ctx.fillStyle = '#BDB8AC'; for (let j = 0; j < 9; j++) ctx.fillRect(x + 48 + i * 200, y + 62 + j * 22, 134, 6); }
            ctx.fillStyle = C.lemon; ctx.fillRect(x, y, w, 10);
            text('MEGAPACK', x + w / 2, y + h + 70, F.b8(56), C.white, 'center', 6);
            text('แบตเตอรี่ขนาดตู้คอนเทนเนอร์', x + w / 2, y + h + 124, F.t5(36), C.grey, 'center');
          });
          const cust = (y, th, t0, icon) => rise(t0, t, () => { card(1160, y, 560, 170, C.gold); icon(1240, y + 85); text(th, 1330, y + 102, F.t7(44), C.white); });
          text('ลูกค้า', 1160, 270, F.t7(40), C.gold);
          cust(300, 'การไฟฟ้า', c.cust, (x, y) => { ctx.fillStyle = C.lemon; ctx.beginPath(); ctx.moveTo(x + 8, y - 46); ctx.lineTo(x - 22, y + 6); ctx.lineTo(x - 2, y + 6); ctx.lineTo(x - 10, y + 46); ctx.lineTo(x + 24, y - 8); ctx.lineTo(x + 4, y - 8); ctx.closePath(); ctx.fill(); });
          cust(500, 'ศูนย์ข้อมูล AI', c.dc, (x, y) => { for (let i = 0; i < 4; i++) { ctx.fillStyle = C.paper; ctx.fillRect(x - 32, y - 44 + i * 23, 64, 18); ctx.fillStyle = C.lemon; ctx.fillRect(x + 18, y - 38 + i * 23, 7, 6); } });
        } },
        { t0: c.share - .1, src: SRC.q, draw: t => {
          studioBg(t);
          eyebrow('GROSS MARGIN · Q3 2026 · SAME SCALE', 200, 190);
          text('ขายได้ 100 ดอลลาร์ เหลือกำไรขั้นต้นเท่าไร', 200, 268, F.t7(52), C.white);
          rise(c.share, t, () => chip(200, 312, 'พลังงาน = รายได้แค่ราว ' + N('q3_mix', 4) + ' ของทั้งหมด', F.t5(34), C.ink3, C.grey, 'left', 22, 60));
          const base = 770, Hm = 380, sc = p => Hm * parseFloat(p) / 40;
          const col = (x, th, p, color, t0) => { const k = seg(t, t0, t0 + .6); vbar(x, base, 300, sc(p), k, color);
            if (k > .5) { text(p, x + 150, base - sc(p) * eo(clamp(k)) - 24, F.b8(84), color, 'center'); } text(th, x + 150, base + 56, F.t7(40), C.white, 'center'); };
          ctx.fillStyle = C.line; ctx.fillRect(560, base, 1000, 3);
          col(700, 'รถยนต์', N('auto', 3), C.paper, c.gm + .3);
          col(1140, 'พลังงาน', N('energy', 3), C.lemon, c.gm);
          rise(c.gmCar, t, () => chip(1460, 420, 'เกือบเท่าตัว', F.t7(40), C.lemon, C.ink, 'left', 22, 66));
        } },
        { t0: c.bl - .1, src: SRC.q, draw: t => {
          studioBg(t);
          rise(c.bl + .2, t, () => { card(260, 240, 1400, 300); text('ยอดสั่งซื้อแบตเตอรี่ที่รอส่งมอบ', 960, 350, F.t7(52), C.white, 'center');
            tri(560, 455, 80, 1, C.lemon); text('สูงที่สุดเป็นประวัติการณ์', 1010, 484, F.t7(72), C.lemon, 'center'); });
        } },
        { t0: c.sum - .1, draw: t => {
          studioBg(t);
          text('สรุปข้อ 2', 200, 220, F.t7(56), C.white);
          rise(c.sum + .4, t, () => { card(200, 280, 720, 300, C.paper); text('รถยนต์', 250, 380, F.t5(40), C.grey); text('เงินก้อนหลัก', 250, 480, F.t7(70), C.paper); text('แต่ไม่โต', 250, 545, F.t5(38), C.orange); });
          rise(c.star - .3, t, () => { card(1000, 280, 720, 300); text('แบตเตอรี่', 1050, 380, F.t5(40), C.grey); text('ดาวรุ่ง', 1050, 480, F.t7(70), C.lemon); text('กำไรดีและยังโต', 1050, 545, F.t5(38), C.lemon); });
          rise(c.notAll, t, () => chip(960, 650, 'รวมกันแล้ว ยังอธิบายราคาหุ้นได้ไม่หมด', F.t7(42), C.ink3, C.white, 'center', 30, 76));
        } },
      ],
    };
  },

  // ——— 3 · ราคาคือความหวังกี่ส่วน ———
  3: ({ K, N }) => {
    const c = {
      q: K('ถ้าเงินจริง'), wb: K('นักวิเคราะห์จาก'), wb80: K('มีค่าราว'), gap: K('ส่วนต่างราว'), q34: K('สามในสี่'), hope: K('คือราคาของความหวัง'),
      fsd: K('ความหวังแรก'), fsdN: K('มีผู้ใช้ที่จ่ายเงิน'), rt: K('ความหวังที่สอง'), rtN: K('เกือบ 2 ล้านไมล์'), cc: K('วันที่ 3 กันยายน'),
      op: K('ความหวังที่สาม'), op0: K('ยังไม่มีรายได้'), sep: K('แม้แต่ FSD'), small: K('ยังเป็นเงินก้อนเล็ก'), sum: K('สรุปข้อสาม'), pre: K('จ่ายเงินล่วงหน้า'),
    };
    const P = +N('wb_80', 1), R = +N('wb_80', 0), G = +N('wb_80', 2);
    const col = t => {
      const x = 380, base = 790, Hc = 500, w = 300, sc = v => Hc * v / P;
      ctx.strokeStyle = C.grey2; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.strokeRect(x, base - Hc, w, Hc); ctx.setLineDash([]);
      text('$' + P, x + w / 2, base - Hc - 30, F.b8(72), C.white, 'center');
      text('ราคาหุ้น', x + w / 2, base - Hc - 104, F.t5(34), C.grey, 'center');
      const k1 = eo(seg(t, c.wb80, c.wb80 + .6));
      if (k1 > 0) { ctx.fillStyle = C.paper; ctx.fillRect(x, base - sc(R) * k1, w, sc(R) * k1); }
      if (k1 > .7) text('$' + R, x + w / 2, base - 30, F.b8(64), C.ink, 'center');
      rise(c.wb80 + .3, t, () => { dashed(x + w + 10, base - sc(R) / 2, x + w + 90, base - sc(R) / 2, C.paper, 3, [6, 6]); text('ธุรกิจรถ + พลังงาน', x + w + 110, base - sc(R) / 2 + 14, F.t7(42), C.paper); text('(ประเมินโดย William Blair)', x + w + 110, base - sc(R) / 2 + 62, F.t5(30), C.grey); });
      const k2 = eo(seg(t, c.gap, c.gap + .8));
      if (k2 > 0) { const hh = sc(G) * k2; ctx.fillStyle = C.lemon; ctx.fillRect(x, base - sc(R) - hh, w, hh);
        ctx.save(); ctx.beginPath(); ctx.rect(x, base - sc(R) - hh, w, hh); ctx.clip(); ctx.strokeStyle = 'rgba(18,20,23,.16)'; ctx.lineWidth = 14;
        for (let i = -20; i < 40; i++) { ctx.beginPath(); ctx.moveTo(x + i * 40, base); ctx.lineTo(x + i * 40 + 600, base - 600); ctx.stroke(); } ctx.restore(); }
      if (k2 > .7) text('$' + G, x + w / 2, base - sc(R) - sc(G) / 2 + 24, F.b8(80), C.ink, 'center');
      rise(c.hope - .2, t, () => { const y = base - sc(R) - sc(G) / 2; dashed(x + w + 10, y, x + w + 90, y, C.lemon, 3, [6, 6]); text('ความหวัง', x + w + 110, y + 20, F.t7(64), C.lemon); });
      rise(c.q34, t, () => chip(x + w + 110, base - sc(R) - sc(G) / 2 + 60, 'ราว 3 ใน 4 ของราคา', F.t7(40), C.lemon, C.ink, 'left', 24, 70));
    };
    const hopeCard = (t, x, t0, title, big, small, note) => rise(t0, t, () => {
      card(x, 250, 500, 440); fitText(title, x + 40, 330, 46, 430, F.t7, C.white);
      if (big) fitText(big, x + 40, 470, 96, 430, F.b8, C.lemon);
      if (small) text(small, x + 40, 530, F.t5(34), C.grey);
      if (note) note();
    });
    return {
      tab: ['03', 'ราคาคือความหวังกี่ส่วน', 'EXPECTATIONS'], headline: 'ข้อ 3 ราคาหุ้นคือความหวังกี่ส่วน',
      shots: [
        { t0: 0, src: SRC.wb, draw: t => {
          studioBg(t, 700, 380);
          eyebrow('TSLA 14 DEC 2026 · SUM OF THE PARTS', 1000, 210);
          rise(.4, t, () => text('ราคาหุ้นที่เหลือ คือราคาของอะไร?', 1000, 280, F.t7(52), C.white));
          col(t);
        } },
        { t0: c.fsd - .1, src: SRC.q, draw: t => {
          studioBg(t);
          text('ความหวัง 3 อย่างในราคาหุ้น', 200, 200, F.t7(54), C.white);
          hopeCard(t, 200, c.fsd, 'FSD ซอฟต์แวร์ช่วยขับ', N('fsd', 0) + ' ล้าน', 'ผู้ใช้ที่จ่ายเงิน', () => rise(c.fsdN + 1.2, t, () => delta(240, 630, N('fsd', 2), 1, 64)));
          hopeCard(t, 740, c.rt, 'Robotaxi ไร้คนขับ', '~2 ล้านไมล์', 'วิ่งแบบไม่มีคนคุม สะสม', () => rise(c.cc, t, () => { ctx.fillStyle = C.ink3; ctx.fillRect(770, 570, 440, 96); text('3 ก.ย. 2026 Cybercab', 790, 610, F.t7(30), C.lemon); text('ไม่มีพวงมาลัย ไม่มีแป้นเหยียบ', 790, 652, F.t5(28), C.grey); }));
          hopeCard(t, 1280, c.op, 'Optimus หุ่นยนต์', '$0', 'รายได้ ณ วันนี้', () => rise(c.op0, t, () => chip(1320, 590, 'เพิ่งเริ่มผลิต', F.t7(34), C.ink3, C.gold, 'left', 20, 60)));
        } },
        { t0: c.sep - .1, src: SRC.q, draw: t => {
          studioBg(t);
          text('รายได้จากความหวังเหล่านี้ ในงบการเงิน', 960, 230, F.t7(54), C.white, 'center');
          ['FSD', 'Robotaxi', 'Optimus'].forEach((n, i) => rise(c.sep + .3 + i * .25, t, () => {
            const x = 200 + i * 540; card(x, 300, 480, 260, C.line); text(n, x + 240, 400, F.b8(70), C.white, 'center');
            text(i < 2 ? 'ยังไม่แยกให้เห็น' : 'ยังไม่มีรายได้', x + 240, 490, F.t7(40), C.grey, 'center');
          }));
          rise(c.small, t, () => text('= ยังเป็นเงินก้อนเล็ก', 960, 650, F.t7(52), C.gold, 'center'));
          stamp(960, 760, 'จ่ายเงินล่วงหน้า', c.pre, t, 60, -6);
        } },
      ],
    };
  },

  // ——— 4 · ความเสี่ยงที่ต้องรู้ ———
  4: ({ K, N }) => {
    const c = {
      three: K('ความเสี่ยงหลักๆ'), r1: K('เรื่องแรก'), r1p: K('กำไรสุทธิ'), why: K('สาเหตุหลักคือ'), rd: K('ค่าวิจัย'), capex: K('แค่เงินลงทุน'), dbl: K('มากกว่าปีก่อนเท่าตัว'),
      r2: K('เรื่องที่สอง'), cc: K('เครดิตคาร์บอน'), cc73: K('ลดลงถึง'), r3: K('เรื่องที่สาม'), day: K('แค่ข่าวดีลล่ม'),
      cash: K('แต่ก็มีจุดแข็ง'), cashN: K('เงินสดและเงินลงทุน'), ok: K('ไม่ได้ขาดเงิน'), sum: K('สรุปข้อสี่'), swing: K('แกว่งแรงระหว่างทาง'),
    };
    const RISKS = [['01', 'กำไรกำลังหด'], ['02', 'รายได้ที่แทบไม่มีต้นทุนกำลังหาย'], ['03', 'ราคาหุ้นแกว่งแรง']];
    const riskList = (t, t0, open) => {
      RISKS.forEach(([n, th], i) => {
        const a = t0 + i * .3, y = 230 + i * 150;
        const draw = () => { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(330, y + 10, 1260, 120); ctx.fillStyle = C.ink2; ctx.fillRect(320, y, 1260, 120);
          ctx.fillStyle = C.orange; ctx.fillRect(320, y, 140, 120); text(n, 390, y + 90, F.b8(80), C.ink, 'center'); text(th, 500, y + 80, F.t7(50), C.white, 'left', 0, 'risk' + i); };
        if (open) flipIn(a, t, y, draw); else draw();
      });
    };
    return {
      tab: ['04', 'ความเสี่ยงที่ต้องรู้', 'RISK'], headline: 'ข้อ 4 ความเสี่ยงที่ต้องรู้',
      shots: [
        { t0: 0, draw: t => { studioBg(t); text('ความเสี่ยงหลัก 3 เรื่อง', 320, 180, F.t7(56), C.white); riskList(t, Math.min(c.three, .6), true); } },
        { t0: c.r1 - .1, src: SRC.q, draw: t => {
          studioBg(t);
          eyebrow('NET INCOME (GAAP) · Q3 2025 vs Q3 2026 · USD MILLIONS', 200, 190);
          text('เรื่องแรก: กำไรกำลังหด', 200, 268, F.t7(56), C.white);
          const base = 770, sc = v => 320 * v / 1373;
          ctx.fillStyle = C.line; ctx.fillRect(300, base, 1000, 3);
          const b = (x, lbl, v, shown, col, t0) => { const k = seg(t, t0, t0 + .5); vbar(x, base, 260, sc(v), k, col); if (k > .5) text(shown, x + 130, base - sc(v) - 24, F.b8(72), col, 'center'); text(lbl, x + 130, base + 56, F.t7(40), C.white, 'center'); };
          b(420, 'ไตรมาส 3/2025', 1373, '$1,373 ล้าน', C.grey, c.r1p - .2);
          b(880, 'ไตรมาส 3/2026', 787, '$' + N('profit_q3', 0) + ' ล้าน', C.lemon, c.r1p + .3);
          rise(c.r1p + 1.0, t, () => delta(1300, 470, N('profit_q3', 1), -1, 110));
        } },
        { t0: c.why - .1, src: SRC.q, draw: t => {
          studioBg(t);
          text('ทำไมกำไรหด: เงินลงทุนกับอนาคตพุ่งขึ้น', 200, 220, F.t7(54), C.white);
          const row = (y, th, a, b, chg, t0) => rise(t0, t, () => {
            card(200, y, 1520, 220); text(th, 250, y + 80, F.t7(44), C.white);
            text('ปีก่อน $' + a + ' พันล้าน', 250, y + 160, F.t5(38), C.grey);
            tri(900, y + 145, 40, 1, C.lemon);
            text('ปีนี้ $' + b + ' พันล้าน', 950, y + 160, F.t7(46), C.lemon);
            if (chg) rise(t0 + .6, t, () => chip(1690, y + 104, chg, F.t7(44), C.lemon, C.ink, 'right', 24, 74));
          });
          row(280, 'ค่าวิจัยและพัฒนา (AI หุ่นยนต์) ไตรมาส 3', N('optimus', 1), N('optimus', 0), '+' + N('optimus', 2), c.rd);
          row(540, 'เงินลงทุนโรงงานและเครื่องจักร 9 เดือน', N('optimus', 4), N('optimus', 3), null, c.capex);
          rise(c.dbl, t, () => chip(1690, 644, 'เท่าตัว', F.t7(44), C.lemon, C.ink, 'right', 24, 74));
        } },
        { t0: c.r2 - .1, src: SRC.q, draw: t => {
          studioBg(t);
          eyebrow('REGULATORY CREDITS · Q3 2025 → Q3 2026 · USD', 200, 190);
          text('เรื่องที่สอง: รายได้ขายเครดิตคาร์บอน', 200, 268, F.t7(56), C.white);
          rise(c.cc, t, () => text('ขายให้ค่ายรถอื่น เกือบไม่มีต้นทุน', 200, 340, F.t5(38), C.grey));
          flipBoard(200, 420, '$' + N('auto', 5), '$' + N('auto', 4), c.cc73 - .3, t, 150, 210, 12, C.white, 170);
          text('ล้าน', 850, 600, F.t7(56), C.grey);
          rise(c.cc73, t, () => delta(1080, 560, N('auto', 6), -1, 150));
        } },
        { t0: c.r3 - .1, tag: 'schematic', src: SRC.aj, draw: t => {
          studioBg(t);
          text('เรื่องที่สาม: ราคาที่ขึ้นกับความหวัง แกว่งแรง', 200, 220, F.t7(54), C.white);
          // schematic: only the known points are labelled (3 Dec, the 7 Dec fall, 14 Dec)
          const pts = [[300, 340], [520, 330], [700, 360], [760, 560], [980, 600], [1200, 640], [1420, 580], [1600, 560]];
          const k = eio(seg(t, c.r3, c.day + .6));
          const n = 1 + (pts.length - 1) * k, m = Math.floor(n);
          ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i <= m && i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
          if (m < pts.length - 1) { const f = n - m; ctx.lineTo(lerp(pts[m][0], pts[m + 1][0], f), lerp(pts[m][1], pts[m + 1][1], f)); } ctx.stroke();
          rise(c.r3 + .2, t, () => { text('3 ธ.ค.  $' + N('price_dec3', 0), 300, 300, F.b8(40), C.grey, 'left'); });
          if (n > 3.5) { ctx.strokeStyle = C.orange; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(700, 360); ctx.lineTo(760, 560); ctx.stroke(); }
          rise(c.day + .3, t, () => { delta(800, 470, N('drop_dec7', 0) + ' ในวันเดียว', -1, 64); text('7 ธ.ค. ดีล SpaceX ล่ม', 800, 530, F.t7(36), C.orange); });
          if (k > .98) text('14 ธ.ค.  $' + N('price_dec14', 0), 1600, 640, F.b8(40), C.lemon, 'right');
        } },
        { t0: c.cash - .1, src: SRC.q, draw: t => {
          studioBg(t, 960, 420);
          text('แต่ก็มีจุดแข็ง', 960, 220, F.t7(56), C.gold, 'center');
          rise(c.cashN, t, () => { card(360, 280, 1200, 320, C.gold); text('เงินสดและเงินลงทุนระยะสั้น', 960, 380, F.t7(46), C.white, 'center'); text('$' + N('cash', 0) + ' พันล้าน', 960, 520, F.b8(130), C.gold, 'center'); });
          rise(c.ok, t, () => chip(960, 650, 'บริษัทไม่ได้ขาดเงิน เดิมพันต่อได้อีกนาน', F.t7(42), C.ink3, C.white, 'center', 30, 76));
        } },
        { t0: c.sum - .1, draw: t => {
          studioBg(t);
          text('สรุปข้อ 4', 320, 180, F.t7(56), C.white); riskList(t, 0, false);
          stamp(1480, 720, 'แกว่งแรง', c.swing, t, 64, -8);
        } },
      ],
    };
  },

  // ——— 5 · นักวิเคราะห์มองยังไง ———
  5: ({ K, N }) => {
    const c = {
      diff: K('เห็นต่างกันมาก'), tgt: K('ราคาเป้าหมาย คือ'), wf: K('Wells Fargo'), bnp: K('BNP Paribas'), cut: 0,
      two: K('ลองนึกภาพเป็นสองทาง'), up: K('ทางแรก'), down: K('ทางที่สอง'), why: K('นี่คือเหตุผล'), us: K('สำหรับเรา'), ev: K('ดูหลักฐาน'),
    };
    c.cut = K('เหลือ', c.bnp);
    const NOW = +N('price_dec14', 0);
    return {
      tab: ['05', 'นักวิเคราะห์มองยังไง', 'ANALYSTS'], headline: 'ข้อ 5 นักวิเคราะห์มองยังไง',
      shots: [
        { t0: 0, src: SRC.tg, draw: t => {
          studioBg(t);
          eyebrow('ANALYST PRICE TARGETS · TSLA · DEC 2026 · USD', 200, 150);
          text('ราคาเป้าหมายของนักวิเคราะห์', 200, 225, F.t7(54), C.white);
          rise(c.tgt, t, () => chip(200, 262, 'ราคาเป้าหมาย = ราคาที่คาดว่าหุ้นควรไปถึง ในราวหนึ่งปี', F.t5(32), C.ink3, C.grey, 'left', 20, 58));
          const x0 = 260, x1 = 1680, Y = 560, sc = v => lerp(x0, x1, (v - 200) / 260);
          ctx.fillStyle = C.ink3; ctx.fillRect(x0, Y - 10, x1 - x0, 20);
          [200, 250, 300, 350, 400, 450].forEach(v => { ctx.fillStyle = C.line; ctx.fillRect(sc(v) - 1, Y + 14, 2, 16); text('$' + v, sc(v), Y + 64, F.b6(28), C.grey2, 'center', 1, false); });
          ctx.fillStyle = C.paper; ctx.fillRect(sc(NOW) - 3, Y - 190, 6, 200);
          text('ราคาตอนนี้ $' + NOW, sc(NOW), Y - 206, F.t7(32), C.paper, 'center');
          const mk = (v, lbl, col, t0, up) => rise(t0, t, () => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(sc(v), Y, 18, 0, Math.PI * 2); ctx.fill();
            const yy = up ? Y - 100 : Y + 130; text(lbl, sc(v), yy, F.b8(40), col, 'center'); text('$' + v, sc(v), yy + 52, F.b8(56), col, 'center'); });
          mk(+N('targets', 0), 'WELLS FARGO', C.lemon, c.wf, false);
          const kb = eo(seg(t, c.cut, c.cut + .9));
          if (t >= c.bnp) {
            const from = +N('targets', 2), to = +N('targets', 1), v = lerp(from, to, kb);
            ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(sc(v), Y, 18, 0, Math.PI * 2); ctx.fill();
            if (kb > 0) dashed(sc(from), Y - 40, sc(v), Y - 40, C.orange, 4);
            text('BNP PARIBAS', sc(v), Y - 100, F.b8(40), C.orange, 'center');
            text(kb < .5 ? '$' + from : '$' + to, sc(v), Y - 48 - 0, F.b8(56), C.orange, 'center');
            if (kb > .9) text('ลดเป้า', sc(from), Y - 60, F.t7(34), C.grey2, 'center');
          }
        } },
        { t0: c.two - .1, tag: 'schematic', draw: t => {
          studioBg(t);
          text('ราคาวันนี้ ไปได้สองทาง', 200, 220, F.t7(56), C.white);
          const sx = 400, sy = 520;
          ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(sx, sy, 16, 0, Math.PI * 2); ctx.fill();
          text('$' + NOW + ' วันนี้', sx - 40, sy + 70, F.b8(48), C.paper, 'left');
          const path = (t0, ex, ey, col) => { const k = eio(seg(t, t0, t0 + 1.2)); if (k <= 0) return; ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.setLineDash([22, 14]); ctx.beginPath(); ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(lerp(sx, ex, .5), sy, lerp(sx, ex, k), lerp(sy, ey, k * k)); ctx.stroke(); ctx.setLineDash([]); };
          path(c.up, 1400, 260, C.lemon);
          rise(c.up + 1.0, t, () => { card(1180, 150, 560, 190); text('ถ้าความหวังเป็นจริง', 1220, 230, F.t7(40), C.lemon); text('ราคาวันนี้อาจดูถูก', 1220, 300, F.t5(36), C.white); });
          path(c.down, 1400, 760, C.orange);
          rise(c.down + 1.0, t, () => { card(1180, 600, 560, 200, C.orange); text('ถ้าความหวังมาช้าหรือไม่มา', 1220, 680, F.t7(36), C.orange); text('ไหลไปหามูลค่าธุรกิจจริง ~$' + N('wb_80', 0), 1220, 750, F.t5(32), C.white); });
        } },
        { t0: c.why - .1, draw: t => {
          studioBg(t, 960, 420);
          rise(c.why + .2, t, () => { card(220, 250, 560, 260, C.paper); text('ข้อมูล', 500, 360, F.t5(40), C.grey, 'center'); text('ชุดเดียวกัน', 500, 450, F.t7(64), C.paper, 'center'); });
          rise(c.why + .9, t, () => { ctx.fillStyle = C.lemon; ctx.beginPath(); ctx.moveTo(820, 365); ctx.lineTo(960, 365); ctx.lineTo(960, 335); ctx.lineTo(1020, 380); ctx.lineTo(960, 425); ctx.lineTo(960, 395); ctx.lineTo(820, 395); ctx.fill();
            card(1060, 250, 640, 260, C.gold); text('คำตอบ', 1380, 360, F.t5(40), C.grey, 'center'); text('ต่างกัน', 1380, 450, F.t7(64), C.gold, 'center'); });
          rise(c.why + 1.6, t, () => text('เพราะแต่ละคนเดาอนาคตไม่เหมือนกัน', 960, 600, F.t7(44), C.white, 'center'));
          stamp(960, 740, 'ดูหลักฐาน ไม่ใช่เดา', c.ev, t, 56, -6);
        } },
      ],
    };
  },

  // ——— 6 · มือใหม่ควรดูอะไรต่อ ———
  6: ({ K, N }) => {
    const c = {
      four: K('แต่ให้ 4 สัญญาณ'), s1: K('สัญญาณแรก'), s2: K('สัญญาณที่สอง'), s3: K('สัญญาณที่สาม'), s4: K('สัญญาณที่สี่'),
      cal: K('ตัวเลขทั้งหมดนี้'), jan: K('มกราคม'), apr: K('เมษายน'), jul: K('กรกฎาคม'), oct: K('ตุลาคม'),
      most: K('และข้อสำคัญที่สุด'), fit: K('ไม่ควรใส่เงินมาก'), ask: K('ลองถามตัวเอง'), half: K('ร่วงลงครึ่งหนึ่ง'), sleep: K('นอนไม่หลับ'), much: K('เราใส่เงินมากเกินไป'),
    };
    const SIG = [
      ['Robotaxi เริ่มมีรายได้ในงบการเงินหรือยัง', c.s1],
      ['Optimus ขายได้จริง มีลูกค้าจ่ายเงินไหม', c.s2],
      ['แบตเตอรี่ยังโต และกำไรขั้นต้นยังราว ' + N('energy', 3), c.s3],
      ['กำไรรวมหยุดหดหรือยัง (ล่าสุด ▼' + N('profit_q3', 1) + ')', c.s4],
    ];
    return {
      tab: ['06', 'มือใหม่ควรดูอะไรต่อ', 'CHECKLIST'], headline: 'บทสุดท้าย มือใหม่ควรดูอะไรต่อ',
      shots: [
        { t0: 0, draw: t => rundown(t, .2, 'close') },
        { t0: c.four - .1, draw: t => {
          studioBg(t);
          text('4 สัญญาณที่ควรติดตาม', 200, 200, F.t7(56), C.white);
          rise(c.four + .2, t, () => chip(1720, 150, 'ไม่ใช่คำแนะนำให้ซื้อหรือขาย', F.t5(30), C.ink3, C.grey, 'right', 20, 56));
          SIG.forEach(([th, t0], i) => {
            const y = 250 + i * 142;
            flipIn(t0, t, y, () => {
              ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(210, y + 10, 1510, 116); ctx.fillStyle = C.ink2; ctx.fillRect(200, y, 1510, 116);
              ctx.fillStyle = C.lemon; ctx.fillRect(200, y, 120, 116); text(String(i + 1), 260, y + 88, F.b8(80), C.ink, 'center');
              fitText(th, 356, y + 76, 46, 1150, F.t7, C.white);
              ctx.strokeStyle = C.grey2; ctx.lineWidth = 4; ctx.strokeRect(1600, y + 30, 56, 56);
            });
          });
        } },
        { t0: c.cal - .1, draw: t => {
          studioBg(t);
          text('Tesla รายงานตัวเลขทุกไตรมาส', 960, 230, F.t7(56), C.white, 'center');
          [['ม.ค.', c.jan], ['เม.ย.', c.apr], ['ก.ค.', c.jul], ['ต.ค.', c.oct]].forEach(([m, t0], i) => {
            const x = 260 + i * 370, on = seg(t, t0 - .1, t0 + .2);
            card(x, 320, 300, 320, on > 0 ? C.lemon : C.line, on > 0 ? C.ink2 : '#17191C');
            ctx.fillStyle = on > 0 ? C.lemon : C.ink3; ctx.fillRect(x, 320, 300, 80);
            text('ไตรมาส', x + 150, 374, F.t5(32), on > 0 ? C.ink : C.grey2, 'center');
            text(m, x + 150, 540, F.t7(96), on > 0 ? C.white : C.grey2, 'center');
            if (on > 0) tick(x + 150, 610, on, 26);
          });
          rise(c.cal + .3, t, () => text('เช็ก 4 สัญญาณ ทุกครั้งที่ประกาศผลประกอบการ', 960, 740, F.t7(44), C.gold, 'center'));
        } },
        { t0: c.most - .1, draw: t => {
          studioBg(t);
          text('ข้อสำคัญที่สุด: ใส่เงินเท่าที่รับไหว', 200, 220, F.t7(56), C.white);
          // a pile of savings with a TSLA slice; the slice halves when the voice says "ร่วงลงครึ่งหนึ่ง"
          const x = 260, y = 320, w = 1000, h = 160;
          rise(c.most + .3, t, () => { ctx.fillStyle = C.paper; ctx.fillRect(x, y, w, h); text('เงินออมทั้งหมด', x + 30, y + 100, F.t7(48), C.ink); });
          rise(c.fit, t, () => { const half = eo(seg(t, c.half, c.half + .6)); const sw = 260 * (1 - .5 * half);
            ctx.fillStyle = C.lemon; ctx.fillRect(x + w - 260, y, sw, h); text('TSLA', x + w - 260 + sw / 2, y + 104, F.b8(60), C.ink, 'center');
            if (half > 0) { ctx.strokeStyle = C.orange; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.strokeRect(x + w - 260 + sw, y, 260 - sw, h); ctx.setLineDash([]); tri(x + w + 70, y + 76, 56, -1, C.orange); text('ร่วงครึ่งหนึ่ง', x + w + 120, y + 100, F.t7(48), C.orange); } });
          rise(c.ask, t, () => { card(260, 560, 1460, 200, C.orange); text('ถ้าหุ้นร่วงครึ่งหนึ่ง แล้วนอนไม่หลับ', 320, 650, F.t7(52), C.white); });
          rise(c.much, t, () => text('= ใส่เงินมากเกินไป', 320, 725, F.t7(46), C.orange));
        } },
      ],
    };
  },
};
