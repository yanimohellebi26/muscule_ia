import { achatsSuccessifs, listeDeCourses } from '../lib/courses';
import { calculerCibles } from '../lib/nutrition';
import { planifier } from '../lib/planificateur';
import { creerEtatExemple, profilExemple } from './exemple';

const options = { cibles: calculerCibles(profilExemple), budget: profilExemple.budget, repas: profilExemple.repas, graine: 1 };
const plan = planifier(options);

test('les dépenses de l’exemple sont celles des tickets calculés, pas des chiffres inventés', () => {
  const tickets = achatsSuccessifs(plan, 4);
  creerEtatExemple().suivi.forEach((e, i) => expect(Math.abs(e.depenses - tickets[i])).toBeLessThan(0.006));
});

test('ticket de l’exemple : au-dessus du budget, mais nettement sous celui du planificateur sans les paquets', () => {
  const avant = listeDeCourses(planifier({ ...options, paquets: false })).total;
  const apres = listeDeCourses(plan).total;
  expect(avant).toBeCloseTo(68.1, 1);
  expect(apres).toBeLessThan(52);
  expect(apres).toBeGreaterThan(profilExemple.budget);
});
