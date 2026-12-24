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
import { decimal } from '../../lib/format';
import './Workouts.css';

const MATERIEL = { aucun: 'sans matériel', maison: 'avec haltères et élastique', salle: 'en salle' };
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
  const programme = useMemo(() => (profil ? genererProgramme(profil, semaine) : null), [profil, semaine]);
  if (!profil) return <BesoinProfil titre="Séances" />;
  const volume = volumeParGroupe(programme);
  const plusGrand = Math.max(...Object.values(volume));
  const intensites = Object.fromEntries(Object.keys(GROUPES).map((g) => [g, volume[g] / plusGrand]));

  return (
    <div className="page seances">
      <div className="page-entete">
        <h1>Séances</h1>
        <p>
          {profil.seances} séance{profil.seances > 1 ? 's' : ''} par semaine {MATERIEL[profil.materiel]}, niveau{' '}
          {libelleChoix('niveau', profil.niveau).toLowerCase()} : {programme.structure}.{' '}
          <Link to="/profil">Modifier</Link> ou <Link to="/exercices">voir tous les exercices</Link>
        </p>
      </div>

      <section className="seances-semaine" aria-labelledby="titre-progression">
        <h2 id="titre-progression">Progression</h2>
        <div className="choix-segment" role="group" aria-label="Semaine du cycle">
          {SEMAINES.map((s) => (
            <button key={s} type="button" aria-pressed={s === semaine} onClick={() => setSemaine(s)}>
              Semaine {s}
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
                {s.jour} : {s.nom}
              </h2>
              <p className="chiffres">Environ {s.duree} min, échauffement compris</p>
            </header>
            <ol>
              {s.exercices.map((e) => (
                <li key={e.id}>
                  <Demonstration exercice={e} />
                  <p className="seance-dose chiffres">
                    <strong>{libellePrescription(e)}</strong>
                    <span>repos {e.repos} s</span>
                  </p>
                  <h3>{e.nom}</h3>
                  <p className="seance-consigne">{e.consigne}</p>
                  <p className="seance-muscles">
                    <span className="principal">{e.groupes.map((g) => GROUPES[g]).join(', ')}</span>
                    {e.secondaires.length > 0 && (
                      <span className="appui">{e.secondaires.map((g) => GROUPES[g]).join(', ')}</span>
                    )}
                  </p>
                  {photoDe(e.id).variante && <p className="seance-variante">La photo montre une variante proche.</p>}
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <section className="seances-volume" aria-labelledby="titre-volume">
        <h2 id="titre-volume">Séries par groupe musculaire</h2>
        <p>
          Plus un muscle est rouge, plus il travaille. Sur la semaine affichée, un disque par série. Un muscle d’appui compte pour une demi-série : les triceps
          pendant les pompes, par exemple.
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
        Arrête un exercice qui provoque une douleur vive ou articulaire. Ce programme est général et ne remplace pas
        l’avis d’un professionnel.
      </p>
    </div>
  );
}

export default Workouts;
