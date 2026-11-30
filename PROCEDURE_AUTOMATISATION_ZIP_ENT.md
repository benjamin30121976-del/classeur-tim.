# Classeur Tim — chaîne de traitement des ZIP Termux

**Statut technique : branche de préparation uniquement ; aucune écriture Firestore, aucune publication Cloudflare.**

## Raccordement au fonctionnement existant

- En amont : utiliser uniquement le collecteur ENT Termux éprouvé ou son adaptation ciblée validée ; l'assistant fournit un `.py` téléchargeable et sa commande exacte. **Ce programme ne remplace pas Termux et ne contacte pas l'ENT.**
- À réception des ZIP : lancer `tools/tim_ent_lot.py collect` pour inventorier les cours/devoirs et leurs échéances, éviter les doublons par identifiant ENT, produire un plan et un bilan.
- L'assistant transforme alors les seuls nouveaux contenus en leçons ENT (sans inventer le texte du professeur), leçons BIS, rubrique « Je n'ai pas compris », séries de dix questions avec corrections, bonus devoirs pour le lendemain, et entraînements du jour. Le rapport `plan_pedagogique.json` indique les cibles. Aucune synthèse ou question n'est créée sans sources suffisantes.
- Valider le lot avec `tools/tim_ent_lot.py validate` avant tout import. Le programme génère alors un JSON compatible avec la fonctionnalité **« Publier les nouveaux cours »** déjà disponible dans le compte Parent, avec les marqueurs XP conformes. La création des contenus pédagogiques repose sur la rédaction et la vérification de l'assistant ; elle n'est pas obtenue mécaniquement par la simple extraction des ZIP.
- La publication réelle doit rester soumise à l'accord du Parent, via une session authentifiée, sans contourner Firebase. **Une branche GitHub n'est pas une publication et un import des documents d'origine dans Firebase reste séparé.**
- Les missions du jour (trois × dix questions en semaine) et les défis de samedi et dimanche (vingt questions) sont déjà calculés par les moteurs `missions-v18.mjs`, `getMixedChallengePlan` et les composants existants. Les tests doivent confirmer qu'ils contiennent les matières adéquates et ne modifient jamais les exercices commencés.
- Après autorisation, Chromium/Playwright des workflows GitHub Actions existants contrôle le site réel et le compte Parent en lecture seule. **Jamais TinyFish.**

## Exécution dans ChatGPT, après réception des ZIP

```bash
python tools/tim_ent_lot.py collect /chemin/ENT-Tim-cours-devoirs.zip /chemin/ENT-Tim-pieces-jointes.zip --date 2026-11-18 --out /chemin/lot_prive
```

Les fichiers `ent_prive_lot.json`, `plan_pedagogique.json` et `bilan_preparation.md` restent **privés dans l'espace de travail**. `etat_candidat_non_confirme.json` n'est **pas** la preuve d'une intégration ; il ne doit pas être promu automatiquement en historique validé.

Après rédaction du lot pédagogique à partir des originaux :

```bash
python tools/tim_ent_lot.py validate /chemin/lot_pedagogique.json --out /chemin/lot_import_parent.json
```

Le validateur exige notamment : matière reconnue, identifiant unique, leçon BIS et aide explicites, **dix questions** par série, une solution définie et une correction suffisamment détaillée pour chaque question. Il détecte les choix multiples identiques. Il ne démontre pas à lui seul que toutes les réponses sont justes ; l'assistant doit les relire et tester le correcteur serveur et les XP.

## Correspondance des marqueurs de notation

| Type | Données de publication | Barème |
|---|---|---|
| ENT original | `category:school` | 0 XP |
| Entraînement de leçon | `kind:training`, `category:training` | 7–10/10 : +1 ; 5–6 : +0,5 ; 0–4 : 0 |
| Bonus devoirs | `category:bonus`, `homeworkBonus:true`, `linkedHomework` et `homeworkDue` | Identique à l'entraînement, sans plafond quotidien |
| Défis du jour | moteur existant `daily` | 9–10 : +3 ; 7–8 : +2 ; 5–6 : +1 ; 2–4 : 0 ; 0–1 : −1 |
| Défis samedi/dimanche | moteurs existants `weekly` et `sunday` | Barèmes distincts dans `functions/xp.mjs` |

**Limites à ne jamais masquer :** cette première livraison automatise le classement différentiel, les échéances et le contrôle des lots. Le collecteur réseau quotidien Android n'est pas encore certifié. La rédaction des BIS/questions exige l'analyse de ChatGPT après réception des vrais ZIP. Le résultat du site n'est pas prêt tant que le Parent n'a pas autorisé la publication et que le navigateur réel n'a pas vérifié les leçons et exercices. Ne pas modifier `main` ni les copies, XP, notes ou tentatives existants.

## Devoirs à venir — nouvelle exigence obligatoire (18/11/2026)

