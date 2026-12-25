import { langueActuelle, localeActuelle } from '../i18n/langue';

// Formats d'affichage : « 45,00 € » en français, « €45.00 » en anglais.

export function euros(x) {
  return enEuros(x.toLocaleString(localeActuelle(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
}

// Un montant sans centimes inutiles : « 50 € », « €50 ».
export function eurosRonds(x) {
  return enEuros(decimal(x, 2));
}

function enEuros(nombre) {
  return langueActuelle() === 'en' ? `€${nombre}` : `${nombre}\u00a0€`;
}

export function entier(x) {
  return Math.round(x).toLocaleString(localeActuelle());
}

export function decimal(x, n = 1) {
  return x.toLocaleString(localeActuelle(), { minimumFractionDigits: 0, maximumFractionDigits: n });
}

export function grammes(g) {
  if (g >= 1000) return `${decimal(g / 1000, 2)} kg`;
  return `${Math.round(g)} g`;
}

// « 1 semaine », « 3 semaines » ; en français, le pluriel commence à deux.
export function compte(n, singulier, pluriel) {
  return `${entier(n)} ${(langueActuelle() === 'en' ? n !== 1 : n >= 2) ? pluriel : singulier}`;
}
