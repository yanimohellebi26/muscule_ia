import { tr } from '../i18n/langue';
import { nomsJours } from './dates';
import { decimal, entier, euros } from './format';
import { RECETTES, contientAliment, contientAllergene } from './recettes';
import { chercherSousBudget, reduireAchats } from './recuit';

// Planificateur de semaine, sans IA.
//
// 1. Filtre : on retire les recettes exclues, celles qui contiennent un allergène du profil
//    ou un aliment exclu (demande au coach), et les petits-déjeuners d'une saveur non voulue.
// 2. Glouton : créneau par créneau, on choisit la recette dont la portion (calée sur la part
//    de calories du créneau) coûte le moins par rapport au budget du créneau et apporte le plus
//    de protéines, avec un léger aléa tiré d'une graine fixe (même graine, même semaine).
//    Une recette ne revient pas plus de 3 fois dans la semaine.
// 3. Portions : par pas de 0,25 portion, chaque jour est ramené au plus près de la cible calorique.
// 4. Réparations : tant que la semaine dépasse le budget, on remplace le repas dont l'échange fait
//    gagner le plus d'argent ; tant que les protéines manquent, on fait l'échange qui en apporte le
//    plus sans dépasser le budget. Puis on réajuste les portions.
// 5. Paquets : à calories, protéines et budget tenus, on cherche la semaine dont les achats en paquets
//    entiers coûtent le moins (src/lib/recuit.js). L'option paquets: false saute cette étape.
// 6. Un échec du glouton ne prouve rien : avant de déclarer le budget trop bas, on essaie d'autres
//    graines puis une recherche plus large (l'option insister: false garde le premier essai).
// 7. Si une contrainte reste impossible, le plan le plus proche est renvoyé avec un message clair.

export const MAX_REPETITIONS = 3;
export const PORTION_MIN = 0.5;
export const PORTION_MAX = 2.5;
export const PAS_PORTION = 0.25;
export const GRAINES_ESSAYEES = 8;

const CRENEAUX = {
  2: [
    ['Déjeuner', 'plat', 0.5],
    ['Dîner', 'plat', 0.5],
  ],
  3: [
    ['Petit-déjeuner', 'petit_dejeuner', 0.25],
    ['Déjeuner', 'plat', 0.4],
    ['Dîner', 'plat', 0.35],
  ],
  4: [
    ['Petit-déjeuner', 'petit_dejeuner', 0.25],
    ['Déjeuner', 'plat', 0.3],
    ['Collation', 'collation', 0.15],
    ['Dîner', 'plat', 0.3],
  ],
  5: [
    ['Petit-déjeuner', 'petit_dejeuner', 0.2],
    ['Collation du matin', 'collation', 0.1],
    ['Déjeuner', 'plat', 0.3],
    ['Collation', 'collation', 0.1],
    ['Dîner', 'plat', 0.3],
  ],
  6: [
    ['Petit-déjeuner', 'petit_dejeuner', 0.2],
    ['Collation du matin', 'collation', 0.1],
    ['Déjeuner', 'plat', 0.25],
    ['Collation', 'collation', 0.1],
    ['Dîner', 'plat', 0.25],
    ['Collation du soir', 'collation', 0.1],
  ],
};

const SLOTS = {
  'Petit-déjeuner': 'Breakfast',
  'Collation du matin': 'Morning snack',
  Déjeuner: 'Lunch',
  Collation: 'Snack',
  Dîner: 'Dinner',
  'Collation du soir': 'Evening snack',
};

// Les textes du plan (jours, créneaux, messages) sont écrits dans la langue affichée au moment du calcul.
export function creneaux(repas) {
  return (CRENEAUX[repas] ?? CRENEAUX[3]).map(([libelle, type, part]) => ({ libelle: tr(libelle, SLOTS[libelle]), type, part }));
}

