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
  budget: 35,
  materiel: 'aucun',
  seances: 3,
  allergies: [],
};

// Quatre semaines de suivi qui finissent la semaine dernière, au poids du profil.
const historique = [
  { poids: 70.8, depenses: 33.9 },
  { poids: 71.3, depenses: 36.2 },
  { poids: 71.5, depenses: 34.4 },
  { poids: 72.0, depenses: 35.1 },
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
