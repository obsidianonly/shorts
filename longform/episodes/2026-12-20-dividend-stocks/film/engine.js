// Studio-table engine for the dividend film (Data Physicalization grammar, tuned for software WebGL).
// Every piece's pose is a pure function of t: any frame renders on its own.
//   brass coins = dividends (cash paid out) · aluminium plates = capital / price · slate plates = the losing side
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const W = 1920, H = 1080;
export const TOP = 0.12;            // table-top height
export const PITCH = 0.026;         // every piece is this thick: heights compare across materials
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const eo = t => 1 - Math.pow(1 - clamp(t), 3);
export const eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
export const INK = '#1c1d20', INK2 = 'rgba(28,29,32,.62)', ACC = '#d4521c', PAPER = '#efebe4';
const BG = '#c9c2b6';

// ——— monotone cubic keyframe track (like core/lib.js track) ———
function monotone(keys) {
  const n = keys.length, xs = keys.map(k => k[0]), ys = keys.map(k => k[1]);
  if (n === 1) return () => ys[0];
  const d = [], m = new Array(n);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / Math.max(1e-6, xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return x => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], u = (x - xs[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1];
  };
}
export function track(keys) {
  keys = keys.slice().sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const k of keys) { if (out.length && k[0] - out[out.length - 1][0] < 0.05) out[out.length - 1] = k; else out.push(k); }
  const dim = out[0][1].length, fs = [];
  for (let j = 0; j < dim; j++) fs.push(monotone(out.map(k => [k[0], k[1][j]])));
  return t => fs.map(f => f(t));
}

// ———————————————————— the stage ————————————————————
export async function makeStage(len) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  document.getElementById('stage').appendChild(renderer.domElement);
  const scene = new THREE.Scene(); const bg = new THREE.Color(BG); scene.background = bg; scene.fog = new THREE.Fog(bg, 16, 46);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .62;
  const camera = new THREE.PerspectiveCamera(26, W / H, .05, 120);

  // warm low key (long soft shadows), cool rims so metal separates from walnut, a soft fill
  const key = new THREE.DirectionalLight('#fff0d8', 2.7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4.2, right: 4.2, top: 4.2, bottom: -4.2, near: .5, far: 30 });
  key.shadow.bias = -.0003; key.shadow.normalBias = .012; key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight('#b9d2ff', 1.5), rim2 = new THREE.DirectionalLight('#cfe0ff', .8);
  const fill = new THREE.HemisphereLight('#fff7ea', '#7d6b5b', .42);
  scene.add(key, key.target, rim, rim.target, rim2, rim2.target, fill);

  const TL = new THREE.TextureLoader();
  const tex = async (u, srgb, rx, ry) => { const t = await TL.loadAsync(u); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(rx, ry); return t; };
  const L = len + 8, D = 3.6;
  const [wD, wN, wR] = await Promise.all([tex('/core/assets/polyhaven/walnut_diff.jpg', true, L / 4, D / 4), tex('/core/assets/polyhaven/walnut_nor.jpg', false, L / 4, D / 4), tex('/core/assets/polyhaven/walnut_rough.jpg', false, L / 4, D / 4)]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#c3bcb0', roughness: .96 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const walnut = new THREE.MeshStandardMaterial({ map: wD, normalMap: wN, roughnessMap: wR, color: '#9c8270', normalScale: new THREE.Vector2(.5, .5) });
  const table = new THREE.Mesh(new THREE.BoxGeometry(L, TOP, D), walnut);
  table.position.set(len / 2, TOP / 2, 0); table.castShadow = table.receiveShadow = true; scene.add(table);

  const MAT = {
    brass: new THREE.MeshStandardMaterial({ color: '#e2b65e', metalness: .92, roughness: .3 }),
    ruler: new THREE.MeshStandardMaterial({ color: '#b8743f', metalness: .9, roughness: .34 }),     // every 10th piece: copper
    alu: new THREE.MeshStandardMaterial({ color: '#d3d7dc', metalness: .9, roughness: .32 }),
    slate: new THREE.MeshStandardMaterial({ color: '#4a4d52', metalness: .2, roughness: .6 }),
    paper: new THREE.MeshStandardMaterial({ color: '#f1ede4', metalness: 0, roughness: .85 }),
    hot: new THREE.MeshStandardMaterial({ color: '#e8834a', metalness: .8, roughness: .3 }),        // the new increment
  };
  const coinProfile = [[0, -.5], [.93, -.5], [1, -.38], [1, .38], [.93, .5], [0, .5]].map(([r, y]) => new THREE.Vector2(r * .15, y * PITCH * .94));
  const GEO = {
    coin: new THREE.LatheGeometry(coinProfile, 36),
    plate: new THREE.BoxGeometry(.46, PITCH * .94, .36),
    tile: new THREE.BoxGeometry(.11, PITCH * .94, .3),
  };
  return { renderer, scene, camera, key, rim, rim2, MAT, GEO, len, D };
}

