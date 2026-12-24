import { aliment, libelleSourcePrix } from '../../../lib/aliments';
import { libelleQuantite } from '../../../lib/courses';
import { euros } from '../../../lib/format';
import { sommeCochee } from '../../../hooks/useDonnees';
import './Ticket.css';

// La liste de courses sous la forme d'un ticket de caisse : on raye un article en le mettant au panier.
// prefixe donne un id à chaque case, pour qu'un dessin ailleurs dans la page puisse la cocher.
function Ticket({ liste, coches, onCocher, niveau = 2, court = false, prefixe }) {
  const Titre = `h${niveau}`;
  const nbCoches = liste.rayons.reduce((n, r) => n + r.articles.filter((a) => coches[a.id]).length, 0);
  const depasse = liste.ecart > 0.005;

  return (
    <div className={`ticket${court ? ' ticket-court' : ''}`}>
      <p className="ticket-titre">NUTRI-MIND</p>
      <p className="ticket-sous-titre">Courses de la semaine</p>

      {liste.rayons.map((r) => (
        <section key={r.rayon} className="ticket-rayon" aria-labelledby={`rayon-${r.rayon}`}>
          <Titre id={`rayon-${r.rayon}`}>{r.rayon}</Titre>
          <ul>
            {r.articles.map((a) => {
              const coche = Boolean(coches[a.id]);
              return (
                <li key={a.id} className={coche ? 'coche' : undefined}>
                  <label>
                    <input
                      type="checkbox"
                      id={prefixe ? `${prefixe}${a.id}` : undefined}
                      checked={coche}
                      onChange={() => onCocher(a.id)}
                    />
                    <span className="ticket-article">
                      <span className="ticket-nom">{a.nom}</span>
                      {!court && <span className="ticket-quantite">{libelleQuantite(a)}</span>}
                    </span>
                    <span className="ticket-prix" title={`Prix : ${libelleSourcePrix(aliment(a.id))}`}>
                      {a.prixSource === 'estimation' && <span className="ticket-estime">est. </span>}
                      {euros(a.cout)}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <dl className="ticket-totaux">
        <div className="ticket-total">
          <dt>Total estimé</dt>
          <dd>
            <span className="prix">{euros(liste.total)}</span>
          </dd>
        </div>
        <div>
          <dt>Budget de la semaine</dt>
          <dd>{euros(liste.budget)}</dd>
        </div>
        <div className={depasse ? 'ticket-depasse' : 'ticket-ok'}>
          <dt>{depasse ? 'Dépassement' : 'Reste'}</dt>
          <dd>{euros(Math.abs(liste.ecart))}</dd>
        </div>
      </dl>

      <div className="ticket-panier" aria-live="polite">
        <p>
          {nbCoches} / {liste.nbArticles} articles dans le panier
        </p>
        <p>{euros(sommeCochee(liste, coches))}</p>
      </div>
    </div>
  );
}

export default Ticket;