- Le traitement porte sur **tous les devoirs futurs connus**, et pas seulement sur ceux de demain : J+2, J+3, J+4, J+7 ou plus, selon les dates réellement présentes dans le ZIP ENT.
- Une préparation d'au moins **dix questions avec solutions et explications** doit être associée à **chaque devoir à venir**. Pour une évaluation importante, proposer une seconde série lorsque la matière et les sources le justifient.
- La clé stable de chaque préparation associe l'identifiant ENT, l'échéance et le numéro de série. Une seconde collecte ne doit pas créer un doublon et une préparation de J+7 doit rester accessible lorsqu'elle passe à J+1.
- Le format publié pour ces séries est le **Bonus devoirs existant** : `category:'bonus'`, `homeworkBonus:true`, `linkedHomework:[identifiant_ENT]`, `homeworkDue:YYYY-MM-DD` ; **barème +1 / +0,5 / 0 XP, sans plafond**, une seule tentative.
- L'onglet « À venir » doit montrer tous les bonus effectivement reliés au devoir, le nombre disponible et les devoirs sans bonus ; **ne jamais dire « exercice prêt » s'il n'existe pas**.
- Le mode `collect` produit `upcomingHomeworkExercisePreparations` et `homeworkExercisePreparations` ; les séries n'y sont que **prévues**, jamais inventées à partir d'un intitulé incomplet.
- Après rédaction des questions, utiliser `validate --plan plan_pedagogique.json`. La vérification bloque si un devoir n'a pas sa série corrigée, si la date ou la matière ne correspond pas, si une correction est absente, ou si les 1–3 bonus prévus pour demain ne sont pas couverts. Avec `--existing`, les séries déjà publiées peuvent compter sans être recréées ; elles sont vérifiées structurellement.
- Vérifier le vrai parcours sur les deux comptes Parent/Tim avec GitHub Actions et Chromium/Playwright en lecture seule. Tester les nouveaux écrans dans un environnement isolé avant publication, puis revérifier le site après accord du Parent. **Jamais de copie, de réponse ou de XP de Tim modifié par les tests.**

**État des vérifications** : ZIP et devoirs simulés jusqu'à J+7, tests automatiques et rendu sur échantillons synthétiques. La chaîne avec les ZIP réels du Parent, la rédaction des nouvelles questions et la publication après accord ne peut pas être déclarée vérifiée avant sa première exécution complète.

## État du raccordement unique ENT — 19 novembre 2026

Le circuit Termux validé ne change pas : le parent récupère les ZIP avec le programme Python existant, puis les transmet dans la conversation. L'assistant lit les cours et PDF, rédige et contrôle les leçons BIS, les aides, tous les exercices et leurs corrections avant de préparer un seul lot.

1. tools/tim_ent_lot.py collect : inventaire, changements, devoirs du jour, demain, à venir, dates absentes, sources PDF incomplètes.
2. Rédaction pédagogique à partir des vrais documents : cours original exact distinct de BIS, Je n'ai pas compris, exemples guidés, 10 questions et corrections détaillées, bonus par devoir et 2–5 entraînements de révision selon le plan. Ne pas considérer un simple plan comme une fiche réellement créée.
3. tools/tim_ent_lot.py assemble : contrôle du pack rédigé et création du ZIP unique avec PACK_PEDAGOGIQUE.json, MANIFESTE_LOT_TIM.json et les originaux, par ID ENT exact. Le paramètre --mapping permet de relier explicitement les anciens cours et pièces lorsqu'ils sont prouvés. Les PDF uniquement référencés dans un index séparé sont recherchés aussi.
4. tim-ent-batch-import.js : dans le compte Parent, une validation et une confirmation pour le lot ; utilise le pont d'import existant, puis vérifie tous les SHA-256 avant et après le stockage privé.
5. boot.js et app.js : nouvelles fiches dans les sept matières, devoirs dans le calendrier, originaux affichés dans les leçons ENT et BIS, entraînements et bonus consultables ; aucun historique Tim effacé.
6. Tests : GitHub Actions hors ligne et Chromium/Playwright Parent/Tim en lecture seule, sur PC et téléphone. Les tests graphiques du nouvel import utilisent des données fictives ; le site publié n'est pas modifié.

Limites bloquantes : aucun vrai ZIP Termux de ce nouveau lot n'a encore été exécuté jusqu'à la publication. Le stockage privé limite actuellement chaque fichier à 4 Mo. Le générateur serveur des défis est essentiellement statique et n'intègre pas automatiquement les nouveautés ENT. Le dernier contrôle du compte Tim a rencontré un accès au catalogue de secours et une erreur JavaScript. Aucune publication sans autorisation distincte ; jamais de modification des notes, XP ou tentatives lors des tests.

Feu vert interdit si un document n'est pas intégré et lisible dans la bonne leçon, si une correction n'a pas été vérifiée, si un devoir futur n'a pas sa préparation ou si les deux comptes n'affichent pas correctement le travail réellement publié.

## Protection du quota Firestore et contrôles après modifications

**Décision existante reprise de la PR n°61.** Le contrôle authentifié Chromium/Playwright des comptes Tim et Parent ne doit pas se relancer à chaque commit sur la branche : il peut multiplier les lectures Firestore sans vérifier une version publiée. Le workflow `.github/workflows/inspection-comptes-eleve-parent.yml` conserve les tests de code automatiques et limite le parcours authentifié à `workflow_dispatch` après une série cohérente de modifications, puis après publication autorisée. Le contrôle PC/téléphone doit rester en lecture seule ; aucune réponse ni XP de Tim n'est modifié.

**Diagnostic du 19 novembre 2026 :** le parcours Tim reçoit HTTP 503 `firestore-limit-429` de l'API privée `getTimCourseContent` sur ordinateur et téléphone, alors que l'API de statut Cloudflare est disponible et que le compte Parent charge ses pages. Il s'agit d'une lecture de cours privée indisponible : les tests locaux réussis ne rétablissent pas le quota. Le catalogue Invité en secours ne constitue pas une preuve que tous les nouveaux exercices sont accessibles à Tim. Les tests authentifiés doivent être ciblés, pas relancés automatiquement à chaque petit changement. Le dernier test de code du workflow corrigé est réussi ; aucune publication.

