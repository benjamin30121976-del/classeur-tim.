import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const geometry = fs.readFileSync(new URL('../maths-geometry-general.js', import.meta.url), 'utf8');
const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const mathsCss = fs.readFileSync(new URL('../maths-parcours.css', import.meta.url), 'utf8');

function extract(startMarker, endMarker) {
  const start = app.indexOf(startMarker);
  const end = app.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, `segment introuvable : ${startMarker}`);
  return app.slice(start, end);
}

test('compteurs : une seule source, entraînements ENT importés inclus', () => {
  const code = extract('function catalogBases()', 'function quizLabel');
  const exercises = [
    ...Array.from({ length: 17 }, (_, i) => ({ id: 'FR_BATCH_' + i, subject: 'Français', kind: 'training', timEntBatch: true })),
    ...Array.from({ length: 3 }, (_, i) => ({ id: 'PC_BATCH_' + i, subject: 'Physique-chimie', kind: 'training', timEntBatch: true })),
    ...Array.from({ length: 20 }, (_, i) => ({ id: 'ES_' + i, subject: 'Espagnol', kind: 'training' })),
    ...Array.from({ length: 27 }, (_, i) => ({ id: 'MA_' + i, subject: 'Mathématiques', kind: 'training' })),
  ];
  const ctx = {
    DATA: { exercises },
    window: {
      TIM_EXERCISE: { challenge: () => false },
      TIM_FR_PACK: { bis: Array.from({ length: 13 }) },
      TIM_SPANISH_SIMPLIFIED: { lessons: Array.from({ length: 15 }) },
    },
    visibleEntExercise: () => true,
    attemptFor: () => null,
    englishSeriesFor: () => ['a'],
  };
  vm.createContext(ctx);
  vm.runInContext(code + ';this.catalogExerciseCount=catalogExerciseCount;this.spanishLessonTrainingCount=spanishLessonTrainingCount;', ctx);
  assert.equal(ctx.catalogExerciseCount('Français'), 26 + 17);
  assert.equal(ctx.catalogExerciseCount('Physique-chimie'), 26 + 3);
  assert.equal(ctx.catalogExerciseCount('Espagnol'), 20);
  assert.equal(ctx.spanishLessonTrainingCount(), 48);
  assert.equal(ctx.catalogExerciseCount('Mathématiques'), 2 + 27);
  // Les deux écrans utilisent le même compteur.
  assert.ok(app.includes('const count=catalogExerciseCount(name)'));
  assert.ok(app.includes(',ex=catalogExerciseCount(name)'));
});

test('bonus espagnol : la tuile affiche les exercices qu’elle compte', () => {
  assert.ok(!app.includes('bonusMissionPanel(false,exerciseSubject)'));
  assert.ok(app.includes("const bonusList=bySubject.filter(e=>window.TIM_EXERCISE.mode(e)==='bonus')"));
  assert.ok(app.includes("available.length+' exercice'"));
});

