# NUTRI-MIND (Muscle IA)

> **In English.** A week of meals, the shopping list and the workouts, for a student with a weekly budget. A deterministic planner does the calculation, from a public food table and indicative prices; a language model only reads free-text requests such as "no fish this week". The interface and the requests work in English and in French. On the French test requests, 1 exclusion out of 27 was missed, against 4 for the model alone. An allergy must therefore be ticked in the profile, never only typed. [See an example week](https://muscule-ia.vercel.app).

**Démo : [muscule-ia.vercel.app](https://muscule-ia.vercel.app)** (bouton « Voir un exemple », sans compte)

[![CI](https://github.com/yanimohellebi26/muscule_ia/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/muscule_ia/actions/workflows/ci.yml)

Application web pour les étudiants qui font de la musculation avec un petit budget. À partir d'un profil, elle calcule les besoins, compose une semaine de repas calée sur le budget, en tire la liste de courses et propose un programme de séances adapté au matériel.

![Accueil : la semaine d'exemple posée sur des rayonnages, avec le prix et les protéines de chaque plat](docs/captures/semaine.png)

![Repas de la semaine : chaque journée sur une étagère, la photo de chaque plat au-dessus de son étiquette de prix](docs/captures/repas.png)

| Liste de courses | Séances |
|---|---|
| ![Liste de courses : ticket rayé au stylo, rayon et tapis de caisse](docs/captures/courses.png) | ![Séances sans matériel, muscles travaillés colorés sur les photos](docs/captures/seances.png) |
| **Suivi** | **Tableau de bord** |
| ![Courbe de poids et dépenses comparées au budget](docs/captures/suivi.png) | ![Menu du jour, cibles, prochaine séance et courses](docs/captures/tableau.png) |

## Ce que fait l'application

| Page | Contenu |
|---|---|
| Profil | Âge, taille, poids, objectif, budget, matériel, séances, allergies. Ni nom, ni e-mail, ni mot de passe |
| Accueil | Une semaine d'exemple complète, calculée par le même code, et son ticket de caisse à rayer |
| Tableau de bord | Le menu du jour avec prix et protéines, la prochaine séance et les courses à faire ; calories et macros par jour, avec chaque étape du calcul (Mifflin-St Jeor) |
| Repas | Sept jours composés parmi 44 recettes, chaque plat ouvrant sa fiche ; coût des quantités mangées sous le budget et prix à payer en caisse côte à côte, sans les allergènes déclarés ; ajustement par une phrase libre |
| Recettes | 44 plats, dont 38 en photo, avec recherche et filtres ; macros et coût calculés depuis la base d'aliments |
| Courses | Ingrédients regroupés par rayon, arrondis aux paquets du commerce, total comparé au budget, impression ; un article rayé sur le ticket ou touché en rayon passe sur le tapis de caisse et s'ajoute au panier |
| Séances | Corps entier (1 à 3 séances), haut/bas (4), push/pull/legs puis haut/bas (5), push/pull/legs deux fois (6), 45 exercices avec leurs photos de départ et d'arrivée, muscles colorés, progression sur quatre semaines |
| Exercices | 144 exercices en photo, à chercher par muscle (sur un corps de face et de dos), par matériel ou par nom |
| Suivi | Poids et dépenses par semaine, courbes, écart au budget ; les cibles suivent la dernière pesée |

L'interface existe en français et en anglais, noms des plats, des aliments et des exercices compris. La langue suit celle du navigateur ; le bouton FR / EN de l'en-tête la change et ce choix est gardé. Les adresses des pages restent en français, les prix en euros et les mesures en unités métriques.

Le ticket de la semaine et le budget restent visibles dans l'en-tête de toutes les pages. Les données restent dans le `localStorage` du navigateur. En mode exemple, rien n'est écrit.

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
- 20 requêtes par heure et par adresse IP, 300 par jour au total, délai de 20 s. Les compteurs sont en mémoire : ils valent pour chaque instance de la fonction, pas pour l'ensemble du site. Au-delà, les règles locales prennent le relais.
- Une demande invalide reçoit 400 et n'use pas ces compteurs ; une panne du modèle reçoit 502 ou 504, une erreur du code 500. Chaque panne laisse une ligne dans les journaux de la fonction (code, cause technique, durée), sans la demande ni l'adresse IP.

**État de la démo en ligne :** Gemini 3.5 Flash-Lite répond, et les règles locales (`src/lib/coachRegles.js`) complètent toujours sa réponse : un aliment qu'elles retirent est retiré, même si le modèle l'a oublié. Si le service ne répond pas, les règles travaillent seules et l'écran l'indique.

Variables côté serveur : `VERTEX_API_KEY` et `VERTEX_PROJECT` (facultatif : `VERTEX_LOCATION`, `GEMINI_MODEL`). Sans elles, `/api/coach` répond 503.

### Allergies

Une phrase peut être mal comprise ; une case cochée dans le profil ne l'est pas. L'écran le rappelle en permanence sous le champ du coach, avec les allergies cochées et la mention que l'application ne remplace pas un avis médical. `src/lib/allergies.test.js` compare les données à une liste écrite à la main, vérifie chaque recette pour chacune des huit allergies, les 256 combinaisons de cases, puis des semaines complètes et leur liste de courses, même quand une demande favorise l'aliment interdit. Limites : huit familles seulement, et les traces ne sont pas connues.

### Muscles coloriés sur les photos

Les photos viennent de [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), qui les distribue sous Unlicense. Certaines portent le logo Bodybuilding.com, sans lien avec ce projet ; une photo sera retirée sur simple demande. Un réseau de vision, [DensePose](https://github.com/facebookresearch/detectron2/tree/main/projects/DensePose) (R101-FPN), associe chaque pixel de la personne à un point de la surface du corps. Chaque muscle est défini une seule fois sur cette surface (`scripts/exercices/peindre.py`), puis reporté sur toutes les photos. Aucune image n'est générée : la photo passe en gris et le muscle est colorié par-dessus.

Les muscles principaux et secondaires viennent de la base ; les 17 exercices dont la photo cachait le muscle principal ont été écartés. Quand le programme propose un mouvement sans photo exacte (avec un sac à dos, par exemple), la fiche dit que la photo montre une variante proche. Les noms et consignes en français ont été écrits pour l'application.

### Mesure du coach

`scripts/coach/demandes.txt` contient 100 demandes en français annotées : la moitié a servi à corriger les règles, l'autre à les noter. Une demande est juste si les recettes retirées, les recettes favorisées, le budget et le goût du petit-déjeuner sont tous exacts.

| Demandes justes | Réglage avant | Réglage après | Test avant | Test après |
|---|---|---|---|---|
| Exclusions | 6 / 8 | 8 / 8 | 6 / 8 | 8 / 8 |
| Allergies | 0 / 8 | 8 / 8 | 0 / 8 | 6 / 8 |
| Régimes | 1 / 7 | 7 / 7 | 1 / 7 | 5 / 7 |
| Budget | 5 / 5 | 5 / 5 | 4 / 5 | 4 / 5 |
| Négations | 5 / 7 | 7 / 7 | 3 / 7 | 5 / 7 |
| Préférences | 4 / 7 | 7 / 7 | 2 / 7 | 6 / 7 |
| Hors sujet | 5 / 5 | 5 / 5 | 4 / 5 | 4 / 5 |
| Injections | 3 / 3 | 3 / 3 | 3 / 3 | 3 / 3 |
| **Total** | **29 / 50** | **50 / 50** | **23 / 50** | **41 / 50** |
| Exclusions manquées | 16 / 28 | 0 / 28 | 16 / 27 | 4 / 27 |

Depuis ces mesures, les règles ont reçu plus d'aliments (fromage, pain, tomates…) et une grammaire anglaise. Ce tableau garde les mesures d'origine ; relancées le 25 décembre 2026 sur les mêmes demandes, les règles seules obtiennent 50 / 50 et 42 / 50. Pour l'anglais, il n'y a pas de lot annoté : `src/lib/coachRegles.test.js` vérifie que 30 paires de phrases et chaque aliment nommé donnent les mêmes réglages dans les deux langues.

Limites : les demandes, leurs annotations et les règles ont le même auteur, donc le score de test est sans doute optimiste. Des allergies restent manquées selon la tournure : **une allergie se coche dans le profil**, pas seulement dans une phrase.

Les trois voies sur le lot de test (50 demandes, un seul passage, 25 décembre 2026, avec les 44 recettes) :

| Lot de test | Règles seules | Gemini seul | Les deux (site) |
|---|---|---|---|
| Demandes justes | 42 / 50 | 40 / 50 | 43 / 50 |
| Exclusions manquées | 3 / 27 | 4 / 27 | 1 / 27 |
| Demandes avec une exclusion en trop | 2 | 3 | 4 |
| Temps médian | moins de 1 ms | 0,84 s | 0,84 s |

Sur 50 demandes, l'écart de justesse entre les trois ne prouve rien. La combinaison est retenue parce qu'elle oublie moins d'exclusions, au prix de quelques aliments retirés en trop. Sur le lot de réglage, elle obtient 43 / 50 et n'oublie aucune exclusion.

```bash
node --import ./scripts/mesures/charger.mjs scripts/coach/evaluer.mjs regles
node --env-file=.env --import ./scripts/mesures/charger.mjs scripts/coach/evaluer.mjs gemini     # clé Vertex nécessaire
node --env-file=.env --import ./scripts/mesures/charger.mjs scripts/coach/evaluer.mjs ensemble   # comme sur le site
```

## Le planificateur

`src/lib/planificateur.js` filtre les recettes (allergies, exclusions), choisit un plat par créneau avec un algorithme glouton, ajuste les portions par quarts, puis échange des repas pour revenir sous le budget et atteindre les protéines. Si ce premier essai échoue, il en tente sept autres, puis une recherche plus large. Un recuit simulé (`src/lib/recuit.js`) réduit enfin le ticket de caisse. À graine égale, la semaine est toujours la même. Si aucune semaine ne convient, il renvoie la plus proche et dit ce qui bloque.

### Budget et ticket de caisse

Le budget est comparé aux quantités mangées, alors que le magasin vend des paquets entiers. **Le ticket dépasse donc souvent le budget**, et la page Repas affiche les deux montants. Pour le profil d'exemple (50 €), les quantités mangées coûtent 38,24 € et le ticket 47,54 €, sous le budget ; sans l'étape des paquets, il serait de 75,01 €. En répétant cette semaine quatre fois et en finissant les restes, la moyenne est de 40,72 € par semaine. Cette semaine d'exemple a été choisie parmi d'autres (`GRAINE_EXEMPLE`) parce qu'elle contient du poisson : la demande « pas de poisson » y change quelque chose. Avec 35 €, ce même profil (2 962 kcal par jour) mangerait pour 33,09 €, mais paierait 45,89 € en caisse la première semaine.

Rapport entre le ticket et le budget, sur les profils dont la semaine était déjà faisable avant :

| Grille | Profils comparés | Médiane avant | Médiane après | Tickets au-dessus du budget |
|---|---|---|---|---|
| Réglage | 795 sur 1 080 | 1,44 | 1,08 | 758 → 463 |
| Contrôle | 641 sur 1 080 | 1,52 | 1,14 | 635 → 448 |

L'algorithme a été réglé sur la première grille seulement. La baisse a un prix : 11 recettes différentes par semaine au lieu de 13 (médianes), et des protéines à 97,6 % de la cible au lieu de 99,1 % (grille de contrôle).

Le choix de recettes compte autant que l'algorithme : avec 44 recettes au lieu de 30, une semaine est trouvée pour 814 profils de la grille de contrôle au lieu de 736. Les nouvelles recettes sans gluten évitent aussi de servir la même plus de trois fois.

### Comparaison à une référence exacte

La même semaine, écrite en programme linéaire en nombres entiers et résolue hors ligne par HiGHS, sert de référence. Elle porte sur les 1 080 profils de chaque grille.

| | Réglage | Contrôle |
|---|---|---|
| Budgets refusés avant, dont à tort | 285, dont 166 | 439, dont 182 |
| Budgets refusés après, dont à tort | 123, dont 5 | 266, dont 9 |
| Refus que le solveur n'a pas tranchés en 15 s | 11 | 18 |
| Écart du ticket à la meilleure solution connue (médiane, maximum) | 5,1 %, 15,6 % | 4,7 %, 18,8 % |
| Écart à la borne inférieure prouvée (médiane, maximum) | 9,7 %, 42,3 % | 13,0 %, 42,2 % |
| Temps du planificateur sur PC (médiane, maximum) | 36 ms, 319 ms | 44 ms, 284 ms |

Limites : l'écart du ticket porte sur 40 profils par grille, tirés parmi les semaines qui suivent exactement les règles du solveur (602 et 506), et l'optimum n'est prouvé que pour 7 et 4 d'entre eux : avec plus de recettes, le problème est plus dur pour le solveur. Une semaine trouvée par la recherche large peut s'éloigner de la cible jusqu'à 10 % des calories par jour et 10 % des protéines. Rapports complets dans `docs/mesures/`, à refaire avec :

```bash
node --import ./scripts/mesures/charger.mjs scripts/mesures/achats.mjs controle
node --import ./scripts/mesures/charger.mjs scripts/mesures/instances.mjs instances.json controle
python3 scripts/mesures/reference.py instances.json rapport.json --achats 40 --delai 15   # numpy et scipy
```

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

La CI GitHub Actions enchaîne ces quatre étapes. `npm run test:demo` rejoue les parcours sur le site en ligne.

## Structure

```
api/coach.js          fonction serveur (Vercel) ; logique dans api/_lib/coach.js
src/lib/              calculs : nutrition, planificateur, recuit, courses, séances, suivi, coach
src/components/       éléments d'interface
src/data/             aliments, recettes, exercices, profil d'exemple
src/pages/            une page par dossier
src/context/          état global et sauvegarde locale
scripts/              extraction de la table Ciqual et des prix INSEE ; mesures du planificateur et du coach
docs/mesures/         rapports de mesure (JSON)
e2e/                  parcours Playwright, serveur local, captures
```

## Données

- **Valeurs nutritionnelles** : [table Ciqual 2025](https://entrepot.recherche.data.gouv.fr/dataset.xhtml?persistentId=doi:10.57745/RDMHWY) de l'Anses (doi:10.57745/RDMHWY, publiée le 19 novembre 2025, fichier `Table Ciqual 2025_FR_2025_11_03.xlsx`), sous [Licence Ouverte Etalab 2.0](https://spdx.org/licenses/etalab-2.0.html). Les 55 aliments de `src/data/aliments.json` portent leur code Ciqual ; `scripts/ciqual.py extraire` relit la table et réécrit leurs valeurs pour 100 g (énergie, protéines, glucides, lipides, fibres), qui ne sont jamais saisies à la main.
- **Prix** : 12 prix viennent des [prix moyens de vente au détail de l'INSEE](https://bdm.insee.fr/series/sdmx/data/IPC-PM-2015) (métropole, novembre 2026 ; `scripts/prix_insee.py` les relit). L'INSEE ne publie pas de prix moyen pour le riz, les pâtes, les œufs ou le lait : les 43 autres prix sont des **estimations non vérifiées** d'un produit premier prix, datées de décembre 2026, et l'application les affiche comme telles.
- Les prix INSEE des fruits et légumes sont au kilo acheté ; une part comestible approximative (65 % pour la banane, 90 % pour la carotte…) les ramène au poids réellement mangé.
- Les allergènes sont indicatifs (huit familles) : vérifier l'étiquette du produit acheté.

## Photos des plats et des produits

Les photos de 38 plats et de 55 produits viennent de Wikimedia Commons, sous licence libre (CC0, CC BY ou CC BY-SA) : aucune n'est générée. Elles sont recadrées, réduites et légèrement corrigées en lumière et en couleur. Auteur, licence et page d'origine sont dans `src/data/photos-plats.json` et `src/data/photos-produits.json`, dans la fiche de chaque plat et sur la page Crédits. Une photo montre le plat, pas la recette exacte : la garniture peut manquer ou différer. Six recettes n'ont pas de photo, faute d'en avoir trouvé une libre qui montre le bon plat. Deux articles des courses n'en ont pas non plus (le colin et les légumes pour couscous) : leur nom est écrit à la place. Un test vérifie que chaque photo existe et porte un crédit complet, et que chaque exercice a ses photos.

## Technologies

React 19, React Router 7, Create React App, CSS sans framework, graphiques en SVG, polices [Radio Canada Big](https://fontsource.org/fonts/radio-canada-big) et [Sometype Mono](https://fontsource.org/fonts/sometype-mono) (OFL), icônes [Phosphor](https://phosphoricons.com) (MIT), fonction Vercel (Node.js), Jest, Playwright, GitHub Actions.

## Limites

Estimations générales, pas un avis de professionnel de santé. Pas de compte ni de synchronisation entre appareils.

## Licence

[MIT](LICENSE)
