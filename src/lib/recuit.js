import { ALIMENTS } from './aliments';
import { coutAchat } from './courses';

// Recuit simulé sur une semaine déjà composée par le planificateur. Graine et nombre d'essais
// fixes : même entrée, même semaine. Trois mouvements : changer la recette d'un repas, échanger les
// recettes de deux jours, déplacer des portions d'un repas à l'autre dans la journée. Deux usages.
//
// reduireAchats : baisse le ticket de caisse. Le glouton compte les grammes mangés ; en magasin, on
//   paie des paquets entiers, et la semaine la moins chère est celle qui finit les paquets ouverts.
//   Le reste n'est pas dégradé : coût mangé sous le budget (ou sous sa valeur de départ), protéines
//   à 97 % de la cible (ou à leur valeur de départ), calories à 5 % près par jour, 1,5 % près sur
//   la semaine et 35 % près de la part prévue pour chaque repas (pas de dîner symbolique).
//
// chercherSousBudget : quand le glouton échoue, cherche une semaine qui respecte les règles de
//   planificateur.js (10 % près par jour, 90 % des protéines) avant de déclarer le budget trop bas.
//
// Toujours : 3 répétitions au plus, pas deux fois la même recette dans la journée, et autant de
// recettes favorites qu'au départ.

const ESSAIS = 40000;
// Budget et protéines peuvent être franchis en chemin, contre une pénalité ; jamais dans le résultat.
const PENALITE_BUDGET = 3; // par euro consommé au-dessus du plafond
const PENALITE_PROTEINES = 0.15; // en euros par gramme manquant sur la semaine

const RANG = new Map(ALIMENTS.map((a, i) => [a.id, i]));

