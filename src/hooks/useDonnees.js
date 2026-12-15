import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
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

export function usePlan() {
  const { etat } = useApp();
  const cibles = useCibles();
  return useMemo(() => (etat.profil ? planifier(optionsPlan(etat, cibles)) : null), [etat, cibles]);
}
