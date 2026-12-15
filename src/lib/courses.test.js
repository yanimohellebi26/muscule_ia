import { aliment } from './aliments';
import { article, libelleQuantite, listeDeCourses, quantitesSemaine } from './courses';
import { calculerCibles } from './nutrition';
import { planifier } from './planificateur';
import { recette } from './recettes';
import { profilExemple } from '../data/exemple';

const plan = planifier({
  cibles: calculerCibles(profilExemple),
  budget: profilExemple.budget,
  repas: profilExemple.repas,
  allergies: [],
  graine: 1,
});

test('les quantités de la semaine sont la somme des ingrédients × portions', () => {
  const q = quantitesSemaine(plan);
  let attendu = 0;
  for (const j of plan.jours)
    for (const x of j.repas)
      for (const i of recette(x.recetteId).ingredients) if (i.aliment === 'flocons_avoine') attendu += i.g * x.portions;
  expect(q.get('flocons_avoine')).toBeCloseTo(attendu, 6);
});

test('arrondi au conditionnement entier, coût au prix du paquet', () => {
  const a = article('pates', 620);
  expect(a.paquets).toBe(2);
  expect(a.achat).toBe(1000);
  expect(a.cout).toBeCloseTo(aliment('pates').prix_kg, 6);
  expect(libelleQuantite(a)).toBe('2 × paquet de 500 g');
  expect(article('pates', 500).paquets).toBe(1);
});

test('vrac arrondi aux 100 g, épluchures comprises', () => {
  const banane = aliment('banane');
  const a = article('banane', 600); // 600 g mangés, 65 % comestible → 923 g à acheter
  expect(a.besoin).toBeCloseTo(600 / banane.part_comestible, 6);
  expect(a.achat).toBe(1000);
  expect(libelleQuantite(a)).toBe('1 kg');
});

test('œufs : boîtes entières et nombre d’œufs à utiliser', () => {
  const a = article('oeufs', 450); // 9 œufs de 50 g
  expect(a.paquets).toBe(2);
  expect(libelleQuantite(a)).toBe('2 × boîte de 6 (9 œufs à utiliser)');
});

test('la liste est rangée par rayon, et son total est comparé au budget', () => {
  const l = listeDeCourses(plan);
  expect(l.rayons[0].rayon).toBe('Fruits et légumes');
  const somme = l.rayons.flatMap((r) => r.articles).reduce((s, a) => s + a.cout, 0);
  expect(l.total).toBeCloseTo(somme, 6);
  expect(l.ecart).toBeCloseTo(l.total - profilExemple.budget, 6);
  // Les paquets entiers coûtent au moins autant que les quantités mangées
  expect(l.total).toBeGreaterThanOrEqual(l.totalConsomme - 1e-6);
  expect(l.nbArticles).toBe(quantitesSemaine(plan).size);
});
