import { bilingue, localeActuelle, tr } from '../i18n/langue';
import { aliment, grammesAAcheter, libelleUnite } from './aliments';
import { decimal } from './format';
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

const nomsRayons = bilingue(Object.fromEntries([...ORDRE_RAYONS, 'Autres'].map((r) => [r, r])), {
  'Fruits et légumes': 'Fruit and vegetables',
  Boulangerie: 'Bakery',
  Boucherie: 'Meat counter',
  Charcuterie: 'Deli meats',
  'Rayon frais': 'Chilled',
  Crèmerie: 'Dairy and eggs',
  Épicerie: 'Pantry',
  Surgelés: 'Frozen',
  Autres: 'Other',
});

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

function paquetsPour(a, grammesManges) {
  if (grammesManges <= 1e-6) return 0;
  return Math.max(1, Math.ceil(grammesAAcheter(a, grammesManges) / a.conditionnement.g - 1e-9));
}

// Prix payé en caisse pour manger cette quantité d'un aliment : des paquets entiers.
export function coutAchat(a, grammesManges) {
  return ((paquetsPour(a, grammesManges) * a.conditionnement.g) / 1000) * a.prix_kg;
}

export function article(id, grammesManges) {
  const a = aliment(id);
  const besoin = grammesAAcheter(a, grammesManges);
  const paquets = paquetsPour(a, grammesManges);
  const achat = paquets * a.conditionnement.g;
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
    cout: coutAchat(a, grammesManges),
    prixSource: a.prix_source,
    unite: a.unite ?? null,
  };
}

export function listeDeCourses(plan) {
  const articles = [...quantitesSemaine(plan)].map(([id, g]) => article(id, g));
  const rayons = ORDRE_RAYONS.map((rayon) => ({
    rayon: nomsRayons[rayon],
    articles: articles.filter((a) => a.rayon === rayon).sort((a, b) => a.nom.localeCompare(b.nom, localeActuelle())),
  })).filter((r) => r.articles.length > 0);
  const inconnus = articles.filter((a) => !ORDRE_RAYONS.includes(a.rayon));
  if (inconnus.length) rayons.push({ rayon: nomsRayons.Autres, articles: inconnus });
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

// Ticket de chaque semaine si la même semaine de repas est répétée, en finissant les paquets
// ouverts avant d'en racheter. Suppose que tous les restes se gardent d'une semaine à l'autre.
export function achatsSuccessifs(plan, semaines = 4) {
  const quantites = [...quantitesSemaine(plan)];
  const cumul = (n) => quantites.reduce((s, [id, g]) => s + coutAchat(aliment(id), g * n), 0);
  return Array.from({ length: semaines }, (_, n) => cumul(n + 1) - cumul(n));
}

// « 2 × paquet de 500 g », « 1,3 kg », « boîte de 6 (6 œufs) »
export function libelleQuantite(a) {
  if (a.vrac) {
    return a.achat >= 1000 ? `${decimal(a.achat / 1000)} kg` : `${a.achat} g`;
  }
  const base = a.paquets > 1 ? `${a.paquets} × ${a.conditionnement}` : a.conditionnement;
  if (a.unite) {
    const n = Math.ceil(a.grammesManges / a.unite.g - 0.05);
    return `${base} (${n} ${libelleUnite(a.unite, n)} ${tr('à utiliser', 'to use')})`;
  }
  return base;
}
