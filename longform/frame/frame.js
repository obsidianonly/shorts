// Opening / interlude / closing for the long-form videos (lemo page contract: READY, DUR, render(t), TEXTS).
(async function () {
  const SEG = await (await fetch('seg.json')).json();
  const $ = id => document.getElementById(id);
  const words = {
    opening: { kicker: 'หุ้นอเมริกา · เจาะลึก', head: SEG.show_title, sub: '', mood: 'happy' },
    interlude: { kicker: `บทที่ ${SEG.n}`, head: SEG.title, sub: '', mood: 'talk' },
    closing: { kicker: 'ขอบคุณที่ดูจนจบ', head: 'กดติดตามช่อง \u200bหุ้นอเมริกา', sub: 'มี Shorts หุ้นอเมริกาให้ดูทุกเช้า', mood: 'happy' },
  };
  const kind = SEG.id.startsWith('interlude') ? 'interlude' : SEG.id;
  const W = words[kind];
  // Chromium may break Thai mid-word. Wrap chunks in nowrap spans so lines only break between them.
  // Chunks = text split at U+200B (author-placed break hints) if any, else Intl.Segmenter('th') words.
  const seg = new Intl.Segmenter('th', { granularity: 'word' });
  const setThai = (id, text) => {
    const el = $(id); el.textContent = '';
    const chunks = text.includes('\u200b') ? text.split('\u200b') : [...seg.segment(text)].map(x => x.segment);
    for (const c of chunks) {
      const sp = document.createElement('span');
      sp.style.cssText = 'display:inline-block;white-space:pre';
      sp.textContent = c; el.appendChild(sp);
    }
  };
  setThai('kicker', W.kicker); setThai('head', W.head); setThai('sub', W.sub);
  const subsEl = LF.mountSubs($('stage'));
  subsEl.style.left = '1310px';   // keep subtitles right of the host
  subsEl.style.maxWidth = '1100px';
  const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  let lastHost = '';
  window.DUR = SEG.total;
  window.render = function (t) {
    const k = ease(t / 0.6);
    $('card').style.opacity = k;
    $('card').style.transform = `translateX(${(1 - k) * 80}px)`;
    $('host').style.transform = `translateY(${(1 - ease(t / 0.5)) * 120}px)`;
    const f = Math.min(SEG.mouth.length - 1, Math.floor(t * SEG.fps));
    const blink = (t % 3.7) > 3.58;
    const key = `${W.mood}|${SEG.mouth[f] || 0}|${blink}`;
    if (key !== lastHost) { $('host').innerHTML = hostSVG(W.mood, SEG.mouth[f] || 0, blink); lastHost = key; }
    LF.drawSubs(subsEl, SEG.subs, t);
  };
  window.TEXTS = function (t) {
    if (!(t > 0)) return [];   // card opacity is 0 only at t<=0
    // Report boxes at the final resting position: undo the card's current slide offset.
    const dx = new DOMMatrix(getComputedStyle($('card')).transform).m41;
    return ['kicker', 'head', 'sub'].filter(id => $(id).textContent).map(id => {
      const r = $(id).getBoundingClientRect();
      return { id, text: $(id).textContent, x0: r.left - dx, y0: r.top, x1: r.right - dx, y1: r.bottom };
    });
  };
  await document.fonts.load('700 40px Mitr'); await document.fonts.load('500 40px Mitr'); await document.fonts.load('40px Itim');
  await document.fonts.ready;
  window.render(0);
  window.READY = true;
})();
