import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { budgetSemaine, sommeCochee, useListe, usePlan } from '../../../hooks/useDonnees';
import { decimal, entier, euros } from '../../../lib/format';
import './Budget.css';

export const SEMAINES = 4;
export const prixRond = (x) => `${decimal(x, 2)} €`;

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
        <span>{enCourses ? 'Panier' : 'Ticket'}</span> <strong>{euros(montant)}</strong>{' '}
        <span>pour {prixRond(liste.budget)}</span>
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
        <dt>Quantités mangées</dt>
        <dd>
          <span className="prix">{euros(total.cout)}</span>
          <Jauge valeur={total.cout} budget={budget} echelle={echelle} />
          <span className="note">pour {prixRond(budget)} de budget</span>
        </dd>
      </div>
      <div className="mesure">
        <dt>À payer en caisse</dt>
        <dd>
          <span className="prix">{euros(achats[0])}</span>
          <Jauge valeur={achats[0]} budget={budget} echelle={echelle} />
          <span className="note">en paquets entiers</span>
        </dd>
      </div>
      <div>
        <dt>Protéines par jour</dt>
        <dd>
          {entier(moyenne.proteines)} g <span className="note">cible {entier(cibles.proteines)}</span>
        </dd>
      </div>
      <div>
        <dt>Calories par jour</dt>
        <dd>
          {entier(moyenne.kcal)} kcal <span className="note">cible {entier(cibles.calories)}</span>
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
        Les courses de la semaine, paquets entiers compris, tiennent dans ton budget : il reste {euros(-ecart)}.
      </p>
    );
  }
  const moyenne = achats.reduce((s, x) => s + x, 0) / achats.length;
  return (
    <p className="repas-ticket">
      <strong>En caisse, tu dépasses ton budget de {euros(ecart)}.</strong> Le budget est comparé à ce que tu
      manges, mais le magasin vend des paquets entiers. Si tu refais cette semaine {SEMAINES} fois en finissant les
      restes, les courses reviennent à {euros(moyenne)} par semaine en moyenne.
    </p>
  );
}
