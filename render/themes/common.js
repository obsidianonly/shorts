// Shared runtime for the themed Shorts (render/themed.html). render.js sets window.SHOW, calls build(), then
// render(t) for every frame. A theme registers THEMES[name] = {fonts, build(show), render(t)} and uses TK helpers.
// Design: docs/superpowers/specs/2026-12-10-themed-shorts-design.md
(function () {
  const W = 1080, H = 1920;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeIn = t => Math.pow(clamp(t), 3);
  const inOut = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const back = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmtPct = v => (v > 0 ? '▲' : v < 0 ? '▼' : '') + Math.abs(v).toFixed(1) + '%';
  const graphemes = s => [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(String(s || ''))].map(x => x.segment);

  const TK = window.TK = { W, H, rng, clamp, ease, easeIn, inOut, back, esc, fmtPct, graphemes, nodes: [] };
  window.THEMES = window.THEMES || {};

  // ---------- timing ----------
  TK.init = function (S) {
    TK.S = S; TK.SC = S.timing.scenes; TK.SUBS = S.timing.subs || []; TK.TOTAL = S.timing.total;
    TK.script = S.script; TK.scenes = S.script.scenes; TK.nodes = [];
  };
  TK.sceneIndex = t => { let i = 0; TK.SC.forEach((sc, k) => { if (t >= sc.start) i = k; }); return i; };
  TK.start = i => (i < 0 ? 0 : TK.SC[i].start);
  TK.end = i => TK.SC[i].end;
  TK.local = (t, i) => t - TK.start(i);
  TK.dur = i => TK.SC[i].end - TK.SC[i].start;
  // spread n cues over the first part of scene i (so items keep arriving while the voice talks)
  TK.cues = (i, n, first = 0.35, share = 0.6) => {
    const span = Math.max(0.6, TK.dur(i) * share - first);
    return Array.from({ length: n }, (_, k) => first + (n > 1 ? span * k / (n - 1) : 0));
  };

  // ---------- animated nodes ----------
  // anim(p) -> {x, y, s, sx, sy, r, o}; p = progress 0..1 (>= 1 = at rest)
  const A = {
    none: () => ({}),
    fade: p => ({ o: clamp(p) }),
    pop: p => ({ s: Math.max(0.001, back(p)) }),
    rise: p => ({ y: (1 - back(p)) * 360 }),
    drop: p => ({ y: (1 - back(p)) * -360 }),
    slideL: p => ({ x: (1 - ease(p)) * -1200 }),
    slideR: p => ({ x: (1 - ease(p)) * 1200 }),
    flip: p => ({ sy: Math.max(0.001, back(p)) }),
    flipX: p => ({ sx: Math.max(0.001, back(p)) }),
    grow: p => ({ sy: Math.max(0.001, ease(p)) }),
    // 2.6x -> 1x in the first 35 % (ease-in), then a damped bounce
    slam: p => {
      if (p < 0.35) { const q = easeIn(p / 0.35); return { s: 2.6 - 1.6 * q, r: (1 - q) * -12, o: clamp(p * 8) }; }
      const q = Math.min(1, (p - 0.35) / 0.65); return { s: 1 + Math.cos(q * Math.PI * 3) * 0.06 * (1 - q) };
    },
    print: p => ({ s: 1.1 - 0.1 * ease(p), o: clamp(p * 6) }),
  };
  TK.anims = A;

  TK.node = function (parent, o) {
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;left:${o.x || 0}px;top:${o.y || 0}px;` + (o.w != null ? `width:${o.w}px;` : '') + (o.h != null ? `height:${o.h}px;` : '') + (o.origin ? `transform-origin:${o.origin};` : '') + (o.style || '');
    if (o.cls) el.className = o.cls;
    if (o.html != null) el.innerHTML = o.html;
    parent.appendChild(el);
    const rec = { el, scene: o.scene == null ? -1 : o.scene, at: o.at || 0, anim: o.anim || 'pop', dur: o.dur || 0.45,
      idle: o.idle == null ? 2 : o.idle, rot: o.rot || 0, seed: TK.nodes.length * 7 + 3, tick: o.tick, keep: o.keep };
    TK.nodes.push(rec);
    return rec;
  };

  TK.animate = function (t) {
    TK.nodes.forEach(n => {
      const lt = t - TK.start(n.scene) - n.at;
      if (lt < 0 && !n.keep) { n.el.style.opacity = 0; if (n.tick) n.tick(lt, t); return; }
      const p = n.dur > 0 ? lt / n.dur : 1;
      const f = Object.assign({ x: 0, y: 0, s: 1, sx: 1, sy: 1, r: 0, o: 1 }, (A[n.anim] || A.pop)(p));
      const k = n.idle, sd = n.seed;
      const ix = k ? Math.sin(t * 0.9 + sd) * k : 0, iy = k ? Math.cos(t * 0.7 + sd * 1.3) * k * 0.7 : 0, ir = k ? Math.sin(t * 0.55 + sd) * k * 0.06 : 0;
      n.el.style.opacity = f.o;
      n.el.style.transform = `translate(${(f.x + ix).toFixed(2)}px,${(f.y + iy).toFixed(2)}px) rotate(${(n.rot + f.r + ir).toFixed(3)}deg) scale(${(f.s * f.sx).toFixed(4)},${(f.s * f.sy).toFixed(4)})`;
      if (n.tick) n.tick(lt, t);
    });
  };

  // slow push + drift on a scene's camera group: never still
  TK.camera = function (el, t, i, o = {}) {
    const lt = TK.local(t, i), d = Math.max(1, TK.dur(i));
    const z = 1 + (o.push == null ? 0.06 : o.push) * inOut(lt / d) + (o.pulse || 0) * Math.max(0, Math.cos(lt * Math.PI * 2 * 2)) ;
    const dx = Math.sin(lt * 0.5 + i) * (o.drift == null ? 10 : o.drift), dy = Math.cos(lt * 0.4 + i * 2) * (o.drift == null ? 8 : o.drift);
    const sh = o.shake ? o.shake(lt) : 0, r = rng(Math.floor(t * 30) * 13 + i);
    el.style.transformOrigin = o.origin || '50% 45%';
    el.style.transform = `translate(${(dx + (r() - .5) * 2 * sh).toFixed(2)}px,${(dy + (r() - .5) * 2 * sh).toFixed(2)}px) scale(${z.toFixed(4)})`;
  };
  // quadratic-decay shake amount for hits at given local times: [[time, px], ...]
  TK.shake = hits => lt => hits.reduce((a, [h, px]) => { const q = (lt - h) / 0.35; return q >= 0 && q < 1 ? Math.max(a, px * (1 - q) * (1 - q)) : a; }, 0);

  // ---------- text ----------
  TK.fit = function (el, min = 28) {
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while ((el.scrollHeight > el.clientHeight + 4 || el.scrollWidth > el.clientWidth + 4) && fs > min) { fs -= 2; el.style.fontSize = fs + 'px'; }
  };
  TK.fitAll = root => root.querySelectorAll('.fit').forEach(el => TK.fit(el, +(el.dataset.min || 28)));

  // subtitle chunk at time t, with one keyword: a token with a digit, else the longest word
  TK.keyOf = function (text) {
    const words = String(text).split(/\s+/).filter(Boolean);
    if (words.length < 2) return '';
    const num = words.find(w => /\d/.test(w));
    if (num) return num;
    return words.reduce((a, w) => (graphemes(w).length > graphemes(a).length ? w : a), '');
  };
  // before the first chunk -> the first chunk (start -1: shown without an entry animation, so frame 0 has text);
  // after the last chunk -> the last chunk stays up
  TK.sub = function (t) {
    const S = TK.SUBS; if (!S.length) return null;
    let k = S.findIndex(s => t >= s.start && t < s.end);
    if (k < 0) k = t < S[0].start ? 0 : t >= S[S.length - 1].end ? S.length - 1 : -1;
    if (k < 0) return null;
    const s = S[k];
    return { idx: k, text: s.text, key: TK.keyOf(s.text), start: k === 0 && t < s.start ? -1 : s.start, end: s.end };
  };
  TK.subHTML = (text, key, cls = 'key') => {
    if (!key) return esc(text);
    const at = text.indexOf(key);
    return at < 0 ? esc(text) : esc(text.slice(0, at)) + `<span class="${cls}">${esc(key)}</span>` + esc(text.slice(at + key.length));
  };
  TK.DISCLAIMER = 'ไม่ใช่คำแนะนำการลงทุน · ข้อมูลเพื่อการศึกษาเท่านั้น';
  TK.disclaimer = t => clamp((t - (TK.TOTAL - 8)) / 0.4);

  // ---------- logos and data ----------
  // logo_bg comes from make_video.logo_background() as the classic template's CSS variables
  const BG = { 'var(--ink)': '#1d1a17', 'var(--white)': '#fffdf7' };
  TK.logo = ticker => { const b = (TK.S.logo_bg || {})[ticker] || '#fffdf7'; return { src: (TK.S.logos || {})[ticker], bg: BG[b] || b }; };
  TK.logoHTML = (ticker, pad = 12) => {
    const l = TK.logo(ticker);
    return `<div style="width:100%;height:100%;background:${l.bg};padding:${pad}px;display:flex;align-items:center;justify-content:center">` +
      (l.src ? `<img src="${l.src}" style="max-width:100%;max-height:100%;object-fit:contain">` : `<b style="font-size:40px">${esc(ticker)}</b>`) + '</div>';
  };
  TK.trend = v => (v === 'up' ? 1 : v === 'down' ? -1 : 0);

  // ---------- halftone dots on a canvas ----------
  // density(x, y) -> 0..1; dots on a grid rotated by angle (deg), radius = density * step * k
  TK.dots = function (ctx, o) {
    const { step = 22, angle = 45, color = '#000', k = 0.7, density, x0 = 0, y0 = 0, w = ctx.canvas.width, h = ctx.canvas.height } = o;
    const a = angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), R = Math.hypot(w, h);
    const cx = x0 + w / 2, cy = y0 + h / 2;
    ctx.fillStyle = color; ctx.beginPath();
    for (let u = -R / 2; u <= R / 2; u += step) for (let v = -R / 2; v <= R / 2; v += step) {
      const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca;
      if (x < x0 - step || y < y0 - step || x > x0 + w + step || y > y0 + h + step) continue;
      const d = density(x, y); if (d <= 0.02) continue;
      const r = Math.min(1, d) * step * k; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
  };
  TK.canvas = (parent, w, h, style = '') => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;` + style; parent.appendChild(c); return c;
  };

  // ---------- entry points ----------
  window.build = function () {
    const S = window.SHOW, T = window.THEMES[S.theme];
    if (!T) throw new Error('unknown theme ' + S.theme);
    TK.init(S); T.build(S);
    // frame 0 must be full: a hook builds its own full first frame; any other first scene starts at rest
    if ((S.script.scenes[0] || {}).type !== 'hook') TK.nodes.forEach(n => { if (n.scene === 0) n.at = Math.min(n.at, -2); });
  };
  window.render = function (t) { window.THEMES[window.SHOW.theme].render(t); };
})();