## Raccordement effectif des exercices et défis ENT — 19 novembre 2026

Les changements de la branche `automatisation-ent-pedagogie-20261118` doivent être repris **sans repartir de zéro** :

- Les entraînements des lots `timEntBatch:true` sont visibles dans la matière **et** dans l'onglet Exercices pour les sept matières ; ne jamais modifier les anciens parcours.
- Dans tout nouvel exercice contenant un énoncé espagnol, chaque question `q` porte `fr` ou `translationFr` ; le bouton « Traduire en français » révèle uniquement la consigne, et « Écouter en espagnol » la lit sans divulguer la réponse. L'import est refusé si cette traduction manque.
- Le plan ENT prépare **trois défis de 10 questions pour le prochain jour de semaine**, puis les deux prochaines échéances des grands défis (samedi et dimanche, **20 questions**). Les identifiants supplémentaires `ENTD_YYYYMMDD_01..03`, `ENTW_YYYYMMDD`, `ENTS_YYYYMMDD` ne reprennent **aucun identifiant historique**. Les nouveaux contenus sont rédigés, corrigés et vérifiés avant d'être importés.
- Les définitions du lot possèdent `timEntBatch:true`, `kind:'daily'|'weekly'|'sunday'`, `category:'challenge'`, `period:YYYY-MM-DD`, `realLessons:[...]`, `lesson:<ID valide>`, `questions` à 10/20 éléments (réponses et `why` vérifiables). Les défis du jour ne remplacent ceux déjà affichés que lorsque les **trois sont complets et publiés avant le jour d'ouverture**. Samedi/dimanche : même condition de publication anticipée. Le serveur refuse une validation hors période. Aucun recalcul d'ancien XP.
- La préparation `collect` n'invente aucune question ni correction : elle produit les obligations `newChallengeTasks`. L'assistant doit rédiger le contenu pédagogique à partir de la collecte réelle ; `validate --plan` refuse le ZIP si une obligation n'est pas couverte, puis `assemble` fabrique le lot privé unique. Les tests fictifs ne remplacent pas ce travail.
- **Deux corrections différentes à ne pas confondre** : la correction d'un exercice interactif de révision est donnée selon son moteur de notation et la règle de tentative unique ; le corrigé scolaire officiel d'un devoir ENT n'est intégré que lorsqu'il a été réellement fourni/autorisé par le professeur, sans le fabriquer ou le diffuser prématurément.
- Les modifications et les tests restent sur la branche isolée. GitHub Actions contrôle le code hors ligne ; les navigations Chromium authentifiées doivent être **ciblées**, notamment après la publication autorisée et non à chaque push. Toujours distinguer code testé, site publié, et affichage réellement vérifié sur Tim et Parent.

**Point restant non simulable avec les données seules :** créer les nouvelles explications et réponses exactes pour les vrais ZIP Termux, puis publier avec autorisation et constater la lecture privée de Tim. Ne pas déclarer le classeur prêt sur la seule base des tests de format.



## Règle non négociable : devoirs scolaires à rendre et entraînements

- **Devoir scolaire réellement donné par l'ENT** : respecter l'énoncé exact et la provenance du professeur. S'il est converti en questionnaire noté, il porte `kind: school`, `category: school`, `entHomeworkOriginal: true`, `linkedHomework` et `homeworkDue`. Sans origine ou date vérifiée, l'import le refuse. Aucun XP.
- Tim voit **sa note immédiatement après validation** mais ne voit aucune bonne réponse, correction ou explication avant la fin de la date limite du devoir. Le corrigé peut devenir accessible **à partir du lendemain du jour d'échéance**, selon la date Europe/Paris. Un devoir sans date vérifiable ne doit pas libérer un corrigé automatiquement.
- **Entraînements dans les leçons, Bonus devoirs et défis** : une seule tentative, correction automatique immédiate lorsque possible et XP selon leur barème propre. Un entraînement hérité qui a historiquement `category: school` ne devient pas un devoir à corrigé différé.
- La règle est vérifiée **dans le traitement des notes, dans la lecture différée du corrigé, dans l'import des lots et dans l'écran élève** ; ne pas conclure sur une simple vérification de l'interface.
- Aucune règle de report de correction ne modifie rétroactivement les copies, notes ou XP de Tim. Les vérifications de cette nouvelle règle ont été exécutées sur données fictives ; le site publié et les deux comptes n'ont pas encore été vérifiés sur ce nouveau parcours.


## Collecte sélective sept matières — prototype branché sur V4.1 (19 novembre 2026)

**Fichier préparé :** `tools/ent_tim_nouveautes_7_matieres.py`. Copie téléchargeable : `ent_tim_nouveautes_7_matieres.py` dans le dossier bibliothèque `/Suivi scolaire Tim 3D/` et dans la conversation de création. **Non encore exécuté sur Android ni validé contre les API vivantes pour les sept matières.**

Il réutilise **strictement** les modules déjà éprouvés du collecteur direct V4.1 : V3.7 (session EduConnect), V3.8 (URL et nom sécurisé) et V3.9 (pièces jointes). Le parent télécharge le `.py` dans Android puis exécute :

```bash
python ~/storage/downloads/ent_tim_nouveautes_7_matieres.py
```

Sans option : sept matières, période depuis la dernière collecte générale réussie avec au moins sept jours de recouvrement (premier lancement : sept derniers jours) et agenda jusqu'à J+21 pour retrouver les devoirs à venir. Une matière précise ou une autre date de départ se sélectionne avec `--matiere` ou `--depuis AAAA-MM-JJ` ; la période de retour est bornée à 35 jours, sans réinterroger toute l'année.

