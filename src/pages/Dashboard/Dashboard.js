import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import { PhotoProduit } from '../../components/common/Photo/Photo';
import Demonstration from '../../components/specific/Demonstration/Demonstration';
import Etagere from '../../components/specific/Etagere/Etagere';
import Nutrition from '../../components/specific/Nutrition/Nutrition';
import { sommeCochee, useCibles, useListe, usePlan } from '../../hooks/useDonnees';
import { expliquerCalcul } from '../../lib/nutrition';
import { resumeProfil } from '../../lib/profil';
import { genererProgramme, libellePrescription } from '../../lib/seances';
import { euros } from '../../lib/format';
import './Dashboard.css';

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

function AuMenu({ plan, aujourdhui }) {
  const [jour, setJour] = useState(aujourdhui);
  const j = plan.jours[jour];
  return (
    <section className="tableau-menu" aria-labelledby="titre-menu">
      <div className="tableau-menu-tete">
        <h2 id="titre-menu">Au menu {jour === aujourdhui ? 'aujourd’hui' : j.nom.toLowerCase()}</h2>
        <p className="chiffres">{euros(j.total.cout)} la journée</p>
      </div>
      <div className="choix-segment" role="group" aria-label="Jour affiché">
        {plan.jours.map((x, i) => (
          <button key={x.nom} type="button" aria-pressed={i === jour} aria-label={x.nom} onClick={() => setJour(i)}>
            {x.nom.slice(0, 3)}
          </button>
        ))}
      </div>
      <Etagere
        key={jour}
        className={`etagere-jour etagere-jour-${j.repas.length}`}
        articles={j.repas.map((x) => ({ ...x, cle: x.creneau }))}
      />
    </section>
  );
}

function ProchaineSeance({ profil, aujourdhui }) {
  const { seances } = useMemo(() => genererProgramme(profil), [profil]);
  const s = seances.find((x) => JOURS.indexOf(x.jour) >= aujourdhui) ?? seances[0];
  const quand = JOURS.indexOf(s.jour) === aujourdhui ? 'Aujourd’hui' : s.jour;
  return (
    <section className="tableau-seance" aria-labelledby="titre-seance">
      <h2 id="titre-seance">
        Prochaine séance : {s.nom}
      </h2>
      <p className="chiffres">
        {quand}, environ {s.duree} min, échauffement compris</p>
      <ul>
        {s.exercices.map((e) => (
          <li key={e.id}>
            <Demonstration exercice={e} decoratif />
            <strong className="chiffres">{libellePrescription(e)}</strong>
            <span>{e.nom}</span>
          </li>
        ))}
      </ul>
      <Link to="/seances" className="bouton">
        Voir les séances
      </Link>
    </section>
  );
}

function Courses({ liste, coches }) {
  const articles = liste.rayons.flatMap((r) => r.articles);
  const restants = articles.filter((a) => !coches[a.id]);
  return (
    <section className="tableau-courses" aria-labelledby="titre-courses">
      <h2 id="titre-courses">Courses</h2>
      <p className="chiffres">
        {restants.length === 0
          ? 'Tout est dans le panier.'
          : `${restants.length} article${restants.length > 1 ? 's' : ''} à prendre sur ${articles.length}.`}
      </p>
      <div className="tableau-courses-rayon" aria-hidden="true">
        {(restants.length ? restants : articles).slice(0, 12).map((a) => (
          <PhotoProduit key={a.id} id={a.id} nom={a.nom} />
        ))}
      </div>
      <dl className="chiffres">
        <div>
          <dt>Total en caisse</dt>
          <dd>
            <span className="prix">{euros(liste.total)}</span>
          </dd>
        </div>
        <div>
          <dt>Déjà dans le panier</dt>
          <dd>{euros(sommeCochee(liste, coches))}</dd>
        </div>
      </dl>
      <Link to="/courses" className="bouton">
        Faire les courses
      </Link>
    </section>
  );
}

function Dashboard() {
  const { etat } = useApp();
  const cibles = useCibles();
  const plan = usePlan();
  const liste = useListe(plan);
  if (!etat.profil) return <BesoinProfil titre="Tableau de bord" />;
  const etapes = expliquerCalcul(etat.profil, cibles);
  const aujourdhui = (new Date().getDay() + 6) % 7;

  return (
    <div className="page tableau">
      <div className="page-entete">
        <h1>Tableau de bord</h1>
        <p>
          {resumeProfil(etat.profil, cibles.poids).replace(/(\d) /g, '$1\u00a0')} <Link to="/profil">Modifier</Link>
        </p>
      </div>

      <div className="tableau-haut">
        {plan.jours.length > 0 && <AuMenu plan={plan} aujourdhui={aujourdhui} />}
        <section className="tableau-cibles" aria-labelledby="titre-cibles">
          <h2 id="titre-cibles">Tes cibles</h2>
          <Nutrition
            kcal={cibles.calories}
            unite="par jour"
            proteines={cibles.proteines}
            glucides={cibles.glucides}
            lipides={cibles.lipides}
          />
          <a href="#titre-calcul">D’où viennent ces chiffres</a>
        </section>
      </div>

      <div className="tableau-suite">
        <ProchaineSeance profil={etat.profil} aujourdhui={aujourdhui} />
        {liste && <Courses liste={liste} coches={etat.coches} />}
      </div>

      <section className="tableau-calcul" aria-labelledby="titre-calcul">
        <h2 id="titre-calcul">Le calcul de tes cibles</h2>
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
