import { ALIMENTS } from './aliments';
import { estVide, interpreterLocalement } from './coachRegles';
import { euros } from './format';
import { RECETTES, contientAliment } from './recettes';
import { langueActuelle, tr } from '../i18n/langue';

// Coach côté navigateur : appelle /api/coach (Gemini) et, si le service ne répond pas,
// interprète la demande avec les règles de coachRegles.js. Les deux voies rendent le même format.

export { interpreterLocalement };

export const LONGUEUR_MAX = 300;

async function appelerApi(corps) {
  const controleur = new AbortController();
  const minuterie = setTimeout(() => controleur.abort(), 25000);
  try {
    const reponse = await fetch('/api/coach', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corps),
      signal: controleur.signal,
    });
    if (!reponse.ok) return null;
    return await reponse.json();
  } catch {
    return null; // hors ligne, délai dépassé ou réponse illisible : règles locales
  } finally {
    clearTimeout(minuterie);
  }
}

// Gemini oublie parfois une allergie ou un régime que les règles reconnaissent : ce que les règles
// retirent s'ajoute toujours à sa réponse. L'inverse n'est pas vrai, elles ne lui enlèvent rien.
export function completerParLesRegles(modifications, demande) {
  const regles = interpreterLocalement(demande);
  const ajoutes = regles.modifications.exclure_aliments.filter((id) => !modifications.exclure_aliments.includes(id));
  if (!ajoutes.length) return { modifications, ajoutes };
  const exclure = [...modifications.exclure_aliments, ...ajoutes];
  return {
    modifications: {
      ...modifications,
      exclure_aliments: exclure,
      favoriser_recettes: modifications.favoriser_recettes.filter(
        (id) => !contientAliment(RECETTES.find((r) => r.id === id), exclure)
      ),
    },
    ajoutes,
  };
}

export async function demanderAuCoach(demande) {
  const r = await appelerApi({ action: 'modifier', demande, langue: langueActuelle() });
  if (r?.modifications) {
    const { modifications, ajoutes } = completerParLesRegles(r.modifications, demande);
    // Gemini n'a rien compris : les règles disent parfois pourquoi (autre monnaie, allergène inconnu).
    if (estVide(modifications)) {
      const regles = interpreterLocalement(demande);
      if (regles.explication) return regles;
    }
    const phrases = [r.explication || tr('Ta demande est prise en compte.', 'Your request has been applied.')];
    if (ajoutes.length) {
      phrases.push(`${tr('Retiré en plus par les règles :', 'Also removed by the rules:')} ${ajoutes.map((id) => ALIMENTS.find((a) => a.id === id).nom).join(', ')}.`);
    }
    if (/allerg|intol[ée]ran|c(?:œ|oe|e)lia/i.test(demande)) {
      phrases.push(
        tr(
          'Coche aussi cette allergie dans ton profil et lis les étiquettes.',
          'Tick this allergy in your profile too, and read the labels.'
        )
      );
    }
    return { modifications, vide: estVide(modifications), explication: phrases.join(' '), source: 'gemini' };
  }
  return interpreterLocalement(demande);
}

// Explication du plan écrite par le code, avec les vrais chiffres.
export function expliquerLocalement(plan, nomRecette) {
  const frequentes = Object.entries(plan.occurrences)
    .filter(([, n]) => n > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => nomRecette(id).toLowerCase());
  const distinctes = Object.values(plan.occurrences).filter((n) => n > 0).length;
  const phrases = [
    tr(
      `Ta semaine utilise ${distinctes} recettes différentes. Les quantités mangées coûtent ${euros(plan.total.cout)}, pour un budget de ${euros(plan.budget)}.`,
      `Your week uses ${distinctes} different recipes. The food you eat costs ${euros(plan.total.cout)}, for a budget of ${euros(plan.budget)}.`
    ),
  ];
  if (frequentes.length) {
    const liste = frequentes.join(', ');
    phrases.push(
      tr(
        `Les plus fréquentes (${liste}) donnent beaucoup de protéines ou de calories pour leur prix.`,
        `The most frequent ones (${liste}) give a lot of protein or calories for their price.`
      )
    );
  }
  phrases.push(
    plan.faisable
      ? tr(
          'Les portions sont ajustées chaque jour pour rester à moins de 10 % de ta cible de calories.',
          'Servings are adjusted every day to stay within 10% of your calorie target.'
        )
      : tr(
          'Toutes les cibles ne tiennent pas ensemble : les alertes de la page disent laquelle bloque.',
          'The targets do not all fit together: the alerts on the page say which one is blocking.'
        )
  );
  return phrases.join(' ');
}

export async function expliquerPlan(plan, objectif, nomRecette) {
  const recettes = Object.keys(plan.occurrences).filter((id) => plan.occurrences[id] > 0);
  const alertes = plan.avertissements.map((a) => a.code);
  const r = await appelerApi({ action: 'expliquer', plan: { recettes, alertes, objectif }, langue: langueActuelle() });
  if (r?.explication) return { texte: r.explication, source: 'gemini' };
  return { texte: expliquerLocalement(plan, nomRecette), source: 'regles' };
}
