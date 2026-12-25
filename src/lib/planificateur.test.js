import { calculerCibles } from './nutrition';
import { MAX_REPETITIONS, planifier } from './planificateur';
import { listeDeCourses } from './courses';
import { RECETTES, recette } from './recettes';

const base = { sexe: 'homme', age: 20, taille: 178, poids: 72, seances: 3, objectif: 'prise', repas: 4, budget: 35, allergies: [] };

function plan(profil, autres = {}) {
  const p = { ...base, ...profil };
  return planifier({ cibles: calculerCibles(p), budget: p.budget, repas: p.repas, allergies: p.allergies, graine: 1, ...autres });
}

const recettesDuPlan = (pl) => pl.jours.flatMap((j) => j.repas.map((r) => recette(r.recetteId)));

function verifierContraintes(pl) {
  expect(pl.jours).toHaveLength(7);
  expect(pl.total.cout).toBeLessThanOrEqual(pl.budget + 1e-6);
  for (const j of pl.jours) {
    expect(Math.abs(j.total.kcal - pl.cibles.calories) / pl.cibles.calories).toBeLessThan(0.1);
  }
  for (const n of Object.values(pl.occurrences)) expect(n).toBeLessThanOrEqual(MAX_REPETITIONS);
}

test('profil de l’exemple (35 €/semaine) : budget, calories et répétitions respectés', () => {
  const pl = plan({});
  verifierContraintes(pl);
  expect(pl.faisable).toBe(true);
  expect(pl.avertissements).toEqual([]);
  expect(pl.moyenne.proteines).toBeGreaterThanOrEqual(pl.cibles.proteines * 0.9);
  expect(pl.jours[0].repas.map((r) => r.creneau)).toEqual(['Petit-déjeuner', 'Déjeuner', 'Collation', 'Dîner']);
});

const profilsFaisables = [
  { budget: 45 },
  { budget: 60, repas: 5 },
  { sexe: 'femme', age: 22, taille: 165, poids: 58, seances: 4, objectif: 'maintien', repas: 3, budget: 40 },
  { sexe: 'femme', age: 35, taille: 170, poids: 65, seances: 2, objectif: 'perte', repas: 3, budget: 50 },
  { sexe: 'autre', age: 19, taille: 172, poids: 68, seances: 5, objectif: 'prise', repas: 2, budget: 50 },
  { age: 25, taille: 185, poids: 85, seances: 6, objectif: 'prise', repas: 6, budget: 80 },
];

test.each(profilsFaisables.flatMap((p) => [1, 2, 3].map((g) => [JSON.stringify(p), g, p])))(
  'profil %s, graine %i : budget respecté et chaque jour à moins de 10 % de la cible',
  (_, graine, p) => {
    const pl = plan(p, { graine });
    verifierContraintes(pl);
    expect(pl.faisable).toBe(true);
  }
);

test('aucun allergène du profil dans la semaine', () => {
  const pl = plan({ repas: 3, budget: 80, allergies: ['lait', 'gluten'] });
  for (const r of recettesDuPlan(pl)) {
    expect(r.par_portion.allergenes).not.toContain('lait');
    expect(r.par_portion.allergenes).not.toContain('gluten');
  }
  verifierContraintes(pl);
});

test('aliments et recettes exclus par le coach n’apparaissent pas', () => {
  const pl = plan({ budget: 45 }, { exclureAliments: ['thon', 'sardines', 'colin'], exclureRecettes: ['dahl_lentilles'] });
  for (const r of recettesDuPlan(pl)) {
    expect(r.id).not.toBe('dahl_lentilles');
    expect(r.ingredients.map((i) => i.aliment)).not.toEqual(expect.arrayContaining(['thon']));
    expect(r.ingredients.some((i) => ['thon', 'sardines', 'colin'].includes(i.aliment))).toBe(false);
  }
  verifierContraintes(pl);
});

test('préférence pour des petits-déjeuners sucrés', () => {
  const pl = plan({ budget: 45 }, { saveurPetitDejeuner: 'sucre' });
  const pdj = pl.jours.map((j) => recette(j.repas[0].recetteId));
  expect(pdj.every((r) => r.saveur === 'sucre')).toBe(true);
});

