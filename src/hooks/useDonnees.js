import { useMemo } from 'react';
import { useLangue } from '../i18n/useLangue';
import { langueActuelle } from '../i18n/langue';
import { useApp } from '../context/AppContext';
import { listeDeCourses } from '../lib/courses';
import { calculerCibles } from '../lib/nutrition';
import { planifier } from '../lib/planificateur';

// Poids de référence : la dernière pesée du suivi, sinon le poids du profil.
export function poidsActuel(etat) {
  const pesees = etat.suivi.filter((e) => typeof e.poids === 'number');
  return pesees.length ? pesees[pesees.length - 1].poids : etat.profil?.poids;
}

export function useCibles() {
  const { etat } = useApp();
  const poids = etat.profil ? poidsActuel(etat) : null;
  return useMemo(() => (etat.profil ? calculerCibles(etat.profil, poids) : null), [etat.profil, poids]);
}

// Budget de la semaine : celui demandé au coach s'il y en a un, sinon celui du profil.
export function budgetSemaine(etat) {
  return etat.coach.budgetSemaine ?? etat.profil?.budget;
}

export function optionsPlan(etat, cibles) {
  const c = etat.coach;
  return {
    cibles,
    budget: budgetSemaine(etat),
    repas: etat.profil.repas,
    allergies: etat.profil.allergies,
    exclureRecettes: c.exclureRecettes,
    exclureAliments: c.exclureAliments,
    favoriserRecettes: c.favoriserRecettes,
    saveurPetitDejeuner: c.saveurPetitDejeuner ?? null,
    graine: etat.graine,
  };
}

// L'en-tête, l'accueil et les pages lisent la même semaine : le planificateur étant déterministe,
// on garde ses derniers résultats au lieu de recalculer dans chaque composant.
const semaines = new Map();

export function semainePour(options) {
  // Le plan contient des noms de jours et des messages : une version par langue.
  const cle = langueActuelle() + JSON.stringify(options);
  if (!semaines.has(cle)) {
    if (semaines.size >= 4) semaines.delete(semaines.keys().next().value);
    semaines.set(cle, planifier(options));
  }
  return semaines.get(cle);
}

export function usePlan() {
  const { etat } = useApp();
  const cibles = useCibles();
  return etat.profil ? semainePour(optionsPlan(etat, cibles)) : null;
}

// Liste de courses d'une semaine, ou null si la semaine est vide.
export function useListe(plan) {
  const langue = useLangue();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- les rayons et le tri suivent la langue
  return useMemo(() => (plan && plan.jours.length ? listeDeCourses(plan) : null), [plan, langue]);
}

// Prix des articles déjà rayés sur la liste.
export function sommeCochee(liste, coches) {
  return liste.rayons.reduce((s, r) => s + r.articles.reduce((t, a) => t + (coches[a.id] ? a.cout : 0), 0), 0);
}
