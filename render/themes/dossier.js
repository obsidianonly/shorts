// Halftone Dossier look (lemo-opuscar style "halftone-dossier"), adapted to a vertical Thai Short:
// the whole film is paper (mottling, vignette, fold, dust), shading is halftone dots, case-file apparatus
// (case number, exhibits, mugshot, stamps, redaction), headlines with a misregistration shadow,
// a caption pill as the subtitle, dot-wipe transitions, stamp slams with shake and flash.
(function () {
  const TK = window.TK, { W, H, esc, ease, back, clamp, fmtPct, rng } = TK;
  const C = { paper: '#F3E9D2', sheet: '#FBF5E6', manila: '#E8D3A2', ink: '#1F2A44', cobalt: '#2F5DA8', yellow: '#F2C230', red: '#D8342C', mute: '#6B6A70' };
  const SERIF = 'font-family:Trirong;font-weight:800;', DISP = 'font-family:Mitr;font-weight:700;', SANS = 'font-family:Kanit;', MONO = 'font-family:PlexMono;font-weight:600;letter-spacing:1px;';
  const MIS = `text-shadow:7px 7px 0 rgba(47,93,168,.55)`;
  const X0 = 60, CW = 960, WIPE = 0.44;
  const col = tr => (tr === 'up' ? C.cobalt : tr === 'down' ? C.red : C.ink);
  const signCol = v => (/▲|\+/.test(v || '') ? C.cobalt : /▼|-\d/.test(v || '') ? C.red : C.ink);
  // halftone fill for big numerals: dots over a flat ink, clipped to the glyphs
  const dotFill = (ink, dot, step = 16) => `color:transparent;background:radial-gradient(circle,${dot} 34%,transparent 37%) 0 0/${step}px ${step}px,${ink};-webkit-background-clip:text;background-clip:text`;

  let stage, layers = [], cams = [], hits = [], flashes = [], wipeCv, dust, cap;
  const node = TK.node;

  // ---------- paper ----------
  function paperCanvas(parent) {
    const c = TK.canvas(parent, W, H), x = c.getContext('2d');
    x.fillStyle = C.paper; x.fillRect(0, 0, W, H);
    const r = rng(7), tile = document.createElement('canvas'); tile.width = 54; tile.height = 96;
    const tx = tile.getContext('2d');
    for (let i = 0; i < 54; i++) for (let j = 0; j < 96; j++) { const v = r(); tx.fillStyle = `rgba(120,90,50,${(v * 0.09).toFixed(3)})`; tx.fillRect(i, j, 1, 1); }
    x.imageSmoothingEnabled = true; x.drawImage(tile, 0, 0, W, H); // soft mottling
    for (let k = 0; k < 9000; k++) { x.fillStyle = r() < 0.5 ? 'rgba(90,70,40,.10)' : 'rgba(255,255,255,.25)'; x.fillRect(r() * W, r() * H, 1.5, 1.5); }
    const g = x.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.45, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,40,20,.28)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(80,60,30,.07)'; x.fillRect(W / 2 - 2, 0, 4, H); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(W / 2 + 2, 0, 3, H);
    return c;
  }
  // halftone dots for one scene page: an edge field in cobalt + a radial bloom in yellow (multiplied)
  function sceneDots(cam, i) {
    const c = TK.canvas(cam, W, H, 'mix-blend-mode:multiply;opacity:.8'), x = c.getContext('2d'), r = rng(i * 31 + 5);
    const bx = 200 + r() * 680, by = 500 + r() * 700;
    TK.dots(x, { step: 22, angle: 75, color: 'rgba(242,194,48,.75)', k: 0.66, density: (px, py) => clamp(1 - Math.hypot(px - bx, py - by) / 520) * 0.85 });
    TK.dots(x, { step: 20, angle: 15, color: 'rgba(47,93,168,.55)', k: 0.62, density: (px, py) => { const e = Math.min(px, W - px, py - 180, 1700 - py); return clamp(1 - e / 170) * 0.8; } });
    return c;
  }

  // ---------- pieces ----------
  function outlined(o) { return `background:${o.bg || C.sheet};border:6px solid ${C.ink};box-shadow:10px 10px 0 ${o.shadow || C.cobalt};` + (o.style || ''); }
  function hud(L, i, text, at = 0.05) {
    return node(L, { x: X0, y: 300, w: CW, h: 46, scene: i, at, anim: 'slideL', idle: 0, style: `${MONO}font-size:28px;color:${C.ink};white-space:nowrap;overflow:hidden`, html: esc(text) });
  }
  // headline with a per-glyph pop (drop + squash, stagger)
  function headline(L, i, text, o) {
    const n = node(L, { x: o.x || X0, y: o.y, w: o.w || CW, h: o.h || 130, scene: i, at: o.at || 0.1, anim: 'none', dur: 0, idle: 0.8, cls: 'fit',
      style: `${SERIF}font-size:${o.size || 80}px;line-height:1.2;color:${o.color || C.ink};${MIS};overflow:hidden;` + (o.style || '') });
    // letters pop one by one, but each Thai word stays in one box so a line never breaks mid-word
    const words = [...new Intl.Segmenter('th', { granularity: 'word' }).segment(String(text || ''))].map(x => x.segment);
    n.el.innerHTML = words.map(w => /^\s+$/.test(w) ? ' ' : `<span class="w" style="display:inline-block;white-space:nowrap">${TK.graphemes(w).map(g => `<span style="display:inline-block">${esc(g)}</span>`).join('')}</span>`).join('');
    const spans = [...n.el.querySelectorAll('span:not(.w)')], st = o.stagger || 0.025;
    n.tick = lt => spans.forEach((sp, k) => {
      const q = (lt - k * st) / 0.32;
      if (q >= 1) { if (sp.dataset.done) return; sp.style.transform = 'none'; sp.style.opacity = 1; sp.dataset.done = 1; return; }
      delete sp.dataset.done;
      sp.style.opacity = q <= 0 ? 0 : 1;
      const y = (1 - back(q)) * -60, sq = 1 + Math.sin(clamp(q) * Math.PI) * 0.18;
      sp.style.transform = `translateY(${y.toFixed(1)}px) scale(${(1 / sq).toFixed(3)},${sq.toFixed(3)})`;
    });
    if (o.at != null && o.at < 0) n.tick(99);
    return n;
  }
  function stamp(L, i, text, x, y, at, o = {}) {
    const color = o.color || C.red;
    node(L, { x, y, w: o.w || 460, h: o.h || 150, scene: i, at, anim: 'slam', dur: 0.5, rot: o.rot == null ? -9 : o.rot, idle: 0,
      style: `border:9px solid ${color};outline:4px solid ${color};outline-offset:-22px;border-radius:18px;${SANS}font-weight:900;font-size:${o.size || 70}px;color:${color};display:flex;align-items:center;justify-content:center;white-space:nowrap;opacity:.93;mix-blend-mode:multiply;background:radial-gradient(circle,rgba(243,233,210,.55) 18%,transparent 20%) 0 0/9px 9px`,
      html: esc(text) });
    hits.push([i, at + 0.17]); flashes.push([i, at + 0.17]);
  }
  function mugshot(L, i, ticker, x, y, size, at, anim = 'pop') {
    // height chart lines behind the logo
    const lines = Array.from({ length: 6 }, (_, k) => `<div style="position:absolute;left:0;right:0;top:${k * size / 5}px;height:3px;background:${C.ink};opacity:.35"></div><div style="position:absolute;right:6px;top:${k * size / 5 + 4}px;${MONO}font-size:18px;color:${C.ink};opacity:.6">${180 - k * 10}</div>`).join('');
    return node(L, { x, y, w: size + 60, h: size + 60, scene: i, at, anim, idle: 1.5,
      style: `background:#E9E2CF;border:6px solid ${C.ink};box-shadow:10px 10px 0 ${C.cobalt};overflow:hidden`,
      html: `<div style="position:absolute;inset:0">${lines}</div><div style="position:absolute;left:30px;top:30px;width:${size}px;height:${size}px;border:4px solid ${C.ink}">${TK.logoHTML(ticker, Math.round(size * 0.1))}</div>` });
  }
  function exhibitNo(L, i, k, x, y, at) {
    node(L, { x, y, w: 200, h: 230, scene: i, at, anim: 'pop', idle: 1, style: `${DISP}font-size:240px;line-height:1;${dotFill(C.yellow, C.cobalt, 18)}`, html: String(k) });
  }
  const iconBox = (svg, size) => `<div style="width:${size}px;height:${size}px;flex:0 0 auto;background:#fff;border:5px solid ${C.ink};padding:${Math.round(size * 0.1)}px">${svg}</div>`;

  // ---------- scenes ----------
  const B = {};
  B.hook = (L, s, i) => {
    const hd = hud(L, i, `CASE #${(TK.script.date || '').replace(/-/g, '')}`, -1);
    hd.el.style.left = '390px'; hd.el.style.width = '300px';
    // the folder
    node(L, { x: 40, y: 360, w: 1000, h: 940, scene: i, at: -1, anim: 'none', idle: 1,
      style: `background:${C.manila};border:6px solid ${C.ink};border-radius:0 18px 18px 18px;box-shadow:12px 12px 0 ${C.cobalt}`,
      html: `<div style="position:absolute;left:-6px;top:-62px;width:330px;height:62px;background:${C.manila};border:6px solid ${C.ink};border-bottom:none;border-radius:16px 16px 0 0;${MONO}font-size:26px;color:${C.ink};display:flex;align-items:center;justify-content:center">TOP SECRET</div>` });
    if (s.ticker) {
      mugshot(L, i, s.ticker, 90, 410, 250, -1, 'none');
      node(L, { x: 90, y: 740, w: 310, h: 70, scene: i, at: -1, anim: 'none', idle: 0, style: `background:${C.ink};color:${C.sheet};${MONO}font-size:40px;display:flex;align-items:center;justify-content:center`, html: esc(s.ticker) });
    } else {
      node(L, { x: 90, y: 410, w: 310, h: 310, scene: i, at: -1, anim: 'none', idle: 1.5, html: iconBox(TK.ICON[s.icon] || TK.ICON.chart, 310) });
    }
    const big = s.change_pct != null ? fmtPct(s.change_pct) : (s.badge || s.kicker || '');
    const down = s.change_pct != null && s.change_pct < 0;
    node(L, { x: 430, y: 410, w: 580, h: 230, scene: i, at: -1, anim: 'none', idle: 2, cls: 'fit',
      style: `${DISP}font-size:${TK.graphemes(big).length > 7 ? 120 : 170}px;line-height:1.1;white-space:nowrap;overflow:hidden;display:flex;align-items:center;${dotFill(down ? C.red : C.cobalt, down ? '#8E1C16' : C.ink, 14)}`, html: esc(big) });
    node(L, { x: 430, y: 780, w: 580, h: 70, scene: i, at: -1, anim: 'none', idle: 0, cls: 'fit',
      style: `${SANS}font-weight:700;font-size:44px;color:${C.ink};overflow:hidden;white-space:nowrap`, html: esc(s.name || s.kicker || '') });
    node(L, { x: 90, y: 860, w: 900, h: 380, scene: i, at: -1, anim: 'none', idle: 0.8, cls: 'fit',
      style: outlined({ style: `${SERIF}font-size:80px;line-height:1.25;color:${C.ink};padding:26px 36px;display:flex;align-items:center;overflow:hidden;${MIS}` }), html: esc(s.headline || '') });
    stamp(L, i, s.ticker ? 'คดีปริศนา' : 'แฟ้มพิเศษ', 560, 640, 0.75, { rot: -8, w: 420, h: 130, size: 64 });
  };

  B.stats = (L, s, i) => {
    hud(L, i, 'EXHIBITS · หลักฐานตัวเลข');
    headline(L, i, s.title || 'หลักฐานชิ้นสำคัญ', { y: 350 });
    const items = (s.items || []).slice(0, 3), n = items.length || 1, top = 510, gap = 30, h = Math.floor((1290 - top - gap * (n - 1)) / n);
    TK.cues(i, n, 0.3).forEach((at, k) => {
      const it = items[k], y = top + k * (h + gap);
      exhibitNo(L, i, k + 1, X0 - 10, y + h / 2 - 120, at);
      node(L, { x: 210, y, w: 810, h, scene: i, at: at + 0.08, anim: 'rise', idle: 1.5, rot: k % 2 ? 1 : -1,
        style: outlined({ style: 'padding:18px 32px;overflow:hidden' }),
        html: `<div style="${MONO}font-size:26px;color:${C.mute}">หลักฐาน ${k + 1}</div><div style="${SANS}font-weight:700;font-size:40px;color:${C.ink}">${esc(it.label)}</div>
          <div style="white-space:nowrap"><span style="${DISP}font-size:${Math.min(110, h - 120)}px;line-height:1.1;color:${C.ink};background:linear-gradient(transparent 62%,${C.yellow} 62%)">${esc(it.value)}</span>
          <span style="${SANS}font-weight:700;font-size:42px;color:${col(it.trend)};margin-left:16px">${esc(it.sub || '')}</span></div>` });
    });
  };

  B.bars = (L, s, i) => {
    hud(L, i, 'EXHIBIT · ' + (s.unit || ''));
    headline(L, i, s.title || '', { y: 350, size: 72 });
    node(L, { x: X0, y: 500, w: CW, h: 790, scene: i, at: 0.15, anim: 'rise', idle: 1,
      style: outlined({ bg: '#FDFBF4', style: `background-image:linear-gradient(rgba(47,93,168,.13) 2px,transparent 2px),linear-gradient(90deg,rgba(47,93,168,.13) 2px,transparent 2px);background-size:48px 48px` }) });
    const vals = (s.values || []).slice(-5), labels = (s.labels || []).slice(-5), n = vals.length || 1;
    const max = Math.max(...vals.map(v => Math.abs(v)), 1e-9), hasNeg = vals.some(v => v < 0), top = 600, bottom = 1180;
    const zero = hasNeg ? top + (bottom - top) * 0.62 : bottom, area = zero - top - 60, bw = Math.min(140, Math.floor((CW - 120) / n) - 34), step = (CW - 120 - bw) / Math.max(1, n - 1);
    node(L, { x: X0 + 40, y: zero, w: CW - 80, h: 6, scene: i, at: 0.3, anim: 'slideL', idle: 0, style: `background:${C.ink}` });
    TK.cues(i, n, 0.5, 0.5).forEach((at, k) => {
      const v = vals[k], hh = Math.max(10, Math.abs(v) / max * area), x = X0 + 60 + (n === 1 ? (CW - 120 - bw) / 2 : k * step), last = k === n - 1;
      const ink = v < 0 ? C.red : last ? C.red : C.cobalt;
      node(L, { x, y: v < 0 ? zero + 6 : zero - hh, w: bw, h: hh, scene: i, at, anim: 'grow', dur: 0.5, idle: 0, origin: v < 0 ? '50% 0' : '50% 100%',
        style: `border:5px solid ${C.ink};background:radial-gradient(circle,${ink} 42%,transparent 45%) 0 0/14px 14px,${last ? '#F7C9C5' : '#CBD8EE'}` });
      const lab = (s.value_labels && s.value_labels[k]) || (Math.abs(v) >= 100 ? v.toFixed(0) : max < 10 ? v.toFixed(2) : v.toFixed(1));
      node(L, { x: x - 40, y: v < 0 ? zero + hh + 12 : zero - hh - 66, w: bw + 80, h: 60, scene: i, at: at + 0.35, anim: 'pop', idle: 0,
        style: `${DISP}font-size:44px;color:${last ? C.red : C.ink};text-align:center;white-space:nowrap`, html: esc(lab) });
      node(L, { x: x - 40, y: bottom + 30, w: bw + 80, h: 50, scene: i, at: 0.35, anim: 'fade', idle: 0, style: `${MONO}font-size:28px;color:${C.ink};text-align:center;white-space:nowrap`, html: esc(labels[k] || '') });
    });
  };

  let newsCount = 0;
  B.news = (L, s, i) => {
    hud(L, i, 'MEMO · ' + (s.source || 'แหล่งข่าว'));
    const bullets = (s.bullets || []).slice(0, 3), HH = 270, BH = 130, top = 370, docH = 100 + HH + 30 + bullets.length * BH + 40;
    node(L, { x: X0, y: top, w: CW, h: docH, scene: i, at: 0.1, anim: 'rise', idle: 1.2, rot: -0.8,
      style: outlined({ bg: '#FFFDF6' }),
      html: `<div style="height:90px;border-bottom:4px dashed ${C.ink};display:flex;align-items:center;justify-content:space-between;padding:0 30px;${MONO}font-size:28px;color:${C.ink}"><span>บันทึกข้อเท็จจริง</span><span style="max-width:520px;overflow:hidden;white-space:nowrap">${esc(s.source || '')}</span></div>` });
    headline(L, i, s.headline || '', { x: X0 + 34, y: top + 110, w: CW - 68, h: HH, size: 70, at: 0.35, stagger: 0.015 });
    TK.cues(i, bullets.length, 0.8).forEach((at, k) => {
      const y = top + 100 + HH + 30 + k * BH;
      const b = node(L, { x: X0 + 34, y, w: CW - 68, h: BH - 14, scene: i, at: 0.3, anim: 'fade', idle: 0,
        style: 'display:flex;align-items:center;gap:18px;overflow:hidden',
        html: `<div style="${DISP}font-size:44px;color:${C.red};flex:0 0 auto">${k + 1}.</div><div class="fit" style="${SANS}font-weight:500;font-size:44px;line-height:1.2;color:${C.ink};height:${BH - 14}px;display:flex;align-items:center;overflow:hidden">${esc(bullets[k])}</div>
          <div class="bar" style="position:absolute;left:60px;right:0;top:18px;bottom:18px;background:${C.ink};transform-origin:100% 50%"></div>` });
      const bar = b.el.querySelector('.bar');
      b.tick = lt => { bar.style.transform = `scaleX(${(1 - ease((lt - (at - 0.3)) / 0.35)).toFixed(3)})`; }; // redaction lifts
    });
    if (s.ticker) mugshot(L, i, s.ticker, 850, 300, 100, 0.5);
    if (newsCount++ === 0) stamp(L, i, 'พบต้นเหตุ', 520, Math.min(top + docH - 70, 1150), Math.min(TK.dur(i) * 0.75, 3.4), { size: 62, w: 440, h: 130 });
  };

  B.list = (L, s, i) => {
    hud(L, i, 'LINE-UP · ผู้ต้องสงสัย');
    headline(L, i, s.title || '', { y: 350, size: 72 });
    const items = (s.items || []).slice(0, 5), n = items.length || 1, top = 500, gap = 20, h = Math.min(165, Math.floor((1290 - top - gap * (n - 1)) / n));
    TK.cues(i, n, 0.3).forEach((at, k) => {
      const it = items[k];
      node(L, { x: X0 + (k % 2) * 14, y: top + k * (h + gap), w: CW - 14, h, scene: i, at, anim: 'rise', idle: 1.2, rot: k % 2 ? 0.8 : -0.8,
        style: outlined({ style: 'display:flex;align-items:center;gap:18px;padding:0 28px 0 16px' }),
        html: `<div style="flex:0 0 ${h - 40}px;height:${h - 40}px;border-radius:50%;background:${C.yellow};border:5px solid ${C.ink};${DISP}font-size:${Math.round(h * 0.38)}px;color:${C.ink};display:flex;align-items:center;justify-content:center">${k + 1}</div>
          ${it.ticker ? `<div style="flex:0 0 ${h - 36}px;height:${h - 36}px;border:4px solid ${C.ink}">${TK.logoHTML(it.ticker, 6)}</div>` : ''}
          <div style="flex:1;min-width:0;white-space:nowrap;overflow:hidden"><div style="${MONO}font-size:${Math.round(h * 0.3)}px;color:${C.ink}">${esc(it.ticker || '')}</div><div style="${SANS}font-weight:500;font-size:${Math.round(h * 0.2)}px;color:${C.mute};overflow:hidden;text-overflow:ellipsis">${esc(it.name || '')}</div></div>
          <div style="${DISP}font-size:${Math.round(h * 0.32)}px;color:${it.trend ? col(it.trend) : signCol(it.value)};white-space:nowrap">${esc(it.value || '')}</div>` });
    });
  };

  B.business = (L, s, i) => {
    hud(L, i, 'PROFILE · ประวัติผู้ต้องสงสัย');
    headline(L, i, s.title || 'บริษัทนี้ทำอะไร?', { y: 350, size: 74, w: s.ticker ? 760 : CW });
    if (s.ticker) mugshot(L, i, s.ticker, 840, 330, 100, 0.3);
    const items = (s.items || []).slice(0, 3), n = items.length || 1, top = 520, bottom = s.fact ? 1110 : 1290, gap = 26;
    const h = Math.floor((bottom - top - gap * (n - 1)) / n), ic = Math.min(h - 40, 170);
    TK.cues(i, n, 0.3, 0.55).forEach((at, k) => {
      const it = items[k];
      node(L, { x: X0 + (k % 2) * 20, y: top + k * (h + gap), w: CW - 20, h, scene: i, at, anim: 'drop', idle: 1.5, rot: k % 2 ? 1.2 : -1.2,
        style: outlined({ bg: k === 1 ? '#FCEFB4' : C.sheet, style: 'display:flex;align-items:center;gap:26px;padding:0 26px' }),
        html: iconBox(TK.BIZ[it.icon] || TK.BIZ.building, ic) + `<div style="flex:1;min-width:0"><div style="${SANS}font-weight:900;font-size:${h > 200 ? 58 : 50}px;line-height:1.15;color:${C.ink}">${esc(it.label)}</div><div style="${SANS}font-weight:500;font-size:${h > 200 ? 40 : 36}px;line-height:1.25;color:${C.mute};margin-top:4px">${esc(it.sub || '')}</div></div>` });
    });
    if (s.fact) {
      const at = TK.dur(i) * 0.62;
      node(L, { x: 160, y: 1140, w: 860, h: 150, scene: i, at, anim: 'slam', dur: 0.5, rot: -3, idle: 0,
        style: `border:9px solid ${C.red};border-radius:16px;color:${C.red};display:flex;align-items:center;justify-content:center;gap:24px;white-space:nowrap;mix-blend-mode:multiply;${SANS}`,
        html: `<span style="font-weight:700;font-size:40px">${esc(s.fact.label)}</span><span style="font-family:Mitr;font-weight:700;font-size:82px">${esc(s.fact.value)}</span>` });
      hits.push([i, at + 0.17]); flashes.push([i, at + 0.17]);
    }
  };

  B.chain = (L, s, i) => {
    hud(L, i, 'EVIDENCE BOARD · โยงใยคดี');
    headline(L, i, s.title || 'ใครโดนด้วย?', { y: 350, size: 72 });
    const src = s.from || {};
    node(L, { x: 200, y: 500, w: 680, h: 200, scene: i, at: 0.35, anim: 'drop', idle: 1.5, rot: -1.5,
      style: outlined({ bg: '#FCEFB4', style: 'display:flex;align-items:center;gap:22px;padding:0 26px' }),
      html: `<div style="position:absolute;left:50%;top:-18px;width:30px;height:30px;margin-left:-15px;border-radius:50%;background:${C.red};border:4px solid ${C.ink}"></div>` +
        (src.ticker ? `<div style="flex:0 0 140px;height:140px;border:4px solid ${C.ink}">${TK.logoHTML(src.ticker, 12)}</div>` : '') +
        `<div style="flex:1;min-width:0"><div class="fit" style="${SERIF}font-size:64px;line-height:1.1;color:${C.ink};height:80px;white-space:nowrap;overflow:hidden">${esc(src.label || src.ticker || '')}</div><div style="${SANS}font-weight:500;font-size:36px;color:${C.mute}">${esc(src.note || '')}</div></div>` });
    const nodes = (s.nodes || []).slice(0, 4), n = nodes.length || 1, gx = 22;
    const nw = Math.min(290, Math.floor((CW - gx * (n - 1)) / n)), x0 = X0 + Math.floor((CW - (nw * n + gx * (n - 1))) / 2), ny = 930, nh = 340;
    const cues = TK.cues(i, n, 1.0, 0.6);
    const strings = node(L, { x: 0, y: 0, w: W, h: H, scene: i, at: 0, anim: 'none', dur: 0, idle: 0, style: 'pointer-events:none',
      html: `<svg width="${W}" height="${H}">${nodes.map((_, k) => { const tx = x0 + k * (nw + gx) + nw / 2; return `<path d="M540 700 Q${(540 + tx) / 2} ${830 + (k % 2) * 30} ${tx} ${ny}" fill="none" stroke="${C.red}" stroke-width="7" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`; }).join('')}</svg>` });
    strings.tick = lt => strings.el.querySelectorAll('path').forEach((p, k) => p.setAttribute('stroke-dashoffset', (1 - ease((lt - cues[k] + 0.4) / 0.4)).toFixed(3)));
    cues.forEach((at, k) => {
      const nd = nodes[k], ls = Math.min(nw - 70, 130);
      node(L, { x: x0 + k * (nw + gx), y: ny, w: nw, h: nh, scene: i, at, anim: 'drop', idle: 1.5, rot: [-3, 2.5, -2, 3][k],
        style: `background:#fff;border:5px solid ${C.ink};box-shadow:8px 8px 0 ${C.cobalt};display:flex;flex-direction:column;align-items:center;padding:24px 10px 8px;text-align:center`,
        html: `<div style="position:absolute;left:50%;top:-16px;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:${C.red};border:4px solid ${C.ink}"></div>
          <div style="width:${ls}px;height:${ls}px;border:4px solid ${C.ink}">${TK.logoHTML(nd.ticker, Math.round(ls * 0.1))}</div>
          <div style="${DISP}font-size:${nw > 220 ? 60 : 50}px;line-height:1.1;color:${nd.trend ? col(nd.trend) : signCol(nd.value)};margin-top:10px;white-space:nowrap">${esc(nd.value || nd.ticker)}</div>
          <div style="${SANS}font-weight:500;font-size:${nw > 220 ? 34 : 30}px;line-height:1.15;color:${C.ink};margin-top:6px">${esc(nd.note || '')}</div>` });
    });
    hits.push([i, cues[cues.length - 1] + 0.3]);
  };

  B.outro = (L, s, i) => {
    hud(L, i, 'CASE CLOSED · ปิดแฟ้ม');
    const ch = TK.S.channel;
    node(L, { x: 300, y: 400, w: 480, h: 480, scene: i, at: 0.1, anim: 'pop', idle: 3,
      style: `border-radius:50%;overflow:hidden;border:8px solid ${C.ink};box-shadow:12px 12px 0 ${C.cobalt};background:#fff`,
      html: ch ? `<img src="${ch}" style="width:100%;height:100%;object-fit:cover">` : '' });
    stamp(L, i, 'ปิดคดี', 560, 760, 0.5, { rot: -12, w: 400, h: 150, size: 84 });
    node(L, { x: 160, y: 960, w: 760, h: 160, scene: i, at: 0.85, anim: 'rise', idle: 1.5,
      style: `background:${C.ink};border-radius:80px;box-shadow:10px 10px 0 ${C.cobalt};${SANS}font-weight:900;font-size:84px;color:${C.yellow};display:flex;align-items:center;justify-content:center`, html: esc(s.cta || 'กดติดตาม') });
    node(L, { x: 160, y: 1150, w: 760, h: 80, scene: i, at: 1.1, anim: 'fade', idle: 0, style: `${MONO}font-size:34px;color:${C.ink};text-align:center`, html: 'แฟ้มหุ้นอเมริกา · ทุกวัน' });
  };

  // ---------- chrome: REC + date, caption pill, disclaimer, dust, dot wipe, flash ----------
  function buildChrome() {
    const G = document.createElement('div'); G.style.cssText = 'position:absolute;inset:0;z-index:100;pointer-events:none'; stage.appendChild(G);
    const rec = node(G, { x: 700, y: 236, w: 320, h: 50, at: -1, anim: 'none', idle: 0, style: `${MONO}font-size:28px;color:${C.ink};display:flex;align-items:center;justify-content:flex-end;gap:12px`,
      html: `<span class="dot" style="width:22px;height:22px;border-radius:50%;background:${C.red}"></span>REC · ${esc(TK.script.date_th || '')}` });
    const pill = node(G, { x: X0, y: 1340, w: CW, h: 170, at: -1, anim: 'none', idle: 0,
      style: `background:${C.ink};border-radius:36px;box-shadow:12px 12px 0 ${C.cobalt};display:flex;align-items:center;justify-content:center;text-align:center;padding:0 34px;${SANS}font-weight:700;font-size:58px;line-height:1.2;color:${C.sheet};overflow:hidden` });
    const disc = node(G, { x: X0, y: 1540, w: CW, h: 40, at: -1, anim: 'none', idle: 0, style: `${SANS}font-weight:500;font-size:28px;color:${C.mute};text-align:center`, html: TK.DISCLAIMER });
    dust = TK.canvas(G, W, H, 'opacity:.9');
    wipeCv = TK.canvas(G, W, H);
    const flash = node(G, { x: 0, y: 0, w: W, h: H, at: -1, anim: 'none', idle: 0, style: 'background:#fff;opacity:0' });
    return { rec, pill, disc, flash, last: -2, since: 0 };
  }
  function drawDust(t) {
    const x = dust.getContext('2d'), r = rng(Math.floor(t * 15) + 3);
    x.clearRect(0, 0, W, H);
    for (let k = 0; k < 260; k++) { x.fillStyle = k % 4 ? 'rgba(243,233,210,.9)' : 'rgba(31,42,68,.5)'; const s = 1 + r() * 2.5; x.fillRect(r() * W, r() * H, s, s); }
  }
  function drawWipe(q, color) { // q 0..1: dots grow to full cover at .5, then shrink
    const x = wipeCv.getContext('2d'); x.clearRect(0, 0, W, H);
    if (q <= 0 || q >= 1) return;
    const cell = 90; x.fillStyle = color; x.beginPath();
    for (let gx = 0; gx <= W / cell; gx++) for (let gy = 0; gy <= H / cell; gy++) {
      const d = (gx + gy) / (W / cell + H / cell) * 0.35, p = clamp((q - d) / 0.65), g = p < 0.5 ? ease(p * 2) : 1 - ease((p - 0.5) * 2);
      const r = g * cell * 0.75; if (r < 0.5) continue;
      x.moveTo(gx * cell + r, gy * cell); x.arc(gx * cell, gy * cell, r, 0, Math.PI * 2);
    }
    x.fill();
  }
  function renderCaption(t) {
    const sb = TK.sub(t);
    const idx = sb ? sb.idx : -1;
    if (idx !== cap.last) {
      cap.pill.el.innerHTML = sb ? TK.subHTML(sb.text, sb.key, 'k') : '';
      cap.pill.el.querySelectorAll('.k').forEach(k => { k.style.color = C.yellow; });
      let fs = 58; cap.pill.el.style.fontSize = fs + 'px'; while (cap.pill.el.scrollHeight > 170 && fs > 34) { fs -= 2; cap.pill.el.style.fontSize = fs + 'px'; }
      cap.last = idx; cap.since = sb ? sb.start : t;
    }
    const q = (t - cap.since) / 0.28;
    cap.pill.el.style.transform = `scale(${q >= 1 ? 1 : Math.max(0.6, back(q)).toFixed(3)})`;
    cap.disc.el.style.opacity = TK.disclaimer(t);
    cap.rec.el.querySelector('.dot').style.opacity = Math.floor(t * 1.6) % 2 ? 0.25 : 1;
  }

  window.THEMES.dossier = {
    fonts: ['800 40px Trirong', '700 40px Mitr', '900 40px Kanit', '700 40px Kanit', '500 40px Kanit', '600 30px PlexMono'],
    build(S) {
      stage = document.getElementById('stage'); layers = []; cams = []; hits = []; flashes = []; newsCount = 0;
      paperCanvas(stage);
      S.script.scenes.forEach((s, i) => {
        const L = document.createElement('div'); L.style.cssText = `position:absolute;inset:0;z-index:${10 + i};display:none`;
        const cam = document.createElement('div'); cam.style.cssText = 'position:absolute;inset:0';
        L.appendChild(cam); stage.appendChild(L); layers.push(L); cams.push(cam);
        if (i > 0) { const bg = document.createElement('canvas'); cam.appendChild(bg); bg.remove(); }
        sceneDots(cam, i);
        (B[s.type] || B.news)(cam, s, i);
      });
      cap = buildChrome();
      layers.forEach(L => { L.style.display = 'block'; }); TK.fitAll(stage); layers.forEach(L => { L.style.display = 'none'; });
    },
    render(t) {
      // the scene switches at the middle of the dot wipe (fully covered)
      let cur = TK.sceneIndex(t), wq = -1;
      const nxt = cur + 1 < TK.SC.length ? TK.start(cur + 1) : Infinity;
      if (t >= nxt - WIPE / 2) { wq = (t - (nxt - WIPE / 2)) / WIPE; }
      else if (cur > 0 && TK.local(t, cur) < WIPE / 2) { wq = 0.5 + TK.local(t, cur) / WIPE; }
      const shown = cur > 0 && TK.local(t, cur) < 0 ? cur - 1 : cur;
      layers.forEach((L, i) => { L.style.display = i === shown ? 'block' : 'none'; });
      drawWipe(wq, [C.ink, C.red, C.cobalt][cur % 3]);
      TK.animate(t);
      const shake = TK.shake(hits.filter(h => h[0] === shown).map(h => [h[1], 20]));
      TK.camera(cams[shown], t, shown, { push: 0.06, drift: 6, shake });
      const fl = flashes.filter(f => f[0] === shown).reduce((a, f) => { const q = TK.local(t, shown) - f[1]; return q >= 0 && q < 0.25 ? Math.max(a, 0.5 * (1 - q / 0.25)) : a; }, 0);
      cap.flash.el.style.opacity = fl;
      if (Math.floor(t * 15) !== cap.dustK) { drawDust(t); cap.dustK = Math.floor(t * 15); }
      renderCaption(t);
    },
  };
})();
