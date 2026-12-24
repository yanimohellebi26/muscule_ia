import { Licence, PhotoPlat, PhotoProduit } from '../../components/common/Photo/Photo';
import { ALIMENTS } from '../../lib/aliments';
import { PHOTOS_PLATS, PHOTOS_PRODUITS } from '../../lib/photos';
import { RECETTES } from '../../lib/recettes';
import './Credits.css';

const NOMS_PRODUITS = { ...Object.fromEntries(ALIMENTS.map((a) => [a.id, a.nom])), sesame: 'Sésame' };

function Liste({ photos, noms, Image, className }) {
  return (
    <ul className={`credits-liste ${className}`}>
      {noms.map(([id, nom]) => {
        const p = photos[id];
        return (
          <li key={id}>
            <Image id={id} />
            <p>
              <strong>{nom}</strong>
              <a href={p.page}>{p.titre}</a>
              <span>
                {p.auteur}, <Licence photo={p} />
              </span>
            </p>
          </li>
        );
      })}
    </ul>
  );
}

function Credits() {
  const adaptees = RECETTES.filter((r) => r.source);
  const produits = Object.keys(PHOTOS_PRODUITS);
  return (
    <div className="page credits">
      <div className="page-entete">
        <h1>Crédits</h1>
        <p>
          Toutes les photos sont sous licence libre. Elles ont été recadrées, réduites et
          légèrement corrigées en lumière et en couleur. Une photo montre le plat, pas la portion exacte de la fiche.
        </p>
      </div>

      <nav className="credits-sommaire" aria-label="Dans cette page">
        <a href="#credits-plats">Photos des plats</a>
        <a href="#credits-exercices">Photos des exercices</a>
        {produits.length > 0 && <a href="#credits-produits">Photos des produits</a>}
        {adaptees.length > 0 && <a href="#credits-recettes">Sources des recettes</a>}
      </nav>

      <section aria-labelledby="credits-plats">
        <h2 id="credits-plats">Photos des plats</h2>
        <Liste photos={PHOTOS_PLATS} noms={RECETTES.map((r) => [r.id, r.nom])} Image={PhotoPlat} className="credits-plats" />
      </section>

      <section aria-labelledby="credits-exercices">
        <h2 id="credits-exercices">Photos des exercices</h2>
        <p>
          Elles viennent de <a href="https://github.com/yuhonas/free-exercise-db">Free Exercise DB</a>, publiée sous licence
          Unlicense. Certaines portent le logo Bodybuilding.com, qui appartient à son propriétaire : cette application n’a aucun
          lien avec ce site. Les muscles ont été coloriés pour l’application. Pour faire retirer une photo, ouvrez une{' '}
          <a href="https://github.com/yanimohellebi26/muscule_ia/issues">demande sur GitHub</a>.
        </p>
      </section>

      {produits.length > 0 && <section aria-labelledby="credits-produits">
        <h2 id="credits-produits">Photos des produits</h2>
        <Liste
          photos={PHOTOS_PRODUITS}
          noms={produits.map((id) => [id, NOMS_PRODUITS[id]])}
          Image={PhotoProduit}
          className="credits-produits"
        />
      </section>}

      {adaptees.length > 0 && <section aria-labelledby="credits-recettes">
        <h2 id="credits-recettes">Sources des recettes</h2>
        <p>
          {adaptees.length} recettes sont adaptées des livres de cuisine de Wikilivres et de Wikibooks, écrits par leurs
          contributeurs. Ces adaptations restent sous la même licence, CC BY-SA 4.0. Les{' '}
          {RECETTES.length - adaptees.length} autres ont été écrites pour l’application.
        </p>
        <ul className="credits-recettes">
          {adaptees.map((r) => (
            <li key={r.id}>
              <strong>{r.nom}</strong>
              <span>
                <a href={r.source.url}>{r.source.titre}</a> ({r.source.site})
              </span>
            </li>
          ))}
        </ul>
      </section>}
    </div>
  );
}

export default Credits;
