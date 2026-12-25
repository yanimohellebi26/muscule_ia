import { FAMILLES, interpreterLocalement } from './coachRegles';
import { ALIMENTS } from './aliments';
import { changerLangue } from '../i18n/langue';

afterEach(() => changerLangue('fr', { memoriser: false }));

const trie = (m) => ({
  ...m,
  exclure_aliments: [...m.exclure_aliments].sort(),
  favoriser_recettes: [...m.favoriser_recettes].sort(),
});
const lire = (t) => trie(interpreterLocalement(t).modifications);
const exclus = (t) => lire(t).exclure_aliments;
const avecAllergene = (a) => ALIMENTS.filter((x) => x.allergenes.includes(a)).map((x) => x.id).sort();
const categorie = (c) => ALIMENTS.filter((x) => x.categorie === c).map((x) => x.id).sort();

// La même demande dans les deux langues donne les mêmes réglages.
test.each([
  ['Pas de poisson cette semaine', 'No fish this week'],
  ['J’ai 45 € cette semaine', 'I have €45 this week'],
  ['max 22,50 euros', 'max 22.50 euros'],
  ['Plus de petits-déjeuners sucrés', 'More sweet breakfasts'],
  ['pas de petit-déjeuner sucré', 'no sweet breakfast'],
  ['des petits-déjeuners salés', 'savory breakfasts'],
  ['je suis allergique au lait', "I'm allergic to milk"],
  ['je suis allergique au lait', 'I have a milk allergy'],
  ['intolérant au lactose', 'lactose intolerant'],
  ['je suis cœliaque', 'I am celiac'],
  ['allergique au lait mais pas aux œufs', 'allergic to milk but not to eggs'],
  ['pas allergique au lait mais aux œufs', 'not allergic to milk but to eggs'],
  ['Je ne suis pas allergique au lait', "I'm not allergic to milk"],
  ['pas de lait, je suis allergique', "no milk, I'm allergic"],
  ['je ne peux pas manger de fromage', "I can't eat cheese"],
  ['je suis végétarien', "I'm vegetarian"],
  ['je ne suis plus végétarien', 'I am no longer vegetarian'],
  ['je suis végétarien sauf le thon', "I'm vegetarian except for tuna"],
  ['deux repas végétariens par semaine', 'two vegetarian meals a week'],
  ['je suis vegan', 'I am vegan'],
  ['je mange halal', 'I eat halal'],
  ['Pas de viande sauf le poulet', 'No meat except chicken'],
  ['je mange de tout sauf du poisson', 'I eat everything but fish'],
  ["Je n'aime pas les œufs ni le tofu", "I don't like eggs or tofu"],
  ['je veux pas de poulet et du thon', 'no chicken and some tuna'],
  ['plus de lentilles mais pas de poulet', 'more lentils but no chicken'],
  ['moins de riz', 'less rice'],
  ['pas trop de pâtes', 'not too much pasta'],
  ['remplace le poulet par du thon', 'swap the chicken for tuna'],
  ['quel temps fait-il ?', 'what is the weather like?'],
])('« %s » et « %s » : mêmes réglages', (fr, en) => {
  expect(lire(en)).toEqual(lire(fr));
});

// Premier mot simple de chaque famille, dans chaque langue.
const mot = (f, l) =>
  f[l][0].replace(/\(\?!.*$/, '').replace(/\(\?:tree \?\)\?|\(\?:es\)\?/g, '').replace(/.\?/g, '').replace('maiz', 'maïs').trim();

test.each(FAMILLES.map((f) => [mot(f, 'fr'), mot(f, 'en'), f]))('famille « %s » / « %s »', (fr, en, f) => {
  const attendus = [...new Set(f.ids)].sort();
  expect(attendus.length).toBeGreaterThan(0);
  expect(exclus(`pas de ${fr} cette semaine`)).toEqual(attendus);
  expect(exclus(`no ${en} this week`)).toEqual(attendus);
  const allergie = [...new Set(f.allergie ?? f.ids)].sort();
  expect(exclus(`je suis allergique : ${fr}`)).toEqual(allergie);
  expect(exclus(`I'm allergic to ${en}`)).toEqual(allergie);
});

test('chaque aliment de la base peut être retiré par son nom dans les deux langues, sauf le condiment et le gras', () => {
  const cites = new Set(FAMILLES.flatMap((f) => f.ids));
  const oublies = ALIMENTS.filter((a) => !cites.has(a.id)).map((a) => a.id);
  expect(oublies.sort()).toEqual(['huile_colza', 'legumes_couscous', 'sucre']);
});

test.each([
  ['no fish', categorie('poisson')],
  ['fish-free please', categorie('poisson')],
  ['I hate fish', categorie('poisson')],
  ['I cant stand fish', categorie('poisson')],
  ["please don't give me any more fish", categorie('poisson')],
  ['dairy-free and nut-free', [...new Set([...avecAllergene('lait'), ...avecAllergene('arachide')])].sort()],
  ['gluten free breakfasts with eggs', avecAllergene('gluten')],
  ['no milk (allergy)', avecAllergene('lait')],
  ['peanuts, I am allergic', avecAllergene('arachide')],
  ['severe egg allergy, love pasta', avecAllergene('oeuf')],
  ['no peanut butter', ['beurre_cacahuete']],
  ['no butter', ['beurre']],
  ['no soy milk', avecAllergene('soja')],
  ['no green beans', ['haricots_verts']],
  ['no beans', ['haricots_rouges']],
  ['no split peas', ['pois_casses']],
  ['tuna instead of chicken', ['poulet_filet']],
  ['I am not vegetarian', []],
  ['meatless mondays', []],
  ['I do not mind fish', []],
  ['fish is fine', []],
  ['no problem with fish', []],
  ["I'm allergic to poisson", categorie('poisson')],
])('anglais, aliments retirés : « %s »', (phrase, attendus) => {
  expect(exclus(phrase)).toEqual(attendus);
});

test('l’anglais est compris sur un écran français, et l’inverse', () => {
  expect(exclus('no fish this week')).toEqual(categorie('poisson'));
  changerLangue('en', { memoriser: false });
  expect(exclus('pas de poisson cette semaine')).toEqual(categorie('poisson'));
  expect(interpreterLocalement('pas de poisson').explication).toMatch(/^Removed: Canned tuna/);
});

test('messages en anglais', () => {
  changerLangue('en', { memoriser: false });
  expect(interpreterLocalement("I'm allergic to milk").explication).toMatch(/Tick this allergy in your profile/);
  const inconnu = interpreterLocalement("I'm allergic to kiwi");
  expect(inconnu.vide).toBe(true);
  expect(inconnu.explication).toMatch(/did not recognize that allergen/);
  const mixte = interpreterLocalement("I'm allergic to kiwi and no fish");
  expect(mixte.modifications.exclure_aliments.sort()).toEqual(categorie('poisson'));
  expect(mixte.explication).toMatch(/did not recognize that allergen/);
  const dollars = interpreterLocalement('I have $45 this week');
  expect(dollars.vide).toBe(true);
  expect(dollars.explication).toMatch(/Prices are in euros/);
  expect(interpreterLocalement('€5 a week').explication).toMatch(/between €15 and €150/);
});
