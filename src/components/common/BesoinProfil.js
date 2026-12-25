import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/langue';
import { PhotoPlat } from './Photo/Photo';
import './BesoinProfil.css';

const RAYON = ['porridge_banane', 'chili_sin_carne', 'dahl_lentilles', 'wraps_poulet', 'pancakes_banane'];

// Écran affiché par les pages qui ont besoin d'un profil quand il n'y en a pas encore.
function BesoinProfil({ titre }) {
  const { envoyer } = useApp();
  return (
    <div className="page">
      <div className="page-entete">
        <h1>{titre}</h1>
        <p>
          {tr(
            'Cette page se remplit à partir de ton profil : âge, poids, objectif, budget et matériel.',
            'This page fills in from your profile: age, weight, goal, budget and equipment.'
          )}
        </p>
      </div>
      <div className="boutons">
        <Link to="/profil" className="bouton">
          {tr('Créer mon profil', 'Create my profile')}
        </Link>
        <button type="button" className="bouton bouton-second" onClick={() => envoyer({ type: 'exemple/charger' })}>
          {tr('Voir un exemple', 'See an example')}
        </button>
      </div>
      <div className="rayon-vide" aria-hidden="true">
        {RAYON.map((id) => (
          <PhotoPlat key={id} id={id} />
        ))}
      </div>
    </div>
  );
}

export default BesoinProfil;
