import { estVide, interpreterLocalement } from './coachRegles';
import { euros } from './format';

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

export async function demanderAuCoach(demande) {
  const r = await appelerApi({ action: 'modifier', demande });
  if (r?.modifications) {
    return {
      modifications: r.modifications,
      vide: estVide(r.modifications),
      explication: r.explication || 'Ta demande est prise en compte.',
      source: 'gemini',
    };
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
    `Ta semaine utilise ${distinctes} recettes différentes. Les quantités mangées coûtent ${euros(plan.total.cout)}, pour un budget de ${euros(plan.budget)}.`,
  ];
  if (frequentes.length) {
    phrases.push(`Les plus fréquentes (${frequentes.join(', ')}) donnent beaucoup de protéines ou de calories pour leur prix.`);
  }
  phrases.push(
    plan.faisable
      ? 'Les portions sont ajustées chaque jour pour rester à moins de 10 % de ta cible de calories.'
      : 'Toutes les cibles ne tiennent pas ensemble : les alertes de la page disent laquelle bloque.'
  );
  return phrases.join(' ');
}

export async function expliquerPlan(plan, objectif, nomRecette) {
  const recettes = Object.keys(plan.occurrences).filter((id) => plan.occurrences[id] > 0);
  const alertes = plan.avertissements.map((a) => a.code);
  const r = await appelerApi({ action: 'expliquer', plan: { recettes, alertes, objectif } });
  if (r?.explication) return { texte: r.explication, source: 'gemini' };
  return { texte: expliquerLocalement(plan, nomRecette), source: 'regles' };
}
