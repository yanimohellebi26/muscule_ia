// Décrit chaque profil de la grille et le résultat du planificateur, pour reference.py.
// Usage : node --import ./scripts/mesures/charger.mjs scripts/mesures/instances.mjs sortie.json [reglage|controle]
import { writeFileSync } from 'node:fs';
import { ALIMENTS } from '../../src/lib/aliments.js';
import { listeDeCourses } from '../../src/lib/courses.js';
import {
  MAX_REPETITIONS,
  ORDRE_REPLI,
  PAS_PORTION,
  PORTION_MAX,
  PORTION_MIN,
  creneaux,
  planifier,
  recettesAutorisees,
} from '../../src/lib/planificateur.js';
import { RECETTES } from '../../src/lib/recettes.js';
import { grille, options } from './grille.mjs';

function resultat(plan) {
  return {
    faisable: plan.faisable,
    consomme: plan.total.cout,
    achats: listeDeCourses(plan).total,
    jours: plan.jours.map((j) => j.repas.map((x) => [x.recetteId, x.portions])),
  };
}

const instances = [];
let exclus = 0;
for (const profil of grille(process.argv[3])) {
  const o = options(profil);
  const slots = creneaux(profil.repas);
  const permises = recettesAutorisees(o);
  const debut = performance.now();
  const apres = planifier(o);
  const ms = performance.now() - debut;
  if (apres.avertissements.some((a) => a.code === 'repetitions')) {
    exclus += 1; // plus de 3 répétitions imposées par les allergies : hors du modèle
    continue;
  }
  const avant = planifier({ ...o, insister: false, paquets: false });
  // Quand les recettes d'un type ne suffisent pas à remplir ses créneaux, le planificateur se replie
  // sur d'autres types. Le modèle exact a droit au même nombre de replis, pas à davantage.
  const typeDe = new Map(RECETTES.map((r) => [r.id, r.type]));
  const replis = {};
  for (const type of new Set(slots.map((s) => s.type))) {
    const parJour = slots.filter((s) => s.type === type).length;
    const n = permises.filter((r) => r.type === type).length;
    const manque = 7 * parJour - Math.min(MAX_REPETITIONS * n, 7 * Math.min(parJour, n));
    const faits = (plan) => plan.jours.flatMap((j) => j.repas).filter((x) => x.type === type && typeDe.get(x.recetteId) !== type).length;
    replis[type] = Math.max(manque, faits(avant), faits(apres));
  }
  for (const s of slots) s.types = replis[s.type] ? ORDRE_REPLI[s.type] : [s.type];
  instances.push({
    replis,
    profil,
    cibles: { calories: o.cibles.calories, proteines: o.cibles.proteines },
    slots,
    permises: permises.map((r) => r.id),
    avant: resultat(avant),
    apres: { ...resultat(apres), ms },
  });
}

writeFileSync(
  process.argv[2],
  JSON.stringify({
    regles: { MAX_REPETITIONS, PORTION_MIN, PORTION_MAX, PAS_PORTION },
    recettes: RECETTES.map((r) => ({ id: r.id, type: r.type, ingredients: r.ingredients, ...r.par_portion })),
    aliments: ALIMENTS.map((a) => ({ id: a.id, prix_kg: a.prix_kg, part: a.part_comestible ?? 1, paquet_g: a.conditionnement.g })),
    exclus,
    instances,
  })
);
console.log(`${instances.length} profils décrits, ${exclus} exclus (répétitions forcées)`);
