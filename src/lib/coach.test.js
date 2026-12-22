import { demanderAuCoach, expliquerLocalement, interpreterLocalement } from './coach';
import { calculerCibles } from './nutrition';
import { planifier } from './planificateur';
import { recette } from './recettes';
import { EXEMPLES } from '../components/specific/Coach/Coach';
import { profilExemple } from '../data/exemple';

const m = (t) => interpreterLocalement(t).modifications;

afterEach(() => {
  delete global.fetch;
});

test('exclusions', () => {
  expect(m('Pas de poisson cette semaine').exclure_aliments).toEqual(['thon', 'sardines', 'colin']);
  expect(m("Je n'aime pas les œufs ni le tofu").exclure_aliments).toEqual(['oeufs', 'tofu']);
  expect(m('je ne veux plus de thon').exclure_aliments).toEqual(['thon']);
  expect(m('sans pommes de terre').exclure_aliments).toEqual(['pommes_de_terre']);
  expect(m('sans pomme').exclure_aliments).toEqual(['pomme']);
});

test('budget, dans les bornes du profil', () => {
  expect(m('Je n’ai que 25 €').budget_semaine).toBe(25);
  expect(m('max 22,50 euros').budget_semaine).toBe(22.5);
  const trop = interpreterLocalement('je n’ai que 5 €');
  expect(trop.vide).toBe(true);
  expect(trop.explication).toMatch(/entre 15 et 150/);
});

test('petits-déjeuners et préférences', () => {
  expect(m('plus de petit-déjeuners sucrés').saveur_petit_dejeuner).toBe('sucre');
  expect(m('pas de petit-déjeuner sucré').saveur_petit_dejeuner).toBe('sale');
  const r = m('plus de lentilles mais pas de poulet');
  expect(r.exclure_aliments).toEqual(['poulet_filet']);
  expect(r.favoriser_recettes).toContain('dahl_lentilles');
});

test('demande incomprise : aucune modification', () => {
  expect(interpreterLocalement('quel temps fait-il ?').vide).toBe(true);
});

test('service absent ou en erreur : repli sur les règles', async () => {
  expect((await demanderAuCoach('sans thon')).source).toBe('regles');
  global.fetch = jest.fn(async () => ({ ok: false, status: 503 }));
  expect((await demanderAuCoach('sans thon')).modifications.exclure_aliments).toEqual(['thon']);
});

test('service disponible : la réponse du serveur est utilisée', async () => {
  const modifications = { ...m('x'), exclure_aliments: ['colin'] };
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ modifications, explication: 'Sans colin.' }) }));
  expect(await demanderAuCoach('sans colin')).toEqual({ modifications, vide: false, explication: 'Sans colin.', source: 'gemini' });
});

test('explication locale du plan, avec les chiffres calculés', () => {
  const plan = planifier({ cibles: calculerCibles(profilExemple), budget: 35, repas: 4, graine: 1 });
  const texte = expliquerLocalement(plan, (id) => recette(id).nom);
  expect(texte).toMatch(/pour un budget de 35,00 €/);
  expect(texte).toMatch(/moins de 10 %/);
});

test.each(EXEMPLES)('exemple proposé « %s » : compris, et la semaine de démonstration reste tenable', (phrase) => {
  const x = m(phrase);
  const plan = planifier({
    cibles: calculerCibles(profilExemple),
    budget: x.budget_semaine ?? 35,
    repas: 4,
    graine: 1,
    exclureAliments: x.exclure_aliments,
    saveurPetitDejeuner: x.saveur_petit_dejeuner,
  });
  expect(interpreterLocalement(phrase).vide).toBe(false);
  expect(plan.avertissements).toEqual([]);
});
