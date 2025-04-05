import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import heroImage from '../../assets/images/hero-image.png';
import mealPlanIcon from '../../assets/images/meal-plan-icon.webp';
import workoutIcon from '../../assets/images/workout-icon.webp';
import budgetIcon from '../../assets/images/budget-icon.webp';

function Home() {
  return (
    <div className="homepage">

      <header className="hero">
        <div className="hero-container">
          <div className="hero-text">
            <h1>Atteignez Vos Objectifs de Musculation<br />Sans Dépasser Votre Budget</h1>
            <p>Planifiez vos repas et entraînements de manière économique et efficace.</p>
            <div className="cta-buttons">
              <a href="#features" className="cta">Découvrir les Fonctionnalités</a>
            </div>
          </div>
          <div className="hero-img">
            <img src={heroImage} alt="Étudiants en entraînement" />
          </div>
        </div>
      </header>

      <div className="auth-section">
        <div className="auth-container">
          <input type="text" placeholder="Identifiant" className="auth-input" />
          <input type="password" placeholder="Mot de passe" className="auth-input" />
          <div className="auth-buttons">
            <Link to="/signup" className="btn btn-primary">S'inscrire</Link>
            <button className="btn btn-login">Se connecter</button>
          </div>
        </div>
      </div>

      <section id="features" className="features">
  <h2>Fonctionnalités IA</h2>
  <div className="feature-list">

    <div className="feature">
      <Link to="/meal-planning">
        <img src={mealPlanIcon} alt="Repas IA" />
      </Link>
      <h3>Repas Personnalisés</h3>
      <p>Menus adaptés à ton corps, ton budget et tes objectifs, générés par IA.</p>
    </div>

    <div className="feature">
      <Link to="/workouts">
        <img src={workoutIcon} alt="Entraînements IA" />
      </Link>
      <h3>Entraînements sur-mesure</h3>
      <p>Programmes évolutifs selon ton niveau, sans matériel coûteux.</p>
    </div>

    <div className="feature">
      <Link to="/budget-tracking">
        <img src={budgetIcon} alt="Budget IA" />
      </Link>
      <h3>Suivi Intelligent</h3>
      <p>Analyse et optimisation de tes dépenses muscu & nutrition.</p>
    </div>

  </div>
</section>

    </div>
  );
}

export default Home;
