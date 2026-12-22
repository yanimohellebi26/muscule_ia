/*
 * POST /api/coach : { action: "modifier", demande } ou { action: "expliquer", plan }.
 * Sans clé Vertex côté serveur : 503, et l'application passe à ses règles locales.
 */
const { ErreurCoach, configuration, creerLimiteur, traiter } = require('./_lib/coach');

function adresse(req) {
  // Sur Vercel, x-real-ip est fixé par la plateforme.
  return req.headers['x-real-ip'] || (req.socket && req.socket.remoteAddress) || 'inconnue';
}

function creerGestionnaire({ env = process.env, limiteur = creerLimiteur(), options } = {}) {
  return async function gestionnaire(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ erreur: 'methode_non_autorisee' });
    }
    const config = configuration(env);
    if (!config) return res.status(503).json({ erreur: 'ia_non_configuree' });
    const passage = limiteur(adresse(req));
    if (!passage.ok) {
      res.setHeader('Retry-After', String(passage.attente));
      return res.status(429).json({ erreur: 'trop_de_requetes' });
    }
    try {
      return res.status(200).json(await traiter(req.body, config, options));
    } catch (e) {
      if (e instanceof ErreurCoach) return res.status(e.statut).json({ erreur: e.code });
      // req.body lève une erreur quand le JSON reçu est mal formé.
      return res.status(400).json({ erreur: 'requete_invalide' });
    }
  };
}

module.exports = creerGestionnaire();
module.exports.creerGestionnaire = creerGestionnaire;
