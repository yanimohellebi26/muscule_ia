// Rapport entre le ticket de caisse (paquets entiers) et le budget, avant et après la prise en
// compte des paquets par le planificateur, sur la grille de profils.
// Usage : node --import ./scripts/mesures/charger.mjs scripts/mesures/achats.mjs [reglage|controle] [rapport.json]
import { writeFileSync } from 'node:fs';
import { profilExemple } from '../../src/data/exemple.js';
import { listeDeCourses } from '../../src/lib/courses.js';
import { planifier } from '../../src/lib/planificateur.js';
import { grille, options, quantile } from './grille.mjs';

const arrondi = (x, n = 2) => Number(x.toFixed(n));

function mesurer(profil, autres) {
  const debut = performance.now();
  const plan = planifier(options(profil, autres));
  const ms = performance.now() - debut;
  return {
    faisable: plan.faisable,
    ms,
    achats: plan.jours.length ? listeDeCourses(plan).total : null,
    consomme: plan.total.cout,
    recettes: Object.values(plan.occurrences).filter((n) => n > 0).length,
    kcal: plan.moyenne.kcal / plan.cibles.calories,
    proteines: plan.moyenne.proteines / plan.cibles.proteines,
  };
}

function resume(mesures, profils) {
  const rapports = mesures.map((m, i) => m.achats / profils[i].budget);
  const mediane = (cle) => arrondi(quantile(mesures.map((m) => m[cle]), 0.5), 3);
  return {
    achats_sur_budget: {
      mediane: arrondi(quantile(rapports, 0.5)),
      d1: arrondi(quantile(rapports, 0.1)),
      d9: arrondi(quantile(rapports, 0.9)),
    },
    semaines_au_dessus_du_budget: rapports.filter((x) => x > 1 + 1e-9).length,
    achats_medians: mediane('achats'),
    consomme_median: mediane('consomme'),
    recettes_distinctes_medianes: mediane('recettes'),
    kcal_sur_cible_mediane: mediane('kcal'),
    proteines_sur_cible_mediane: mediane('proteines'),
    ms_median: arrondi(quantile(mesures.map((m) => m.ms), 0.5), 1),
    ms_max: arrondi(Math.max(...mesures.map((m) => m.ms)), 1),
  };
}

const nom = process.argv[2] ?? 'reglage';
const profils = grille(nom);
const avant = profils.map((p) => mesurer(p, { paquets: false, insister: false }));
const apres = profils.map((p) => mesurer(p, {}));
// Même population des deux côtés : les profils dont la semaine est faisable avant et après.
const gardes = profils.map((_, i) => i).filter((i) => avant[i].faisable && apres[i].faisable);
const choisir = (liste) => gardes.map((i) => liste[i]);

const rapport = {
  grille: nom,
  profils: profils.length,
  faisables_avant: avant.filter((m) => m.faisable).length,
  faisables_apres: apres.filter((m) => m.faisable).length,
  compares: gardes.length,
  avant: resume(choisir(avant), choisir(profils)),
  apres: resume(choisir(apres), choisir(profils)),
  exemple: [1, 2, 3, 4, 5].map((graine) => {
    const a = mesurer(profilExemple, { graine, paquets: false });
    const b = mesurer(profilExemple, { graine });
    return {
      graine,
      budget: profilExemple.budget,
      consomme_avant: arrondi(a.consomme),
      achats_avant: arrondi(a.achats),
      consomme_apres: arrondi(b.consomme),
      achats_apres: arrondi(b.achats),
    };
  }),
};

const texte = JSON.stringify(rapport, null, 2) + '\n';
if (process.argv[3]) writeFileSync(process.argv[3], texte);
process.stdout.write(texte);
