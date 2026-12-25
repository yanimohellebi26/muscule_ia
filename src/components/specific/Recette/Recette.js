import { aliment, coutGrammes, libelleUnite } from '../../../lib/aliments';
import { CreditPlat, PhotoProduit } from '../../common/Photo/Photo';
import Nutrition from '../Nutrition/Nutrition';
import { calculerRecette, TYPES } from '../../../lib/recettes';
import { ALLERGENES } from '../../../lib/profil';
import { decimal, euros, grammes } from '../../../lib/format';
import { tr } from '../../../i18n/langue';
import './Recette.css';

const libelleAllergene = (id) => ALLERGENES.find((a) => a.id === id)?.libelle ?? id;

function quantite(a, g) {
  if (!a.unite) return grammes(g);
  const n = g / a.unite.g;
  const arrondi = Math.round(n * 2) / 2;
  if (Math.abs(n - arrondi) < 0.08 && arrondi > 0) {
    return `${grammes(g)} (${decimal(arrondi)} ${libelleUnite(a.unite, arrondi)})`;
  }
  return grammes(g);
}

const nbPortions = (n) => `${decimal(n, 2)} ${tr(n >= 2 ? 'portions' : 'portion', 'servings')}`;

// Ingrédients, étapes et informations pratiques.
export function DetailRecette({ r, portions = 1, titre: Titre = 'h3' }) {
  const c = calculerRecette(r, portions);
  return (
    <div className="recette-detail">
      <div>
        <Titre>
          {tr('Ingrédients', 'Ingredients')}
          {portions !== 1 && ` ${tr('pour', 'for')} ${nbPortions(portions)}`}
        </Titre>
        <ul className="recette-ingredients">
          {r.ingredients.map((i) => {
            const a = aliment(i.aliment);
            const g = i.g * portions;
            return (
              <li key={i.aliment}>
                <PhotoProduit id={a.id} />
                <span>
                  {a.nom}
                  <span className="recette-quantite chiffres">{quantite(a, g)}</span>
                </span>
                <span className="chiffres recette-cout-ligne">{euros(coutGrammes(a, g))}</span>
              </li>
            );
          })}
        </ul>
        <p className="note">
          {TYPES[r.type]}, {r.temps_min} min
          {r.ustensiles.length > 0 && `, ${r.ustensiles.join(', ')}`}.
          {r.conservation && ` ${tr('Conservation :', 'Keeps:')} ${r.conservation}.`}
        </p>
        {c.allergenes.length > 0 && (
          <p className="note">{tr('Contient :', 'Contains:')} {c.allergenes.map(libelleAllergene).join(', ').toLowerCase()}.</p>
        )}
      </div>
      <div>
        <Titre>{tr('Préparation', 'Method')}</Titre>
        <ol className="recette-etapes">
          {r.etapes.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ol>
      </div>
      <Nutrition
        kcal={c.kcal}
        unite={portions === 1 ? tr('la portion', 'per serving') : `${tr('pour', 'for')} ${nbPortions(portions)}`}
        proteines={c.proteines}
        glucides={c.glucides}
        lipides={c.lipides}
      />
      <p className="recette-credits note">
        {r.source && (
          <span>
            {tr('Recette adaptée de', 'Recipe adapted from')} « <a href={r.source.url}>{r.source.titre}</a> » ({r.source.site}, {r.source.licence}) :{' '}
            {r.source.changements}.
          </span>
        )}
        <span>
          <CreditPlat id={r.id} />
        </span>
      </p>
    </div>
  );
}
