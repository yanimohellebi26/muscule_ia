import { useState } from 'react';
import { useApp } from '../../../context/AppContext';
import { LONGUEUR_MAX, demanderAuCoach, expliquerPlan } from '../../../lib/coach';
import { aliment } from '../../../lib/aliments';
import { recette } from '../../../lib/recettes';
import { euros } from '../../../lib/format';
import './Coach.css';

export const EXEMPLES = ['Pas de poisson cette semaine', 'J’ai 45 € cette semaine', 'Plus de petits-déjeuners sucrés'];
const SOURCES = { gemini: 'Compris par Gemini, vérifié par le code', regles: 'Compris par des règles simples, sans IA' };

function reglagesActifs(coach) {
  const liste = [];
  if (coach.budgetSemaine !== null) liste.push(`Budget : ${euros(coach.budgetSemaine)}`);
  if (coach.saveurPetitDejeuner) {
    liste.push(`Petits-déjeuners ${coach.saveurPetitDejeuner === 'sucre' ? 'sucrés' : 'salés'}`);
  }
  coach.exclureAliments.forEach((id) => liste.push(`Sans : ${aliment(id).nom}`));
  coach.exclureRecettes.forEach((id) => liste.push(`Sans : ${recette(id).nom}`));
  if (coach.favoriserRecettes.length) {
    liste.push(`${coach.favoriserRecettes.length} recette${coach.favoriserRecettes.length > 1 ? 's' : ''} favorisée${coach.favoriserRecettes.length > 1 ? 's' : ''}`);
  }
  return liste;
}

function Coach({ plan }) {
  const { etat, envoyer } = useApp();
  const [demande, setDemande] = useState('');
  const [occupe, setOccupe] = useState(false);
  const [retour, setRetour] = useState(null);
  const [explication, setExplication] = useState(null);
  const reglages = reglagesActifs(etat.coach);

  const soumettre = async (e) => {
    e.preventDefault();
    const texte = demande.trim();
    if (!texte || occupe) return;
    setOccupe(true);
    setRetour(null);
    const r = await demanderAuCoach(texte);
    setOccupe(false);
    if (r.vide) {
      setRetour({
        texte: r.explication || 'Je n’ai pas compris. Cite un aliment à retirer ou à favoriser, un budget, ou le goût du petit-déjeuner.',
      });
      return;
    }
    envoyer({ type: 'coach/appliquer', modifications: r.modifications, demande: texte, explication: r.explication, source: r.source });
    setRetour({ texte: r.explication, source: r.source });
    setDemande('');
  };

  const expliquer = async () => {
    setOccupe(true);
    const r = await expliquerPlan(plan, etat.profil.objectif, (id) => recette(id).nom);
    setExplication({ ...r, plan });
    setOccupe(false);
  };

  return (
    <section className="panneau coach" aria-labelledby="titre-coach">
      <h2 id="titre-coach">Ajuster ma semaine</h2>
      <form onSubmit={soumettre}>
        <label htmlFor="coach-demande">Que veux-tu changer ?</label>
        <div className="coach-saisie">
          <input
            id="coach-demande"
            type="text"
            value={demande}
            maxLength={LONGUEUR_MAX}
            autoComplete="off"
            onChange={(e) => setDemande(e.target.value)}
            aria-describedby="coach-aide"
          />
          <button type="submit" className="bouton" disabled={occupe || !demande.trim()}>
            {occupe ? 'En cours…' : 'Appliquer'}
          </button>
        </div>
        <div className="coach-exemples" role="group" aria-label="Exemples de demandes">
          {EXEMPLES.map((x) => (
            <button key={x} type="button" onClick={() => setDemande(x)}>
              {x}
            </button>
          ))}
        </div>
        <p id="coach-aide" className="note">
          Ta phrase est envoyée au serveur du site, puis à Gemini si le service est actif. N’y mets rien de personnel.
        </p>
      </form>
      <div role="status">
        {retour && (
          <div className="info coach-retour">
            <p>{retour.texte}</p>
            {retour.source && <p className="note">{SOURCES[retour.source]}. Les chiffres viennent du planificateur.</p>}
          </div>
        )}
      </div>

      {reglages.length > 0 && (
        <div className="coach-reglages">
          <h3>Ajustements en cours</h3>
          <ul>
            {reglages.map((r) => (
              <li key={r} className="pastille">
                {r}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="bouton bouton-discret"
            onClick={() => {
              envoyer({ type: 'coach/reinitialiser' });
              setRetour(null);
            }}
          >
            Annuler tous les ajustements
          </button>
        </div>
      )}

      {plan.jours.length > 0 && (
        <button type="button" className="bouton bouton-second" onClick={expliquer} disabled={occupe}>
          Expliquer ma semaine
        </button>
      )}
      <div role="status">
        {explication && explication.plan === plan && (
          <div className="coach-explication">
            <p>{explication.texte}</p>
            <p className="note">{explication.source === 'gemini' ? 'Texte écrit par Gemini.' : 'Texte composé par le code, sans IA.'}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default Coach;
