import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { calculerCibles } from '../lib/nutrition';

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
