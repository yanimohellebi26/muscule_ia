// Formats d'affichage en français.

export function euros(x) {
  return `${x.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0€`;
}

export function entier(x) {
  return Math.round(x).toLocaleString('fr-FR');
}

export function decimal(x, n = 1) {
  return x.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: n });
}

export function grammes(g) {
  if (g >= 1000) return `${decimal(g / 1000, 2)} kg`;
  return `${Math.round(g)} g`;
}

export function portions(p) {
  if (p === 1) return '1 portion';
  return `${decimal(p, 2)} portions`;
}
