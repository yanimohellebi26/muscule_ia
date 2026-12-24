import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import Macros from '../../components/specific/Macros/Macros';
import Rayonnage from '../../components/specific/Rayonnage/Rayonnage';
import { useCibles, usePlan } from '../../hooks/useDonnees';
import { expliquerCalcul } from '../../lib/nutrition';
import { resumeProfil } from '../../lib/profil';
import './Dashboard.css';

const nf = (x) => Math.round(x).toLocaleString('fr-FR');

function Dashboard() {
  const { etat } = useApp();
  const cibles = useCibles();
  const plan = usePlan();
  if (!etat.profil) return <BesoinProfil titre="Tableau de bord" />;
  const etapes = expliquerCalcul(etat.profil, cibles);

  return (
    <div className="page tableau">
      <div className="page-entete">
        <h1>Tableau de bord</h1>
        <p>
          {resumeProfil(etat.profil, cibles.poids)} <Link to="/profil">Modifier</Link>
        </p>
      </div>

      <div className="tableau-haut">
        {plan.jours.length > 0 && (
          <section className="tableau-menu" aria-labelledby="titre-menu">
            <h2 id="titre-menu">Au menu</h2>
            <Rayonnage plan={plan} jourInitial={(new Date().getDay() + 6) % 7} />
          </section>
        )}

        <section className="tableau-cibles panneau" aria-labelledby="titre-cibles">
          <h2 id="titre-cibles">Tes cibles par jour</h2>
          <div className="tableau-cibles-grille">
            <p className="tableau-kcal chiffres">
              <strong>{nf(cibles.calories)}</strong>
              <span>kcal par jour</span>
            </p>
            <Macros proteines={cibles.proteines} glucides={cibles.glucides} lipides={cibles.lipides} />
          </div>
        </section>
      </div>

      <section className="tableau-calcul" aria-labelledby="titre-calcul">
        <h2 id="titre-calcul">D’où viennent ces chiffres</h2>
        <ol className="calcul-etapes">
          {etapes.map((e) => (
            <li key={e.titre}>
              <span className="calcul-titre">{e.titre}</span>
              <span className="calcul-detail chiffres">{e.detail}</span>
            </li>
          ))}
        </ol>
        {cibles.formule === 'moyenne' && (
          <p className="note">
            Pour « Autre », l’équation de Mifflin-St Jeor n’a pas de variante : le métabolisme affiché est
            la moyenne des formules homme et femme.
          </p>
        )}
        {cibles.plafonne && (
          <p className="note">
            À ce poids, les grammes par kilo habituels dépasseraient ta cible : protéines et lipides sont
            réduits pour laisser au moins 20 % des calories aux glucides.
          </p>
        )}
        <p className="note">
          Ce sont des estimations moyennes : la vraie dépense varie d’une personne à l’autre. Ajuste
          d’après ta courbe de poids sur plusieurs semaines.
        </p>
      </section>
    </div>
  );
}

export default Dashboard;
