# Muscle IA — Assistant Fitness & Nutrition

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

## Technologies

`React 19` · `React Router 7` · `Create React App` · CSS (une feuille par page)

---

> Bootstrapped with Create React App — `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