// ———————————————————— pieces ————————————————————
// A stack: pieces k = 0..n-1 at (x, TOP + (k+.5)·PITCH, z). Each piece lands at its own time (cascade / feed),
// can later move to another stack (arc) or leave (lift and fly off).
export class Pieces {
  constructor() { this.all = []; this.stacks = []; }
  stack(o) {
    // o: {x, z, n, mat, geo, t0, t1, ruler (every Nth piece in the ruler material), yaw, drop (fall height), from (start k)}
    const s = { x: o.x, z: o.z || 0, n: o.n, geo: o.geo || 'coin', yaw: o.yaw || 0, pieces: [], k0: o.from || 0 };
    const t0 = o.t0, t1 = Math.max(o.t1 ?? (o.t0 + .8), t0 + .05), drop = o.drop ?? .14;
    for (let k = 0; k < o.n; k++) {
      const ruler = o.ruler && (k + 1) % o.ruler === 0;
      const mat = typeof o.mat === 'function' ? o.mat(k) : ruler ? 'ruler' : (o.mat || 'brass');
      const land = o.n === 1 ? t1 : t0 + (t1 - t0) * Math.pow((k + 1) / o.n, .85);
      const id = this.all.length;
      const p = { s, k: s.k0 + k, mat, geo: s.geo, land, t0: land - (o.fall ?? .16), drop, id,
        jx: (hash(id * 3.1) - .5) * .008, jz: (hash(id * 7.7) - .5) * .008, jy: (hash(id * 1.3) - .5) * (s.geo === 'coin' ? .5 : .035), moves: [], exit: null };
      s.pieces.push(p); this.all.push(p);
    }
    this.stacks.push(s);
    return s;
  }
  // number of pieces resting in a stack at time t
  count(s, t) { let c = 0; for (const p of this.all) if (this.home(p, t) === s && p.land <= t && !(p.exit && t >= p.exit.at)) c++; return c; }
  topY(s, t) { return TOP + this.count(s, t) * PITCH; }
  home(p, t) { let h = p.s; for (const m of p.moves) if (t >= m.at) h = m.to; return h; }
  // the top `count` pieces of stack s leave (lift, drift, gone), staggered over [at, at+dur]
  remove(s, count, at, dur = .9, dir = [0, 1, -1]) {
    const mine = s.pieces.slice().sort((a, b) => b.k - a.k).slice(0, count);
    mine.forEach((p, i) => { p.exit = { at: at + dur * (i / Math.max(1, mine.length)), dir }; });
  }
  // the top `count` pieces of stack a move onto stack b (arc), staggered
  move(a, b, count, at, dur = 1.0, kFrom) {
    const mine = a.pieces.filter(p => !p.moves.length).sort((u, v) => v.k - u.k).slice(0, count);
    let k = kFrom ?? (b.n + b.k0);
    mine.slice().reverse().forEach((p, i) => {
      p.moves.push({ at: at + dur * (i / Math.max(1, mine.length)), to: b, k: k + i, d: .5 });
    });
    b.n += mine.length;
  }
  build(stage) {
    const groups = {};
    for (const p of this.all) { const key = p.geo + ':' + p.mat; (groups[key] ||= []).push(p); }
    this.meshes = [];
    for (const [key, list] of Object.entries(groups)) {
      const [geo, mat] = key.split(':');
      const m = new THREE.InstancedMesh(stage.GEO[geo], stage.MAT[mat], list.length);
      m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
      list.forEach((p, i) => { p.slot = i; const v = .9 + hash(p.id * 5.3) * .12; m.setColorAt(i, new THREE.Color(v, v, v)); });
      m.instanceColor.needsUpdate = true; stage.scene.add(m); this.meshes.push({ m, list });
    }
  }
  // returns true if any piece is in motion at t (shadow map must be redrawn)
  update(t) {
    const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1), ZERO = new THREE.Vector3();
    let moving = false, sig = 0;
    for (const { m, list } of this.meshes) {
      for (const p of list) {
        const r = this.pose(p, t);
        if (!r) { M.compose(P.set(0, -9, 0), Q.identity(), ZERO); m.setMatrixAt(p.slot, M); continue; }
        sig += 1 + p.id * 1e-3 * (r.k ?? 0);
        if (r.moving) moving = true;
        Q.setFromEuler(E.set(r.tilt || 0, r.yaw, (r.tilt || 0) * .6, 'YXZ'));
        M.compose(P.set(r.x, r.y, r.z), Q, ONE); m.setMatrixAt(p.slot, M);
      }
      m.instanceMatrix.needsUpdate = true;
    }
    return { moving, sig };
  }
  pose(p, t) {
    if (t < p.t0) return null;
    let s = p.s, k = p.k, x, y, z, yaw = p.s.yaw + p.jy, moving = false, tilt = 0;
    const at = (st, kk) => [st.x + p.jx, TOP + (kk + .5) * PITCH, st.z + p.jz];
    [x, y, z] = at(s, k);
    if (t < p.land) { const u = seg(t, p.t0, p.land), f = Math.pow(1 - u, 3); y += p.drop * f; yaw += .5 * f; moving = true; }
    for (const mv of p.moves) {
      if (t < mv.at) break;
      const [x1, y1, z1] = at(mv.to, mv.k), u = seg(t, mv.at, mv.at + mv.d);
      if (u < 1) { const e = eio(u); x = lerp(x, x1, e); z = lerp(z, z1, e); y = lerp(y, y1, e) + Math.sin(Math.PI * e) * .35; tilt = Math.sin(Math.PI * e) * .3; moving = true; }
      else { x = x1; y = y1; z = z1; }
      s = mv.to; k = mv.k;
    }
    if (p.exit && t >= p.exit.at) {
      const u = seg(t, p.exit.at, p.exit.at + .7); if (u >= 1) return null;
      const e = u * u; x += p.exit.dir[0] * 1.2 * e; y += p.exit.dir[1] * 1.6 * e; z += p.exit.dir[2] * 1.2 * e; tilt = e * .8; moving = true;
    }
    return { x, y, z, yaw, tilt, moving, k };
  }
}

