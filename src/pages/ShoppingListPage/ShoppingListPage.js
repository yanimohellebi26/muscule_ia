import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import { Gondole, Tapis } from '../../components/specific/Gondole/Gondole';
import Ticket from '../../components/specific/Ticket/Ticket';
import { sommeCochee, useListe, usePlan } from '../../hooks/useDonnees';
import { euros } from '../../lib/format';
import { tr } from '../../i18n/langue';
import './ShoppingListPage.css';

function ShoppingListPage() {
  const { etat, envoyer } = useApp();
  const liste = useListe(usePlan());

  if (!etat.profil) return <BesoinProfil titre={tr('Liste de courses', 'Grocery list')} />;
  if (!liste) {
    return (
      <div className="page">
        <h1>{tr('Liste de courses', 'Grocery list')}</h1>
        <p>
          {tr(
            'Pas de semaine de repas, donc pas de liste. Va voir la page Repas pour comprendre pourquoi.',
            'No week of meals, so no list. See the Meals page to find out why.'
          )}
        </p>
        <Link to="/repas" className="bouton">
          {tr('Voir mes repas', 'See my meals')}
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
          <h1>{tr('Liste de courses', 'Grocery list')}</h1>
          <p>
            {tr(
              'Raye un article sur le ticket, ou touche-le en rayon, quand tu le mets au panier.',
              'Cross off an item on the receipt, or tap it on the shelf, when you put it in your basket.'
            )}
          </p>
        </div>
        <div className="boutons courses-actions">
          {nbCoches > 0 && (
            <button type="button" className="bouton bouton-discret" onClick={() => envoyer({ type: 'courses/toutDecocher' })}>
              {tr('Tout décocher', 'Uncheck all')}
            </button>
          )}
          <button type="button" className="bouton bouton-second" onClick={() => window.print()}>
            {tr('Imprimer la liste', 'Print the list')}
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
                {tr(
                  `Les paquets entiers coûtent plus que ce que tu manges cette semaine (${euros(liste.totalConsomme)} de quantités consommées) : les restes de riz, de pâtes ou d’huile resservent la semaine suivante.`,
                  `Whole packs cost more than what you eat this week (${euros(liste.totalConsomme)} of food eaten): leftover rice, pasta or oil is used the week after.`
                )}
              </p>
            )}
            <p className="note">
              {tr(
                '« est. » : prix estimé faute de source publique (décembre 2026). Les autres viennent des prix moyens de l’INSEE (novembre 2026). Les prix réels varient selon l’enseigne.',
                '“est.”: estimated price, for lack of a public source (December 2026). The others are average prices in France from INSEE, the national statistics office (November 2026). Real prices vary by store and by country.'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ShoppingListPage;
