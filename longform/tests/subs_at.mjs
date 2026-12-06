// Node check for LF.at in longform/frame/subs.js. Run: node longform/tests/subs_at.mjs (pytest runs it too).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = readFileSync(fileURLToPath(new URL('../frame/subs.js', import.meta.url)), 'utf8');
const ctx = { window: {} };
vm.runInNewContext(src, ctx);
const LF = ctx.window.LF;

// one time per character of text, 0.1 s apart, already shifted by a lead of 0.25 s
const mk = text => ({ text, ct: [...text].map((_, i) => Math.round((0.25 + i * 0.1) * 1000) / 1000) });
const close = (got, want) => assert.ok(got !== null && Math.abs(got - want) < 1e-9, `got ${got}, want ${want}`);

const seg = mk('ส่วนอัลฟาเบตใช้งบ 51.4\nพันล้าน อัลฟาเบตอีกครั้ง');
// basic: first character of the first occurrence
close(LF.at(seg, 'อัลฟาเบต'), 0.25 + 4 * 0.1);
close(LF.at(seg, '51.4'), 0.25 + seg.text.indexOf('51.4') * 0.1);
// needle across the line break, with a space where the text has a newline, or no space at all
close(LF.at(seg, '51.4 พันล้าน'), 0.25 + seg.text.indexOf('51.4') * 0.1);
close(LF.at(seg, '51.4พันล้าน'), 0.25 + seg.text.indexOf('51.4') * 0.1);
close(LF.at(seg, 'ใช้  งบ'), 0.25 + seg.text.indexOf('ใช้') * 0.1);
// fromT: skip occurrences spoken before fromT; an occurrence exactly at fromT counts
const second = 0.25 + seg.text.lastIndexOf('อัลฟาเบต') * 0.1;
close(LF.at(seg, 'อัลฟาเบต', 1.0), second);
close(LF.at(seg, 'อัลฟาเบต', second), second);
assert.equal(LF.at(seg, 'อัลฟาเบต', second + 0.01), null);
// not found
assert.equal(LF.at(seg, 'Nvidia'), null);
assert.equal(LF.at(seg, ''), null);
assert.equal(LF.at(seg, '   '), null);
// missing ct (old timings) or missing text / segment
assert.equal(LF.at({ text: seg.text, subs: [] }, 'อัลฟาเบต'), null);
assert.equal(LF.at({ ct: seg.ct }, 'อัลฟาเบต'), null);
assert.equal(LF.at(null, 'อัลฟาเบต'), null);
// the cache follows a changed text on the same object
const s2 = mk('ab cd');
close(LF.at(s2, 'cd'), 0.25 + 3 * 0.1);
s2.text = 'cd ab';
close(LF.at(s2, 'cd'), 0.25);

console.log('subs_at: ok');
