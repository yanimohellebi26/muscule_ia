import './Macros.css';

const nf = (x) => Math.round(x).toLocaleString('fr-FR');

// Barre empilée : la part de chaque macronutriment dans les calories.
function Macros({ proteines, glucides, lipides, titre = 'Répartition des calories' }) {
  const kcal = { proteines: proteines * 4, glucides: glucides * 4, lipides: lipides * 9 };
  const total = kcal.proteines + kcal.glucides + kcal.lipides || 1;
  const lignes = [
    { cle: 'proteines', libelle: 'Protéines', g: proteines },
    { cle: 'glucides', libelle: 'Glucides', g: glucides },
    { cle: 'lipides', libelle: 'Lipides', g: lipides },
  ];
  return (
    <figure className="macros">
      <figcaption className="visuellement-cache">{titre}</figcaption>
      <div className="macros-barre" aria-hidden="true">
        {lignes.map((l) => (
          <span key={l.cle} className={`macros-part macros-${l.cle}`} style={{ flexGrow: kcal[l.cle] / total }} />
        ))}
      </div>
      <dl className="macros-legende">
        {lignes.map((l) => (
          <div key={l.cle}>
            <dt>
              <span className={`macros-pastille macros-${l.cle}`} aria-hidden="true" />
              {l.libelle}
            </dt>
            <dd className="chiffres">
              <strong>{nf(l.g)} g</strong> <span>{nf((kcal[l.cle] / total) * 100)} %</span>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export default Macros;
