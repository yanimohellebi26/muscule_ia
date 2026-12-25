import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { tr } from '../../../i18n/langue';
import './BandeauExemple.css';

// Mode visiteur : rappelle que les données sont fictives et permet de repartir de zéro.
function BandeauExemple() {
  const { etat, quitterExemple } = useApp();
  const naviguer = useNavigate();
  if (!etat.demo) return null;
  return (
    <aside className="bandeau-exemple" aria-label={tr('Mode exemple', 'Example mode')}>
      <div className="bandeau-exemple-interieur">
        <p>
          <strong>{tr('Exemple', 'Example')}</strong>
          <span className="bandeau-exemple-detail">
            {tr(
              'Profil et suivi fictifs : ils ne sont pas enregistrés dans ton navigateur.',
              'Made-up profile and tracking: they are not saved in your browser.'
            )}
          </span>
        </p>
        <Link to="/profil">{tr('Créer mon profil', 'Create my profile')}</Link>
        <button
          type="button"
          onClick={() => {
            quitterExemple();
            naviguer('/');
          }}
        >
          {tr('Quitter l’exemple', 'Leave the example')}
        </button>
      </div>
    </aside>
  );
}

export default BandeauExemple;
