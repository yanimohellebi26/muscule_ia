import { aliment, coutGrammes } from '../../../lib/aliments';
import { calculerRecette, TYPES } from '../../../lib/recettes';
import { ALLERGENES } from '../../../lib/profil';
import { decimal, entier, euros, grammes } from '../../../lib/format';
import './Recette.css';

const libelleAllergene = (id) => ALLERGENES.find((a) => a.id === id)?.libelle ?? id;

function quantite(a, g) {
  if (!a.unite) return grammes(g);
  const n = g / a.unite.g;
  const arrondi = Math.round(n * 2) / 2;
  if (Math.abs(n - arrondi) < 0.08 && arrondi > 0) {
    const pluriel = arrondi > 1 ? 's' : '';
    return `${grammes(g)} (${decimal(arrondi)} ${a.unite.libelle}${pluriel})`;
  }
  return grammes(g);
}

// Résumé chiffré d'une recette (pour un nombre de portions donné).
export function ChiffresRecette({ r, portions = 1 }) {
  const c = calculerRecette(r, portions);
  return (
    <dl className="recette-chiffres chiffres">
      <div>
        <dt>Énergie</dt>
        <dd>{entier(c.kcal)} kcal</dd>
      </div>
      <div>
        <dt>Protéines</dt>
        <dd>{entier(c.proteines)} g</dd>
      </div>
      <div>
        <dt>Glucides</dt>
        <dd>{entier(c.glucides)} g</dd>
      </div>
      <div>
        <dt>Lipides</dt>
        <dd>{entier(c.lipides)} g</dd>
      </div>
      <div>
        <dt>Coût</dt>
        <dd>
          <span className="prix">{euros(c.cout)}</span>
        </dd>
      </div>
    </dl>
  );
}

// Ingrédients, étapes et informations pratiques.
export function DetailRecette({ r, portions = 1 }) {
  const c = calculerRecette(r, portions);
  return (
    <div className="recette-detail">
      <div>
        <h4>Ingrédients{portions !== 1 ? ` pour ${decimal(portions, 2)} portions` : ''}</h4>
        <ul className="recette-ingredients">
          {r.ingredients.map((i) => {
            const a = aliment(i.aliment);
            const g = i.g * portions;
            return (
              <li key={i.aliment}>
                <span>{a.nom}</span>
                <span className="chiffres">{quantite(a, g)}</span>
                <span className="chiffres recette-cout-ligne">{euros(coutGrammes(a, g))}</span>
              </li>
            );
          })}
        </ul>
        <p className="note">
          {TYPES[r.type]}, {r.temps_min} min
          {r.ustensiles.length > 0 && `, ${r.ustensiles.join(', ')}`}.
          {r.conservation && ` Conservation : ${r.conservation}.`}
        </p>
        {c.allergenes.length > 0 && (
          <p className="note">Contient : {c.allergenes.map(libelleAllergene).join(', ').toLowerCase()}.</p>
        )}
      </div>
      <div>
        <h4>Préparation</h4>
        <ol className="recette-etapes">
          {r.etapes.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
