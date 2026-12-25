import { useState } from 'react';
import { recette } from '../../../lib/recettes';
import { decimal, entier, euros } from '../../../lib/format';
import { tr } from '../../../i18n/langue';
import './Rayonnage.css';

// La semaine posée sur des rayonnages : une étagère par repas, une colonne par jour, une étiquette
// de prix par plat. Dans un cadre étroit, un seul jour à la fois (voir @container dans le CSS).
function Rayonnage({ plan, jourInitial = 0 }) {
  const [jour, setJour] = useState(jourInitial);
  const choisi = (i) => (i === jour ? 'choisi' : undefined);

  return (
    <div className="rayonnage">
      <div className="rayonnage-choix" role="group" aria-label={tr('Jour affiché', 'Day shown')}>
        {plan.jours.map((j, i) => (
          <button key={j.nom} type="button" aria-pressed={i === jour} aria-label={j.nom} onClick={() => setJour(i)}>
            {j.nom.slice(0, 3)}
          </button>
        ))}
      </div>
      <table className="chiffres">
        <caption className="visuellement-cache">{tr('Repas de la semaine, avec prix et protéines', 'Meals of the week, with price and protein')}</caption>
        <thead>
          <tr>
            <td />
            {plan.jours.map((j, i) => (
              <th key={j.nom} scope="col" className={choisi(i)}>
                {j.nom} <span>{euros(j.total.cout)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {plan.jours[0].repas.map((premier, k) => (
            <tr key={premier.creneau}>
              <th scope="row">{premier.creneau}</th>
              {plan.jours.map((j, i) => {
                const x = j.repas[k];
                return (
                  <td key={j.nom} className={choisi(i)}>
                    <div className="rayonnage-case">
                      <p className="rayonnage-plat">
                        {recette(x.recetteId).nom}
                        {x.portions !== 1 && <span> × {decimal(x.portions, 2)}</span>}
                      </p>
                      <div className="rayonnage-tablette">
                        <p className="etiquette">
                          <strong>{euros(x.cout)}</strong>
                          <span>{entier(x.proteines)} g {tr('de prot.', 'protein')}</span>
                        </p>
                      </div>
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Rayonnage;
