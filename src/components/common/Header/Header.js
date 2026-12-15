import { Link, NavLink } from 'react-router-dom';
import './Header.css';

const liens = [
  { to: '/tableau', libelle: 'Tableau de bord' },
  { to: '/repas', libelle: 'Repas' },
  { to: '/recettes', libelle: 'Recettes' },
  { to: '/courses', libelle: 'Courses' },
  { to: '/seances', libelle: 'Séances' },
  { to: '/suivi', libelle: 'Suivi' },
  { to: '/profil', libelle: 'Profil' },
];

function Header() {
  return (
    <header className="entete">
      <div className="entete-interieur">
        <Link to="/" className="marque" aria-label="NUTRI-MIND, accueil">
          <span className="marque-nom">NUTRI-MIND</span>
        </Link>
        <nav aria-label="Navigation principale">
          <ul className="navigation">
            {liens.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} className={({ isActive }) => (isActive ? 'actif' : undefined)}>
                  {l.libelle}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