L'archive unique datée `ENT-Tim-nouveautes-AAAAMMJJ_HHMMSS.zip` contient les **originaux** des cours, les devoirs liés ou annoncés, le calendrier, l'index des pièces et leurs octets lorsque le téléchargement réussit, ainsi qu'un rapport d'erreurs. Les erreurs et fichiers dépassant les 4 Mo de la capacité d'import Parent bloquent le statut « collecte complète » et n'avancent pas le curseur. Une exécution filtrée par matière ne fait pas avancer le curseur commun. Aucun ZIP ancien ni copie de Tim n'est modifié.

**Vérifié localement** : compilation Python, détection des sept matières, dates et fenêtres, et test simulé agenda → deux types de contenu → un ZIP. **Non vérifié** : authentification réelle Android, disponibilité de tous les champs API, pièces sur serveur du collège, absence d'items manquants dans une collecte vivante et publication/affichage sur Tim ou Parent. Le serveur de l'ENT ne se contacte que lors de l'exécution volontaire dans Termux. Les ZIP doivent toujours être renvoyés à ChatGPT pour création et vérification pédagogique ; aucune génération automatique de corrigés n'est prétendue.

**Autre correction sur la même branche** : le pipeline prévoit désormais les trois défis du lundi lors d'une collecte du vendredi ou du week-end. Le diagnostic Firebase du compte Parent ne tente plus une écriture `attempts/diagnostic_interdit` sous prétexte de tester les permissions ; il est désormais intégralement en lecture seule.


## Moteur de génération pédagogique automatique (branche de travail, 19/11/2026)

**Programme interne : tools/tim_ent_autogenerate.py.** Prolonge le moteur
déjà existant tools/tim_ent_lot.py : ZIP reçu → collect → rédaction IA des BIS,
« Je n'ai pas compris », exemples guidés, entraînements, Bonus devoirs et
défis → relecture indépendante IA → validate → assemble → ZIP privé
prêt pour contrôle Parent. Aucun nouvel outil ENT, aucune commande Termux
à demander pour cette étape.

- Sources : texte officiel conservé ; pièce PDF jointe au cours d'origine.
  Extraction des PDF natifs textuels seulement, avec correspondance exacte
  par identifiant ENT. Un scan, un schéma/image ou un PDF incertain bloque
  le lot, et la transcription n'est jamais appelée « texte du professeur ».
- 10 questions par entraînement / Bonus devoirs / défi quotidien ; 20 par
  défi de samedi et dimanche. Devoirs à échéance future, identifiants stables.
- Les matières peuvent être mélangées avec un catalogue privé de leçons
  déjà vérifiées. Sans seconde matière fiable, le défi mixte est bloqué.
- Avec --existing, réemploi des fiches déjà publiées et blocage des conflits,
  sans toucher aux copies, tentatives ni XP de Tim.
- Second appel IA de vérification pour chaque fiche et série ; le validateur
  existant contrôle en plus rattachements, dates, barèmes et complétude.
  La relecture pédagogique humaine reste nécessaire avant publication.

**Dépendance technique non encore vérifiée en réel :** le programme a besoin
d'une clé API OPENAI_API_KEY, distincte de l'abonnement ChatGPT, et de
--ai-consent pour envoyer le texte des cours à l'API. Les appels peuvent être
facturés. Ne transmettre jamais de mot de passe EduConnect, de jeton de
session ni de ZIP privé au dépôt GitHub public. En l'absence de clé ou
d'accord, le programme refuse de se prétendre automatisé.

Exécution INTERNE après réception du ZIP :
- python tools/tim_ent_autogenerate.py CHEMIN_ZIP --out DOSSIER_PRIVE_VIDE --ai-consent
- Options privées facultatives : --previous ETAT_CONFIRME,
  --existing CATALOGUE_CONTENUS_SANS_COPIES, --catalog COURS_HISTORIQUES_VERIFIES.

**État de preuve :** tests sur ZIP fictif avec faux modèle IA, sans appel
réseau, vérifiés via le workflow test-ent-lot.yml. Aucun ZIP vivant de Tim
traité avec une vraie clé API, aucun import Parent, aucun déploiement
Cloudflare et aucune mutation Firestore. Ne pas dire « entièrement
automatisé et opérationnel » avant la validation du vrai circuit.

## Règle supplémentaire explicitement demandée le 19 novembre : reprendre le devoir scolaire

La règle précédente « tentative unique » ne s'applique plus aux **devoirs scolaires originaux ENT** (kind=school) déjà notés **avant ou le jour de leur échéance**. Cette modification découle d'une nouvelle consigne explicite du Parent et ne concerne ni les entraînements, ni les Bonus devoirs, ni les défis.

- Tim valide le devoir, obtient immédiatement sa note sur 10, sans voir les bonnes réponses ou la correction avant le lendemain de la date limite de rendu (Europe/Paris).
- S'il n'a pas 10/10, il peut cliquer sur « Refaire ce devoir pour améliorer ma note » et répondre aux mêmes questions à nouveau, avant ou le jour de l'échéance. Une nouvelle note est calculée **sans dévoiler la correction**. La reprise cesse au 10/10 ou après l'échéance.
- Toute tentative est une **nouvelle copie immuable** sous schoolHomeworkRetakes ; la copie initiale dans attempts/privateAttempts reste intacte. L'historique montre les notes successives et la meilleure note. Aucune reprise ne modifie xpState ou n'attribue de XP (0 XP pour le devoir scolaire).
- Le serveur authentifie Tim, vérifie la catégorie « school » et la date à chaque validation ; la réponse API ne contient ni clé de correction, ni explication. Le compte Parent consulte les notes par l'API de statut, sans envoyer une copie à la place de Tim.
- Les Bonus devoirs (homeworkBonus:true), exercices de leçon et défis **conservent** leur politique propre. Un devoir ENT qui n'est qu'une consigne « apprendre la leçon » ne doit jamais être présenté comme un questionnaire original du professeur : seules les questions vraiment accessibles peuvent être reproduites comme devoir scolaire original.
- Code : worker/school-homework-retry.mjs, API retryTimSchoolHomework / getTimSchoolHomeworkRetakes, pont boot.js et interface app.js. Tests : worker/test/school-homework-retry.test.mjs. Les tests utilisent exclusivement un Firestore fictif.

