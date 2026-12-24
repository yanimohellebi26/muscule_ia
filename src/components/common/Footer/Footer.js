import { Link } from 'react-router-dom';
import './Footer.css';

function Footer() {
  return (
    <footer className="pied">
      <div className="pied-interieur">
        <p>
          <strong>Estimations générales, pas un avis de professionnel de santé.</strong> En cas de
          pathologie, de grossesse ou de trouble alimentaire, demande conseil à un médecin ou à un
          diététicien.
        </p>
        <p>
          Valeurs nutritionnelles : table Ciqual de l'ANSES. Prix : estimations datées, voir la
          page Courses. Photos d’exercices : Free Exercise DB. Tes données restent dans ton navigateur.
        </p>
        <p className="pied-liens">
          <Link to="/credits">Crédits des photos et des recettes</Link>
          <a href="https://github.com/yanimohellebi26/muscule_ia">Code source sur GitHub</a>
        </p>
      </div>
    </footer>
  );
}

export default Footer;
