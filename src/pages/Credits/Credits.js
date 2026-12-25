import { Licence, PhotoPlat, PhotoProduit } from '../../components/common/Photo/Photo';
import { ALIMENTS } from '../../lib/aliments';
import { PHOTOS_PLATS, PHOTOS_PRODUITS } from '../../lib/photos';
import { RECETTES } from '../../lib/recettes';
import { tr } from '../../i18n/langue';
import './Credits.css';

const nomProduit = (id) =>
  ALIMENTS.find((a) => a.id === id)?.nom ?? (id === 'noisettes' ? tr('Noisettes', 'Hazelnuts') : tr('Sésame', 'Sesame'));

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
        <h1>{tr('Crédits', 'Credits')}</h1>
        <p>
          {tr(
            'Toutes les photos sont sous licence libre. Elles ont été recadrées, réduites et légèrement corrigées en lumière et en couleur. Une photo montre le plat, pas la portion exacte de la fiche : la présentation et l’accompagnement peuvent différer.',
            'All photos are under free licenses. They were cropped, resized and slightly corrected for light and color. A photo shows the dish, not the exact serving on the card: plating and sides may differ.'
          )}
        </p>
      </div>

      <nav className="credits-sommaire" aria-label={tr('Dans cette page', 'On this page')}>
        <a href="#credits-plats">{tr('Photos des plats', 'Dish photos')}</a>
        <a href="#credits-exercices">{tr('Photos des exercices', 'Exercise photos')}</a>
        {produits.length > 0 && <a href="#credits-produits">{tr('Photos des produits', 'Product photos')}</a>}
        {adaptees.length > 0 && <a href="#credits-recettes">{tr('Sources des recettes', 'Recipe sources')}</a>}
      </nav>

      <section aria-labelledby="credits-plats">
        <h2 id="credits-plats">{tr('Photos des plats', 'Dish photos')}</h2>
        <Liste photos={PHOTOS_PLATS} noms={RECETTES.filter((r) => PHOTOS_PLATS[r.id]).map((r) => [r.id, r.nom])} Image={PhotoPlat} className="credits-plats" />
      </section>

      <section aria-labelledby="credits-exercices">
        <h2 id="credits-exercices">{tr('Photos des exercices', 'Exercise photos')}</h2>
        <p>
          {tr('Elles viennent de', 'They come from')} <a href="https://github.com/yuhonas/free-exercise-db">Free Exercise DB</a>
          {tr(
            ', publiée sous licence Unlicense. Certaines portent le logo Bodybuilding.com, qui appartient à son propriétaire : cette application n’a aucun lien avec ce site. Les muscles ont été coloriés pour l’application. Pour faire retirer une photo, ouvrez une',
            ', released under the Unlicense. Some show the Bodybuilding.com logo, which belongs to its owner: this app has no link with that site. The muscles were colored for this app. To have a photo removed, open an'
          )}{' '}
          <a href="https://github.com/yanimohellebi26/muscule_ia/issues">{tr('demande sur GitHub', 'issue on GitHub')}</a>.
        </p>
      </section>

      {produits.length > 0 && <section aria-labelledby="credits-produits">
        <h2 id="credits-produits">{tr('Photos des produits', 'Product photos')}</h2>
        <Liste
          photos={PHOTOS_PRODUITS}
          noms={produits.map((id) => [id, nomProduit(id)])}
          Image={PhotoProduit}
          className="credits-produits"
        />
      </section>}

      {adaptees.length > 0 && <section aria-labelledby="credits-recettes">
        <h2 id="credits-recettes">{tr('Sources des recettes', 'Recipe sources')}</h2>
        <p>
          {tr(
            `${adaptees.length} recettes sont adaptées des livres de cuisine de Wikilivres et de Wikibooks, écrits par leurs contributeurs. Ces adaptations restent sous la même licence, CC BY-SA 4.0. Les ${RECETTES.length - adaptees.length} autres ont été écrites pour l’application.`,
            `${adaptees.length} recipes are adapted from the Wikilivres and Wikibooks cookbooks, written by their contributors. These adaptations keep the same license, CC BY-SA 4.0. The other ${RECETTES.length - adaptees.length} were written for this app.`
          )}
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
