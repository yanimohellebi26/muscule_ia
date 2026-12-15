import { aliment, grammesAAcheter } from './aliments';
import { recette } from './recettes';

// Liste de courses de la semaine : ingrédients agrégés par aliment, quantités ramenées au poids
// acheté (épluchures comprises), arrondies au conditionnement entier ou aux 100 g pour le vrac.

export const ORDRE_RAYONS = [
  'Fruits et légumes',
  'Boulangerie',
  'Boucherie',
  'Charcuterie',
  'Rayon frais',
  'Crèmerie',
  'Épicerie',
  'Surgelés',
];

export function quantitesSemaine(plan) {
  const grammes = new Map();
  for (const j of plan.jours) {
    for (const x of j.repas) {
      for (const ing of recette(x.recetteId).ingredients) {
        grammes.set(ing.aliment, (grammes.get(ing.aliment) ?? 0) + ing.g * x.portions);
      }
    }
  }
  return grammes;
}

export function article(id, grammesManges) {
  const a = aliment(id);
  const besoin = grammesAAcheter(a, grammesManges);
  const unite = a.conditionnement.g;
  const paquets = Math.max(1, Math.ceil(besoin / unite - 1e-9));
  const achat = paquets * unite;
  return {
    id,
    nom: a.nom,
    rayon: a.rayon,
    vrac: Boolean(a.vrac),
    grammesManges,
    besoin,
    paquets,
    achat,
    conditionnement: a.conditionnement.libelle,
    cout: (achat / 1000) * a.prix_kg,
    prixSource: a.prix_source,
    unite: a.unite ?? null,
  };
}

export function listeDeCourses(plan) {
  const articles = [...quantitesSemaine(plan)].map(([id, g]) => article(id, g));
  const rayons = ORDRE_RAYONS.map((rayon) => ({
    rayon,
    articles: articles.filter((a) => a.rayon === rayon).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')),
  })).filter((r) => r.articles.length > 0);
  const inconnus = articles.filter((a) => !ORDRE_RAYONS.includes(a.rayon));
  if (inconnus.length) rayons.push({ rayon: 'Autres', articles: inconnus });
  const total = articles.reduce((s, a) => s + a.cout, 0);
  return {
    rayons,
    nbArticles: articles.length,
    total,
    totalConsomme: plan.total.cout,
    budget: plan.budget,
    ecart: total - plan.budget,
  };
}

// « 2 × paquet de 500 g », « 1,3 kg », « boîte de 6 (6 œufs) »
export function libelleQuantite(a) {
  if (a.vrac) {
    return a.achat >= 1000
      ? `${(a.achat / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} kg`
      : `${a.achat} g`;
  }
  const base = a.paquets > 1 ? `${a.paquets} × ${a.conditionnement}` : a.conditionnement;
  if (a.unite) {
    const n = Math.ceil(a.grammesManges / a.unite.g - 0.05);
    return `${base} (${n} ${a.unite.libelle}${n > 1 ? 's' : ''} à utiliser)`;
  }
  return base;
}