**État :** codé et testé hors ligne sur la branche, **non publié et non contrôlé sur le compte réel de Tim**. Changement de publication et de données réelles interdit sans autorisation explicite du Parent.

## Diagnostic Firestore compte Tim — 19 novembre 2026

**Preuve réelle (Chromium/Playwright GitHub Actions, run 44477517147)** : les deux connexions Tim/Parent sont authentifiées sur PC et téléphone. Le serveur privé a renvoyé HTTP 503 / `firestore-limit-429` sur `getTimCourseContent`. Ancienne version publiée : le compte Tim se rabattait sur le catalogue Invité, avec 71 leçons et 5 exercices, tandis que l'inspection Parent affichait 105 leçons et 34 exercices. Une erreur JavaScript `TypeError ... map` a aussi été détectée sur la session Tim dégradée. Ces chiffres ne prouvent aucun déficit permanent des cours Tim : ils proviennent de deux chemins de chargement différents.

**Corrections préparées sur la branche de travail** :
1. `worker/tim-course-cache.mjs` et `worker/server.mjs` : les réponses de cours privés **complètes et filtrées côté serveur** sont conservées dans un cache Cloudflare interne de courte durée (90 secondes), après authentification Tim, afin de diminuer les lectures Firestore répétées. Aucune note, correction, copie ni XP n'est ajoutée à ce cache. Un cache vide ne résout pas un quota 429 persistant.
2. Toute erreur de lecture de liste de compléments provoque `student-course-incomplete` ; jamais une fausse liste de zéro leçon ou zéro exercice complémentaire.
3. `boot.js` : suppression du remplacement automatique par `TIM_GUEST_DATA` pour la session Tim. Le compte n'affiche pas de contenu partiel comme s'il était complet. Il propose un message accessible et un bouton de réessai manuel, sans validation de copie.
4. `worker/server.mjs` : suppression d'une double lecture des mêmes corrections historiques, sans changer les copies ni les règles.
5. `app.js`, `index.html` : échéances à venir placées avant le Bonus devoirs sur l'accueil, grand visuel Bonus compact sur petit écran, menu inférieur resserré ; aucune modification de barème XP ni des données enregistrées.

**Tests** : `.github/workflows/test-ent-lot.yml`, nouveaux tests `worker/test/tim-course-cache.test.mjs`, `worker/test/firestore-read-corrections.test.mjs`, `tools/test/tim-private-course-availability.test.mjs`, ainsi que le test révisé `worker/test/course-fallback.test.mjs`. Tests synthétiques et contrôles hors ligne GitHub réussis le 19/11.

**Limites importantes** :
- Les changements ne sont ni publiés sur `main` ni déployés sur Cloudflare. L'inspection des comptes avant cette correction ne prouve pas le résultat après publication.
- Les quotas/limites HTTP 429 de Google Firestore ne sont pas contournés et peuvent empêcher la **première** lecture complète à froid, même avec le cache. Une action sur la capacité/quota Google peut être nécessaire si la limitation persiste. Ne jamais prétendre que ce problème externe est définitivement résolu sans nouvelle inspection authentifiée après déploiement autorisé.
- Ne jamais tester en validant un exercice sur le compte Tim ; poursuivre les contrôles navigateur en lecture seule après autorisation de publication. Ne pas modifier `main` sans instruction expresse.

## Ouverture sécurisée des comptes et quotas Firestore — procédure actualisée du 19/11/2026

