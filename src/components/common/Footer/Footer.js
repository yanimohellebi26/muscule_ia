import { Link } from 'react-router-dom';
import { tr } from '../../../i18n/langue';
import './Footer.css';

function Footer() {
  return (
    <footer className="pied">
      <div className="pied-interieur">
        <p>
          <strong>
            {tr('Estimations générales, pas un avis de professionnel de santé.', 'General estimates, not medical advice.')}
          </strong>{' '}
          {tr(
            'En cas d’allergie, de pathologie, de grossesse ou de trouble alimentaire, demande conseil à un médecin ou à un diététicien.',
            'If you have an allergy, a medical condition or an eating disorder, or if you are pregnant, ask a doctor or a dietitian.'
          )}
        </p>
        <p>
          {tr(
            'Valeurs nutritionnelles : table Ciqual de l’ANSES. Prix : estimations datées, voir la page Courses. Photos d’exercices : Free Exercise DB. Ton profil et ton suivi restent dans ton navigateur.',
            'Nutrition values: Ciqual table by ANSES, the French food safety agency. Prices: dated estimates for France, see the Groceries page. Exercise photos: Free Exercise DB. Your profile and tracking stay in your browser.'
          )}
        </p>
        <p className="pied-liens">
          <Link to="/credits">{tr('Crédits des photos et des recettes', 'Photo and recipe credits')}</Link>
          <a href="https://github.com/yanimohellebi26/muscule_ia">{tr('Code source sur GitHub', 'Source code on GitHub')}</a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
