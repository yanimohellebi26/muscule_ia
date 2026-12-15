import donnees from '../data/aliments.json';

// Base d'aliments : valeurs pour 100 g tirées de la table Ciqual 2025 (scripts/ciqual.py),
// prix au kilo INSEE ou estimés (voir prix_source et prix_date de chaque aliment).

export const SOURCES = donnees.sources;
export const ALIMENTS = donnees.aliments;

const index = new Map(ALIMENTS.map((a) => [a.id, a]));

export function aliment(id) {
  const a = index.get(id);
  if (!a) throw new Error(`Aliment inconnu : ${id}`);
  return a;
}

export function existeAliment(id) {
  return index.has(id);
}

// Les prix INSEE des produits frais sont au kilo acheté : on les ramène au poids mangé.
export function prixKgComestible(a) {
  return a.prix_kg / (a.part_comestible ?? 1);
}

export function coutGrammes(a, grammes) {
  return (grammes / 1000) * prixKgComestible(a);
}

export function grammesAAcheter(a, grammesManges) {
  return grammesManges / (a.part_comestible ?? 1);
}

export function nutrimentsGrammes(a, grammes) {
  const k = grammes / 100;
  const p = a.pour100g;
  return {
    kcal: p.energie_kcal * k,
    proteines: p.proteines * k,
    glucides: p.glucides * k,
    lipides: p.lipides * k,
    fibres: p.fibres * k,
  };
}

export function libelleSourcePrix(a) {
  const [annee, mois] = (a.prix_date || '').split('-');
  const date = annee ? new Date(Number(annee), Number(mois) - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : '';
  return a.prix_source === 'insee' ? `INSEE, prix moyen ${date}` : `estimation, ${date}`;
}