test('carnet des erreurs : aucun JSON brut, libellés lisibles, lien par erreur', () => {
  const code = extract('function parseStoredAnswer', 'function renderDifficulties()');
  const ctx = {
    exerciseBy: () => null,
    lessonBy: () => null,
    subjectOf: item => item?.subject || 'Espagnol',
    button: (label, handler) => ({ label, handler }),
    norm: v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(),
    DATA: { lessons: [
      { id: 'MA_PERIM', subject: 'Mathématiques', title: 'Périmètre et aire du rectangle', chapter: 'Géométrie' },
      { id: 'MA_PROG', subject: 'Mathématiques', title: 'Programmes de calcul : écrire une formule', chapter: 'Calcul littéral' },
    ] },
    window: { TIM_PEDAGOGY_NAVIGATE: () => {} },
  };
  vm.createContext(ctx);
  vm.runInContext(code + ';this.storedAnswerText=storedAnswerText;this.difficultyGroupLabel=difficultyGroupLabel;this.difficultyAnswerLines=difficultyAnswerLines;this.bestDifficultyLesson=bestDifficultyLesson;', ctx);
  assert.equal(ctx.storedAnswerText('{"type":"fill","answer":"parallèles"}'), 'parallèles');
  assert.equal(ctx.storedAnswerText('{"c":"22","why":"protons et neutrons"}'), '22');
  assert.ok(!ctx.storedAnswerText('{"m":"Thalès","c":"parallèles","s":"2/5=4/10"}').includes('{'));
  assert.equal(ctx.difficultyGroupLabel('Physique-chimie : short', []), 'Physique-chimie · Réponse courte');
  assert.equal(ctx.difficultyGroupLabel('Mathématiques : reason', []), 'Mathématiques · Raisonnement');
  const lines = ctx.difficultyAnswerLines(
    { fieldResults: [{ label: 'Cadre 1', response: '2', expected: '3' }] }, { id: 'X' }, 0);
  assert.deepEqual([...lines], ['Cadre 1 — réponse donnée : 2 · attendue : 3']);
  assert.ok(app.includes('const review=difficultyLessonButton(t,x,i);'));
  const better = ctx.bestDifficultyLesson(
    { title: 'Périmètre du rectangle' },
    { question: 'Calcule le périmètre du rectangle de longueur 8 cm et de largeur 5 cm', lessonReview: 'Programmes de calcul' },
    'Mathématiques',
    { id: 'MA_PROG', subject: 'Mathématiques', title: 'Programmes de calcul : écrire une formule', chapter: 'Calcul littéral' });
  assert.equal(better?.id, 'MA_PERIM');
});

class FakeElement {
  constructor(tag) {
    this.tag = tag; this.children = []; this.attrs = {}; this.dataset = {};
    this.style = {}; this.className = ''; this._text = '';
  }
  append(...nodes) { this.children.push(...nodes); }
  setAttribute(k, v) { this.attrs[k] = v; }
  set textContent(v) { this._text = String(v); }
  get textContent() { return this._text + this.children.map(c => c.textContent || '').join(' '); }
}

function loadGeometry() {
  const ctx = {
    window: {},
    document: {
      createElement: tag => new FakeElement(tag),
      createElementNS: (ns, tag) => new FakeElement(tag),
    },
  };
  vm.createContext(ctx);
  vm.runInContext(geometry, ctx);
  return ctx.window.TIM_GEOMETRY_DIAGRAMS;
}

test('Thalès : ordre M, A, B dessiné en papillon, légende neutre si non donné', () => {
  const diagrams = loadGeometry();
  const fig = diagrams.renderPrompt(
    'Thalès : M, A, B et N, A, C sont alignés dans cet ordre. AM/AB = 2/5 et AN/AC = 3/5. Aucun parallélisme n’est indiqué : (MN) est-elle parallèle à (BC) ?');
  assert.ok(fig, 'un schéma doit être produit');
  assert.match(fig.children[0].attrs['aria-label'], /croisée/);
  assert.match(fig.children[1].textContent, /doit être justifié par le calcul/);
  assert.doesNotMatch(fig.children[1].textContent, /Le parallélisme est donné/);
});

test('Thalès : parallélisme affirmé toujours reconnu comme donné', () => {
  const diagrams = loadGeometry();
  const fig = diagrams.renderPrompt(
    'Thalès : A, M, B et A, N, C sont alignés dans cet ordre. (MN) est parallèle à (BC). AM = 2, AB = 6, AN = 3, AC = 9. Calculer MN.');
  assert.ok(fig);
  assert.match(fig.children[0].attrs['aria-label'], /emboîtée/);
  assert.match(fig.children[1].textContent, /Le parallélisme est donné/);
});

test('affichage : contraste, félicitation par matière, étiquette du dimanche', () => {
  assert.ok(index.includes('.ent-free-daily-panel h2{color:#ffe0a2!important'));
  assert.ok(mathsCss.includes('overflow-wrap:anywhere'));
  assert.ok(mathsCss.includes('.math-path .spx-quick-link{background:#dcebfb!important'));
  assert.ok(app.includes("subject==='Espagnol'?'¡Perfecto !':'Parfait !'"));
  assert.ok(app.includes('🎯 40/40 · note 20/20 : +20 XP'));
  assert.ok(app.includes('FRQ_L(?:0[1-9]|1[0-3])'));
});

