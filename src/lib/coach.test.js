import { demanderAuCoach, expliquerLocalement, interpreterLocalement } from './coach';
import { ALIMENTS } from './aliments';
import { calculerCibles } from './nutrition';
import { planifier } from './planificateur';
import { recette } from './recettes';
import { exemplesDeDemandes } from '../components/specific/Coach/Coach';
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

const avecAllergene = (a) => ALIMENTS.filter((x) => x.allergenes.includes(a)).map((x) => x.id).sort();
const deCategorie = (...c) => ALIMENTS.filter((x) => c.includes(x.categorie)).map((x) => x.id).sort();
const exclus = (t) => [...m(t).exclure_aliments].sort();

test('allergies : tous les aliments qui contiennent l’allergène sont retirés', () => {
  expect(exclus('je suis allergique au lait')).toEqual(avecAllergene('lait'));
  expect(exclus('intolérant au lactose')).toEqual(avecAllergene('lait'));
  expect(exclus('je suis cœliaque')).toEqual(avecAllergene('gluten'));
  expect(exclus('allergique au lait mais pas aux œufs')).toEqual(avecAllergene('lait'));
  expect(interpreterLocalement('je suis allergique au lait').explication).toMatch(/dans ton profil/);
  expect(interpreterLocalement('Je ne suis pas allergique au lait').vide).toBe(true);
  const inconnu = interpreterLocalement('je suis allergique au kiwi');
  expect(inconnu.vide).toBe(true);
  expect(inconnu.explication).toMatch(/pas reconnu cet allergène/);
});

test('régimes', () => {
  const chair = deCategorie('viande', 'poisson');
  expect(exclus('je suis végétarien')).toEqual(chair);
  expect(exclus('pas de viande car je suis végétarien')).toEqual(chair);
  expect(exclus('je suis végétarien sauf le thon')).toEqual(chair.filter((id) => id !== 'thon'));
  expect(exclus('je suis vegan')).toEqual([...new Set([...chair, ...avecAllergene('lait'), 'oeufs', 'miel'])].sort());
  expect(exclus('je mange halal')).toEqual(['jambon']);
  expect(interpreterLocalement('je ne suis plus végétarien').vide).toBe(true);
  const envie = m('deux repas végétariens par semaine');
  expect(envie.exclure_aliments).toEqual([]);
  expect(envie.favoriser_recettes).toContain('dahl_lentilles');
});

test('négations et réductions', () => {
  expect(exclus('stop au poulet')).toEqual(['poulet_filet']);
  expect(exclus('Pas de viande sauf le poulet')).toEqual(deCategorie('viande').filter((id) => id !== 'poulet_filet'));
  expect(exclus('je mange de tout sauf du poisson')).toEqual(deCategorie('poisson'));
  expect(exclus('je n’aime pas le poulet et les sardines')).toEqual(['poulet_filet', 'sardines']);
  const contraste = m('je veux pas de poulet et du thon');
  expect(contraste.exclure_aliments).toEqual(['poulet_filet']);
  expect(contraste.favoriser_recettes).toEqual(['pates_thon', 'salade_riz_thon']);
  expect(m('moins de 30 € et du poulet').favoriser_recettes).not.toContain('dahl_lentilles');
});

test.each(['moins de riz', 'pas trop de riz'])('« %s » : le riz revient moins souvent, sans disparaître des recettes permises', (phrase) => {
  const x = m(phrase);
  expect(x.exclure_aliments).toEqual([]);
  const options = { cibles: calculerCibles(profilExemple), budget: 35, repas: 4 };
  const repasAvecRiz = (autres) =>
    [1, 2, 3, 4, 5]
      .flatMap((graine) => planifier({ ...options, graine, ...autres }).jours.flatMap((j) => j.repas))
      .filter((r) => recette(r.recetteId).ingredients.some((i) => i.aliment === 'riz_blanc')).length;
  expect(repasAvecRiz({ favoriserRecettes: x.favoriser_recettes })).toBeLessThan(repasAvecRiz({}));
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

test('une allergie oubliée par Gemini est retirée par les règles', async () => {
  const oubli = { exclure_recettes: [], exclure_aliments: [], favoriser_recettes: [], budget_semaine: null, saveur_petit_dejeuner: null };
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ modifications: oubli, explication: 'Compris.' }) }));
  const r = await demanderAuCoach('je suis allergique au lait');
  expect(r.modifications.exclure_aliments).toEqual(m('je suis allergique au lait').exclure_aliments);
  expect(r.modifications.exclure_aliments.length).toBeGreaterThan(0);
  expect(r.vide).toBe(false);
  expect(r.explication).toMatch(/Retiré en plus par les règles/);
  expect(r.explication).toMatch(/Coche aussi cette allergie/);
});

test('une recette favorisée par Gemini mais interdite par les règles n’est pas gardée', async () => {
  const modifications = { ...m('x'), favoriser_recettes: ['dahl_lentilles'] };
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ modifications, explication: 'Compris.' }) }));
  expect((await demanderAuCoach('sans lentilles')).modifications.favoriser_recettes).toEqual([]);
});

test('explication locale du plan, avec les chiffres calculés', () => {
  const plan = planifier({ cibles: calculerCibles(profilExemple), budget: 35, repas: 4, graine: 1 });
  const texte = expliquerLocalement(plan, (id) => recette(id).nom);
  expect(texte).toMatch(/pour un budget de 35,00\s€/);
  expect(texte).toMatch(/moins de 10 %/);
});

test.each(exemplesDeDemandes())('exemple proposé « %s » : compris, et la semaine de démonstration reste tenable', (phrase) => {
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