// creneaux : [{ type, part }] d'une journée ; jours : [[{ r, portions }]] ; recettes : autorisées.
function recuire({ creneaux, jours, recettes, cibles, favoris = [], maxRepetitions, portions, aleatoire }, regles) {
  const { plafond, plancher, ecartJour, ecartSemaine, ecartRepas, poidsAchats, poidsConsomme, chaud, froid } = regles;
  const auHasard = (n) => Math.floor(aleatoire() * n);
  const parType = {};
  for (const r of recettes) (parType[r.type] ??= []).push(r);
  const ingredients = new Map(recettes.map((r) => [r.id, r.ingredients.map((i) => [RANG.get(i.aliment), i.g])]));
  const favori = (r) => (favoris.includes(r.id) ? 1 : 0);
  const prix = (i, g) => coutAchat(ALIMENTS[i], g);

  const etat = jours.map((j) => j.map((x) => ({ ...x })));
  const grammes = new Float64Array(ALIMENTS.length);
  const occurrences = new Map();
  const kcalJour = etat.map((j) => j.reduce((s, x) => s + x.r.par_portion.kcal * x.portions, 0));
  let kcalSemaine = kcalJour.reduce((s, k) => s + k, 0);
  let consomme = 0;
  let proteines = 0;
  let nbFavoris = 0;
  for (const x of etat.flat()) {
    for (const [i, g] of ingredients.get(x.r.id)) grammes[i] += g * x.portions;
    occurrences.set(x.r.id, (occurrences.get(x.r.id) ?? 0) + 1);
    consomme += x.r.par_portion.cout * x.portions;
    proteines += x.r.par_portion.proteines * x.portions;
    nbFavoris += favori(x.r);
  }
  let achats = grammes.reduce((s, g, i) => s + prix(i, g), 0);
  const favorisMin = nbFavoris;

  // Une journée déjà hors tolérance au départ peut rester où elle est, pas s'éloigner.
  const tolerable = (avant, apres, cible, tolerance) =>
    Math.abs(apres - cible) <= Math.max(cible * tolerance, Math.abs(avant - cible)) + 1e-9;
  const penalite = (c, p) => PENALITE_BUDGET * Math.max(0, c - plafond) + PENALITE_PROTEINES * Math.max(0, plancher - p);
  const permis = () =>
    consomme <= plafond + 1e-9 &&
    proteines >= plancher - 1e-9 &&
    (!regles.premierTrouve || kcalJour.every((k) => Math.abs(k - cibles.calories) <= cibles.calories * ecartJour + 1e-9));
  const valeur = () => poidsAchats * achats + poidsConsomme * consomme;

  // Portion de r qui rend à la journée ij ses calories une fois x retiré, à deux pas près.
  const portionPour = (ij, x, r) => {
    const reste = cibles.calories - (kcalJour[ij] - x.r.par_portion.kcal * x.portions);
    return portions.arrondir(reste / r.par_portion.kcal + (auHasard(5) - 2) * portions.pas);
  };

  // Chaque mouvement renvoie une liste de { ij, ir, r, p }, ou null s'il n'est pas permis.
  function changerRecette() {
    const ij = auHasard(etat.length);
    const ir = auHasard(creneaux.length);
    const x = etat[ij][ir];
    // Une recette de repli (créneau sans recette de son type) reste dans son propre type.
    const choix = parType[aleatoire() < 0.5 ? creneaux[ir].type : x.r.type] ?? parType[x.r.type];
    const r = choix[auHasard(choix.length)];
    if (r === x.r) return [{ ij, ir, r, p: portionPour(ij, x, r) }];
    if ((occurrences.get(r.id) ?? 0) >= maxRepetitions || etat[ij].some((y) => y.r === r)) return null;
    if (nbFavoris + favori(r) - favori(x.r) < favorisMin) return null;
    return [{ ij, ir, r, p: portionPour(ij, x, r) }];
  }

  function echangerJours() {
    const a = auHasard(etat.length);
    const b = auHasard(etat.length);
    const ia = auHasard(creneaux.length);
    const ib = auHasard(creneaux.length);
    const xa = etat[a][ia];
    const xb = etat[b][ib];
    if (a === b || creneaux[ia].type !== creneaux[ib].type || xa.r === xb.r) return null;
    if (etat[a].some((y) => y.r === xb.r) || etat[b].some((y) => y.r === xa.r)) return null;
    return [
      { ij: a, ir: ia, r: xb.r, p: portionPour(a, xa, xb.r) },
      { ij: b, ir: ib, r: xa.r, p: portionPour(b, xb, xa.r) },
    ];
  }

  function deplacerPortions() {
    const ij = auHasard(etat.length);
    const ia = auHasard(creneaux.length);
    const ib = auHasard(creneaux.length);
    if (ia === ib) return null;
    const xa = etat[ij][ia];
    const xb = etat[ij][ib];
    const pa = portions.arrondir(xa.portions + (aleatoire() < 0.5 ? 1 : -1) * (1 + auHasard(3)) * portions.pas);
    const compense = ((xa.portions - pa) * xa.r.par_portion.kcal) / xb.r.par_portion.kcal;
    return [
      { ij, ir: ia, r: xa.r, p: pa },
      { ij, ir: ib, r: xb.r, p: portions.arrondir(xb.portions + compense) },
    ];
  }

  let meilleur = { valeur: permis() ? valeur() : Infinity, jours: null };
  const delta = new Map();

  for (let essai = 0; essai < ESSAIS; essai++) {
    const temperature = chaud * (froid / chaud) ** (essai / ESSAIS);
    const tirage = aleatoire();
    const mouvement = tirage < 0.6 ? changerRecette() : tirage < 0.8 ? echangerJours() : deplacerPortions();
    if (!mouvement) continue;

    let dSemaine = 0;
    let dConsomme = 0;
    let dProteines = 0;
    let possible = true;
    let change = false;
    const dJour = [0, 0];
    delta.clear();
    mouvement.forEach(({ ij, ir, r, p }, n) => {
      const x = etat[ij][ir];
      if (r !== x.r || p !== x.portions) change = true;
      const avant = x.r.par_portion.kcal * x.portions;
      const apres = r.par_portion.kcal * p;
      if (!tolerable(avant, apres, cibles.calories * creneaux[ir].part, ecartRepas)) possible = false;
      // Deux repas du même jour : un seul total à vérifier.
      dJour[n && mouvement[0].ij !== ij ? 1 : 0] += apres - avant;
      dSemaine += apres - avant;
      dConsomme += r.par_portion.cout * p - x.r.par_portion.cout * x.portions;
      dProteines += r.par_portion.proteines * p - x.r.par_portion.proteines * x.portions;
      if (possible && poidsAchats) {
        for (const [i, g] of ingredients.get(x.r.id)) delta.set(i, (delta.get(i) ?? 0) - g * x.portions);
        for (const [i, g] of ingredients.get(r.id)) delta.set(i, (delta.get(i) ?? 0) + g * p);
      }
    });
    if (!possible || !change) continue;
    const j0 = mouvement[0].ij;
    const j1 = mouvement[mouvement.length - 1].ij;
    if (!tolerable(kcalJour[j0], kcalJour[j0] + dJour[0], cibles.calories, ecartJour)) continue;
    if (j1 !== j0 && !tolerable(kcalJour[j1], kcalJour[j1] + dJour[1], cibles.calories, ecartJour)) continue;
    if (!tolerable(kcalSemaine, kcalSemaine + dSemaine, cibles.calories * 7, ecartSemaine)) continue;

    let dAchats = 0;
    for (const [i, g] of delta) dAchats += prix(i, grammes[i] + g) - prix(i, grammes[i]);
    const d =
      poidsAchats * dAchats +
      poidsConsomme * dConsomme +
      penalite(consomme + dConsomme, proteines + dProteines) -
      penalite(consomme, proteines);
    if (d > 0 && aleatoire() >= Math.exp(-d / temperature)) continue;

    for (const [i, g] of delta) grammes[i] += g;
    kcalJour[j0] += dJour[0];
    if (j1 !== j0) kcalJour[j1] += dJour[1];
    kcalSemaine += dSemaine;
    consomme += dConsomme;
    proteines += dProteines;
    achats += dAchats;
    for (const { ij, ir, r, p } of mouvement) {
      const ancienne = etat[ij][ir].r;
      occurrences.set(ancienne.id, occurrences.get(ancienne.id) - 1);
      occurrences.set(r.id, (occurrences.get(r.id) ?? 0) + 1);
      nbFavoris += favori(r) - favori(ancienne);
      etat[ij][ir] = { r, portions: p };
    }
    if (valeur() < meilleur.valeur - 1e-6 && permis()) {
      meilleur = { valeur: valeur(), jours: etat.map((j) => [...j]) };
      if (regles.premierTrouve) break;
    }
  }
  return meilleur.jours; // null : rien de mieux que la semaine de départ
}

