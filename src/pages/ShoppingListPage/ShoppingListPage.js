import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import { Gondole, Tapis } from '../../components/specific/Gondole/Gondole';
import Ticket from '../../components/specific/Ticket/Ticket';
import { sommeCochee, useListe, usePlan } from '../../hooks/useDonnees';
import { euros } from '../../lib/format';
import './ShoppingListPage.css';

function ShoppingListPage() {
  const { etat, envoyer } = useApp();
  const liste = useListe(usePlan());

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
      <div className="page-entete page-entete-actions">
        <div>
          <h1>Liste de courses</h1>
          <p>Raye un article sur le ticket, ou touche-le en rayon, quand tu le mets au panier.</p>
        </div>
        <div className="boutons courses-actions">
          {nbCoches > 0 && (
            <button type="button" className="bouton bouton-discret" onClick={() => envoyer({ type: 'courses/toutDecocher' })}>
              Tout décocher
            </button>
          )}
          <button type="button" className="bouton bouton-second" onClick={() => window.print()}>
            Imprimer la liste
          </button>
        </div>
      </div>

      <div className="courses-corps">
        <Ticket
          liste={liste}
          coches={etat.coches}
          prefixe="article-"
          onCocher={(id) => envoyer({ type: 'courses/cocher', id })}
        />

        <div className="courses-rayon">
          <Gondole liste={liste} coches={etat.coches} prefixe="article-" />
          <Tapis liste={liste} coches={etat.coches} somme={sommeCochee(liste, etat.coches)} />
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
      </div>
    </div>
  );
}

export default ShoppingListPage;
