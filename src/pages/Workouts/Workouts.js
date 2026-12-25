import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import Corps from '../../components/specific/Corps/Corps';
import Demonstration from '../../components/specific/Demonstration/Demonstration';
import {
  DUREE_CYCLE,
  GROUPES,
  conseilProgression,
  genererProgramme,
  libellePrescription,
  volumeParGroupe,
} from '../../lib/seances';
import { photoDe } from '../../lib/exercices';
import { libelleChoix } from '../../lib/profil';
import { compte, decimal } from '../../lib/format';
import { bilingue, tr } from '../../i18n/langue';
import { useLangue } from '../../i18n/useLangue';
import './Workouts.css';

const MATERIEL = bilingue(
  { aucun: 'sans matériel', maison: 'avec haltères et élastique', salle: 'en salle' },
  { aucun: 'without equipment', maison: 'with dumbbells and a band', salle: 'at the gym' }
);
const SEMAINES = Array.from({ length: DUREE_CYCLE }, (_, i) => i + 1);

// Les séries de la semaine en disques enfilés sur une barre : un disque par série, un petit pour une demi-série.
function Barre({ series }) {
  return (
    <span className="barre" aria-hidden="true">
      {Array.from({ length: Math.floor(series) }, (_, i) => (
        <i key={i} />
      ))}
      {series % 1 > 0 && <i className="demi" />}
    </span>
  );
}

function Workouts() {
  const { etat } = useApp();
  const [semaine, setSemaine] = useState(1);
  const { profil } = etat;
  const langue = useLangue();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- le programme contient du texte
  const programme = useMemo(() => (profil ? genererProgramme(profil, semaine) : null), [profil, semaine, langue]);
  if (!profil) return <BesoinProfil titre={tr('Séances', 'Workouts')} />;
  const volume = volumeParGroupe(programme);
  const plusGrand = Math.max(...Object.values(volume));
  const intensites = Object.fromEntries(Object.keys(GROUPES).map((g) => [g, volume[g] / plusGrand]));

  return (
    <div className="page seances">
      <div className="page-entete">
        <h1>{tr('Séances', 'Workouts')}</h1>
        <p>
          {tr(
            `${compte(profil.seances, 'séance', 'séances')} par semaine ${MATERIEL[profil.materiel]}, niveau ${libelleChoix('niveau', profil.niveau).toLowerCase()} : ${programme.structure}.`,
            `${compte(profil.seances, 'workout', 'workouts')} a week ${MATERIEL[profil.materiel]}, ${libelleChoix('niveau', profil.niveau).toLowerCase()} level: ${programme.structure}.`
          )}{' '}
          <Link to="/profil">{tr('Modifier', 'Edit')}</Link> {tr('ou', 'or')}{' '}
          <Link to="/exercices">{tr('voir tous les exercices', 'see all the exercises')}</Link>
        </p>
      </div>

      <section className="seances-semaine" aria-labelledby="titre-progression">
        <h2 id="titre-progression">{tr('Progression', 'Progression')}</h2>
        <div className="choix-segment" role="group" aria-label={tr('Semaine du cycle', 'Week of the cycle')}>
          {SEMAINES.map((s) => (
            <button key={s} type="button" aria-pressed={s === semaine} onClick={() => setSemaine(s)}>
              {tr('Semaine', 'Week')} {s}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          <strong>{programme.phase.titre}.</strong> {conseilProgression(semaine, profil.materiel)}
        </p>
      </section>

      <div className="seances-liste">
        {programme.seances.map((s) => (
          <section key={s.id} className="seance" aria-labelledby={`seance-${s.id}`}>
            <header className="seance-entete">
              <h2 id={`seance-${s.id}`}>
                {tr(`${s.jour} : ${s.nom}`, `${s.jour}: ${s.nom}`)}
              </h2>
              <p className="chiffres">{tr(`Environ ${s.duree} min, échauffement compris`, `About ${s.duree} min, warm-up included`)}</p>
            </header>
            <ol>
              {s.exercices.map((e) => (
                <li key={e.id}>
                  <Demonstration exercice={e} />
                  <p className="seance-dose chiffres">
                    <strong>{libellePrescription(e)}</strong>
                    <span>
                      {tr('repos', 'rest')} {e.repos} s
                    </span>
                  </p>
                  <h3>{e.nom}</h3>
                  <p className="seance-consigne">{e.consigne}</p>
                  <p className="seance-muscles">
                    <span className="principal">{e.groupes.map((g) => GROUPES[g]).join(', ')}</span>
                    {e.secondaires.length > 0 && (
                      <span className="appui">{e.secondaires.map((g) => GROUPES[g]).join(', ')}</span>
                    )}
                  </p>
                  {photoDe(e.id).variante && <p className="seance-variante">{tr('La photo montre une variante proche.', 'The photo shows a close variation.')}</p>}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <section className="seances-volume" aria-labelledby="titre-volume">
        <h2 id="titre-volume">{tr('Séries par groupe musculaire', 'Sets per muscle group')}</h2>
        <p>
          {tr(
            'Plus un muscle est rouge, plus il travaille. Sur la semaine affichée, un disque par série. Un muscle d’appui compte pour une demi-série : les triceps pendant les pompes, par exemple.',
            'The redder a muscle, the harder it works. For the week shown, one plate per set. A supporting muscle counts for half a set: triceps during push-ups, for example.'
          )}
        </p>
        <div className="seances-bilan">
          <Corps intensites={intensites} />
          <dl className="chiffres">
          {Object.entries(GROUPES).map(([id, nom]) => (
            <div key={id}>
              <dt>{nom}</dt>
              <dd>
                <Barre series={volume[id]} />
                {decimal(volume[id])}
              </dd>
            </div>
          ))}
          </dl>
        </div>
      </section>

      <p className="note">
        {tr(
          'Arrête un exercice qui provoque une douleur vive ou articulaire. Ce programme est général et ne remplace pas l’avis d’un professionnel.',
          'Stop any exercise that causes sharp or joint pain. This program is general and does not replace a professional’s advice.'
        )}
      </p>
    </div>
  );
}

export default Workouts;
