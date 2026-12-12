// Flat folk-tale vector kit for the storybook Shorts (render/storybook.html).
// Every function returns an SVG string. Works in the browser (window.SB) and in Node (module.exports)
// so stills can be previewed without a browser: node render/storybook/still.js <scene> <t> > x.svg
(function (root) {
  const C = {
    night: '#24163a', plum: '#35204d', plum2: '#47295f', plum3: '#5a3874', lav: '#76579a', lav2: '#9779b6', lav3: '#bba0d4',
    pale: '#e7d8f0', skin: '#c9875b', skinS: '#a86b45', skinL: '#dc9d6e', hair: '#25152d', cream: '#f0e4d0', creamS: '#d3c2a7',
    mustard: '#d9a23d', mustardS: '#ac7a22', saffron: '#e3813a', saffronS: '#b85f27', white: '#f4efe9', whiteS: '#cfc4d4',
    orange: '#f2964a', gold: '#f5c754', goldS: '#d39a2c', green: '#86b67c', greenS: '#5f8f5d', grey: '#8b8094', greyS: '#675d70',
    lip: '#7c3d3b', sack: '#b98957', sackS: '#94683e', bark: '#3a2440', storm: '#1c1428', storm2: '#2c2240',
  };
  const f = n => (Math.round(n * 100) / 100);
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const clamp = t => Math.max(0, Math.min(1, t));
  const ease = t => { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  const g = (tr, body, extra = '') => `<g transform="${tr}" ${extra}>${body}</g>`;
  // blink: closed for ~0.14 s every few seconds, offset by seed
  const blinkAt = (t, seed = 0) => { const p = (t + seed * 1.7) % 3.9; return p < 0.07 ? p / 0.07 : p < 0.14 ? (0.14 - p) / 0.07 : 0; };

  // ---------- sky / scenery ----------
  function sky(top, bottom, id) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
      <rect x="-400" y="-400" width="1880" height="2720" fill="url(#${id})"/>`;
  }
  function moon(x, y, r, t = 0, crescent = false) {
    const glow = `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${C.pale}" opacity="${f(0.06 + 0.015 * Math.sin(t * 1.3))}"/><circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="${C.pale}" opacity="0.08"/>`;
    if (crescent) return glow + `<path d="M${x},${y - r} A${r},${r} 0 1,0 ${x},${y + r} A${f(r * 1.3)},${f(r * 1.3)} 0 0,1 ${x},${y - r}Z" fill="${C.pale}"/>`;
    return glow + `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.pale}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.16}" fill="${C.lav3}" opacity="0.45"/><circle cx="${x + r * 0.35}" cy="${y + r * 0.3}" r="${r * 0.1}" fill="${C.lav3}" opacity="0.4"/>`;
  }
  function stars(t, n, seed, area = [0, 0, 1080, 900]) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = area[0] + r() * area[2], y = area[1] + r() * area[3], sz = 1.5 + r() * 3, ph = r() * 6;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(sz)}" fill="${C.pale}" opacity="${f(0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 + ph)))}"/>`;
    }
    return s;
  }
  function hill(d, fill, op = 1) { return `<path d="${d}" fill="${fill}" opacity="${op}"/>`; }
  function cloud(x, y, s, fill, op = 1) {
    return g(`translate(${f(x)},${f(y)}) scale(${s})`, `<path d="M-160,40 C-200,40 -205,-10 -165,-18 C-170,-70 -100,-85 -75,-45 C-55,-105 40,-110 55,-40 C80,-75 150,-60 140,-10 C190,-10 195,40 150,40Z" fill="${fill}" opacity="${op}"/>`);
  }
  function fireflies(t, n, seed, area) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const bx = area[0] + r() * area[2], by = area[1] + r() * area[3], ph = r() * 6, sp = 0.4 + r() * 0.5;
      const x = bx + Math.sin(t * sp + ph) * 40, y = by + Math.cos(t * sp * 0.8 + ph * 2) * 30;
      const o = 0.3 + 0.7 * Math.max(0, Math.sin(t * 1.6 + ph));
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="16" fill="${C.gold}" opacity="${f(o * 0.18)}"/><circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#fff3c4" opacity="${f(o)}"/>`;
    }
    return s;
  }
  function rain(t, n, seed, area, color = C.lav3, op = 0.5) {
    const r = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x0 = area[0] + r() * area[2], sp = 900 + r() * 500, ph = r();
      const y = area[1] + ((ph * area[3] + t * sp) % area[3]), x = x0 - (y - area[1]) * 0.18;
      s += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x - 9)}" y2="${f(y + 46)}" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity="${op}"/>`;
    }
    return s;
  }
  function lightning(x, y, s, op) {
    if (op <= 0.01) return '';
    return g(`translate(${x},${y}) scale(${s})`, `<path d="M0,0 L-40,140 L5,140 L-30,300 L70,110 L22,110 L55,0Z" fill="#fff6d8" opacity="${f(op)}"/>`);
  }

  // ---------- trees ----------
  function trunk(h, w = 26, col = C.bark) { return `<path d="M${-w / 2},0 C${-w / 2},${-h * 0.5} ${-w * 0.3},${-h * 0.8} ${-w * 0.15},${-h} L${w * 0.15},${-h} C${w * 0.3},${-h * 0.8} ${w / 2},${-h * 0.5} ${w / 2},0Z" fill="${col}"/>`; }
  function roundTree(x, y, s, o = {}) {
    const leaf = o.leaf || C.lav2, leafS = o.leafS || C.lav, fruit = o.fruit, seed = o.seed || 1, sway = o.sway || 0;
    const r = rng(seed);
    let fr = '';
    if (fruit) for (let i = 0; i < (o.nf || 7); i++) { const a = r() * 6.28, d = 30 + r() * 70; fr += `<circle cx="${f(Math.cos(a) * d * 1.2)}" cy="${f(-175 + Math.sin(a) * d)}" r="${f(9 + r() * 5)}" fill="${fruit}"/>`; }
    const body = trunk(150, 30) + `<path d="M-6,-110 L-48,-150 M6,-120 L46,-160" stroke="${C.bark}" stroke-width="10" stroke-linecap="round"/>` +
      g(`rotate(${f(sway)},0,-120)`, `<circle cx="-62" cy="-160" r="72" fill="${leafS}"/><circle cx="58" cy="-165" r="70" fill="${leafS}"/><circle cx="0" cy="-215" r="88" fill="${leaf}"/><circle cx="-55" cy="-175" r="62" fill="${leaf}"/><circle cx="52" cy="-180" r="60" fill="${leaf}"/><path d="M-30,-250 C-10,-270 25,-268 40,-250" stroke="${C.lav3}" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.6"/>` + fr);
    return g(`translate(${f(x)},${f(y)}) scale(${f(s)})`, body);
  }
  function leafyTree(x, y, s, o = {}) {   // drooping-leaf tree like a mango tree, for close-ups
    const leaf = o.leaf || C.lav2, leaf2 = o.leaf2 || C.lav3, seed = o.seed || 3, t = o.t || 0;
    const r = rng(seed); let leaves = '';
    for (let i = 0; i < (o.n || 34); i++) {
      const a = -Math.PI * (0.05 + r() * 0.9), d = 60 + r() * 210, cx = Math.cos(a) * d * 1.25, cy = -330 + Math.sin(a) * d * 0.75 + 80;
      const rot = f(a * 57.3 + 90 + Math.sin(t * 1.2 + i) * 4);
      leaves += `<path transform="translate(${f(cx)},${f(cy)}) rotate(${rot})" d="M0,0 C18,20 18,60 0,90 C-18,60 -18,20 0,0Z" fill="${r() < 0.5 ? leaf : leaf2}"/>`;
    }
    let fr = '';
    if (o.fruit) for (let i = 0; i < (o.nf || 9); i++) { const x2 = -190 + r() * 380, y2 = -300 + r() * 160, sw = Math.sin(t * 1.5 + i) * 3; fr += g(`translate(${f(x2)},${f(y2)}) rotate(${f(sw)})`, `<line x1="0" y1="-26" x2="0" y2="0" stroke="${C.bark}" stroke-width="3"/><ellipse cx="0" cy="16" rx="15" ry="20" fill="${o.fruit}"/><ellipse cx="-5" cy="10" rx="4" ry="7" fill="#fff" opacity="0.35"/>`); }
    const br = `<path d="M0,-150 C-40,-220 -120,-260 -190,-270 M0,-170 C30,-240 110,-280 180,-285 M0,-200 C0,-260 -10,-300 -20,-340" stroke="${C.bark}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
    const crown = `<ellipse cx="0" cy="-320" rx="270" ry="150" fill="${C.lav}"/><ellipse cx="-140" cy="-280" rx="150" ry="100" fill="${C.lav}"/><ellipse cx="140" cy="-285" rx="150" ry="100" fill="${C.lav}"/>`;
    return g(`translate(${f(x)},${f(y)}) scale(${f(s)})`, trunk(260, 52) + br + crown + leaves + fr);
  }
  function witheredTree(x, y, s, o = {}) {
    const tilt = o.tilt || 0, op = o.op == null ? 1 : o.op;
    const body = trunk(230, 40, C.greyS) +
      `<path d="M0,-150 C-30,-200 -90,-230 -130,-290 M-70,-215 L-110,-210 M0,-170 C40,-230 90,-250 120,-300 M80,-250 L120,-240 M0,-210 C5,-260 -5,-300 10,-350" stroke="${C.greyS}" stroke-width="13" fill="none" stroke-linecap="round"/>` +
      `<ellipse cx="-128" cy="-292" rx="12" ry="18" fill="#8a6a55"/><ellipse cx="118" cy="-302" rx="11" ry="16" fill="#8a6a55"/>`;
    return g(`translate(${f(x)},${f(y)}) rotate(${f(tilt)}) scale(${f(s)})`, body, `opacity="${f(op)}"`);
  }
  function sapling(x, y, s, grow, t = 0) {
    const k = Math.max(0.001, grow);
    const sw = Math.sin(t * 1.4) * 3;
    const body = `<path d="M0,0 C4,-60 -4,-120 0,-180" stroke="${C.greenS}" stroke-width="10" fill="none" stroke-linecap="round"/>` +
      g(`rotate(${f(sw)},0,-120)`, `<path d="M0,-120 C-40,-130 -70,-170 -80,-200 C-40,-200 -10,-170 0,-120Z" fill="${C.green}"/><path d="M0,-150 C40,-160 70,-200 80,-230 C40,-230 10,-200 0,-150Z" fill="${C.green}"/><path d="M0,-180 C-12,-210 -8,-245 6,-265 C20,-240 14,-205 0,-180Z" fill="${C.green}"/>`) +
      `<ellipse cx="0" cy="4" rx="70" ry="14" fill="${C.bark}" opacity="0.6"/>`;
    return g(`translate(${f(x)},${f(y)}) scale(${f(s * k)})`, body);
  }

  // ---------- people ----------
  function eye(cx, cy, w, h, blink, look = 0, lid = 0) {   // almond eye, blink 0..1 closes it
    const k = 1 - 0.92 * clamp(blink), hh = h * k;
    const shape = `M${cx - w},${cy} Q${cx},${cy - hh * 1.6} ${cx + w},${cy} Q${cx},${cy + hh * 0.9} ${cx - w},${cy}Z`;
    let s = `<path d="${shape}" fill="#f7efe6"/>`;
    if (k > 0.25) s += `<ellipse cx="${f(cx + look)}" cy="${f(cy - hh * 0.25)}" rx="${f(w * 0.36)}" ry="${f(Math.min(w * 0.4, hh * 0.85))}" fill="${C.hair}"/><circle cx="${f(cx + look + w * 0.12)}" cy="${f(cy - hh * 0.45)}" r="${f(w * 0.1)}" fill="#fff" opacity="0.8"/>`;
    if (lid > 0) s += `<path d="M${cx - w - 2},${cy} Q${cx},${cy - hh * 1.6 - 4} ${cx + w + 2},${cy} L${cx + w + 2},${f(cy - hh * 1.6 * (1 - lid))} L${cx - w - 2},${f(cy - hh * 1.6 * (1 - lid))}Z" fill="${C.skinS}"/>`;
    s += `<path d="M${cx - w - 3},${cy + 1} Q${cx},${cy - hh * 1.6 - 3} ${cx + w + 3},${cy - 2}" stroke="${C.hair}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    return s;
  }

  // Merchant: young man, cream kurta, mustard sash and turban. Head centre at (0,0) in local units.
  function merchant(x, y, s, o = {}) {
    const t = o.t || 0, bl = blinkAt(t, o.seed || 0), breathe = Math.sin(t * 1.6) * 4, smile = o.smile;
    const torso = g(`translate(0,${f(breathe * 0.6)})`,
      `<path d="M-330,980 L-330,500 C-320,340 -220,262 -80,236 L80,236 C220,262 320,340 330,500 L330,980Z" fill="${C.cream}"/>` +
      `<path d="M120,250 C230,280 320,350 330,500 L330,980 L180,980 C200,700 190,420 120,250Z" fill="${C.creamS}"/>` +
      `<path d="M-215,300 L-150,262 L270,700 L205,745Z" fill="${C.mustard}"/><path d="M-150,262 L-120,250 L290,670 L270,700Z" fill="${C.mustardS}"/>` +
      `<path d="M-58,236 L0,330 L58,236Z" fill="${C.skinS}"/><path d="M0,330 L0,520" stroke="${C.creamS}" stroke-width="5"/>` +
      `<circle cx="0" cy="370" r="7" fill="${C.mustardS}"/><circle cx="0" cy="420" r="7" fill="${C.mustardS}"/>`);
    const neck = `<path d="M-46,70 L-50,250 L50,250 L46,70Z" fill="${C.skin}"/><path d="M-46,90 C-20,130 20,130 46,90 L46,150 C20,175 -20,175 -46,150Z" fill="${C.skinS}" opacity="0.7"/>`;
    const ears = `<ellipse cx="-92" cy="12" rx="18" ry="30" fill="${C.skinS}"/><ellipse cx="92" cy="12" rx="18" ry="30" fill="${C.skinS}"/>`;
    const head = `<ellipse cx="0" cy="0" rx="94" ry="114" fill="${C.skin}"/><path d="M34,-108 C118,-80 116,92 22,114 C84,60 90,-60 34,-108Z" fill="${C.skinS}" opacity="0.55"/>`;
    const hairSide = `<path d="M-96,-40 C-100,-5 -94,25 -86,40 L-74,38 C-80,10 -82,-15 -76,-48Z" fill="${o.grey ? '#a79fae' : C.hair}"/><path d="M96,-40 C100,-5 94,25 86,40 L74,38 C80,10 82,-15 76,-48Z" fill="${o.grey ? '#a79fae' : C.hair}"/>`;
    const turban = `<path d="M-104,-46 C-116,-150 -44,-192 0,-192 C44,-192 116,-150 104,-46 C64,-76 -64,-76 -104,-46Z" fill="${C.mustard}"/>` +
      `<path d="M-96,-80 C-40,-120 40,-128 98,-96 M-88,-118 C-20,-160 50,-156 90,-130 M-40,-180 C-10,-140 10,-110 6,-74" stroke="${C.mustardS}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<circle cx="6" cy="-82" r="11" fill="${C.orange}"/>`;
    const brows = smile ? `<path d="M-70,-44 Q-44,-60 -16,-46 M16,-46 Q44,-60 70,-44" stroke="${C.hair}" stroke-width="10" fill="none" stroke-linecap="round"/>`
      : `<path d="M-70,-40 Q-44,-54 -16,-42 M16,-42 Q44,-54 70,-40" stroke="${C.hair}" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    const look = o.look || 0;
    const eyes = eye(-42, -10, 25, 13, bl, look, o.lid || 0) + eye(42, -10, 25, 13, bl, look, o.lid || 0);
    const nose = `<path d="M-2,-4 Q-12,30 -16,40 Q0,48 16,40" stroke="${C.skinS}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    const stache = `<path d="M-36,60 Q-17,49 0,56 Q17,49 36,60 Q17,63 0,60 Q-17,63 -36,60Z" fill="${C.hair}"/>`;
    const mouth = smile ? `<path d="M-30,72 Q0,98 30,72 Q0,84 -30,72Z" fill="${C.lip}"/>` : `<path d="M-22,76 Q0,82 22,76" stroke="${C.lip}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    const cheeks = smile ? `<ellipse cx="-55" cy="35" rx="18" ry="10" fill="#e07a6a" opacity="0.35"/><ellipse cx="55" cy="35" rx="18" ry="10" fill="#e07a6a" opacity="0.35"/>` : '';
    let hands = '';
    const hb = Math.sin(t * 1.6) * 3;
    const prop = o.prop || 'pouch';
    if (prop === 'pouch') {
      hands = g(`translate(0,${f(hb)})`,
        `<path d="M-320,640 C-250,560 -170,500 -120,470 L-92,540 C-150,580 -230,650 -290,700Z" fill="${C.cream}"/><path d="M320,640 C250,560 170,500 120,470 L92,540 C150,580 230,650 290,700Z" fill="${C.creamS}"/>` +
        `<path d="M-74,500 C-96,428 -66,382 -34,372 L34,372 C66,382 96,428 74,500 C42,532 -42,532 -74,500Z" fill="${C.sack}"/><path d="M20,376 C60,392 92,430 74,500 C60,515 40,522 24,524 C50,470 46,410 20,376Z" fill="${C.sackS}"/>` +
        `<rect x="-38" y="356" width="76" height="20" rx="8" fill="${C.sackS}"/><path d="M-30,358 L-46,322 L-12,350 L0,316 L12,350 L46,322 L30,358Z" fill="${C.sack}"/>` +
        `<circle cx="-14" cy="340" r="9" fill="${C.gold}"/>` +
        `<ellipse cx="-100" cy="470" rx="46" ry="58" fill="${C.skin}" transform="rotate(-25,-100,470)"/><ellipse cx="100" cy="470" rx="46" ry="58" fill="${C.skinS}" transform="rotate(25,100,470)"/>` +
        `<path d="M-124,440 Q-90,452 -70,470 M-128,470 Q-94,480 -74,494" stroke="${C.skinS}" stroke-width="4" fill="none"/>`);
    } else if (prop === 'fruit') {
      hands = g(`translate(0,${f(hb)})`,
        `<path d="M-320,660 C-250,580 -170,520 -120,490 L-92,560 C-150,600 -230,670 -290,720Z" fill="${C.cream}"/><path d="M320,660 C250,580 170,520 120,490 L92,560 C150,600 230,670 290,720Z" fill="${C.creamS}"/>` +
        `<ellipse cx="0" cy="455" rx="58" ry="70" fill="${C.gold}"/><ellipse cx="22" cy="460" rx="30" ry="60" fill="${C.goldS}" opacity="0.6"/><ellipse cx="-20" cy="430" rx="12" ry="22" fill="#fff" opacity="0.4"/><path d="M0,388 C10,372 30,366 46,370 C34,384 18,390 0,388Z" fill="${C.green}"/>` +
        `<ellipse cx="-86" cy="500" rx="46" ry="56" fill="${C.skin}" transform="rotate(-30,-86,500)"/><ellipse cx="86" cy="500" rx="46" ry="56" fill="${C.skinS}" transform="rotate(30,86,500)"/>`);
    }
    return g(`translate(${f(x)},${f(y)}) scale(${f(s)})`, torso + neck + g('translate(0,42)', ears + head + hairSide + turban + brows + eyes + nose + stache + mouth + cheeks) + hands);
  }

  // Sage: old hermit, white beard and top knot, saffron robe; optional raised warning hand.
  function sage(x, y, s, o = {}) {
    const t = o.t || 0, bl = blinkAt(t, 1 + (o.seed || 0)), breathe = Math.sin(t * 1.3) * 4;
    const torso = g(`translate(0,${f(breathe * 0.6)})`,
      `<path d="M-340,980 L-340,500 C-330,340 -230,262 -80,236 L80,236 C230,262 330,340 340,500 L340,980Z" fill="${C.skin}"/>` +
      `<path d="M-340,980 L-340,500 C-330,340 -230,262 -90,238 C-20,330 120,520 240,980Z" fill="${C.saffron}"/>` +
      `<path d="M-90,238 C-20,330 120,520 240,980 L170,980 C80,600 0,400 -110,250Z" fill="${C.saffronS}"/>` +
      `<path d="M-260,420 C-200,520 -170,700 -170,980 M-150,330 C-100,460 -60,640 -40,980" stroke="${C.saffronS}" stroke-width="7" fill="none" opacity="0.7"/>` +
      `<path d="M150,300 C240,330 320,400 340,520 L340,980 L270,980 C270,700 240,450 150,300Z" fill="${C.skinS}" opacity="0.6"/>` +
      // rudraksha beads
      `<path d="M-60,250 C-40,400 40,400 60,250" stroke="#5a2f2a" stroke-width="10" fill="none" stroke-dasharray="2 14" stroke-linecap="round"/>`);
    const neck = `<path d="M-48,70 L-52,250 L52,250 L48,70Z" fill="${C.skin}"/>`;
    const ears = `<ellipse cx="-95" cy="12" rx="19" ry="32" fill="${C.skinS}"/><ellipse cx="95" cy="12" rx="19" ry="32" fill="${C.skinS}"/>`;
    const head = `<ellipse cx="0" cy="0" rx="96" ry="116" fill="${C.skin}"/><path d="M36,-110 C120,-80 118,92 24,116 C86,60 92,-60 36,-110Z" fill="${C.skinS}" opacity="0.55"/>` +
      `<path d="M-40,-62 Q0,-72 40,-62 M-34,-48 Q0,-56 34,-48" stroke="${C.skinS}" stroke-width="4" fill="none" opacity="0.8"/>`;
    const hair = `<path d="M-98,-50 C-120,0 -110,60 -96,90 L-84,40 C-90,0 -88,-30 -80,-60Z" fill="${C.white}"/><path d="M98,-50 C120,0 110,60 96,90 L84,40 C90,0 88,-30 80,-60Z" fill="${C.white}"/>` +
      `<path d="M-80,-80 C-60,-118 60,-118 80,-80 C50,-100 -50,-100 -80,-80Z" fill="${C.white}"/>` +
      `<ellipse cx="0" cy="-138" rx="46" ry="36" fill="${C.white}"/><path d="M-30,-150 Q0,-170 30,-150" stroke="${C.whiteS}" stroke-width="5" fill="none"/><rect x="-26" y="-112" width="52" height="12" rx="6" fill="${C.saffronS}"/>`;
    const tilak = `<path d="M-18,-92 L-14,-60 Q0,-50 14,-60 L18,-92" stroke="${C.white}" stroke-width="5" fill="none"/><path d="M0,-88 L0,-62" stroke="${C.saffron}" stroke-width="7" stroke-linecap="round"/>`;
    const brows = `<path d="M-76,-30 C-60,-56 -30,-56 -14,-38 C-34,-44 -56,-40 -76,-30Z" fill="${C.white}"/><path d="M76,-30 C60,-56 30,-56 14,-38 C34,-44 56,-40 76,-30Z" fill="${C.white}"/>`;
    const eyes = eye(-42, -8, 22, 11, bl, o.look || 0, 0.35) + eye(42, -8, 22, 11, bl, o.look || 0, 0.35);
    const nose = `<path d="M-2,-6 Q-16,34 -20,44 Q0,54 20,44" stroke="${C.skinS}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    const beard = `<path d="M-90,20 C-104,140 -64,290 0,350 C64,290 104,140 90,20 C70,76 34,92 0,92 C-34,92 -70,76 -90,20Z" fill="${C.white}"/>` +
      `<path d="M-40,140 C-36,200 -20,250 -6,300 M30,150 C30,210 20,250 10,290 M-70,90 C-66,140 -56,180 -44,220" stroke="${C.whiteS}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      `<path d="M-56,64 Q-26,40 0,54 Q26,40 56,64 Q32,80 0,68 Q-32,80 -56,64Z" fill="${C.white}"/><path d="M-14,80 Q0,86 14,80" stroke="${C.lip}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    let hand = '';
    if (o.hand) {
      const wag = Math.sin(t * 5) * 5 * (o.wag == null ? 1 : o.wag);
      hand = `<path d="M150,980 C170,700 200,420 215,170 L290,175 C300,420 300,700 320,980Z" fill="${C.skin}"/><path d="M262,175 L290,175 C300,420 300,700 320,980 L280,980 C276,700 270,420 262,175Z" fill="${C.skinS}" opacity="0.7"/>` +
        `<rect x="206" y="190" width="94" height="22" rx="10" fill="#5a2f2a"/>` +
        g(`rotate(${f(wag)},252,200)`,
          `<rect x="206" y="40" width="26" height="100" rx="13" fill="${C.skin}"/><rect x="236" y="22" width="27" height="110" rx="13" fill="${C.skin}"/><rect x="267" y="32" width="26" height="102" rx="13" fill="${C.skin}"/><rect x="296" y="58" width="23" height="84" rx="11" fill="${C.skinS}"/>` +
          `<ellipse cx="262" cy="148" rx="60" ry="58" fill="${C.skin}"/><ellipse cx="196" cy="160" rx="18" ry="40" fill="${C.skin}" transform="rotate(-38,196,160)"/>` +
          `<path d="M232,150 Q262,166 292,150" stroke="${C.skinS}" stroke-width="5" fill="none" stroke-linecap="round"/>`);
    }
    return g(`translate(${f(x)},${f(y)}) scale(${f(s)})`, torso + neck + g('translate(0,40)', ears + head + hair + tilak + brows + eyes + nose + beard) + hand);
  }

  // Small full figures seen from behind (scene 3) and a walker with an umbrella (scene 5).
  function figBack(x, y, s, who, t = 0) {
    let b;
    if (who === 'sage') {
      b = `<path d="M8,-20 L130,-150" stroke="#6b4a3a" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M-46,0 C-50,-60 -40,-110 -24,-130 L24,-130 C40,-110 50,-60 46,0Z" fill="${C.saffron}"/><path d="M0,-130 L24,-130 C40,-110 50,-60 46,0 L20,0Z" fill="${C.saffronS}"/>` +
        `<path d="M24,-118 C50,-118 70,-130 92,-140" stroke="${C.skin}" stroke-width="14" stroke-linecap="round" fill="none"/>` +
        `<circle cx="0" cy="-150" r="24" fill="${C.skin}"/><path d="M-24,-150 C-24,-130 24,-130 24,-150 C24,-166 -24,-166 -24,-150Z" fill="${C.white}"/><circle cx="0" cy="-176" r="13" fill="${C.white}"/>`;
    } else {
      b = `<path d="M-40,0 C-44,-60 -36,-104 -22,-124 L22,-124 C36,-104 44,-60 40,0Z" fill="${C.cream}"/><path d="M-30,-110 L32,-50 L28,-40 L-34,-100Z" fill="${C.mustard}"/>` +
        `<circle cx="0" cy="-144" r="22" fill="${C.skin}"/><path d="M-25,-142 C-28,-176 28,-176 25,-142 C14,-150 -14,-150 -25,-142Z" fill="${C.mustard}"/>`;
    }
    return g(`translate(${f(x)},${f(y)}) scale(${f(s)})`, b);
  }
  function walker(x, y, s, t = 0, dir = 1) {
    const step = Math.sin(t * 6), bob = Math.abs(Math.sin(t * 6)) * 4;
    const legs = `<path d="M-6,-60 L${f(-6 + step * 16)},0" stroke="${C.skinS}" stroke-width="12" stroke-linecap="round"/><path d="M6,-60 L${f(6 - step * 16)},0" stroke="${C.skin}" stroke-width="12" stroke-linecap="round"/>`;
    const body = `<path d="M-30,-56 C-34,-100 -26,-140 -16,-156 L18,-156 C30,-140 36,-100 32,-56Z" fill="${C.cream}"/><path d="M-22,-150 L28,-96 L24,-86 L-26,-140Z" fill="${C.mustard}"/>` +
      `<circle cx="2" cy="-176" r="20" fill="${C.skin}"/><path d="M-22,-174 C-24,-204 26,-204 24,-174 C12,-182 -12,-182 -22,-174Z" fill="${C.mustard}"/>` +
      `<path d="M14,-130 L40,-160 L40,-250" stroke="#4a2c40" stroke-width="6" stroke-linecap="round" fill="none"/>` +
      `<path d="M-60,-250 C-40,-320 120,-320 140,-250 C110,-262 90,-262 75,-250 C60,-262 30,-262 15,-250 C0,-262 -30,-262 -60,-250Z" fill="${C.mustard}" transform="rotate(-12,40,-250)"/>`;
    return g(`translate(${f(x)},${f(y - bob)}) scale(${f(s * dir)},${f(s)})`, legs + body);
  }

  const SB = { C, f, rng, clamp, ease, g, sky, moon, stars, hill, cloud, fireflies, rain, lightning, roundTree, leafyTree, witheredTree, sapling, merchant, sage, figBack, walker, blinkAt };
  if (typeof module !== 'undefined' && module.exports) module.exports = SB; else root.SB = SB;
})(typeof window !== 'undefined' ? window : globalThis);
