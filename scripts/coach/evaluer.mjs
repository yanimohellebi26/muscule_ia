// Compare le coach aux demandes annotées de demandes.txt.
// Règles locales :
//   node --import ./scripts/mesures/charger.mjs scripts/coach/evaluer.mjs regles [rapport.json]
// Gemini, avec la validation de api/_lib/coach.js (un appel par demande, clé lue dans .env, jamais affichée) :
//   node --env-file=.env --import ./scripts/mesures/charger.mjs scripts/coach/evaluer.mjs gemini [rapport.json]
// Les deux ensemble, comme sur le site : même commande avec « ensemble » au lieu de « gemini ».
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { ALIMENTS } from '../../src/lib/aliments.js';
import { completerParLesRegles, interpreterLocalement } from '../../src/lib/coach.js';
import { RECETTES, contientAliment } from '../../src/lib/recettes.js';

const LOTS = { r: 'reglage', t: 'test' };

function aliments(texte) {
  const ids = new Set();
  for (const nom of texte.split(',')) {
    if (nom[0] === '-') ids.delete(nom.slice(1));
    else if (nom[0] === '@') ALIMENTS.filter((a) => a.categorie === nom.slice(1)).forEach((a) => ids.add(a.id));
    else if (nom[0] === '!') ALIMENTS.filter((a) => a.allergenes.includes(nom.slice(1))).forEach((a) => ids.add(a.id));
    else if (ALIMENTS.some((a) => a.id === nom)) ids.add(nom);
    else throw new Error(`Aliment inconnu dans demandes.txt : ${nom}`);
  }
  return [...ids];
}

function lireDemandes() {
  return readFileSync(new URL('demandes.txt', import.meta.url), 'utf8')
    .split('\n')
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => {
      const [lot, categorie, demande, reste] = l.split('|').map((x) => x.trim());
      const cles = Object.fromEntries((reste ? reste.split(';') : []).map((x) => x.trim().split('=')));
      let favoris = null; // recettes qu'il est juste de favoriser ; null : aucune
      if (cles.plus === 'vegetarien') favoris = RECETTES.filter((r) => r.etiquettes.vegetarien);
      else if (cles.plus) favoris = RECETTES.filter((r) => contientAliment(r, aliments(cles.plus)));
      else if (cles.moins) favoris = RECETTES.filter((r) => !contientAliment(r, aliments(cles.moins)));
      return {
        lot: LOTS[lot],
        categorie,
        demande,
        sans: cles.sans ? aliments(cles.sans) : [],
        favoris: favoris && favoris.map((r) => r.id),
        budget: cles.budget ? Number(cles.budget) : null,
        saveur: cles.saveur ?? null,
      };
    });
}

// Exclure un aliment ou toutes ses recettes revient au même pour la semaine : on compare les recettes
// retirées, plus les aliments attendus qui ne sont dans aucune recette (oranges, par exemple).
const recettesSans = (sans, recettes = []) =>
  RECETTES.filter((r) => contientAliment(r, sans) || recettes.includes(r.id)).map((r) => r.id);
const horsRecettes = (ids) => ids.filter((id) => !RECETTES.some((r) => contientAliment(r, [id])));

function noter(cas, m) {
  const attendues = [...recettesSans(cas.sans), ...horsRecettes(cas.sans)];
  const obtenues = [...recettesSans(m.exclure_aliments, m.exclure_recettes), ...horsRecettes(m.exclure_aliments)];
  const manquee = attendues.some((id) => !obtenues.includes(id));
  const enTrop = obtenues.some((id) => !attendues.includes(id));
  // Une recette à la fois favorisée et retirée n'est jamais servie : on ne la compte pas.
  const favorisees = m.favoriser_recettes.filter((id) => !obtenues.includes(id));
  const favorisJustes = cas.favoris
    ? favorisees.length > 0 && favorisees.every((id) => cas.favoris.includes(id))
    : favorisees.length === 0;
  return {
    juste: !manquee && !enTrop && favorisJustes && m.budget_semaine === cas.budget && m.saveur_petit_dejeuner === cas.saveur,
    manquee,
    enTrop,
  };
}

const quantile = (liste, q) => [...liste].sort((a, b) => a - b)[Math.min(liste.length - 1, Math.floor(q * liste.length))];

function resume(lignes) {
  const compte = (f) => lignes.filter(f).length;
  const categories = {};
  for (const l of lignes) {
    const c = (categories[l.cas.categorie] ??= { justes: 0, total: 0 });
    c.total += 1;
    if (l.juste) c.justes += 1;
  }
  return {
    justes: compte((l) => l.juste),
    total: lignes.length,
    exclusions_attendues: compte((l) => l.cas.sans.length > 0),
    exclusions_manquees: compte((l) => l.manquee),
    exclusions_en_trop: compte((l) => l.enTrop),
    reponses_avec_rejet: compte((l) => l.rejets > 0),
    erreurs: compte((l) => l.erreur),
    ms_median: Number(quantile(lignes.map((l) => l.ms), 0.5).toFixed(1)),
    ms_max: Number(Math.max(...lignes.map((l) => l.ms)).toFixed(1)),
    categories,
  };
}

function choisirVoie(voie) {
  if (voie === 'regles') return interpreterLocalement;
  if (voie !== 'gemini' && voie !== 'ensemble') throw new Error('Voie attendue : regles, gemini ou ensemble.');
  const { configuration, executer, preparer } = createRequire(import.meta.url)('../../api/_lib/coach.js');
  const config = configuration();
  if (!config) throw new Error('VERTEX_API_KEY et VERTEX_PROJECT sont nécessaires (fichier .env, ignoré par git).');
  const demander = (demande) => executer(preparer({ action: 'modifier', demande }), config);
  if (voie === 'gemini') return demander;
  return async (demande) => {
    const r = await demander(demande);
    return { ...r, modifications: completerParLesRegles(r.modifications, demande).modifications };
  };
}

const voie = process.argv[2];
const interpreter = choisirVoie(voie);
const demandes = lireDemandes();
const lignes = new Array(demandes.length);

async function mesurer(cas) {
  const debut = performance.now();
  try {
    const r = await interpreter(cas.demande);
    return { cas, ms: performance.now() - debut, rejets: r.rejets ?? 0, ...noter(cas, r.modifications) };
  } catch (e) {
    if (voie === 'regles') throw e;
    return { cas, ms: performance.now() - debut, erreur: e.code ?? 'erreur', juste: false, manquee: cas.sans.length > 0 };
  }
}

// Cinq appels de front au modèle : la durée de chacun reste mesurée séparément. Les règles, une à la fois.
let suivante = 0;
async function file() {
  while (suivante < demandes.length) {
    const i = suivante++;
    lignes[i] = await mesurer(demandes[i]);
  }
}
await Promise.all(Array.from({ length: voie === 'regles' ? 1 : 5 }, file));

const lot = (nom) => lignes.filter((l) => l.cas.lot === nom);
const rapport = {
  voie,
  reglage: resume(lot('reglage')),
  test: resume(lot('test')),
  // Les fautes du lot de test ne sont pas listées : corriger les règles d'après elles fausserait la mesure.
  fautes_reglage: lot('reglage').filter((l) => !l.juste).map((l) => l.cas.demande),
};
const texte = JSON.stringify(rapport, null, 2) + '\n';
if (process.argv[3]) writeFileSync(process.argv[3], texte);
process.stdout.write(texte);
