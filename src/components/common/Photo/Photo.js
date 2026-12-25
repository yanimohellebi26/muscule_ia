import { PHOTOS_PLATS, PHOTOS_PRODUITS, adressePhoto } from '../../../lib/photos';
import { tr } from '../../../i18n/langue';
import Icone from '../Icone/Icone';
import './Photo.css';

// Le nom du plat ou de l'article est toujours écrit à côté : la photo reste muette pour les lecteurs d'écran.
// Un plat sans photo fidèle garde sa place, vide : mieux vaut rien qu'un autre plat.
export function PhotoPlat({ id }) {
  if (!PHOTOS_PLATS[id]) {
    return (
      <span className="photo-plat sans-photo" aria-hidden="true">
        <Icone nom="repas" />
      </span>
    );
  }
  return (
    <img className="photo-plat" src={adressePhoto(PHOTOS_PLATS[id])} alt="" width="800" height="600" loading="lazy" decoding="async" />
  );
}

// Un article sans photo garde sa place avec son nom, si celui-ci n'est pas déjà écrit à côté.
export function PhotoProduit({ id, nom }) {
  const photo = PHOTOS_PRODUITS[id];
  if (!photo) {
    return nom ? (
      <span className="photo-produit sans-photo" aria-hidden="true">
        {nom}
      </span>
    ) : null;
  }
  return (
    <img className="photo-produit" src={adressePhoto(photo)} alt="" width="240" height="240" loading="lazy" decoding="async" />
  );
}

export function Licence({ photo }) {
  return photo.lienLicence ? <a href={photo.lienLicence}>{photo.licence}</a> : photo.licence;
}

export function CreditPlat({ id }) {
  const p = PHOTOS_PLATS[id];
  if (!p) return null;
  return (
    <>
      {tr('Photo :', 'Photo:')} <a href={p.page}>{p.auteur}</a>, <Licence photo={p} />, {tr('recadrée', 'cropped')}.
    </>
  );
}
