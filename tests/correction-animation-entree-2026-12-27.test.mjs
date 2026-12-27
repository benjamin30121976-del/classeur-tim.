import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const intro = fs.readFileSync(new URL('../intro.js', import.meta.url), 'utf8');
const boot = fs.readFileSync(new URL('../boot.js', import.meta.url), 'utf8');
const guest = fs.readFileSync(new URL('../guest-access.js', import.meta.url), 'utf8');

test('animation entrée : déclenchée pour Tim comme Parent et Invité', () => {
  // L'accueil Tim n'affiche pas .mission-hero : conditionner l'intro à sa
  // présence privait Tim d'animation d'entrée.
  assert.doesNotMatch(boot, /querySelector\('\.mission-hero'\)\)window\.TIM_INTRO_SHOW/);
  assert.match(boot, /window\.TIM_INTRO_SHOW\?\.\(\)/);
  assert.match(guest, /window\.TIM_INTRO_SHOW\?\.\(\)/);
});

test('animation entrée : aucun repli silencieux vers l’ancien GIF', () => {
  assert.doesNotMatch(intro, /loup-intro\.gif/);
  assert.match(intro, /n'a pas pu se charger/);
  assert.match(intro, /Réessayer/);
  assert.match(intro, /Chargement de l'animation de la voiture/);
  // Délai porté à 30 s : 8 s basculait vers l'ancien GIF sur mobile.
  assert.match(intro, /30000/);
  assert.doesNotMatch(intro, /8000/);
});

test('animation entrée : cache forcé, passer, reduced-motion', () => {
  assert.match(index, /intro\.js\?v=correction-animation-entree-20261227/);
  assert.match(index, /boot\.js\?reprise=correction-animation-entree-20261227/);
  assert.match(intro, /correction-animation-entree-20261227/);
  assert.match(index, /id="intro-skip"/);
  assert.match(intro, /skip\?\.addEventListener/);
  assert.match(intro, /prefers-reduced-motion/);
  assert.match(intro, /reducedMotion\)return/);
});
