import { bilingue, tr } from '../i18n/langue';
import { decimal, eurosRonds } from './format';

// Définition et validation du profil. Pas de nom, pas d'e-mail, pas de mot de passe.

const libelle = (id, fr, en) => bilingue({ id, libelle: fr }, { libelle: en });

export const ALLERGENES = [
  libelle('gluten', 'Gluten', 'Gluten'),
  libelle('lait', 'Lait et lactose', 'Milk and lactose'),
  libelle('oeuf', 'Œufs', 'Eggs'),
  libelle('poisson', 'Poisson', 'Fish'),
  libelle('arachide', 'Arachide', 'Peanuts'),
  libelle('fruits_a_coque', 'Fruits à coque', 'Tree nuts'),
  libelle('soja', 'Soja', 'Soy'),
  libelle('sesame', 'Sésame', 'Sesame'),
];

export const CHOIX = {
  sexe: [
    libelle('homme', 'Homme', 'Male'),
    libelle('femme', 'Femme', 'Female'),
    libelle('autre', 'Autre', 'Other'),
  ],
  objectif: [
    libelle('prise', 'Prise de masse', 'Build muscle'),
    libelle('maintien', 'Maintien', 'Maintain'),
    libelle('perte', 'Perte de poids', 'Lose weight'),
  ],
  niveau: [
    libelle('debutant', 'Débutant', 'Beginner'),
    libelle('intermediaire', 'Intermédiaire', 'Intermediate'),
    libelle('avance', 'Avancé', 'Advanced'),
  ],
  materiel: [
    libelle('aucun', 'Aucun', 'None'),
    libelle('maison', 'Matériel maison', 'Home equipment'),
    libelle('salle', 'Salle de sport', 'Gym'),
  ],
};

// Bornes des champs numériques : [min, max, entier, message]
export const BORNES = {
  age: bilingue(
    { min: 16, max: 80, entier: true, message: 'Indique un âge entre 16 et 80 ans.' },
    { message: 'Enter an age between 16 and 80.' }
  ),
  taille: bilingue(
    { min: 140, max: 220, entier: false, message: 'Indique une taille entre 140 et 220 cm.' },
    { message: 'Enter a height between 140 and 220 cm.' }
  ),
  poids: bilingue(
    { min: 40, max: 200, entier: false, message: 'Indique un poids entre 40 et 200 kg.' },
    { message: 'Enter a weight between 40 and 200 kg.' }
  ),
  budget: bilingue(
    { min: 15, max: 150, entier: false, message: 'Indique un budget entre 15 et 150 € par semaine.' },
    { message: 'Enter a budget between €15 and €150 per week.' }
  ),
  repas: bilingue(
    { min: 2, max: 6, entier: true, message: 'Choisis entre 2 et 6 repas par jour.' },
    { message: 'Choose 2 to 6 meals a day.' }
  ),
  seances: bilingue(
    { min: 1, max: 6, entier: true, message: 'Choisis entre 1 et 6 séances par semaine.' },
    { message: 'Choose 1 to 6 workouts a week.' }
  ),
};

const MESSAGES_CHOIX = bilingue(
  {
    sexe: 'Choisis une option : elle sert au calcul du métabolisme.',
    objectif: 'Choisis un objectif.',
    niveau: 'Choisis ton niveau.',
    materiel: 'Indique le matériel dont tu disposes.',
  },
  {
    sexe: 'Choose an option: it is used to estimate your metabolism.',
    objectif: 'Choose a goal.',
    niveau: 'Choose your level.',
    materiel: 'Choose the equipment you have.',
  }
);

export const valeursVides = {
  age: '',
  sexe: '',
  taille: '',
  poids: '',
  objectif: '',
  niveau: '',
  repas: '',
  budget: '',
  materiel: '',
  seances: '',
  allergies: [],
};

function lireNombre(brut) {
  if (brut === '' || brut === null || brut === undefined) return NaN;
  const texte = String(brut).trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(texte)) return NaN;
  return Number(texte);
}

export function validerChamp(nom, valeur) {
  if (BORNES[nom]) {
    const b = BORNES[nom];
    const n = lireNombre(valeur);
    if (Number.isNaN(n) || n < b.min || n > b.max || (b.entier && !Number.isInteger(n))) return b.message;
    return null;
  }
  if (CHOIX[nom]) {
    return CHOIX[nom].some((c) => c.id === valeur) ? null : MESSAGES_CHOIX[nom];
  }
  if (nom === 'allergies') {
    const ids = ALLERGENES.map((a) => a.id);
    return Array.isArray(valeur) && valeur.every((a) => ids.includes(a)) ? null : tr('Allergène inconnu.', 'Unknown allergen.');
  }
  return null;
}

// Renvoie { erreurs, profil } : profil vaut null tant qu'il reste une erreur.
export function validerProfil(valeurs) {
  const erreurs = {};
  for (const nom of Object.keys(valeursVides)) {
    const message = validerChamp(nom, valeurs[nom]);
    if (message) erreurs[nom] = message;
  }
  if (Object.keys(erreurs).length > 0) return { erreurs, profil: null };
  const profil = {
    age: lireNombre(valeurs.age),
    sexe: valeurs.sexe,
    taille: lireNombre(valeurs.taille),
    poids: lireNombre(valeurs.poids),
    objectif: valeurs.objectif,
    niveau: valeurs.niveau,
    repas: lireNombre(valeurs.repas),
    budget: lireNombre(valeurs.budget),
    materiel: valeurs.materiel,
    seances: lireNombre(valeurs.seances),
    allergies: [...valeurs.allergies],
  };
  return { erreurs, profil };
}

export function profilVersValeurs(profil) {
  if (!profil) return { ...valeursVides };
  const v = { ...valeursVides };
  for (const nom of Object.keys(valeursVides)) {
    if (nom === 'allergies') v.allergies = [...(profil.allergies || [])];
    else if (profil[nom] !== undefined && profil[nom] !== null) v[nom] = String(profil[nom]);
  }
  return v;
}

export function libelleChoix(nom, id) {
  return CHOIX[nom]?.find((c) => c.id === id)?.libelle ?? id;
}

// Une phrase lisible qui résume le profil.
export function resumeProfil(profil, poids = profil.poids) {
  const { age, seances, repas } = profil;
  const objectif = libelleChoix('objectif', profil.objectif);
  const sexe = {
    homme: tr('Homme', 'Male'),
    femme: tr('Femme', 'Female'),
    autre: tr('Personne', 'Person'),
  };
  const materiel = {
    aucun: tr('sans matériel', 'without equipment'),
    maison: tr('avec du matériel maison', 'with home equipment'),
    salle: tr('en salle', 'at the gym'),
  }[profil.materiel];
  const qui = sexe[profil.sexe] ?? sexe.autre;
  return tr(
    `${qui} de ${age} ans, ${decimal(profil.taille)} cm, ${decimal(poids)} kg. ` +
      `${objectif}, ${seances} séance${seances > 1 ? 's' : ''} par semaine ${materiel}, ` +
      `${repas} repas par jour, ${eurosRonds(profil.budget)} de courses par semaine.`,
    `${qui}, ${age} years old, ${decimal(profil.taille)} cm, ${decimal(poids)} kg. ` +
      `${objectif}, ${seances} workout${seances > 1 ? 's' : ''} a week ${materiel}, ` +
      `${repas} meals a day, ${eurosRonds(profil.budget)} of groceries a week.`
  );
}
