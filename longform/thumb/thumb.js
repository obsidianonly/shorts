// 1280x720 YouTube thumbnail (lemo page contract: READY, DUR, render(t)). Spec: spec.json next to this page:
// {"text": ["line 1", "line 2"], "mood": "talk|happy|worried", "logos": ["NVDA", ...], "accent": "red|green|yellow",
//  "layout": "fan" (default, <= 6 logos) | "web" (<= 10 logos linked as a network)
//  | "domino" (no host: a red FED domino falling into <= 4 logo dominoes; optional "first": label on the red one)
//  | "board" (no host: a news-desk price board for one stock: ticker plate, split-flap "price", a "change" badge, <= 1 logo)
//  | "photo" (no host, no logos: a still from the episode's own film as the background, "bg" = path inside the episode,
//    copied to bg.jpg; an optional "badge" (big, accent) with a small "badge_label" above it, bottom left)}
(async function () {
  const spec = await (await fetch('spec.json')).json();
  const ACC = { red: '#ff3b3b', green: '#2bff88', yellow: '#ffd21f' };
  const accent = ACC[spec.accent] || ACC.red;
  const mood = ['talk', 'happy', 'worried'].includes(spec.mood) ? spec.mood : 'worried';
  const $ = id => document.getElementById(id);
  const seg = new Intl.Segmenter('th', { granularity: 'word' });
  const NS = 'http://www.w3.org/2000/svg';

  // background: faint grid + big chart line (red falling when the accent is red, green rising otherwise)
  const bg = $('bg');
  const up = spec.accent === 'green';
  const col = up ? '#2bff88' : '#ff3b3b';
  const pts = up ? [[0, 640], [150, 600], [260, 620], [420, 520], [560, 540], [740, 400], [900, 430], [1080, 250], [1280, 120]]
                 : [[0, 150], [160, 190], [300, 170], [470, 290], [620, 270], [800, 420], [960, 400], [1120, 560], [1280, 640]];
  const photo = spec.layout === 'photo';
  let g = '';
  for (let y = 60; y < 720; y += 90) g += `<line x1="0" x2="1280" y1="${y}" y2="${y}" stroke="#fff" stroke-opacity=".05" stroke-width="2"/>`;
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  g += `<path d="${d} L1280 720 L0 720Z" fill="${col}" fill-opacity=".10"/>`;
  g += `<path d="${d}" fill="none" stroke="${col}" stroke-opacity=".55" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>`;
  const e = pts[pts.length - 1], b = pts[pts.length - 2];
  const ang = Math.atan2(e[1] - b[1], e[0] - b[0]);
  g += `<g transform="translate(${e[0] - 40} ${e[1] + (up ? 40 : -40)}) rotate(${ang * 180 / Math.PI})" opacity=".55"><polygon points="40,0 -26,-34 -26,34" fill="${col}"/></g>`;
  bg.innerHTML = g;
  if (photo) {
    // the film still fills the frame; a dark wash from the left keeps the type readable ("wash" 0-1, lighter for bright pictures)
    const wash = Number.isFinite(spec.wash) ? spec.wash : .62;
    $('stage').style.background = '#000 url(bg.jpg) center/cover no-repeat';
    bg.innerHTML = '<defs><linearGradient id="wash" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#05070f" stop-opacity="' + wash + '"/>' +
      '<stop offset=".5" stop-color="#05070f" stop-opacity="' + wash * .3 + '"/><stop offset=".75" stop-color="#05070f" stop-opacity="0"/></linearGradient></defs>' +
      '<rect width="1280" height="720" fill="url(#wash)"/>';
  }

  const domino = spec.layout === 'domino', board = spec.layout === 'board';
  if (domino || board || photo) $('host').remove();
  else $('host').innerHTML = hostSVG(mood, mood === 'worried' ? 3 : mood === 'talk' ? 2 : 0, false);
  if (domino || board) $('text').classList.add('wide');
  if (photo) $('text').classList.add('photo');

  // text lines: Thai chunks never break (nowrap), each line shrinks to fit the text column
  const lines = (spec.text || []).slice(0, 2);
  const fills = ['#ffffff', accent];
  if (lines.length === 1) fills[0] = accent;
  const box = $('text');
  lines.forEach((t, i) => {
    const el = document.createElement('span'); el.className = 'line'; el.style.color = fills[i];
    for (const c of [...seg.segment(t)].map(x => x.segment)) {
      const s = document.createElement('span'); s.textContent = c; el.appendChild(s);
    }
    box.appendChild(el);
  });

  const web = spec.layout === 'web';
  if (board) {
    // ticker plate + split-flap price tiles + change badge (+ the company's logo tile), along the bottom
    const L = $('logos'); L.classList.add('board');
    const tick = (spec.logos || [])[0] || '';
    let h = `<div class="plate"><b>${spec.ticker || tick || '?'}</b></div><div class="flaps">`;
    // one flap per grapheme, so a Thai vowel stays with its consonant ("ปี" is one flap, not two)
    const gr = new Intl.Segmenter('th', { granularity: 'grapheme' });
    for (const ch of [...gr.segment(String(spec.price || ''))].map(x => x.segment)) h += `<span class="flap"><i>${ch}</i></span>`;
    h += '</div>';
    if (spec.change) h += `<div class="chg" style="background:${/^[▲+]/.test(spec.change) ? '#14a85a' : accent}">${spec.change}</div>`;
    L.innerHTML = h;
    if (tick) { const el = document.createElement('div'); el.className = 'tile bt'; const img = document.createElement('img'); img.src = `logos/${tick}.png`; el.appendChild(img); L.appendChild(el); }
    // a long ticker or price would push the badge off the frame: shrink the whole row to fit its box
    const fit = () => { L.style.transform = ''; const w = L.scrollWidth; if (w > 1184) { L.style.transformOrigin = 'left center'; L.style.transform = `scale(${(1184 / w).toFixed(3)})`; } };
    fit(); document.fonts.ready.then(fit);
  } else if (photo) {
    const L = $('logos'); L.classList.add('photo');
    if (spec.badge) L.innerHTML = `<div class="badge">${spec.badge_label ? `<small>${spec.badge_label}</small>` : ''}<b style="color:${accent}">${spec.badge}</b></div>`;
  } else if (domino) {
    // a chain of dominoes falling left to right, each leaning on the next: the first (accent, labelled) starts it.
    // logos: tickers, or built-in icons "@house" / "@bank" (drawn here, no file)
    const ICON = {
      house: `<svg viewBox="0 0 100 100"><path d="M10 50 L50 14 L90 50" fill="none" stroke="#111" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/><path d="M22 46 V88 H78 V46" fill="#111"/><rect x="42" y="62" width="16" height="26" fill="#f4efe3"/></svg>`,
      bank: `<svg viewBox="0 0 100 100"><path d="M8 36 L50 12 L92 36 Z" fill="#111"/><rect x="14" y="40" width="72" height="7" fill="#111"/><g fill="#111"><rect x="20" y="50" width="10" height="30"/><rect x="38" y="50" width="10" height="30"/><rect x="56" y="50" width="10" height="30"/><rect x="74" y="50" width="10" height="30" transform="translate(-4 0)"/></g><rect x="10" y="82" width="80" height="9" fill="#111"/></svg>` };
    const L = $('logos'); L.classList.add('domino');
    const logos = (spec.logos || []).slice(0, 4), n = logos.length + 1;
    const W = 160, H = 330, base = 372;
    const tilts = [56, 41, 27, 14, 3].slice(5 - n);
    const PIPS = [[1], [0, 2], [0, 1, 2], [0, 2, 3, 5], [0, 1, 2, 3, 4, 5]];
    let x = 70;
    for (let i = 0; i < n; i++) {
      const th = tilts[i] * Math.PI / 180;
      const el = document.createElement('div'); el.className = 'dom' + (i === 0 ? ' first' : '');
      el.style.left = x + 'px'; el.style.top = (base - H) + 'px';
      el.style.transform = `rotate(${tilts[i]}deg)`; el.style.zIndex = 10 - i;
      const top = document.createElement('div'); top.className = 'half';
      if (i === 0) { el.style.background = accent; top.innerHTML = `<b>${spec.first || 'FED'}</b>`; }
      else {
        const t = logos[i - 1];
        if (t.startsWith('@')) top.innerHTML = ICON[t.slice(1)] || '';
        else { const img = document.createElement('img'); img.src = `logos/${t}.png`; top.appendChild(img); }
      }
      const bot = document.createElement('div'); bot.className = 'half pips';
      if (i === 0) bot.innerHTML = '<b class="pct">%</b>';
      else for (let k = 0; k < 6; k++) bot.innerHTML += `<span style="opacity:${PIPS[(i + 1) % 5].includes(k) ? 1 : 0}"></span>`;
      el.append(top, bot);
      L.appendChild(el);
      // the next domino's left face sits where this one's top corner lands
      x = x + W + H * Math.sin(th) * 0.8 - W * (1 - Math.cos(th)) - 4;
    }
  } else if (!web) {
    // logos: white rounded tiles in a slight fan along the bottom right
    const logos = (spec.logos || []).slice(0, 6);
    const n = logos.length, step = n > 1 ? Math.min(176, (700 - 158) / (n - 1)) : 0;
    const x0 = (700 - (158 + step * (n - 1))) / 2;
    logos.forEach((t, i) => {
      const el = document.createElement('div'); el.className = 'tile';
      const mid = (n - 1) / 2;
      el.style.left = (x0 + i * step) + 'px';
      el.style.top = (20 + Math.abs(i - mid) * 6) + 'px';
      el.style.transform = `rotate(${(i - mid) * 5}deg)`;
      const img = document.createElement('img'); img.src = `logos/${t}.png`; el.appendChild(img);
      $('logos').appendChild(el);
    });
  } else {
    // "web": up to 10 logos as a linked network (the whole map, not one company), glowing links between them
    const L = $('logos'); L.classList.add('web');
    const P = [[95, 55], [300, 40], [505, 55], [700, 45], [195, 180], [405, 170], [610, 180], [95, 300], [305, 300], [520, 300]];
    const E = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6], [3, 6], [4, 7], [4, 8], [5, 8], [5, 9], [6, 9], [0, 5], [3, 5]];
    const logos = (spec.logos || []).slice(0, 10), n = logos.length;
    let svg = `<svg width="780" height="370" viewBox="0 0 780 370" style="position:absolute;left:0;top:0;overflow:visible">`;
    for (const [a, b] of E) if (a < n && b < n)
      svg += `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="${accent}" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
    L.innerHTML = svg + '</svg>';
    logos.forEach((t, i) => {
      const el = document.createElement('div'); el.className = 'tile sm';
      el.style.left = (P[i][0] - 54) + 'px'; el.style.top = (P[i][1] - 54) + 'px';
      el.style.transform = `rotate(${((i * 37) % 11) - 5}deg)`;
      const img = document.createElement('img'); img.src = `logos/${t}.png`; el.appendChild(img);
      L.appendChild(el);
    });
  }

  await document.fonts.load('700 100px Mitr');
  await document.fonts.ready;
  await Promise.all([...document.images].filter(i => i.src).map(i => i.decode().catch(() => {})));
  const colW = domino || board ? 1180 : web ? 800 : photo ? 700 : 760, maxPx = domino ? 150 : board ? 165 : web ? 132 : photo ? 150 : 170, minPx = 60;
  box.querySelectorAll('.line').forEach(el => {
    el.style.fontSize = maxPx + 'px';
    const w = el.getBoundingClientRect().width;
    el.style.fontSize = Math.max(minPx, Math.min(maxPx, Math.floor(maxPx * colW / w))) + 'px';
  });
  window.DUR = 1;
  window.render = function () {};
  window.READY = true;
})();
