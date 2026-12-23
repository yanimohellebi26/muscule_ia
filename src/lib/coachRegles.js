import { ALIMENTS } from './aliments';
import { RECETTES, contientAliment } from './recettes';
import { BORNES } from './profil';
import { euros } from './format';

// Règles locales du coach, sans IA : la demande est coupée en morceaux, et chaque morceau reçoit un
// sens (exclure, allergie, réduire, favoriser) appliqué aux aliments qu'il cite.
// Mesurées sur scripts/coach/demandes.txt avec scripts/coach/evaluer.mjs.

const sansAccents = (t) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/[’']/g, ' ');

const parCategorie = (...categories) => ALIMENTS.filter((a) => categories.includes(a.categorie)).map((a) => a.id);
const parAllergene = (id) => ALIMENTS.filter((a) => a.allergenes.includes(id)).map((a) => a.id);

// Mots reconnus et aliments correspondants. allergie : ce que le mot recouvre dans une allergie.
const FAMILLES = [
  { mots: ['gluten'], ids: parAllergene('gluten') },
  { mots: ['lactose', 'laitages?', 'produits? laitiers?'], ids: parAllergene('lait') },
  { mots: ['lait(?! de soja)'], ids: ['lait'], allergie: parAllergene('lait') },
  { mots: ['soja'], ids: parAllergene('soja') },
  { mots: ['arachides?', 'cacahuetes?'], ids: parAllergene('arachide') },
  { mots: ['poissons?'], ids: parCategorie('poisson'), allergie: parAllergene('poisson') },
  { mots: ['viandes?(?! hachee)'], ids: parCategorie('viande') },
  { mots: ['legumineuses?', 'legumes secs'], ids: parCategorie('legumineuse') },
  { mots: ['poulet'], ids: ['poulet_filet'] },
  { mots: ['dinde'], ids: ['dinde_escalope'] },
  { mots: ['boeuf', 'steaks?', 'viande hachee'], ids: ['steak_hache'] },
  { mots: ['jambon', 'porc'], ids: ['jambon'] },
  { mots: ['thon'], ids: ['thon'] },
  { mots: ['sardines?'], ids: ['sardines'] },
  { mots: ['colin'], ids: ['colin'] },
  { mots: ['oeufs?'], ids: ['oeufs'], allergie: parAllergene('oeuf') },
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
  { mots: ['fromage blanc'], ids: ['fromage_blanc'] },
  { mots: ['yaourts?'], ids: ['yaourt'] },
  { mots: ['brocolis?'], ids: ['brocoli'] },
  { mots: ['epinards?'], ids: ['epinards'] },
  { mots: ['courgettes?'], ids: ['courgette'] },
  { mots: ['champignons?'], ids: ['champignons'] },
  { mots: ['oignons?'], ids: ['oignon'] },
  { mots: ['carottes?'], ids: ['carotte'] },
  { mots: ['poivrons?'], ids: ['poivron'] },
].map((f) => ({ ...f, motif: new RegExp(`\\b(?:${f.mots.join('|')})\\b`) }));

const CHAIR = parCategorie('viande', 'poisson');
const REGIMES = [
  { nom: 'végétarien', mot: 'vegetar\\w*', sans: CHAIR },
  { nom: 'végétalien', mot: '(?:vegan\\w*|vegetal(?:ien\\w*|isme))', sans: [...CHAIR, ...parAllergene('lait'), ...parAllergene('oeuf'), 'miel'] },
  { nom: 'sans viande', mot: 'pesc[eo]\\w*', sans: parCategorie('viande') },
  {
    nom: 'halal',
    mot: 'halal',
    sans: ['jambon'],
    note: 'La base ne dit pas si les autres viandes sont halal : vérifie l’étiquette.',
  },
].map((r) => {
  const liaison = '(?: (?:d|de|des|un|une|du|tout|vraiment|plats?|repas|recettes?))*';
  return {
    ...r,
    sans: [...new Set(r.sans)],
    motif: new RegExp(`\\b${r.mot}\\b`),
    nie: new RegExp(`\\b(?:pas|non|jamais)\\b${liaison} ${r.mot}\\b|\\b(?:ne|n)\\b.*\\bplus\\b${liaison} ${r.mot}\\b`),
    // « plus de plats végétariens », « deux repas végétariens » : une envie, pas un régime.
    envie: new RegExp(
      `\\b(?:plus|davantage|beaucoup|aime|adore|envie|prefere)\\b${liaison} ${r.mot}\\b|` +
        `\\b(?:une?|deux|trois|quatre|quelques) (?:plats?|repas|jours?|soirs?|fois|recettes?) ${r.mot}\\b`
    ),
  };
});

const NEUTRE = /\brien contre\b|\bpas (?:de |d )?(?:souci|probleme)s?\b|\b(?:pas|plus|aucune?)\b(?: (?:d|de|une|du|tout|vraiment))* (?:allergi|intoleran)\w*/;
const ALLERGIE = /\b(?:allergi\w*|intoleran\w*|coeliaque)\b|\b(?:digere|tolere|supporte)\w*(?: \w+)? (?:pas|plus|mal)\b/;
const REDUCTION = /\b(?:moins(?! de \d)|pas trop|pas que|redui[st]\w*|diminue[rz]?|limite[rz]?)\b/;
const NEGATION = /\b(pas|sans|ni|jamais|aucune?|evite[rz]?|retire[rz]?|enleve[rz]?|supprime[rz]?|deteste|n aime|marre|stop|arrete[rz]?)\b|\bplus (du tout )?(de |d )?.*\bdu tout\b|\b(ne|n)\b.*\bplus\b/;
const PREFERENCE = /\b(plus|davantage|beaucoup|prefere|aime|adore|envie|favorise[rz]?|ajoute[rz]?)\b/;
const SAUF = /\b(?:sauf|hormis|excepte|a part)\b/;

function sensDe(morceau, precedent) {
  // « allergique au lait mais pas aux œufs »
  if (NEUTRE.test(morceau) || (precedent === 'allergie' && /^ *pas (?:a|au|aux)\b/.test(morceau))) return null;
  if (ALLERGIE.test(morceau)) return 'allergie';
  if (REDUCTION.test(morceau)) return 'reduire';
  if (NEGATION.test(morceau)) return 'exclure';
  if (PREFERENCE.test(morceau)) return 'favoriser';
  return precedent;
}

const alimentsCites = (texte, sens) =>
  FAMILLES.filter((f) => f.motif.test(texte)).flatMap((f) => (sens === 'allergie' && f.allergie) || f.ids);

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

function lireBudget(texte, m, phrases) {
  const montant = texte.match(/(\d+(?:[.,]\d+)?)\s*(?:€|euros?\b|balles\b)/);
  if (!montant) return;
  const n = Number(montant[1].replace(',', '.'));
  if (n >= BORNES.budget.min && n <= BORNES.budget.max) {
    m.budget_semaine = n;
    phrases.push(`Budget de la semaine : ${euros(n)}.`);
  } else {
    phrases.push(`Budget ignoré : il doit être entre ${BORNES.budget.min} et ${BORNES.budget.max} € par semaine.`);
  }
}

export function interpreterLocalement(demande) {
  const m = vides();
  const phrases = [];
  const exclus = new Set();
  const favoris = new Set();
  const reduits = new Set();
  const notes = new Set();
  let allergie = false;
  const texte = sansAccents(demande);
  lireBudget(texte, m, phrases);

  // Chaque morceau de phrase garde le sens du précédent s'il n'en a pas.
  let sens = null;
  let precedent = '';
  for (const morceau of texte.split(/[.;!?]|,(?!\d)|\bmais\b|\bet\b/)) {
    // « pas de poulet et du thon » : le changement d'article dit que le thon est voulu.
    const contraste =
      sens === 'exclure' && /\b(?:pas|plus) (?:de|d)\b|\bsans\b/.test(precedent) && /^ *(?:du|des|de la|de l) /.test(morceau);
    sens = sensDe(morceau, contraste ? 'favoriser' : sens);
    precedent = morceau;
    if (ALLERGIE.test(morceau) && sens === 'allergie') {
      allergie = true;
      if (/\bcoeliaque\b/.test(morceau)) parAllergene('gluten').forEach((id) => exclus.add(id));
    }

    if (/\b(?:petits?[- ]dej|matins?\b)/.test(morceau) && /\b(?:sucre|sale)e?s?\b/.test(morceau)) {
      const cite = /\bsucre/.test(morceau) ? 'sucre' : 'sale';
      const oppose = cite === 'sucre' ? 'sale' : 'sucre';
      m.saveur_petit_dejeuner = sens === 'exclure' || sens === 'reduire' ? oppose : cite;
      phrases.push(`Petits-déjeuners ${m.saveur_petit_dejeuner === 'sucre' ? 'sucrés' : 'salés'}.`);
      continue;
    }

    const [avant, ...apres] = morceau.split(SAUF);
    const retires = [];
    for (const regime of REGIMES) {
      if (!regime.motif.test(avant) || regime.nie.test(avant)) continue;
      if (regime.envie.test(avant)) {
        m.favoriser_recettes.push(...RECETTES.filter((r) => r.type === 'plat' && !contientAliment(r, regime.sans)).map((r) => r.id));
        phrases.push(`Plats favorisés : régime ${regime.nom}.`);
      } else {
        retires.push(...regime.sans);
        phrases.push(`Régime ${regime.nom}.`);
        if (regime.note) notes.add(regime.note);
      }
    }
    const cites = sens ? alimentsCites(avant, sens) : [];
    if (sens === 'exclure' || sens === 'allergie') retires.push(...cites);
    else if (sens === 'reduire') cites.forEach((id) => reduits.add(id));
    else cites.forEach((id) => favoris.add(id));

    // « pas de viande sauf le poulet » garde le poulet ; « de tout sauf du poisson » retire le poisson.
    const exceptions = apres.length ? alimentsCites(apres.join(' ')) : [];
    if (retires.length) retires.filter((id) => !exceptions.includes(id)).forEach((id) => exclus.add(id));
    else exceptions.forEach((id) => exclus.add(id));
  }

  const nomsDe = (ids) => ids.map((id) => ALIMENTS.find((a) => a.id === id).nom).join(', ');
  m.exclure_aliments = [...exclus];
  if (exclus.size) phrases.push(`Retiré : ${nomsDe(m.exclure_aliments)}.`);
  if (allergie) {
    phrases.push(
      exclus.size
        ? 'Coche aussi cette allergie dans ton profil, pour qu’elle reste après « Annuler », et lis les étiquettes.'
        : 'Je n’ai pas reconnu cet allergène : regarde les cases d’allergies de ton profil.'
    );
  }

  const voulus = [...favoris].filter((id) => !exclus.has(id));
  if (voulus.length) {
    m.favoriser_recettes.push(...RECETTES.filter((r) => contientAliment(r, voulus)).map((r) => r.id));
    phrases.push(`Favorisé : ${nomsDe(voulus)}.`);
  }
  const moins = [...reduits].filter((id) => !exclus.has(id));
  if (moins.length) {
    // Réduire sans exclure : favoriser les recettes du même type qui n'en contiennent pas.
    const types = new Set(RECETTES.filter((r) => contientAliment(r, moins)).map((r) => r.type));
    m.favoriser_recettes.push(...RECETTES.filter((r) => types.has(r.type) && !contientAliment(r, moins)).map((r) => r.id));
    phrases.push(`Moins souvent, si le budget le permet : ${nomsDe(moins)}.`);
  }
  m.favoriser_recettes = [...new Set(m.favoriser_recettes)].filter(
    (id) => !contientAliment(RECETTES.find((r) => r.id === id), m.exclure_aliments)
  );
  phrases.push(...notes);
  return { modifications: m, vide: estVide(m), explication: phrases.join(' '), source: 'regles' };
}
