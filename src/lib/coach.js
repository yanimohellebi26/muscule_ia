import { ALIMENTS } from './aliments';
import { RECETTES } from './recettes';
import { BORNES } from './profil';
import { euros } from './format';

// Coach côté navigateur : appelle /api/coach (Gemini) et, si le service ne répond pas,
// interprète la demande avec quelques règles simples. Les deux voies rendent le même format.

export const LONGUEUR_MAX = 300;

const sansAccents = (t) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/[’']/g, ' ');

const parCategorie = (...categories) => ALIMENTS.filter((a) => categories.includes(a.categorie)).map((a) => a.id);

// Mots reconnus par les règles locales et aliments correspondants.
const FAMILLES = [
  { mots: ['poissons?'], ids: parCategorie('poisson') },
  { mots: ['viandes?'], ids: parCategorie('viande') },
  { mots: ['laitages?', 'produits? laitiers?'], ids: ALIMENTS.filter((a) => a.allergenes.includes('lait')).map((a) => a.id) },
  { mots: ['legumineuses?', 'legumes secs'], ids: parCategorie('legumineuse') },
  { mots: ['poulet'], ids: ['poulet_filet'] },
  { mots: ['dinde'], ids: ['dinde_escalope'] },
  { mots: ['boeuf', 'steaks?', 'viande hachee'], ids: ['steak_hache'] },
  { mots: ['jambon', 'porc'], ids: ['jambon'] },
  { mots: ['thon'], ids: ['thon'] },
  { mots: ['sardines?'], ids: ['sardines'] },
  { mots: ['colin'], ids: ['colin'] },
  { mots: ['oeufs?'], ids: ['oeufs'] },
  { mots: ['tofu'], ids: ['tofu'] },
  { mots: ['lentilles?'], ids: ['lentilles_vertes', 'lentilles_corail'] },
  { mots: ['pois chiches?'], ids: ['pois_chiches'] },
  { mots: ['pois casses?'], ids: ['pois_casses'] },
  { mots: ['haricots rouges'], ids: ['haricots_rouges'] },
  { mots: ['haricots verts'], ids: ['haricots_verts'] },
  { mots: ['riz'], ids: ['riz_blanc'] },
  { mots: ['pates'], ids: ['pates'] },
  { mots: ['semoule', 'couscous'], ids: ['semoule'] },
  { mots: ['pommes? de terre', 'patates?'], ids: ['pommes_de_terre'] },
  { mots: ['avoine', 'porridge'], ids: ['flocons_avoine'] },
  { mots: ['bananes?'], ids: ['banane'] },
  { mots: ['pommes?(?! de terre)'], ids: ['pomme'] },
  { mots: ['cacahuetes?', 'beurre de cacahuete'], ids: ['beurre_cacahuete'] },
  { mots: ['fromage blanc'], ids: ['fromage_blanc'] },
  { mots: ['yaourts?'], ids: ['yaourt'] },
  { mots: ['brocolis?'], ids: ['brocoli'] },
  { mots: ['epinards?'], ids: ['epinards'] },
  { mots: ['courgettes?'], ids: ['courgette'] },
  { mots: ['champignons?'], ids: ['champignons'] },
  { mots: ['oignons?'], ids: ['oignon'] },
  { mots: ['carottes?'], ids: ['carotte'] },
  { mots: ['poivrons?'], ids: ['poivron'] },
];

const NEGATION = /\b(pas|sans|ni|jamais|aucune?|evite[rz]?|retire[rz]?|enleve[rz]?|supprime[rz]?|deteste|n aime|marre)\b|\bplus (du tout )?(de |d )?.*\bdu tout\b|\b(ne|n)\b.*\bplus\b/;
const PREFERENCE = /\b(plus|davantage|beaucoup|prefere|aime|adore|envie|favorise[rz]?|ajoute[rz]?)\b/;

const vides = () => ({
  exclure_recettes: [],
  exclure_aliments: [],
  favoriser_recettes: [],
  budget_semaine: null,
  saveur_petit_dejeuner: null,
});

export function estVide(m) {
  return (
    !m.exclure_recettes.length &&
    !m.exclure_aliments.length &&
    !m.favoriser_recettes.length &&
    m.budget_semaine === null &&
    m.saveur_petit_dejeuner === null
  );
}

export function interpreterLocalement(demande) {
  const m = vides();
  const phrases = [];
  const exclus = [];
  const favoris = [];
  const texte = sansAccents(demande);

  const montant = texte.match(/(\d+(?:[.,]\d+)?)\s*(?:€|euros?\b|balles\b)/);
  if (montant) {
    const n = Number(montant[1].replace(',', '.'));
    if (n >= BORNES.budget.min && n <= BORNES.budget.max) {
      m.budget_semaine = n;
      phrases.push(`Budget de la semaine : ${euros(n)}.`);
    } else {
      phrases.push(`Budget ignoré : il doit être entre ${BORNES.budget.min} et ${BORNES.budget.max} € par semaine.`);
    }
  }

  // Chaque morceau de phrase garde le sens (négatif ou positif) du précédent s'il n'en a pas.
  let sens = null;
  for (const morceau of texte.split(/[.;!?]|,(?!\d)|\bmais\b|\bet\b/)) {
    if (NEGATION.test(morceau)) sens = 'exclure';
    else if (PREFERENCE.test(morceau)) sens = 'favoriser';
    if (!sens) continue;

    if (/petits?[- ]dej/.test(morceau) && /\b(sucre|sale)e?s?\b/.test(morceau)) {
      const cite = /\bsucre/.test(morceau) ? 'sucre' : 'sale';
      const oppose = cite === 'sucre' ? 'sale' : 'sucre';
      m.saveur_petit_dejeuner = sens === 'exclure' ? oppose : cite;
      phrases.push(`Petits-déjeuners ${m.saveur_petit_dejeuner === 'sucre' ? 'sucrés' : 'salés'}.`);
      continue;
    }
    for (const f of FAMILLES) {
      const trouve = morceau.match(new RegExp(`\\b(${f.mots.join('|')})\\b`));
      if (!trouve) continue;
      if (sens === 'exclure') exclus.push(...f.ids);
      else favoris.push(...f.ids);
    }
    if (sens === 'favoriser' && /vegetarien/.test(morceau)) {
      m.favoriser_recettes.push(...RECETTES.filter((r) => r.etiquettes.vegetarien && r.type === 'plat').map((r) => r.id));
      phrases.push('Plats végétariens favorisés.');
    }
  }

  const nomsDe = (ids) => ids.map((id) => ALIMENTS.find((a) => a.id === id).nom).join(', ');
  m.exclure_aliments = [...new Set(exclus)];
  if (m.exclure_aliments.length) phrases.push(`Retiré : ${nomsDe(m.exclure_aliments)}.`);
  const favorisUniques = [...new Set(favoris)].filter((id) => !m.exclure_aliments.includes(id));
  if (favorisUniques.length) {
    m.favoriser_recettes.push(
      ...RECETTES.filter((r) => r.ingredients.some((i) => favorisUniques.includes(i.aliment))).map((r) => r.id)
    );
    phrases.push(`Favorisé : ${nomsDe(favorisUniques)}.`);
  }
  m.favoriser_recettes = [...new Set(m.favoriser_recettes)];
  return { modifications: m, vide: estVide(m), explication: phrases.join(' '), source: 'regles' };
}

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
