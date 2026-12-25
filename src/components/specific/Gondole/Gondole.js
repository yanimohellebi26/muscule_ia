import { PhotoProduit } from '../../common/Photo/Photo';
import { euros } from '../../../lib/format';
import { tr } from '../../../i18n/langue';
import './Gondole.css';

const articlesDe = (liste) => liste.rayons.flatMap((r) => r.articles);

// Le rayon : tous les articles de la liste, avec leur prix. Un clic coche la case du ticket ; ces
// étiquettes doublent le ticket et restent donc hors des lecteurs d'écran.
export function Gondole({ liste, coches, prefixe }) {
  return (
    <div className="gondole" aria-hidden="true">
      {articlesDe(liste).map((a) => (
        <label key={a.id} htmlFor={`${prefixe}${a.id}`} className={coches[a.id] ? 'pris' : undefined} title={a.nom}>
          <PhotoProduit id={a.id} nom={a.nom} />
          <span className="gondole-prix chiffres">{euros(a.cout)}</span>
        </label>
      ))}
    </div>
  );
}

// Le tapis de caisse : les articles rayés y arrivent dans l'ordre où on les prend.
export function Tapis({ liste, coches, somme }) {
  const articles = articlesDe(liste);
  const poses = Object.keys(coches)
    .map((id) => articles.find((a) => a.id === id))
    .filter(Boolean);
  const complet = poses.length === articles.length;
  return (
    <div className={`tapis${complet ? ' complet' : ''}`} aria-hidden="true">
      <div className="tapis-bande">
        <span key={poses.length} className="tapis-lattes" />
        {poses.length === 0 && <p>{tr('Raye un article : il arrive sur le tapis.', 'Cross off an item and it lands on the belt.')}</p>}
        <div className="tapis-articles">
          {poses.map((a) => (
            <span key={a.id}>
              <PhotoProduit id={a.id} nom={a.nom} />
            </span>
          ))}
        </div>
        {complet && <span className="tapis-barre">{tr('Client suivant', 'Next customer')}</span>}
      </div>
      <p className="tapis-compte chiffres">
        <span>{complet ? tr('Tout est pris', 'All done') : `${poses.length} ${tr('sur', 'of')} ${articles.length}`}</span> <strong>{euros(somme)}</strong>
      </p>
    </div>
  );
}