**Le bon chemin est fixé, sans essayer plusieurs méthodes** :
- **Parent** : authentification Firebase avec `TIM_PARENT_EMAIL` et `TIM_PARENT_PASSWORD`, puis lecture de `content/main` par Firebase Web SDK et consultation de l'espace Parent. Aucun mot de passe n'est copié dans ChatGPT.
- **Tim** : authentification Firebase avec `TIM_STUDENT_EMAIL` et `TIM_STUDENT_PASSWORD`, puis demande privée `getTimCourseContent` à `/api/tim` (Cloudflare) avec le jeton signé, puis chargement des données élèves filtrées par le serveur. **Ne jamais contourner ce parcours** en utilisant le compte Parent, le mode Invité ou des identifiants en clair pour Tim.
- **Échec Tim** : distinguer le formulaire refusé (`Connexion refusée`) du message `#tim-course-unavailable` après connexion. Dans le second cas, enregistrer le statut de `getTimCourseContent` (`student-course-incomplete`, `firestore-limit-429`, etc.), SANS dévoiler jeton, contenu ou mots de passe. Ne jamais annoncer « identifiants faux » ou « connecté et complet » sans preuve. Une seule ouverture par compte en phase de limitation.
- **Quota avant navigateur** : `outils/diagnostiquer-quota-firestore.cjs` emploie **exclusivement** le secret GitHub `FIREBASE_SERVICE_ACCOUNT` et des appels Google Cloud en **lecture seule**. Il tente Cloud Monitoring (`firestore.googleapis.com/document/read_count`) depuis le minuit Pacifique, Service Usage API (`consumerQuotaMetrics`) et **au plus deux sondes** Firestore sans lire de document scolaire. L'estimation de lectures n'est **pas** le solde officiel : 50 000 lectures/jour n'est que le seuil gratuit documentaire, qui ne prouve ni le forfait actif ni la cause exacte d'un HTTP 429.
- **Droits insuffisants ou absence de métriques** : présenter explicitement `IAM indisponible`, `API non autorisée` ou `métrique non disponible`, et non « 0 lecture » ou « quota restant 50 000 ». Ne pas activer de facturation ni ajouter des autorisations automatiquement.
- **Automatisation** : inspection existante `.github/workflows/inspection-comptes-eleve-parent.yml` avec Chromium/Playwright, enrichie du précontrôle quota. Diagnostic ciblé `.github/workflows/diagnostic-quota-connexion-tim.yml` pour une mesure unique sur mobile Parent/Tim, avec rapport et captures masquées. Lancer manuellement pour l'audit normal ; un déclenchement exceptionnel peut être fait sur la branche de travail avec un message explicite, jamais en boucle.
- **Après un ZIP ENT** : traiter les nouveautés, valider pédagogie et PDF, puis contrôle du quota/accès **avant une éventuelle publication autorisée**. Ne pas recopier ou re-noter les exercices, copies ou XP pour contrôler. Ne pas publier si la lecture privée de Tim reste indisponible.

**État à distinguer** : procédure codée / test hors ligne / métriques Google réellement retournées / connexion Tim chargée / connexion Parent chargée / version publiée. Aucune étape n'est déclarée accomplie uniquement parce que GitHub indique un test de syntaxe réussi.

### Résultat du contrôle réel du 19/11/2026 à 09 h 31 (Europe/Paris)

- GitHub Actions `44488280609` : **Tim authentifié sur téléphone**, 105 leçons, 34 exercices, 7/7 matières accessibles, parcours accueil/matières/devoirs/exercices réussi, 0 mode Invité, 0 erreur JavaScript et **0 écriture**.
- Même contrôle : **Parent authentifié sur téléphone**, 105 leçons, 34 exercices, 7/7 matières, accès espace Parent, 0 erreur JavaScript et 0 écriture.
- **Quota restant non mesuré** : le runner GitHub a reçu une chaîne **vide** pour `FIREBASE_SERVICE_ACCOUNT` (visible dans le journal sous la forme `FIREBASE_SERVICE_ACCOUNT:` sans valeur), bien que les quatre secrets de connexion Tim/Parent soient disponibles. Impossible d'obtenir les valeurs Cloud Monitoring ou Service Usage ; ne jamais annoncer que la limite journalière n'est pas atteinte, ni que le HTTP 429 a définitivement disparu.
- Pour connaître la consommation réelle : accès propriétaire à Firebase Console, projet `classeur-ba3e7`, **Firestore Database → Utilisation** (tableau de bord officiel), ou à Cloud Monitoring avec droit `monitoring.timeSeries.list`. Ne pas envoyer la clé de service ni la coller dans la conversation. Si une clé de service est un jour enregistrée dans les secrets GitHub par son propriétaire autorisé, le programme sait tenter la lecture automatiquement à la prochaine inspection.
- Nouvelles commandes d'audit autorisées : `node outils/diagnostiquer-quota-firestore.cjs` (quotas et deux sondes maximum en lecture seule) et `node outils/inspecter-comptes-lecture-seule.cjs` (lecture seule). Le workflow existant les enchaîne ; le mode réduit `TIM_DIAGNOSTIC_MINIMAL=1` ne se connecte qu'une fois par compte sur téléphone en cas de dépannage.
- **État** : code et parcours automatisé testés sur branche, connexions de production effectivement réussies, **mesure des quotas indisponible faute de secret Google Cloud dans GitHub**. Les changements de procédure/diagnostic de la branche de travail ne sont pas publiés sur `main` ; pas de modification de copies, XP, résultats ou données Firebase.

## Recette pédagogique obligatoire à chaque vrai ZIP ENT (demande du Parent, 19/11/2026)

**Une seule chaîne** : ZIP Termux reçu → contrôle des nouveautés par matière et identifiant ENT → conservation de chaque original et PDF → cours ENT → BIS → aide « Je n'ai pas compris » → exemple guidé → exercices de leçon → travaux originaux du professeur disponibles → bonus des devoirs pour demain et toutes les échéances futures → entraînements quotidiens → programmation des 3 défis × 10 questions (lundi–vendredi), défi samedi ≥20, défi dimanche ≥20 → corrections et XP contrôlés → lot à importer après autorisation → contrôle réel Tim/Parent en lecture seule.

