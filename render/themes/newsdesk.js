// Broadcast News Package look (lemo-opuscar style "news-package"), adapted to a vertical Thai Short:
// ink ground with a faint grid and moving light fins, lemon accent, a brand-plate bug, mono datelines,
// a lower-third strap that never leaves and carries the subtitles, split-flap boards, vertical band wipes.
(function () {
  const TK = window.TK, { W, H, esc, ease, back, clamp, fmtPct } = TK;
  const C = { ink: '#121417', ink2: '#1B1E23', ink3: '#22262C', acc: '#F2CF1D', accL: '#F8DE4A', accD: '#D8B30C', gold: '#D4B064',
    paper: '#F4F1E8', alarm: '#FE6B3D', olive: '#6E5A1E', dim: '#8B8F96' };
  const K = 'font-family:Kanit;', M = 'font-family:PlexMono;font-weight:600;letter-spacing:2px;';
  const WIPE = 0.3, X0 = 60, CW = 960;
  const CAT = { hook: 'ประเด็นวันนี้', business: 'รู้จักบริษัท', news: 'ต้นเหตุ', stats: 'ตัวเลขสำคัญ', bars: 'งบการเงิน', list: 'ตลาดหุ้น', chain: 'ลูกโซ่', outro: 'สรุป' };
  const col = tr => (tr === 'up' ? C.acc : tr === 'down' ? C.alarm : C.paper);
  const arrowCol = s => (/▲|\+/.test(s) ? C.acc : /▼|-\d/.test(s) ? C.alarm : C.paper);

  let stage, layers = [], cams = [], strap, hits = [];

  // ---------- building blocks ----------
  const node = TK.node;
  function eyebrow(L, i, text, y = 300, at = 0.05) {
    return node(L, { x: X0, y, w: CW, h: 44, scene: i, at, anim: 'slideL', idle: 0, style: `${M}font-size:28px;color:${C.gold};white-space:nowrap;overflow:hidden`, html: esc(text) });
  }
  function header(L, i, text, y = 350, at = 0.1, size = 76) {
    return node(L, { x: X0, y, w: CW, h: 120, scene: i, at, anim: 'flip', origin: '50% 0', cls: 'fit', idle: 1,
      style: `${K}font-weight:900;font-size:${size}px;line-height:1.15;color:${C.paper};display:flex;align-items:center;overflow:hidden`, html: esc(text) });
  }
  function card(L, i, o) { // ink card with an accent top edge
    return node(L, Object.assign({ scene: i, anim: 'flip', origin: '50% 0', idle: 1.5 }, o, {
      style: `background:${C.ink2};border-top:8px solid ${o.edge || C.acc};box-shadow:0 18px 40px rgba(0,0,0,.45);` + (o.style || '') }));
  }
  function ring(L, i, x, y, at, color = C.acc, size = 520) {
    const n = node(L, { x: x - size / 2, y: y - size / 2, w: size, h: size, scene: i, at, anim: 'none', dur: 0, idle: 0,
      style: `border:10px solid ${color};border-radius:50%;pointer-events:none` });
    n.tick = lt => { const q = clamp(lt / 0.6); n.el.style.transform = `scale(${0.2 + 0.9 * ease(q)})`; n.el.style.opacity = lt < 0 ? 0 : (1 - q) * 0.9; };
    hits.push([i, at]);
    return n;
  }
  function stamp(L, i, text, x, y, at) {
    node(L, { x, y, w: 420, h: 130, scene: i, at, anim: 'slam', dur: 0.5, rot: -8, idle: 0,
      style: `background:${C.acc};outline:6px solid ${C.acc};outline-offset:8px;${K}font-weight:900;font-size:64px;color:${C.ink};display:flex;align-items:center;justify-content:center;white-space:nowrap`, html: esc(text) });
    hits.push([i, at + 0.15]);
  }
  // split-flap board: each tile scrambles, then lands on its character at at + k * step
  function flapBoard(L, i, text, o) {
    const chars = TK.graphemes(text), n = chars.length, gap = 12;
    const tw = Math.min(o.maxTile || 150, Math.floor((o.w - gap * (n - 1)) / n)), th = Math.round(tw * 1.45);
    const x0 = o.x + Math.round((o.w - (tw * n + gap * (n - 1))) / 2);
    const POOL = '0123456789▲▼%$.';
    chars.forEach((ch, k) => {
      const land = o.at + k * (o.step || 0.09);
      const color = o.color || (ch === '▲' ? C.acc : ch === '▼' ? C.alarm : C.paper);
      const t = node(L, { x: x0 + k * (tw + gap), y: o.y, w: tw, h: th, scene: i, at: -1, anim: 'none', dur: 0, idle: 0, keep: true,
        style: `background:${C.ink3};border-radius:10px;box-shadow:0 10px 24px rgba(0,0,0,.5);overflow:hidden;${K}font-weight:900;font-size:${Math.round(tw * 0.95)}px;color:${color};display:flex;align-items:center;justify-content:center;line-height:1`,
        html: `<span></span><div style="position:absolute;left:0;right:0;top:50%;height:4px;background:${C.ink}"></div>` });
      const span = t.el.firstChild; let last = '';
      t.tick = (lt, gt) => {
        const ll = gt - TK.start(i) - land;
        const sl = gt - TK.start(i); // final value on screen until 0.25 s, then a scramble that lands tile by tile
        const c = ll >= 0 || sl < 0.25 ? ch : POOL[Math.floor((gt * 24 + k * 5)) % POOL.length];
        if (c !== last) { span.textContent = c; last = c; }
        const fl = ll >= 0 && ll < 0.12 ? Math.abs(Math.cos(ll / 0.12 * Math.PI)) : 1;
        t.el.style.transform = `scaleY(${Math.max(0.05, fl).toFixed(3)})`;
        t.el.style.opacity = 1;
      };
    });
    return { end: o.at + (n - 1) * (o.step || 0.09), h: th };
  }
  function logoPlate(L, i, ticker, x, y, size, at, anim = 'pop') {
    return node(L, { x, y, w: size, h: size, scene: i, at, anim, idle: 2, style: `border:6px solid ${C.acc};box-shadow:0 14px 30px rgba(0,0,0,.5);overflow:hidden`, html: TK.logoHTML(ticker, Math.round(size * 0.1)) });
  }
  function iconTile(svg, size, bg = C.paper) {
    return `<div style="width:${size}px;height:${size}px;background:${bg};border-radius:12px;padding:${Math.round(size * 0.12)}px;flex:0 0 auto">${svg}</div>`;
  }

  // ---------- scenes ----------
  const B = {};
  B.hook = (L, s, i) => {
    const chg = s.change_pct;
    const big = Math.abs(chg || 0) >= 5;
    eyebrow(L, i, (chg != null ? (big ? 'BREAKING · ' : 'MARKETS · ') + (chg < 0 ? 'ร่วงแรง' : 'พุ่งแรง') : 'MARKETS · ' + (s.kicker || 'ตลาดหุ้น')) + ' · ' + (TK.script.date_th || ''), 300, -1);
    if (s.ticker) {
      logoPlate(L, i, s.ticker, X0, 370, 220, -1, 'none');
      node(L, { x: 310, y: 370, w: 710, h: 220, scene: i, at: -1, anim: 'none', idle: 1.5,
        html: `<div style="${K}font-weight:900;font-size:120px;line-height:1;color:${C.paper}">${esc(s.ticker)}</div><div class="fit" style="${K}font-weight:500;font-size:46px;color:${C.gold};height:96px;overflow:hidden;margin-top:12px">${esc(s.name || '')}</div>` });
    } else {
      node(L, { x: X0, y: 370, w: 220, h: 220, scene: i, at: -1, anim: 'none', idle: 2, html: iconTile(TK.ICON[s.icon] || TK.ICON.chart, 220) });
      node(L, { x: 310, y: 370, w: 710, h: 220, scene: i, at: -1, anim: 'none', idle: 1.5,
        html: `<div class="fit" style="${K}font-weight:900;font-size:110px;line-height:1.05;color:${C.acc};height:130px;white-space:nowrap;overflow:hidden">${esc(s.kicker || 'ตลาดหุ้น')}</div><div class="fit" style="${K}font-weight:500;font-size:44px;color:${C.gold};height:80px;overflow:hidden">${esc(s.name || '')}</div>` });
    }
    const board = chg != null ? fmtPct(chg) : (s.badge || '');
    let by = 640, bh = 0;
    if (board && TK.graphemes(board).length <= 10) {
      const fb = flapBoard(L, i, board, { x: X0, y: by, w: CW, at: 0.6, step: 0.08, maxTile: 160 });
      bh = fb.h; ring(L, i, W / 2, by + bh / 2, fb.end + 0.05, chg != null && chg < 0 ? C.alarm : C.acc, 900);
    } else if (board) {
      node(L, { x: X0, y: by, w: CW, h: 170, scene: i, at: -1, anim: 'none', idle: 1, cls: 'fit', style: `background:${C.acc};${K}font-weight:900;font-size:80px;color:${C.ink};display:flex;align-items:center;justify-content:center;text-align:center;padding:0 24px`, html: esc(board) });
      bh = 170; ring(L, i, W / 2, by + 85, 0.6);
    }
    card(L, i, { x: X0, y: by + bh + 50, w: CW, h: 1290 - (by + bh + 50), at: -1, anim: 'none', cls: 'fit',
      style: `${K}font-weight:700;font-size:72px;line-height:1.25;color:${C.paper};padding:28px 40px;display:flex;align-items:center;overflow:hidden`, html: esc(s.headline || '') });
  };

  B.stats = (L, s, i) => {
    eyebrow(L, i, 'KEY NUMBERS · ' + (TK.script.date_th || ''));
    header(L, i, s.title || 'ตัวเลขที่ต้องรู้');
    const items = (s.items || []).slice(0, 3), n = items.length || 1, top = 500, gap = 24, h = Math.floor((1290 - top - gap * (n - 1)) / n);
    TK.cues(i, n, 0.3).forEach((at, k) => {
      const it = items[k];
      const c = card(L, i, { x: X0, y: top + k * (h + gap), w: CW, h, at, edge: col(it.trend) === C.paper ? C.acc : col(it.trend),
        style: 'padding:22px 40px;overflow:hidden',
        html: `<div style="${K}font-weight:500;font-size:42px;color:${C.gold}">${esc(it.label)}</div>
          <div style="overflow:hidden;height:${Math.min(150, h - 110)}px"><div class="val" style="${K}font-weight:900;font-size:${Math.min(130, h - 120)}px;line-height:1.1;color:${C.paper};white-space:nowrap">${esc(it.value)}
          <span style="font-size:46px;font-weight:700;color:${col(it.trend)};margin-left:18px">${esc(it.sub || '')}</span></div></div>` });
      const v = c.el.querySelector('.val');
      c.tick = lt => { v.style.transform = `translateY(${(1 - ease((lt - 0.2) / 0.35)) * 110}%)`; };
    });
  };

  B.bars = (L, s, i) => {
    eyebrow(L, i, 'FINANCIALS · ' + (s.unit || ''));
    header(L, i, s.title || '');
    const vals = (s.values || []).slice(-5), labels = (s.labels || []).slice(-5), n = vals.length || 1;
    const max = Math.max(...vals.map(v => Math.abs(v)), 1e-9), hasNeg = vals.some(v => v < 0);
    const top = 560, bottom = 1180, zero = hasNeg ? top + (bottom - top) * 0.62 : bottom, area = zero - top - 70;
    const bw = Math.min(150, Math.floor((CW - 40) / n) - 40), step = (CW - bw) / Math.max(1, n - 1);
    node(L, { x: X0, y: zero, w: CW, h: 4, scene: i, at: 0.3, anim: 'slideL', idle: 0, style: `background:${C.gold}` });
    TK.cues(i, n, 0.55, 0.5).forEach((at, k) => {
      const v = vals[k], hh = Math.max(10, Math.abs(v) / max * area), x = X0 + (n === 1 ? (CW - bw) / 2 : k * step), last = k === n - 1;
      const fill = v < 0 ? C.alarm : last ? C.acc : '#4A4F57';
      node(L, { x, y: v < 0 ? zero + 4 : zero - hh, w: bw, h: hh, scene: i, at, anim: 'grow', dur: 0.5, idle: 0, origin: v < 0 ? '50% 0' : '50% 100%', style: `background:${fill};box-shadow:0 0 0 2px rgba(0,0,0,.3)` });
      const lab = (s.value_labels && s.value_labels[k]) || (Math.abs(v) >= 100 ? v.toFixed(0) : max < 10 ? v.toFixed(2) : v.toFixed(1));
      node(L, { x: x - 40, y: v < 0 ? zero + hh + 14 : zero - hh - 70, w: bw + 80, h: 60, scene: i, at: at + 0.35, anim: 'pop', idle: 0,
        style: `${K}font-weight:900;font-size:46px;color:${last ? C.acc : C.paper};text-align:center;white-space:nowrap`, html: esc(lab) });
      node(L, { x: x - 40, y: bottom + 20, w: bw + 80, h: 50, scene: i, at: 0.4, anim: 'fade', idle: 0,
        style: `${M}font-size:30px;color:${C.dim};text-align:center;white-space:nowrap`, html: esc(labels[k] || '') });
    });
  };

  let newsCount = 0;
  B.news = (L, s, i) => {
    const e = eyebrow(L, i, 'SOURCE · ' + (s.source || 'NEWS') + ' · ' + (TK.script.date_th || ''));
    if (s.ticker) e.el.style.width = '780px';
    const bullets = (s.bullets || []).slice(0, 3), HH = 250, BH = 132, top = 360;
    const docH = 90 + HH + 24 + bullets.length * BH + 30;
    const doc = node(L, { x: X0, y: top, w: CW, h: docH, scene: i, at: 0.1, anim: 'rise', idle: 1.5,
      style: `background:${C.paper};box-shadow:0 24px 50px rgba(0,0,0,.5);overflow:hidden` });
    doc.el.innerHTML = `<div style="height:90px;background:${C.ink3};display:flex;align-items:center;padding:0 36px;${M}font-size:30px;color:${C.acc};white-space:nowrap;overflow:hidden">ข่าว · ${esc(s.source || '')}</div>
      <div class="fit" style="${K}font-weight:900;font-size:68px;line-height:1.2;color:${C.ink};padding:24px 40px 0;height:${HH}px;overflow:hidden">${esc(s.headline)}</div>
      <div style="height:5px;background:${C.acc};margin:12px 40px 0"></div>`;
    TK.cues(i, bullets.length, 0.6).forEach((at, k) => {
      node(L, { x: X0 + 40, y: top + 90 + HH + 24 + k * BH, w: CW - 80, h: BH - 8, scene: i, at, anim: 'slideL', idle: 0,
        style: 'display:flex;align-items:center;gap:22px',
        html: `<div style="flex:0 0 64px;height:64px;border:5px solid ${C.ink};display:flex;align-items:center;justify-content:center;${K}font-weight:900;font-size:52px;color:${C.olive}">✓</div>
          <div class="fit" style="${K}font-weight:500;font-size:46px;line-height:1.2;color:${C.ink};height:${BH - 10}px;display:flex;align-items:center;overflow:hidden">${esc(bullets[k])}</div>` });
    });
    if (s.ticker) logoPlate(L, i, s.ticker, 880, 300, 140, 0.4);
    if (newsCount++ === 0) stamp(L, i, 'ต้นเหตุ', 560, Math.min(top + docH - 50, 1170), Math.min(TK.dur(i) * 0.75, 3.4));
  };

  B.list = (L, s, i) => {
    eyebrow(L, i, 'RUNDOWN · ' + (TK.script.date_th || ''));
    header(L, i, s.title || '');
    const items = (s.items || []).slice(0, 5), n = items.length || 1, top = 500, gap = 18, h = Math.min(170, Math.floor((1290 - top - gap * (n - 1)) / n));
    TK.cues(i, n, 0.3).forEach((at, k) => {
      const it = items[k], y = top + k * (h + gap);
      node(L, { x: X0, y, w: CW, h, scene: i, at, anim: 'flip', origin: '50% 0', idle: 1,
        style: `background:${C.ink2};display:flex;align-items:center;gap:20px;padding-right:30px;box-shadow:0 10px 24px rgba(0,0,0,.4)`,
        html: `<div style="flex:0 0 ${h}px;height:${h}px;background:${C.acc};${K}font-weight:900;font-size:${Math.round(h * 0.55)}px;color:${C.ink};display:flex;align-items:center;justify-content:center">${k + 1}</div>
          ${it.ticker ? `<div style="flex:0 0 ${h - 30}px;height:${h - 30}px">${TK.logoHTML(it.ticker, 8)}</div>` : ''}
          <div style="flex:1;min-width:0;overflow:hidden;white-space:nowrap"><div style="${K}font-weight:900;font-size:${Math.round(h * 0.36)}px;color:${C.paper};line-height:1.1">${esc(it.ticker || '')}</div><div style="${K}font-weight:500;font-size:${Math.round(h * 0.22)}px;color:${C.dim};overflow:hidden;text-overflow:ellipsis">${esc(it.name || '')}</div></div>
          <div style="${K}font-weight:900;font-size:${Math.round(h * 0.34)}px;color:${it.trend ? col(it.trend) : arrowCol(it.value || '')};white-space:nowrap">${esc(it.value || '')}</div>` });
    });
  };

  B.business = (L, s, i) => {
    eyebrow(L, i, 'PROFILE · ' + (s.ticker || 'COMPANY'));
    const hd = header(L, i, s.title || 'บริษัทนี้ทำอะไร?', 350, 0.1, 72);
    if (s.ticker) { hd.el.style.width = '790px'; logoPlate(L, i, s.ticker, 870, 330, 150, 0.3); }
    const items = (s.items || []).slice(0, 3), n = items.length || 1, top = 500, bottom = s.fact ? 1110 : 1290, gap = 22;
    const h = Math.floor((bottom - top - gap * (n - 1)) / n), ic = Math.min(h - 40, 180);
    TK.cues(i, n, 0.3, 0.55).forEach((at, k) => {
      const it = items[k];
      card(L, i, { x: X0, y: top + k * (h + gap), w: CW, h, at, style: 'display:flex;align-items:center;gap:30px;padding:0 30px',
        html: iconTile(TK.BIZ[it.icon] || TK.BIZ.building, ic) + `<div style="flex:1;min-width:0"><div style="${K}font-weight:900;font-size:${h > 200 ? 60 : 52}px;line-height:1.15;color:${C.paper}">${esc(it.label)}</div><div style="${K}font-weight:500;font-size:${h > 200 ? 40 : 36}px;line-height:1.25;color:${C.gold};margin-top:6px">${esc(it.sub || '')}</div></div>` });
    });
    if (s.fact) {
      node(L, { x: X0, y: 1140, w: CW, h: 150, scene: i, at: TK.dur(i) * 0.62, anim: 'slam', dur: 0.5, rot: -2, idle: 0,
        style: `background:${C.acc};display:flex;align-items:center;justify-content:center;gap:28px;padding:0 24px;white-space:nowrap;${K}color:${C.ink}`,
        html: `<span style="font-weight:500;font-size:42px">${esc(s.fact.label)}</span><span style="font-weight:900;font-size:84px">${esc(s.fact.value)}</span>` });
      hits.push([i, TK.dur(i) * 0.62 + 0.15]);
    }
  };

  B.chain = (L, s, i) => {
    eyebrow(L, i, 'RIPPLE EFFECT · ' + (TK.script.date_th || ''));
    header(L, i, s.title || 'ใครโดนด้วย?', 350, 0.1, 70);
    const src = s.from || {};
    node(L, { x: 190, y: 500, w: 700, h: 190, scene: i, at: 0.35, anim: 'slam', dur: 0.5, idle: 1.5,
      style: `background:${C.paper};border-left:16px solid ${C.acc};display:flex;align-items:center;gap:24px;padding:0 28px;box-shadow:0 18px 40px rgba(0,0,0,.5)`,
      html: (src.ticker ? `<div style="flex:0 0 140px;height:140px">${TK.logoHTML(src.ticker, 12)}</div>` : '') +
        `<div style="flex:1;min-width:0"><div class="fit" style="${K}font-weight:900;font-size:66px;line-height:1.1;color:${C.ink};height:80px;white-space:nowrap;overflow:hidden">${esc(src.label || src.ticker || '')}</div><div style="${K}font-weight:500;font-size:38px;color:${C.olive}">${esc(src.note || '')}</div></div>` });
    hits.push([i, 0.5]);
    const nodes = (s.nodes || []).slice(0, 4), n = nodes.length || 1, gx = 20;
    const nw = Math.min(300, Math.floor((CW - gx * (n - 1)) / n)), x0 = X0 + Math.floor((CW - (nw * n + gx * (n - 1))) / 2), ny = 930, nh = 340;
    const cues = TK.cues(i, n, 1.0, 0.6);
    const svg = node(L, { x: 0, y: 0, w: W, h: H, scene: i, at: 0, anim: 'none', dur: 0, idle: 0, style: 'pointer-events:none',
      html: `<svg width="${W}" height="${H}">${nodes.map((_, k) => { const tx = x0 + k * (nw + gx) + nw / 2; return `<path d="M540 690 C540 820 ${tx} 790 ${tx} ${ny - 14}" fill="none" stroke="${C.acc}" stroke-width="8" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/><circle cx="${tx}" cy="${ny - 14}" r="12" fill="${C.acc}" opacity="0"/>`; }).join('')}</svg>` });
    svg.tick = lt => {
      const ps = svg.el.querySelectorAll('path'), cs = svg.el.querySelectorAll('circle');
      ps.forEach((p, k) => { const g = ease((lt - cues[k] + 0.45) / 0.45); p.setAttribute('stroke-dashoffset', (1 - g).toFixed(3)); cs[k].setAttribute('opacity', g > 0.97 ? 1 : 0); });
    };
    cues.forEach((at, k) => {
      const nd = nodes[k], ls = Math.min(nw - 80, 120);
      card(L, i, { x: x0 + k * (nw + gx), y: ny, w: nw, h: nh, at, anim: 'flip', edge: col(nd.trend) === C.paper ? C.acc : col(nd.trend),
        style: 'display:flex;flex-direction:column;align-items:center;padding:18px 10px 8px;text-align:center',
        html: `<div style="width:${ls}px;height:${ls}px">${TK.logoHTML(nd.ticker, Math.round(ls * 0.1))}</div>
          <div style="${K}font-weight:900;font-size:${nw > 220 ? 64 : 52}px;line-height:1.1;color:${col(nd.trend) === C.paper ? arrowCol(nd.value || '') : col(nd.trend)};margin-top:10px;white-space:nowrap">${esc(nd.value || nd.ticker)}</div>
          <div style="${K}font-weight:500;font-size:${nw > 220 ? 36 : 30}px;line-height:1.15;color:${C.gold};margin-top:6px">${esc(nd.note || '')}</div>` });
    });
  };

  B.outro = (L, s, i) => {
    const ch = TK.S.channel;
    node(L, { x: 340, y: 380, w: 400, h: 400, scene: i, at: 0.1, anim: 'pop', idle: 3,
      style: `border-radius:50%;overflow:hidden;border:10px solid ${C.acc};box-shadow:0 0 80px rgba(242,207,29,.35);background:${C.paper}`,
      html: ch ? `<img src="${ch}" style="width:100%;height:100%;object-fit:cover">` : '' });
    node(L, { x: 150, y: 850, w: 780, h: 170, scene: i, at: 0.45, anim: 'slam', dur: 0.5, rot: -3, idle: 0,
      style: `background:${C.acc};clip-path:polygon(4% 0,100% 0,96% 100%,0 100%);${K}font-weight:900;font-size:92px;color:${C.ink};display:flex;align-items:center;justify-content:center`, html: esc(s.cta || 'กดติดตาม') });
    hits.push([i, 0.6]);
    node(L, { x: 150, y: 1050, w: 780, h: 90, scene: i, at: 0.8, anim: 'rise', idle: 1, style: `${K}font-weight:700;font-size:56px;color:${C.paper};text-align:center`, html: 'หุ้นอเมริกา ทุกวัน' });
  };

  // ---------- frame: background, bug, strap ----------
  function buildBackground() {
    const bg = document.createElement('div');
    bg.style.cssText = `position:absolute;inset:0;background:${C.ink};overflow:hidden`;
    bg.innerHTML = `<div style="position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.045) 2px,transparent 2px),linear-gradient(90deg,rgba(255,255,255,.045) 2px,transparent 2px);background-size:60px 60px"></div>
      <div class="fins" style="position:absolute;left:-600px;top:-400px;width:2400px;height:2800px;background:repeating-linear-gradient(115deg,transparent 0 220px,rgba(242,207,29,.07) 220px 300px,transparent 300px 520px,rgba(212,176,100,.05) 520px 560px)"></div>
      <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,transparent 40%,rgba(0,0,0,.55) 100%)"></div>`;
    stage.appendChild(bg);
    return bg.querySelector('.fins');
  }
  function buildChrome() {
    const G = document.createElement('div'); G.style.cssText = 'position:absolute;inset:0;z-index:100;pointer-events:none';
    stage.appendChild(G);
    // channel bug: the brand plate
    node(G, { x: 690, y: 225, w: 330, h: 64, at: -1, anim: 'none', idle: 0,
      style: `background:linear-gradient(90deg,${C.accD},${C.acc});clip-path:polygon(7% 0,100% 0,93% 100%,0 100%);${K}font-weight:900;font-size:38px;color:${C.ink};display:flex;align-items:center;justify-content:center`,
      html: '<span style="display:inline-block;width:10px;height:36px;background:#121417;margin-right:12px"></span>หุ้นอเมริกา' });
    // strap: category tab + paper strap carrying the subtitle
    const tab = node(G, { x: X0, y: 1318, w: 330, h: 56, at: -1, anim: 'none', idle: 0,
      style: `background:${C.acc};${K}font-weight:700;font-size:34px;color:${C.ink};display:flex;align-items:center;padding:0 22px;white-space:nowrap` });
    const body = node(G, { x: X0, y: 1374, w: CW, h: 150, at: -1, anim: 'none', idle: 0,
      style: `background:${C.paper};overflow:hidden;box-shadow:0 16px 34px rgba(0,0,0,.5)`,
      html: `<div class="a" style="position:absolute;left:30px;right:150px;top:0;height:150px;display:flex;align-items:center;${K}font-weight:700;font-size:56px;line-height:1.15;color:${C.ink}"></div>
        <div class="b" style="position:absolute;left:30px;right:150px;top:0;height:150px;display:flex;align-items:center;${K}font-weight:700;font-size:56px;line-height:1.15;color:${C.ink}"></div>
        <div style="position:absolute;right:0;top:0;width:120px;height:150px;background:${C.ink};display:flex;align-items:center;justify-content:center;${M}font-size:26px;color:${C.acc};text-align:center;line-height:1.3">US<br>STOCK</div>` });
    const disc = node(G, { x: X0, y: 1538, w: CW, h: 40, at: -1, anim: 'none', idle: 0, style: `${K}font-weight:500;font-size:28px;color:${C.dim};text-align:center`, html: TK.DISCLAIMER });
    return { tab, a: body.el.querySelector('.a'), b: body.el.querySelector('.b'), disc, catLast: '', subLast: -2, prevHTML: '' };
  }
  function fitLine(el) { el.style.fontSize = '56px'; let fs = 56; while (el.scrollHeight > 150 && fs > 34) { fs -= 2; el.style.fontSize = fs + 'px'; } }

  function renderStrap(t) {
    const i = TK.sceneIndex(t), cat = CAT[TK.scenes[i].type] || 'ข่าว';
    if (cat !== strap.catLast) { strap.tab.el.textContent = cat; strap.catLast = cat; }
    const tl = TK.local(t, i);
    strap.tab.el.style.background = i > 0 && tl < 0.12 ? '#fff' : C.acc;
    const sb = TK.sub(t) || (t < (TK.SUBS[0] || {}).start ? Object.assign({ idx: 0, key: TK.keyOf(TK.SUBS[0].text) }, TK.SUBS[0], { start: -1 }) : null), idx = sb ? sb.idx : -1;
    if (idx !== strap.subLast) {
      strap.b.innerHTML = strap.a.innerHTML; strap.a.innerHTML = sb ? TK.subHTML(sb.text, sb.key, 'k') : '';
      strap.a.querySelectorAll('.k').forEach(k => { k.style.cssText = `background:${C.acc};padding:0 10px;margin:0 2px`; });
      fitLine(strap.a); strap.subLast = idx; strap.since = sb ? sb.start : t;
    }
    const q = ease((t - (strap.since || 0)) / 0.25);
    strap.a.style.transform = `translateY(${(1 - q) * 100}%)`; strap.b.style.transform = `translateY(${-q * 100}%)`;
    strap.b.style.opacity = q < 1 ? 1 : 0;
    strap.disc.el.style.opacity = TK.disclaimer(t);
  }

  let fins;
  window.THEMES.newsdesk = {
    fonts: ['900 40px Kanit', '700 40px Kanit', '500 40px Kanit', '600 30px PlexMono'],
    build(S) {
      stage = document.getElementById('stage'); layers = []; cams = []; hits = []; newsCount = 0;
      fins = buildBackground();
      S.script.scenes.forEach((s, i) => {
        const L = document.createElement('div'); L.style.cssText = `position:absolute;inset:0;z-index:${10 + i};display:none`;
        const cam = document.createElement('div'); cam.style.cssText = 'position:absolute;inset:0';
        L.appendChild(cam); stage.appendChild(L); layers.push(L); cams.push(cam);
        if (i > 0) { // the wipe band rides on the incoming layer's edge
          const band = document.createElement('div'); band.className = 'band';
          band.style.cssText = `position:absolute;top:0;height:${H}px;width:103px;left:0;background:linear-gradient(90deg,${C.gold} 0 14px,${C.ink} 14px 19px,${C.acc} 19px 103px);z-index:5`;
          L.appendChild(band);
        }
        (B[s.type] || B.news)(cam, s, i);
      });
      strap = buildChrome();
      layers.forEach(L => { L.style.display = 'block'; }); TK.fitAll(stage); layers.forEach(L => { L.style.display = 'none'; });
    },
    render(t) {
      const cur = TK.sceneIndex(t);
      fins.style.transform = `translateX(${(t * 40) % 520}px)`;
      layers.forEach((L, i) => {
        const vis = i === cur || (i === cur - 1 && TK.local(t, cur) < WIPE + 0.05);
        L.style.display = vis ? 'block' : 'none';
        if (i > 0) {
          const q = ease(TK.local(t, i) / WIPE), bx = q * (W + 103);
          L.style.clipPath = q < 1 ? `inset(0 ${Math.max(0, W - bx)}px 0 0)` : 'none';
          const band = L.querySelector('.band'); band.style.transform = `translateX(${bx - 103}px)`; band.style.display = q < 1 ? 'block' : 'none';
        }
      });
      TK.animate(t);
      const shake = TK.shake(hits.filter(h => h[0] === cur).map(h => [h[1], 16]));
      TK.camera(cams[cur], t, cur, { push: 0.05, drift: 8, shake });
      if (cur > 0 && TK.local(t, cur) < WIPE + 0.05) TK.camera(cams[cur - 1], t, cur - 1, { push: 0.05, drift: 8 });
      renderStrap(t);
    },
  };
})();
