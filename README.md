# NUTRI-MIND (Muscle IA) — maquette React

[![CI](https://github.com/yanimohellebi26/muscule_ia/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/muscule_ia/actions/workflows/ci.yml)

Maquette front-end (React) d'une application de nutrition et d'entraînement pour étudiants qui font de la musculation avec un petit budget.

## État réel du projet

Ce dépôt contient **l'interface de départ** de l'application, pas l'application complète.

| Élément | État |
|---|---|
| Page d'accueil (`/`) | Faite : bandeau d'accroche, champs identifiant et mot de passe, trois cartes de fonctionnalités |
| Page d'inscription (`/signup`) | Faite : formulaire de profil (âge, taille, poids, sexe, objectif, niveau, allergies, repas par jour, budget hebdomadaire, matériel, séances par semaine) |
| Formulaires | Non reliés : aucun état React, aucun envoi, aucun stockage, aucun backend |
| Intelligence artificielle | **Aucune.** Le code ne fait aucun appel réseau et n'utilise aucun modèle ni aucune API d'IA ; le mot « IA » ne figure que dans les textes de l'interface |
| Calcul des macros, menus, liste de courses, suivi | Non implémentés |
| Pages `Dashboard`, `MealPlannerPage`, `RecipeLibrary`, `ShoppingListPage`, `ProgressTracking`, `Login`, `Profile`, `Settings`, `About`, `Contact` et composants `Header`, `Footer`, `MealPlanner`, `ShoppingList` | Fichiers vides, créés pour la structure prévue, non branchés au routeur |
| Liens `/login`, `/meal-planning`, `/workouts`, `/budget-tracking` | Pas de route correspondante : ils mènent à une page vide |

`npm ci && npm run build` passe (vérifié le 2026-12-11, Node 22, sans avertissement en mode `CI=true`).

## Parcours dans l'interface

En vert, ce qui est construit ; en rouge pointillé, les liens et boutons qui ne mènent encore à rien.

```mermaid
flowchart LR
  U([Visiteur]) --> H["/ : accueil<br/>Home.js"]
  H -->|"lien S'inscrire"| S["/signup : formulaire de profil<br/>SignUp.js"]
  H -.->|"bouton Se connecter"| N1["sans action"]
  H -.->|"carte Repas"| R1["/meal-planning"]
  H -.->|"carte Entraînements"| R2["/workouts"]
  H -.->|"carte Suivi"| R3["/budget-tracking"]
  S -.->|"lien Se connecter"| R4["/login"]
  S -.->|"bouton Créer mon profil"| N2["sans action"]
  R1 -.-> V["aucune route : page vide"]
  R2 -.-> V
  R3 -.-> V
  R4 -.-> V

  classDef done fill:#d4edda,stroke:#2e7d32,color:#1b1b1b
  classDef missing fill:#fdecea,stroke:#c62828,stroke-dasharray:4 3,color:#1b1b1b
  class H,S done
  class N1,N2,R1,R2,R3,R4,V missing
```

## Structure

```
src/
├── App.js                         # Routeur : "/" (Home) et "/signup" (SignUp)
├── pages/
│   ├── Home/Home.js, Home.css     # Page d'accueil
│   ├── SignUp/SignUp.js, .css     # Formulaire de profil
│   └── …                          # Autres pages : fichiers vides
├── components/                    # Header, Footer, MealPlanner, ShoppingList : fichiers vides
└── assets/images/                 # Illustrations de la page d'accueil
```

## Lancer l'application

```bash
npm ci
npm start
```

Ouvre sur [http://localhost:3000](http://localhost:3000)

## Tests et intégration continue

```bash
npm run lint                            # ESLint (config react-app), zéro avertissement toléré
CI=true npm test -- --watchAll=false    # tests Jest
CI=true npm run build                   # build de production, avertissements traités comme erreurs
```

Le workflow GitHub Actions `.github/workflows/ci.yml` enchaîne ces trois étapes sur Node 22 à chaque push sur `master` ou `portfolio-upgrade` et à chaque pull request.

Deux tests (`src/App.test.js`, Jest + Testing Library) : la page d'accueil affiche son titre et ses trois cartes, et le lien « S'inscrire » ouvre le formulaire de profil. Le bloc `jest.moduleNameMapper` de `package.json` et le polyfill `TextEncoder` de `src/setupTests.js` permettent au Jest 27 de Create React App de charger React Router 7.

## Déploiement

Pas encore déployé. `vercel.json` prépare un déploiement statique sur Vercel : build `npm run build`, dossier `build/`, et renvoi de toutes les routes vers `index.html` pour qu'une URL comme `/signup` fonctionne aussi en accès direct.

## Données

- **Valeurs nutritionnelles** : [table Ciqual 2025](https://entrepot.recherche.data.gouv.fr/dataset.xhtml?persistentId=doi:10.57745/RDMHWY) de l'Anses (doi:10.57745/RDMHWY, publiée le 19 novembre 2025, fichier `Table Ciqual 2025_FR_2025_11_03.xlsx`), sous [Licence Ouverte Etalab 2.0](https://spdx.org/licenses/etalab-2.0.html). Les 55 aliments de `src/data/aliments.json` portent leur code Ciqual ; `scripts/ciqual.py extraire` relit la table et réécrit leurs valeurs pour 100 g (énergie, protéines, glucides, lipides, fibres), qui ne sont jamais saisies à la main.
- **Prix** : 12 prix viennent des [prix moyens de vente au détail de l'INSEE](https://bdm.insee.fr/series/sdmx/data/IPC-PM-2015) (métropole, novembre 2026 ; `scripts/prix_insee.py` les relit). L'INSEE ne publie pas de prix moyen pour le riz, les pâtes, les œufs ou le lait : les 43 autres prix sont des **estimations non vérifiées** d'un produit premier prix, datées de décembre 2026, et l'application les affiche comme telles.
- Les prix INSEE des fruits et légumes sont au kilo acheté ; une part comestible approximative (65 % pour la banane, 90 % pour la carotte…) les ramène au poids réellement mangé.
- Les allergènes sont indicatifs (huit familles) : vérifier l'étiquette du produit acheté.

## Technologies

`React 19` · `React Router 7` · `Create React App` · CSS (une feuille par page)

## Ce que l'application devait faire (non implémenté)

Le formulaire d'inscription recueille déjà les données nécessaires. Les étapes prévues, qui restent à écrire :

1. calculer la dépense énergétique et les macros cibles à partir du profil et de l'objectif (prise de masse, perte de poids, maintien) ;
2. composer un menu hebdomadaire qui respecte ces cibles et le budget indiqué ;
3. en déduire la liste de courses ;
4. proposer des séances adaptées au niveau et au matériel disponible ;
5. suivre poids, mesures et dépenses dans le temps.

## Licence

[MIT](LICENSE)
