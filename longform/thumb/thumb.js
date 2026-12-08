// 1280x720 YouTube thumbnail (lemo page contract: READY, DUR, render(t)). Spec: spec.json next to this page:
// {"text": ["line 1", "line 2"], "mood": "talk|happy|worried", "logos": ["NVDA", ...], "accent": "red|green|yellow",
//  "layout": "fan" (default, <= 6 logos) | "web" (<= 10 logos linked as a network),
//  "stamps": [{"text": "-57%", "sub": "2008"}, ...] (<= 3 rubber stamps in the logo area; for stories with no company)}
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
  let g = '';
  for (let y = 60; y < 720; y += 90) g += `<line x1="0" x2="1280" y1="${y}" y2="${y}" stroke="#fff" stroke-opacity=".05" stroke-width="2"/>`;
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  g += `<path d="${d} L1280 720 L0 720Z" fill="${col}" fill-opacity=".10"/>`;
  g += `<path d="${d}" fill="none" stroke="${col}" stroke-opacity=".55" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>`;
  const e = pts[pts.length - 1], b = pts[pts.length - 2];
  const ang = Math.atan2(e[1] - b[1], e[0] - b[0]);
  g += `<g transform="translate(${e[0] - 40} ${e[1] + (up ? 40 : -40)}) rotate(${ang * 180 / Math.PI})" opacity=".55"><polygon points="40,0 -26,-34 -26,34" fill="${col}"/></g>`;
  bg.innerHTML = g;

  $('host').innerHTML = hostSVG(mood, mood === 'worried' ? 3 : mood === 'talk' ? 2 : 0, false);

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
  const stamps = (spec.stamps || []).slice(0, 3);
  if (stamps.length && !(spec.logos || []).length) {
    // rubber stamps (big number + small label) tilted along the bottom right, in the accent colour
    const n = stamps.length, w = 210, step = n > 1 ? Math.min(235, (700 - w) / (n - 1)) : 0;
    const x0 = (700 - (w + step * (n - 1))) / 2;
    stamps.forEach((st, i) => {
      const el = document.createElement('div'); el.className = 'stamp';
      el.style.color = accent;
      el.style.left = (x0 + i * step) + 'px'; el.style.top = (10 + (i % 2) * 22) + 'px';
      el.style.transform = `rotate(${[-8, 6, -4][i]}deg)`;
      const b = document.createElement('b'); b.textContent = st.text || '';
      const sub = document.createElement('i'); sub.textContent = st.sub || '';
      el.append(b, sub); $('logos').appendChild(el);
    });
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
  await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
  const colW = web ? 800 : 760, maxPx = web ? 132 : 170, minPx = 60;
  box.querySelectorAll('.line').forEach(el => {
    el.style.fontSize = maxPx + 'px';
    const w = el.getBoundingClientRect().width;
    el.style.fontSize = Math.max(minPx, Math.min(maxPx, Math.floor(maxPx * colW / w))) + 'px';
  });
  window.DUR = 1;
  window.render = function () {};
  window.READY = true;
})();
