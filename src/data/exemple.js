import { ajouterSemaines, lundiDe } from '../lib/dates';

// Profil de démonstration, chargé par « Voir un exemple ». Rien de tout cela
// n'est écrit dans le navigateur tant que le visiteur ne crée pas son profil.
export const profilExemple = {
  age: 20,
  sexe: 'homme',
  taille: 178,
  poids: 72,
  objectif: 'prise',
  niveau: 'debutant',
  repas: 4,
  budget: 50, // couvre les paquets entiers à payer en caisse la première semaine
  materiel: 'aucun',
  seances: 3,
  allergies: [],
};

// Quatre semaines de suivi qui finissent la semaine dernière, au poids du profil. Les dépenses sont
// celles que donne l'application si la semaine de l'exemple est répétée quatre fois en finissant les
// restes (achatsSuccessifs, vérifié par exemple.test.js).
const historique = [
  { poids: 70.8, depenses: 48.9 },
  { poids: 71.3, depenses: 36.48 },
  { poids: 71.5, depenses: 34.32 },
  { poids: 72.0, depenses: 39.15 },
];

export function creerEtatExemple(aujourdhui = new Date()) {
  const cetteSemaine = lundiDe(aujourdhui);
  const suivi = historique.map((e, i) => ({
    semaine: ajouterSemaines(cetteSemaine, i - historique.length),
    poids: e.poids,
    depenses: e.depenses,
  }));
  return {
    profil: { ...profilExemple },
    suivi,
    coach: {
      exclureRecettes: [],
      exclureAliments: [],
      favoriserRecettes: [],
      budgetSemaine: null,
      saveurPetitDejeuner: null,
      historique: [],
    },
    coches: {},
    graine: 1,
  };
}
