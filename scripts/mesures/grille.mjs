// Grilles de profils communes aux mesures du planificateur. L'algorithme a été réglé sur « reglage » ;
// « controle » n'a servi qu'aux mesures finales.
import { calculerCibles } from '../../src/lib/nutrition.js';

const REGLAGE = [
  { sexe: 'homme', age: 20, taille: 178, poids: 72 },
  { sexe: 'homme', age: 22, taille: 165, poids: 58 },
  { sexe: 'homme', age: 25, taille: 185, poids: 88 },
  { sexe: 'femme', age: 20, taille: 165, poids: 58 },
  { sexe: 'femme', age: 23, taille: 172, poids: 68 },
];

const CONTROLE = [
  { sexe: 'homme', age: 19, taille: 170, poids: 64 },
  { sexe: 'homme', age: 24, taille: 181, poids: 79 },
  { sexe: 'homme', age: 30, taille: 176, poids: 95 },
  { sexe: 'femme', age: 21, taille: 160, poids: 52 },
  { sexe: 'femme', age: 27, taille: 168, poids: 75 },
];

export function grille(nom = 'reglage') {
  const controle = nom === 'controle';
  const profils = [];
  for (const m of controle ? CONTROLE : REGLAGE)
    for (const objectif of ['prise', 'maintien', 'perte'])
      for (const seances of controle ? [1, 5] : [2, 4])
        for (const repas of [3, 4, 5])
          for (const budget of controle ? [28, 36, 45, 58] : [30, 40, 50, 65])
            for (const allergies of [[], ['gluten'], ['lait']])
              profils.push({ ...m, objectif, seances, repas, budget, allergies });
  return profils;
}

export function options(p, autres = {}) {
  return { cibles: calculerCibles(p), budget: p.budget, repas: p.repas, allergies: p.allergies, graine: 1, ...autres };
}

export function quantile(valeurs, q) {
  const v = [...valeurs].sort((a, b) => a - b);
  if (!v.length) return null;
  const i = (v.length - 1) * q;
  const bas = Math.floor(i);
  return v[bas] + (v[Math.ceil(i)] - v[bas]) * (i - bas);
}
