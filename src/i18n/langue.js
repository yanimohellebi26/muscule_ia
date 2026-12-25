// Langue de l'interface : celle du navigateur (français, sinon anglais), puis celle que l'on choisit
// dans l'en-tête. Seul un choix explicite est mémorisé.
// Sans React ni navigateur (scripts de mesure), tout reste en français.

export const LANGUES = ['fr', 'en'];
export const CLE_LANGUE = 'nutrimind:langue';

export function langueInitiale() {
  if (typeof window === 'undefined') return 'fr';
  try {
    const choisie = window.localStorage.getItem(CLE_LANGUE);
    if (LANGUES.includes(choisie)) return choisie;
  } catch {
    // stockage désactivé : on suit le navigateur
  }
  const preferees = window.navigator.languages?.length ? window.navigator.languages : [window.navigator.language ?? ''];
  const connue = preferees.map((l) => l.slice(0, 2).toLowerCase()).find((l) => LANGUES.includes(l));
  return connue ?? 'en';
}

let langue = langueInitiale();
const abonnes = new Set();

export const langueActuelle = () => langue;
export const localeActuelle = () => (langue === 'en' ? 'en-US' : 'fr-FR');

export function abonner(f) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

export function changerLangue(l, { memoriser = true } = {}) {
  if (!LANGUES.includes(l)) return;
  langue = l;
  if (memoriser) {
    try {
      window.localStorage.setItem(CLE_LANGUE, l);
    } catch {
      // stockage plein ou désactivé : le choix vaut pour cette visite
    }
  }
  abonnes.forEach((f) => f());
}

// Texte écrit sur place, dans les deux langues.
export const tr = (fr, en) => (langue === 'en' ? en : fr);

// Copie d'un objet dont les champs traduits suivent la langue affichée au moment où on les lit.
// Une copie par { ...objet } fige la langue : appeler bilingue en dernier.
export function bilingue(objet, anglais) {
  const copie = { ...objet };
  Object.keys(anglais).forEach((champ) => {
    Object.defineProperty(copie, champ, { enumerable: true, get: () => tr(objet[champ], anglais[champ]) });
  });
  return copie;
}