test('déterministe : même graine, même semaine ; autre graine, autre semaine', () => {
  expect(plan({ budget: 45 }, { graine: 4 })).toEqual(plan({ budget: 45 }, { graine: 4 }));
  const a = plan({ budget: 45 }, { graine: 1 }).jours.flatMap((j) => j.repas.map((r) => r.recetteId));
  const b = plan({ budget: 45 }, { graine: 2 }).jours.flatMap((j) => j.repas.map((r) => r.recetteId));
  expect(a).not.toEqual(b);
});

test('budget impossible : plan le plus proche et message clair, jamais en silence', () => {
  const pl = plan({ budget: 15 });
  expect(pl.faisable).toBe(false);
  expect(pl.jours).toHaveLength(7);
  const msg = pl.avertissements.find((a) => a.code === 'budget');
  expect(msg.message).toMatch(/^Budget trop bas pour 2\s962 kcal par jour : la semaine la moins chère trouvée coûte \d+,\d\d\s€ pour un budget de 15,00\s€/);
});

test('protéines hors de portée du budget : message avec la cible et la moyenne obtenue', () => {
  const pl = plan({ age: 30, taille: 180, poids: 90, seances: 2, objectif: 'perte', repas: 3, budget: 25 });
  expect(pl.faisable).toBe(false);
  const msg = pl.avertissements.find((a) => a.code === 'proteines');
  expect(msg.message).toMatch(/pour 180\sg de protéines par jour : voici le plus proche \(\d+ g en moyenne\)/);
});

test('aucun plat possible : semaine vide et explication', () => {
  const tousLesPlats = RECETTES.filter((r) => r.type === 'plat').map((r) => r.id);
  const pl = plan({}, { exclureRecettes: tousLesPlats });
  expect(pl.jours).toEqual([]);
  expect(pl.faisable).toBe(false);
  expect(pl.avertissements[0].code).toBe('aucune_recette');
});

test('répétitions inévitables (6 repas sans gluten, lait ni œuf) : signalées', () => {
  const pl = plan({ repas: 6, budget: 90, allergies: ['gluten', 'lait', 'oeuf'] });
  expect(pl.avertissements.map((a) => a.code)).toEqual(expect.arrayContaining(['repli_petit_dejeuner', 'repetitions']));
});

test.each(profilsFaisables.map((p) => [JSON.stringify(p), p]))(
  'paquets entiers, profil %s : ticket jamais plus haut, protéines et calories tenues',
  (_, p) => {
    const avant = plan(p, { paquets: false });
    const apres = plan(p);
    expect(listeDeCourses(apres).total).toBeLessThanOrEqual(listeDeCourses(avant).total);
    expect(apres.moyenne.proteines).toBeGreaterThanOrEqual(Math.min(avant.moyenne.proteines, apres.cibles.proteines * 0.97) - 1e-6);
    expect(Math.abs(apres.moyenne.kcal / apres.cibles.calories - 1)).toBeLessThan(0.05);
    // Pas de nouveau doublon dans une journée (à 6 repas, le choix de collations en impose déjà).
    const distinctes = (j) => new Set(j.repas.map((r) => r.recetteId)).size;
    apres.jours.forEach((j, i) => expect(distinctes(j)).toBeGreaterThanOrEqual(distinctes(avant.jours[i])));
  }
);

test('la réduction du ticket garde les recettes favorites demandées au coach', () => {
  const favoriserRecettes = ['pates_thon', 'pates_bolognaise'];
  const nb = (pl) => favoriserRecettes.reduce((s, id) => s + (pl.occurrences[id] ?? 0), 0);
  const avant = plan({ budget: 60 }, { favoriserRecettes, paquets: false });
  const apres = plan({ budget: 60 }, { favoriserRecettes });
  expect(nb(avant)).toBeGreaterThan(0);
  expect(nb(apres)).toBeGreaterThanOrEqual(nb(avant));
});

test('budget déclaré trop bas à tort par le premier essai : une autre recherche trouve la semaine', () => {
  // Profil de l'audit (58 kg, 165 cm, prise de masse, 4 repas sans gluten), au budget où le premier essai échoue encore.
  const p = { age: 20, taille: 165, poids: 58, seances: 2, repas: 4, budget: 36, allergies: ['gluten'] };
  expect(plan(p, { insister: false, paquets: false }).faisable).toBe(false);
  const pl = plan(p);
  expect(pl.faisable).toBe(true);
  verifierContraintes(pl);
});
