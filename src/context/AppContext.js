import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { creerEtatExemple } from '../data/exemple';
import { lundiDe } from '../lib/dates';

// Toutes les données de l'utilisateur vivent dans son navigateur :
// pas de compte, pas de serveur. Une seule clé localStorage, versionnée.
export const CLE_STOCKAGE = 'nutrimind:v1';

export const coachVide = {
  exclureRecettes: [],
  exclureAliments: [],
  favoriserRecettes: [],
  budgetSemaine: null,
  saveurPetitDejeuner: null,
  historique: [],
};

export const etatVide = {
  profil: null,
  suivi: [],
  coach: coachVide,
  coches: {},
  graine: 1,
};

export function lireStockage(stockage = window.localStorage) {
  try {
    const brut = stockage?.getItem(CLE_STOCKAGE);
    if (!brut) return null;
    const lu = JSON.parse(brut);
    return {
      ...etatVide,
      ...lu,
      coach: { ...coachVide, ...(lu.coach || {}) },
      suivi: Array.isArray(lu.suivi) ? lu.suivi : [],
    };
  } catch {
    return null;
  }
}

function etatInitial() {
  return { ...(lireStockage() ?? etatVide), demo: false };
}

export function reducteur(etat, action) {
  switch (action.type) {
    case 'profil/enregistrer': {
      // Quitter l'exemple pour son propre profil : on repart d'un état propre,
      // sans emporter le suivi ni les réglages de démonstration.
      const base = etat.demo ? etatVide : etat;
      const suite = { ...base, profil: action.profil, demo: false };
      // Les cibles suivent la dernière pesée : un nouveau poids saisi dans le profil en est une.
      const pesees = base.suivi.filter((e) => typeof e.poids === 'number');
      if (!pesees.length || pesees[pesees.length - 1].poids === action.profil.poids) return suite;
      const semaine = action.semaine ?? lundiDe();
      const actuelle = base.suivi.find((e) => e.semaine === semaine);
      return reducteur(suite, {
        type: 'suivi/ajouter',
        entree: { depenses: null, budget: action.profil.budget, ...actuelle, semaine, poids: action.profil.poids },
      });
    }
    case 'exemple/charger':
      return { ...creerEtatExemple(action.aujourdhui), demo: true };
    case 'exemple/quitter':
      return { ...(action.sauvegarde ?? etatVide), demo: false };
    case 'tout/effacer':
      return { ...etatVide, demo: false };
    case 'suivi/ajouter': {
      const autres = etat.suivi.filter((e) => e.semaine !== action.entree.semaine);
      const suivi = [...autres, action.entree].sort((a, b) => a.semaine.localeCompare(b.semaine));
      return { ...etat, suivi };
    }
    case 'suivi/supprimer':
      return { ...etat, suivi: etat.suivi.filter((e) => e.semaine !== action.semaine) };
    case 'coach/appliquer': {
      const { modifications, demande, explication, source } = action;
      const c = etat.coach;
      const unique = (liste) => Array.from(new Set(liste));
      const coach = {
        exclureRecettes: unique([...c.exclureRecettes, ...(modifications.exclure_recettes || [])]),
        exclureAliments: unique([...c.exclureAliments, ...(modifications.exclure_aliments || [])]),
        favoriserRecettes: unique([
          ...c.favoriserRecettes.filter((id) => !(modifications.exclure_recettes || []).includes(id)),
          ...(modifications.favoriser_recettes || []),
        ]),
        budgetSemaine: modifications.budget_semaine ?? c.budgetSemaine,
        saveurPetitDejeuner: modifications.saveur_petit_dejeuner ?? c.saveurPetitDejeuner,
        historique: [...c.historique, { demande, explication, source }].slice(-10),
      };
      return { ...etat, coach, coches: {} };
    }
    case 'coach/reinitialiser':
      return { ...etat, coach: coachVide, coches: {} };
    case 'courses/cocher': {
      const coches = { ...etat.coches };
      if (coches[action.id]) delete coches[action.id];
      else coches[action.id] = true;
      return { ...etat, coches };
    }
    case 'courses/toutDecocher':
      return { ...etat, coches: {} };
    case 'plan/autreSemaine':
      return { ...etat, graine: etat.graine + 1, coches: {} };
    default:
      return etat;
  }
}

const ContexteApp = createContext(null);

export function AppProvider({ children }) {
  const [etat, envoyer] = useReducer(reducteur, undefined, etatInitial);

  // Rien n'est écrit tant qu'il n'y a pas de profil, et jamais en mode exemple.
  useEffect(() => {
    if (etat.demo || !etat.profil) return;
    const { demo, ...aSauver } = etat;
    try {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(aSauver));
    } catch {
      // Stockage plein ou désactivé (navigation privée stricte) : l'application reste utilisable.
    }
  }, [etat]);

  const effacerTout = useCallback(() => {
    try {
      localStorage.removeItem(CLE_STOCKAGE);
    } catch {
      // ignoré
    }
    envoyer({ type: 'tout/effacer' });
  }, []);

  const quitterExemple = useCallback(() => {
    envoyer({ type: 'exemple/quitter', sauvegarde: lireStockage() });
  }, []);

  const valeur = useMemo(
    () => ({ etat, envoyer, effacerTout, quitterExemple }),
    [etat, effacerTout, quitterExemple]
  );

  return <ContexteApp.Provider value={valeur}>{children}</ContexteApp.Provider>;
}

export function useApp() {
  const valeur = useContext(ContexteApp);
  if (!valeur) throw new Error('useApp doit être utilisé dans <AppProvider>');
  return valeur;
}
