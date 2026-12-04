// Paper-cutout scene engine. render.js sets window.SHOW, calls build(), then render(t) per frame.
(function () {
  const W = 1080, H = 1920, BOIL_FPS = 8, ENTER = 0.5, WIPE = 0.38;

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => 1 - Math.pow(1 - clamp(t), 3);
  const back = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function torn(el, seed, amp = 7, step = 22) {
    const r = rng(seed), w = el.offsetWidth, h = el.offsetHeight, p = [];
    for (let x = 0; x <= w; x += step) p.push([x, r() * amp]);
    for (let y = 0; y <= h; y += step) p.push([w - r() * amp, y]);
    for (let x = w; x >= 0; x -= step) p.push([x, h - r() * amp]);
    for (let y = h; y >= 0; y -= step) p.push([r() * amp, y]);
    el.style.clipPath = 'polygon(' + p.map(([a, b]) => a.toFixed(1) + 'px ' + b.toFixed(1) + 'px').join(',') + ')';
  }

  const pieces = []; // {el, layer, enter, delay, rot, seed, start, end}
  let seedCounter = 1;

  function piece(parent, o) {
    const d = document.createElement('div');
    d.className = 'piece';
    d.style.left = o.x + 'px'; d.style.top = o.y + 'px';
    const inner = document.createElement('div');
    inner.className = 'paper ' + (o.cls || '');
    inner.style.width = o.w + 'px'; inner.style.height = o.h + 'px';
    inner.style.background = o.bg || 'var(--white)';
    if (o.style) inner.style.cssText += ';' + o.style;
    inner.innerHTML = o.html || '';
    d.appendChild(inner);
    (o.tape || []).forEach(t => { const tp = document.createElement('div'); tp.className = 'tape'; tp.style.cssText = t; d.appendChild(tp); });
    parent.appendChild(d);
    const p = { el: d, inner, enter: o.enter || 'pop', delay: o.delay || 0, rot: o.rot || 0, seed: seedCounter++, tornOff: o.tornOff, fit: o.fit, scene: o.scene };
    pieces.push(p);
    return p;
  }

  function enterXform(kind, p) {
    // returns {x,y,s,r,o}
    if (p <= 0) return { x: 0, y: 0, s: 1, r: 0, o: 0 };
    switch (kind) {
      case 'drop': return { x: 0, y: (1 - back(p)) * -420, s: 1, r: 0, o: 1 };
      case 'rise': return { x: 0, y: (1 - ease(p)) * 900, s: 1, r: 0, o: 1 };
      case 'slideL': return { x: (1 - ease(p)) * -1100, y: 0, s: 1, r: 0, o: 1 };
      case 'slideR': return { x: (1 - ease(p)) * 1100, y: 0, s: 1, r: 0, o: 1 };
      case 'stamp': return { x: 0, y: 0, s: 1 + (1 - ease(p)) * 1.6, r: (1 - ease(p)) * -25, o: clamp(p * 3) };
      case 'none': return { x: 0, y: 0, s: 1, r: 0, o: 1 };
      default: return { x: 0, y: 0, s: Math.max(0.01, back(p)), r: 0, o: 1 };
    }
  }

  // shrink text inside el until it fits
  function fitText(el, min = 28) {
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollHeight > el.clientHeight + 12 && fs > min) {
      fs -= 2; el.style.fontSize = fs + 'px';
    }
  }

  const logoSrc = t => (window.SHOW.logos || {})[t];
  function logoChip(parent, ticker, x, y, size, delay, scene) {
    const src = logoSrc(ticker);
    const html = src ? `<img class="logo" src="${src}">` : `<div class="mitr" style="font-size:${size * 0.32}px;font-weight:700;display:flex;align-items:center;justify-content:center;height:100%">${esc(ticker)}</div>`;
    const bg = (window.SHOW.logo_bg || {})[ticker] || 'var(--white)';
    return piece(parent, { x, y, w: size, h: size, html, bg, style: `padding:${size * 0.12}px`, enter: 'pop', delay, rot: -4 + (seedCounter % 3) * 3, scene });
  }

  const fmtPct = v => (v > 0 ? '▲' : v < 0 ? '▼' : '') + Math.abs(v).toFixed(1) + '%';
  const trendCls = t => t === 'up' ? 'up' : t === 'down' ? 'down' : '';

  // ---------- scene builders (content safe zone: x 60..900, y 330..1220) ----------
  const B = {};
  // paper-cutout icons for market-wide hooks (no single ticker)
  const ICONS = {
    calendar: `<svg viewBox="0 0 100 100" width="100%" height="100%"><rect x="12" y="20" width="76" height="68" rx="6" fill="#fffdf7" stroke="#1d1a17" stroke-width="5"/><rect x="12" y="20" width="76" height="20" fill="#d62828"/><rect x="28" y="10" width="8" height="20" rx="3" fill="#1d1a17"/><rect x="64" y="10" width="8" height="20" rx="3" fill="#1d1a17"/><g fill="#1d1a17"><rect x="24" y="50" width="12" height="10"/><rect x="44" y="50" width="12" height="10"/><rect x="64" y="50" width="12" height="10"/><rect x="24" y="68" width="12" height="10"/><rect x="44" y="68" width="12" height="10" fill="#d62828"/></g></svg>`,
    chart: `<svg viewBox="0 0 100 100" width="100%" height="100%"><rect x="14" y="58" width="16" height="30" fill="#e0a96d" stroke="#1d1a17" stroke-width="4"/><rect x="42" y="40" width="16" height="48" fill="#e0a96d" stroke="#1d1a17" stroke-width="4"/><rect x="70" y="22" width="16" height="66" fill="#2a9d55" stroke="#1d1a17" stroke-width="4"/><polyline points="10,52 36,34 56,40 88,10" fill="none" stroke="#d62828" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><polygon points="88,10 74,12 86,24" fill="#d62828"/></svg>`,
    news: `<svg viewBox="0 0 100 100" width="100%" height="100%"><rect x="10" y="18" width="80" height="66" rx="4" fill="#fffdf7" stroke="#1d1a17" stroke-width="5"/><rect x="20" y="28" width="60" height="12" fill="#d62828"/><rect x="20" y="48" width="26" height="24" fill="#e0a96d"/><g fill="#1d1a17"><rect x="52" y="48" width="28" height="5"/><rect x="52" y="58" width="28" height="5"/><rect x="52" y="68" width="20" height="5"/></g></svg>`,
  };
  const KICKER = { sunday: 'สัปดาห์หน้า', saturday: 'สรุปสัปดาห์', holiday: 'ข่าวเด่น', trading: 'ตลาดวันนี้' };
  const ICON_FOR = { sunday: 'calendar', saturday: 'chart', holiday: 'news', trading: 'chart' };

  B.hook = (L, s, i) => {
    const dayType = window.SHOW.script.day_type || 'trading';
    if (s.ticker) {
      logoChip(L, s.ticker, 90, 370, 250, 0.25, i);
    } else {
      const icon = ICONS[s.icon] || ICONS[ICON_FOR[dayType]] || ICONS.chart;
      piece(L, { x: 90, y: 370, w: 250, h: 250, enter: 'pop', delay: 0.25, rot: -4, scene: i, style: 'padding:22px', html: icon });
    }
    const big = s.ticker || s.kicker || KICKER[dayType] || 'ตลาดหุ้น';
    const bigSize = s.ticker ? 118 : (big.length > 8 ? 76 : 92);
    piece(L, { x: 380, y: 360, w: 520, h: 270, enter: 'slideR', delay: 0.3, rot: -2.5, scene: i, style: 'padding:30px 36px',
      html: `<div class="mitr" style="font-size:${bigSize}px;font-weight:700;line-height:1.1;color:${s.ticker ? 'var(--ink)' : 'var(--red)'};white-space:nowrap">${esc(big)}</div><div class="itim fit" style="font-size:46px;color:var(--muted);margin-top:14px;height:110px;overflow:hidden">${esc(s.name || '')}</div>`, tape: ['left:180px;top:-22px;transform:rotate(3deg)'] });
    if (s.change_pct != null) {
      const up = s.change_pct >= 0;
      piece(L, { x: 430, y: 660, w: 470, h: 200, bg: up ? 'var(--green)' : 'var(--red)', enter: 'stamp', delay: 0.75, rot: up ? 4 : -4, scene: i,
        cls: 'mitr', style: 'color:var(--white);font-weight:700;font-size:118px;display:flex;align-items:center;justify-content:center', html: esc(fmtPct(s.change_pct)) });
    } else if (!s.ticker && s.badge) {
      piece(L, { x: 430, y: 660, w: 470, h: 180, bg: 'var(--ink)', enter: 'stamp', delay: 0.75, rot: 3, scene: i, fit: true,
        cls: 'mitr', style: 'color:#fff;font-weight:700;font-size:72px;display:flex;align-items:center;justify-content:center;padding:0 20px;text-align:center', html: esc(s.badge) });
    }
    const hy = s.change_pct != null || (!s.ticker && s.badge) ? 900 : 680;
    piece(L, { x: 90, y: hy, w: 810, h: 290, bg: 'var(--kraft)', enter: 'rise', delay: 1.0, rot: 1.2, scene: i, fit: true,
      cls: 'mitr', style: 'font-weight:700;font-size:76px;line-height:1.25;color:var(--ink);padding:30px 40px;display:flex;align-items:center', html: esc(s.headline) });
  };
  B.stats = (L, s, i) => {
    const items = (s.items || []).slice(0, 3);
    if (s.title) piece(L, { x: 90, y: 345, w: 810, h: 100, bg: 'var(--ink)', enter: 'slideL', delay: 0.2, rot: -1, scene: i, fit: true, cls: 'mitr', style: 'color:#fff;font-size:54px;font-weight:500;display:flex;align-items:center;padding:0 34px', html: esc(s.title) });
    const top = s.title ? 480 : 380, gap = items.length === 3 ? 245 : 330, h = items.length === 3 ? 220 : 290;
    items.forEach((it, k) => {
      piece(L, { x: 90 + (k % 2) * 30, y: top + k * gap, w: 780, h, enter: k % 2 ? 'slideR' : 'slideL', delay: 0.35 + k * 0.35, rot: k % 2 ? 1.8 : -1.8, scene: i, style: 'padding:22px 40px',
        html: `<div class="itim" style="font-size:46px;color:var(--muted)">${esc(it.label)}</div>
          <div style="display:flex;align-items:baseline;gap:26px;flex-wrap:wrap"><span class="mitr" style="font-size:${h > 250 ? 112 : 96}px;font-weight:700;color:var(--ink);line-height:1.1">${esc(it.value)}</span>
          <span class="mitr ${trendCls(it.trend)}" style="font-size:46px;font-weight:500">${esc(it.sub || '')}</span></div>`,
        tape: k === 0 ? ['right:40px;top:-18px;transform:rotate(-6deg)'] : [] });
    });
  };
  B.bars = (L, s, i) => {
    piece(L, { x: 70, y: 350, w: 830, h: 860, enter: 'rise', delay: 0.15, rot: 0.8, scene: i, style: 'padding:34px 44px',
      html: `<div class="mitr" style="font-size:52px;font-weight:500;color:var(--ink)">${esc(s.title)}</div><div class="itim" style="font-size:40px;color:var(--red)">${esc(s.unit || '')}</div>` });
    const vals = (s.values || []).slice(-5), labels = (s.labels || []).slice(-5), n = vals.length;
    const max = Math.max(...vals.map(v => Math.abs(v)), 1e-9), area = 520, baseY = 1080;
    const bw = Math.min(150, Math.floor(660 / n) - 26), step = (720 - bw) / Math.max(1, n - 1);
    vals.forEach((v, k) => {
      const hgt = Math.max(8, Math.abs(v) / max * area);
      const last = k === n - 1, neg = v < 0;
      const bar = piece(L, { x: 125 + (n === 1 ? 300 : k * step), y: baseY - hgt, w: bw, h: hgt, bg: neg ? '#8c8c8c' : last && s.highlight_last !== false ? 'var(--red)' : 'var(--kraft)', enter: 'grow', delay: 0.6 + k * 0.22, rot: 0, scene: i, tornOff: true });
      bar.grow = true; bar.hgt = hgt;
      const lab = (s.value_labels && s.value_labels[k]) || (Math.abs(v) >= 100 ? v.toFixed(0) : max < 10 ? v.toFixed(2) : v.toFixed(1));
      piece(L, { x: 125 + (n === 1 ? 300 : k * step) - 30, y: baseY - hgt - 66, w: bw + 60, h: 60, bg: 'transparent', enter: 'pop', delay: 0.95 + k * 0.22, scene: i, tornOff: true,
        cls: 'mitr', style: 'font-size:44px;font-weight:700;text-align:center;color:var(--ink);overflow:visible', html: esc(lab) });
      piece(L, { x: 125 + (n === 1 ? 300 : k * step) - 30, y: baseY + 14, w: bw + 60, h: 56, bg: 'transparent', enter: 'none', delay: 0.6, scene: i, tornOff: true,
        cls: 'mitr', style: 'font-size:38px;text-align:center;color:var(--muted)', html: esc(labels[k] || '') });
    });
  };
  B.news = (L, s, i) => {
    const bullets = (s.bullets || []).slice(0, 3).map(b => `<li style="margin:10px 0 0 40px">${esc(b)}</li>`).join('');
    piece(L, { x: 85, y: 400, w: 815, h: 720, enter: 'slideL', delay: 0.2, rot: -1.5, scene: i, style: 'padding:90px 44px 30px;background:#fbf6ea',
      html: `<div class="mitr fit" style="font-size:66px;font-weight:700;line-height:1.25;color:var(--ink);max-height:340px;overflow:hidden">${esc(s.headline)}</div>
        <div style="height:6px;background:var(--ink);margin:22px 0 10px;opacity:.8"></div>
        <ul class="itim fit" style="font-size:46px;line-height:1.35;color:#3b342e;max-height:300px;overflow:hidden">${bullets}</ul>`,
      tape: ['left:-30px;top:30px;transform:rotate(-35deg)', 'right:-30px;bottom:40px;transform:rotate(-35deg)'] });
    piece(L, { x: 60, y: 360, w: 400, h: 90, bg: 'var(--red)', enter: 'drop', delay: 0.5, rot: -4, scene: i, cls: 'mitr', fit: true,
      style: `color:#fff;font-size:${(s.source || '').length > 10 ? 36 : 46}px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 16px;white-space:nowrap`, html: esc(s.source ? 'ข่าว · ' + s.source : 'ข่าวสำคัญ') });
    if (s.ticker) logoChip(L, s.ticker, 720, 320, 170, 0.7, i);
  };
  B.list = (L, s, i) => {
    piece(L, { x: 90, y: 345, w: 810, h: 110, bg: 'var(--red)', enter: 'drop', delay: 0.15, rot: -1.2, scene: i, fit: true, cls: 'mitr', style: 'color:#fff;font-size:58px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 20px', html: esc(s.title) });
    const items = (s.items || []).slice(0, 5), gap = items.length > 4 ? 148 : 175;
    items.forEach((it, k) => {
      const y = 490 + k * gap;
      piece(L, { x: 100 + (k % 2) * 16, y, w: 790, h: gap - 22, enter: k % 2 ? 'slideR' : 'slideL', delay: 0.4 + k * 0.28, rot: k % 2 ? 1 : -1, scene: i, style: 'padding:0 30px 0 150px;display:flex;align-items:center;justify-content:space-between',
        html: `<div style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:420px"><span class="mitr" style="font-size:52px;font-weight:700">${esc(it.ticker || '')}</span> <span class="itim" style="font-size:36px;color:var(--muted)">${esc(it.name || '')}</span></div>
          <div class="mitr ${trendCls(it.trend)}" style="font-size:50px;font-weight:700;white-space:nowrap">${esc(it.value || '')}</div>` });
      if (it.ticker) logoChip(L, it.ticker, 118 + (k % 2) * 16, y + 6, gap - 34, 0.55 + k * 0.28, i);
    });
  };
  B.outro = (L, s, i) => {
    const ch = window.SHOW.channel;
    piece(L, { x: 290, y: 400, w: 500, h: 500, enter: 'pop', delay: 0.2, rot: -3, scene: i, style: 'padding:24px;border-radius:0',
      html: ch ? `<img class="logo" src="${ch}">` : `<div class="mitr" style="height:100%;border-radius:50%;background:var(--red);color:#fff;display:flex;align-items:center;justify-content:center;font-size:110px;font-weight:700">หุ้น<br>US</div>`, tape: ['left:170px;top:-20px;transform:rotate(-4deg)'] });
    piece(L, { x: 120, y: 960, w: 750, h: 150, bg: 'var(--red)', enter: 'stamp', delay: 0.6, rot: 2, scene: i, cls: 'mitr', style: 'color:#fff;font-size:84px;font-weight:700;display:flex;align-items:center;justify-content:center', html: esc(s.cta || 'กดติดตาม') });
    piece(L, { x: 210, y: 1130, w: 570, h: 95, bg: 'var(--ink)', enter: 'rise', delay: 0.9, rot: -1.5, scene: i, cls: 'mitr', style: 'color:#fff;font-size:56px;font-weight:500;display:flex;align-items:center;justify-content:center', html: 'หุ้นอเมริกา' });
  };

  let SC = [], SUBS = [], TOTAL = 0, subEl, discEl, hostEl, hostKey = '', layers = [];

  window.build = function () {
    const S = window.SHOW, root = document.getElementById('layers'), G = document.getElementById('global');
    SC = S.timing.scenes; SUBS = S.timing.subs || []; TOTAL = S.timing.total;
    S.script.scenes.forEach((s, i) => {
      const L = document.createElement('div'); L.className = 'layer'; L.style.zIndex = 10 + i;
      // full-screen sheet that wipes over the previous scene
      const tint = ['#f3ead8', '#efe3cc', '#f6eee0', '#ede0c6'][i % 4];
      const sheet = piece(L, { x: -40, y: -40, w: W + 80, h: H + 80, bg: tint, enter: i === 0 ? 'none' : (i % 2 ? 'slideR' : 'slideL'), delay: 0, scene: i, tornOff: false });
      sheet.wipe = true; sheet.inner.style.backgroundImage = 'none';
      (B[s.type] || B.news)(L, s, i);
      root.appendChild(L); layers.push(L);
    });
    // global header: channel image chip + red strip + date
    if (S.channel) piece(G, { x: 70, y: 170, w: 135, h: 135, enter: 'pop', delay: 0.05, rot: -4, scene: -1, style: 'padding:7px', html: `<img class="logo" src="${S.channel}">` });
    piece(G, { x: S.channel ? 215 : 90, y: 185, w: S.channel ? 440 : 560, h: 110, bg: 'var(--red)', enter: 'drop', delay: 0.1, rot: -1.5, scene: -1, cls: 'mitr', style: 'color:#fff;font-size:62px;font-weight:700;display:flex;align-items:center;justify-content:center', html: 'หุ้นอเมริกา', tape: ['right:-36px;top:-12px;transform:rotate(28deg)'] });
    if (S.script.date_th) piece(G, { x: 670, y: 200, w: 230, h: 88, enter: 'drop', delay: 0.15, rot: 3, scene: -1, cls: 'itim', style: 'font-size:38px;display:flex;align-items:center;justify-content:center;color:var(--ink)', html: esc(S.script.date_th) });
    const HOSTW = window.hostSVG ? 240 : 0;
    const sub = piece(G, { x: HOSTW ? 280 : 60, y: 1250, w: HOSTW ? 620 : 840, h: 150, bg: 'var(--ink)', enter: 'rise', delay: 0.2, rot: -0.8, scene: -1, cls: 'itim', style: 'color:#fff;font-size:60px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 24px;line-height:1.2' });
    subEl = sub.inner;
    discEl = document.createElement('div'); discEl.className = 'itim';
    discEl.style.cssText = 'position:absolute;left:' + (HOSTW ? 280 : 60) + 'px;width:' + (HOSTW ? 620 : 840) + 'px;top:1418px;text-align:center;font-size:30px;color:#6d6359;opacity:0;z-index:60';
    discEl.textContent = 'ไม่ใช่คำแนะนำการลงทุน · ข้อมูลเพื่อการศึกษาเท่านั้น';
    G.style.position = 'absolute'; G.style.inset = '0'; G.style.zIndex = 100;
    G.appendChild(discEl);
    if (HOSTW) {
      hostEl = document.createElement('div');
      hostEl.style.cssText = 'position:absolute;left:18px;top:1096px;width:' + HOSTW + 'px;height:' + Math.round(HOSTW * 600 / 440) + 'px;z-index:70;transform-origin:50% 100%';
      G.appendChild(hostEl);
    }
    layers.forEach(L => { L.style.display = 'block'; });
    document.querySelectorAll('.fit').forEach(el => fitText(el));
    pieces.forEach(p => { if (p.fit) fitText(p.inner); if (!p.tornOff && !p.wipe) torn(p.inner, p.seed * 97 + 11); else if (p.wipe) torn(p.inner, p.seed * 13, 14, 40); });
    layers.forEach(L => { L.style.display = 'none'; });
  };

  function sceneMood(i) {
    const sc = window.SHOW.script.scenes[i] || {};
    if (sc.mood) return sc.mood;
    if (sc.type === 'outro') return 'happy';
    if (sc.type === 'hook' && sc.change_pct != null) return sc.change_pct >= 0 ? 'happy' : 'worried';
    return 'talk';
  }
  function renderHost(t) {
    if (!hostEl) return;
    const i = Math.max(0, SC.findIndex((sc, k) => t >= sc.start && (k === SC.length - 1 || t < SC[k + 1].start)));
    const mood = sceneMood(i);
    const M = window.SHOW.mouth || [];
    const lv = M[Math.floor(t * 30)] || 0;
    const blink = ((t + 1.3) % 3.7) < 0.13;
    const key = mood + lv + blink;
    if (key !== hostKey) { hostEl.innerHTML = window.hostSVG(mood, lv, blink); hostKey = key; }
    const enter = ease((t - 0.25) / 0.5);
    const k = Math.floor(t * BOIL_FPS), r = rng(k * 17 + 5);
    hostEl.style.transform = `translateY(${(1 - enter) * 420 - lv * 2}px) rotate(${(r() - .5) * 1.6}deg)`;
  }

  window.render = function (t) {
    renderHost(t);
    SC.forEach((sc, i) => {
      const next = SC[i + 1];
      const vis = t >= sc.start && (!next || t < next.start + WIPE + 0.05);
      layers[i].style.display = vis ? 'block' : 'none';
    });
    const k = Math.floor(t * BOIL_FPS);
    pieces.forEach(p => {
      const st = p.scene >= 0 ? SC[p.scene].start : 0;
      const lt = t - st - p.delay;
      const dur = p.wipe ? WIPE : ENTER;
      const e = enterXform(p.grow ? 'none' : p.enter, lt / dur);
      if (p.grow) { const g = ease(lt / 0.55); p.inner.style.height = (p.hgt * g) + 'px'; p.inner.style.marginTop = (p.hgt * (1 - g)) + 'px'; e.o = lt > 0 ? 1 : 0; }
      const r = rng(k * 31 + p.seed * 7);
      const amp = p.wipe ? 0.3 : 1;
      const jr = (r() - .5) * 1.2 * amp, jx = (r() - .5) * 3 * amp, jy = (r() - .5) * 3 * amp;
      p.el.style.transform = `translate(${e.x + jx}px,${e.y + jy}px) rotate(${p.rot + e.r + jr}deg) scale(${e.s})`;
      p.el.style.opacity = e.o;
    });
    const cur = SUBS.find(s => t >= s.start && t < s.end);
    const txt = cur ? cur.text : '';
    if (subEl.textContent !== txt) { subEl.textContent = txt; subEl.style.fontSize = '60px'; fitText(subEl, 34); }
    discEl.style.opacity = clamp((t - (TOTAL - 8)) / 0.4);
  };
})();
