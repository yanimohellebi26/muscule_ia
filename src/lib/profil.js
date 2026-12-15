// Définition et validation du profil. Pas de nom, pas d'e-mail, pas de mot de passe.

export const ALLERGENES = [
  { id: 'gluten', libelle: 'Gluten' },
  { id: 'lait', libelle: 'Lait et lactose' },
  { id: 'oeuf', libelle: 'Œufs' },
  { id: 'poisson', libelle: 'Poisson' },
  { id: 'arachide', libelle: 'Arachide' },
  { id: 'fruits_a_coque', libelle: 'Fruits à coque' },
  { id: 'soja', libelle: 'Soja' },
  { id: 'sesame', libelle: 'Sésame' },
];

export const CHOIX = {
  sexe: [
    { id: 'homme', libelle: 'Homme' },
    { id: 'femme', libelle: 'Femme' },
    { id: 'autre', libelle: 'Autre' },
  ],
  objectif: [
    { id: 'prise', libelle: 'Prise de masse' },
    { id: 'maintien', libelle: 'Maintien' },
    { id: 'perte', libelle: 'Perte de poids' },
  ],
  niveau: [
    { id: 'debutant', libelle: 'Débutant' },
    { id: 'intermediaire', libelle: 'Intermédiaire' },
    { id: 'avance', libelle: 'Avancé' },
  ],
  materiel: [
    { id: 'aucun', libelle: 'Aucun' },
    { id: 'maison', libelle: 'Matériel maison' },
    { id: 'salle', libelle: 'Salle de sport' },
  ],
};

// Bornes des champs numériques : [min, max, entier, message]
export const BORNES = {
  age: { min: 16, max: 80, entier: true, message: 'Indique un âge entre 16 et 80 ans.' },
  taille: { min: 140, max: 220, entier: false, message: 'Indique une taille entre 140 et 220 cm.' },
  poids: { min: 40, max: 200, entier: false, message: 'Indique un poids entre 40 et 200 kg.' },
  budget: { min: 15, max: 150, entier: false, message: 'Indique un budget entre 15 et 150 € par semaine.' },
  repas: { min: 2, max: 6, entier: true, message: 'Choisis entre 2 et 6 repas par jour.' },
  seances: { min: 1, max: 6, entier: true, message: 'Choisis entre 1 et 6 séances par semaine.' },
};

const MESSAGES_CHOIX = {
  sexe: 'Choisis une option : elle sert au calcul du métabolisme.',
  objectif: 'Choisis un objectif.',
  niveau: 'Choisis ton niveau.',
  materiel: 'Indique le matériel dont tu disposes.',
};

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
    return Array.isArray(valeur) && valeur.every((a) => ids.includes(a)) ? null : 'Allergène inconnu.';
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

const nf = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });

// Une phrase lisible qui résume le profil.
export function resumeProfil(profil, poids = profil.poids) {
  const sexe = { homme: 'Homme', femme: 'Femme', autre: 'Personne' }[profil.sexe] ?? 'Personne';
  const materiel = { aucun: 'sans matériel', maison: 'avec du matériel maison', salle: 'en salle' }[profil.materiel];
  return (
    `${sexe} de ${profil.age} ans, ${nf(profil.taille)} cm, ${nf(poids)} kg. ` +
    `${libelleChoix('objectif', profil.objectif)}, ${profil.seances} séance${profil.seances > 1 ? 's' : ''} par semaine ${materiel}, ` +
    `${profil.repas} repas par jour, ${nf(profil.budget)} € de courses par semaine.`
  );
}
