import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import './BandeauExemple.css';

// Mode visiteur : rappelle que les données sont fictives et permet de repartir de zéro.
function BandeauExemple() {
  const { etat, quitterExemple } = useApp();
  const naviguer = useNavigate();
  if (!etat.demo) return null;
  return (
    <aside className="bandeau-exemple" aria-label="Mode exemple">
      <div className="bandeau-exemple-interieur">
        <p>
          <strong>Exemple</strong>
          <span className="bandeau-exemple-detail">Profil et suivi fictifs : rien n’est enregistré dans ton navigateur.</span>
        </p>
        <Link to="/profil">Créer mon profil</Link>
        <button
          type="button"
          onClick={() => {
            quitterExemple();
            naviguer('/');
          }}
        >
          Quitter l’exemple
        </button>
      </div>
    </aside>
  );
}

export default BandeauExemple;
