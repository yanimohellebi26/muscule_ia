// Besoins énergétiques et macronutriments, calculés par formules, sans IA.
//
// 1. Métabolisme de base (MB) : équation de Mifflin-St Jeor (1990)
//      homme : 10 × poids (kg) + 6,25 × taille (cm) − 5 × âge + 5
//      femme : 10 × poids (kg) + 6,25 × taille (cm) − 5 × âge − 161
//      autre : moyenne des deux (soit une constante de −78), signalée à l'écran
// 2. Dépense journalière = MB × facteur d'activité, tiré du nombre de séances
// 3. Cible = dépense × (1 + ajustement) : +10 % en prise de masse, −20 % en perte, 0 en maintien
// 4. Protéines : 1,6 g/kg (maintien), 1,8 g/kg (prise), 2,2 g/kg (perte) ;
//    lipides : 0,8 g/kg ; glucides : le reste des calories (4 kcal/g P et G, 9 kcal/g L)

export const KCAL_PAR_G = { proteines: 4, glucides: 4, lipides: 9 };

export const ACTIVITE = [
  { max: 2, facteur: 1.375, libelle: 'activité légère (1 à 2 séances)' },
  { max: 4, facteur: 1.55, libelle: 'activité modérée (3 à 4 séances)' },
  { max: 6, facteur: 1.725, libelle: 'activité élevée (5 à 6 séances)' },
];

export const OBJECTIFS = {
  prise: { ajustement: 0.1, proteinesParKg: 1.8, libelle: 'prise de masse : +10 %' },
  maintien: { ajustement: 0, proteinesParKg: 1.6, libelle: 'maintien : ±0 %' },
  perte: { ajustement: -0.2, proteinesParKg: 2.2, libelle: 'perte de poids : −20 %' },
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
    libelleActivite: activite.libelle,
    depense: Math.round(depense),
    ajustement: objectif.ajustement,
    libelleObjectif: objectif.libelle,
    calories: Math.round(calories),
    proteines: Math.round(proteines),
    lipides: Math.round(lipides),
    glucides: Math.round(glucides),
    proteinesParKg: plafonne ? arrondi(proteines / poids, 1) : objectif.proteinesParKg,
    lipidesParKg: plafonne ? arrondi(lipides / poids, 1) : LIPIDES_PAR_KG,
    plafonne,
  };
}

const nf = (x, n = 0) => x.toLocaleString('fr-FR', { minimumFractionDigits: n, maximumFractionDigits: n });

// Le détail du calcul, ligne à ligne, pour l'afficher sous les cibles.
export function expliquerCalcul(profil, cibles) {
  const { poids } = cibles;
  const { taille, age } = profil;
  const commun = `10 × ${nf(poids, 1)} + 6,25 × ${nf(taille)} − 5 × ${nf(age)}`;
  let mb;
  if (cibles.formule === 'homme') mb = `${commun} + 5`;
  else if (cibles.formule === 'femme') mb = `${commun} − 161`;
  else mb = `${commun} − 78 (moyenne des formules homme, +5, et femme, −161)`;
  const signe = cibles.ajustement > 0 ? '+' : cibles.ajustement < 0 ? '−' : '±';
  return [
    { titre: 'Métabolisme de base (Mifflin-St Jeor)', detail: `${mb} = ${nf(cibles.metabolisme)} kcal` },
    {
      titre: 'Dépense journalière',
      detail: `${nf(cibles.metabolisme)} × ${nf(cibles.facteur, 3)} (${cibles.libelleActivite}) = ${nf(cibles.depense)} kcal`,
    },
    {
      titre: 'Cible calorique',
      detail: `${nf(cibles.depense)} ${signe} ${nf(Math.abs(cibles.ajustement) * 100)} % (${cibles.libelleObjectif.split(' :')[0]}) = ${nf(cibles.calories)} kcal`,
    },
    {
      titre: 'Protéines',
      detail: `${nf(cibles.proteinesParKg, 1)} g × ${nf(poids, 1)} kg = ${nf(cibles.proteines)} g (${nf(cibles.proteines * 4)} kcal)`,
    },
    {
      titre: 'Lipides',
      detail: `${nf(cibles.lipidesParKg, 1)} g × ${nf(poids, 1)} kg = ${nf(cibles.lipides)} g (${nf(cibles.lipides * 9)} kcal)`,
    },
    {
      titre: 'Glucides',
      detail: `le reste des calories ÷ 4 = ${nf(cibles.glucides)} g (${nf(cibles.glucides * 4)} kcal)`,
    },
  ];
}
