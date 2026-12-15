import { validerChamp, validerProfil, profilVersValeurs } from './profil';

const valide = {
  age: '20',
  sexe: 'homme',
  taille: '178',
  poids: '72',
  objectif: 'prise',
  niveau: 'debutant',
  repas: '4',
  budget: '35',
  materiel: 'aucun',
  seances: '3',
  allergies: [],
};

test('un profil complet et dans les bornes est accepté et converti en nombres', () => {
  const { erreurs, profil } = validerProfil(valide);
  expect(erreurs).toEqual({});
  expect(profil).toMatchObject({ age: 20, taille: 178, poids: 72, repas: 4, budget: 35, seances: 3 });
});

test.each([
  ['age', '15'],
  ['age', '81'],
  ['age', '20.5'],
  ['taille', '139'],
  ['taille', '221'],
  ['poids', '39.9'],
  ['poids', '201'],
  ['budget', '14'],
  ['budget', '151'],
  ['repas', '1'],
  ['repas', '7'],
  ['seances', '0'],
  ['seances', '7'],
  ['age', ''],
  ['poids', 'abc'],
])('%s = « %s » est refusé', (champ, valeur) => {
  expect(validerChamp(champ, valeur)).toMatch(/entre/);
});

test.each([
  ['age', '16'],
  ['age', '80'],
  ['taille', '140'],
  ['taille', '220'],
  ['poids', '40'],
  ['poids', '72,5'],
  ['budget', '15'],
  ['budget', '150'],
  ['repas', '2'],
  ['repas', '6'],
  ['seances', '1'],
  ['seances', '6'],
])('%s = « %s » est accepté (bornes incluses)', (champ, valeur) => {
  expect(validerChamp(champ, valeur)).toBeNull();
});

test('les choix vides ou inconnus sont refusés, chacun avec son message', () => {
  const { erreurs, profil } = validerProfil({ ...valide, sexe: '', materiel: 'garage', allergies: ['chocolat'] });
  expect(profil).toBeNull();
  expect(Object.keys(erreurs).sort()).toEqual(['allergies', 'materiel', 'sexe']);
});

test('un profil enregistré se recharge dans le formulaire', () => {
  const { profil } = validerProfil({ ...valide, allergies: ['lait'] });
  expect(profilVersValeurs(profil)).toEqual({ ...valide, allergies: ['lait'] });
});
