import { entier } from '../../../lib/format';
import { tr } from '../../../i18n/langue';
import './Nutrition.css';

// Le tableau « valeurs nutritionnelles » du dos des paquets : énergie, puis la part de chaque
// macronutriment dans les calories.
function Nutrition({ kcal, unite, proteines, glucides, lipides }) {
  const lignes = [
    { cle: 'proteines', nom: tr('Protéines', 'Protein'), g: proteines, kcal: proteines * 4 },
    { cle: 'glucides', nom: tr('Glucides', 'Carbs'), g: glucides, kcal: glucides * 4 },
    { cle: 'lipides', nom: tr('Lipides', 'Fat'), g: lipides, kcal: lipides * 9 },
  ];
  const total = lignes.reduce((s, l) => s + l.kcal, 0) || 1;
  return (
    <div className="nutrition chiffres">
      <p className="nutrition-energie">
        <strong>{entier(kcal)}</strong> <span>kcal {unite}</span>
      </p>
      <dl>
        {lignes.map((l) => (
          <div key={l.cle}>
            <dt>{l.nom}</dt>
            <dd>
              <strong>{entier(l.g)} g</strong> <span>{entier((l.kcal / total) * 100)}{tr(' %', '%')}</span>
            </dd>
            <dd className="nutrition-part" aria-hidden="true">
              <span className={`nutrition-${l.cle}`} style={{ width: `${(l.kcal / total) * 100}%` }} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="nutrition-note">{tr('Le pourcentage est la part des calories.', 'The percentage is the share of calories.')}</p>
    </div>
  );
}

export default Nutrition;