const totalSemaine = (jours, cle) => jours.flat().reduce((t, x) => t + x.r.par_portion[cle] * x.portions, 0);

export function reduireAchats(semaine) {
  const { jours, cibles, budget } = semaine;
  return recuire(semaine, {
    plafond: Math.max(budget, totalSemaine(jours, 'cout')),
    plancher: Math.min(totalSemaine(jours, 'proteines'), cibles.proteines * 7 * 0.97),
    ecartJour: 0.05,
    ecartSemaine: 0.015,
    ecartRepas: 0.35,
    poidsAchats: 1,
    poidsConsomme: 0.05, // à ticket égal, préférer la semaine qui mange le moins cher
    chaud: 1.5, // températures en euros
    froid: 0.03,
  });
}

export function chercherSousBudget(semaine) {
  const { cibles, budget } = semaine;
  const commun = { plafond: budget, poidsAchats: 0, poidsConsomme: 1, chaud: 0.5, froid: 0.02, premierTrouve: true };
  // D'abord une semaine équilibrée et proche des cibles, puis jusqu'aux limites du planificateur.
  return (
    recuire(semaine, { ...commun, plancher: cibles.proteines * 7 * 0.95, ecartJour: 0.05, ecartSemaine: 0.03, ecartRepas: 0.5 }) ??
    recuire(semaine, { ...commun, plancher: cibles.proteines * 7 * 0.901, ecartJour: 0.099, ecartSemaine: 0.099, ecartRepas: 3 })
  );
}
