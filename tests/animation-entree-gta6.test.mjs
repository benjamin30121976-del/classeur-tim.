import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const intro = fs.readFileSync(new URL('../intro.js', import.meta.url), 'utf8');
const b64 = fs.readFileSync(new URL('../assets/loup-gta6-entree.b64.txt', import.meta.url), 'utf8');

test('animation entrée GTA6 : vidéo plein écran, passer, échec visible', () => {
  assert.match(index, /id="intro-video"/);
  assert.match(index, /intro\.js\?v=correction-animation-entree-20261227/);
  assert.match(index, /#intro-video\{position:absolute;inset:0/);
  assert.match(intro, /loup-gta6-entree\.b64\.txt/);
  assert.match(intro, /video\.loop=false/);
  assert.match(intro, /addEventListener\('ended'/);
  assert.doesNotMatch(intro, /loup-intro\.gif/); // plus de repli ancien GIF
  assert.match(intro, /prefers-reduced-motion/);
  assert.match(intro, /skip\?\.addEventListener/);
});

test('animation entrée GTA6 : base64 = MP4 valide', () => {
  const buf = Buffer.from(b64.replace(/\s+/g, ''), 'base64');
  assert.ok(buf.length > 2_000_000 && buf.length < 5_000_000, `taille ${buf.length}`);
  assert.equal(buf.subarray(4, 8).toString('ascii'), 'ftyp');
});
