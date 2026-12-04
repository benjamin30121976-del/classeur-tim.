# Le monde de Tim

## Collecte ENT-Tim

Utiliser le superviseur Android dédié en lecture seule sur l’ENT. Ne pas utiliser TinyFish ni intervenir sur France Travail. Ne pas mettre d’archives scolaires ou de secrets dans GitHub.

1. Lire les procédures privées et leurs addenda dans l’espace de travail autorisé.
2. Vérifier que la commande précédente a un rapport terminal. Mettre à jour le fichier existant `commande-ent-mobile.json` avec un identifiant unique et l’action `actualiser` ou `ping`, puis le relire.
3. Vérifier le rapport, le manifeste et le ZIP du même identifiant. Confirmer l’état `EXTRACTION_VERIFIEE`, les compteurs, le SHA-256 et l’intégrité du ZIP. Conserver le dernier export vérifié à disposition en cas d’échec ou de collecte partielle.
4. Si le rapport indique une session expirée, la réactiver localement sur Android selon la procédure. La collecte et la publication sont des opérations indépendantes.

## Maintenir le classeur

- Préparer les changements sur une branche dédiée. Toute modification en production nécessite une autorisation explicite. Préserver les données existantes, notamment les copies, les notes et les XP.
- Le serveur est dans `worker/server.mjs`. L’action `parentCourseDocument` de `POST /api/tim` gère les collections `lessons` et `exercises`. Tester la création, la lecture, la modification, la suppression et les conflits de version sur des données de test.
- Pour les droits Firestore, lancer `npm ci` puis `npm run test:rules`. Compléter par les parcours Playwright concernés avec les comptes Tim, Parent et Invité. Vérifier les réponses réseau de l’invité pour confirmer l’absence de corrigés et de données personnelles. Le mode de test Parent ne doit écrire aucune tentative ni XP pour Tim.
- Mesurer les lectures Firestore du catalogue et vérifier l’affichage du dernier catalogue publié lors d’une panne de collecte. Rejouer un export ENT en environnement isolé pour vérifier la déduplication et la prise en compte des modifications.

## PDF visibles en visite

Les PDF pédagogiques sont visibles en mode Invité par défaut, y compris les PDF déjà rattachés à des leçons ou exercices. Vérifier avant l’ajout que chaque PDF est adapté à la visite. Les documents du cours L05, qui accueille la copie personnelle de Tim, sont réservés aux comptes familiaux. Le Parent peut utiliser « Retirer de la visite » pour exclure un document. Tester l’ouverture en visite et vérifier qu’un PDF exclu, incomplet ou corrompu reste inaccessible. Tim et le Parent lisent les fichiers via Firestore.
