// Pop Art look (lemo-opuscar style "pop-art"), adapted to a vertical Thai Short:
// every scene is one printed poster: a flat process-colour ground with Ben-Day dots fixed to the page,
// prints with a black key line and misregistered colour plates, paper slips for labels and subtitles,
// stamped prints (1.1 -> 1 with the plates sliding into register), card-flip transitions, a wall of copies at the end.
(function () {
  const TK = window.TK, { W, H, esc, ease, back, clamp, fmtPct, rng } = TK;
  const C = { paper: '#F8F2E2', red: '#E4232B', yellow: '#FFD21F', blue: '#1E62B0', key: '#141414' };
  const K = 'font-family:Kanit;', X0 = 60, CW = 960, FLIP = 0.32;
  // ground colour per scene type, and the plate printed in dots over it (never a colour on itself)
  const GROUND = { hook: ['blue', 'red'], business: ['yellow', 'red'], news: ['red', 'blue'], stats: ['paper', 'blue'], bars: ['yellow', 'blue'], list: ['blue', 'yellow'], chain: ['paper', 'red'], outro: ['red', 'yellow'] };
  const OTHER = { paper: 'red', yellow: 'red', blue: 'yellow', red: 'yellow' };
  const trendPlate = tr => (tr === 'up' ? C.blue : tr === 'down' ? C.red : C.key);
  const signPlate = v => (/▲|\+/.test(v || '') ? C.blue : /▼|-\d/.test(v || '') ? C.red : C.key);

  let stage, layers = [], cams = [], hits = [], cap;
  const node = TK.node;

  // ---------- print helpers ----------
  // big type printed in two passes: a colour plate offset from the black key line
  function printText(text, o) {
    const size = o.size || 120, fill = o.fill || C.yellow, off = o.off == null ? 7 : o.off, shadow = o.shadow || C.red;
    return `<div class="reg" style="position:relative;${K}font-weight:900;font-size:${size}px;line-height:${o.lh || 1.05};white-space:${o.wrap ? 'normal' : 'nowrap'};${o.style || ''}">
      <div class="plate" style="position:absolute;left:${off}px;top:${off * 0.6}px;color:${fill};text-shadow:${Math.round(size * 0.09)}px ${Math.round(size * 0.09)}px 0 ${shadow}">${esc(text)}</div>
      <div class="keyl" style="position:relative;color:transparent;-webkit-text-stroke:${Math.max(4, Math.round(size * 0.05))}px ${C.key}">${esc(text)}</div></div>`;
  }
  // plates slide into register after `at` (from a wide offset)
  function register(n, at, from = 34) {
    const plates = [...n.el.querySelectorAll('.plate')], base = plates.map(p => [parseFloat(p.style.left), parseFloat(p.style.top)]);
    const prev = n.tick;
    n.tick = (lt, gt) => {
      if (prev) prev(lt, gt);
      const q = ease((lt - at) / 0.35), extra = lt < at ? 0 : (1 - q) * from;
      plates.forEach((p, k) => { p.style.left = (base[k][0] + extra).toFixed(1) + 'px'; p.style.top = (base[k][1] - extra * 0.6).toFixed(1) + 'px'; });
    };
  }
  function slip(o) { // paper slip with a black frame and a plate-coloured offset block
    return `background:${C.paper};border:6px solid ${C.key};box-shadow:${o.sx || 14}px ${o.sy || 14}px 0 ${o.block || C.red};` + (o.style || '');
  }
  function label(L, i, text, at = 0.05, block = C.red) {
    return node(L, { x: X0, y: 300, w: 700, h: 100, scene: i, at, anim: 'print', dur: 0.4, rot: -2, idle: 0.6, cls: 'fit',
      style: slip({ block, style: `${K}font-weight:900;font-size:56px;color:${C.key};display:flex;align-items:center;padding:0 28px;white-space:nowrap;overflow:hidden` }), html: esc(text) });
  }
  function tileLogo(L, i, ticker, x, y, size, at, anim = 'print', block = C.yellow) {
    return node(L, { x, y, w: size, h: size, scene: i, at, anim, rot: -3, idle: 1.5, style: `border:7px solid ${C.key};box-shadow:12px 12px 0 ${block};overflow:hidden`, html: TK.logoHTML(ticker, Math.round(size * 0.1)) });
  }
  function burst(L, i, cx, cy, at, color = C.yellow) { // a ring of big dots flying out
    const n = node(L, { x: cx - 600, y: cy - 600, w: 1200, h: 1200, scene: i, at, anim: 'none', dur: 0, idle: 0, style: 'pointer-events:none',
      html: `<svg width="1200" height="1200">${Array.from({ length: 22 }, (_, k) => `<circle cx="600" cy="600" r="22" fill="${k % 2 ? color : C.key}"/>`).join('')}</svg>` });
    const cs = [...n.el.querySelectorAll('circle')];
    n.tick = lt => {
      const q = clamp(lt / 0.55); n.el.style.opacity = lt < 0 || q >= 1 ? 0 : 1;
      cs.forEach((c, k) => { const a = k / cs.length * Math.PI * 2, d = 120 + ease(q) * 430; c.setAttribute('cx', 600 + Math.cos(a) * d); c.setAttribute('cy', 600 + Math.sin(a) * d); c.setAttribute('r', (26 * (1 - q) + 4).toFixed(1)); });
    };
    hits.push([i, at]);
  }
  const disc = (svg, size) => `<div style="width:${size}px;height:${size}px;flex:0 0 auto;border-radius:50%;background:${C.paper};border:6px solid ${C.key};padding:${Math.round(size * 0.16)}px">${svg}</div>`;

  // one poster ground per scene, dots fixed in page space (they move with the camera)
  function poster(cam, s, i) {
    const [g, d] = GROUND[s.type] || ['paper', 'blue'];
    const c = TK.canvas(cam, W + 200, H + 200, 'left:-100px;top:-100px'), x = c.getContext('2d'), r = rng(i * 17 + 3);
    x.fillStyle = C[g]; x.fillRect(0, 0, c.width, c.height);
    const cx = 200 + r() * 700, cy = 300 + r() * 900;
    TK.dots(x, { step: 24, angle: 45, color: C[d], k: 0.62, density: (px, py) => clamp(Math.hypot(px - cx, py - cy) / 1300) * 0.95 });
    x.globalAlpha = 0.08; for (let k = 0; k < 5000; k++) { x.fillStyle = k % 2 ? '#fff' : '#000'; x.fillRect(r() * c.width, r() * c.height, 2, 2); }
    return g;
  }

  // ---------- scenes ----------
  const B = {};
  B.hook = (L, s, i) => {
    label(L, i, s.ticker ? 'หุ้นวันนี้' : (s.kicker || 'ตลาดหุ้น'), -1, C.yellow);
    if (s.ticker) {
      tileLogo(L, i, s.ticker, X0 + 10, 450, 250, -1, 'none');
      node(L, { x: 360, y: 450, w: 660, h: 250, scene: i, at: -1, anim: 'none', idle: 1.5,
        html: printText(s.ticker, { size: 150, fill: C.paper, shadow: C.red }) + `<div class="fit" style="${K}font-weight:700;font-size:46px;color:${C.paper};height:80px;overflow:hidden;margin-top:6px;text-shadow:4px 4px 0 ${C.key}">${esc(s.name || '')}</div>` });
    } else {
      node(L, { x: X0 + 10, y: 450, w: 250, h: 250, scene: i, at: -1, anim: 'none', idle: 1.5, html: disc(TK.ICON[s.icon] || TK.ICON.chart, 250) });
      node(L, { x: 360, y: 470, w: 660, h: 230, scene: i, at: -1, anim: 'none', idle: 1.5, cls: 'fit', style: 'overflow:hidden', html: printText(s.name || '', { size: 64, fill: C.paper, wrap: true, lh: 1.2 }) });
    }
    const big = s.change_pct != null ? fmtPct(s.change_pct) : (s.badge || '');
    const down = s.change_pct != null && s.change_pct < 0;
    const n = node(L, { x: 20, y: 720, w: 1040, h: 340, scene: i, at: -1, anim: 'none', idle: 2.5, cls: 'fit', origin: '50% 50%',
      style: 'display:flex;align-items:center;justify-content:center;overflow:visible',
      html: printText(big, { size: TK.graphemes(big).length > 7 ? 190 : 260, fill: down ? C.red : C.yellow, shadow: down ? C.yellow : C.red, off: 9 }) });
    // the hit: the print is stamped again (1.15 -> 1) with its plates sliding into register
    const prev = n.tick; n.tick = (lt, gt) => { if (prev) prev(lt, gt); const q = (lt - 0.5) / 0.3; if (q >= 0 && q < 1) n.el.style.transform += ` scale(${(1 + 0.15 * (1 - ease(q))).toFixed(3)})`; };
    register(n, 0.5, 46);
    burst(L, i, 540, 890, 0.55, down ? C.yellow : C.red);
    node(L, { x: X0, y: 1090, w: CW, h: 200, scene: i, at: -1, anim: 'none', idle: 1, rot: 1, cls: 'fit',
      style: slip({ block: C.yellow, style: `${K}font-weight:900;font-size:64px;line-height:1.2;color:${C.key};display:flex;align-items:center;padding:0 30px;overflow:hidden` }), html: esc(s.headline || '') });
  };

  B.stats = (L, s, i) => {
    label(L, i, s.title || 'ตัวเลขที่ต้องรู้');
    const items = (s.items || []).slice(0, 3), n = items.length || 1, top = 450, gap = 34, h = Math.floor((1290 - top - gap * (n - 1)) / n);
    const grounds = [C.yellow, C.blue, C.red];
    TK.cues(i, n, 0.3).forEach((at, k) => {
      const it = items[k], g = grounds[k % 3], ink = g === C.yellow ? C.key : C.paper;
      const t = node(L, { x: X0 + (k % 2) * 20, y: top + k * (h + gap), w: CW - 20, h, scene: i, at, anim: 'flipX', dur: 0.4, rot: k % 2 ? 1.5 : -1.5, idle: 1.5,
        style: `background:${g};border:7px solid ${C.key};box-shadow:14px 14px 0 ${C.key};padding:16px 34px;overflow:hidden`,
        html: `<div style="${K}font-weight:700;font-size:40px;color:${ink}">${esc(it.label)}</div>
          <div style="display:flex;align-items:baseline;gap:20px;white-space:nowrap">${printText(it.value, { size: Math.min(120, h - 90), fill: g === C.yellow ? C.paper : C.yellow, shadow: g === C.red ? C.blue : C.red })}
          <span style="${K}font-weight:900;font-size:42px;color:${ink};background:${g === C.yellow ? 'transparent' : C.key};padding:0 10px">${esc(it.sub || '')}</span></div>` });
      register(t, at + 0.2);
    });
  };

  B.bars = (L, s, i) => {
    label(L, i, s.title || '', 0.05, C.blue);
    node(L, { x: X0 + 720, y: 310, w: 240, h: 80, scene: i, at: 0.2, anim: 'print', idle: 0, cls: 'fit', style: `${K}font-weight:700;font-size:34px;color:${C.key};display:flex;align-items:center;justify-content:flex-end;text-align:right`, html: esc(s.unit || '') });
    const vals = (s.values || []).slice(-5), labels = (s.labels || []).slice(-5), n = vals.length || 1;
    const max = Math.max(...vals.map(v => Math.abs(v)), 1e-9), hasNeg = vals.some(v => v < 0), top = 520, bottom = 1200;
    const zero = hasNeg ? top + (bottom - top) * 0.62 : bottom, area = zero - top - 70, bw = Math.min(150, Math.floor(CW / n) - 36), step = (CW - bw) / Math.max(1, n - 1);
    node(L, { x: X0 - 20, y: zero, w: CW + 40, h: 10, scene: i, at: 0.25, anim: 'slideL', idle: 0, style: `background:${C.key}` });
    TK.cues(i, n, 0.5, 0.5).forEach((at, k) => {
      const v = vals[k], hh = Math.max(12, Math.abs(v) / max * area), x = X0 + (n === 1 ? (CW - bw) / 2 : k * step), last = k === n - 1;
      node(L, { x, y: v < 0 ? zero + 10 : zero - hh, w: bw, h: hh, scene: i, at, anim: 'grow', dur: 0.45, idle: 0, origin: v < 0 ? '50% 0' : '50% 100%',
        style: `border:7px solid ${C.key};background:${last || v < 0 ? C.red : `radial-gradient(circle,${C.red} 38%,transparent 41%) 0 0/16px 16px,${C.paper}`};box-shadow:10px 10px 0 ${C.key}` });
      const lab = (s.value_labels && s.value_labels[k]) || (Math.abs(v) >= 100 ? v.toFixed(0) : max < 10 ? v.toFixed(2) : v.toFixed(1));
      node(L, { x: x - 50, y: v < 0 ? zero + hh + 18 : zero - hh - 84, w: bw + 100, h: 76, scene: i, at: at + 0.3, anim: 'print', idle: 0,
        style: 'display:flex;justify-content:center', html: printText(lab, { size: 56, fill: last ? C.red : C.paper, shadow: C.blue, off: 4 }) });
      node(L, { x: x - 40, y: bottom + 24, w: bw + 80, h: 56, scene: i, at: 0.35, anim: 'print', idle: 0, style: `${K}font-weight:700;font-size:32px;color:${C.key};text-align:center;white-space:nowrap`, html: esc(labels[k] || '') });
    });
  };

  B.news = (L, s, i) => {
    label(L, i, 'ข่าว · ' + (s.source || ''), 0.05, C.yellow);
    if (s.ticker) tileLogo(L, i, s.ticker, 830, 280, 150, 0.35);
    const hl = node(L, { x: X0, y: 450, w: CW, h: 320, scene: i, at: 0.2, anim: 'print', dur: 0.4, idle: 1.5, cls: 'fit', style: 'overflow:hidden',
      html: printText(s.headline || '', { size: 96, fill: C.paper, shadow: C.blue, wrap: true, lh: 1.2 }) });
    register(hl, 0.25, 18);
    const bullets = (s.bullets || []).slice(0, 3), BH = 128, by = 1290 - bullets.length * (BH + 16);
    TK.cues(i, bullets.length, 0.8).forEach((at, k) => {
      node(L, { x: X0 + (k % 2) * 30, y: by + k * (BH + 16), w: CW - 30, h: BH, scene: i, at, anim: k % 2 ? 'slideR' : 'slideL', rot: k % 2 ? 1.2 : -1.2, idle: 1,
        style: slip({ block: [C.yellow, C.blue, C.key][k], sx: 10, sy: 10, style: `display:flex;align-items:center;gap:18px;padding:0 24px` }),
        html: `<div style="flex:0 0 66px;height:66px;border-radius:50%;background:${C.yellow};border:5px solid ${C.key};${K}font-weight:900;font-size:40px;display:flex;align-items:center;justify-content:center">${k + 1}</div><div class="fit" style="${K}font-weight:700;font-size:44px;line-height:1.15;color:${C.key};height:${BH - 16}px;display:flex;align-items:center;overflow:hidden">${esc(bullets[k])}</div>` });
    });
  };

  B.list = (L, s, i) => {
    label(L, i, s.title || '', 0.05, C.yellow);
    const items = (s.items || []).slice(0, 5), n = items.length || 1, top = 450, gap = 24, h = Math.min(165, Math.floor((1290 - top - gap * (n - 1)) / n));
    TK.cues(i, n, 0.3).forEach((at, k) => {
      const it = items[k], key = k === 0, g = key ? C.yellow : C.paper;
      node(L, { x: X0 + (k % 2) * 16, y: top + k * (h + gap), w: CW - 16, h, scene: i, at, anim: 'flipX', dur: 0.35, rot: k % 2 ? 1 : -1, idle: 1.2,
        style: `background:${g};border:6px solid ${C.key};box-shadow:12px 12px 0 ${key ? C.red : C.key};display:flex;align-items:center;gap:18px;padding:0 26px 0 14px`,
        html: (it.ticker ? `<div style="flex:0 0 ${h - 34}px;height:${h - 34}px;border:5px solid ${C.key}">${TK.logoHTML(it.ticker, 6)}</div>` : '') +
          `<div style="flex:1;min-width:0;white-space:nowrap;overflow:hidden"><div style="${K}font-weight:900;font-size:${Math.round(h * 0.36)}px;color:${C.key};line-height:1.1">${esc(it.ticker || '')}</div><div style="${K}font-weight:500;font-size:${Math.round(h * 0.2)}px;color:${C.key};overflow:hidden;text-overflow:ellipsis">${esc(it.name || '')}</div></div>
          <div style="${K}font-weight:900;font-size:${Math.round(h * 0.34)}px;color:${it.trend ? trendPlate(it.trend) : signPlate(it.value)};white-space:nowrap">${esc(it.value || '')}</div>` });
    });
  };

  B.business = (L, s, i) => {
    label(L, i, s.title || 'บริษัทนี้ทำอะไร?', 0.05, C.blue);
    if (s.ticker) tileLogo(L, i, s.ticker, 840, 280, 150, 0.3, 'print', C.blue);
    const items = (s.items || []).slice(0, 3), n = items.length || 1, top = 470, bottom = s.fact ? 1110 : 1290, gap = 30;
    const h = Math.floor((bottom - top - gap * (n - 1)) / n), ic = Math.min(h - 30, 180);
    TK.cues(i, n, 0.3, 0.55).forEach((at, k) => {
      const it = items[k];
      node(L, { x: X0 + (k % 2) * 24, y: top + k * (h + gap), w: CW - 24, h, scene: i, at, anim: 'print', dur: 0.4, rot: k % 2 ? 1.3 : -1.3, idle: 1.5,
        style: slip({ block: [C.red, C.blue, C.key][k], style: 'display:flex;align-items:center;gap:24px;padding:0 24px' }),
        html: disc(TK.BIZ[it.icon] || TK.BIZ.building, ic) + `<div style="flex:1;min-width:0"><div style="${K}font-weight:900;font-size:${h > 200 ? 58 : 50}px;line-height:1.12;color:${C.key}">${esc(it.label)}</div><div style="${K}font-weight:500;font-size:${h > 200 ? 40 : 36}px;line-height:1.2;color:${C.key};margin-top:4px">${esc(it.sub || '')}</div></div>` });
    });
    if (s.fact) {
      const at = TK.dur(i) * 0.62;
      const f = node(L, { x: X0, y: 1140, w: CW, h: 150, scene: i, at, anim: 'slam', dur: 0.5, rot: -2, idle: 0,
        style: `background:${C.red};border:7px solid ${C.key};box-shadow:12px 12px 0 ${C.key};display:flex;align-items:center;justify-content:center;gap:24px;white-space:nowrap`,
        html: `<span style="${K}font-weight:700;font-size:40px;color:${C.paper}">${esc(s.fact.label)}</span>` + printText(s.fact.value, { size: 84, fill: C.yellow, shadow: C.key, off: 5 }) });
      register(f, at + 0.2); hits.push([i, at + 0.17]);
    }
  };

  B.chain = (L, s, i) => {
    label(L, i, s.title || 'ใครโดนด้วย?', 0.05, C.red);
    const src = s.from || {};
    node(L, { x: 170, y: 460, w: 740, h: 210, scene: i, at: 0.35, anim: 'slam', dur: 0.5, rot: -1.5, idle: 1.5,
      style: `background:${C.yellow};border:7px solid ${C.key};box-shadow:14px 14px 0 ${C.red};display:flex;align-items:center;gap:22px;padding:0 26px`,
      html: (src.ticker ? `<div style="flex:0 0 150px;height:150px;border:5px solid ${C.key}">${TK.logoHTML(src.ticker, 12)}</div>` : '') +
        `<div style="flex:1;min-width:0"><div class="fit" style="height:96px;overflow:hidden">${printText(src.label || src.ticker || '', { size: 76, fill: C.paper, shadow: C.red, off: 5 })}</div><div style="${K}font-weight:700;font-size:36px;color:${C.key}">${esc(src.note || '')}</div></div>` });
    hits.push([i, 0.5]);
    const nodes = (s.nodes || []).slice(0, 4), n = nodes.length || 1, gx = 24;
    const nw = Math.min(290, Math.floor((CW - gx * (n - 1)) / n)), x0 = X0 + Math.floor((CW - (nw * n + gx * (n - 1))) / 2), ny = 930, nh = 340;
    const cues = TK.cues(i, n, 1.0, 0.6);
    const lines = node(L, { x: 0, y: 0, w: W, h: H, scene: i, at: 0, anim: 'none', dur: 0, idle: 0, style: 'pointer-events:none',
      html: `<svg width="${W}" height="${H}">${nodes.map((_, k) => { const tx = x0 + k * (nw + gx) + nw / 2; return `<path d="M540 680 L${tx} ${ny}" fill="none" stroke="${C.key}" stroke-width="16" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`; }).join('')}</svg>` });
    lines.tick = lt => lines.el.querySelectorAll('path').forEach((p, k) => p.setAttribute('stroke-dashoffset', (1 - ease((lt - cues[k] + 0.4) / 0.4)).toFixed(3)));
    cues.forEach((at, k) => {
      const nd = nodes[k], ls = Math.min(nw - 70, 130), g = [C.blue, C.red, C.yellow, C.blue][k], ink = g === C.yellow ? C.key : C.paper;
      node(L, { x: x0 + k * (nw + gx), y: ny, w: nw, h: nh, scene: i, at, anim: 'print', dur: 0.35, rot: [-3, 2.5, -2, 3][k], idle: 1.5,
        style: `background:${g};border:6px solid ${C.key};box-shadow:10px 10px 0 ${C.key};display:flex;flex-direction:column;align-items:center;padding:20px 10px 8px;text-align:center`,
        html: `<div style="width:${ls}px;height:${ls}px;border:5px solid ${C.key}">${TK.logoHTML(nd.ticker, Math.round(ls * 0.1))}</div>
          <div style="${K}font-weight:900;font-size:${nw > 220 ? 62 : 52}px;line-height:1.1;color:${ink};margin-top:10px;white-space:nowrap;text-shadow:4px 4px 0 ${C.key}">${esc(nd.value || nd.ticker)}</div>
          <div style="${K}font-weight:700;font-size:${nw > 220 ? 34 : 30}px;line-height:1.15;color:${ink};margin-top:6px">${esc(nd.note || '')}</div>` });
    });
  };

  B.outro = (L, s, i) => {
    // stamped copies: the channel print repeated faster and faster into a wall, one tile in another colourway
    const ch = TK.S.channel, cols = 3, size = 250, gap = 36, x0 = (W - (cols * size + (cols - 1) * gap)) / 2;
    const order = [4, 1, 7, 3, 5, 0, 2, 6, 8]; let at = 0.1, dt = 0.32;
    order.forEach((cell, k) => {
      const cx = cell % cols, cy = Math.floor(cell / cols), odd = cell === 4;
      node(L, { x: x0 + cx * (size + gap), y: 300 + cy * (size + gap), w: size, h: size, scene: i, at, anim: 'print', dur: 0.25, rot: (k % 3 - 1) * 2, idle: 1,
        style: `border:7px solid ${C.key};box-shadow:10px 10px 0 ${odd ? C.blue : C.key};background:${odd ? C.yellow : C.paper};overflow:hidden;${odd ? '' : 'filter:grayscale(1) contrast(1.4)'}`,
        html: ch ? `<img src="${ch}" style="width:100%;height:100%;object-fit:cover;${odd ? '' : 'mix-blend-mode:multiply;opacity:.9'}">` : '' });
      at += dt; dt = Math.max(0.08, dt * 0.72);
    });
    const cta = node(L, { x: 120, y: 1180, w: 840, h: 130, scene: i, at: at + 0.1, anim: 'slam', dur: 0.5, rot: -2, idle: 0,
      style: `background:${C.yellow};border:7px solid ${C.key};box-shadow:14px 14px 0 ${C.blue};display:flex;align-items:center;justify-content:center`,
      html: printText(s.cta || 'กดติดตาม', { size: 88, fill: C.red, shadow: C.key, off: 5 }) });
    register(cta, at + 0.3); hits.push([i, at + 0.27]);
  };

  // ---------- chrome: subtitle slip + disclaimer ----------
  function buildChrome() {
    const G = document.createElement('div'); G.style.cssText = 'position:absolute;inset:0;z-index:100;pointer-events:none'; stage.appendChild(G);
    const box = node(G, { x: X0, y: 1340, w: CW, h: 170, at: -1, anim: 'none', idle: 0,
      style: slip({ block: C.key, style: `display:flex;align-items:center;justify-content:center;text-align:center;padding:0 30px;${K}font-weight:900;font-size:58px;line-height:1.2;color:${C.key};overflow:hidden` }) });
    const dis = node(G, { x: X0, y: 1545, w: CW, h: 44, at: -1, anim: 'none', idle: 0, style: `${K}font-weight:700;font-size:28px;color:${C.key};background:${C.paper};text-align:center;line-height:44px`, html: TK.DISCLAIMER });
    return { box, dis, last: -2, since: 0 };
  }
  function renderSub(t) {
    const sb = TK.sub(t);
    const idx = sb ? sb.idx : -1;
    if (idx !== cap.last) {
      cap.box.el.innerHTML = sb ? TK.subHTML(sb.text, sb.key, 'k') : '';
      cap.box.el.querySelectorAll('.k').forEach(k => { k.style.cssText = `background:${C.yellow};padding:0 10px;margin:0 2px;box-shadow:5px 5px 0 ${C.red}`; });
      let fs = 58; cap.box.el.style.fontSize = fs + 'px'; while (cap.box.el.scrollHeight > 170 && fs > 34) { fs -= 2; cap.box.el.style.fontSize = fs + 'px'; }
      cap.last = idx; cap.since = sb ? sb.start : t;
    }
    const q = (t - cap.since) / 0.25;
    cap.box.el.style.transform = q >= 1 ? 'none' : `scale(${(1.08 - 0.08 * ease(q)).toFixed(3)}) rotate(${((1 - ease(q)) * -1.5).toFixed(2)}deg)`;
    cap.dis.el.style.opacity = TK.disclaimer(t);
  }

  window.THEMES.popart = {
    fonts: ['900 40px Kanit', '700 40px Kanit', '500 40px Kanit'],
    build(S) {
      stage = document.getElementById('stage'); layers = []; cams = []; hits = [];
      stage.style.background = C.paper;
      S.script.scenes.forEach((s, i) => {
        const L = document.createElement('div'); L.style.cssText = `position:absolute;inset:0;z-index:${10 + i};display:none`;
        const cam = document.createElement('div'); cam.style.cssText = 'position:absolute;inset:0';
        L.appendChild(cam); stage.appendChild(L); layers.push(L); cams.push(cam);
        poster(cam, s, i);
        (B[s.type] || B.news)(cam, s, i);
      });
      cap = buildChrome();
      layers.forEach(L => { L.style.display = 'block'; }); TK.fitAll(stage); layers.forEach(L => { L.style.display = 'none'; });
    },
    render(t) {
      // card flip between posters: the old one turns to its edge, the new one turns in from its edge
      const cur = TK.sceneIndex(t), lt = TK.local(t, cur), nxt = cur + 1 < TK.SC.length ? TK.start(cur + 1) : Infinity;
      let shown = cur, sx = 1;
      if (cur > 0 && lt < FLIP / 2) sx = Math.max(0.02, ease(lt / (FLIP / 2)));
      else if (t > nxt - FLIP / 2) sx = Math.max(0.02, 1 - ease((t - (nxt - FLIP / 2)) / (FLIP / 2)));
      layers.forEach((L, i) => { L.style.display = i === shown ? 'block' : 'none'; L.style.transform = i === shown && sx < 1 ? `scaleX(${sx.toFixed(3)})` : 'none'; });
      TK.animate(t);
      const shake = TK.shake(hits.filter(h => h[0] === shown).map(h => [h[1], 18]));
      // the hook opens slightly close on the dots and pulls back: "this is a print"
      const pull = shown === 0 ? 0.12 * (1 - ease(lt / 1.4)) : 0;
      TK.camera(cams[shown], t, shown, { push: 0.06, drift: 7, shake });
      if (pull) cams[shown].style.transform += ` scale(${(1 + pull).toFixed(4)})`;
      renderSub(t);
    },
  };
})();
