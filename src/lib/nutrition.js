import { bilingue, localeActuelle, tr } from '../i18n/langue';

// Besoins énergétiques et macronutriments, calculés par formules, sans IA.
//
// 1. Métabolisme de base (MB) : équation de Mifflin-St Jeor (1990)
//      homme : 10 × poids (kg) + 6,25 × taille (cm) − 5 × âge + 5
//      femme : 10 × poids (kg) + 6,25 × taille (cm) − 5 × âge − 161
//      autre : moyenne des deux (soit une constante de −78), signalée à l'écran
// 2. Dépense journalière = MB × facteur d'activité, tiré du nombre de séances
// 3. Cible = dépense × (1 + ajustement) : +10 % en prise de masse, −20 % en perte, 0 en maintien
// 4. Protéines : 1,6 g/kg (maintien), 1,8 g/kg (prise), 2,0 g/kg (perte) ;
//    lipides : 0,8 g/kg ; glucides : le reste des calories (4 kcal/g P et G, 9 kcal/g L)

export const KCAL_PAR_G = { proteines: 4, glucides: 4, lipides: 9 };

export const ACTIVITE = [
  bilingue({ max: 2, facteur: 1.375, libelle: 'activité légère (1 à 2 séances)' }, { libelle: 'light activity (1 to 2 workouts)' }),
  bilingue({ max: 4, facteur: 1.55, libelle: 'activité modérée (3 à 4 séances)' }, { libelle: 'moderate activity (3 to 4 workouts)' }),
  bilingue({ max: 6, facteur: 1.725, libelle: 'activité élevée (5 à 6 séances)' }, { libelle: 'high activity (5 to 6 workouts)' }),
];

export const OBJECTIFS = {
  prise: bilingue({ ajustement: 0.1, proteinesParKg: 1.8, libelle: 'prise de masse' }, { libelle: 'muscle gain' }),
  maintien: bilingue({ ajustement: 0, proteinesParKg: 1.6, libelle: 'maintien' }, { libelle: 'maintenance' }),
  perte: bilingue({ ajustement: -0.2, proteinesParKg: 2.0, libelle: 'perte de poids' }, { libelle: 'weight loss' }),
};

export const LIPIDES_PAR_KG = 0.8;
export const PART_MIN_GLUCIDES = 0.2;

export function metabolismeDeBase({ sexe, poids, taille, age }) {
  const base = 10 * poids + 6.25 * taille - 5 * age;
  if (sexe === 'homme') return base + 5;
  if (sexe === 'femme') return base - 161;
  return base + (5 - 161) / 2;
}

export function facteurActivite(seances) {
  return (ACTIVITE.find((a) => seances <= a.max) ?? ACTIVITE[ACTIVITE.length - 1]);
}

const arrondi = (x, n = 0) => {
  const p = 10 ** n;
  return Math.round(x * p) / p;
};

// poids : permet d'utiliser le dernier poids du suivi plutôt que celui du profil.
export function calculerCibles(profil, poids = profil.poids) {
  const p = { ...profil, poids };
  const objectif = OBJECTIFS[p.objectif] ?? OBJECTIFS.maintien;
  const mb = metabolismeDeBase(p);
  const activite = facteurActivite(p.seances);
  const depense = mb * activite.facteur;
  const calories = depense * (1 + objectif.ajustement);

  let proteines = objectif.proteinesParKg * poids;
  let lipides = LIPIDES_PAR_KG * poids;
  let plafonne = false;
  const resteMin = calories * PART_MIN_GLUCIDES;
  const kcalPL = proteines * KCAL_PAR_G.proteines + lipides * KCAL_PAR_G.lipides;
  if (calories - kcalPL < resteMin) {
    // Poids élevé : les g/kg dépasseraient la cible. On réduit protéines et lipides
    // dans la même proportion pour laisser au moins 20 % des calories aux glucides.
    const k = (calories - resteMin) / kcalPL;
    proteines *= k;
    lipides *= k;
    plafonne = true;
  }
  const glucides = (calories - proteines * KCAL_PAR_G.proteines - lipides * KCAL_PAR_G.lipides) / KCAL_PAR_G.glucides;

  return {
    poids,
    formule: p.sexe === 'homme' || p.sexe === 'femme' ? p.sexe : 'moyenne',
    metabolisme: Math.round(mb),
    facteur: activite.facteur,
    depense: Math.round(depense),
    ajustement: objectif.ajustement,
    calories: Math.round(calories),
    proteines: Math.round(proteines),
    lipides: Math.round(lipides),
    glucides: Math.round(glucides),
    proteinesParKg: plafonne ? arrondi(proteines / poids, 1) : objectif.proteinesParKg,
    lipidesParKg: plafonne ? arrondi(lipides / poids, 1) : LIPIDES_PAR_KG,
    plafonne,
  };
}

const nf = (x, n = 0) => x.toLocaleString(localeActuelle(), { minimumFractionDigits: n, maximumFractionDigits: n });

// Le détail du calcul, ligne à ligne, pour l'afficher sous les cibles.
export function expliquerCalcul(profil, cibles) {
  const { poids } = cibles;
  const { taille, age } = profil;
  const commun = `10 × ${nf(poids, 1)} + ${nf(6.25, 2)} × ${nf(taille)} − 5 × ${nf(age)}`;
  let mb;
  if (cibles.formule === 'homme') mb = `${commun} + 5`;
  else if (cibles.formule === 'femme') mb = `${commun} − 161`;
  else {
    mb = `${commun} − 78 (${tr(
      'moyenne des formules homme, +5, et femme, −161',
      'average of the male formula, +5, and the female one, −161'
    )})`;
  }
  const signe = cibles.ajustement > 0 ? '+' : cibles.ajustement < 0 ? '−' : '±';
  const activite = facteurActivite(profil.seances).libelle;
  const objectif = (OBJECTIFS[profil.objectif] ?? OBJECTIFS.maintien).libelle;
  const pourcent = tr(' %', '%');
  return [
    {
      titre: tr('Métabolisme de base (Mifflin-St Jeor)', 'Basal metabolic rate (Mifflin-St Jeor)'),
      detail: `${mb} = ${nf(cibles.metabolisme)} kcal`,
    },
    {
      titre: tr('Dépense journalière', 'Daily energy use'),
      detail: `${nf(cibles.metabolisme)} × ${nf(cibles.facteur, 3)} (${activite}) = ${nf(cibles.depense)} kcal`,
    },
    {
      titre: tr('Cible calorique', 'Calorie target'),
      detail: `${nf(cibles.depense)} ${signe} ${nf(Math.abs(cibles.ajustement) * 100)}${pourcent} (${objectif}) = ${nf(cibles.calories)} kcal`,
    },
    {
      titre: tr('Protéines', 'Protein'),
      detail: `${nf(cibles.proteinesParKg, 1)} g × ${nf(poids, 1)} kg = ${nf(cibles.proteines)} g (${nf(cibles.proteines * 4)} kcal)`,
    },
    {
      titre: tr('Lipides', 'Fat'),
      detail: `${nf(cibles.lipidesParKg, 1)} g × ${nf(poids, 1)} kg = ${nf(cibles.lipides)} g (${nf(cibles.lipides * 9)} kcal)`,
    },
    {
      titre: tr('Glucides', 'Carbs'),
      detail: `${tr('le reste des calories', 'the remaining calories')} ÷ 4 = ${nf(cibles.glucides)} g (${nf(cibles.glucides * 4)} kcal)`,
    },
  ];
}
