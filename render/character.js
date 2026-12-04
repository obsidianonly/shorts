// Host character "น้องกราฟ" as an animatable SVG (same design as assets/character/nong-graph.html).
// window.hostSVG(mood, mouthLevel 0..3, blink) -> SVG string.  mood: 'talk' | 'happy' | 'worried'
(function () {
  const C = {
    skin: '#f9d9bd', skinS: '#efbd98', blush: '#f59b8c', hair: '#232036', hairS: '#3a3654', green: '#2fb36a',
    red: '#d62828', redS: '#a51d1d', cream: '#fffdf7', ink: '#1d1a17', iris: '#5a3a22', mouth: '#8e1f24', tongue: '#f07a7a'
  };
  const eye = (cx, mood, blink) => {
    if (blink || mood === 'happy') {
      return mood === 'happy' && !blink
        ? `<path d="M${cx - 24} 372 Q${cx} 344 ${cx + 24} 372" stroke="${C.ink}" stroke-width="9" fill="none" stroke-linecap="round"/>`
        : `<path d="M${cx - 22} 368 Q${cx} 378 ${cx + 22} 368" stroke="${C.ink}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
    }
    const dy = mood === 'worried' ? 3 : 0;
    return `<ellipse cx="${cx}" cy="366" rx="23" ry="${mood === 'worried' ? 27 : 29}" fill="#fff"/>
      <ellipse cx="${cx + 3}" cy="${369 + dy}" rx="16" ry="19" fill="${C.iris}"/>
      <ellipse cx="${cx + 3}" cy="${371 + dy}" rx="9" ry="11" fill="${C.ink}"/>
      <circle cx="${cx + 9}" cy="${361 + dy}" r="6" fill="#fff"/><circle cx="${cx - 4}" cy="${378 + dy}" r="3" fill="#fff"/>`;
  };
  const BROWS = {
    talk: 'M212 312 Q238 300 262 310|M338 310 Q362 300 388 312',
    happy: 'M212 306 Q238 290 262 302|M338 302 Q362 290 388 306',
    worried: 'M214 302 Q238 306 262 318|M338 318 Q362 306 386 302',
  };
  function mouth(mood, lv) {
    if (lv <= 0) {
      if (mood === 'worried') return `<path d="M276 446 Q300 430 324 446" stroke="${C.mouth}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
      if (mood === 'happy') return `<path d="M262 428 Q300 470 338 428 Q300 440 262 428Z" fill="${C.mouth}"/>`;
      return `<path d="M276 436 Q300 454 324 436" stroke="${C.mouth}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    }
    const w = [0, 20, 26, 32][lv] + (mood === 'happy' ? 6 : 0);
    const h = [0, 14, 26, 38][lv];
    const top = mood === 'worried' ? 438 : 430;
    return `<path d="M${300 - w} ${top} Q300 ${top - 6} ${300 + w} ${top} Q${300 + w * 0.9} ${top + h * 1.6} 300 ${top + h * 1.7} Q${300 - w * 0.9} ${top + h * 1.6} ${300 - w} ${top}Z" fill="${C.mouth}"/>
      ${lv >= 2 ? `<path d="M${300 - w * 0.8} ${top + 1} Q300 ${top - 3} ${300 + w * 0.8} ${top + 1} L${300 + w * 0.7} ${top + 8} Q300 ${top + 5} ${300 - w * 0.7} ${top + 8}Z" fill="#fff"/>` : ''}
      <ellipse cx="300" cy="${top + h * 1.25}" rx="${w * 0.55}" ry="${Math.max(4, h * 0.35)}" fill="${C.tongue}"/>`;
  }
  function arm(mood) {
    if (mood === 'happy')
      return `<path d="M420 562 Q470 522 478 470" stroke="${C.red}" stroke-width="52" fill="none" stroke-linecap="round"/>
        <rect x="452" y="410" width="56" height="58" rx="22" fill="${C.skin}"/><rect x="470" y="374" width="22" height="50" rx="11" fill="${C.skin}"/>`;
    if (mood === 'worried')
      return `<path d="M170 642 Q130 562 210 522" stroke="${C.red}" stroke-width="52" fill="none" stroke-linecap="round"/><circle cx="236" cy="512" r="30" fill="${C.skin}"/>`;
    return `<path d="M420 572 Q490 542 500 482" stroke="${C.red}" stroke-width="52" fill="none" stroke-linecap="round"/>
      <circle cx="502" cy="454" r="30" fill="${C.skin}"/><rect x="510" y="392" width="20" height="60" rx="10" fill="${C.skin}" transform="rotate(25 520 422)"/>`;
  }
  window.hostSVG = function (mood, lv, blink) {
    const [b1, b2] = BROWS[mood].split('|');
    return `<svg viewBox="100 30 440 600" width="100%" height="100%" style="overflow:visible">
    <defs>
      <filter id="hsh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="3" dy="5" stdDeviation="1.2" flood-color="#000" flood-opacity=".25"/></filter>
      <linearGradient id="htips" x1="0" y1="1" x2="0" y2="0"><stop offset=".55" stop-color="${C.hair}"/><stop offset="1" stop-color="${C.green}"/></linearGradient>
      <clipPath id="hhead"><path d="M150 330 Q148 190 300 186 Q452 190 450 330 Q452 470 300 486 Q148 470 150 330Z"/></clipPath>
    </defs>
    <g filter="url(#hsh)">
      <path d="M118 722 Q120 522 300 507 Q480 522 482 722Z" fill="${C.red}"/>
      <path d="M300 507 Q480 522 482 722 L380 722 Q400 572 300 542Z" fill="${C.redS}" opacity=".55"/>
      <path d="M190 522 Q300 582 410 522 Q380 562 300 568 Q220 562 190 522Z" fill="${C.redS}"/>
      <path d="M268 562 L262 642 M332 562 L338 642" stroke="${C.cream}" stroke-width="7" stroke-linecap="round"/>
      <g transform="translate(300 667)"><rect x="-56" y="-26" width="112" height="52" rx="10" fill="${C.cream}"/><polygon points="-38,12 -22,-14 -6,12" fill="${C.green}"/><text x="18" y="12" font-family="Mitr" font-weight="700" font-size="30" fill="${C.red}" text-anchor="middle">US</text></g>
      ${arm(mood)}
    </g>
    <path d="M268 470 L268 517 Q300 532 332 517 L332 470Z" fill="${C.skinS}"/>
    <g filter="url(#hsh)"><ellipse cx="150" cy="352" rx="26" ry="34" fill="${C.skin}"/><ellipse cx="450" cy="352" rx="26" ry="34" fill="${C.skin}"/>
      <path d="M150 330 Q148 190 300 186 Q452 190 450 330 Q452 470 300 486 Q148 470 150 330Z" fill="${C.skin}"/></g>
    <g clip-path="url(#hhead)"><path d="M380 200 Q470 300 420 480 L470 480 L470 190Z" fill="${C.skinS}" opacity=".6"/><rect x="140" y="180" width="320" height="140" fill="${C.skinS}" opacity=".35"/></g>
    <g filter="url(#hsh)">
      <path d="M136 330 Q120 240 150 205 L132 150 L196 176 L210 104 L262 160 L296 70 L336 142 L388 52 L408 150 L470 120 L452 205 Q480 250 462 330 Q448 262 404 248 Q372 290 300 262 Q232 292 196 250 Q160 270 136 330Z" fill="url(#htips)"/>
      <path d="M196 250 Q232 292 300 262 Q260 268 236 250Z" fill="${C.hairS}"/>
      <polyline points="132,150 196,176 210,104 262,160 296,70 336,142 388,52 408,150 470,120" fill="none" stroke="#7df0ac" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>
    </g>
    <ellipse cx="198" cy="420" rx="26" ry="15" fill="${C.blush}" opacity=".55"/><ellipse cx="402" cy="420" rx="26" ry="15" fill="${C.blush}" opacity=".55"/>
    <path d="${b1}" stroke="${C.hair}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="${b2}" stroke="${C.hair}" stroke-width="11" fill="none" stroke-linecap="round"/>
    ${eye(238, mood, blink)}${eye(362, mood, blink)}
    <g fill="none" stroke="${C.ink}" stroke-width="9"><circle cx="238" cy="368" r="48"/><circle cx="362" cy="368" r="48"/><path d="M286 362 Q300 350 314 362"/><path d="M190 360 L160 350 M410 360 L440 350"/></g>
    <path d="M206 344 L222 330 M216 356 L240 334 M330 344 L346 330 M340 356 L364 334" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>
    ${mood === 'worried' ? `<path d="M390 300 q10 22 0 30 q-10 -8 0 -30Z" fill="#8fd3ff"/>` : ''}
    <path d="M296 404 Q304 414 296 420" stroke="${C.skinS}" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${mouth(mood, lv)}
    </svg>`;
  };
})();
