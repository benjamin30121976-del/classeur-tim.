import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const intro = fs.readFileSync(new URL('../intro.js', import.meta.url), 'utf8');
const section = index.split('id="intro-screen"')[1].split('</section>')[0];

test('entrée : aucune image d’accueil, direct l’animation', () => {
  assert.doesNotMatch(section, /<img/);
  assert.doesNotMatch(section, /loup-accueil|loup-intro|ENTRER AVEC LE SON|ENTRER SANS LE SON/);
  assert.doesNotMatch(intro, /loup-accueil|loup-intro\.gif|intro-animation|intro-gate/);
  assert.match(intro, /start\(false\)/);
});

test('entrée : muet direct, bouton son visible, passer toujours là', () => {
  assert.match(intro, /Activer le son/);
  assert.match(intro, /video\.muted=false/);
  assert.match(section, /id="intro-skip"/);
  assert.match(intro, /ecran-entree-voiture-20261227/);
  assert.match(index, /intro\.js\?v=ecran-entree-voiture-20261227/);
});