test('maths : bilan du dimanche 12 = 6 x 2, schéma MBIS17 aligné',()=>{
 const bilan=fs.readFileSync(new URL('../worker/sunday-bilan-20261115.mjs',import.meta.url),'utf8');
 assert.match(bilan,/Complète : 12 = 6 × …",\s*"accepted": \[\s*"2"/);
 const data=fs.readFileSync(new URL('../maths-bis-data.js',import.meta.url),'utf8');
 const mbis17=data.slice(data.indexOf('"MBIS17"'));
 assert.match(mbis17,/Soustraire 9/);
 assert.match(mbis17,/2\(x − 9\) \+ 3x = 5x − 18/);
});

test('défis : dimanche 40 questions, devoirs passés accessibles',()=>{
 const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
 assert.match(app,/40 questions sur les leçons depuis le début de l’année/);
 const next=fs.readFileSync(new URL('../prochaines-missions.js',import.meta.url),'utf8');
 assert.match(next,/Défis passés/);
 assert.match(next,/PASSÉ · toujours accessible/);
 assert.match(next,/daysUntil\(x\.due,today\)<0/);
});

test('mise à jour ENT décembre : courants marins, thermohaline, cámara oculta', async () => {
  const pack = fs.readFileSync(new URL('../physique-chimie-pack.js', import.meta.url), 'utf8');
  const data = JSON.parse(pack.slice(pack.indexOf('=') + 1).replace(/;\s*$/, ''));
  const byId = Object.fromEntries(data.lessons.map(l => [l.id, l]));
  for (const id of ['PCENT20261215', 'PCENT20261217']) {
    assert.ok(byId[id], id + ' présent');
    assert.equal(byId[id].source, 'Cahier de textes ENT (relevé du 26/12/2026)');
  }
  assert.match(byId.PCENT20261215.summary, /Gulf Stream/);
  assert.match(byId.PCENT20261217.summary, /vent/);
  assert.equal(byId.PC_BIS08.kind, 'bis');
  assert.match(byId.PC_BIS08.teaching.rule, /thermohaline/);
  assert.match(byId.PC_BIS08.teaching.remember, /izquierda|Gulf Stream/);
  const { physicsTask, physicsPublicTask, gradePhysicsTask, PHYSICS_BANK_VERSION } =
    await import('../worker/physics-training.mjs');
  for (const series of [1, 2, 3]) {
    const id = 'PCQ_L08_0' + series;
    const task = physicsTask(id);
    assert.equal(task.questions.length, 10, id);
    assert.equal(task.lessonId, 'PC_BIS08');
    const pub = JSON.stringify(physicsPublicTask(id));
    assert.ok(!pub.includes('"expected"') && !pub.includes('"right"'), 'invité sans corrigé ' + id);
    const answers = task.questions.map(q => q.kind === 'qcm' ? q.right : q.expected);
    assert.equal(gradePhysicsTask(id, answers, PHYSICS_BANK_VERSION).score, 10, id);
  }
  const es = fs.readFileSync(new URL('../espagnol-simplifie.js', import.meta.url), 'utf8');
  assert.match(es, /La cámara oculta : izquierda, derecha/);
  assert.match(es, /9, 10, 16 et 17 décembre 2026/);
  const bis = fs.readFileSync(new URL('../espagnol-bis-ent-data.js', import.meta.url), 'utf8');
  assert.match(bis, /a la izquierda/);
  assert.match(bis, /todo recto/);
  const { spanishEntTask, spanishEntPublicTask, gradeSpanishEntTask } =
    await import('../worker/spanish-ent-training.mjs');
  for (const series of [1, 2, 3]) {
    const id = 'ESE_L15_0' + series;
    const task = spanishEntTask(id);
    assert.equal(task.questions.length, 10, id);
    const pub = JSON.stringify(spanishEntPublicTask(id));
    assert.ok(!pub.includes('"right"'), 'invité sans corrigé ' + id);
    const answers = task.questions.map(q => q.right);
    assert.equal(gradeSpanishEntTask(id, answers, Array(10).fill(false)).score, 10, id);
  }
});

test('défis : nouvelles leçons de décembre dans quotidien, samedi et dimanche', async () => {
  const { mixedMission, gradeMixedMission, publicMixedMission } =
    await import('../worker/mixed-challenges.mjs');
  const right = q => q.type === 'mc' ? String(q.right)
    : q.type === 'reason' ? JSON.stringify({ m: String(q.right), c: q.why, s: 'Le résultat est ' + q.answer + ' ' + q.unit + '.' })
    : q.right;
  const themes = x => ({
    es: x.questions.some(q => q.lessonId === 'L15'),
    pc: x.questions.some(q => q.lessonId === 'PC_BIS08'),
  });
  // Avant le 28/12/2026 : questionnaires déjà attribués inchangés.
  assert.deepEqual(themes(mixedMission('DAY_20261225_01')), { es: false, pc: false });
  assert.deepEqual(themes(mixedMission('WEEK_2026W52')), { es: false, pc: false });
  assert.deepEqual(themes(mixedMission('SUNDAY40_20261220')), { es: false, pc: false });
  // Défi du jour : les deux nouvelles leçons, totaux et formats inchangés.
  for (const id of ['DAY_20261228_01', 'DAY_20261228_02', 'DAY_20261228_03',
                    'DAY_20270104_01', 'DAY_20270105_02', 'DAY_20270108_03']) {
    const x = mixedMission(id);
    assert.equal(x.questions.length, 10, id);
    assert.deepEqual(themes(x), { es: true, pc: true }, id);
    assert.equal(gradeMixedMission(x, x.questions.map(right)).score, 10, id);
  }
  // Défi du samedi : 20 questions, les deux leçons de la semaine présentes.
  for (const id of ['WEEK_2026W53', 'WEEK_2027W01']) {
    const x = mixedMission(id);
    assert.equal(x.questions.length, 20, id);
    assert.deepEqual(themes(x), { es: true, pc: true }, id);
    assert.ok(gradeMixedMission(x, x.questions.map(right)).score >= 19.75, id);
  }
  // Défi du dimanche : 40 questions, 5 par matière, 10/20/10, deux thèmes.
  for (const id of ['SUNDAY40_20261227', 'SUNDAY40_20270103', 'SUNDAY40_20270704']) {
    const x = mixedMission(id);
    assert.equal(x.questions.length, 40, id);
    assert.deepEqual(themes(x), { es: true, pc: true }, id);
    for (const subject of new Set(x.questions.map(q => q.subject)))
      assert.equal(x.questions.filter(q => q.subject === subject).length, 5, id + ' ' + subject);
    assert.deepEqual(['facile', 'moyenne', 'difficile'].map(d =>
      x.questions.filter(q => q.difficulty === d).length), [10, 20, 10], id);
    assert.equal(new Set(x.questions.map(q => q.q)).size, 40, id);
    assert.equal(gradeMixedMission(x, x.questions.map(right)).score, 40, id);
    const pub = publicMixedMission(x);
    assert.ok(pub.questions.every(q => ['right', 'why', 'also', 'answer', 'parts']
      .every(k => !Object.hasOwn(q, k))), 'invité sans corrigé ' + id);
  }
});

test('vacances : samedi et dimanche ouverts tous les jours, verrou inchangé hors vacances', async () => {
  const {isMissionOpen, isSchoolHoliday, weekId} = await import('../functions/missions-v18.mjs');
  // Vacances de Noël zone C : 19/12/2026 au 03/01/2027 inclus, rentrée 04/01.
  assert.equal(isSchoolHoliday('2026-12-28'), true);  // lundi de vacances
  assert.equal(isSchoolHoliday('2027-01-03'), true);  // dernier dimanche
  assert.equal(isSchoolHoliday('2027-01-04'), false); // rentrée
  assert.equal(isSchoolHoliday('2026-12-18'), false); // dernier jour de cours
  const weekly = d => ({id: weekId(d), kind: 'weekly'});
  const sunday = id => ({id, kind: 'sunday'});
  // Jour de semaine en vacances : ouverts, mêmes identifiants de période.
  assert.equal(isMissionOpen(weekly('2026-12-28'), '2026-12-28'), true);
  assert.equal(isMissionOpen(sunday('SUNDAY40_20270103'), '2026-12-28'), true);
  assert.equal(isMissionOpen(sunday('SUNDAY40_20261227'), '2026-12-26'), true); // samedi, veille du dimanche
  // Jour de semaine hors vacances : verrouillés.
  assert.equal(isMissionOpen(weekly('2027-01-06'), '2027-01-06'), false);
  assert.equal(isMissionOpen(sunday('SUNDAY40_20270110'), '2027-01-06'), false);
  // Samedi / dimanche hors vacances : ouverts comme avant.
  assert.equal(isMissionOpen(weekly('2027-01-09'), '2027-01-09'), true);
  assert.equal(isMissionOpen(sunday('SUNDAY40_20270110'), '2027-01-10'), true);
  // Pas d'ouverture d'un autre dimanche que celui de la semaine en cours :
  // pas de doublon, un défi déjà validé ne se rouvre pas via une autre date.
  assert.equal(isMissionOpen(sunday('SUNDAY40_20261227'), '2026-12-28'), false);
  assert.equal(isMissionOpen(sunday('SUNDAY40_20270110'), '2026-12-28'), false);
  // Libellé vacances présent côté client, même règle serveur/client.
  assert.match(app, /Vacances : défi ouvert tous les jours/);
});

test('vérification 26/12 : badge vacances toutes vues, recherche sans undefined, entraînement courants marins, compteur physique', async () => {
  // Badge ajouté avant les branches Parent/Tim/Invité : visible partout.
  const badgeAt = app.indexOf("if(holiday&&ex)actions.append(badge('Vacances : défi ouvert tous les jours'))");
  const parentAt = app.indexOf("else if(window.__TIM_PARENT&&!window.__TIM_GUEST)actions.append(button('Essai Parent");
  assert.ok(badgeAt > 0 && parentAt > badgeAt);
  assert.equal(app.match(/Vacances : défi ouvert tous les jours/g).length, 1);
  // Recherche de notion : champs protégés, jamais d'undefined affiché.
  assert.match(app, /description:\[l\.date,l\.summary\]\.filter\(Boolean\)\.join\(' · '\)/);
  assert.doesNotMatch(app, /description:l\.date\+' · '\+l\.summary/);
  // Entraînement libre PC_BIS08 : thème dédié + corrigés alignés.
  globalThis.window = {};
  await import('../tim-study-topics.js');
  const topics = globalThis.window.TIM_STUDY_TOPICS;
  const { STUDY_CORRECTIONS } = await import('../worker/study-corrections.mjs');
  assert.equal(topics.length, STUDY_CORRECTIONS.length);
  topics.forEach((t, i) => assert.equal(t.questions.length, STUDY_CORRECTIONS[i].length, t.title));
  const ocean = topics.at(-1);
  assert.equal(ocean.title, 'Courants marins et circulation thermohaline');
  assert.ok(ocean.questions.length >= 10);
  assert.ok(ocean.questions.every(([q]) => /courant|gulf|thermohaline|eau|océan|dense|vent|rotation/i.test(q)));
  assert.ok(new RegExp(ocean.match, 'i').test('courants marins et circulation thermohaline'));
  // Compteur physique explicite : séances ENT + leçons BIS.
  assert.match(app, /Physique-chimie'\?n\+' cours et leçons \(séances ENT \+ BIS\)'/);
});

test('carte devoirs pour demain : rentrée en vacances, demain en période scolaire, exercices comparables', () => {
  const src = fs.readFileSync(new URL('../prochaines-missions.js', import.meta.url), 'utf8');
  const homework = [
    { id: 'HW_EN', due: '2027-01-04', title: 'Correction « Parler du passé »' },
    { id: 'HW_FR', due: '2027-01-04', title: 'Lire le roman L’Attrape-cœurs' },
    { id: 'HW_HG', due: '2027-01-05', title: 'Évaluation espaces productifs' },
  ];
  const bonus = (id, due, linkedHomework, subject) => ({
    id, subject, homeworkBonus: true, homeworkDue: due, linkedHomework,
    title: 'Exercice comparable ' + id,
    questions: Array.from({ length: 10 }, (_, i) => ({ q: 'Q' + i, right: 'R', why: 'Parce que.' })),
  });
  const data = { exercises: [
    bonus('B_EN', '2027-01-04', ['HW_EN'], 'Anglais'),
    bonus('B_FR', '2027-01-04', ['HW_FR'], 'Français'),
    bonus('B_SVT', '2027-01-04', [], 'SVT'),
  ] };
  const ctx = { window: {
    TIM_ANGLAIS_PACK: { homework: [homework[0]] },
    TIM_FR_PACK: { homework: [homework[1]] },
    TIM_HG_PACK: { homework: [homework[2]] },
  }, document: { createElement: () => ({}) } };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const plan = ctx.window.TIM_NEXT_MISSIONS.tomorrowPlan;
  // Vacances (26/12) : cible automatique = rentrée lundi 04/01, pas de date codée en dur.
  const holidays = plan(data, new Date('2026-12-26T12:00:00Z'));
  assert.equal(holidays.holiday, true);
  assert.equal(holidays.target, '2027-01-04');
  assert.match(holidays.title, /Tes devoirs des vacances — rentrée lundi 4 janvier/);
  assert.deepEqual([...holidays.tasks.map(t => t.subject)], ['Anglais', 'Français']);
  assert.ok(holidays.tasks.every(t => t.exercises.length === 1 && t.exercises[0].questions.length === 10));
  assert.equal(holidays.extra.length, 1); // bonus SVT du même jour, non rattaché, quand même proposé
  assert.equal(holidays.exerciseCount, 3);
  // Période scolaire (04/01) : cible = demain 05/01.
  const school = plan(data, new Date('2027-01-04T12:00:00Z'));
  assert.equal(school.holiday, false);
  assert.equal(school.target, '2027-01-05');
  assert.equal(school.title, 'Tes devoirs pour demain');
  assert.deepEqual([...school.tasks.map(t => t.subject)], ['Histoire-géographie']);
  // Carte en haut de l'accueil, avant les défis ; simple : matière, titre, XP, bouton.
  const homeAt = app.indexOf('renderTomorrow(root');
  assert.ok(homeAt > 0 && homeAt < app.indexOf("root.append(dailyMissionPanel()"));
  assert.doesNotMatch(src, /tomorrow-intro/);
  assert.doesNotMatch(src, /Consigne ENT/);
  assert.match(src, /Jusqu’à \+2 XP/);
  // Flux correction existant : explication + retour leçon après validation.
  assert.match(app, /Réponse attendue : /);
  assert.match(app, /Explication : '\+explanation/);
  assert.match(app, /Revoir la leçon : '\+lesson\.title/);
  // Remplissage technique retiré : consigne sans info = pas de paragraphe.
  const md = ctx.window.TIM_NEXT_MISSIONS.meaningfulDescription;
  assert.equal(md('Correction « Parler du passé » pour les absents',
    'Aucun texte de consigne publié en plus de l’intitulé : Correction de la leçon'), '');
  assert.equal(md('Lire le roman', 'Lire le roman'), '');
  assert.equal(md('Lire le roman', 'Lire les chapitres 3 et 4, puis répondre aux questions p. 42'),
    'Lire les chapitres 3 et 4, puis répondre aux questions p. 42');
  // Bouton court : pas de répétition du titre au-dessus.
  assert.match(src, /const label=action;/);
});
