import { calculerCibles, expliquerCalcul, facteurActivite, metabolismeDeBase } from './nutrition';

// Valeurs calculées à la main (détail en commentaire).

test('homme, 20 ans, 178 cm, 72 kg, 3 séances, prise de masse', () => {
  const profil = { sexe: 'homme', age: 20, taille: 178, poids: 72, seances: 3, objectif: 'prise' };
  // MB = 720 + 1112,5 − 100 + 5 = 1737,5
  expect(metabolismeDeBase(profil)).toBeCloseTo(1737.5, 6);
  const c = calculerCibles(profil);
  // dépense = 1737,5 × 1,55 = 2693,125 ; cible = × 1,10 = 2962,44
  expect(c.metabolisme).toBe(1738);
  expect(c.facteur).toBe(1.55);
  expect(c.depense).toBe(2693);
  expect(c.calories).toBe(2962);
  // P = 1,8 × 72 = 129,6 ; L = 0,8 × 72 = 57,6 ; G = (2962,44 − 518,4 − 518,4) / 4 = 481,4
  expect(c.proteines).toBe(130);
  expect(c.lipides).toBe(58);
  expect(c.glucides).toBe(481);
  expect(c.formule).toBe('homme');
});

test('femme, 22 ans, 165 cm, 58 kg, 4 séances, maintien', () => {
  const profil = { sexe: 'femme', age: 22, taille: 165, poids: 58, seances: 4, objectif: 'maintien' };
  // MB = 580 + 1031,25 − 110 − 161 = 1340,25 ; × 1,55 = 2077,39
  const c = calculerCibles(profil);
  expect(c.metabolisme).toBe(1340);
  expect(c.calories).toBe(2077);
  // P = 92,8 ; L = 46,4 ; G = (2077,39 − 371,2 − 417,6) / 4 = 322,1
  expect(c.proteines).toBe(93);
  expect(c.lipides).toBe(46);
  expect(c.glucides).toBe(322);
});

test('« autre » : moyenne des deux formules, 1 séance, perte de poids', () => {
  const profil = { sexe: 'autre', age: 30, taille: 170, poids: 70, seances: 1, objectif: 'perte' };
  // homme 1617,5 ; femme 1451,5 ; moyenne 1534,5 ; × 1,375 = 2109,94 ; × 0,8 = 1687,95
  expect(metabolismeDeBase(profil)).toBeCloseTo(1534.5, 6);
  const c = calculerCibles(profil);
  expect(c.formule).toBe('moyenne');
  expect(c.calories).toBe(1688);
  // P = 2,0 × 70 = 140 ; L = 56 ; G = (1687,95 − 560 − 504) / 4 = 156,0
  expect(c.proteines).toBe(140);
  expect(c.lipides).toBe(56);
  expect(c.glucides).toBe(156);
});

test('facteur d’activité selon le nombre de séances', () => {
  expect([1, 2, 3, 4, 5, 6].map((n) => facteurActivite(n).facteur)).toEqual([
    1.375, 1.375, 1.55, 1.55, 1.725, 1.725,
  ]);
});

test('les macros redonnent la cible calorique à l’arrondi près', () => {
  const c = calculerCibles({ sexe: 'homme', age: 25, taille: 182, poids: 85, seances: 5, objectif: 'prise' });
  const total = c.proteines * 4 + c.glucides * 4 + c.lipides * 9;
  expect(Math.abs(total - c.calories)).toBeLessThanOrEqual(15);
});

test('poids très élevé en perte : protéines et lipides plafonnés, 20 % de glucides gardés', () => {
  const profil = { sexe: 'femme', age: 80, taille: 140, poids: 200, seances: 1, objectif: 'perte' };
  // MB = 2000 + 875 − 400 − 161 = 2314 ; × 1,375 × 0,8 = 2545,4 ; 2,0 g/kg + 0,8 g/kg feraient 3040 kcal
  const c = calculerCibles(profil);
  expect(c.plafonne).toBe(true);
  expect(c.calories).toBe(2545);
  expect(c.glucides * 4).toBeGreaterThanOrEqual(Math.floor(0.2 * c.calories) - 4);
  expect(c.proteinesParKg).toBeLessThan(2.0);
});

test('le dernier poids du suivi remplace celui du profil', () => {
  const profil = { sexe: 'homme', age: 20, taille: 178, poids: 72, seances: 3, objectif: 'prise' };
  const c = calculerCibles(profil, 75);
  // MB = 750 + 1112,5 − 100 + 5 = 1767,5 ; × 1,55 × 1,1 = 3013,6
  expect(c.calories).toBe(3014);
  expect(c.proteines).toBe(135);
});

test('l’explication reprend chaque étape avec les nombres du calcul', () => {
  const profil = { sexe: 'homme', age: 20, taille: 178, poids: 72, seances: 3, objectif: 'prise' };
  const etapes = expliquerCalcul(profil, calculerCibles(profil));
  expect(etapes).toHaveLength(6);
  expect(etapes[0].detail).toMatch(/10 × 72,0 \+ 6,25 × 178 − 5 × 20 \+ 5 = 1 ?738 kcal/);
  expect(etapes[2].detail).toMatch(/\+ 10 %/);
});
