/*
 * POST /api/coach : { action: "modifier", demande, langue } ou { action: "expliquer", plan, langue }.
 * Sans clé Vertex côté serveur : 503, et l'application passe à ses règles locales.
 *
 * Une panne laisse une ligne dans les journaux de Vercel : son code, son détail technique et sa durée.
 * Jamais la demande, l'adresse IP, la réponse du modèle ni le message d'une exception, qui peut en citer un extrait.
 */
const { ErreurCoach, configuration, creerLimiteur, executer, preparer } = require('./_lib/coach');

function adresse(req) {
  // Sur Vercel, x-real-ip est fixé par la plateforme.
  return req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || 'inconnue';
}

// req.body lève une erreur quand le JSON reçu est mal formé.
function lireCorps(req) {
  try {
    return req.body;
  } catch {
    throw new ErreurCoach(400, 'requete_invalide');
  }
}

function noterPanne(e, action, ms) {
  const ligne = { service: 'coach', action, ms };
  if (e instanceof ErreurCoach) Object.assign(ligne, { statut: e.statut, code: e.code, detail: e.detail });
  else {
    // Le nom et l'endroit de l'erreur suffisent à la retrouver, sans son message.
    const endroit = String((e && e.stack) || '').split('\n').find((l) => /^\s+at /.test(l));
    Object.assign(ligne, { statut: 500, code: 'erreur_interne', detail: (e && e.name) || typeof e, endroit: endroit && endroit.trim() });
  }
  console.error(JSON.stringify(ligne));
}

function creerGestionnaire({ env = process.env, limiteur = creerLimiteur(), options } = {}) {
  return async function gestionnaire(req, res) {
    const debut = Date.now();
    let action;
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ erreur: 'methode_non_autorisee' });
    }
    try {
      const config = configuration(env);
      if (!config) throw new ErreurCoach(503, 'ia_non_configuree');
      // Une demande invalide est refusée avant les compteurs : elle ne coûte rien et n'use pas le plafond du jour.
      const appel = preparer(lireCorps(req));
      action = appel.action;
      const passage = limiteur(adresse(req));
      if (!passage.ok) {
        if (passage.signaler) console.warn(JSON.stringify({ service: 'coach', code: 'plafond_du_jour' }));
        res.setHeader('Retry-After', String(passage.attente));
        return res.status(429).json({ erreur: 'trop_de_requetes' });
      }
      return res.status(200).json(await executer(appel, config, options));
    } catch (e) {
      const connue = e instanceof ErreurCoach;
      if (!connue || e.statut >= 500) noterPanne(e, action, Date.now() - debut);
      return res.status(connue ? e.statut : 500).json({ erreur: connue ? e.code : 'erreur_interne' });
    }
  };
}

module.exports = creerGestionnaire();
module.exports.creerGestionnaire = creerGestionnaire;
