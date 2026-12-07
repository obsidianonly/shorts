// Chapters 1–3: why Latin America; MercadoLibre's two engines; MercadoLibre's strengths, weaknesses and drivers.
// A chapter returns its prints [{ t0, pal, name, draw(t) }]; K(say) resolves the spoken phrases in narration order.
import {
  S, W, PAPER, TAU, put, pulls, inkNow, stamp, sky, sun, hills, band, ticket, stat, chip, header, logo, on, pickInk,
  Rect, Circ, Ring, Poly, RRect, Union, Knock, Arc, Wedge, Arrow, Txt, measure, fitSize,
  person, bank, phone, appGrid, coin, card, warehouse, parcel, van, tower, dial, landShape, proj, CITY,
  clamp, lerp, hash, seg, eo, ss,
} from './print.js';

// one palette per print run (sky1, sky2, far, mid, near, acc; ≤ 6 inks + an optional extra used by that run only)
export const PAL = {
  trop: { sky1: '#F7E1B5', sky2: '#F4A259', far: '#3FA89A', mid: '#1F6F78', near: '#1B2B3A', acc: '#E94F37' },
  storm: { sky1: '#DCE0E4', sky2: '#8E9AAF', far: '#5B6C8F', mid: '#3A4766', near: '#1C2233', acc: '#F0533A' },
  meli: { sky1: '#FFF4C2', sky2: '#FFE14D', far: '#7FA8F0', mid: '#2F57C9', near: '#142155', acc: '#FF6A3D', mp: '#22B3E6' },
  meliS: { sky1: '#EFE4CC', sky2: '#E7A43A', far: '#8A97B3', mid: '#3B4C79', near: '#1A1F36', acc: '#EE4B3B', good: '#2E9E6A' },
  nu: { sky1: '#F3E8FA', sky2: '#D2A8F0', far: '#A15FE0', mid: '#820AD1', near: '#2B0B47', acc: '#FFC542', mint: '#3DD9A4' },
  nuS: { sky1: '#E8E0EC', sky2: '#A38DB5', far: '#6E5A86', mid: '#4A2E6A', near: '#1E0F2E', acc: '#FF5A4E', mint: '#3DD9A4' },
  dlo: { sky1: '#E5F2EF', sky2: '#86D0C0', far: '#3F9E9B', mid: '#1D5D77', near: '#0F2A3A', acc: '#FF8A3D' },
  dloS: { sky1: '#E9E2D6', sky2: '#C69C72', far: '#7E8A8C', mid: '#3D4D5C', near: '#1A1E26', acc: '#FF8A3D', red: '#E8553D' },
  wall: { sky1: '#F4ECDA', sky2: '#E6D7B8', far: '#B9AE98', mid: '#5B5F6E', near: '#22252E', acc: '#E8553D' },
};
export const BIL = 'พันล้านดอลลาร์', MIL = 'ล้านดอลลาร์';
export const P = (t0, pal, name, draw) => ({ t0, pal, name, draw });
export const pre = t0 => t0 - 1.4;
// hold(say, ...last): a print sweeps in when its subject is spoken, but not before the previous print's last item has
// been on screen for 2 s (STYLE §4 reading rule)
export const hold = (say, ...last) => Math.max(say, ...last.map(x => x + 2));        // layers of a print swept in at t0 are already printed behind the blade

// ---------- shared pieces ----------
const MAP = { x0: 40, y0: 0, k: 10.4 };
function mapPrint(tb, o = {}) {
  const c = S.pal;
  sky(tb, c.sky1, c.sky2, 0, 430, { blade: o.blade });
  sun(tb + .45, 1790, 130, 64, c.acc, c.acc, 2);
  const land = landShape(MAP);
  put({ ...land, path: land.path }, c.far, tb + .6, { dir: 'down', dur: .7, reg: [9, 8] });
  put(land, c.mid, tb + .75, { dir: 'down', dur: .8, blade: o.blade });
  const dots = ['mexico', 'saopaulo', 'buenosaires'].map(k => { const [x, y] = proj(MAP, ...CITY[k]); return Circ(x, y, 9); });
  put(Union(dots), c.sky1, tb + 1.4, { dur: .25 });
}
// a stamp: a ring + one to three lines of text (the first line small)
export function ringStamp(t0, cx, cy, r, lines, col, o = {}) {
  return stamp(t0, cx, cy, (k, slip) => {
    const ink = slip || col, fg = o.fg || on(col, [PAPER, S.pal.near]);
    inkNow(Circ(cx, cy, r), ink);
    if (slip) return;
    inkNow(Ring(cx, cy, r - 22, r - 14), fg);
    const [a, b, d] = lines;
    if (a) inkNow(Txt(a, cx, cy - r * (o.y1 ?? .32), { size: o.s1 || 34, w: 500, align: 'center' }), fg);
    if (b) inkNow(Txt(b, cx, cy + r * (o.y2 ?? .2), { size: o.s2 || 96, w: 700, align: 'center' }), fg);
    if (d) inkNow(Txt(d, cx, cy + r * .52, { size: o.s3 || 28, w: 500, align: 'center' }), fg);
  }, o);
}
// a rectangular stamp with text lines [[text, size, weight], ...]
export function boxStamp(t0, cx, cy, lines, col, o = {}) {
  const pad = o.pad ?? 22, L = lines.map(([s, sz, w]) => ({ s, sz, w: w || 700 }));
  const wd = Math.max(o.minW || 0, ...L.map(l => measure(l.s, l.sz, l.w))) + pad * 2, ht = L.reduce((a, l) => a + l.sz * 1.25, 0) + pad * 1.2;
  return stamp(t0, cx, cy, (k, slip) => {
    inkNow(Rect(cx - wd / 2, cy - ht / 2, wd, ht), slip || col);
    if (slip) return;
    const fg = o.fg || on(col, [PAPER, S.pal.near]);
    if (o.frame !== false) inkNow(Knock(Rect(cx - wd / 2 + 8, cy - ht / 2 + 8, wd - 16, ht - 16), Rect(cx - wd / 2 + 13, cy - ht / 2 + 13, wd - 26, ht - 26)), fg);
    let y = cy - ht / 2 + pad * .6;
    for (const l of L) { y += l.sz * 1.02; inkNow(Txt(l.s, cx, y, { size: l.sz, w: l.w, align: 'center' }), fg); y += l.sz * .23; }
  }, { rot: o.rot ?? -.04, ...o });
}
// a vertical bar pulled upward (growth), value on top, label below the baseline
export function vbar(t0, x, base, w, h, col, o = {}) {
  put(Rect(x, base - h, w, h), col, t0, { dir: 'up', dur: o.dur ?? .7, blade: o.blade ?? .8 });
  if (o.value) put(Txt(o.value, x + w / 2, base - h - 22, { size: o.vs || 84, w: 700, align: 'center' }), o.vc || S.pal.near, t0 + (o.dur ?? .7) * .8);
}
export function ground(tb, y, col) { put(Rect(-40, y, W + 80, 1200 - y), col || S.pal.near, tb, { dir: 'right', dur: .5 }); }
// a small four-tooth gear-like "engine" icon (a cog drawn as a ring with teeth)
function cog(x, y, r, n = 8) {
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, rr = i % 2 ? r : r * 1.22; pts.push([x + Math.cos(a - .1) * rr, y + Math.sin(a - .1) * rr], [x + Math.cos(a + .1) * rr, y + Math.sin(a + .1) * rr]); }
  return Knock(Poly(pts), Circ(x, y, r * .45));
}
export function lightning(x0, y0, x1, y1, w = 16) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  return Poly([[x0, y0], [mx + nx * 26 - dx * .06, my + ny * 26 - dy * .06], [mx + nx * 6, my + ny * 6], [x1, y1], [mx - nx * 26 + dx * .06, my - ny * 26 + dy * .06], [mx - nx * 6, my - ny * 6]]);
}

