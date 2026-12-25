import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { budgetSemaine, sommeCochee, useListe, usePlan } from '../../../hooks/useDonnees';
import { tr } from '../../../i18n/langue';
import { entier, euros, eurosRonds } from '../../../lib/format';
import './Budget.css';

export const SEMAINES = 4;

// Une barre à l'échelle du budget : le trait marque le budget, le rouge ce qui le dépasse.
export function Jauge({ valeur, budget, echelle = Math.max(valeur, budget) }) {
  const pct = (x) => `${Math.min(100, (x / echelle) * 100)}%`;
  return (
    <span className="jauge" aria-hidden="true">
      <span className="jauge-dans" style={{ width: pct(Math.min(valeur, budget)) }} />
      {valeur > budget && <span className="jauge-trop" style={{ left: pct(budget), width: pct(valeur - budget) }} />}
      <span className="jauge-repere" style={{ left: pct(budget) }} />
    </span>
  );
}

// La mesure de l'en-tête, visible sur toutes les pages. Sur la page Courses, elle suit le panier.
export function BudgetEntete() {
  const { etat } = useApp();
  const liste = useListe(usePlan());
  const { pathname } = useLocation();
  // Un profil sauvegardé incomplet ne doit pas faire tomber l'en-tête, commun à toutes les pages.
  if (!liste || !Number.isFinite(budgetSemaine(etat))) return null;
  const enCourses = pathname === '/courses';
  const montant = enCourses ? sommeCochee(liste, etat.coches) : liste.total;
  return (
    <Link to="/courses" className="budget-entete chiffres">
      <span className="budget-entete-texte">
        <span>{enCourses ? tr('Panier', 'Basket') : tr('Ticket', 'Receipt')}</span> <strong>{euros(montant)}</strong>{' '}
        <span>
          {tr('pour', 'of')} {eurosRonds(liste.budget)}
        </span>
      </span>
      <Jauge valeur={montant} budget={liste.budget} echelle={Math.max(liste.total, liste.budget)} />
    </Link>
  );
}

// Ce que tu manges et ce que tu paies, sur la même échelle que le budget.
export function ResumeSemaine({ plan, achats }) {
  const { cibles, moyenne, total, budget } = plan;
  const echelle = Math.max(budget, total.cout, achats[0]);
  return (
    <dl className="semaine-resume chiffres">
      <div className="mesure">
        <dt>{tr('Quantités mangées', 'What you eat')}</dt>
        <dd>
          <span className="prix">{euros(total.cout)}</span>
          <Jauge valeur={total.cout} budget={budget} echelle={echelle} />
          <span className="note">{tr(`pour ${eurosRonds(budget)} de budget`, `of a ${eurosRonds(budget)} budget`)}</span>
        </dd>
      </div>
      <div className="mesure">
        <dt>{tr('À payer en caisse', 'What you pay in store')}</dt>
        <dd>
          <span className="prix">{euros(achats[0])}</span>
          <Jauge valeur={achats[0]} budget={budget} echelle={echelle} />
          <span className="note">{tr('en paquets entiers', 'in whole packs')}</span>
        </dd>
      </div>
      <div>
        <dt>{tr('Protéines par jour', 'Protein per day')}</dt>
        <dd>
          {entier(moyenne.proteines)} g <span className="note">{tr('cible', 'target')} {entier(cibles.proteines)}</span>
        </dd>
      </div>
      <div>
        <dt>{tr('Calories par jour', 'Calories per day')}</dt>
        <dd>
          {entier(moyenne.kcal)} kcal <span className="note">{tr('cible', 'target')} {entier(cibles.calories)}</span>
        </dd>
      </div>
    </dl>
  );
}

export function TicketEtBudget({ plan, achats }) {
  const ecart = achats[0] - plan.budget;
  if (ecart <= 0.005) {
    return (
      <p className="repas-ticket">
        {tr(
          `Les courses de la semaine, paquets entiers compris, tiennent dans ton budget : il reste ${euros(-ecart)}.`,
          `This week’s groceries, whole packs included, fit your budget, with ${euros(-ecart)} left.`
        )}
      </p>
    );
  }
  const moyenne = achats.reduce((s, x) => s + x, 0) / achats.length;
  return (
    <p className="repas-ticket">
      <strong>
        {tr(`En caisse, tu dépasses ton budget de ${euros(ecart)}.`, `In store, you go ${euros(ecart)} over budget.`)}
      </strong>{' '}
      {tr(
        `Le budget est comparé à ce que tu manges, mais le magasin vend des paquets entiers. Si tu refais cette semaine ${SEMAINES} fois en finissant les restes, les courses reviennent à ${euros(moyenne)} par semaine en moyenne.`,
        `The budget is compared with what you eat, but stores sell whole packs. If you repeat this week ${SEMAINES} times and use up the leftovers, groceries average ${euros(moyenne)} a week.`
      )}
    </p>
  );
}
