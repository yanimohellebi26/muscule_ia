import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { LONGUEUR_MAX, demanderAuCoach, expliquerPlan } from '../../../lib/coach';
import { aliment } from '../../../lib/aliments';
import { recette } from '../../../lib/recettes';
import { ALLERGENES } from '../../../lib/profil';
import { compte, euros } from '../../../lib/format';
import { bilingue, tr } from '../../../i18n/langue';
import './Coach.css';

const EXEMPLES = ['Pas de poisson cette semaine', 'J’ai 45 € cette semaine', 'Plus de petits-déjeuners sucrés'];
const EXAMPLES = ['No fish this week', 'I have €45 this week', 'More sweet breakfasts'];
export const exemplesDeDemandes = () => tr(EXEMPLES, EXAMPLES);

const SOURCES = bilingue(
  { gemini: 'Compris par Gemini, vérifié par le code', regles: 'Compris par des règles simples, sans IA' },
  { gemini: 'Read by Gemini, checked by the code', regles: 'Read by simple rules, without AI' }
);

function reglagesActifs(coach) {
  const liste = [];
  if (coach.budgetSemaine !== null) liste.push(`${tr('Budget :', 'Budget:')} ${euros(coach.budgetSemaine)}`);
  if (coach.saveurPetitDejeuner) {
    liste.push(
      coach.saveurPetitDejeuner === 'sucre'
        ? tr('Petits-déjeuners sucrés', 'Sweet breakfasts')
        : tr('Petits-déjeuners salés', 'Savory breakfasts')
    );
  }
  coach.exclureAliments.forEach((id) => liste.push(`${tr('Sans :', 'Without:')} ${aliment(id).nom}`));
  coach.exclureRecettes.forEach((id) => liste.push(`${tr('Sans :', 'Without:')} ${recette(id).nom}`));
  if (coach.favoriserRecettes.length) {
    liste.push(compte(coach.favoriserRecettes.length, tr('recette favorisée', 'favored recipe'), tr('recettes favorisées', 'favored recipes')));
  }
  return liste;
}

// Toujours affiché sous le champ : une phrase peut être mal comprise, une case cochée ne l'est pas.
function RappelAllergies({ allergies }) {
  const cochees = ALLERGENES.filter((a) => allergies.includes(a.id)).map((a) => a.libelle.toLowerCase());
  return (
    <div id="coach-allergies" className="coach-allergies">
      <p>
        <strong>{tr('Une allergie se coche dans le profil.', 'Tick allergies in your profile.')}</strong>{' '}
        {tr(
          'Ici, une phrase peut être mal comprise ; une case cochée retire l’aliment de tous les repas.',
          'A sentence typed here can be misread; a ticked box removes the food from every meal.'
        )}{' '}
        <Link to="/profil#g-allergies">{tr('Cocher mes allergies', 'Tick my allergies')}</Link>
      </p>
      <p>
        {tr('Cochées en ce moment :', 'Ticked right now:')} {cochees.length ? cochees.join(', ') : tr('aucune', 'none')}.{' '}
        {tr(
          'L’application ne remplace pas un avis médical : lis toujours les étiquettes.',
          'This app does not replace medical advice: always read the labels.'
        )}
      </p>
    </div>
  );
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
        texte:
          r.explication ||
          tr(
            'Je n’ai pas compris. Cite un aliment à retirer ou à favoriser, un budget, ou le goût du petit-déjeuner.',
            'I didn’t get that. Name a food to remove or to favor, a budget, or how you like your breakfast.'
          ),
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
      <h2 id="titre-coach">{tr('Ajuster ma semaine', 'Adjust my week')}</h2>
      <form onSubmit={soumettre}>
        <label htmlFor="coach-demande">{tr('Que veux-tu changer ?', 'What do you want to change?')}</label>
        <div className="coach-saisie">
          <input
            id="coach-demande"
            type="text"
            value={demande}
            maxLength={LONGUEUR_MAX}
            autoComplete="off"
            onChange={(e) => setDemande(e.target.value)}
            aria-describedby="coach-allergies coach-aide"
          />
          <button type="submit" className="bouton" disabled={occupe || !demande.trim()}>
            {occupe ? tr('En cours…', 'Working…') : tr('Appliquer', 'Apply')}
          </button>
        </div>
        <div className="coach-exemples" role="group" aria-label={tr('Exemples de demandes', 'Example requests')}>
          {exemplesDeDemandes().map((x) => (
            <button key={x} type="button" onClick={() => setDemande(x)}>
              {x}
            </button>
          ))}
        </div>
        <RappelAllergies allergies={etat.profil.allergies} />
        <p id="coach-aide" className="note">
          {tr(
            'Ta phrase est envoyée au serveur du site, puis à Gemini si le service est actif. N’y mets rien de personnel.',
            'Your sentence is sent to this site’s server, then to Gemini if the service is on. Leave out anything personal.'
          )}
        </p>
      </form>
      <div role="status">
        {retour && (
          <div className="info coach-retour">
            <p>{retour.texte}</p>
            {retour.source && <p className="note">{SOURCES[retour.source]}. {tr('Les chiffres viennent du planificateur.', 'The numbers come from the planner.')}</p>}
          </div>
        )}
      </div>

      {reglages.length > 0 && (
        <div className="coach-reglages">
          <h3>{tr('Ajustements en cours', 'Current adjustments')}</h3>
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
            {tr('Annuler tous les ajustements', 'Undo all adjustments')}
          </button>
        </div>
      )}

      {plan.jours.length > 0 && (
        <button type="button" className="bouton bouton-second" onClick={expliquer} disabled={occupe}>
          {tr('Expliquer ma semaine', 'Explain my week')}
        </button>
      )}
      <div role="status">
        {explication && explication.plan === plan && (
          <div className="coach-explication">
            <p>{explication.texte}</p>
            <p className="note">
              {explication.source === 'gemini'
                ? tr('Texte écrit par Gemini.', 'Text written by Gemini.')
                : tr('Texte composé par le code, sans IA.', 'Text put together by the code, without AI.')}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default Coach;
