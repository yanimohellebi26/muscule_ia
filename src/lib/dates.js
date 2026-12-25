import { localeActuelle, tr } from '../i18n/langue';

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Les jours dans la langue affichée, lundi en premier.
export const nomsJours = () => tr(JOURS, DAYS);

// Les semaines sont repérées par la date de leur lundi, au format AAAA-MM-JJ (heure locale).

function deuxChiffres(n) {
  return String(n).padStart(2, '0');
}

export function formatISO(date) {
  return `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;
}

export function lundiDe(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const decalage = (d.getDay() + 6) % 7; // lundi = 0
  d.setDate(d.getDate() - decalage);
  return formatISO(d);
}

export function ajouterSemaines(semaineISO, n) {
  const [a, m, j] = semaineISO.split('-').map(Number);
  const d = new Date(a, m - 1, j);
  d.setDate(d.getDate() + 7 * n);
  return formatISO(d);
}

export function dateCourte(semaineISO) {
  const [a, m, j] = semaineISO.split('-').map(Number);
  return new Date(a, m - 1, j).toLocaleDateString(localeActuelle(), { day: 'numeric', month: 'short' });
}
