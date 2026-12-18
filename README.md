# WarLike Experience

Une petite expérience 3D jouable dans le navigateur, construite sur le **vrai moteur d'exécution de WarLike Engine** (pas sur son éditeur). Version 0.3.0.

## Ce qui existe aujourd'hui

- Une vallée de démonstration (`showcaseValley3d` du moteur) où l'on incarne le **Voyageur**.
- Déplacement ZQSD, course (Maj), saut (Espace), vue à la troisième ou à la première personne (V).
- Un menu circulaire (B) : **Vue**, **Construire**, **Sauvegarder** et **Retour**.
- **Construire** : un inventaire pour poser un objet devant le Voyageur, le tourner de 90° ou retirer le dernier.
- **Sauvegarder** : les objets posés et la place du Voyageur sont enregistrés dans le navigateur, par monde ; on peut créer plusieurs mondes et en recharger un. L'écran d'accueil propose alors **Continuer la sauvegarde**.
- Une barre de santé reliée à l'acteur du moteur.

Le dépôt ne contient que la couche Experience (`experience/`). Le moteur, ses ressources et la page du lecteur sont récupérés à la construction, à une révision épinglée de `WarLike-Engine`.

## Construire et lancer

```sh
npm run build    # récupère WarLike-Engine à la révision épinglée et écrit dist/ (git et accès à GitHub requis)
npm start        # sert dist/ sur http://127.0.0.1:4173 avec la politique de sécurité du site
```

`dist/` pèse environ 800 Mo (plus de 9 000 fichiers, presque tout dans `assets/`, aucun au-dessus de 25 Mo) : il n'est pas versionné.

## Vérifier

```sh
npm test                       # contrat avec le moteur et politique de sécurité
node tests/browser-play.mjs    # après build + start, avec Playwright : démarre, marche, change de vue
node tests/browser-save.mjs    # construit un objet, sauvegarde, recharge la page, vérifie le retour
```

L'intégration continue lance `npm test`. Elle ne construit pas le site : la récupération du moteur est trop lourde pour chaque pull request.

## Sécurité

`npm run build` écrit `dist/_headers`. Seuls les scripts du site s'exécutent ; les deux petits scripts écrits dans la page du lecteur sont autorisés par leur empreinte, recalculée à chaque construction (`tools/policy.mjs`). Aucune requête ne part vers un autre site.

## Changer la révision du moteur

La révision est la constante `pin` de `tools/build.mjs`. Après l'avoir changée : reconstruire, relancer `node tests/browser-play.mjs`, et noter la nouvelle révision dans la pull request.

Les règles du dépôt sont dans `AGENTS.md`.
