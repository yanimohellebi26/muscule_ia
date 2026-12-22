import { ALIMENTS, SOURCES, aliment, coutGrammes, nutrimentsGrammes } from './aliments';
import { ALLERGENES } from './profil';

test('une cinquantaine d’aliments, identifiants uniques', () => {
  expect(ALIMENTS.length).toBeGreaterThanOrEqual(45);
  expect(ALIMENTS.length).toBeLessThanOrEqual(60);
  expect(new Set(ALIMENTS.map((a) => a.id)).size).toBe(ALIMENTS.length);
});

test('les aliments de base demandés sont présents', () => {
  for (const id of [
    'riz_blanc',
    'pates',
    'flocons_avoine',
    'oeufs',
    'lentilles_vertes',
    'pois_chiches',
    'thon',
    'poulet_filet',
    'lait',
    'fromage_blanc',
    'banane',
    'haricots_verts',
  ]) {
    expect(aliment(id)).toBeDefined();
  }
});

// La colonne énergie de Ciqual suit le règlement UE 1169/2011 : 4 kcal/g pour les protéines
// et les glucides, 9 pour les lipides et 2 pour les fibres. Sans le terme des fibres, des
// légumes peu caloriques et riches en fibres s'écartent de plus de 15 %.
test.each(ALIMENTS.map((a) => [a.id, a]))('%s : énergie ≈ 4 P + 4 G + 9 L (+ 2 fibres) à 15 % près', (_, a) => {
  const p = a.pour100g;
  const calcule = 4 * p.proteines + 4 * p.glucides + 9 * p.lipides + 2 * p.fibres;
  expect(Math.abs(calcule - p.energie_kcal) / p.energie_kcal).toBeLessThanOrEqual(0.15);
});

test('chaque aliment a un code Ciqual, des valeurs pour 100 g et un nom Ciqual', () => {
  for (const a of ALIMENTS) {
    expect(Number.isInteger(a.ciqual)).toBe(true);
    expect(a.ciqual_nom).toBeTruthy();
    for (const k of ['energie_kcal', 'proteines', 'glucides', 'lipides', 'fibres']) {
      expect(typeof a.pour100g[k]).toBe('number');
      expect(a.pour100g[k]).toBeGreaterThanOrEqual(0);
    }
  }
});

test('chaque prix a une source et une date ; les prix INSEE ont leur identifiant de série', () => {
  for (const a of ALIMENTS) {
    expect(a.prix_kg).toBeGreaterThan(0);
    expect(['insee', 'estimation']).toContain(a.prix_source);
    expect(a.prix_date).toMatch(/^\d{4}-\d{2}$/);
  }
  const insee = ALIMENTS.filter((a) => a.prix_source === 'insee');
  expect(insee.length).toBeGreaterThan(0);
  for (const a of insee) expect(a.insee_idbank).toMatch(/^\d{9}$/);
  expect(SOURCES.nutrition.licence).toMatch(/Licence Ouverte/);
});

test('les allergènes utilisent les identifiants du profil', () => {
  const ids = ALLERGENES.map((a) => a.id);
  for (const a of ALIMENTS) for (const al of a.allergenes) expect(ids).toContain(al);
  expect(aliment('pates').allergenes).toContain('gluten');
  expect(aliment('thon').allergenes).toContain('poisson');
  expect(aliment('lait').allergenes).toContain('lait');
  expect(aliment('beurre_cacahuete').allergenes).toContain('arachide');
});

test('coût et nutriments se calculent au prorata des grammes', () => {
  const riz = aliment('riz_blanc');
  expect(coutGrammes(riz, 250)).toBeCloseTo(riz.prix_kg / 4, 6);
  expect(nutrimentsGrammes(riz, 50).kcal).toBeCloseTo(riz.pour100g.energie_kcal / 2, 6);
  // Banane : le prix INSEE est au kilo avec la peau
  const banane = aliment('banane');
  expect(coutGrammes(banane, 1000)).toBeCloseTo(banane.prix_kg / banane.part_comestible, 6);
});
