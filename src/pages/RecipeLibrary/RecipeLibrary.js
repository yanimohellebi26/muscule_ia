import { useMemo, useState } from 'react';
import Etagere from '../../components/specific/Etagere/Etagere';
import { FILTRES, RECETTES, TYPES, aideFiltre, filtrerRecettes } from '../../lib/recettes';
import { compte } from '../../lib/format';
import { tr } from '../../i18n/langue';
import { useLangue } from '../../i18n/useLangue';
import './RecipeLibrary.css';

function RecipeLibrary() {
  const [filtres, setFiltres] = useState([]);
  const [type, setType] = useState('');
  const [texte, setTexte] = useState('');

  const langue = useLangue();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- la recherche porte sur les noms affichés
  const resultats = useMemo(() => filtrerRecettes(RECETTES, { filtres, type, texte }), [filtres, type, texte, langue]);

  const basculer = (id) => setFiltres((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  return (
    <div className="page bibliotheque">
      <div className="page-entete">
        <h1>{tr('Recettes', 'Recipes')}</h1>
        <p>
          {tr(
            'Des plats d’étudiant, pour une portion. Calories, protéines et prix sont calculés à partir de la table Ciqual et des prix au kilo, ingrédient par ingrédient. Cette page montre toutes les recettes, même celles que tes allergies retirent de ta semaine.',
            'Student dishes, for one serving. Calories, protein and prices are calculated from the Ciqual table and prices per kilo, ingredient by ingredient. This page shows every recipe, even the ones your allergies remove from your week.'
          )}
        </p>
      </div>

      <div className="biblio-filtres" role="search">
        <div className="biblio-recherche">
          <label htmlFor="recherche-recette">{tr('Chercher un plat ou un ingrédient', 'Search for a dish or an ingredient')}</label>
          <input
            id="recherche-recette"
            type="search"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder={tr('lentilles, poulet, banane…', 'lentils, chicken, banana…')}
          />
        </div>
        <div className="choix-segment" role="group" aria-label={tr('Type de repas', 'Meal type')}>
          <button type="button" aria-pressed={type === ''} onClick={() => setType('')}>
            {tr('Tous', 'All')}
          </button>
          {Object.entries(TYPES).map(([id, libelle]) => (
            <button key={id} type="button" aria-pressed={type === id} onClick={() => setType(id)}>
              {libelle}
            </button>
          ))}
        </div>
        <div className="biblio-groupe" role="group" aria-label={tr('Filtres', 'Filters')}>
          {FILTRES.map((f) => (
            <button key={f.id} type="button" aria-pressed={filtres.includes(f.id)} onClick={() => basculer(f.id)} title={aideFiltre(f.id)}>
              {f.libelle}
            </button>
          ))}
        </div>
      </div>

      <p className="biblio-compte" aria-live="polite">
        {resultats.length === 0
          ? tr('Aucune recette ne correspond : retire un filtre.', 'No recipe matches: remove a filter.')
          : compte(resultats.length, tr('recette', 'recipe'), tr('recettes', 'recipes'))}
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
