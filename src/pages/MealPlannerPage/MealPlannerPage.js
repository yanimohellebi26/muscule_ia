import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import { DetailRecette } from '../../components/specific/Recette/Recette';
import Coach from '../../components/specific/Coach/Coach';
import { usePlan } from '../../hooks/useDonnees';
import { achatsSuccessifs } from '../../lib/courses';
import { recette } from '../../lib/recettes';
import { decimal, entier, euros } from '../../lib/format';
import './MealPlannerPage.css';

function ecartPourcent(kcal, cible) {
  const e = Math.round(((kcal - cible) / cible) * 100);
  return `${e > 0 ? '+' : e < 0 ? '−' : '±'}${Math.abs(e)} %`;
}

const SEMAINES = 4;

export function ResumeSemaine({ plan, achats }) {
  const { cibles, moyenne, total, budget } = plan;
  return (
    <dl className="semaine-resume chiffres">
      <div>
        <dt>Quantités mangées</dt>
        <dd>
          <span className="prix">{euros(total.cout)}</span> <span className="note">pour {euros(budget)} de budget</span>
        </dd>
      </div>
      <div>
        <dt>À payer en caisse</dt>
        <dd>
          <span className="prix">{euros(achats[0])}</span> <span className="note">en paquets entiers</span>
        </dd>
      </div>
      <div>
        <dt>Calories par jour</dt>
        <dd>
          {entier(moyenne.kcal)} kcal <span className="note">cible {entier(cibles.calories)}</span>
        </dd>
      </div>
      <div>
        <dt>Protéines par jour</dt>
        <dd>
          {entier(moyenne.proteines)} g <span className="note">cible {entier(cibles.proteines)}</span>
        </dd>
      </div>
    </dl>
  );
}

function TicketEtBudget({ plan, achats }) {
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
      manges, mais le magasin vend des paquets entiers. Si tu refais cette semaine {SEMAINES} fois en finissant les restes, les courses
      reviennent à {euros(moyenne)} par semaine en moyenne.
    </p>
  );
}

function MealPlannerPage() {
  const { etat, envoyer } = useApp();
  const plan = usePlan();
  const achats = useMemo(() => (plan && plan.jours.length ? achatsSuccessifs(plan, SEMAINES) : null), [plan]);
  if (!etat.profil) return <BesoinProfil titre="Repas de la semaine" />;

  return (
    <div className="page repas">
      <div className="page-entete">
        <h1>Repas de la semaine</h1>
        <p>
          Sept jours de {etat.profil.repas} repas, choisis pour approcher tes cibles : ce que tu manges doit tenir dans
          ton budget, avec le moins de paquets entamés possible. Une recette revient au plus trois fois.
        </p>
      </div>

      {achats && (
        <>
          <ResumeSemaine plan={plan} achats={achats} />
          <TicketEtBudget plan={plan} achats={achats} />
        </>
      )}

      {plan.avertissements.length > 0 && (
        <div className="alerte repas-alertes" role="status">
          {plan.avertissements.map((a) => (
            <p key={a.code}>{a.message}</p>
          ))}
        </div>
      )}

      <Coach plan={plan} />

      <div className="boutons repas-actions">
        <button type="button" className="bouton bouton-second" onClick={() => envoyer({ type: 'plan/autreSemaine' })}>
          Proposer une autre semaine
        </button>
        <Link to="/courses" className="bouton bouton-second">
          Voir la liste de courses
        </Link>
      </div>

      <div className="semaine">
        {plan.jours.map((j) => (
          <section key={j.nom} className="jour" aria-labelledby={`jour-${j.nom}`}>
            <header className="jour-entete">
              <h2 id={`jour-${j.nom}`}>{j.nom}</h2>
              <p className="chiffres">
                {entier(j.total.kcal)} kcal ({ecartPourcent(j.total.kcal, plan.cibles.calories)}),{' '}
                {entier(j.total.proteines)} g de protéines, <span className="prix">{euros(j.total.cout)}</span>
              </p>
            </header>
            <ul className="jour-repas">
              {j.repas.map((x) => {
                const r = recette(x.recetteId);
                return (
                  <li key={x.creneau}>
                    <details>
                      <summary>
                        <span className="jour-creneau">{x.creneau}</span>
                        <span className="jour-plat">
                          {r.nom}
                          {x.portions !== 1 && <span className="jour-portions"> × {decimal(x.portions, 2)}</span>}
                        </span>
                        <span className="jour-chiffres chiffres">
                          {entier(x.kcal)} kcal, {entier(x.proteines)} g P, {euros(x.cout)}
                        </span>
                      </summary>
                      <DetailRecette r={r} portions={x.portions} />
                    </details>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <p className="note">
        Le coût de chaque repas et de chaque jour compte les quantités mangées. Le total à payer, paquets entiers
        compris, est détaillé dans la liste de courses.
      </p>
    </div>
  );
}

export default MealPlannerPage;
