// Usage: node render/render.js <show.json> <out_silent.mp4>
// show.json = { script, timing:{scenes:[{start,end}], subs:[{start,end,text}], total}, logos:{TICKER:path}, channel:path }
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

(async () => {
  const [showPath, outPath] = process.argv.slice(2);
  const show = JSON.parse(fs.readFileSync(showPath, 'utf8'));
  const FPS = 30, total = show.timing.total, frames = Math.ceil(total * FPS);
  const launchOpts = fs.existsSync('/opt/pw-browsers/chromium') && process.env.PW_EXEC ? { executablePath: process.env.PW_EXEC } : {};
  const browser = await chromium.launch(launchOpts);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const themed = show.theme && show.theme !== 'classic';
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto('file://' + path.resolve(__dirname, show.page || (themed ? 'themed.html' : 'template.html')));
  await page.evaluate(s => { window.SHOW = s; }, show);
  await page.evaluate(async () => {
    const T = window.THEMES && window.SHOW.theme && window.THEMES[window.SHOW.theme];
    const fonts = window.SHOW.fonts || (T && T.fonts) || ['700 40px Mitr', '500 40px Mitr', '40px Itim'];
    for (const f of fonts) await document.fonts.load(f, 'กขคABC123');
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  });
  await page.evaluate(() => window.build());
  if (errors.length) throw new Error('page error: ' + errors.join(' | '));
  await page.evaluate(async () => { await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))); });
  if (process.env.FRAMES_ONLY) {
    for (const t of process.env.FRAMES_ONLY.split(',').map(Number)) {
      await page.evaluate(t => window.render(t), t);
      await page.screenshot({ path: outPath.replace(/\.mp4$/, `_t${t}.jpg`), type: 'jpeg', quality: 85 });
    }
    await browser.close(); return;
  }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-crf', '19', outPath], { stdio: ['pipe', 'inherit', 'inherit'] });
  const preview = process.env.PREVIEW_AT ? process.env.PREVIEW_AT.split(',').map(Number) : [];
  for (let f = 0; f < frames; f++) {
    const t = f / FPS;
    await page.evaluate(t => window.render(t), t);
    if (errors.length) throw new Error(`page error at ${t.toFixed(2)} s: ` + errors.join(' | '));
    const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    preview.forEach(p => { if (Math.abs(p - t) < 0.5 / FPS) fs.writeFileSync(outPath.replace(/\.mp4$/, `_t${p}.jpg`), buf); });
    if (f % 150 === 0) console.log(`frame ${f}/${frames}`);
  }
  ff.stdin.end();
  const code = await new Promise(r => ff.on('close', r));
  await browser.close();
  if (code !== 0) { console.error('ffmpeg failed'); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });
