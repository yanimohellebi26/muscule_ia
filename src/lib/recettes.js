import donneesBrutes from '../data/aliments.json';
import donnees from '../data/recettes.json';
import textes from '../data/textes-en.json';
import { bilingue, tr } from '../i18n/langue';
import { aliment, coutGrammes, nutrimentsGrammes } from './aliments';
import { euros } from './format';

// Macros, coût, allergènes et étiquettes de chaque recette, calculés depuis la base d'aliments.

export const TYPES = bilingue(
  { petit_dejeuner: 'Petit-déjeuner', plat: 'Plat', collation: 'Collation' },
  { petit_dejeuner: 'Breakfast', plat: 'Main dish', collation: 'Snack' }
);

const donneesAliments = donneesBrutes.aliments;

export const SEUIL_PETIT_BUDGET = 1.5; // € par portion
export const SEUIL_PROTEINES = 25; // g par portion

export function calculerRecette(r, portions = 1) {
  const total = { kcal: 0, proteines: 0, glucides: 0, lipides: 0, fibres: 0, cout: 0 };
  const allergenes = new Set();
  const categories = new Set();
  for (const ing of r.ingredients) {
    const a = aliment(ing.aliment);
    const g = ing.g * portions;
    const n = nutrimentsGrammes(a, g);
    for (const k of ['kcal', 'proteines', 'glucides', 'lipides', 'fibres']) total[k] += n[k];
    total.cout += coutGrammes(a, g);
    a.allergenes.forEach((x) => allergenes.add(x));
    categories.add(a.categorie);
  }
  return { ...total, allergenes: [...allergenes].sort(), categories: [...categories] };
}

const sansAccent = (s) =>
  s
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/’/g, "'")
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

function enrichir(r) {
  const c = calculerRecette(r);
  const vegetarien = !c.categories.includes('viande') && !c.categories.includes('poisson');
  const etiquettes = {
    petit_budget: c.cout <= SEUIL_PETIT_BUDGET,
    riche_proteines: c.proteines >= SEUIL_PROTEINES,
    sans_lactose: !c.allergenes.includes('lait'),
    sans_gluten: !c.allergenes.includes('gluten'),
    vegetarien,
  };
  const en = textes.recettes[r.id];
  const recherche = (nom, base) => sansAccent([nom, ...r.ingredients.map((i) => base(i.aliment).nom)].join(' | '));
  return bilingue(
    {
      ...r,
      par_portion: c,
      etiquettes,
      recherche: recherche(r.nom, (id) => donneesAliments.find((a) => a.id === id)),
    },
    { ...en, ustensiles: r.ustensiles.map((u) => textes.ustensiles[u]), recherche: recherche(en.nom, (id) => textes.aliments[id]) }
  );
}

export const RECETTES = donnees.recettes.map(enrichir);

const index = new Map(RECETTES.map((r) => [r.id, r]));

export function recette(id) {
  const r = index.get(id);
  if (!r) throw new Error(`Recette inconnue : ${id}`);
  return r;
}

export function existeRecette(id) {
  return index.has(id);
}

export const FILTRES = [
  bilingue({ id: 'petit_budget', libelle: 'Petit budget' }, { libelle: 'Low cost' }),
  bilingue({ id: 'riche_proteines', libelle: 'Riche en protéines' }, { libelle: 'High protein' }),
  bilingue({ id: 'sans_lactose', libelle: 'Sans lactose' }, { libelle: 'Dairy-free' }),
  bilingue({ id: 'sans_gluten', libelle: 'Sans gluten' }, { libelle: 'Gluten-free' }),
  bilingue({ id: 'vegetarien', libelle: 'Végétarien' }, { libelle: 'Vegetarian' }),
];

export function aideFiltre(id) {
  if (id === 'petit_budget') return tr(`${euros(SEUIL_PETIT_BUDGET)} ou moins la portion`, `${euros(SEUIL_PETIT_BUDGET)} or less per serving`);
  if (id === 'riche_proteines') return tr(`${SEUIL_PROTEINES} g ou plus par portion`, `${SEUIL_PROTEINES} g or more per serving`);
  return undefined;
}

// Chaque mot tapé doit se trouver dans le nom ou les ingrédients, avec ou sans accents.
// filtres : liste d'identifiants d'étiquettes, tous exigés ; type : '' ou un type de TYPES
export function filtrerRecettes(liste, { filtres = [], type = '', texte = '' } = {}) {
  const mots = sansAccent(texte).split(/\s+/).filter(Boolean);
  return liste.filter(
    (r) =>
      (!type || r.type === type) &&
      filtres.every((f) => r.etiquettes[f]) &&
      mots.every((m) => r.recherche.includes(m))
  );
}

export function contientAllergene(r, allergenes) {
  return r.par_portion.allergenes.some((a) => allergenes.includes(a));
}

export function contientAliment(r, idsAliments) {
  return r.ingredients.some((i) => idsAliments.includes(i.aliment));
}
