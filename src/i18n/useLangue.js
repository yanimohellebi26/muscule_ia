import { useSyncExternalStore } from 'react';
import { abonner, langueActuelle } from './langue';

// Redessine le composant quand la langue change, et sert de dépendance aux useMemo qui gardent du texte.
export function useLangue() {
  return useSyncExternalStore(abonner, langueActuelle);
}
