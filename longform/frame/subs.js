// Thai subtitle layer shared by the frame page and every episode's body film.
// LF.mountSubs(parent) -> element; LF.drawSubs(el, subs, t): show the cue active at t (or nothing).
// LF.at(seg, needle, fromT = 0) -> seconds | null: video time when the narration speaks the first character of
//   `needle` (its first occurrence in seg.text spoken at or after fromT). seg.text / seg.ct come from
//   lf/timings.json or seg.json, where render_long has already shifted ct by the lead (same clock as render(t)
//   and the subtitle cues). Whitespace is ignored when matching, so a needle may span a line break or a space.
//   null when the needle is not found or the voice has no per-character times (old timings: no ct).
(function () {
  const LF = (window.LF = window.LF || {});
  LF.mountSubs = function (parent) {
    const el = document.createElement('div');
    el.className = 'lf-subs';
    el.style.cssText = 'position:absolute;left:50%;bottom:54px;transform:translateX(-50%);max-width:1500px;' +
      'padding:10px 30px;border-radius:14px;background:rgba(20,18,16,.78);color:#fffdf7;' +
      "font:500 46px/1.35 'Mitr',sans-serif;text-align:center;z-index:100;display:none;white-space:nowrap";
    parent.appendChild(el);
    return el;
  };
  // seg.text without whitespace; idx maps a compact position back to its index in seg.text (cached per segment)
  const COMPACT = new WeakMap();
  function compact(seg) {
    let c = COMPACT.get(seg);
    if (!c || c.text !== seg.text) {
      c = { text: seg.text, hay: '', idx: [] };
      for (let i = 0; i < seg.text.length; i++) if (!/\s/.test(seg.text[i])) { c.hay += seg.text[i]; c.idx.push(i); }
      COMPACT.set(seg, c);
    }
    return c;
  }
  LF.at = function (seg, needle, fromT) {
    if (!seg || typeof seg.text !== 'string' || !Array.isArray(seg.ct) || !needle) return null;
    const from = (fromT || 0) - 1e-6;
    const { hay, idx } = compact(seg);
    const pin = String(needle).replace(/\s+/g, '');
    if (!pin) return null;
    for (let k = hay.indexOf(pin); k >= 0; k = hay.indexOf(pin, k + 1)) {
      const t = seg.ct[idx[k]];
      if (typeof t === 'number' && t >= from) return t;
    }
    return null;
  };
  LF.drawSubs = function (el, subs, t) {
    const s = subs.find(c => t >= c.start && t < c.end);
    if (!s) { el.style.display = 'none'; return; }
    el.style.display = 'block';
    if (el.textContent !== s.text) {
      el.textContent = s.text;
      // Reset, then shrink in 2px steps (floor 34px) until the nowrap text fits the box's max-width.
      let px = 46;
      el.style.fontSize = px + 'px';
      while (px > 34 && el.scrollWidth > el.clientWidth) { px -= 2; el.style.fontSize = px + 'px'; }
    }
  };
})();