**Exigences matière par matière** :
- **Espagnol et Anglais** : conserver la question dans la langue d'origine ; traduction FR de **la consigne uniquement**, révélée par « Traduire en français » ; « Écouter » dans la bonne langue (`es-ES`, `en-GB`), sans solution audible ; leçons BIS avec lecture normale et lente quand la source fournit des phrases authentiques. L'absence de traduction bloque un nouvel exercice importé. La synthèse vocale dépend du navigateur/téléphone ; vérifier le rendu mobile et ne pas annoncer « audio opérationnel » sur toutes les questions sans test.
- **Mathématiques, Physique-chimie, SVT** : exercices et corrigés avec raisonnement, unités et phrase-réponse si pertinent ; quand un schéma est nécessaire, fournir une **figure source-vérifiée et légendée**. Les questions importées peuvent porter `diagramSvg` et `diagramAlt`, contrôlés dans `tim-ent-batch-import.js` et le validateur Python ; le même diagramme est présenté avant la réponse et dans la correction. Le code vérifie le format et la sécurité, pas la justesse des données, de la figure ou des opérations : **vérification pédagogique explicite obligatoire**. Si la figure manque ou est fausse, bloquer la publication du problème, ne pas inventer des mesures.
- **Histoire-Géographie, Français** : supports ENT originaux, aide simplifiée, consignes et corrections écrites précises ; les documents de manuel manquants restent signalés, non recréés sous le nom du professeur.
- **Devoir scolaire exact** : uniquement un exercice dont le contenu a effectivement été transmis dans l'ENT (ne jamais appeler « devoir original » une révision inventée). Note immédiate, 0 XP, correction différée jusqu'au lendemain de l'échéance. **Nouvelle décision du Parent : reprise possible après note avant échéance sans dévoiler la réponse** ; code/test sur la branche de travail, **pas encore publié**, et aucune copie historique écrasée.
- **Bonus devoirs distincts** : de 1 à 3 séries de 10 questions pour les devoirs du lendemain selon la charge, et pour les échéances futures des exercices spécifiques liés par identifiant et échéance ; XP 7–10 = +1, 5–6 = +0,5, 0–4 = 0, sans plafond.
- **Défis** : vérifier mélange effectif et rotation des matières, une seule tentative, dates et identifiants stables ; ne pas modifier les défis passés ou commencés. Correction expliquée et barème conforme aux références : quotidien, bonus du jour, samedi, dimanche sont différents. Un lot source à matière unique ne permet pas de prétendre que les défis sont mélangés ; utiliser seulement d'autres cours historiques effectivement vérifiés.
- **Avant publication** : dix questions/corrections par exercice ordinaire (≥20 le week-end), liens PDF actifs, traduction/audio par matière, schémas à données vérifiées, test du correcteur, dates des devoirs, absence de doublons, XP, aperçu Parent, navigation Tim/Parent sur téléphone et PC. Aucune tentative Tim utilisée pour les tests, aucune mutation de notes/copies/XP.

**Véracité des états** : l'existence de ce cahier des charges et des tests sur ZIP fictifs ne signifie pas qu'une collecte `ent_tim_unique.py` a été faite sur Android, qu'un vrai ZIP a été entièrement transformé, ni que les nouvelles figures/audios ont été vérifiés sur le site réel. Le moteur `tim_ent_autogenerate.py` a des hooks IA, mais son appel API avec les documents ENT exige un choix explicite et un jeton séparé ; **l'assistant peut aussi rédiger et relire le lot à partir des ZIP que le Parent lui transmet dans le chat**, sans promettre un agent IA automatique permanent. Ne pas demander une « seconde IA » au Parent. Aucune publication implicite.


## Entraînements libres sans calendrier — décision du Parent, 19/11/2026

- Tous les exercices créés comme **entraînements libres** (dont les défis bonus `kind:'bonus-day'` et les entraînements `kind:'training'`) sont accessibles **simultanément dès leur publication**, sans jour de déblocage, sans rotation forcée et sans expiration. Les dates figurant éventuellement dans un identifiant historique ne conditionnent pas l'ouverture.
- Après une tentative de Tim, garder la copie, la note, les XP et les corrections consultables. **Une seule tentative par identifiant** ; ne pas réinitialiser l'exercice pour le rejouer. Si Tim a terminé les séries, créer de nouvelles séries avec de nouveaux identifiants, en conservant les anciennes intactes.
- Ne pas confondre cette règle avec les **échéances réelles des devoirs ENT** et les missions nommées **défi du jour/samedi/dimanche**, qui ont leurs propres règles de calendrier et barèmes. Les Bonus devoirs restent disponibles à l'avance pour préparer une échéance : `homeworkDue` est la date du devoir, pas un verrouillage de l'entraînement.
- Vérifier que `bonus-missions.js` n'impose aucun filtrage `period` aux bonus ; `tim-ent-batch-import.js` accepte ces défis bonus libres sans exiger de période. Contrôle automatique dans `tools/test/tim-ent-batch-validation.test.cjs`.



## Mise à jour pédagogique — 30 novembre 2026 (branche de travail)

- Les nouveaux cours ENT et BIS sont regroupés par matière et identifiant de séance, dans les cinq rubriques validées. Le cours original et les ajouts pédagogiques restent distincts.
- Les leçons BIS disposent de méthodes pas à pas, d’exemples guidés et d’une lecture vocale facultative en français ; treize thèmes disposent d’aides spécifiques à la place des étapes génériques. Cinq thèmes d’anglais et d’espagnol proposent des exemples prononcés et traduits. La synthèse vocale requiert une voix locale de l’appareil ; aucun document privé n’est transmis à un service vocal distant par cette nouvelle fonction. Les boutons de lecture permettent la vitesse normale, lente et l’arrêt.
- Les schémas de Thalès croisé, le placement des mesures de triangles et la coexistence des figures explicites et génériques ont été corrigés dans le code de travail. Ne pas modifier les anciennes banques, notes, XP ni copies pour ces changements d’interface.
- Tests de la révision d97a194a6da53a26e55182995294cb9986402e36 : pipeline hors ligne GitHub Actions 46325334661 réussi, 128 tests de correction/barème, géométrie mobile et ordinateur, commandes de lecture vocale avec voix simulée, rubriques et lecteur PDF simulé. L’écoute réelle sur Android et le contrôle du code publié restent à vérifier. Les anciens parcours spécialisés ne sont pas tous uniformisés. Ne pas assimiler ces tests à une publication ni à un audit exhaustif des contenus.

