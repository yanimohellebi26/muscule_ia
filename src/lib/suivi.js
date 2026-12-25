import { tr } from '../i18n/langue';
import { eurosRonds } from './format';
import { validerChamp } from './profil';
import { ajouterSemaines, lundiDe } from './dates';

// Suivi hebdomadaire : une entrée par semaine, { semaine, poids, depenses, budget }.
// poids ou depenses peut manquer (null) ; budget est celui en vigueur lors de la saisie.

export const DEPENSES_MAX = 500;

function lireNombre(brut) {
  const texte = String(brut ?? '').trim().replace(',', '.');
  if (texte === '') return null;
  return /^\d+(\.\d+)?$/.test(texte) ? Number(texte) : NaN;
}

export function validerEntree({ semaine, poids, depenses }, budget) {
  const erreurs = {};
  const p = lireNombre(poids);
  const d = lireNombre(depenses);
  if (p !== null && validerChamp('poids', p)) erreurs.poids = validerChamp('poids', p);
  if (d !== null && !(d >= 0 && d <= DEPENSES_MAX)) {
    erreurs.depenses = tr(
      `Indique un montant entre 0 et ${eurosRonds(DEPENSES_MAX)}.`,
      `Enter an amount between ${eurosRonds(0)} and ${eurosRonds(DEPENSES_MAX)}.`
    );
  }
  if (p === null && d === null) {
    erreurs.poids = tr('Remplis au moins le poids ou les dépenses.', 'Fill in at least your weight or your spending.');
  }
  if (Object.keys(erreurs).length) return { erreurs, entree: null };
  return { erreurs, entree: { semaine, poids: p, depenses: d, budget } };
}

// Les dernières semaines, de la plus récente à la plus ancienne.
export function semainesRecentes(n = 12, aujourdhui = new Date()) {
  const lundi = lundiDe(aujourdhui);
  return Array.from({ length: n }, (_, i) => ajouterSemaines(lundi, -i));
}

export function ecartBudget(entree, budgetActuel) {
  if (typeof entree.depenses !== 'number') return null;
  return entree.depenses - (entree.budget ?? budgetActuel);
}

// Variation moyenne par semaine entre la première et la dernière pesée.
export function tendancePoids(suivi) {
  const p = suivi.filter((e) => typeof e.poids === 'number');
  if (p.length < 2) return null;
  const premier = p[0];
  const dernier = p[p.length - 1];
  const semaines = Math.round((new Date(dernier.semaine) - new Date(premier.semaine)) / (7 * 86400000));
  return (dernier.poids - premier.poids) / semaines;
}

// Graduations rondes (pas de 1, 2 ou 5 × 10^n) qui encadrent les valeurs.
export function graduations(min, max, nombre = 4) {
  const etendue = max - min || 1;
  const brut = etendue / nombre;
  const puissance = 10 ** Math.floor(Math.log10(brut));
  const pas = [1, 2, 5, 10].map((k) => k * puissance).find((x) => x >= brut - 1e-9);
  const debut = Math.floor(min / pas + 1e-9);
  const fin = Math.max(debut + 1, Math.ceil(max / pas - 1e-9));
  return Array.from({ length: fin - debut + 1 }, (_, i) => Number(((debut + i) * pas).toFixed(6)));
}
