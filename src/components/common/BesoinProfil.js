import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import Produit from '../dessins/Produit';
import './BesoinProfil.css';

const RAYON = ['pates', 'lentilles_vertes', 'oeufs', 'lait', 'banane', 'tomates_pelees', 'flocons_avoine', 'carotte'];

// Écran affiché par les pages qui ont besoin d'un profil quand il n'y en a pas encore.
function BesoinProfil({ titre }) {
  const { envoyer } = useApp();
  return (
    <div className="page">
      <div className="page-entete">
        <h1>{titre}</h1>
        <p>Cette page se remplit à partir de ton profil : âge, poids, objectif, budget et matériel.</p>
      </div>
      <div className="boutons">
        <Link to="/profil" className="bouton">
          Créer mon profil
        </Link>
        <button type="button" className="bouton bouton-second" onClick={() => envoyer({ type: 'exemple/charger' })}>
          Voir un exemple
        </button>
      </div>
      <div className="rayon-vide" aria-hidden="true">
        {RAYON.map((id) => (
          <Produit key={id} id={id} />
        ))}
      </div>
    </div>
  );
}

export default BesoinProfil;
