import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import Etagere from '../../components/specific/Etagere/Etagere';
import Coach from '../../components/specific/Coach/Coach';
import { ResumeSemaine, SEMAINES, TicketEtBudget } from '../../components/specific/Budget/Budget';
import { usePlan } from '../../hooks/useDonnees';
import { achatsSuccessifs } from '../../lib/courses';
import { entier, euros } from '../../lib/format';
import { tr } from '../../i18n/langue';
import './MealPlannerPage.css';

function ecartPourcent(kcal, cible) {
  const e = Math.round(((kcal - cible) / cible) * 100);
  return `${e > 0 ? '+' : e < 0 ? '−' : '±'}${Math.abs(e)}${tr(' %', '%')}`;
}

function MealPlannerPage() {
  const { etat, envoyer } = useApp();
  const plan = usePlan();
  const achats = useMemo(() => (plan && plan.jours.length ? achatsSuccessifs(plan, SEMAINES) : null), [plan]);
  if (!etat.profil) return <BesoinProfil titre={tr('Repas de la semaine', 'Meals of the week')} />;

  return (
    <div className="page repas">
      <div className="page-entete page-entete-actions">
        <div>
          <h1>{tr('Repas de la semaine', 'Meals of the week')}</h1>
          <p>
            {tr(
              `${etat.profil.repas} repas par jour, calés sur tes cibles et ton budget. Choisis un plat pour voir sa recette.`,
              `${etat.profil.repas} meals a day, matched to your targets and your budget. Pick a dish to see its recipe.`
            )}
          </p>
        </div>
        <button type="button" className="bouton" onClick={() => envoyer({ type: 'plan/autreSemaine' })}>
          {tr('Proposer une autre semaine', 'Suggest another week')}
        </button>
      </div>

      {plan.avertissements.length > 0 && (
        <div className="alerte repas-alertes" role="status">
          {plan.avertissements.map((a) => (
            <p key={a.code}>{a.message}</p>
          ))}
        </div>
      )}

      <nav className="repas-raccourcis" aria-label={tr('Dans cette page', 'On this page')}>
        {plan.jours.map((j) => (
          <a key={j.nom} href={`#jour-${j.nom}`} aria-label={j.nom}>
            {j.nom.slice(0, 3)}
          </a>
        ))}
        <a href="#titre-coach">{tr('Ajuster', 'Adjust')}</a>
      </nav>

      <div className="repas-corps">
        <div className="semaine">
          {plan.jours.map((j) => (
            <section key={j.nom} className="jour" aria-labelledby={`jour-${j.nom}`}>
              <header className="jour-entete">
                <h2 id={`jour-${j.nom}`}>{j.nom}</h2>
                <p className="chiffres">
                  <strong>{euros(j.total.cout)}</strong> {tr('pour', 'for')} {entier(j.total.kcal)} kcal (
                  {ecartPourcent(j.total.kcal, plan.cibles.calories)}) {tr('et', 'and')} {entier(j.total.proteines)} g{' '}
                  {tr('de protéines', 'of protein')}
                </p>
              </header>
              <Etagere
                key={etat.graine}
                className={`etagere-jour etagere-jour-${j.repas.length}`}
                articles={j.repas.map((x) => ({ ...x, cle: x.creneau }))}
              />
            </section>
          ))}
          {plan.jours.length > 0 && (
            <p className="note">
              {tr(
                'Le prix d’un repas compte les quantités mangées. Une recette revient au plus trois fois dans la semaine, sauf si tes exclusions l’imposent.',
                'The price of a meal counts the amounts you eat. A recipe comes back three times a week at most, unless your exclusions leave no choice.'
              )}
            </p>
          )}
        </div>

        <aside className="repas-cote" aria-label={tr('Budget et réglages de la semaine', 'Budget and settings for the week')}>
          {achats && (
            <section className="repas-budget" aria-labelledby="titre-budget">
              <h2 id="titre-budget">{tr('Le ticket', 'The receipt')}</h2>
              <ResumeSemaine plan={plan} achats={achats} />
              <TicketEtBudget plan={plan} achats={achats} />
              <Link to="/courses">{tr('Voir la liste de courses', 'See the grocery list')}</Link>
            </section>
          )}
          <Coach plan={plan} />
        </aside>
      </div>
    </div>
  );
}

export default MealPlannerPage;
