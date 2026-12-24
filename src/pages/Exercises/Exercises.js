import { useMemo, useState } from 'react';
import Corps from '../../components/specific/Corps/Corps';
import Demonstration from '../../components/specific/Demonstration/Demonstration';
import { APPAREILS, TOUS_LES_EXERCICES, chercherExercices } from '../../lib/exercices';
import { GROUPES } from '../../lib/seances';
import './Exercises.css';

const PAR_PAGE = 24;

function Exercises() {
  const [muscle, setMuscle] = useState('');
  const [appareil, setAppareil] = useState('');
  const [texte, setTexte] = useState('');
  const [affiches, setAffiches] = useState(PAR_PAGE);
  const resultats = useMemo(() => chercherExercices({ muscle, appareil, texte }), [muscle, appareil, texte]);

  const changer = (poser) => (valeur) => {
    poser(valeur);
    setAffiches(PAR_PAGE);
  };
  const choisirMuscle = (g) => changer(setMuscle)(g === muscle ? '' : g);

  return (
    <div className="page exercices">
      <div className="page-entete">
        <h1>Exercices</h1>
        <p>
          {TOUS_LES_EXERCICES.length} exercices en photo. En rouge, le muscle qui travaille le plus ; en jaune, ceux qui
          l’aident.
        </p>
      </div>

      <div className="exercices-plan">
        <aside className="exercices-corps">
          <Corps intensites={muscle ? { [muscle]: 1 } : {}} onChoisir={choisirMuscle} />
          <div className="exercices-muscles" role="group" aria-label="Muscle">
            {Object.entries(GROUPES).map(([id, nom]) => (
              <button key={id} type="button" aria-pressed={muscle === id} onClick={() => choisirMuscle(id)}>
                {nom}
              </button>
            ))}
          </div>
        </aside>

        <div>
          <div className="exercices-filtres" role="search">
            <div className="biblio-recherche">
              <label htmlFor="recherche-exercice">Chercher un exercice</label>
              <input
                id="recherche-exercice"
                type="search"
                value={texte}
                onChange={(e) => changer(setTexte)(e.target.value)}
                placeholder="curl, tirage, squat…"
              />
            </div>
            <div className="biblio-recherche">
              <label htmlFor="appareil">Matériel</label>
              <select id="appareil" value={appareil} onChange={(e) => changer(setAppareil)(e.target.value)}>
                <option value="">Tout le matériel</option>
                {Object.entries(APPAREILS).map(([id, nom]) => (
                  <option key={id} value={id}>
                    {nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="biblio-compte" aria-live="polite">
            {resultats.length === 0
              ? 'Aucun exercice ne correspond. Retire le muscle ou le matériel choisi.'
              : `${resultats.length} exercice${resultats.length > 1 ? 's' : ''}`}
          </p>

          <ul className="exercices-liste">
            {resultats.slice(0, affiches).map((e) => (
              <li key={e.id}>
                <Demonstration exercice={e} />
                <h2>{e.nom}</h2>
                <p className="exercices-travail">
                  <span className="principal">{e.groupes.map((g) => GROUPES[g]).join(', ')}</span>
                  {e.secondaires.length > 0 && (
                    <span className="appui">{e.secondaires.map((g) => GROUPES[g]).join(', ')}</span>
                  )}
                </p>
                <p>{e.consigne}</p>
                <p className="exercices-materiel">{APPAREILS[e.appareil]}</p>
              </li>
            ))}
          </ul>

          {resultats.length > affiches && (
            <button type="button" className="bouton bouton-second" onClick={() => setAffiches(affiches + PAR_PAGE)}>
              Voir {Math.min(PAR_PAGE, resultats.length - affiches)} exercices de plus
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Exercises;