// Générateur pseudo-aléatoire mulberry32 : déterministe pour une graine donnée.
function generateur(graine) {
  let a = graine >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const arrondiPortion = (p) =>
  Math.min(PORTION_MAX, Math.max(PORTION_MIN, Math.round(p / PAS_PORTION) * PAS_PORTION));

export function recettesAutorisees(options) {
  const { allergies = [], exclureRecettes = [], exclureAliments = [], saveurPetitDejeuner = null } = options;
  return RECETTES.filter(
    (r) =>
      !exclureRecettes.includes(r.id) &&
      !contientAllergene(r, allergies) &&
      !contientAliment(r, exclureAliments) &&
      !(r.type === 'petit_dejeuner' && saveurPetitDejeuner && r.saveur !== saveurPetitDejeuner)
  );
}

// Réservoirs de recettes par ordre de préférence pour un type de créneau : quand le type voulu
// est vide (allergies) ou épuisé (3 répétitions), on passe aux collations, puis aux plats.
export const ORDRE_REPLI = {
  plat: ['plat'],
  petit_dejeuner: ['petit_dejeuner', 'collation', 'plat'],
  collation: ['collation', 'petit_dejeuner', 'plat'],
};

function reservoirsPour(type, autorisees) {
  return ORDRE_REPLI[type].map((t) => autorisees.filter((r) => r.type === t));
}

function repasDe(r, portions) {
  return { recetteId: r.id, portions, ...valeurs(r, portions) };
}

function valeurs(r, portions) {
  const p = r.par_portion;
  return {
    kcal: p.kcal * portions,
    proteines: p.proteines * portions,
    glucides: p.glucides * portions,
    lipides: p.lipides * portions,
    cout: p.cout * portions,
  };
}

function totaux(liste) {
  return liste.reduce(
    (t, x) => ({
      kcal: t.kcal + x.kcal,
      proteines: t.proteines + x.proteines,
      glucides: t.glucides + x.glucides,
      lipides: t.lipides + x.lipides,
      cout: t.cout + x.cout,
    }),
    { kcal: 0, proteines: 0, glucides: 0, lipides: 0, cout: 0 }
  );
}

// Ajuste les portions d'une journée par pas de 0,25 pour approcher la cible calorique.
function ajusterJour(repas, index, cible) {
  for (let iter = 0; iter < 60; iter++) {
    const kcal = repas.reduce((s, x) => s + x.kcal, 0);
    const ecart = kcal - cible;
    if (Math.abs(ecart) <= cible * 0.03) return;
    let meilleur = null;
    repas.forEach((x, i) => {
      const r = index.get(x.recetteId);
      for (const pas of [PAS_PORTION, -PAS_PORTION]) {
        const p = x.portions + pas;
        if (p < PORTION_MIN - 1e-9 || p > PORTION_MAX + 1e-9) continue;
        const nouvelEcart = Math.abs(ecart + r.par_portion.kcal * pas);
        if (nouvelEcart < Math.abs(ecart) - 1e-9 && (!meilleur || nouvelEcart < meilleur.ecart)) {
          meilleur = { i, p, ecart: nouvelEcart };
        }
      }
    });
    if (!meilleur) return;
    const x = repas[meilleur.i];
    Object.assign(x, repasDe(index.get(x.recetteId), meilleur.p));
  }
}

// Ce qui manque à une semaine pour tenir, en euros ou équivalent : sert à garder l'essai le plus proche.
function manque(plan) {
  return Math.max(0, plan.total.cout - plan.budget) + 0.15 * 7 * Math.max(0, 0.9 * plan.cibles.proteines - plan.moyenne.proteines);
}

export function planifier(options) {
  const { graine = 1, paquets = true, insister = true } = options;
  let choix = { graine, etapes: [] };
  let plan = composer(options, graine);
  if (!plan.jours.length) return plan;
  if (!plan.faisable && insister) {
    for (let k = 1; k < GRAINES_ESSAYEES && !plan.faisable; k++) {
      const autre = composer(options, graine + 1000 * k);
      if (autre.faisable || manque(autre) < manque(plan) - 1e-9) {
        plan = autre;
        choix = { graine: graine + 1000 * k, etapes: [] };
      }
    }
    if (!plan.faisable) {
      const large = composer(options, choix.graine, [chercherSousBudget]);
      if (large.faisable) {
        plan = large;
        choix.etapes = [chercherSousBudget];
      }
    }
  }
  return paquets ? composer(options, choix.graine, [...choix.etapes, reduireAchats]) : plan;
}

// Un essai du glouton pour une graine, suivi des étapes de recuit demandées.
function composer(options, graine, etapes = []) {
  const { cibles, budget, repas: nbRepas = 3, favoriserRecettes = [] } = options;
  const aleatoire = generateur(graine * 7919 + 17);
  const autorisees = recettesAutorisees(options);
  const index = new Map(RECETTES.map((r) => [r.id, r]));
  const avertissements = [];
  const listeCreneaux = creneaux(nbRepas);

  if (!autorisees.some((r) => r.type === 'plat')) {
    return {
      jours: [],
      total: totaux([]),
      moyenne: totaux([]),
      cibles,
      budget,
      faisable: false,
      avertissements: [
        {
          code: 'aucune_recette',
          message: tr(
            'Aucun plat ne respecte tes allergies et tes exclusions : impossible de composer une semaine. Retire une exclusion dans la page Repas.',
            'No dish fits your allergies and exclusions, so no week can be planned. Remove an exclusion on the Meals page.'
          ),
        },
      ],
      occurrences: {},
    };
  }

  const reservoirs = {};
  for (const c of listeCreneaux) {
    if (!reservoirs[c.type]) {
      reservoirs[c.type] = reservoirsPour(c.type, autorisees);
      if (reservoirs[c.type][0].length === 0) {
        avertissements.push({
          code: 'repli_' + c.type,
          message: tr(
            `Aucune recette de type « ${c.libelle.toLowerCase()} » ne respecte tes exclusions : ces créneaux reprennent des collations ou des plats.`,
            `No ${c.libelle.toLowerCase()} recipe fits your exclusions: those slots use snacks or main dishes instead.`
          ),
        });
      }
    }
  }

  const occurrences = {};
  const peutPrendre = (id) => (occurrences[id] ?? 0) < MAX_REPETITIONS;
  const budgetJour = budget / 7;
  let repetitionsForcees = false;

  // Premier réservoir qui contient encore une recette disponible.
  const disponibles = (type) => {
    for (const res of reservoirs[type]) {
      const libres = res.filter((r) => peutPrendre(r.id));
      if (libres.length) return libres;
    }
    return [];
  };

  // 2. Glouton
  const jours = nomsJours().map((nom) => {
    const dejaCeJour = new Set();
    const repas = listeCreneaux.map((c) => {
      const kcalCreneau = cibles.calories * c.part;
      const protCreneau = Math.max(1, cibles.proteines * c.part);
      const budgetCreneau = budgetJour * c.part;
      let choix = null;
      const libres = disponibles(c.type);
      // Pas deux fois la même recette dans la journée, sauf s'il n'y a pas le choix.
      const candidatsJour = libres.filter((r) => !dejaCeJour.has(r.id));
      for (const r of candidatsJour.length ? candidatsJour : libres) {
        const deja = occurrences[r.id] ?? 0;
        const p = arrondiPortion(kcalCreneau / r.par_portion.kcal);
        const v = valeurs(r, p);
        const score =
          v.cout / budgetCreneau -
          0.6 * Math.min(v.proteines / protCreneau, 1.5) +
          0.25 * deja +
          (favoriserRecettes.includes(r.id) ? -0.4 : 0) +
          0.35 * aleatoire();
        if (!choix || score < choix.score) choix = { r, p, score };
      }
      if (!choix) {
        // Toutes les recettes possibles ont servi 3 fois : on reprend la moins utilisée, et on le dit.
        repetitionsForcees = true;
        const tous = reservoirs[c.type].flat();
        const r = [...tous].sort((a, b) => (occurrences[a.id] ?? 0) - (occurrences[b.id] ?? 0))[0];
        choix = { r, p: arrondiPortion(kcalCreneau / r.par_portion.kcal) };
      }
      occurrences[choix.r.id] = (occurrences[choix.r.id] ?? 0) + 1;
      dejaCeJour.add(choix.r.id);
      return { creneau: c.libelle, type: c.type, ...repasDe(choix.r, choix.p) };
    });
    return { nom, repas };
  });

  // 3. Portions
  const ajusterTout = () => jours.forEach((j) => ajusterJour(j.repas, index, cibles.calories));
  ajusterTout();

  const coutSemaine = () => jours.reduce((s, j) => s + j.repas.reduce((t, x) => t + x.cout, 0), 0);
  const protSemaine = () => jours.reduce((s, j) => s + j.repas.reduce((t, x) => t + x.proteines, 0), 0);

  // Évalue tous les échanges possibles : même créneau, même nombre de calories, et une recette du
  // type du créneau ou du type déjà en place (pas de plat au petit-déjeuner sans nécessité).
  function echanges() {
    const liste = [];
    jours.forEach((j, ij) => {
      j.repas.forEach((x, ir) => {
        const c = listeCreneaux[ir];
        const typeEnPlace = index.get(x.recetteId).type;
        for (const r of autorisees) {
          if (r.type !== c.type && r.type !== typeEnPlace) continue;
          if (r.id === x.recetteId || !peutPrendre(r.id)) continue;
          if (j.repas.some((y) => y.recetteId === r.id)) continue;
          const p = arrondiPortion(x.kcal / r.par_portion.kcal);
          // Écarts comparés à calories égales : l'arrondi des portions est rattrapé ensuite
          // par l'ajustement de la journée.
          const k = x.kcal / r.par_portion.kcal;
          liste.push({
            ij,
            ir,
            r,
            p,
            dCout: r.par_portion.cout * k - x.cout,
            dProt: r.par_portion.proteines * k - x.proteines,
          });
        }
      });
    });
    return liste;
  }

  function appliquer(e) {
    if (e.deplacement) {
      const [a, b] = e.deplacement;
      for (const { ir, p } of [a, b]) {
        const x = jours[e.ij].repas[ir];
        Object.assign(x, repasDe(index.get(x.recetteId), p));
      }
      return;
    }
    const x = jours[e.ij].repas[e.ir];
    occurrences[x.recetteId] -= 1;
    occurrences[e.r.id] = (occurrences[e.r.id] ?? 0) + 1;
    Object.assign(x, repasDe(e.r, e.p));
  }

  // Déplace des portions d'un repas à l'autre dans la même journée (calories tenues à 5 %) :
  // plus du plat le plus protéiné, moins du repas qui l'est le moins.
  function deplacements() {
    const liste = [];
    jours.forEach((j, ij) => {
      const kcalJour = j.repas.reduce((s, x) => s + x.kcal, 0);
      j.repas.forEach((xa, ia) => {
        j.repas.forEach((xb, ib) => {
          if (ia === ib) return;
          const ra = index.get(xa.recetteId).par_portion;
          const rb = index.get(xb.recetteId).par_portion;
          for (const plus of [PAS_PORTION, 2 * PAS_PORTION]) {
            for (const moins of [PAS_PORTION, 2 * PAS_PORTION]) {
              const pa = xa.portions + plus;
              const pb = xb.portions - moins;
              if (pa > PORTION_MAX + 1e-9 || pb < PORTION_MIN - 1e-9) continue;
              const dKcal = ra.kcal * plus - rb.kcal * moins;
              if (Math.abs(kcalJour + dKcal - cibles.calories) > cibles.calories * 0.05) continue;
              liste.push({
                ij,
                deplacement: [
                  { ir: ia, p: pa },
                  { ir: ib, p: pb },
                ],
                dProt: ra.proteines * plus - rb.proteines * moins,
                dCout: ra.cout * plus - rb.cout * moins,
              });
            }
          }
        });
      });
    });
    return liste;
  }

  // 4a. Budget
  for (let iter = 0; iter < 80 && coutSemaine() > budget; iter++) {
    const meilleurs = echanges()
      .filter((e) => e.dCout < -0.005)
      .sort((a, b) => a.dCout - 0.02 * a.dProt - (b.dCout - 0.02 * b.dProt));
    if (!meilleurs.length) break;
    appliquer(meilleurs[0]);
    ajusterTout();
  }

  // 4b. Protéines, sans repasser au-dessus du budget
  const protCible = cibles.proteines * 7;
  for (let iter = 0; iter < 120 && protSemaine() < protCible * 0.97; iter++) {
    const marge = budget - coutSemaine();
    const efficacite = (e) => e.dProt / Math.max(e.dCout, 0.05);
    const meilleurs = [...echanges(), ...deplacements()]
      .filter((e) => e.dProt > 0.5 && e.dCout <= Math.max(0, marge))
      .sort((a, b) => efficacite(b) - efficacite(a));
    if (!meilleurs.length) break;
    appliquer(meilleurs[0]);
    if (!meilleurs[0].deplacement) ajusterTout();
  }

  // 5 et 6. Recuit
  for (const etape of etapes) {
    const semaine = etape({
      creneaux: listeCreneaux,
      jours: jours.map((j) => j.repas.map((x) => ({ r: index.get(x.recetteId), portions: x.portions }))),
      recettes: autorisees,
      cibles,
      budget,
      favoris: favoriserRecettes,
      maxRepetitions: MAX_REPETITIONS,
      portions: { pas: PAS_PORTION, arrondir: arrondiPortion },
      aleatoire,
    });
    if (!semaine) continue;
    for (const id of Object.keys(occurrences)) delete occurrences[id];
    semaine.forEach((repas, ij) =>
      repas.forEach(({ r, portions }, ir) => {
        Object.assign(jours[ij].repas[ir], repasDe(r, portions));
        occurrences[r.id] = (occurrences[r.id] ?? 0) + 1;
      })
    );
  }

  // Résultats
  for (const j of jours) j.total = totaux(j.repas);
  const total = totaux(jours.map((j) => j.total));
  const moyenne = Object.fromEntries(Object.entries(total).map(([k, v]) => [k, v / 7]));

  let faisable = true;
  if (total.cout > budget + 0.005) {
    faisable = false;
    avertissements.push({
      code: 'budget',
      message: tr(
        `Budget trop bas pour ${entier(cibles.calories)} kcal par jour : la semaine la moins chère trouvée coûte ${euros(total.cout)} pour un budget de ${euros(budget)}. Voici le plan le plus proche.`,
        `Budget too low for ${entier(cibles.calories)} kcal a day: the cheapest week found costs ${euros(total.cout)} for a budget of ${euros(budget)}. Here is the closest plan.`
      ),
    });
  }
  if (moyenne.proteines < cibles.proteines * 0.9) {
    faisable = false;
    const cause =
      budget - total.cout < 2
        ? tr('Budget trop bas pour', 'Budget too low for')
        : tr('Avec les recettes autorisées, impossible d’atteindre', 'The allowed recipes cannot reach');
    avertissements.push({
      code: 'proteines',
      message: tr(
        `${cause} ${entier(cibles.proteines)} g de protéines par jour : voici le plus proche (${entier(moyenne.proteines)} g en moyenne).`,
        `${cause} ${entier(cibles.proteines)} g of protein a day: here is the closest plan (${entier(moyenne.proteines)} g on average).`
      ),
    });
  }
  if (repetitionsForcees) {
    avertissements.push({
      code: 'repetitions',
      message: tr(
        `Avec tes exclusions, certaines recettes reviennent plus de ${MAX_REPETITIONS} fois dans la semaine.`,
        `With your exclusions, some recipes come back more than ${MAX_REPETITIONS} times in the week.`
      ),
    });
  }
  const joursHors = jours.filter((j) => Math.abs(j.total.kcal - cibles.calories) > cibles.calories * 0.1);
  if (joursHors.length) {
    faisable = false;
    avertissements.push({
      code: 'calories',
      message: tr(
        `${joursHors.map((j) => j.nom).join(', ')} : impossible d'approcher ${entier(cibles.calories)} kcal à 10 % près avec des portions de ${decimal(PORTION_MIN)} à ${decimal(PORTION_MAX)}.`,
        `${joursHors.map((j) => j.nom).join(', ')}: cannot get within 10% of ${entier(cibles.calories)} kcal with servings of ${decimal(PORTION_MIN)} to ${decimal(PORTION_MAX)}.`
      ),
    });
  }

  return { jours, total, moyenne, cibles, budget, faisable, avertissements, occurrences };
}
