import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import { usePlan } from '../../hooks/useDonnees';
import { libelleQuantite, listeDeCourses } from '../../lib/courses';
import { aliment, libelleSourcePrix } from '../../lib/aliments';
import { euros } from '../../lib/format';
import './ShoppingListPage.css';

function ShoppingListPage() {
  const { etat, envoyer } = useApp();
  const plan = usePlan();
  const liste = useMemo(() => (plan && plan.jours.length ? listeDeCourses(plan) : null), [plan]);

  if (!etat.profil) return <BesoinProfil titre="Liste de courses" />;
  if (!liste) {
    return (
      <div className="page">
        <h1>Liste de courses</h1>
        <p>Pas de semaine de repas, donc pas de liste. Va voir la page Repas pour comprendre pourquoi.</p>
        <Link to="/repas" className="bouton">
          Voir mes repas
        </Link>
      </div>
    );
  }

  const nbCoches = Object.keys(etat.coches).filter((id) => liste.rayons.some((r) => r.articles.some((a) => a.id === id))).length;
  const depasse = liste.ecart > 0.005;

  return (
    <div className="page courses">
      <div className="page-entete">
        <h1>Liste de courses</h1>
        <p>
          Tout ce qu’il faut pour la semaine de la page Repas, rangé par rayon et arrondi aux paquets du commerce.
        </p>
      </div>

      <div className="boutons courses-actions">
        <button type="button" className="bouton" onClick={() => window.print()}>
          Imprimer la liste
        </button>
        {nbCoches > 0 && (
          <button type="button" className="bouton bouton-discret" onClick={() => envoyer({ type: 'courses/toutDecocher' })}>
            Tout décocher
          </button>
        )}
      </div>

      <div className="ticket">
        <p className="ticket-titre">NUTRI-MIND, courses de la semaine</p>
        <p className="ticket-avancement" aria-live="polite">
          {nbCoches} / {liste.nbArticles} articles dans le panier
        </p>

        {liste.rayons.map((r) => (
          <section key={r.rayon} className="ticket-rayon" aria-labelledby={`rayon-${r.rayon}`}>
            <h2 id={`rayon-${r.rayon}`}>{r.rayon}</h2>
            <ul>
              {r.articles.map((a) => {
                const coche = Boolean(etat.coches[a.id]);
                const source = libelleSourcePrix(aliment(a.id));
                return (
                  <li key={a.id} className={coche ? 'coche' : undefined}>
                    <label>
                      <input
                        type="checkbox"
                        checked={coche}
                        onChange={() => envoyer({ type: 'courses/cocher', id: a.id })}
                      />
                      <span className="ticket-article">
                        <span className="ticket-nom">{a.nom}</span>
                        <span className="ticket-quantite">{libelleQuantite(a)}</span>
                      </span>
                      <span className="ticket-prix chiffres" title={`Prix : ${source}`}>
                        {euros(a.cout)}
                        {a.prixSource === 'estimation' && <span className="ticket-estime"> est.</span>}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <dl className="ticket-totaux chiffres">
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
      </div>

      <div className="courses-notes">
        {depasse && (
          <p>
            Les paquets entiers coûtent plus que ce que tu manges cette semaine ({euros(liste.totalConsomme)} de
            quantités consommées) : les restes de riz, de pâtes ou d’huile resservent la semaine suivante.
          </p>
        )}
        <p className="note">
          « est. » : prix estimé faute de source publique (décembre 2026). Les autres viennent des prix moyens de
          l’INSEE (novembre 2026). Les prix réels varient selon l’enseigne.
        </p>
      </div>
    </div>
  );
}

export default ShoppingListPage;
