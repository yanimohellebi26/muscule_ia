import donnees from '../data/recettes.json';
import { aliment, existeAliment } from './aliments';
import { FILTRES, RECETTES, TYPES, calculerRecette, filtrerRecettes, recette } from './recettes';

test('30 recettes, identifiants uniques, les trois types représentés', () => {
  expect(RECETTES.length).toBeGreaterThanOrEqual(30);
  expect(RECETTES.length).toBeLessThanOrEqual(80);
  expect(new Set(RECETTES.map((r) => r.id)).size).toBe(RECETTES.length);
  for (const t of Object.keys(TYPES)) expect(RECETTES.some((r) => r.type === t)).toBe(true);
});

test('chaque recette cite des aliments de la base, en grammes, avec temps, ustensiles et étapes', () => {
  for (const r of donnees.recettes) {
    expect(r.ingredients.length).toBeGreaterThan(0);
    for (const i of r.ingredients) {
      expect(existeAliment(i.aliment)).toBe(true);
      expect(Number.isInteger(i.g)).toBe(true);
      expect(i.g).toBeGreaterThan(0);
    }
    expect(r.temps_min).toBeGreaterThan(0);
    expect(Array.isArray(r.ustensiles)).toBe(true);
    expect(r.etapes.length).toBeGreaterThan(0);
  }
});

test('aucune valeur nutritionnelle ni aucun prix n’est saisi dans recettes.json', () => {
  const interdits = /kcal|calorie|proteine|glucide|lipide|prix|cout/i;
  for (const r of donnees.recettes) {
    for (const cle of Object.keys(r)) expect(cle).not.toMatch(interdits);
    for (const i of r.ingredients) expect(Object.keys(i).sort()).toEqual(['aliment', 'g']);
  }
});

test('macros et coût sont la somme des ingrédients (calcul à la main sur le porridge)', () => {
  const r = recette('porridge_banane');
  const att = { kcal: 0, proteines: 0, cout: 0 };
  for (const { aliment: id, g } of r.ingredients) {
    const a = aliment(id);
    att.kcal += (a.pour100g.energie_kcal * g) / 100;
    att.proteines += (a.pour100g.proteines * g) / 100;
    att.cout += ((g / 1000) * a.prix_kg) / (a.part_comestible ?? 1);
  }
  expect(r.par_portion.kcal).toBeCloseTo(att.kcal, 6);
  expect(r.par_portion.proteines).toBeCloseTo(att.proteines, 6);
  expect(r.par_portion.cout).toBeCloseTo(att.cout, 6);
  // Deux portions coûtent deux fois plus
  expect(calculerRecette(r, 2).cout).toBeCloseTo(2 * att.cout, 6);
});

test('allergènes et étiquettes sont déduits des aliments', () => {
  expect(recette('pates_thon').par_portion.allergenes).toEqual(['gluten', 'poisson']);
  expect(recette('pates_thon').etiquettes.vegetarien).toBe(false);
  expect(recette('dahl_lentilles').etiquettes).toMatchObject({
    vegetarien: true,
    sans_lactose: true,
    sans_gluten: true,
    petit_budget: true,
    riche_proteines: true,
  });
  expect(recette('gratin_pates_jambon').etiquettes.sans_lactose).toBe(false);
});

test('les filtres se cumulent', () => {
  const veg = filtrerRecettes(RECETTES, { filtres: ['vegetarien'] });
  expect(veg.every((r) => r.etiquettes.vegetarien)).toBe(true);
  const vegSansLactoseProt = filtrerRecettes(RECETTES, { filtres: ['vegetarien', 'sans_lactose', 'riche_proteines'] });
  expect(vegSansLactoseProt.length).toBeLessThan(veg.length);
  expect(vegSansLactoseProt.map((r) => r.id)).toContain('dahl_lentilles');
  expect(filtrerRecettes(RECETTES, { type: 'collation' }).every((r) => r.type === 'collation')).toBe(true);
  expect(filtrerRecettes(RECETTES, { texte: 'pois chiches' }).map((r) => r.id)).toEqual(
    expect.arrayContaining(['couscous_pois_chiches', 'houmous_carottes'])
  );
  for (const f of FILTRES) expect(filtrerRecettes(RECETTES, { filtres: [f.id] }).length).toBeGreaterThan(0);
});

test('chaque recette adaptée cite sa source, son adresse, sa licence et ce qui a changé', () => {
  const adaptees = donnees.recettes.filter((r) => 'source' in r);
  for (const { source } of adaptees) {
    expect(source.titre).toMatch(/\S/);
    expect(source.url).toMatch(/^https:\/\/(fr|en)\.wikibooks\.org\/wiki\//);
    expect(source.licence).toBe('CC BY-SA 4.0');
    expect(source.changements).toMatch(/\S/);
  }
});

test('la recherche ignore les accents et l’ordre des mots', () => {
  const ids = (texte) => filtrerRecettes(RECETTES, { texte }).map((r) => r.id);
  expect(ids('oeufs epinards')).toContain('pates_epinards_oeuf');
  expect(ids('Œufs épinards')).toEqual(ids('oeufs epinards'));
  expect(ids('zzz')).toEqual([]);
});
