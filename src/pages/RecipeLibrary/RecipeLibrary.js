import { useMemo, useState } from 'react';
import Etagere from '../../components/specific/Etagere/Etagere';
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
          Des plats d’étudiant, pour une portion. Calories, protéines et prix sont calculés à partir de la table Ciqual
          et des prix au kilo, ingrédient par ingrédient.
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
        <div className="choix-segment" role="group" aria-label="Type de repas">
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

      {resultats.length > 0 && (
        <Etagere
          className="etagere-biblio"
          titreFiche="h2"
          articles={resultats.map((r) => ({
            cle: r.id,
            recetteId: r.id,
            portions: 1,
            creneau: `${TYPES[r.type]}, ${r.temps_min} min`,
            kcal: r.par_portion.kcal,
            proteines: r.par_portion.proteines,
            cout: r.par_portion.cout,
          }))}
        />
      )}
    </div>
  );
}

export default RecipeLibrary;
