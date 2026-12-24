import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BudgetEntete } from '../../specific/Budget/Budget';
import Icone from '../Icone/Icone';
import './Header.css';

const principaux = [
  { to: '/repas', libelle: 'Repas', icone: 'repas' },
  { to: '/courses', libelle: 'Courses', icone: 'courses' },
  { to: '/seances', libelle: 'Séances', icone: 'seances' },
  { to: '/suivi', libelle: 'Suivi', icone: 'suivi' },
];
const autres = [
  { to: '/recettes', libelle: 'Recettes', aide: 'Trente plats, leur prix et leur préparation' },
  { to: '/exercices', libelle: 'Exercices', aide: 'Les mouvements en photo, muscle par muscle' },
  { to: '/tableau', libelle: 'Tableau de bord', aide: 'Le menu du jour, tes cibles, la prochaine séance' },
  { to: '/profil', libelle: 'Profil', aide: 'Poids, budget, matériel, allergies' },
];

const actif = ({ isActive }) => (isActive ? 'actif' : undefined);

// Ordinateur : huit liens en ligne. Téléphone et tablette : barre fixe en bas, les quatre pages de
// la semaine et un bouton Menu qui ouvre les quatre autres.
function Navigation() {
  const [ouvert, setOuvert] = useState(false);
  const bouton = useRef(null);
  const nav = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOuvert(false), [pathname]);

  useEffect(() => {
    if (!ouvert) return undefined;
    const touche = (e) => {
      if (e.key !== 'Escape') return;
      setOuvert(false);
      bouton.current?.focus();
    };
    const dehors = (e) => {
      if (!nav.current?.contains(e.target)) setOuvert(false);
    };
    document.addEventListener('keydown', touche);
    document.addEventListener('pointerdown', dehors);
    return () => {
      document.removeEventListener('keydown', touche);
      document.removeEventListener('pointerdown', dehors);
    };
  }, [ouvert]);

  return (
    <nav ref={nav} className="navigation" aria-label="Navigation principale">
      <ul className="navigation-principale">
        {principaux.map((l) => (
          <li key={l.to}>
            <NavLink to={l.to} className={actif}>
              <Icone nom={l.icone} />
              {l.libelle}
            </NavLink>
          </li>
        ))}
      </ul>
      <button
        ref={bouton}
        type="button"
        className={`navigation-menu${autres.some((l) => l.to === pathname) ? ' actif' : ''}`}
        aria-expanded={ouvert}
        aria-controls="navigation-autres"
        onClick={() => setOuvert(!ouvert)}
      >
        <Icone nom={ouvert ? 'fermer' : 'menu'} />
        Menu
      </button>
      <ul id="navigation-autres" className={`navigation-autres${ouvert ? ' ouvert' : ''}`}>
        {autres.map((l) => (
          <li key={l.to}>
            <NavLink to={l.to} className={actif} onClick={() => setOuvert(false)}>
              {l.libelle}
              <span className="navigation-aide" aria-hidden="true">
                {l.aide}
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Façade verte dans l'application, en-tête clair au-dessus de la photo de l'accueil.
function Header() {
  const { pathname } = useLocation();
  return (
    <header className={`entete${pathname === '/' ? '' : ' entete-app'}`}>
      <div className="entete-interieur">
        <Link to="/" className="marque" aria-label="NUTRI-MIND, accueil">
          NUTRI-MIND
        </Link>
        <Navigation />
        <BudgetEntete />
      </div>
    </header>
  );
}

export default Header;
