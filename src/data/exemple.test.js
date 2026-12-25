import { achatsSuccessifs, listeDeCourses } from '../lib/courses';
import { calculerCibles } from '../lib/nutrition';
import { planifier } from '../lib/planificateur';
import { GRAINE_EXEMPLE, creerEtatExemple, profilExemple } from './exemple';

const options = { cibles: calculerCibles(profilExemple), budget: profilExemple.budget, repas: profilExemple.repas, graine: GRAINE_EXEMPLE };
const plan = planifier(options);

test('les dépenses de l’exemple sont celles des tickets calculés, pas des chiffres inventés', () => {
  const tickets = achatsSuccessifs(plan, 4);
  creerEtatExemple().suivi.forEach((e, i) => expect(Math.abs(e.depenses - tickets[i])).toBeLessThan(0.006));
});

test('la semaine de l’exemple tient dans son budget, paquets entiers compris', () => {
  expect(plan.faisable).toBe(true);
  expect(plan.avertissements).toEqual([]);
  expect(listeDeCourses(plan).total).toBeLessThanOrEqual(profilExemple.budget);
});

test('compter les paquets fait nettement baisser le ticket de l’exemple', () => {
  const avant = listeDeCourses(planifier({ ...options, paquets: false })).total;
  expect(listeDeCourses(plan).total).toBeLessThan(avant - 10);
});
