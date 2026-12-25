import { Fragment, useId, useRef, useState } from 'react';
import { PhotoPlat } from '../../common/Photo/Photo';
import { DetailRecette } from '../Recette/Recette';
import { recette } from '../../../lib/recettes';
import { decimal, entier, euros } from '../../../lib/format';
import { tr } from '../../../i18n/langue';
import './Etagere.css';

// Un prix écrit comme en rayon, les centimes en petit. Le texte lu reste « 0,95 € » (« €0.95 » en anglais).
export function PrixRayon({ montant }) {
  const [, entiers, centimes] = euros(montant).match(/^(.*)([.,].*)$/);
  return (
    <span className="prix-rayon chiffres">
      {entiers}
      <small>{centimes}</small>
    </span>
  );
}

// Des plats en rayon : la photo de chacun au-dessus de son étiquette. Choisir un plat ouvre sa fiche
// sous l'étagère, avec des titres de niveau titreFiche (h3 par défaut). articles : { cle, recetteId, portions, creneau, kcal, proteines, cout }
function Etagere({ articles, colonnes, titreFiche, className = '' }) {
  const [ouvert, setOuvert] = useState(null);
  const base = useId();
  const boutons = useRef({});
  const fermer = (cle) => {
    setOuvert(null);
    boutons.current[cle]?.focus();
  };

  return (
    <ul className={`etagere ${className}`} style={colonnes ? { '--colonnes': colonnes } : undefined}>
      {articles.map((x) => {
        const r = recette(x.recetteId);
        const actif = ouvert === x.cle;
        const fiche = `${base}${x.cle}`;
        return (
          <Fragment key={x.cle}>
            <li className={`etagere-case${actif ? ' ouverte' : ''}`}>
              <button
                type="button"
                ref={(el) => {
                  boutons.current[x.cle] = el;
                }}
                aria-expanded={actif}
                aria-controls={actif ? fiche : undefined}
                onClick={() => setOuvert(actif ? null : x.cle)}
              >
                <span className="etagere-mur">
                  <PhotoPlat id={r.id} />
                </span>
                <span className="etagere-reglette" />
                <span className="etagere-etiquette">
                  {x.creneau && <span className="etagere-creneau">{x.creneau}</span>}
                  <span className="jour-plat">
                    {r.nom}
                    {x.portions !== 1 && <span className="etagere-portions"> × {decimal(x.portions, 2)}</span>}
                  </span>
                  <span className="etagere-bas">
                    <PrixRayon montant={x.cout} />
                    <span className="etagere-chiffres chiffres">
                      {entier(x.kcal)}&nbsp;kcal, {entier(x.proteines)}&nbsp;g {tr('de\u00a0protéines', 'protein')}
                    </span>
                  </span>
                </span>
              </button>
            </li>
            {actif && (
              <li className="etagere-fiche" id={fiche}>
                <DetailRecette r={r} portions={x.portions} titre={titreFiche} />
                <button type="button" className="bouton bouton-second" onClick={() => fermer(x.cle)}>
                  {tr('Fermer la recette', 'Close the recipe')}
                </button>
              </li>
            )}
          </Fragment>
        );
      })}
    </ul>
  );
}

export default Etagere;
