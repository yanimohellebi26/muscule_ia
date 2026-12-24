import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ResumeSemaine, SEMAINES, TicketEtBudget, prixRond } from '../../components/specific/Budget/Budget';
import Rayonnage from '../../components/specific/Rayonnage/Rayonnage';
import Ticket from '../../components/specific/Ticket/Ticket';
import { creerEtatExemple } from '../../data/exemple';
import { optionsPlan, semainePour, useListe } from '../../hooks/useDonnees';
import { achatsSuccessifs } from '../../lib/courses';
import { calculerCibles } from '../../lib/nutrition';
import photo from '../../assets/images/accueil-repas.webp';
import './Home.css';

// La semaine montrée à l'accueil est celle de « Voir un exemple », calculée par le même code.
const exemple = creerEtatExemple();
const planExemple = () => semainePour(optionsPlan(exemple, calculerCibles(exemple.profil)));

function Home() {
  const { etat, envoyer } = useApp();
  const naviguer = useNavigate();
  const [coches, setCoches] = useState({});
  const plan = planExemple();
  const liste = useListe(plan);
  const achats = useMemo(() => achatsSuccessifs(plan, SEMAINES), [plan]);
  const { profil } = exemple;

  const ouvrirExemple = (page) => {
    envoyer({ type: 'exemple/charger' });
    naviguer(page);
  };

  return (
    <div className="accueil">
      <section className="accueil-hero">
        <img
          className="accueil-photo"
          src={photo}
          alt="Assis sur un banc de musculation, un étudiant mange du riz, des pois chiches, du brocoli et un œuf dans une boîte"
          width="1800"
          height="1195"
        />
        <div className="accueil-texte">
          <h1>Manger assez pour progresser, avec un petit budget.</h1>
          <p>
            Donne ton poids, ton objectif et ton budget. Tu reçois une semaine de repas chiffrée, la liste de courses
            et des séances adaptées à ton matériel.
          </p>
          <div className="boutons">
            {etat.profil && !etat.demo ? (
              <Link to="/tableau" className="bouton">
                Ouvrir mon tableau de bord
              </Link>
            ) : (
              <Link to="/profil" className="bouton">
                Créer mon profil
              </Link>
            )}
            <button type="button" className="bouton bouton-second" onClick={() => ouvrirExemple('/tableau')}>
              Voir un exemple
            </button>
          </div>
          <p className="accueil-donnees">Sans compte : tes données restent dans ton navigateur.</p>
        </div>
      </section>

      <section className="accueil-section" aria-labelledby="titre-semaine">
        <div className="accueil-intro">
          <h2 id="titre-semaine">Une semaine de repas avec {prixRond(profil.budget)}</h2>
          <p>
            Pour un étudiant de {profil.poids} kg en prise de masse, {profil.repas} repas par jour. L’étiquette donne le
            prix de ce qu’il mange et les protéines du plat.
          </p>
        </div>
        <Rayonnage plan={plan} />
        <button type="button" className="bouton accueil-ouvrir" onClick={() => ouvrirExemple('/repas')}>
          Ouvrir cette semaine
        </button>
      </section>

      <section className="accueil-section accueil-courses" aria-labelledby="titre-courses">
        <div className="accueil-courses-texte">
          <h2 id="titre-courses">Le ticket avant de passer en caisse</h2>
          <ResumeSemaine plan={plan} achats={achats} />
          <TicketEtBudget plan={plan} achats={achats} />
          <p>Au magasin, raye chaque article mis au panier. Essaie sur ce ticket.</p>
        </div>
        <Ticket
          liste={liste}
          coches={coches}
          niveau={3}
          court
          onCocher={(id) => setCoches((c) => ({ ...c, [id]: !c[id] }))}
        />
      </section>

      <section className="accueil-section accueil-ia" aria-labelledby="titre-ia">
        <h2 id="titre-ia">« Pas de poisson cette semaine »</h2>
        <div>
          <p>
            Écris ce que tu veux changer. Gemini traduit ta phrase en réglages : un aliment à retirer, un budget, des
            petits-déjeuners salés. Le code vérifie ces réglages, puis recalcule la semaine et le ticket.
          </p>
          <p>
            L’IA n’écrit aucun chiffre. Les calories et les protéines viennent de la table Ciqual de l’ANSES, les coûts
            de prix au kilo. Si Gemini ne répond pas, des règles simples prennent le relais et la page le signale.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;
