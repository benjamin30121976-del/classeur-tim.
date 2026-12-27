import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const intro = fs.readFileSync(new URL('../intro.js', import.meta.url), 'utf8');
const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('son direct : lecture non muette tentée dès l’entrée', () => {
  assert.match(intro, /start\(true\)/);
  assert.match(intro, /video\.muted=!withSound/);
  assert.match(intro, /son-direct-20261227/);
  assert.match(index, /intro\.js\?v=son-direct-20261227/);
});

test('son direct : refus navigateur = repli muet + bouton, sans écran intermédiaire', () => {
  assert.match(intro, /NotAllowedError/);
  assert.match(intro, /video\.muted=true/);
  assert.match(intro, /Activer le son/);
  assert.doesNotMatch(intro, /loup-intro\.gif|ENTRER AVEC LE SON/);
});

test('son direct : préchargement et déblocage pendant le geste de connexion', () => {
  assert.match(intro, /primeOnGesture/);
  assert.match(intro, /addEventListener\('pointerdown',primeOnGesture/);
  assert.match(intro, /loadVideoUrl\(\)\.catch/);
});
