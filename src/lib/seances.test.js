import { EXERCICES, GROUPES, conseilProgression, genererProgramme, libellePrescription, volumeParGroupe } from './seances';

const MATERIELS = ['aucun', 'maison', 'salle'];
const NIVEAUX = ['debutant', 'intermediaire', 'avance'];
const RANG = { debutant: 1, intermediaire: 2, avance: 3 };
const tous = MATERIELS.flatMap((materiel) =>
  NIVEAUX.flatMap((niveau) => [1, 2, 3, 4, 5, 6].map((seances) => ({ materiel, niveau, seances })))
);
const principaux = (s) => new Set(s.exercices.flatMap((e) => e.groupes));

test('bibliothèque : identifiants uniques et groupes connus', () => {
  expect(new Set(EXERCICES.map((e) => e.id)).size).toBe(EXERCICES.length);
  for (const e of EXERCICES) {
    for (const g of [...e.groupes, ...e.secondaires]) expect(Object.keys(GROUPES)).toContain(g);
  }
});

test.each(tous)('$materiel, $niveau, $seances séance(s) : faisable et sans doublon', (profil) => {
  const p = genererProgramme(profil);
  expect(p.seances).toHaveLength(profil.seances);
  expect(new Set(p.seances.map((s) => s.jour)).size).toBe(profil.seances);
  for (const s of p.seances) {
    expect(new Set(s.exercices.map((e) => e.id)).size).toBe(s.exercices.length);
    for (const e of s.exercices) {
      expect(e.materiel).toContain(profil.materiel);
      expect(e.niveau).toBeLessThanOrEqual(RANG[profil.niveau]);
      expect(e.series).toBeGreaterThan(0);
    }
  }
});

test.each(tous.filter((p) => p.seances >= 2))(
  '$materiel, $niveau, $seances séances : tous les groupes travaillent, poussée et tirage équilibrés',
  (profil) => {
    const p = genererProgramme(profil);
    const v = volumeParGroupe(p);
    for (const g of Object.keys(GROUPES)) expect([g, v[g] > 0]).toEqual([g, true]);
    const series = (debut) =>
      p.seances.flatMap((s) => s.exercices).filter((e) => e.mouvement.startsWith(debut)).reduce((t, e) => t + e.series, 0);
    const rapport = series('poussee') / series('tirage');
    expect(rapport).toBeGreaterThanOrEqual(0.7);
    expect(rapport).toBeLessThanOrEqual(1.4);
  }
);

test('corps entier de 1 à 3 séances : jambes, poussée et tirage à chaque fois', () => {
  for (const seances of [1, 2, 3]) {
    for (const s of genererProgramme({ materiel: 'aucun', niveau: 'debutant', seances }).seances) {
      expect(s.type).toBe('complet');
      const m = s.exercices.map((e) => e.mouvement);
      expect(m.some((x) => ['squat', 'fente', 'charniere'].includes(x))).toBe(true);
      expect(m.some((x) => x.startsWith('poussee'))).toBe(true);
      expect(m.some((x) => x.startsWith('tirage'))).toBe(true);
    }
  }
});

test('structures à 4, 5 et 6 séances', () => {
  const types = (seances) => genererProgramme({ materiel: 'salle', niveau: 'intermediaire', seances }).seances.map((s) => s.type);
  expect(types(4)).toEqual(['haut', 'bas', 'haut', 'bas']);
  expect(types(5)).toEqual(['push', 'pull', 'legs', 'haut', 'bas']);
  expect(types(6)).toEqual(['push', 'pull', 'legs', 'push', 'pull', 'legs']);
});

test('push, pull et legs ne se mélangent pas', () => {
  const [push, pull, legs] = genererProgramme({ materiel: 'salle', niveau: 'avance', seances: 6 }).seances.map(principaux);
  for (const g of ['dos', 'biceps', 'quadriceps']) expect(push.has(g)).toBe(false);
  for (const g of ['pectoraux', 'triceps', 'quadriceps']) expect(pull.has(g)).toBe(false);
  for (const g of ['pectoraux', 'dos', 'epaules']) expect(legs.has(g)).toBe(false);
});

test('progression : répétitions en hausse trois semaines, puis une série de moins', () => {
  const profil = { materiel: 'maison', niveau: 'debutant', seances: 3 };
  const premier = (sem) => genererProgramme(profil, sem).seances[0].exercices[0];
  expect([1, 2, 3, 4].map((s) => [premier(s).series, premier(s).min])).toEqual([[3, 8], [3, 10], [3, 12], [2, 8]]);
  expect(libellePrescription(premier(1))).toBe('3 × 8 à 10');
  expect(conseilProgression(4, 'aucun')).toMatch(/sac plus lourd/);
  expect(conseilProgression(4, 'salle')).toMatch(/charge supplémentaire/);
});
