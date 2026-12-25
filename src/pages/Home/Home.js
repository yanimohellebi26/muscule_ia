import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ResumeSemaine, SEMAINES, TicketEtBudget } from '../../components/specific/Budget/Budget';
import Rayonnage from '../../components/specific/Rayonnage/Rayonnage';
import Ticket from '../../components/specific/Ticket/Ticket';
import { creerEtatExemple } from '../../data/exemple';
import { optionsPlan, semainePour, useListe } from '../../hooks/useDonnees';
import { achatsSuccessifs } from '../../lib/courses';
import { calculerCibles } from '../../lib/nutrition';
import { eurosRonds } from '../../lib/format';
import { tr } from '../../i18n/langue';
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
          alt={tr(
            'Assis sur un banc de musculation, un étudiant mange du riz, des pois chiches, du brocoli et un œuf dans une boîte',
            'Sitting on a weight bench, a student eats rice, chickpeas, broccoli and an egg from a lunch box'
          )}
          width="1800"
          height="1195"
        />
        <div className="accueil-texte">
          <h1>{tr('Manger assez pour progresser, avec un petit budget.', 'Eat enough to get stronger, on a small budget.')}</h1>
          <p>
            {tr(
              'Donne ton poids, ton objectif et ton budget. Tu reçois une semaine de repas chiffrée, la liste de courses et des séances adaptées à ton matériel.',
              'Enter your weight, your goal and your budget. You get a week of meals with prices, the grocery list, and workouts that fit your equipment.'
            )}
          </p>
          <div className="boutons">
            {etat.profil && !etat.demo ? (
              <Link to="/tableau" className="bouton">
                {tr('Ouvrir mon tableau de bord', 'Open my dashboard')}
              </Link>
            ) : (
              <Link to="/profil" className="bouton">
                {tr('Créer mon profil', 'Create my profile')}
              </Link>
            )}
            <button type="button" className="bouton bouton-second" onClick={() => ouvrirExemple('/tableau')}>
              {tr('Voir un exemple', 'See an example')}
            </button>
          </div>
          <p className="accueil-donnees">{tr(
              'Sans compte : ton profil reste dans ton navigateur.',
              'No account: your profile stays in your browser.'
            )}</p>
        </div>
      </section>

      <section className="accueil-section" aria-labelledby="titre-semaine">
        <div className="accueil-intro">
          <h2 id="titre-semaine">{tr('Une semaine de repas avec', 'A week of meals on')} {eurosRonds(profil.budget)}</h2>
          <p>
            {tr(
              `Pour un étudiant de ${profil.poids} kg en prise de masse, ${profil.repas} repas par jour. L’étiquette donne le prix de ce qu’il mange et les protéines du plat.`,
              `For a ${profil.poids} kg student building muscle, ${profil.repas} meals a day. Each tag shows the price of what he eats and the protein in the dish.`
            )}
          </p>
        </div>
        <Rayonnage plan={plan} />
        <button type="button" className="bouton accueil-ouvrir" onClick={() => ouvrirExemple('/repas')}>
          {tr('Ouvrir cette semaine', 'Open this week')}
        </button>
      </section>

      <section className="accueil-section accueil-courses" aria-labelledby="titre-courses">
        <div className="accueil-courses-texte">
          <h2 id="titre-courses">{tr('Le ticket avant de passer en caisse', 'The receipt before the checkout')}</h2>
          <ResumeSemaine plan={plan} achats={achats} />
          <TicketEtBudget plan={plan} achats={achats} />
          <p>{tr('Au magasin, raye chaque article mis au panier. Essaie sur ce ticket.', 'In the store, cross off each item you put in the basket. Try it on this receipt.')}</p>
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
        <h2 id="titre-ia">{tr('« Pas de poisson cette semaine »', '“No fish this week”')}</h2>
        <div>
          <p>
            {tr(
              'Écris ce que tu veux changer. Gemini traduit ta phrase en réglages : un aliment à retirer, un budget, des petits-déjeuners salés. Le code vérifie ces réglages, puis recalcule la semaine et le ticket. Une allergie se coche dans le profil.',
              'Type what you want to change. Gemini turns your sentence into settings: a food to remove, a budget, savory breakfasts. The code checks those settings, then recalculates the week and the receipt. Allergies are ticked in the profile.'
            )}
          </p>
          <p>
            {tr(
              'L’IA n’écrit aucun chiffre. Les calories et les protéines viennent de la table Ciqual de l’ANSES, les coûts de prix au kilo. Si Gemini ne répond pas, des règles simples prennent le relais et la page le signale.',
              'The AI writes no numbers. Calories and protein come from the Ciqual table by ANSES, the French food safety agency, and costs from prices per kilo in France. If Gemini doesn’t answer, simple rules take over and the page says so.'
            )}
          </p>
        </div>
      </section>
    </div>
  );
}

export default Home;
