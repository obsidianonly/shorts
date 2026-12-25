// Cue check: does every beat of a body film find its spoken phrase?
// Usage: node longform/tools/cuecheck.mjs <episode_dir>      (env LEMO_LIB, default ~/lemo-opuscar)
// Needs <episode>/film/lf/timings.json (render_long.py creates it, also with --stills).
// Opens film/index.html?ch=N for every body chapter (?seg=<id> for every segment of a full_film episode), renders a few times and collects window.CUEWARN
// (if the film defines it) plus console messages starting with "[CUEWARN]". Exit 1 if there is any.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const lib = process.env.LEMO_LIB || path.join(os.homedir(), 'lemo-opuscar');
const ep = process.argv[2];
if (!ep) { console.error('usage: node longform/tools/cuecheck.mjs <episode_dir>'); process.exit(2); }
const film = path.resolve(ep, 'film'), tf = path.join(film, 'lf', 'timings.json');
if (!fs.existsSync(path.join(film, 'index.html'))) { console.error(`no ${film}/index.html`); process.exit(2); }
if (!fs.existsSync(tf)) { console.error(`missing ${tf}: run render_long.py <episode> --stills ... once first`); process.exit(2); }
const { openDemo, closeServer } = await import(pathToFileURL(path.join(lib, 'core', 'render', 'page.mjs')).href);
const segs = Object.values(JSON.parse(fs.readFileSync(tf, 'utf8')).segments);
const found = [], seen = new Set();
let defined = false;
for (const seg of segs) {
  const { browser, page } = await openDemo(film, { q: seg.q || `ch=${seg.n}` });
  const msgs = [];
  page.on('console', m => { if (m.text().startsWith('[CUEWARN]')) msgs.push(m.text()); });
  const dur = seg.total || (await page.evaluate(() => window.DUR));
  for (const f of [0, .25, .5, .75, .98]) await page.evaluate(t => window.render(t), dur * f);
  const arr = await page.evaluate(() => Array.isArray(window.CUEWARN) ? window.CUEWARN.slice() : null);
  if (arr) defined = true;
  for (const w of [...(arr || []).map(w => `[CUEWARN] ${w}`), ...msgs]) {
    const k = w.replace(/^\[CUEWARN\]\s*/, ''); if (!seen.has(k)) { seen.add(k); found.push(`${seg.q || 'ch' + seg.n}: ${k}`); }
  }
  await browser.close();
}
closeServer();
if (found.length) { console.error(`cuecheck: ${found.length} unmatched cue(s):`); for (const w of found) console.error('  ' + w); process.exit(1); }
console.log(defined ? `cuecheck: ok (${segs.length} chapters, no cue warnings)` : 'cuecheck: film has no window.CUEWARN, nothing to check');
process.exit(0);
