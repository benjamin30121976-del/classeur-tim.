import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const results = fs.readFileSync(new URL('../parent-unified-results.js', import.meta.url), 'utf8');

test('résultats Parent : titre de copie foncé sur carte blanche, lisible', () => {
  assert.match(index, /#parent-content \.tim-parent-unified \.results-list \.panel h4\{\s*color:#1c2a40\s*\}/);
  assert.match(index, /parent-unified-results\.js\?v=correction-texte-resultats-20261227/);
});

test('résultats Parent : la carte titre reste un h4 dans la liste des résultats', () => {
  assert.match(results, /el\('div','results-list'\)/);
  assert.match(results, /cell\(article,'h4','',r\.subject\+' — '\+r\.title\)/);
});
