// Scenes of the "orchard of 500 trees" storybook Short. scene(name, t, d) -> full <svg> string (1080x1920).
// t = seconds since the scene started, d = scene length. Camera moves slowly; layers get parallax by depth.
(function (root) {
  const SB = (typeof module !== 'undefined' && module.exports) ? require('./kit.js') : root.SB;
  const { C, f, rng, clamp, ease, g } = SB;
  const W = 1080, H = 1920;

  // camera: s = zoom, x/y = pan in px; layer depth scales the move (0 = fixed, 1 = normal, >1 = foreground)
  function compose(layers, cam, p) {
    const k = ease(p);
    const s = cam.s0 + (cam.s1 - cam.s0) * k, x = (cam.x0 || 0) + ((cam.x1 || 0) - (cam.x0 || 0)) * k, y = (cam.y0 || 0) + ((cam.y1 || 0) - (cam.y0 || 0)) * k;
    let out = '';
    for (const [depth, svg] of layers) {
      const ls = 1 + (s - 1) * depth;
      out += `<g transform="translate(540,960) scale(${f(ls)}) translate(${f(-540 + x * depth)},${f(-960 + y * depth)})">${svg}</g>`;
    }
    return out;
  }

  const S = {};

  // 1. A young merchant with one pouch of savings at a night market.
  S.merchant_pouch = (t, d) => {
    const r = rng(11);
    let stalls = '';
    for (let i = 0; i < 6; i++) {
      const x = -120 + i * 230, h = 260 + r() * 120;
      stalls += `<path d="M${x},1150 L${x},${1150 - h} L${x + 90},${1150 - h - 60} L${x + 180},${1150 - h} L${x + 180},1150Z" fill="${C.plum2}"/>`;
      const lx = x + 90, ly = 1150 - h + 30, fl = 0.75 + 0.25 * Math.sin(t * 7 + i * 2.1);
      stalls += `<line x1="${lx}" y1="${ly - 40}" x2="${lx}" y2="${ly}" stroke="${C.plum}" stroke-width="3"/><circle cx="${lx}" cy="${ly + 18}" r="${f(60 * fl)}" fill="${C.orange}" opacity="0.12"/><ellipse cx="${lx}" cy="${ly + 18}" rx="16" ry="22" fill="${C.orange}" opacity="${f(fl)}"/>`;
    }
    const layers = [
      [0, SB.sky(C.night, C.plum3, 'g1') + SB.stars(t, 40, 5, [-100, -100, 1280, 900])],
      [0.3, SB.moon(820, 360, 70, t, true)],
      [0.6, SB.hill('M-300,1200 L-300,1000 C100,940 600,980 1400,930 L1400,1200Z', C.plum) + stalls + `<rect x="-300" y="1140" width="1700" height="1200" fill="${C.plum}"/>`],
      [1, SB.merchant(560, 860, 1.5, { t, look: 0, prop: 'pouch', seed: 0 })],
    ];
    return compose(layers, { s0: 1.0, s1: 1.1, y0: 0, y1: 40 }, t / d);
  };

  // 2. The old sage warns: one seed, one storm, and the whole garden is gone.
  S.sage_warn = (t, d) => {
    const flash = Math.max(0, 1 - Math.abs(((t + 0.6) % 3.2) - 0.15) / 0.15);
    const layers = [
      [0, SB.sky(C.storm, C.storm2, 'g2') + `<rect x="-400" y="-400" width="1880" height="2720" fill="#fff6d8" opacity="${f(flash * 0.18)}"/>`],
      [0.2, SB.cloud(200 + t * 12, 260, 2.2, '#3a2d52') + SB.cloud(820 - t * 10, 420, 2.6, '#33284a') + SB.lightning(860, 300, 1.3, flash)],
      [0.5, SB.hill('M-300,1500 L-300,1180 C200,1120 700,1150 1400,1100 L1400,1500Z', '#2a2040') +
        SB.sapling(150, 1190, 0.9, 1, t * 3) + SB.rain(t, 70, 9, [-200, -200, 1500, 1700], C.lav3, 0.35)],
      [1, SB.sage(470, 860, 1.45, { t, hand: true, look: -6 })],
      [1.2, `<rect x="-400" y="1500" width="1880" height="900" fill="#1f1830" opacity="0.0"/>`],
    ];
    return compose(layers, { s0: 1.08, s1: 1.0, x0: 20, x1: -10 }, t / d);
  };

  // 3. A vast orchard of about 500 trees: the S&P 500.
  S.orchard = (t, d) => {
    let rows = '';
    const fruits = [C.orange, C.gold, '#f4e8f7', C.orange, null];
    for (let row = 0; row < 6; row++) {
      const y = 820 + row * 95 + row * row * 14, sc = 0.18 + row * 0.08, n = Math.round(13 - row * 1.4), r = rng(row + 3);
      const off = (row % 2) * (1080 / n) * 0.5;
      for (let i = -1; i <= n; i++) {
        const x = i * (1180 / n) + off - 40 + r() * 20;
        rows += SB.roundTree(x, y, sc, { leaf: row % 2 ? C.lav2 : C.lav3, leafS: row % 2 ? C.lav : C.lav2, fruit: fruits[(i + row + 10) % fruits.length], seed: row * 40 + i + 50, sway: Math.sin(t * 1.1 + i + row) * 2 });
      }
    }
    const layers = [
      [0, SB.sky(C.night, C.lav, 'g3') + SB.stars(t, 30, 3, [-100, -100, 1280, 600])],
      [0.15, SB.moon(540, 420, 120, t)],
      [0.4, SB.hill('M-300,1000 C0,760 300,800 540,780 C800,760 1100,800 1400,760 L1400,2200 L-300,2200Z', C.plum3) + rows],
      [0.75, SB.fireflies(t, 14, 7, [0, 900, 1080, 600])],
      [1.15, SB.hill('M-300,2300 L-300,1560 C100,1500 500,1470 800,1520 C1000,1550 1200,1580 1400,1600 L1400,2300Z', C.plum) +
        SB.figBack(470, 1560, 1.6, 'sage', t) + SB.figBack(640, 1575, 1.45, 'merchant', t)],
    ];
    return compose(layers, { s0: 1.12, s1: 1.0, y0: -40, y1: 30 }, t / d);
  };

  // 4. Weak trees are taken out and stronger ones planted: the index changes its members.
  S.replace = (t, d) => {
    const p = clamp((t - d * 0.12) / Math.max(1, d * 0.3));   // withered tree fades/tilts
    const q = clamp((t - d * 0.3) / Math.max(1, d * 0.35));  // sapling grows
    let leaves = '';
    const r = rng(21);
    for (let i = 0; i < 9; i++) {
      const lt = clamp(p * 1.4 - i * 0.05), x = 300 + r() * 120 - 60 + lt * (r() * 300 - 120), y = 1000 + lt * (500 + r() * 300);
      if (lt > 0 && lt < 1) leaves += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="10" ry="15" fill="#8a6a55" opacity="${f(1 - lt)}" transform="rotate(${f(lt * 300 + i * 40)},${f(x)},${f(y)})"/>`;
    }
    let sparkle = '';
    if (q > 0) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + t, rr = 140 + 40 * Math.sin(t * 2 + i); sparkle += `<circle cx="${f(760 + Math.cos(a) * rr)}" cy="${f(1250 + Math.sin(a) * rr * 0.6)}" r="6" fill="#fff3c4" opacity="${f(0.7 * q * (0.5 + 0.5 * Math.sin(t * 3 + i)))}"/>`; }
    const layers = [
      [0, SB.sky(C.night, C.lav, 'g4') + SB.stars(t, 30, 14, [-100, -100, 1280, 700])],
      [0.15, SB.moon(780, 430, 80, t)],
      [0.3, SB.roundTree(130, 1150, 0.9, { seed: 4, fruit: C.orange, sway: Math.sin(t) * 2 }) + SB.roundTree(980, 1120, 0.95, { seed: 8, fruit: C.gold, sway: Math.sin(t + 1) * 2 }) +
        SB.roundTree(560, 1000, 0.6, { seed: 6, leaf: C.lav3, fruit: C.orange })],
      [0.6, SB.hill('M-300,2300 L-300,1340 C200,1300 800,1320 1400,1290 L1400,2300Z', C.plum2)],
      [1, SB.witheredTree(330, 1440, 1.25, { tilt: -p * 10, op: 1 - p * 0.85 }) + leaves +
        SB.sapling(760, 1440, 1.8, ease(q), t) + sparkle +
        `<ellipse cx="330" cy="1446" rx="120" ry="20" fill="${C.bark}" opacity="0.5"/>`],
    ];
    return compose(layers, { s0: 1.0, s1: 1.08, x0: 20, x1: -20 }, t / d);
  };

  // 5. Long-run growth (~10 %/yr since 1957) with storms on the way (2008: -37 %).
  S.path = (t, d) => {
    // path shaped like a rising chart with one deep dip
    const pts = [[80, 1700], [250, 1560], [380, 1600], [470, 1430], [560, 1500], [640, 1660], [720, 1520], [820, 1250], [900, 1080], [1000, 820], [1080, 700]];
    const dPath = 'M' + pts.map(p => p.join(',')).join(' L');
    const k = clamp(t / d) * 0.9;
    const seg = k * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(seg)), u = seg - i;
    const wx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, wy = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
    const sunUp = clamp((t / d - 0.35) * 2);
    const layers = [
      [0, SB.sky(C.storm2, C.plum3, 'g5') + `<rect x="-400" y="-400" width="1880" height="1500" fill="${C.gold}" opacity="${f(0.10 + 0.12 * sunUp)}"/>`],
      [0.2, `<circle cx="900" cy="380" r="${f(110 + 8 * Math.sin(t))}" fill="${C.gold}" opacity="${f(0.35 + 0.6 * sunUp)}"/><circle cx="900" cy="380" r="190" fill="${C.gold}" opacity="${f(0.10 * sunUp)}"/>` +
        SB.cloud(250 - t * 8, 900, 2.4, '#2e2445') + SB.cloud(620 - t * 5, 1080, 1.8, '#3a2d52', 0.9)],
      [0.55, SB.hill('M-300,2300 L-300,1300 C100,1200 400,1250 700,1000 C850,880 1000,700 1400,640 L1400,2300Z', C.plum2) +
        SB.roundTree(950, 900, 0.5, { seed: 31, leaf: C.green, leafS: C.greenS, fruit: C.gold }) + SB.roundTree(1060, 760, 0.42, { seed: 32, leaf: C.green, leafS: C.greenS, fruit: C.gold })],
      [0.8, `<path d="${dPath}" stroke="${C.lav3}" stroke-width="34" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity="0.9"/><path d="${dPath}" stroke="${C.pale}" stroke-width="6" fill="none" stroke-dasharray="18 22" stroke-linejoin="round"/>` +
        SB.rain(t, 60, 4, [-200, 900, 900, 1100], C.lav3, 0.45) + SB.walker(wx, wy - 14, 0.9, t, 1)],
    ];
    return compose(layers, { s0: 1.15, s1: 1.0, x0: 120, x1: -40, y0: -260, y1: 120 }, t / d);
  };

  // 6. Years later: no need to guess the best tree; care for the whole garden and let time do the work.
  S.harvest = (t, d) => {
    const layers = [
      [0, SB.sky(C.night, C.plum3, 'g6') + SB.stars(t, 30, 8, [-100, -100, 1280, 700])],
      [0.3, SB.roundTree(80, 1150, 0.8, { seed: 61, fruit: C.gold, sway: Math.sin(t) * 2 }) + SB.roundTree(1000, 1130, 0.85, { seed: 62, fruit: C.gold, sway: Math.sin(t + 2) * 2 })],
      [0.5, SB.leafyTree(560, 980, 2.3, { t, fruit: C.gold, nf: 16, n: 90, seed: 5 })],
      [0.7, SB.fireflies(t, 16, 12, [0, 300, 1080, 1100])],
      [1, `<rect x="-400" y="1500" width="1880" height="900" fill="${C.plum}"/>` + SB.merchant(560, 960, 1.4, { t, smile: true, grey: true, prop: 'fruit', seed: 2 })],
    ];
    return compose(layers, { s0: 1.0, s1: 1.1, y0: 30, y1: -20 }, t / d);
  };

  function scene(name, t, d) {
    const body = (S[name] || S.merchant_pouch)(t, d);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
  }

  const API = { scene, names: Object.keys(S) };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SBScenes = API;
})(typeof window !== 'undefined' ? window : globalThis);
