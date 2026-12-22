import { useMemo, useState } from 'react';
import { ChiffresRecette, DetailRecette } from '../../components/specific/Recette/Recette';
import { FILTRES, RECETTES, TYPES, filtrerRecettes } from '../../lib/recettes';
import './RecipeLibrary.css';

function RecipeLibrary() {
  const [filtres, setFiltres] = useState([]);
  const [type, setType] = useState('');
  const [texte, setTexte] = useState('');

  const resultats = useMemo(() => filtrerRecettes(RECETTES, { filtres, type, texte }), [filtres, type, texte]);

  const basculer = (id) => setFiltres((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  return (
    <div className="page bibliotheque">
      <div className="page-entete">
        <h1>Recettes</h1>
        <p>
          {RECETTES.length} recettes d’étudiant, pour une portion. Calories, macros et coût sont calculés à partir
          de la table Ciqual et des prix au kilo, ingrédient par ingrédient.
        </p>
      </div>

      <div className="biblio-filtres" role="search">
        <div className="biblio-recherche">
          <label htmlFor="recherche-recette">Chercher un plat ou un ingrédient</label>
          <input
            id="recherche-recette"
            type="search"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder="lentilles, poulet, banane…"
          />
        </div>
        <div className="biblio-groupe" role="group" aria-label="Type de repas">
          <button type="button" aria-pressed={type === ''} onClick={() => setType('')}>
            Tous
          </button>
          {Object.entries(TYPES).map(([id, libelle]) => (
            <button key={id} type="button" aria-pressed={type === id} onClick={() => setType(id)}>
              {libelle}
            </button>
          ))}
        </div>
        <div className="biblio-groupe" role="group" aria-label="Filtres">
          {FILTRES.map((f) => (
            <button key={f.id} type="button" aria-pressed={filtres.includes(f.id)} onClick={() => basculer(f.id)} title={f.aide}>
              {f.libelle}
            </button>
          ))}
        </div>
      </div>

      <p className="biblio-compte" aria-live="polite">
        {resultats.length === 0
          ? 'Aucune recette ne correspond : retire un filtre.'
          : `${resultats.length} recette${resultats.length > 1 ? 's' : ''}`}
      </p>

      <ul className="biblio-liste">
        {resultats.map((r) => (
          <li key={r.id}>
            <details className="biblio-recette">
              <summary>
                <span className="biblio-nom">
                  <strong>{r.nom}</strong>
                  <span className="note">
                    {TYPES[r.type]}, {r.temps_min} min
                  </span>
                </span>
                <ChiffresRecette r={r} />
              </summary>
              <DetailRecette r={r} />
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RecipeLibrary;
