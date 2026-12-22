# NUTRI-MIND (Muscle IA)

**Démo : [muscule-ia.vercel.app](https://muscule-ia.vercel.app)** (bouton « Voir un exemple », sans compte)

[![CI](https://github.com/yanimohellebi26/muscule_ia/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/muscule_ia/actions/workflows/ci.yml)

Application web pour les étudiants qui font de la musculation avec un petit budget. À partir d'un profil, elle calcule les besoins, compose une semaine de repas qui tient dans le budget, en tire la liste de courses et propose un programme de séances adapté au matériel.

![Semaine de repas de l'exemple, avec coût, calories et protéines](docs/captures/repas.png)

| Liste de courses | Séances |
|---|---|
| ![Liste de courses par rayon](docs/captures/courses.png) | ![Programme de trois séances sans matériel](docs/captures/seances.png) |
| **Suivi** | **Tableau de bord** |
| ![Courbe de poids et dépenses comparées au budget](docs/captures/suivi.png) | ![Cibles et détail du calcul](docs/captures/tableau.png) |

## Ce que fait l'application

| Page | Contenu |
|---|---|
| Profil | Âge, taille, poids, objectif, budget, matériel, séances, allergies. Ni nom, ni e-mail, ni mot de passe |
| Tableau de bord | Calories et macros par jour, avec chaque étape du calcul (Mifflin-St Jeor) |
| Repas | Sept jours composés parmi 30 recettes, sous le budget, sans les allergènes déclarés ; ajustement par une phrase libre |
| Recettes | Bibliothèque avec filtres ; macros et coût calculés depuis la base d'aliments |
| Courses | Ingrédients regroupés par rayon, arrondis aux paquets du commerce, total comparé au budget, impression |
| Séances | Corps entier (1 à 3 séances), haut/bas (4), push/pull/legs puis haut/bas (5), push/pull/legs deux fois (6), 45 exercices, progression sur quatre semaines |
| Suivi | Poids et dépenses par semaine, courbes, écart au budget ; les cibles suivent la dernière pesée |

Les données restent dans le `localStorage` du navigateur. En mode exemple, rien n'est écrit.

## Où est l'IA, et où elle n'est pas

Aucun chiffre affiché ne vient d'un modèle de langage : les calories, les macros et les coûts sont calculés par le code. Le modèle (Gemini 3.5 Flash-Lite, par Vertex AI) a deux rôles : traduire une demande libre en modifications structurées et rédiger une courte explication du plan.

```mermaid
flowchart LR
  D["« pas de poisson,<br/>45 € cette semaine »"] --> A["api/coach.js"]
  A -->|"clé configurée"| G["Gemini :<br/>JSON de modifications"]
  G --> V["Validation :<br/>identifiants de la base,<br/>budget cité dans la demande"]
  A -->|"503 ou panne"| R["Règles locales,<br/>sans IA"]
  V --> P["Planificateur<br/>déterministe"]
  R --> P
  P --> S["Semaine, coûts,<br/>liste de courses"]
```

- Un identifiant de recette ou d'aliment absent de la base est rejeté.
- Un budget n'est accepté que s'il figure dans la phrase de l'utilisateur et se situe entre 15 et 150 €.
- Un texte du modèle qui contient un chiffre est écarté.
- 20 requêtes par heure et par adresse IP, délai de 20 s. Le compteur est en mémoire : il vaut pour chaque instance de la fonction, pas pour l'ensemble du site.

**État de la démo en ligne :** aucune clé n'y est configurée. `/api/coach` répond 503 et les demandes passent par les règles locales (`src/lib/coach.js`), ce que l'écran indique. Les tests de la fonction utilisent un modèle simulé ; elle n'a pas encore été essayée avec le vrai modèle.

Pour l'activer, définir côté serveur `VERTEX_API_KEY` et `VERTEX_PROJECT` (facultatif : `VERTEX_LOCATION`, `GEMINI_MODEL`).

## Le planificateur

`src/lib/planificateur.js` procède en quatre temps : filtrage des recettes (allergies, exclusions), choix glouton créneau par créneau, ajustement des portions par quarts, puis échanges de repas pour revenir sous le budget et atteindre les protéines. À graine égale, la semaine est toujours la même. Si les contraintes sont incompatibles, il renvoie la meilleure semaine trouvée et dit ce qui bloque. C'est une heuristique : elle ne garantit pas la solution optimale.

Le coût d'une semaine compte les quantités mangées. La liste de courses, arrondie aux paquets entiers, coûte donc plus cher que le budget la première semaine.

## Lancer l'application

```bash
npm ci
npm start          # http://localhost:3000, sans la fonction api/ : le coach utilise les règles locales
```

## Tests

```bash
npm run lint                            # ESLint, aucun avertissement toléré
CI=true npm test -- --watchAll=false    # Jest et Testing Library
CI=true npm run build
npm run test:e2e                        # Playwright dans Chrome, ordinateur et mobile (après le build)
```

La CI GitHub Actions enchaîne ces quatre étapes. `URL=https://muscule-ia.vercel.app npm run test:e2e` rejoue les parcours sur le site en ligne.

## Structure

```
api/coach.js          fonction serveur (Vercel) ; logique dans api/_lib/coach.js
src/lib/              calculs : nutrition, planificateur, courses, séances, suivi, coach
src/data/             aliments, recettes, exercices, profil d'exemple
src/pages/            une page par dossier
src/context/          état global et sauvegarde locale
scripts/              extraction de la table Ciqual et des prix INSEE
e2e/                  parcours Playwright, serveur local, captures
```

## Données

- **Valeurs nutritionnelles** : [table Ciqual 2025](https://entrepot.recherche.data.gouv.fr/dataset.xhtml?persistentId=doi:10.57745/RDMHWY) de l'Anses (doi:10.57745/RDMHWY, publiée le 19 novembre 2025, fichier `Table Ciqual 2025_FR_2025_11_03.xlsx`), sous [Licence Ouverte Etalab 2.0](https://spdx.org/licenses/etalab-2.0.html). Les 55 aliments de `src/data/aliments.json` portent leur code Ciqual ; `scripts/ciqual.py extraire` relit la table et réécrit leurs valeurs pour 100 g (énergie, protéines, glucides, lipides, fibres), qui ne sont jamais saisies à la main.
- **Prix** : 12 prix viennent des [prix moyens de vente au détail de l'INSEE](https://bdm.insee.fr/series/sdmx/data/IPC-PM-2015) (métropole, novembre 2026 ; `scripts/prix_insee.py` les relit). L'INSEE ne publie pas de prix moyen pour le riz, les pâtes, les œufs ou le lait : les 43 autres prix sont des **estimations non vérifiées** d'un produit premier prix, datées de décembre 2026, et l'application les affiche comme telles.
- Les prix INSEE des fruits et légumes sont au kilo acheté ; une part comestible approximative (65 % pour la banane, 90 % pour la carotte…) les ramène au poids réellement mangé.
- Les allergènes sont indicatifs (huit familles) : vérifier l'étiquette du produit acheté.

## Technologies

React 19, React Router 7, Create React App, CSS sans framework, graphiques en SVG, fonction Vercel (Node.js), Jest, Playwright, GitHub Actions.

## Limites

Estimations générales, pas un avis de professionnel de santé. Pas de compte ni de synchronisation entre appareils.

## Licence

[MIT](LICENSE)
