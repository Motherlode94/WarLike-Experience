# Règles du dépôt — WarLike Experience

## Ce dépôt

Une expérience 3D jouable construite sur le moteur d'exécution de WarLike Engine. Le dépôt ne porte que la couche Experience (`experience/`) et les outils de construction (`tools/`) ; le moteur est récupéré à une révision épinglée.

## Avant de proposer un changement

```sh
npm test
npm run build && npm start      # puis, dans un autre terminal :
node tests/browser-play.mjs
node tests/browser-save.mjs
```

## Interdit ici

- Écrire une seconde simulation (déplacement, physique, caméra, sauvegarde) à côté du moteur : Experience configure les acteurs du moteur, elle ne les remplace pas. Ce qui manque se demande dans `WarLike-Engine`.
- Importer l'éditeur du moteur (`editor.js`) : seul le moteur d'exécution est utilisé, le test le vérifie.
- Copier le moteur ou ses ressources dans ce dépôt, ou committer `dist/`.
- Suivre une branche du moteur : la révision reste un commit complet épinglé dans `tools/build.mjs`, changé volontairement et vérifié en navigateur (WL-COMPAT-001).
- Activer un bouton tant que l'action n'existe pas réellement (WL-HONEST-001).
- Casser la relecture d'un monde déjà enregistré dans le navigateur (`warlike.experience.world.v1.*`) sans migration (WL-DATA-001).
- Écrire `_headers` à la main ou y mettre `'unsafe-inline'` pour les scripts : la politique vient de `tools/policy.mjs` (WL-WEB-004). Aucun appel à un autre site (WL-LOCAL-001).
- Ajouter la construction complète à l'intégration continue sans accord : elle télécharge plusieurs centaines de Mo (WL-CI-001).

## Autorisations

- Travail sur branche dédiée ; cinq pull requests ouvertes au plus (WL-PR-005).
- Ouvrir une PR, fusionner, modifier `main`, déployer ou toucher à Cloudflare : autorisation explicite du propriétaire (WL-PR-006).

## Règles communes

Ce dépôt suit la bible de production WarLike (dépôt `WarLike-Bible-`). Quand les capacités changent, le README et la version changent dans la même PR (WL-WORK-004).
