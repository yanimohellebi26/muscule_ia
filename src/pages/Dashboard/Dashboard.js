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
import { compte, euros } from '../../lib/format';
import { tr } from '../../i18n/langue';
import { useLangue } from '../../i18n/useLangue';
import './Dashboard.css';

function AuMenu({ plan, aujourdhui }) {
  const [jour, setJour] = useState(aujourdhui);
  const j = plan.jours[jour];
  return (
    <section className="tableau-menu" aria-labelledby="titre-menu">
      <div className="tableau-menu-tete">
        <h2 id="titre-menu">{jour === aujourdhui
            ? tr('Au menu aujourd’hui', 'On the menu today')
            : tr(`Au menu ${j.nom.toLowerCase()}`, `On the menu on ${j.nom}`)}</h2>
        <p className="chiffres">{euros(j.total.cout)} {tr('la journée', 'for the day')}</p>
      </div>
      <div className="choix-segment" role="group" aria-label={tr('Jour affiché', 'Day shown')}>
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
  const langue = useLangue();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- le programme contient du texte
  const { seances } = useMemo(() => genererProgramme(profil), [profil, langue]);
  const s = seances.find((x) => x.indexJour >= aujourdhui) ?? seances[0];
  const quand = s.indexJour === aujourdhui ? tr('Aujourd’hui', 'Today') : s.jour;
  return (
    <section className="tableau-seance" aria-labelledby="titre-seance">
      <h2 id="titre-seance">
        {tr('Prochaine séance :', 'Next workout:')} {s.nom}
      </h2>
      <p className="chiffres">
        {quand}, {tr(`environ ${s.duree} min, échauffement compris`, `about ${s.duree} min, warm-up included`)}
      </p>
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
        {tr('Voir les séances', 'See the workouts')}
      </Link>
    </section>
  );
}

function Courses({ liste, coches }) {
  const articles = liste.rayons.flatMap((r) => r.articles);
  const restants = articles.filter((a) => !coches[a.id]);
  return (
    <section className="tableau-courses" aria-labelledby="titre-courses">
      <h2 id="titre-courses">{tr('Courses', 'Groceries')}</h2>
      <p className="chiffres">
        {restants.length === 0
          ? tr('Tout est dans le panier.', 'Everything is in the basket.')
          : tr(
              `${compte(restants.length, 'article', 'articles')} à prendre sur ${articles.length}.`,
              `${restants.length} of ${articles.length} items left to get.`
            )}
      </p>
      <div className="tableau-courses-rayon" aria-hidden="true">
        {(restants.length ? restants : articles).slice(0, 12).map((a) => (
          <PhotoProduit key={a.id} id={a.id} nom={a.nom} />
        ))}
      </div>
      <dl className="chiffres">
        <div>
          <dt>{tr('Total en caisse', 'Total in store')}</dt>
          <dd>
            <span className="prix">{euros(liste.total)}</span>
          </dd>
        </div>
        <div>
          <dt>{tr('Déjà dans le panier', 'Already in the basket')}</dt>
          <dd>{euros(sommeCochee(liste, coches))}</dd>
        </div>
      </dl>
      <Link to="/courses" className="bouton">
        {tr('Faire les courses', 'Shop for groceries')}
      </Link>
    </section>
  );
}

function Dashboard() {
  const { etat } = useApp();
  const cibles = useCibles();
  const plan = usePlan();
  const liste = useListe(plan);
  if (!etat.profil) return <BesoinProfil titre={tr('Tableau de bord', 'Dashboard')} />;
  const etapes = expliquerCalcul(etat.profil, cibles);
  const aujourdhui = (new Date().getDay() + 6) % 7;

  return (
    <div className="page tableau">
      <div className="page-entete">
        <h1>{tr('Tableau de bord', 'Dashboard')}</h1>
        <p>
          {resumeProfil(etat.profil, cibles.poids).replace(/(\d) /g, '$1\u00a0')} <Link to="/profil">{tr('Modifier', 'Edit')}</Link>
        </p>
      </div>

      <div className="tableau-haut">
        {plan.jours.length > 0 && <AuMenu plan={plan} aujourdhui={aujourdhui} />}
        <section className="tableau-cibles" aria-labelledby="titre-cibles">
          <h2 id="titre-cibles">{tr('Tes cibles', 'Your targets')}</h2>
          <Nutrition
            kcal={cibles.calories}
            unite={tr('par jour', 'per day')}
            proteines={cibles.proteines}
            glucides={cibles.glucides}
            lipides={cibles.lipides}
          />
          <a href="#titre-calcul">{tr('D’où viennent ces chiffres', 'Where these numbers come from')}</a>
        </section>
      </div>

      <div className="tableau-suite">
        <ProchaineSeance profil={etat.profil} aujourdhui={aujourdhui} />
        {liste && <Courses liste={liste} coches={etat.coches} />}
      </div>

      <section className="tableau-calcul" aria-labelledby="titre-calcul">
        <h2 id="titre-calcul">{tr('Le calcul de tes cibles', 'How your targets are calculated')}</h2>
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
            {tr(
              'Pour « Autre », l’équation de Mifflin-St Jeor n’a pas de variante : le métabolisme affiché est la moyenne des formules homme et femme.',
              'The Mifflin-St Jeor equation has no version for “Other”: the metabolic rate shown is the average of the male and female formulas.'
            )}
          </p>
        )}
        {cibles.plafonne && (
          <p className="note">
            {tr(
              'À ce poids, les grammes par kilo habituels dépasseraient ta cible : protéines et lipides sont réduits pour laisser au moins 20 % des calories aux glucides.',
              'At this weight, the usual grams per kilo would exceed your target: protein and fat are reduced to leave at least 20% of calories for carbs.'
            )}
          </p>
        )}
        <p className="note">
          {tr(
            'Ce sont des estimations moyennes : la vraie dépense varie d’une personne à l’autre. Ajuste d’après ta courbe de poids sur plusieurs semaines.',
            'These are average estimates: real energy use varies from person to person. Adjust based on your weight curve over several weeks.'
          )}
        </p>
      </section>
    </div>
  );
}

export default Dashboard;
