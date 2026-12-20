// Body film contract for the dividend episode: init(data, timings, ch) → render(t), TEXTS, BEATS, CUEWARN.
import * as THREE from 'three';
import { makeStage, Pieces, makeInlay, track, W, H, TOP, clamp, seg } from './engine.js';
import { makeOverlay } from './overlay.js';
import { CHAPTERS } from './chapters.js';

export const BEATS = [];
const CUEWARN = (window.CUEWARN = window.CUEWARN || []);
let stage, P, O, chap, CAM, objs = [], last = { sig: null, cx: null };

export async function init(data, tm, ch) {
  const seg0 = tm.segments.find ? tm.segments.find(s => s.id === 'ch' + ch) : tm.segments['ch' + ch];
  const total = seg0.total;
  // K(phrase, from): when the narration says `phrase` (first time at or after `from`), else a warning + fallback
  const K = (needle, from = 0, fb) => {
    const t = window.LF && LF.at(seg0, needle, from);
    if (t == null) {
      const msg = `ch${ch}: phrase not found "${needle}"`; CUEWARN.push(msg); console.warn('[CUEWARN] ' + msg);
      return fb ?? Math.min(total - 1, from + 2);
    }
    return t;
  };
  const spec = CHAPTERS[ch];
  stage = await makeStage(spec.len);
  P = new Pieces();
  const inlay = makeInlay(stage);
  const g = document.getElementById('ov').getContext('2d');
  O = makeOverlay(g);
  const ctx = { K, total, data, stage, P, inlay, THREE, objs, BEATS };
  chap = spec.make(ctx);
  inlay.finish();
  P.build(stage);
  // camera keys: [t, [px,py,pz, tx,ty,tz]]
  CAM = track(chap.shots);
  for (const s of chap.shots) BEATS.push(+s[0].toFixed(2));
  return { total };
}

const V = new THREE.Vector3();
export function proj(x, y, z) {
  if (x && x.isVector3) { V.copy(x); } else V.set(x, y, z);
  V.project(stage.camera);
  if (V.z > 1) return null;
  return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H];
}

export function frame(t) {
  const c = window.CAMOVR || CAM(t);   // CAMOVR: a fixed camera for the thumbnail background (?cam=...)
  // the camera never stops: a slow creep on holds
  const cr = window.CAMOVR ? 0 : .035;
  stage.camera.position.set(c[0] + Math.sin(t * .23) * cr, c[1] + Math.sin(t * .17 + 1) * cr * .5, c[2] + Math.cos(t * .19) * cr);
  stage.camera.lookAt(c[3], c[4], c[5]); stage.camera.updateMatrixWorld();
  // fog follows the camera distance so wide pull-backs stay readable
  const dist = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]);
  stage.scene.fog.near = dist + 5; stage.scene.fog.far = dist + 32;
  // key light and its shadow frustum follow the exhibit, snapped so holds reuse the same shadow map
  const cx = Math.round(c[3] / 1.5) * 1.5;
  const k = stage.key; k.position.set(cx - 5.2, 6.4, 4.0); k.target.position.set(cx, 0, 0);
  stage.rim.position.set(cx + 6, 3.4, -5.5); stage.rim.target.position.set(cx, 0, 0);
  stage.rim2.position.set(cx + 4.5, 2.6, 6); stage.rim2.target.position.set(cx, 0, 0);
  const st = P.update(t);
  let moving = st.moving;
  for (const o of objs) if (o.update(t)) moving = true;
  const sig = st.sig + ':' + objs.map(o => o.m && o.m.visible ? 1 : 0).join('');
  if (moving || sig !== last.sig || cx !== last.cx) stage.renderer.shadowMap.needsUpdate = true;
  last = { sig, cx };
  stage.renderer.render(stage.scene, stage.camera);
  O.begin();
  O.vignette();
  chap.draw(t, O, proj);
}
export function texts() { return O.texts(); }
