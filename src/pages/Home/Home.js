import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import photo from '../../assets/images/accueil-entrainement.webp';
import './Home.css';

const etapes = [
  {
    titre: 'Ton profil',
    texte: 'Âge, taille, poids, objectif, budget de la semaine, matériel et nombre de séances. Pas de compte, pas d’e-mail.',
  },
  {
    titre: 'Tes besoins',
    texte: 'Calories et macros calculées par la formule de Mifflin-St Jeor, avec le détail du calcul sous les yeux.',
  },
  {
    titre: 'Ta semaine',
    texte: 'Des repas d’étudiant calés sur ton budget, la liste de courses avec le vrai total en caisse et un programme adapté à ton matériel.',
  },
  {
    titre: 'Tes ajustements',
    texte: 'Écris « pas de poisson cette semaine » ou « je n’ai que 25 € » : le coach traduit ta demande, le planificateur recalcule.',
  },
];

function Home() {
  const { etat, envoyer } = useApp();
  const naviguer = useNavigate();

  const voirExemple = () => {
    envoyer({ type: 'exemple/charger' });
    naviguer('/tableau');
  };

  return (
    <div className="accueil">
      <section className="accueil-hero">
        <div className="accueil-texte">
          <h1>Manger assez pour progresser, avec un petit budget.</h1>
          <p className="accueil-chapo">
            NUTRI-MIND calcule tes besoins, compose une semaine de repas bon marché, sort la liste de
            courses et un programme de séances adapté à ton matériel.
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
            <button type="button" className="bouton bouton-second" onClick={voirExemple}>
              Voir un exemple
            </button>
          </div>
          <p className="note">Aucun compte : tes données restent dans ton navigateur.</p>
        </div>
        <div className="accueil-photo">
          <img src={photo} alt="Un étudiant fait des curls avec un haltère, une amie sourit derrière lui" width="1536" height="1024" />
        </div>
      </section>

      <section className="accueil-etapes" aria-labelledby="titre-etapes">
        <h2 id="titre-etapes">Comment ça marche</h2>
        <ol>
          {etapes.map((e) => (
            <li key={e.titre}>
              <h3>{e.titre}</h3>
              <p>{e.texte}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="accueil-ia" aria-labelledby="titre-ia">
        <h2 id="titre-ia">Où est l’IA, et où elle n’est pas</h2>
        <div className="grille-2">
          <div>
            <h3>Les chiffres viennent de formules et de la table Ciqual</h3>
            <p>
              Calories, protéines, coût d’un repas : tout est calculé à partir des valeurs
              nutritionnelles publiées par l’ANSES et de prix au kilo. Un modèle de langage ne
              produit jamais un de ces nombres.
            </p>
          </div>
          <div>
            <h3>Le modèle comprend ta demande, le code la vérifie</h3>
            <p>
              Gemini transforme une phrase libre en modifications structurées qui ne peuvent citer
              que des recettes et des aliments de la base. Le serveur rejette le reste, puis le
              planificateur recalcule la semaine. Quand le service IA est coupé, des règles simples
              prennent le relais, et l’écran le dit.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