// ======================================================================================================
// Chapter 1: why Latin America
// ======================================================================================================
export function CH1({ K, N }) {
  const k = {};
  k.bank = K('เคยเข้าไม่ถึงธนาคาร'); k.acct = K('เปิดบัญชียาก'); k.credit = K('ขอบัตรเครดิตยาก'); k.fee = K('ค่าธรรมเนียมแพง');
  k.phone = K('พอสมาร์ตโฟนมาถึง'); k.app = K('บริษัทที่เกิดบนแอป'); k.pp = K('พร้อมเพย์');
  k.pix0 = K('บราซิลเองก็มีระบบโอนเงิน'); k.pix = K('Pix'); k.main = K('วิธีจ่ายเงินหลัก');
  k.risk = K('แต่สนามนี้ก็มีความเสี่ยง'); k.fx = K('ค่าเงินที่เหวี่ยงแรง'); k.inf = K('เงินเฟ้อ'); k.rate = K('ดอกเบี้ยที่สูงมาก');
  k.jun = K('เดือนมิถุนายน 2025'); k.selic = K('Selic'); k.since = K('สูงสุดตั้งแต่ปี 2006');
  k.cur = K('อีกเรื่องที่ต้องเข้าใจ'); k.usd = K('เป็นดอลลาร์'); k.brl = K('เงินเรียลบราซิล'); k.mxn = K('เปโซเม็กซิโก'); k.ars = K('เปโซอาร์เจนตินา');
  k.weak = K('ถ้าค่าเงินท้องถิ่นอ่อนลง'); k.slow = K('ดูโตช้าลง');
  k.meli = K('ตัวอย่างชัดๆ'); k.b39 = K('รายได้โต 39%'); k.b52 = K('ถ้าตัดผลของค่าเงินออก');
  k.three = K('สามบริษัทที่เราจะดู'); k.tM = K('MercadoLibre คือร้านค้า'); k.tN = K('Nu คือธนาคาร'); k.tD = K('dLocal คือท่อส่งเงิน');
  const [sx, sy] = proj(MAP, ...CITY.saopaulo), [bx, by] = proj(MAP, ...CITY.brasilia);
  return [
    P(0, PAL.trop, 'map: the unbanked', t => {
      mapPrint(.05, { blade: 1 });
      header(1.3, 'ละตินอเมริกา', 1000, 178, { size: 84 });
      const c = S.pal;
      pulls(bank(1150, 600, 100, c), k.bank, .12);
      stamp(k.bank + .7, 1150, 470, (q, slip) => { const col = slip || c.acc; inkNow(Union([Poly([[1040, 345], [1072, 330], [1262, 595], [1230, 610]]), Poly([[1230, 330], [1262, 345], [1072, 610], [1040, 595]])]), col); });
      chip(k.bank + .9, 'เข้าไม่ถึงธนาคาร', 1150, 640, { align: 'center', bg: c.acc, size: 34, w: 700 });
      chip(k.acct, 'เปิดบัญชียาก', 1370, 300, { bg: c.near, size: 34 });
      chip(k.credit, 'ขอบัตรเครดิตยาก', 1370, 390, { bg: c.near, size: 34 });
      chip(k.fee, 'ค่าธรรมเนียมแพง', 1370, 480, { bg: c.near, size: 34 });
    }),
    P(k.phone, PAL.trop, 'map: the phone and Pix', t => {
      const c = S.pal, tb = pre(k.phone);
      mapPrint(tb);
      header(tb + .9, 'ละตินอเมริกา', 1000, 178, { size: 84 });
      pulls([...phone(1040, 250, 230, 440, c), ...appGrid(1068, 300, 174, 300, 3, 4, c.mid)], k.phone, .15);
      put(Arrow(1290, 640, 1290, 300, 30, 60), c.acc, k.phone + .7, { dir: 'up', dur: .5 });
      chip(k.app, ['เกิดบนแอป', 'ข้ามขั้นได้ทันที'], 1350, 250, { bg: c.near, size: 34 });
      chip(k.pp, 'เหมือนคนไทยใช้พร้อมเพย์', 1350, 400, { bg: c.far, size: 30, fg: c.near });
      // Pix over Brazil: two phones and a bolt between them
      pulls([...phone(sx - 60, sy - 40, 56, 96, c, { screen: c.sky1 }), ...phone(bx + 70, by - 150, 56, 96, c, { screen: c.sky1 })], k.pix0, .12);
      if (t > k.pix0 + .5) put(lightning(sx - 10, sy - 50, bx + 92, by - 46), c.acc, k.pix0 + .5, { dur: .25 });
      put(Rect(1340, 530, 550, 150), c.near, k.pix, { dur: .35 });
      put(Txt('Pix', 1366, 640, { size: 100, w: 700 }), c.acc, k.pix + .15);
      put(Txt(['ระบบโอนเงินทันใจ', 'ของธนาคารกลางบราซิล'], 1545, 592, { size: 29, lh: 1.3 }), PAPER, k.pix + .3);
      boxStamp(k.main, 1610, 778, [['วิธีจ่ายเงินหลักของคนทั้งประเทศ', 32, 700]], c.acc, { rot: -.03 });
    }),
    P(k.risk, PAL.storm, 'storm re-ink: risks and Selic', t => {
      const c = S.pal, tb = pre(k.risk);
      mapPrint(tb);
      header(tb + .9, 'ความเสี่ยงเฉพาะตัว', 1000, 178, { size: 76 });
      let x = 1000; for (const [tt, s] of [[k.fx, 'ค่าเงินเหวี่ยงแรง'], [k.inf, 'เงินเฟ้อ'], [k.rate, 'ดอกเบี้ยสูงมาก']]) { const b = chip(tt, s, x, 236, { bg: c.near, size: 34 }); x += b[2] + 18; }
      chip(k.jun, 'มิถุนายน 2025', 1460, 420, { bg: c.mid, size: 34 });
      ringStamp(k.selic, 1240, 560, 170, ['Selic', N('ctx_selic_2025', 1), 'ดอกเบี้ยนโยบาย'], c.acc, { s1: 46, s2: 120, s3: 28 });
      chip(k.since, ['สูงสุด', 'ตั้งแต่ปี 2006'], 1460, 520, { bg: c.near, size: 40, w: 700 });
    }),
    P(k.cur, PAL.trop, 'currencies', t => {
      const c = S.pal, tb = pre(k.cur);
      sky(tb, c.sky1, c.sky2, 0, 380);
      hills(760, 50, 2).path && put(hills(760, 50, 2), c.far, tb + .3, { dir: 'right' });
      ground(tb + .4, 800, c.near);
      header(tb + .6, 'ซื้อเป็นดอลลาร์ แต่รายได้เป็นเงินท้องถิ่น', 60, 178, { size: 64 });
      // the dollar
      pulls(coin(400, 470, 190, c.acc, c.sky1), k.usd, .14);
      put(Txt('$', 400, 545, { size: 220, w: 700, align: 'center' }), c.sky1, k.usd + .3);
      chip(k.usd + .2, 'เราซื้อหุ้นเป็นดอลลาร์', 400, 680, { align: 'center', bg: c.near, size: 32 });
      // local currencies: shrink when the line says they weaken
      const shrink = 1 - .3 * seg(t, k.weak + .3, k.weak + 1.2);
      const coins = [[k.brl, 1100, 'R$', 'เรียลบราซิล', c.far], [k.mxn, 1400, 'MX$', 'เปโซเม็กซิโก', c.mid], [k.ars, 1700, 'AR$', 'เปโซอาร์เจนตินา', c.sky2]];
      for (const [tt, x, sym, lab, col] of coins) {
        const g = S.g; g.save(); g.translate(x, 500); g.scale(shrink, shrink); g.translate(-x, -500);
        pulls(coin(x, 500, 120, col, c.near), tt, .12);
        put(Txt(sym, x, 528, { size: sym.length > 2 ? 64 : 76, w: 700, align: 'center' }), on(col, [c.near, PAPER]), tt + .25);
        g.restore();
        put(Txt(lab, x, 680, { size: 30, w: 700, align: 'center' }), c.near, tt + .2);
      }
      put(Arrow(960, 470, 640, 470, 26, 64), c.acc, k.weak, { dir: 'left', dur: .45 });
      chip(k.slow, ['แปลงเป็นดอลลาร์', 'ตัวเลขดูโตช้าลง'], 800, 330, { align: 'center', bg: c.acc, size: 30, w: 700 });
    }),
    P(k.meli, PAL.trop, 'the re-ink: 39% → 52.4%', t => {
      const c = S.pal, tb = pre(k.meli);
      sky(tb, c.sky1, c.sky2, 0, 190, { n: 4 });
      ground(tb + .3, 760, c.near);
      logo(tb + .5, 'MELI', 70, 118, 96);
      header(tb + .6, ['รายได้ MercadoLibre', 'ปี 2025 โตเท่าไหร่?'], 210, 160, { size: 54 });
      const base = 760, sc = 9;
      vbar(k.b39, 560, base, 300, 39 * sc, c.mid, { value: N('meli_rev_2025', 1), vc: c.mid });
      put(Txt('นับเป็นดอลลาร์', 710, 820, { size: 34, w: 700, align: 'center' }), PAPER, k.b39 + .3);
      // the same bar re-inked in the local-currency ink, and taller
      if (t >= k.b52) put(Rect(1060, base - 39 * sc, 300, 39 * sc), c.mid, k.b52 - .01, { dur: .01 });
      vbar(k.b52 + .25, 1060, base, 300, parseFloat(N('meli_rev_2025', 5)) * sc, c.acc, { value: N('meli_rev_2025', 5), vc: c.acc, dur: .9, blade: 1 });
      put(Txt('ตัดผลค่าเงินออก', 1210, 820, { size: 34, w: 700, align: 'center' }), PAPER, k.b52 + .6);
      put(Txt(['ธุรกิจจริงโตเร็วกว่า', 'ที่เห็นในดอลลาร์'], 1440, 520, { size: 34, w: 700 }), c.near, k.b52 + 1.4);
    }),
    P(k.three, PAL.trop, 'three tickets', t => {
      const c = S.pal, tb = pre(k.three);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'สามบริษัท ทำหน้าที่คนละชั้น', 60, 170, { size: 64 });
      const T3 = [
        [k.tM, 75, 'MELI', 'MercadoLibre', ['ร้านค้า', '+ กระเป๋าเงิน'], PAL.meli],
        [k.tN, 690, 'NU', 'Nu', ['ธนาคาร', 'บนแอป'], PAL.nu],
        [k.tD, 1305, 'DLO', 'dLocal', ['ท่อส่งเงิน', 'ให้บริษัทระดับโลก'], PAL.dlo],
      ];
      for (const [tt, x, lg, name, role, pc] of T3) {
        ticket(tt, x, 220, 540, 620, 400, pc.near);
        logo(tt + .25, lg, x + 40, 250, 110, { pad: 10 });
        put(Txt(name, x + 40 + 110 * (IMGW[lg] || 1) + 30, 330, { size: 42, w: 700 }), PAPER, tt + .35);
        put(Txt(role[0], x + 40, 500, { size: 66, w: 700 }), pc.sky2, tt + .45);
        put(Txt(role[1], x + 40, 570, { size: role[1].length > 10 ? 40 : 52, w: 700 }), pc.sky2, tt + .55);
        icon3(lg, x, tt + .7, pc);
      }
    }),
  ];
}
const IMGW = { MELI: 1, NU: 1, DLO: 1 };
function icon3(lg, x, t0, pc) {
  const y = 780;
  if (lg === 'MELI') { pulls(parcel(x + 50, y, 90, { ...pc, band: pc.sky2, lit: pc.sky1 }), t0, .1); pulls(coin(x + 270, y - 50, 50, pc.sky2, pc.near), t0 + .3, .1); pulls(card(x + 360, y - 100, 140, 90, pc.mp, pc.sky2), t0 + .45, .1); }
  if (lg === 'NU') { pulls(card(x + 50, y - 130, 210, 130, pc.mid, pc.acc, pc.sky2), t0, .1); pulls(phone(x + 300, y - 170, 90, 170, { ...pc, near: pc.sky2 }, { screen: pc.mid }), t0 + .3, .1); }
  if (lg === 'DLO') { put(Union([Rect(x + 40, y - 70, 460, 34), Rect(x + 130, y - 130, 34, 130), Rect(x + 300, y - 130, 34, 130), Rect(x + 420, y - 130, 34, 130)]), pc.sky2, t0, { dur: .4 }); put(Union([Rect(x + 120, y - 140, 54, 22), Rect(x + 290, y - 140, 54, 22), Rect(x + 410, y - 140, 54, 22)]), pc.acc, t0 + .2); }
}

