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

// Semaine de départ choisie pour contenir du poisson : la demande proposée « Pas de poisson cette
// semaine » y change donc quelque chose, et que chaque plat ait sa photo. Elle tient dans le budget comme les autres.
export const GRAINE_EXEMPLE = 1035;

// Quatre semaines de suivi qui finissent la semaine dernière, au poids du profil. Les dépenses sont
// celles que donne l'application si la semaine de l'exemple est répétée quatre fois en finissant les
// restes (achatsSuccessifs, vérifié par exemple.test.js).
const historique = [
  { poids: 70.8, depenses: 49.27 },
  { poids: 71.3, depenses: 37.84 },
  { poids: 71.5, depenses: 39.19 },
  { poids: 72.0, depenses: 33.83 },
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
    graine: GRAINE_EXEMPLE,
  };
}