// ———————————————————— engraved pucks, cards, inlay ————————————————————
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// a heavy brass puck with lines engraved on its face; drops with gravity and one small bounce at `at`
export function puck(stage, o) {
  const r = o.r || .42, h = o.h || .07;
  const face = canvasTex(1024, 1024, (g) => {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = g.fillStyle = '#3b2a12';
    g.lineWidth = 6; g.beginPath(); g.arc(512, 512, 480, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.arc(512, 512, 452, 0, Math.PI * 2); g.stroke();
    for (let a = 0; a < 120; a++) { const an = a / 120 * Math.PI * 2, r0 = 452, r1 = a % 10 ? 432 : 412; g.lineWidth = a % 10 ? 2 : 4; g.beginPath(); g.moveTo(512 + r0 * Math.sin(an), 512 + r0 * Math.cos(an)); g.lineTo(512 + r1 * Math.sin(an), 512 + r1 * Math.cos(an)); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (const [txt, font, y] of o.lines) { g.font = font; g.fillText(txt, 512, y); }
  });
  const side = new THREE.MeshStandardMaterial({ color: o.color || '#d9b064', metalness: .92, roughness: .28 });
  const top = new THREE.MeshStandardMaterial({ color: o.color || '#e3bf78', map: face, metalness: .85, roughness: .3 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 96), [side, top, side]);
  m.castShadow = m.receiveShadow = true; stage.scene.add(m);
  const y0 = (o.y ?? TOP) + h / 2;
  return {
    m, r, h, o,
    update(t) {
      const t0 = o.at - .5, u = seg(t, t0, o.at);
      const gone = o.exit != null && t > o.exit + .8;
      m.visible = t > t0 && !gone;
      let y = y0 + 2.4 * (1 - u * u), yaw = Math.PI / 2 + (o.yaw || 0) + (1 - eo(u)) * .9, moving = t > t0 && t < o.at + .4;
      if (t > o.at) { const b = t - o.at; y += .012 * Math.exp(-b * 9) * Math.abs(Math.sin(b * 26)); }
      let x = o.x, z = o.z || 0;
      if (o.exit != null && t > o.exit) { const e = seg(t, o.exit, o.exit + .8) ** 2; y += 2.2 * e; x += (o.exitDx ?? .6) * e; moving = true; }
      m.position.set(x, y, z); m.rotation.set(0, yaw, 0);
      return moving;
    },
    topPoint() { return new THREE.Vector3(o.x, y0 + h / 2, o.z || 0); },
  };
}
// the table-top inlay: a canvas covering the whole table, drawn in world units (x along the table, z across)
export function makeInlay(stage) {
  const L = stage.len + 8, D = stage.D, PX = 300;              // pixels per world unit
  const cw = Math.round(L * PX), ch = Math.round(D * PX);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'); g.clearRect(0, 0, cw, ch);
  const X = x => (x + 4) / L * cw, Z = z => (z + D / 2) / D * ch, S = v => v / L * cw;
  const api = {
    g, X, Z, S,
    text(x, z, s, px, o = {}) { g.save(); g.fillStyle = '#fff'; g.font = `${o.w || 500} ${Math.round(S(px))}px ${o.f || 'Mitr'}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.translate(X(x), Z(z)); if (o.rot) g.rotate(o.rot); g.fillText(s, 0, 0); g.restore(); },
    line(pts, w = .012, dash) { g.save(); g.strokeStyle = '#fff'; g.lineWidth = S(w); if (dash) g.setLineDash(dash.map(S)); g.beginPath(); pts.forEach(([x, z], i) => i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))); g.stroke(); g.restore(); },
    ring(x, z, r, w = .012, dash) { g.save(); g.strokeStyle = '#fff'; g.lineWidth = S(w); if (dash) g.setLineDash(dash.map(S)); g.beginPath(); g.arc(X(x), Z(z), S(r), 0, Math.PI * 2); g.stroke(); g.restore(); },
    rect(x, z, w, d, lw = .012) { g.save(); g.strokeStyle = '#fff'; g.lineWidth = S(lw); g.strokeRect(X(x), Z(z), S(w), S(d)); g.restore(); },
    fill(x, z, w, d, a = .25) { g.save(); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(X(x), Z(z), S(w), S(d)); g.restore(); },
    finish() {
      // software WebGL caps textures at 8192 px: cut the inlay into tiles, one plane each
      const TW = 8192;
      for (let x0 = 0; x0 < cw; x0 += TW) {
        const w = Math.min(TW, cw - x0), tc = document.createElement('canvas'); tc.width = w; tc.height = ch;
        tc.getContext('2d').drawImage(c, x0, 0, w, ch, 0, 0, w, ch);
        const t = new THREE.CanvasTexture(tc); t.anisotropy = 16;
        const ww = w / cw * L, m = new THREE.Mesh(new THREE.PlaneGeometry(ww, D), new THREE.MeshStandardMaterial({ color: '#efe1c6', alphaMap: t, transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
        m.rotation.x = -Math.PI / 2; m.position.set(-4 + x0 / cw * L + ww / 2, TOP + .0006, 0); m.receiveShadow = true; stage.scene.add(m);
      }
    },
  };
  return api;
}
// a flat translucent highlight on the table (e.g. "from XD onwards: no dividend this round")
export function tablePatch(stage, x, z, w, d, color) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x + w / 2, TOP + .0012, z + d / 2); stage.scene.add(m);
  return { set(a) { m.material.opacity = a * .45; m.visible = a > .01; } };
}
// a paper card lying on the table (a form, a note) with a canvas face; slides from (x0,z0) to (x1,z1)
export function card(stage, o) {
  const face = canvasTex(1024, Math.round(1024 * o.d / o.w), o.draw);
  const m = new THREE.Mesh(new THREE.BoxGeometry(o.w, .006, o.d), [stage.MAT.paper, stage.MAT.paper, new THREE.MeshStandardMaterial({ map: face, roughness: .8 }), stage.MAT.paper, stage.MAT.paper, stage.MAT.paper]);
  m.castShadow = m.receiveShadow = true; stage.scene.add(m);
  return {
    m, update(t) {
      const u = seg(t, o.at, o.at + .5); m.visible = t > o.at - .5;
      const v = o.moveAt != null ? eio(seg(t, o.moveAt, o.moveAt + 1.0)) : 0;
      const drop = (1 - eo(u)) * .6;
      m.position.set(lerp(o.x, o.x1 ?? o.x, v), TOP + .004 + drop + Math.sin(Math.PI * v) * .15, lerp(o.z || 0, o.z1 ?? o.z ?? 0, v));
      m.rotation.set(0, (o.yaw || 0) + (1 - eo(u)) * .4, 0);
      return u < 1 || (v > 0 && v < 1);
    },
  };
}
