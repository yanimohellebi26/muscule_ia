import { ALIMENTS } from './aliments';
import { RECETTES, contientAliment } from './recettes';
import { BORNES } from './profil';
import { euros, eurosRonds } from './format';
import { langueActuelle, tr } from '../i18n/langue';

// Règles locales du coach, sans IA : la demande est coupée en morceaux, et chaque morceau reçoit un
// sens (exclure, allergie, réduire, favoriser) appliqué aux aliments qu'il cite. Une grammaire par
// langue, les mêmes aliments pour les deux.
// Mesurées en français sur scripts/coach/demandes.txt avec scripts/coach/evaluer.mjs ; l'accord entre
// les deux langues est vérifié par coachRegles.test.js.

// Pas de « lookbehind » dans ces expressions : Safari ne les lit qu'à partir de la version 16.4.

const sansAccents = (t) =>
  t
    .toLowerCase()
    .replace(/maïs/g, 'maiz') // sinon confondu avec « mais »
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/[’'‘`]/g, ' ')
    .replace(/\s+/g, ' ');

const parCategorie = (...categories) => ALIMENTS.filter((a) => categories.includes(a.categorie)).map((a) => a.id);
const parAllergene = (id) => ALIMENTS.filter((a) => a.allergenes.includes(id)).map((a) => a.id);

// Mots reconnus dans chaque langue et aliments correspondants. allergie : ce que le mot recouvre dans
// une allergie. fauxAmi : le mot anglais veut dire autre chose dans une phrase française.
export const FAMILLES = [
  { fr: ['gluten', 'ble'], en: ['gluten', 'wheat'], ids: parAllergene('gluten') },
  { fr: ['lactose', 'laitages?', 'produits? laitiers?'], en: ['lactose', 'dairy'], ids: parAllergene('lait') },
  { fr: ['lait(?! de)', 'lait de vache'], en: ['milk'], ids: ['lait'], allergie: parAllergene('lait') },
  { fr: ['soja'], en: ['soya?', 'soymilk', 'soybeans?'], ids: parAllergene('soja') },
  { fr: ['arachides?', 'cacahuetes?'], en: ['peanuts?', 'peanutbutter'], ids: parAllergene('arachide') },
  // Aucun fruit à coque dans la base. Le mot est souvent dit pour les cacahuètes : elles partent aussi.
  { fr: ['noix(?! de coco)', 'fruits? a coques?'], en: ['(?:tree ?)?nuts?'], ids: parAllergene('arachide') },
  { fr: ['poissons?', 'fruits de mer'], en: ['fish', 'seafood'], ids: parCategorie('poisson'), allergie: parAllergene('poisson') },
  { fr: ['viandes?(?! hachee)'], en: ['meats?'], ids: parCategorie('viande') },
  { fr: ['legumineuses?', 'legumes secs'], en: ['legumes?', 'pulses?'], ids: parCategorie('legumineuse'), fauxAmi: true },
  { fr: ['poulet'], en: ['chicken'], ids: ['poulet_filet'] },
  { fr: ['dinde'], en: ['turkey'], ids: ['dinde_escalope'] },
  { fr: ['boeuf', 'steaks?', 'viande hachee'], en: ['beef', 'steaks?', 'groundmeat', 'burgers?'], ids: ['steak_hache'] },
  { fr: ['jambon', 'porc'], en: ['ham', 'pork', 'bacon'], ids: ['jambon'] },
  { fr: ['thon'], en: ['tuna'], ids: ['thon'] },
  { fr: ['sardines?'], en: ['sardines?'], ids: ['sardines'] },
  { fr: ['colin'], en: ['pollock', 'cod'], ids: ['colin'] },
  { fr: ['oeufs?'], en: ['eggs?', 'omelett?e?s?'], ids: ['oeufs'], allergie: parAllergene('oeuf') },
  { fr: ['tofu'], en: ['tofu'], ids: ['tofu'] },
  { fr: ['lentilles?'], en: ['lentils?'], ids: ['lentilles_vertes', 'lentilles_corail'] },
  { fr: ['pois chiches?', 'houmous'], en: ['chickpeas?', 'garbanzos?', 'hummus'], ids: ['pois_chiches'] },
  { fr: ['pois casses?'], en: ['splitpeas?'], ids: ['pois_casses'] },
  { fr: ['haricots rouges'], en: ['beans?'], ids: ['haricots_rouges'] },
  { fr: ['haricots verts'], en: ['greenbeans?'], ids: ['haricots_verts'] },
  { fr: ['petits pois'], en: ['peas?'], ids: ['petits_pois'] },
  { fr: ['riz'], en: ['rice'], ids: ['riz_blanc'] },
  { fr: ['pates', 'spaghettis?'], en: ['pastas?', 'spaghetti', 'noodles?', 'macaroni'], ids: ['pates'] },
  { fr: ['semoule', 'couscous'], en: ['semolina', 'couscous'], ids: ['semoule'] },
  { fr: ['pains?', 'baguettes?', 'tartines?'], en: ['breads?', 'baguettes?', 'toasts?'], ids: ['baguette', 'pain_de_mie_complet'], allergie: parAllergene('gluten') },
  { fr: ['tortillas?', 'wraps?'], en: ['tortillas?', 'wraps?'], ids: ['tortillas'] },
  { fr: ['farine'], en: ['flour'], ids: ['farine'], allergie: parAllergene('gluten') },
  { fr: ['pommes? de terre', 'patates?(?! douces?)'], en: ['potato(?:es)?'], ids: ['pommes_de_terre'] },
  { fr: ['avoine', 'porridge'], en: ['oats?', 'oatmeal', 'porridge'], ids: ['flocons_avoine'] },
  { fr: ['bananes?'], en: ['bananas?'], ids: ['banane'] },
  { fr: ['pommes?(?! de terre)'], en: ['apples?'], ids: ['pomme'] },
  { fr: ['oranges?'], en: ['oranges?'], ids: ['orange'] },
  { fr: ['raisins? secs?'], en: ['raisins?'], ids: ['raisins_secs'], fauxAmi: true },
  { fr: ['compotes?'], en: ['applesauce'], ids: ['compote'] },
  { fr: ['fromages? blancs?'], en: ['fromage blanc', 'quark'], ids: ['fromage_blanc'], allergie: parAllergene('lait') },
  { fr: ['yaourts?', 'yogourts?'], en: ['yogh?urts?'], ids: ['yaourt'], allergie: parAllergene('lait') },
  { fr: ['fromages?(?! blancs?)', 'emmental'], en: ['cheeses?', 'emmental'], ids: ['emmental'], allergie: parAllergene('lait') },
  { fr: ['beurre(?! (?:de cacahuete|d arachide))'], en: ['butter'], ids: ['beurre'], allergie: parAllergene('lait') },
  { fr: ['brocolis?'], en: ['broccoli'], ids: ['brocoli'] },
  { fr: ['epinards?'], en: ['spinach'], ids: ['epinards'] },
  { fr: ['courgettes?'], en: ['zucchinis?', 'courgettes?'], ids: ['courgette'] },
  { fr: ['champignons?'], en: ['mushrooms?'], ids: ['champignons'] },
  { fr: ['oignons?'], en: ['onions?'], ids: ['oignon'] },
  { fr: ['carottes?'], en: ['carrots?'], ids: ['carotte'] },
  { fr: ['poivrons?'], en: ['peppers?'], ids: ['poivron'] },
  { fr: ['poireaux?'], en: ['leeks?'], ids: ['poireau'] },
  { fr: ['tomates?'], en: ['tomato(?:es)?'], ids: ['tomates_pelees', 'coulis_tomate', 'concentre_tomate'] },
  { fr: ['maiz'], en: ['corn', 'sweetcorn'], ids: ['mais'] },
  { fr: ['miel'], en: ['honey'], ids: ['miel'] },
  { fr: ['confitures?'], en: ['jams?'], ids: ['confiture'] },
].map((f) => ({
  ...f,
  motifs: { fr: new RegExp(`\\b(?:${f.fr.join('|')})\\b`), en: new RegExp(`\\b(?:${f.en.join('|')})\\b`) },
}));

const CHAIR = parCategorie('viande', 'poisson');
const liaisons = {
  fr: '(?: (?:d|de|des|un|une|du|tout|vraiment|plats?|repas|recettes?))*',
  en: '(?: (?:an?|any|the|really|fully|strictly|longer|more|meals?|dish(?:es)?|recipes?|eat|eating|be|being))*',
};
const REGIMES = [
  { nom: () => tr('végétarien', 'vegetarian'), fr: 'vegetar\\w*', en: '(?:vegetarian\\w*|veggie)', sans: CHAIR },
  {
    nom: () => tr('végétalien', 'vegan'),
    fr: '(?:vegan\\w*|vegetal(?:ien\\w*|isme))',
    en: '(?:vegan\\w*|plant based)',
    sans: [...CHAIR, ...parAllergene('lait'), ...parAllergene('oeuf'), 'miel'],
  },
  { nom: () => tr('sans viande', 'meat-free'), fr: 'pesc[eo]\\w*', en: '(?:pesc[aeo]\\w*|meatless|meat free)', sans: parCategorie('viande') },
  {
    nom: () => tr('halal', 'halal'),
    fr: 'halal',
    en: 'halal',
    sans: ['jambon'],
    note: () =>
      tr(
        'La base ne dit pas si les autres viandes sont halal : vérifie l’étiquette.',
        'The data does not say whether the other meats are halal: check the label.'
      ),
  },
].map((r) => ({
  ...r,
  sans: [...new Set(r.sans)],
  motif: { fr: new RegExp(`\\b${r.fr}\\b`), en: new RegExp(`\\b${r.en}\\b`) },
  nie: {
    fr: new RegExp(`\\b(?:pas|non|jamais)\\b${liaisons.fr} ${r.fr}\\b|\\b(?:ne|n)\\b.*\\bplus\\b${liaisons.fr} ${r.fr}\\b`),
    en: new RegExp(`\\b(?:not|no|never|isn t|don t (?:want|like|need|have)|used to be)\\b${liaisons.en} ${r.en}\\b`),
  },
  // « plus de plats végétariens », « deux repas végétariens » : une envie, pas un régime.
  envie: {
    fr: new RegExp(
      `\\b(?:plus|davantage|beaucoup|aime|adore|envie|prefere)\\b${liaisons.fr} ${r.fr}\\b|` +
        `\\b(?:une?|deux|trois|quatre|quelques) (?:plats?|repas|jours?|soirs?|fois|recettes?) ${r.fr}\\b`
    ),
    en: new RegExp(
      `\\b(?:more|lots? of|plenty of|love|like|enjoy|prefer|craving)\\b${liaisons.en} ${r.en}\\b|` +
        `\\b(?:an?|one|two|three|four|(?:a )?few|a couple of|\\d) ${r.en} (?:meals?|dish(?:es)?|days?|dinners?|lunch(?:es)?|recipes?|nights?|times?)\\b|` +
        `\\b${r.en} (?:mondays?|(?:\\w+ )?(?:once|twice)|on \\w+days?|\\w+ times a week)\\b`
    ),
  },
}));

// Mots anglais suivis de « free » : « dairy-free », « nut free ». La viande est traitée comme un régime.
const SANS_X = `((?:${FAMILLES.flatMap((f) => (f.en.includes('meats?') ? [] : f.en)).join('|')}))[- ]free\\b`;

const GRAMMAIRES = {
  fr: {
    mots: /\b(?:je|j|suis|pas|plus|de|du|des|d|le|la|les|l|un|une|et|ou|ni|sans|avec|mais|moins|trop|pour|au|aux|cette|semaine|mon|mes|ne|n|jamais|que|qu|ai|aime|veux|voudrais|retire|enleve|evite|deteste|allergique|petits?|dejeuners?|repas|sucres?|sales?)\b/g,
    preparer: [[/\bremplace[rz]? (.+?) par /g, '. sans $1 . ajoute ']],
    coupure: /[.;!?]|,(?!\d)|\bmais\b|\bet\b/,
    neutre: /\brien contre\b|\bpas (?:de |d )?(?:souci|probleme)s?\b|\b(?:pas|plus|aucune?)\b(?: (?:d|de|une|du|tout|vraiment))* (?:allergi|intoleran)\w*/,
    suiteNeutre: /^ *pas (?:a|au|aux)\b/,
    suiteAllergie: /^ *(?:au|aux|a la|a l)\b/,
    allergie: /\b(?:allergi\w*|intoleran\w*|coeliaque)\b|\b(?:digere|tolere|supporte)\w*(?: \w+)? (?:pas|plus|mal)\b/,
    allergieSeule: /\b(?:allergi\w*|intoleran\w*)(?: (?:a ca|a cela))? *$/,
    coeliaque: /\bcoeliaque\b/,
    strict: /\bpeux pas (?:manger|boire|prendre|consommer|avaler)\b/,
    reduction: /\b(?:moins(?! de \d)|pas trop|trop de|pas que|redui[st]\w*|diminue[rz]?|limite[rz]?)\b/,
    negation: /\b(pas|sans|ni|jamais|aucune?|evite[rz]?|retire[rz]?|enleve[rz]?|supprime[rz]?|deteste|n aime|marre|stop|arrete[rz]?)\b|\bplus (du tout )?(de |d )?.*\bdu tout\b|\b(ne|n)\b.*\bplus\b/,
    preference: /\b(plus|davantage|beaucoup|prefere|aime|adore|envie|favorise[rz]?|ajoute[rz]?)\b/,
    // « pas de poulet et du thon » : le changement d'article dit que le thon est voulu.
    contraste: (avant, morceau) => /\b(?:pas|plus) (?:de|d)\b|\bsans\b/.test(avant) && /^ *(?:du|des|de la|de l) /.test(morceau),
    sauf: /\b(?:sauf|hormis|excepte|a part)\b/,
    matin: /\b(?:petits?[- ]dej|matins?\b)/,
    sucre: /\bsucree?s?\b/,
    sale: /\bsalee?s?\b/,
  },
  en: {
    mots: /\b(?:i|m|ve|my|no|not|without|with|the|this|week|and|or|to|for|am|can|cant|don|dont|less|fewer|more|some|any|but|only|have|want|eat|like|love|hate|avoid|remove|never|allergic|allergy|allergies|please|meals?|breakfasts?|sweet|savou?ry|budget is|is|are|of|everything|free|except)\b/g,
    preparer: [
      [/\bpeanut butter\b/g, 'peanutbutter'],
      [/\bsoya? milk\b/g, 'soymilk'],
      [/\b(?:almond|oat|coconut|rice|plant) milk\b/g, 'plantmilk'],
      [/\bgreen beans?\b/g, 'greenbeans'],
      [/\bsplit peas?\b/g, 'splitpeas'],
      [/\bchick[- ]peas?\b/g, 'chickpeas'],
      [/\bsweet potato(?:es)?\b/g, 'sweetpotatoes'],
      [/\bsweet ?corn\b/g, 'corn'],
      [/\bblack pepper\b/g, 'blackspice'],
      [/\bapple sauce\b/g, 'applesauce'],
      [/\b(?:ground|minced) (?:meat|beef)\b/g, 'groundmeat'],
      [/\bplant-based\b/g, 'plant based'],
      [/\bmeat-free\b/g, 'meat free'],
      [new RegExp(`\\b(?:not|no need for|don t need)(?: an?| any)? ${SANS_X}`, 'g'), ' '],
      [new RegExp(`\\b${SANS_X}`, 'g'), ' . strictfree $1 . strictend '],
      [/\b(?:would|i d) like\b/g, 'i want'],
      [/\b(?:can t|cannot) get enough\b|\bdon t forget\b|\bwhy not\b|\bnot enough\b/g, 'more'],
      [/\bnot (?:ok|okay|fine|good|happy|cool) with\b/g, 'without'],
      [/\b(?:everything|anything|all|everything else) but\b/g, 'everything except'],
      [/\b(?:swap|replace|switch|exchange|trade)(?: out)? (.+?) (?:for|with|by) /g, '. without $1 . more '],
      [/\b(?:instead of|rather than|in place of)\b/g, '. without '],
    ],
    coupure: /[;!?]|\.(?!\d)|,(?!\d)|\bbut\b|\band\b|\bhowever\b|\bthough\b/,
    neutre:
      /\bnothing against\b|\b(?:no|not a|don t have an?|don t have any) (?:problem|issue|trouble)s?\b|\b(?:don t|dont|do not) mind\b|\b(?:not|no|no longer|never|isn t|aren t|without|don t have|dont have|do not have)\b(?: (?:an?|any|actually|really|known|food|been|currently|at all))* (?:allerg|intoleran)\w*|\b(?:ok|okay|fine|good|happy|cool) with\b|\b(?:is|are) (?:fine|ok|okay)\b/,
    suiteNeutre: /^ *not\b(?! (?:a fan|keen|into|fond|a big|too|so))/,
    suiteAllergie: /^ *to\b/,
    allergie:
      /\b(?:allerg(?:y|ies|ic|ens?)|intoleran\w*|co?eliac|anaphyla\w*)\b|\b(?:can t|cant|cannot|can not|don t|dont|do not) (?:\w+ )?(?:digest|tolerate)\b|\bmakes? me (?:sick|ill)\b|\breact(?:ions?)? (?:badly )?to\b/,
    allergieSeule: /\b(?:allerg(?:y|ies|ic)|intoleran\w*)(?: to (?:it|them|that|those|this|these|both))? *$/,
    coeliaque: /\bco?eliac\b/,
    strict: /\bstrictfree\b|\b(?:can t|cant|cannot|can not|not allowed to|must not|mustn t|shouldn t|should not|unable to)(?: \w+)? (?:eat|have|drink|consume|touch)\b/,
    reduction:
      /\b(?:less(?! than (?:€ ?)?\d)|fewer|too (?:much|many)|not (?:so|that) (?:much|many)|not (?:only|just)|cut(?:ting)? (?:down|back)|reduce\w*|limit\w*|go easy|easy on|not every day)\b/,
    negation:
      /\b(?:no|not|without|never|avoid\w*|remov\w*|skip|hate|dislike|don t|dont|doesn t|won t|can t|cant|cannot|exclud\w*|stop|drop|ditch|ban|sick of|tired of|fed up|bored of|bored with|had enough|enough of|enough with|cut|get rid|rid of|take out|leave out|take away|nor|neither|quit|stay away|gross|disgusting|awful|(?:problem|trouble|issue)s? with)\b/,
    preference:
      /\b(?:more|love|like|want|prefer|add|extra|with|craving|crave|fancy|favou?r\w*|plenty|lots?|some|enjoy|include|give me)\b/,
    contraste: () => false, // « no chicken and some tuna » : « some » suffit
    sauf: /\b(?:except(?: for)?|apart from|other than|aside from|besides|excluding)\b/,
    matin: /\b(?:breakfasts?|mornings?)\b/,
    sucre: /\b(?:sweet\w*|sugar\w*)\b/,
    sale: /\b(?:savou?ry|salty)\b/,
  },
};

function sensDe(morceau, precedent, g, neutreAllergie) {
  if (/^ *strictend\b/.test(morceau)) precedent = null;
  // « pas allergique au lait mais aux œufs »
  if (neutreAllergie && g.suiteAllergie.test(morceau)) return 'allergie';
  // « allergique au lait mais pas aux œufs »
  if (g.neutre.test(morceau) || (precedent === 'allergie' && g.suiteNeutre.test(morceau))) return null;
  if (g.allergie.test(morceau)) return 'allergie';
  if (g.strict.test(morceau)) return 'strict';
  if (g.reduction.test(morceau)) return 'reduire';
  if (g.negation.test(morceau)) return 'exclure';
  if (g.preference.test(morceau)) return 'favoriser';
  return precedent;
}

const RETIRE = ['exclure', 'strict', 'allergie'];

function alimentsCites(texte, sens, langue) {
  const large = sens === 'allergie' || sens === 'strict';
  const ids = (familles) => familles.flatMap((f) => (large && f.allergie) || f.ids);
  const propres = ids(FAMILLES.filter((f) => f.motifs[langue].test(texte)));
  // Un aliment nommé dans l'autre langue est retiré quand même (« I'm allergic to poisson »).
  if (propres.length || !RETIRE.includes(sens)) return propres;
  return ids(FAMILLES.filter((f) => !f.fauxAmi && f.motifs[langue === 'fr' ? 'en' : 'fr'].test(texte)));
}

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

const MONTANT = '(\\d+(?:[.,]\\d+)?)';
const BUDGET = new RegExp(`(?:€|\\beuros?\\b) ?${MONTANT}|${MONTANT} ?(?:€|euros?\\b|eur\\b|balles\\b)`);
const AUTRE_MONNAIE = /[$£]\s?\d|\d\s?(?:[$£]|dollars?\b|bucks?\b|pounds?\b|usd\b|gbp\b)/;

function lireBudget(texte, m, phrases) {
  const montant = texte.match(BUDGET);
  if (!montant) {
    if (AUTRE_MONNAIE.test(texte)) {
      phrases.push(tr('Les prix sont en euros : donne ton budget en €.', 'Prices are in euros: give your budget in €.'));
    }
    return;
  }
  const n = Number((montant[1] ?? montant[2]).replace(',', '.'));
  const { min, max } = BORNES.budget;
  if (n >= min && n <= max) {
    m.budget_semaine = n;
    phrases.push(tr(`Budget de la semaine : ${euros(n)}.`, `Budget for the week: ${euros(n)}.`));
  } else {
    phrases.push(
      tr(
        `Budget ignoré : il doit être entre ${min} et ${eurosRonds(max)} par semaine.`,
        `Budget ignored: it must be between ${eurosRonds(min)} and ${eurosRonds(max)} a week.`
      )
    );
  }
}

// La langue de la phrase, pas celle de l'écran. En cas de doute, les deux grammaires sont essayées.
function languesProbables(texte) {
  const score = (l) => (texte.match(GRAMMAIRES[l].mots) ?? []).length + FAMILLES.filter((f) => f.motifs[l].test(texte)).length;
  const [fr, en] = [score('fr'), score('en')];
  if (fr !== en) return [fr > en ? 'fr' : 'en'];
  return langueActuelle() === 'fr' ? ['fr', 'en'] : ['en', 'fr'];
}

export function interpreterLocalement(demande) {
  const texte = sansAccents(demande);
  const resultats = languesProbables(texte).map((langue) => interpreter(texte, langue));
  return resultats.find((r) => !r.vide) ?? resultats[0];
}

function interpreter(brut, langue) {
  const g = GRAMMAIRES[langue];
  const texte = g.preparer.reduce((t, [motif, par]) => t.replace(motif, par), brut);
  const m = vides();
  const phrases = [];
  const exclus = new Set();
  const favoris = new Set();
  const reduits = new Set();
  const notes = new Set();
  let allergie = false;
  let inconnu = false;
  lireBudget(texte, m, phrases);

  // Chaque morceau de phrase garde le sens du précédent s'il n'en a pas.
  let sens = null;
  let neutreAllergie = false;
  let precedent = '';
  for (const morceau of texte.split(g.coupure)) {
    const contraste = sens === 'exclure' && g.contraste(precedent, morceau);
    sens = sensDe(morceau, contraste ? 'favoriser' : sens, g, neutreAllergie);
    neutreAllergie = sens === null && g.allergie.test(morceau);
    const citePrecedent = precedent;
    precedent = morceau;
    const ditAllergie = sens === 'allergie' && g.allergie.test(morceau);
    if (sens === 'allergie') allergie = true;
    if (ditAllergie && g.coeliaque.test(morceau)) parAllergene('gluten').forEach((id) => exclus.add(id));

    if (g.matin.test(morceau) && (g.sucre.test(morceau) || g.sale.test(morceau))) {
      const cite = g.sucre.test(morceau) ? 'sucre' : 'sale';
      const oppose = cite === 'sucre' ? 'sale' : 'sucre';
      m.saveur_petit_dejeuner = RETIRE.includes(sens) || sens === 'reduire' ? oppose : cite;
      phrases.push(
        m.saveur_petit_dejeuner === 'sucre'
          ? tr('Petits-déjeuners sucrés.', 'Sweet breakfasts.')
          : tr('Petits-déjeuners salés.', 'Savory breakfasts.')
      );
      continue;
    }

    const [avant, ...apres] = morceau.split(g.sauf);
    const retires = [];
    for (const regime of REGIMES) {
      if (!regime.motif[langue].test(avant) || regime.nie[langue].test(avant)) continue;
      if (regime.envie[langue].test(avant)) {
        m.favoriser_recettes.push(...RECETTES.filter((r) => r.type === 'plat' && !contientAliment(r, regime.sans)).map((r) => r.id));
        phrases.push(tr(`Plats favorisés : régime ${regime.nom()}.`, `Favored dishes: ${regime.nom()}.`));
      } else {
        retires.push(...regime.sans);
        phrases.push(tr(`Régime ${regime.nom()}.`, `Diet: ${regime.nom()}.`));
        if (regime.note) notes.add(regime.note());
      }
    }
    let cites = sens ? alimentsCites(avant, sens, langue) : [];
    if (ditAllergie && !cites.length && !g.coeliaque.test(morceau)) {
      // « pas de lait, je suis allergique » : l'allergie porte sur ce qui vient d'être cité.
      if (g.allergieSeule.test(morceau)) cites = alimentsCites(citePrecedent, 'allergie', langue);
      else inconnu = true;
    }
    if (RETIRE.includes(sens)) retires.push(...cites);
    else if (sens === 'reduire') cites.forEach((id) => reduits.add(id));
    else cites.forEach((id) => favoris.add(id));

    // « pas de viande sauf le poulet » garde le poulet ; « de tout sauf du poisson » retire le poisson.
    const exceptions = apres.length ? alimentsCites(apres.join(' '), 'exclure', langue) : [];
    if (retires.length) retires.filter((id) => !exceptions.includes(id)).forEach((id) => exclus.add(id));
    else exceptions.forEach((id) => exclus.add(id));
  }

  const nomsDe = (ids) => ids.map((id) => ALIMENTS.find((a) => a.id === id).nom).join(', ');
  m.exclure_aliments = [...exclus];
  if (exclus.size) phrases.push(`${tr('Retiré :', 'Removed:')} ${nomsDe(m.exclure_aliments)}.`);
  if (allergie && (inconnu || !exclus.size)) {
    phrases.push(
      tr(
        'Je n’ai pas reconnu cet allergène : regarde les cases d’allergies de ton profil.',
        'I did not recognize that allergen: check the allergy boxes in your profile.'
      )
    );
  }
  if (allergie && exclus.size) {
    phrases.push(
      tr(
        'Coche aussi cette allergie dans ton profil, pour qu’elle reste après « Annuler », et lis les étiquettes.',
        'Tick this allergy in your profile too, so it stays after “Undo”, and read the labels.'
      )
    );
  }

  const voulus = [...favoris].filter((id) => !exclus.has(id));
  if (voulus.length) {
    m.favoriser_recettes.push(...RECETTES.filter((r) => contientAliment(r, voulus)).map((r) => r.id));
    phrases.push(`${tr('Favorisé :', 'Favored:')} ${nomsDe(voulus)}.`);
  }
  const moins = [...reduits].filter((id) => !exclus.has(id));
  if (moins.length) {
    // Réduire sans exclure : favoriser les recettes du même type qui n'en contiennent pas.
    const types = new Set(RECETTES.filter((r) => contientAliment(r, moins)).map((r) => r.type));
    m.favoriser_recettes.push(...RECETTES.filter((r) => types.has(r.type) && !contientAliment(r, moins)).map((r) => r.id));
    phrases.push(`${tr('Moins souvent, si le budget le permet :', 'Less often, if the budget allows:')} ${nomsDe(moins)}.`);
  }
  m.favoriser_recettes = [...new Set(m.favoriser_recettes)].filter(
    (id) => !contientAliment(RECETTES.find((r) => r.id === id), m.exclure_aliments)
  );
  phrases.push(...notes);
  return { modifications: m, vide: estVide(m), explication: phrases.join(' '), source: 'regles' };
}
