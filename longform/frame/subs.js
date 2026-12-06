// Thai subtitle layer shared by the frame page and every episode's body film.
// LF.mountSubs(parent) -> element; LF.drawSubs(el, subs, t): show the cue active at t (or nothing).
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
