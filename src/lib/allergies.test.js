import { ALIMENTS, aliment } from './aliments';
import { interpreterLocalement } from './coachRegles';
import { listeDeCourses } from './courses';
import { calculerCibles } from './nutrition';
import { planifier, recettesAutorisees } from './planificateur';
import { ALLERGENES } from './profil';
import { RECETTES, recette } from './recettes';
import { profilExemple } from '../data/exemple';

// Une case cochée dans le profil retire l'aliment de tous les repas. La liste ci-dessous est écrite à la
// main, sans regarder le champ « allergenes » des données : elle le contrôle au lieu de le répéter.
const INTERDITS = {
  gluten: ['pates', 'flocons_avoine', 'semoule', 'farine', 'baguette', 'pain_de_mie_complet', 'tortillas', 'sauce_soja'],
  lait: ['lait', 'fromage_blanc', 'yaourt', 'emmental', 'beurre', 'pain_de_mie_complet'],
  oeuf: ['oeufs'],
  poisson: ['thon', 'sardines', 'colin'],
  arachide: ['beurre_cacahuete'],
  fruits_a_coque: [],
  soja: ['tofu', 'boisson_soja', 'sauce_soja'],
  sesame: [],
};

// Mots qui trahissent l'allergène dans le nom, les ingrédients ou les étapes d'une recette.
const MOTS = {
  gluten: /\b(?:bl[ée]|p[âa]tes|spaghettis?|semoule|couscous|farine|pain|baguette|tartines?|tortillas?|wraps?|avoine|muesli|porridge|pancakes?|sauce soja)/i,
  lait: /\b(?:lait(?! de coco)|fromage|yaourt|emmental|cr[èe]me|gratin|beurre(?! de cacahu))/i,
  oeuf: /œuf|oeuf|omelette/i,
  poisson: /poisson|\bthon\b|sardine|\bcolin\b|saumon/i,
  arachide: /cacahu|arachide/i,
  fruits_a_coque: /\bnoix\b|amande|noisette|cajou|pistache|p[ée]can/i,
  soja: /soja|tofu/i,
  sesame: /s[ée]same|tahin/i,
};

const IDS = ALLERGENES.map((a) => a.id);
const texte = (r) => [r.nom, ...r.etapes, r.conservation ?? '', ...r.ingredients.map((i) => aliment(i.aliment).nom)].join(' | ');
const contient = (r, allergene) => r.ingredients.some((i) => INTERDITS[allergene].includes(i.aliment));

test('les huit cases du profil sont contrôlées', () => {
  expect(Object.keys(INTERDITS).sort()).toEqual([...IDS].sort());
  expect(Object.keys(MOTS).sort()).toEqual([...IDS].sort());
});

test.each(IDS)('%s : les données marquent exactement les aliments de la liste écrite à la main', (id) => {
  expect(ALIMENTS.filter((a) => a.allergenes.includes(id)).map((a) => a.id).sort()).toEqual([...INTERDITS[id]].sort());
});

describe.each(IDS)('%s', (id) => {
  test.each(RECETTES.map((r) => [r.id, r]))('%s : retirée si elle en contient, gardée sinon', (_, r) => {
    const gardee = recettesAutorisees({ allergies: [id] }).includes(r);
    expect(gardee).toBe(!contient(r, id));
    // Une recette gardée ne cite l'allergène nulle part, pas même dans ses étapes.
    expect(gardee && MOTS[id].test(texte(r))).toBe(false);
  });
});

test('toutes les combinaisons de cases (256) : aucune recette permise ne contient un aliment interdit', () => {
  for (let masque = 0; masque < 2 ** IDS.length; masque++) {
    const allergies = IDS.filter((_, i) => masque & (1 << i));
    const fautes = recettesAutorisees({ allergies }).filter((r) => allergies.some((a) => contient(r, a)));
    expect([allergies, fautes.map((r) => r.id)]).toEqual([allergies, []]);
  }
});

// Semaines complètes : repas et liste de courses, y compris quand le budget est trop bas, quand la semaine
// est refaite, et quand une demande écrite favorise justement l'aliment interdit.
const FAVORIS = { lait: 'plus de yaourt', gluten: 'plus de pâtes', oeuf: 'plus d’œufs', poisson: 'plus de poisson', arachide: 'plus de cacahuètes', soja: 'plus de tofu' };

test.each(IDS)('semaines générées, %s : ni dans les repas, ni dans les courses', (id) => {
  const interdits = [];
  let repasVus = 0;
  for (const repas of [2, 3, 4, 5, 6]) {
    for (const [graine, budget] of [[1, 50], [2, 15], [288, 90]]) {
      const plan = planifier({
        cibles: calculerCibles(profilExemple),
        budget,
        repas,
        graine,
        allergies: [id],
        favoriserRecettes: FAVORIS[id] ? interpreterLocalement(FAVORIS[id]).modifications.favoriser_recettes : [],
      });
      const servis = plan.jours.flatMap((j) => j.repas.map((x) => recette(x.recetteId)));
      repasVus += servis.length;
      const achats = plan.jours.length ? listeDeCourses(plan).rayons.flatMap((r) => r.articles.map((a) => a.id)) : [];
      interdits.push(...servis.filter((r) => contient(r, id)).map((r) => r.id), ...achats.filter((a) => INTERDITS[id].includes(a)));
    }
  }
  expect(interdits).toEqual([]);
  expect(repasVus).toBeGreaterThan(0);
});