## Validation du 30 novembre 2026 — corrections pédagogiques complémentaires

- Production, contrôle authentifié 46325840485 : 15/15 nouvelles BIS côté Élève (commandes audio, méthodes, exemples, onglets), 5/5 aides de prononciation des leçons de langue, 42 rendus de pages PDF sans erreur ; échantillon Parent 6/6 BIS. Les commandes audio visibles ne prouvent pas l’écoute physique sur Android.
- Branche de travail, révision c9c3c1a0bb95b107bfe4317eebe52e85ff573df6, pipeline 46326578206 réussi : 138 tests de correction/barème, ateliers de rédaction libres associés aux 15 titres de BIS testés sur téléphone et ordinateur, schéma de réaction contrôlé (4 H et 2 O de chaque côté). La comparaison des nombres du lot ENT conserve les décimales : 0,5, 0.5, 1/2 sont équivalents ; 05 et 5 ne le sont pas. Aucun recalcul d'ancienne copie.
- Les reformulations d’énoncés utilisent des correspondances exactes, sans déplacement des choix. Les ateliers ne sont pas notés, ne stockent pas les réponses et ne génèrent pas d’XP. Les tests des titres simulés ne prouvent pas le rattachement exhaustif des ateliers dans le compte réel après publication.
- Ne pas confondre validation automatisée avec relecture exhaustive des 161 leçons et des banques historiques. Corrections complémentaires non publiées à cette date.

## Relecture historique — 30 novembre 2026

- Géométrie : révision `daba9ebfdc4bace9a1edfe853bf53cf9b846c696` transférée sur main ; pipeline de branche 46331038053 et pipeline main 46331378385 réussis. Triangles rectangles non nommés, longueurs, diagonales et segments inversés testés sur mobile et bureau. L'inspection authentifiée de cette révision n'est pas attestée (contrôle de code seulement).
- Anglais : révision `665c651a9399660a85f975e836846383063284a5`, pipeline 46331435914 réussi, 140 tests dont le contrôle des 120 questions historiques et des variantes grammaticales. Les choix et indices de QCM restent inchangés ; aucune ancienne copie n'est recalculée. Nouvelle révision encore sur branche de travail.
- La relecture sémantique exhaustive de toutes les banques et l'écoute audio physique ne sont pas démontrées par ces tests.

## Relecture historique — suite du 30 novembre 2026

- Anglais et explications de choix des théorèmes : révision b1072af3f8b1dbc12ddc8d55f9edb027befa59cd publiée sur main. Tests de branche 46331569778 et de main 46332321939/46332321936 réussis. Ce contrôle ne suffit pas à prouver l'affichage effectif de chaque nouvelle correction côté Élève.
- SVT : relecture des 160 questions de la banque historique. Sources inspectées : svt-pack.js, séance ENT du 03/11 (23,72 et 10,96 G/L) et relevé du devoir 10099~215318 (B : augmentation nette jour 6, 100 jour 10, 10 jour 22 ; T : environ 45 jour 14, 35 jour 22). Les tableaux montrent les valeurs présentes sans inventer les valeurs absentes. Ce sont des relevés de la synthèse conservée, et non une reproduction certifiée du graphique original. Corrections des réponses libres, dont G/L distinct de g/L, testées par 46332521238 sur a1eba19c985edfb48bb8a5658097fbdbb1f7523a.
- Deux schémas pédagogiques fictifs de SVT (repère gradué et antibiogramme) ajoutés dans c352365ba8feb96d29dc048afeac21a9d040b6b0 ; contrôle Chromium 46332595214 réussi : 141 tests, relevés lisibles et schémas validés à 390 et 1280 pixels. Modifications SVT conservées sur branche de travail, non publiées. Ne pas présenter ces schémas comme les documents originaux de Mme Vidon. Pas de recalcul historique. Les autres banques restent à relire intégralement.

## Relecture historique physique-chimie — 30 novembre 2026

- Banque BIS historique `worker/physics-quiz-01.mjs` à `07.mjs` : 210 questions (21 questionnaires de 10), relecture des énoncés, réponses et explications. Onze QCM précisés (symboles chimiques, tests d’ions, observation et interprétation, conservation des atomes et des charges). Les indices de bonne réponse restent identiques ; pas de recalcul des copies historiques.
- `physique-chimie-exercices.js` : modèles de composition pour cinq formules explicites (H₂O, CO₂, CH₄, NH₃, O₂). Aide dans les QCM de comptage ; correction des réponses écrites avec illustration lorsqu’elle est applicable. Aucun coefficient à trouver ni formule inconnue n’est dévoilé ; pas de structure supposée pour C₂H₆O. Les dessins sont simplifiés et distincts des documents du professeur.
- Révisions 0f226eb8015db339dc0a59f4583dc92e4b6dbcd4 et 4f20ad3e5597f518dfacca1bc8d5b6c336bff710, pipelines 46348322742 et 46348435577 réussis : 142 tests de correction/barèmes, cinq compositions vérifiées (nombre de molécules et d’atomes) à 390 et 1280 pixels, tests des dix graphiques de coordonnées maintenus. Corrections sur branche de travail, non publiées. La concordance intégrale avec chaque document original ENT et l’ensemble des banques des autres matières n’est pas démontrée. Aucun accès en écriture aux comptes ni modification des notes ou XP.