// ======================================================================================================
// Chapter 2: MercadoLibre, the shop that became a bank
// ======================================================================================================
function engines(t, k, N, showB) {
  const c = S.pal;
  // engine 1: commerce
  put(Rect(-40, 190, W + 80, 260), c.sky2, k.e1b, { dir: 'right', dur: .5, blade: k.e1b > 1 ? 1 : 0 });
  put(cog(200, 320, 78), c.near, k.e1b + .2, { dur: .35 });
  put(Txt('เครื่องยนต์ที่ 1 · ฝั่งค้าขาย', 340, 262, { size: 38, w: 700 }), c.near, k.e1);
  put(Txt(N('meli_segments_2025', 0), 340, 400, { size: 120, w: 700 }), c.near, k.e1v);
  const w1 = measure(N('meli_segments_2025', 0), 120, 700);
  put(Txt(BIL, 340 + w1 + 18, 400, { size: 32 }), c.near, k.e1v + .2);
  chip(k.e1g, 'โต ' + N('meli_segments_2025', 1), 340 + w1 + 18, 300, { bg: c.acc, size: 36, w: 700 });
  if (!showB) {
    put(Txt('รายได้มาจาก', 960, 520, { size: 40, w: 700, align: 'center' }), c.near, k.fee1 - .3);
    // a shop with an awning
    const sx = 360, gy = 780;
    put(Rect(sx - 150, gy - 170, 300, 170), c.mid, k.fee1, { dir: 'up' });
    const aw = []; for (let i = 0; i < 6; i++) aw.push(Poly([[sx - 170 + i * 57, gy - 230], [sx - 170 + (i + 1) * 57, gy - 230], [sx - 170 + i * 57 + 28, gy - 170]]));
    put(Rect(sx - 170, gy - 260, 340, 32), c.acc, k.fee1 + .15); put(Union(aw), c.acc, k.fee1 + .2);
    put(Rect(sx - 40, gy - 120, 80, 120), c.near, k.fee1 + .3);
    put(Txt('ค่าธรรมเนียมจากร้านค้า', sx, gy + 52, { size: 34, w: 700, align: 'center' }), c.near, k.fee1 + .35);
    pulls(van(960 - 140, gy, 110, c, c.sky2), k.fee2, .12);
    put(Txt('ค่าส่งของ', 960, gy + 52, { size: 34, w: 700, align: 'center' }), c.near, k.fee2 + .3);
    // a billboard on two legs
    const bx = 1560;
    put(Union([Rect(bx - 110, gy - 120, 22, 120), Rect(bx + 88, gy - 120, 22, 120)]), c.near, k.fee3);
    put(Rect(bx - 170, gy - 300, 340, 190), c.mp, k.fee3 + .1);
    put(Txt('AD', bx, gy - 165, { size: 92, w: 700, align: 'center' }), c.near, k.fee3 + .25);
    put(Txt('ค่าโฆษณา', bx, gy + 52, { size: 34, w: 700, align: 'center' }), c.near, k.fee3 + .3);
    return;
  }
  chip(k.fee1, 'ค่าธรรมเนียมจากร้านค้า', 1200, 212, { bg: c.near, size: 30 });
  chip(k.fee2, 'ค่าส่งของ', 1200, 284, { bg: c.near, size: 30 });
  chip(k.fee3, 'ค่าโฆษณา', 1200, 356, { bg: c.near, size: 30 });
  put(Rect(-40, 480, W + 80, 260), c.mp, k.e2, { dir: 'right', dur: .5, blade: 1 });
  pulls(phone(165, 520, 100, 180, { ...c, near: c.near }, { screen: c.sky1 }), k.e2 + .2, .1);
  put(Txt('เครื่องยนต์ที่ 2 · Mercado Pago (การเงิน)', 340, 552, { size: 38, w: 700 }), c.near, k.e2 + .3);
  put(Txt(N('meli_segments_2025', 2), 340, 690, { size: 120, w: 700 }), c.near, k.e2v);
  const w2 = measure(N('meli_segments_2025', 2), 120, 700);
  put(Txt(BIL, 340 + w2 + 18, 690, { size: 32 }), c.near, k.e2v + .2);
  chip(k.e2g, 'โต ' + N('meli_segments_2025', 3), 340 + w2 + 18, 590, { bg: c.acc, size: 36, w: 700 });
  boxStamp(k.fast, 1480, 610, [['เร็วกว่าฝั่งค้าขาย', 46, 700]], c.near, { rot: -.05 });
  put(hills(830, 30, 3), c.far, k.e1b + .4);
}
export function CH2({ K, N }) {
  const k = {};
  k.found = K('ก่อตั้งในอาร์เจนตินา'); k.big = K('ร้านค้าออนไลน์ที่ใหญ่ที่สุด');
  k.rev = K('บริษัทมีรายได้'); k.two = K('เครื่องยนต์สองตัว');
  k.e1 = K('เครื่องยนต์แรกคือฝั่งค้าขาย'); k.e1v = K('รายได้ 16.3'); k.e1g = K('โต 34%'); k.fee1 = K('ค่าธรรมเนียมที่เก็บ'); k.fee2 = K('ค่าส่งของ'); k.fee3 = K('ค่าโฆษณา');
  k.scale = K('ในปีนั้นมีผู้ซื้อ'); k.gmv = K('มูลค่าสินค้าที่ขาย'); k.items = K('ขายของไปถึง');
  k.log = K('อาวุธลับคือระบบขนส่ง'); k.dc = K('เปิดศูนย์กระจายสินค้าใหม่'); k.fast48 = K('ส่งด่วน');
  k.e2 = K('เครื่องยนต์ที่สองคือ Mercado Pago'); k.e2v = K('รายได้ 12.6'); k.e2g = K('โต 46%'); k.fast = K('เร็วกว่าฝั่งค้าขาย');
  k.mp0 = K('Mercado Pago เริ่มจาก'); k.s1 = K('ระบบจ่ายเงินบนเว็บ'); k.s2 = K('กระเป๋าเงิน'); k.s3 = K('บัญชีเงินฝาก'); k.s4 = K('เครื่องรับบัตร'); k.s5 = K('และสินเชื่อ');
  k.tpv = K('เงินที่จ่ายผ่าน Mercado Pago'); k.mau = K('ผู้ใช้งานรายเดือน');
  k.cr = K('ส่วนที่โตแรงที่สุดคือสินเชื่อ'); k.crv = K('พอร์ตสินเชื่อโต 90%'); k.hist = K('เพราะบริษัทเห็นประวัติ'); k.who = K('ใครควรได้เงินกู้');
  k.fly = K('สองเครื่องยนต์นี้หมุนเสริมกัน'); k.f1 = K('คนซื้อของมากขึ้น'); k.f2 = K('จ่ายผ่าน Mercado Pago มากขึ้น'); k.f3 = K('ข้อมูลมากขึ้น'); k.f4 = K('และเงินกู้ก็วนกลับ');
  k.e1b = 0;   // the engine-1 band is printed when its print is swept in
  return [
    P(0, PAL.meli, 'warehouse', t => {
      const c = S.pal;
      sky(.05, c.sky1, c.sky2, 0, 460, { blade: 1 });
      put(Circ(560, 330, 250), c.sky2, .4, { dur: .4 });
      hills(720, 40, 5) && put(hills(720, 40, 5), c.far, .6);
      pulls(warehouse(150, 700, 820, 360, c), .8, .14);
      ground(1.3, 700, c.near);
      logo(1.4, 'MELI', 500, 400, 110);
      put(Txt('MercadoLibre', 1080, 190, { size: 92, w: 700, track: 2 }), c.near, 1.5);
      chip(k.found, ['ก่อตั้งปี 1999', 'ในอาร์เจนตินา'], 1090, 250, { bg: c.mid, size: 36 });
      boxStamp(k.big, 1460, 520, [['ร้านค้าออนไลน์ใหญ่สุด', 44, 700], ['ของละตินอเมริกา', 36, 500]], c.acc, { rot: -.05 });
      band(k.rev - .2, 700, 180);
      stat(k.rev, 120, 738, 'รายได้ปี 2025', N('meli_rev_2025', 0), BIL, { vs: 100 });
      put(cog(1180, 790, 44), c.sky2, k.two, { dur: .3 }); put(cog(1310, 790, 44), c.mp, k.two + .18, { dur: .3 });
      put(Txt(['มาจาก', 'เครื่องยนต์สองตัว'], 1400, 776, { size: 32, w: 700 }), PAPER, k.two + .3);
    }),
    P(hold(k.e1, k.two), PAL.meli, 'engine 1', t => {
      const c = S.pal, t0 = hold(k.e1, k.two); sky(pre(t0), c.sky1, c.sky1, 0, 10);
      engines(t, { ...k, e1b: pre(t0) + .5, e1: Math.max(k.e1, t0) + .1 }, N, false);
    }),
    P(k.scale, PAL.meli, 'scale', t => {
      const c = S.pal, tb = pre(k.scale);
      sky(tb, c.sky1, c.sky2, 0, 400);
      header(tb + .5, 'ฝั่งค้าขาย ปี 2025', 60, 170, { size: 64 });
      // buyers: a crowd of people icons
      const crowd = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) crowd.push(person(120 + i * 64 + (j % 2) * 30, 420 + j * 95, 40));
      put(Union(crowd), c.mid, k.scale, { dur: .6, blade: .7 });
      // parcels piling up (one pull each, on subdivisions)
      const pile = [[1000, 640], [1130, 640], [1260, 640], [1390, 640], [1065, 520], [1195, 520], [1325, 520], [1130, 400], [1260, 400], [1195, 280]];
      pile.forEach(([x, y], i) => pulls(parcel(x, y, 110, { ...c, band: c.sky2, lit: c.sky1 }), k.items + i * .12, .03));
      ground(tb + .3, 690, c.near);
      band(tb + .3, 690, 190);
      stat(k.scale + .2, 100, 738, 'ผู้ซื้อเกิน', N('meli_scale_2025', 0), 'ล้านคน');
      stat(k.gmv, 640, 738, 'มูลค่าสินค้าที่ขายรวม', N('meli_scale_2025', 1), BIL);
      stat(k.items, 1340, 738, 'ขายของไปถึง', N('meli_scale_2025', 3), 'พันล้านชิ้น');
    }),
    P(k.log, PAL.meli, 'logistics', t => {
      const c = S.pal, tb = pre(k.log);
      sky(tb, c.sky1, c.sky2, 0, 380);
      header(tb + .5, 'อาวุธลับ: ขนส่งของตัวเอง', 60, 170, { size: 64 });
      put(hills(560, 60, 8, -60, 1300), c.far, tb + .4);
      put(Rect(-40, 560, 1340, 340), c.mid, tb + .5, { dir: 'down' });
      put(Rect(-40, 640, 1340, 90), c.near, tb + .6);
      for (let i = 0; i < 11; i++) put(Rect(20 + i * 120, 678, 60, 12), c.sky2, tb + .7 + i * .03, { dur: .2 });
      // 16 new fulfilment centres stamped one by one
      for (let i = 0; i < 16; i++) { const x = 70 + (i % 8) * 145, y = i < 8 ? 360 : 500; stamp(k.dc + .1 + i * .11, x + 50, y - 30, (q, slip) => { if (slip) return; for (const [sh, col] of warehouse(x, y, 100, 70, c)) inkNow(sh, col); }, { slip: false, from: .6 }); }
      // the van drives along the road (loops)
      const vx = -260 + ((t - tb) * 260) % 1700;
      const g = S.g; g.save(); g.beginPath(); g.rect(-40, 0, 1330, 1080); g.clip();
      for (const [sh, col] of van(vx, 650, 70, c, c.sky2)) inkNow(sh, col);
      g.restore();
      ticket(tb + .3, 1330, 130, 540, 720, 470);
      stat(k.dc, 1380, 200, 'ศูนย์กระจายสินค้าใหม่', N('meli_logistics_2025', 0), 'แห่ง', { vs: 110 });
      const fx = 1470, fy = 640;
      put(Circ(fx, fy, 92), c.mid, k.fast48, { dur: .3 });
      put(Wedge(fx, fy, 92, -Math.PI / 2, -Math.PI / 2 + TAU * .75), c.acc, k.fast48 + .2, { dur: .5 });
      put(Txt(N('meli_logistics_2025', 1), 1590, 630, { size: 92, w: 700 }), c.acc, k.fast48 + .4);
      put(Txt(['ของที่ส่งด่วน ถึงมือลูกค้า', 'ภายใน ' + N('meli_logistics_2025', 2) + ' ชั่วโมง'], 1380, 780, { size: 32, w: 700, lh: 1.25 }), PAPER, k.fast48 + .7);
    }),
    P(k.e2, PAL.meli, 'engine 2', t => {
      const c = S.pal, tb = pre(k.e2); sky(tb, c.sky1, c.sky1, 0, 10);
      engines(t, { ...k, e1b: tb + .3, e1: tb + .5, e1v: tb + .55, e1g: tb + .6, fee1: tb + .65, fee2: tb + .7, fee3: tb + .75 }, N, true);
    }),
    P(hold(k.mp0, k.fast), PAL.meli, 'Mercado Pago steps', t => {
      const c = S.pal, tb = pre(hold(k.mp0, k.fast));
      sky(tb, c.sky1, c.mp, 0, 440);
      put(Txt('Mercado Pago', 60, 175, { size: 80, w: 700, track: 2 }), c.near, tb + .5);
      put(Txt('เริ่มจากจ่ายเงิน แล้วขยายทีละขั้น', 66, 240, { size: 34, w: 500 }), c.near, tb + .7);
      const steps = [[k.s1, 'จ่ายเงินบนเว็บ'], [k.s2, 'กระเป๋าเงิน'], [k.s3, 'บัญชีเงินฝาก'], [k.s4, 'เครื่องรับบัตร'], [k.s5, 'สินเชื่อ']];
      steps.forEach(([tt, s], i) => {
        const x = 90 + i * 350, top = 590 - i * 78, last = i === 4;
        put(Rect(x, top, 320, 700 - top), last ? c.acc : [c.far, c.mid, c.far, c.mid][i], tt, { dir: 'up', dur: .4 });
        put(Txt(s, x + 160, top - 22, { size: 38, w: 700, align: 'center' }), c.near, tt + .2);
        put(Txt(String(i + 1), x + 160, top + 62, { size: 50, w: 700, align: 'center' }), last ? c.near : PAPER, tt + .25);
      });
      band(k.tpv - .2, 690, 190);
      stat(k.tpv, 100, 738, 'เงินที่จ่ายผ่าน Mercado Pago ทั้งปี', N('meli_scale_2025', 4), BIL, { vc: c.mp });
      stat(k.mau, 1160, 738, 'ผู้ใช้งานรายเดือนเกือบ', N('meli_fintech_2025', 0), 'ล้านคน', { vc: c.mp });
    }),
    P(k.cr, PAL.meli, 'credit', t => {
      const c = S.pal, tb = pre(k.cr);
      sky(tb, c.sky1, c.sky2, 0, 400);
      header(tb + .5, 'ส่วนที่โตแรงที่สุด: สินเชื่อ', 60, 170, { size: 64 });
      ground(tb + .3, 760, c.near);
      put(Arrow(300, 755, 300, 240, 240, 380), c.acc, k.crv, { dir: 'up', dur: .7, blade: 1 });
      put(Txt('โต ' + N('meli_fintech_2025', 4), 300, 640, { size: 58, w: 700, align: 'center' }), c.near, k.crv + .6);
      ticket(tb + .4, 1330, 220, 520, 470, 326);
      put(Txt('พอร์ตสินเชื่อ', 1370, 292, { size: 40, w: 700 }), PAPER, k.cr + .2);
      put(Txt(N('meli_fintech_2025', 3), 1366, 490, { size: 140, w: 700 }), c.acc, k.crv + .3);
      put(Txt(BIL, 1374, 560, { size: 34 }), PAPER, k.crv + .5);
      chip(k.crv + .7, 'โต ' + N('meli_fintech_2025', 4), 1370, 590, { bg: c.acc, size: 36, w: 700, fg: c.near });
      // receipts → magnifier → borrower
      const rc = []; for (let i = 0; i < 3; i++) rc.push(Knock(Rect(620 + i * 60, 330 + i * 40, 150, 200), [Rect(645 + i * 60, 370 + i * 40, 100, 10), Rect(645 + i * 60, 400 + i * 40, 80, 10), Rect(645 + i * 60, 430 + i * 40, 100, 10)]));
      rc.forEach((r, i) => put(r, c.far, k.hist + i * .12, { dur: .3 }));
      put(Union([Ring(1000, 470, 60, 82), Poly([[1050, 530], [1068, 512], [1150, 594], [1132, 612]])]), c.near, k.hist + .5, { dur: .35 });
      put(Txt('ประวัติการซื้อขาย', 760, 640, { size: 34, w: 700, align: 'center' }), c.near, k.hist + .3);
      put(person(1210, 560, 70), c.mid, k.who, { dur: .3 });
      boxStamp(k.who + .3, 1060, 700, [['ใครควรได้เงินกู้', 36, 700]], c.mp, { rot: -.04 });
    }),
    P(k.fly, PAL.meli, 'flywheel', t => {
      const c = S.pal, tb = pre(k.fly);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .5, 'สองเครื่องยนต์ หมุนเสริมกัน', 60, 170, { size: 60 });
      const cx = 960, cy = 500, R = 250;
      // the loop: dashed route stamped segment by segment, then it turns
      const spin = Math.max(0, t - k.f4 - .5) * .5, n = 28;
      for (let i = 0; i < n; i++) { const a0 = i / n * TAU - Math.PI / 2 + spin, a1 = a0 + TAU / n * .62; put(Arc(cx, cy, R - 12, R + 12, a0, a1), c.mid, k.fly + .2 + i * .05, { dur: .12 }); }
      put(Circ(cx, cy, 120), PAPER, k.fly + .3, { dur: .3 });
      logo(k.fly + .5, 'MELI', cx - 70, cy - 70, 140, { plate: false });
      const nodes = [[k.f1, cx, cy - R - 30, ['คนซื้อของมากขึ้น'], c.sky2, 'center'], [k.f2, cx + R + 40, cy - 40, ['จ่ายผ่าน', 'Mercado Pago มากขึ้น'], c.mp, 'left'], [k.f3, cx, cy + R - 30, ['ข้อมูลมากขึ้น', 'ปล่อยกู้แม่นขึ้น'], c.far, 'center'], [k.f4, cx - R - 40, cy - 40, ['เงินกู้วนกลับมา', 'เป็นยอดซื้อ'], c.acc, 'right']];
      for (const [tt, x, y, s, col, al] of nodes) chip(tt, s, x, y, { align: al, bg: col, size: 38, w: 700, fg: on(col, [c.near, PAPER]), tc: true });
    }),
  ];
}

// ======================================================================================================
// Chapter 3: MercadoLibre strengths, weaknesses, drivers
// ======================================================================================================
export function CH3({ K, N }) {
  const k = {};
  k.s1 = K('จุดแข็งข้อแรกคือขนาด'); k.house = K('ร้านค้า ขนส่ง และการเงิน'); k.rival = K('คู่แข่งที่จะสร้าง');
  k.s2 = K('ข้อสองคือรายได้กระจาย'); k.s3 = K('ข้อสามคือคุณภาพหนี้'); k.npl = K('ลดลงเหลือ');
  k.weak = K('ส่วนจุดอ่อนคือการแข่งขัน'); k.shp = K('Shopee'); k.temu = K('Temu'); k.amz = K('Amazon'); k.brmx = K('โดยเฉพาะในบราซิล');
  k.ship = K('ลดเกณฑ์ส่งฟรี'); k.r79 = K('จาก 79 เรียล'); k.r19 = K('เหลือแค่ 19 เรียล'); k.up = K('ยอดขายโตขึ้น'); k.down = K('แต่ค่าส่งก็กินกำไร');
  k.op = K('เห็นได้จากกำไรจากการดำเนินงาน'); k.op32 = K('ไปอยู่ที่ 3.2'); k.rev = K('ขณะที่รายได้โต');
  k.cr = K('อีกความเสี่ยงคือสินเชื่อ'); k.econ = K('ถ้าเศรษฐกิจแย่ลง'); k.npl2 = K('หนี้เสียอาจพุ่ง');
  k.lead = K('บริษัทเพิ่งเปลี่ยนผู้นำ'); k.mg = K('ผู้ก่อตั้ง Marcos Galperin'); k.chair = K('ประธานบริหาร'); k.ceo = K('ส่งไม้ซีอีโอ');
  k.sum = K('สรุปแล้ว หุ้น MercadoLibre'); k.d1 = K('อัตรากำไรจะฟื้น'); k.d2 = K('หนี้เสียคุมได้ไหม'); k.d3 = K('รักษาส่วนแบ่งตลาด');
  return [
    P(0, PAL.meli, 'strengths', t => {
      const c = S.pal;
      sky(.05, c.sky1, c.sky2, 0, 400, { blade: 1 });
      header(.8, 'จุดแข็ง', 60, 170, { size: 76 });
      // one house, three rooms
      put(Poly([[90, 330], [500, 190], [910, 330]]), c.near, k.house, { dir: 'down', dur: .4 });
      put(Rect(120, 330, 760, 330), c.mid, k.house + .15, { dir: 'down', dur: .4 });
      const rooms = [[290, 'ร้านค้า'], [500, 'ขนส่ง'], [710, 'การเงิน']];
      rooms.forEach(([x, s], i) => {
        const tt = k.house + .4 + i * .35;
        put(Rect(x - 90, 370, 180, 230), c.sky1, tt, { dur: .25 });
        if (i === 0) pulls(parcel(x - 55, 540, 85, { ...c, band: c.sky2, lit: c.sky1 }), tt + .1, .06);
        if (i === 1) pulls(van(x - 85, 540, 60, c, c.sky2), tt + .1, .06);
        if (i === 2) pulls(coin(x, 470, 62, c.sky2, c.near), tt + .1, .06);
        put(Txt(s, x, 590, { size: 34, w: 700, align: 'center' }), c.near, tt + .2);
      });
      ground(.5, 660, c.near);
      put(Txt(['คู่แข่งที่จะสร้างใหม่', 'ต้องใช้เงินและเวลามหาศาล'], 120, 740, { size: 34, w: 700, lh: 1.3 }), PAPER, k.rival);
      const st = (tt, y, n, lines) => boxStamp(tt, 1470, y, [['จุดแข็ง ' + n, 30, 500], ...lines], c.mid, { rot: -.025 * n, fg: PAPER });
      st(k.s1, 260, 1, [['ขนาด: ครบในบ้านเดียว', 42, 700]]);
      st(k.s2, 470, 2, [['รายได้กระจายสองขา', 42, 700], ['ค้าขายชะลอ การเงินช่วยพยุง', 28, 500]]);
      // stamp 3 hits with its frame; the number and "record low" print into it when they are spoken
      const L3 = [['จุดแข็ง 3 · หนี้บัตรค้าง 15–90 วัน', 28, 500], [' ', 78, 700], [' ', 30, 700]];
      boxStamp(k.s3, 1470, 700, L3, c.acc, { rot: 0, fg: c.near, minW: 420 });
      const ht = L3.reduce((a, l) => a + l[1] * 1.25, 0) + 22 * 1.2; let y = 700 - ht / 2 + 22 * .6 + 28 * 1.25;
      put(Txt(N('meli_fintech_2025', 7), 1470, y + 78 * 1.02, { size: 78, w: 700, align: 'center' }), c.near, k.npl);
      put(Txt('ต่ำสุดเป็นประวัติการณ์', 1470, y + 78 * 1.25 + 30 * 1.02, { size: 30, w: 700, align: 'center' }), c.near, k.npl + .5);
    }),
    P(k.weak, PAL.meliS, 'storm: rivals', t => {
      const c = S.pal, tb = pre(k.weak);
      sky(tb, c.sky1, c.sky2, 0, 420);
      header(tb + .6, 'จุดอ่อน: คู่แข่งบุกหนัก', 60, 170, { size: 70 });
      ground(tb + .4, 760, c.near);
      const R3 = [[k.shp, 140, 'Shopee', 'bag'], [k.temu, 720, 'Temu', 'cart'], [k.amz, 1300, 'Amazon', 'box']];
      for (const [tt, x, name, kind] of R3) {
        put(Rect(x, 230, 480, 480), c.mid, tt, { dir: 'down', dur: .4, blade: .8 });
        put(Rect(x + 24, 254, 432, 330), c.far, tt + .12, { dir: 'down', dur: .35 });
        const cx = x + 240, cy = 430, ink = c.near;
        if (kind === 'bag') put(Union([Rect(cx - 100, cy - 60, 200, 170), Arc(cx, cy - 60, 40, 62, Math.PI, TAU)]), ink, tt + .25);
        if (kind === 'cart') put(Union([Poly([[cx - 140, cy - 90], [cx - 90, cy - 90], [cx - 60, cy + 40], [cx + 110, cy + 40], [cx + 140, cy - 50], [cx - 75, cy - 50], [cx - 80, cy - 72], [cx - 140, cy - 72]]), Circ(cx - 40, cy + 85, 26), Circ(cx + 90, cy + 85, 26)]), ink, tt + .25);
        if (kind === 'box') put(Union(parcel(cx - 90, cy + 100, 150, c).map(([s]) => s)), ink, tt + .25);
        put(Txt(name, cx, 670, { size: 60, w: 700, align: 'center', track: 2 }), PAPER, tt + .3);
      }
      chip(k.brmx, 'โดยเฉพาะในบราซิลและเม็กซิโก', 960, 790, { align: 'center', bg: c.acc, size: 36, w: 700, fg: c.near });
    }),
    P(k.ship, PAL.meliS, 'free shipping', t => {
      const c = S.pal, tb = pre(k.ship);
      sky(tb, c.sky1, c.sky2, 0, 380);
      header(tb + .6, 'ลดเกณฑ์ส่งฟรีในบราซิล (ปี 2025)', 60, 170, { size: 60 });
      ground(tb + .4, 780, c.near);
      // a price tag
      const tag = Knock(Poly([[160, 300], [820, 300], [820, 700], [160, 700], [80, 500]]), Circ(150, 500, 22));
      put(tag, c.sky2, k.ship, { dur: .45, blade: .8 });
      put(Txt('ส่งฟรีเมื่อซื้อครบ', 220, 380, { size: 40, w: 700 }), c.near, k.ship + .3);
      put(Txt(N('meli_free_shipping_2025', 0) + ' เรียล', 220, 520, { size: 110, w: 700 }), c.near, k.r79);
      put(Poly([[210, 500], [700, 440], [706, 470], [216, 530]]), c.acc, k.r19, { dur: .3 });
      ringStamp(k.r19 + .35, 700, 650, 130, ['เหลือแค่', N('meli_free_shipping_2025', 1), 'เรียล'], c.acc, { s1: 26, s2: 88, y1: .45, y2: .25 });
      put(Arrow(1080, 640, 1080, 300, 60, 110), c.good, k.up, { dir: 'up', dur: .45 });
      put(Txt('ยอดขายโตขึ้น', 1180, 450, { size: 44, w: 700 }), c.near, k.up + .3);
      put(Arrow(1500, 300, 1500, 640, 60, 110), c.acc, k.down, { dir: 'down', dur: .45 });
      put(Txt(['ค่าส่ง', 'กินกำไร'], 1600, 450, { size: 44, w: 700 }), c.near, k.down + .3);
      pulls(van(1260, 740, 70, c, c.far), k.down + .2, .08);
    }),
    P(k.op, PAL.meliS, 'margin squeeze', t => {
      const c = S.pal, tb = pre(k.op);
      sky(tb, c.sky1, c.sky2, 0, 300);
      header(tb + .6, 'กำไรโตช้ากว่ารายได้', 60, 170, { size: 66 });
      ground(tb + .4, 720, c.near);
      const sc = 9.5, base = 720;
      vbar(k.op + .2, 220, base, 300, parseFloat(N('meli_rev_2025', 4)) * sc, c.acc, { value: 'โต ' + N('meli_rev_2025', 4), vs: 64, vc: c.acc });
      put(Txt('กำไรจากการดำเนินงาน', 370, 790, { size: 32, w: 700, align: 'center' }), PAPER, k.op + .5);
      vbar(k.rev, 640, base, 300, parseFloat(N('meli_rev_2025', 1)) * sc, c.mid, { value: 'โต ' + N('meli_rev_2025', 1), vs: 64, vc: c.mid });
      put(Txt('รายได้', 790, 790, { size: 32, w: 700, align: 'center' }), PAPER, k.rev + .3);
      ticket(tb + .3, 1180, 250, 620, 420, 380);
      put(Txt(['กำไรจากการดำเนินงาน', 'ปี 2025'], 1230, 315, { size: 34, w: 700 }), PAPER, k.op + .3);
      put(Txt(N('meli_rev_2025', 2), 1230, 540, { size: 130, w: 700 }), c.acc, k.op32);
      put(Txt(BIL, 1236, 610, { size: 34 }), PAPER, k.op32 + .2);
    }),
    P(k.cr, PAL.meliS, 'credit risk', t => {
      const c = S.pal, tb = pre(k.cr);
      sky(tb, c.sky1, c.sky2, 0, 380);
      header(tb + .6, 'ความเสี่ยง: สินเชื่อโตเร็วมาก', 60, 170, { size: 64 });
      ground(tb + .4, 760, c.near);
      put(Txt('พอร์ตสินเชื่อ', 470, 820, { size: 36, w: 700, align: 'center' }), PAPER, k.cr + .4);
      for (let i = 0; i < 7; i++) put(Rect(140 + i * 110, 760 - 60 - i * 62, 90, 60 + i * 62), i > 4 ? c.acc : c.mid, k.cr + .2 + i * .12, { dir: 'up', dur: .3 });
      chip(k.econ, 'ถ้าเศรษฐกิจแย่ลง', 1050, 300, { bg: c.near, size: 40, w: 700 });
      boxStamp(k.npl2, 1340, 520, [['หนี้เสีย', 40, 500], ['อาจพุ่งเร็วพอกัน', 60, 700]], c.acc, { rot: -.06, fg: c.near });
    }),
    P(k.lead, PAL.meliS, 'new leader', t => {
      const c = S.pal, tb = pre(k.lead);
      sky(tb, c.sky1, c.sky2, 0, 380);
      header(tb + .6, 'เปลี่ยนผู้นำ', 60, 170, { size: 70 });
      ground(tb + .4, 700, c.near);
      put(person(460, 700, 190), c.mid, k.mg, { dir: 'up', dur: .45 });
      put(person(1300, 700, 190), c.far, k.ceo, { dir: 'up', dur: .45 });
      // the baton travels from the founder's hand to the new CEO's
      const bxp = lerp(600, 1160, ss(seg(t, k.ceo + .2, k.ceo + 1.4)));
      if (t > k.mg + .5) inkNow(Poly([[bxp - 70, 585], [bxp + 70, 555], [bxp + 76, 581], [bxp - 64, 611]]), c.acc);
      put(Txt('Marcos Galperin', 460, 770, { size: 40, w: 700, align: 'center' }), PAPER, k.mg + .2);
      chip(k.chair, ['ผู้ก่อตั้ง → ประธานบริหาร'], 460, 800, { align: 'center', bg: c.acc, size: 30, w: 700, fg: c.near });
      put(Txt('ซีอีโอคนใหม่', 1300, 770, { size: 40, w: 700, align: 'center' }), PAPER, k.ceo + .3);
      chip(k.ceo + .5, 'ตั้งแต่ต้นปี 2026', 1300, 800, { align: 'center', bg: c.sky2, size: 30, w: 700, fg: c.near });
    }),
    P(k.sum, PAL.meli, 'three dials', t => {
      const c = S.pal, tb = pre(k.sum);
      sky(tb, c.sky1, c.sky2, 0, 380);
      header(tb + .6, 'อะไรทำให้หุ้น MercadoLibre ขยับ', 60, 170, { size: 60 });
      ground(tb + .4, 760, c.near);
      const D = [[k.d1, 360, 'อัตรากำไร', 'จะฟื้นได้ไหม?'], [k.d2, 960, 'หนี้เสีย', 'คุมได้ไหม?'], [k.d3, 1560, 'ส่วนแบ่งตลาด', 'รักษาได้ไหม?']];
      D.forEach(([tt, x, a, b], i) => {
        const fr = .5 + .32 * Math.sin((t - tt) * 1.4 + i * 2) * seg(t, tt, tt + 1);
        if (t >= tt) { const q = clamp((t - tt) / .4); pulls(dial(x, 560, 210, fr * q, c, [c.acc, c.mp, c.sky2][i]).slice(0, q < 1 ? 1 : 3), tt, .1); }
        put(Txt(a, x, 650, { size: 46, w: 700, align: 'center' }), c.near, tt + .25);
        put(Txt(b, x, 730, { size: 36, w: 500, align: 'center' }), c.near, tt + .35);
      });
    }),
  ];
}
