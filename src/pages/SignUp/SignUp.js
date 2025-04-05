import React from 'react';
import { Link } from 'react-router-dom';
import './SignUp.css';

function SignUp() {
  return (
    <div className="auth-section">
      <div className="auth-container">
        <h2>Créer un profil IA Muscu</h2>

        <input type="text" placeholder="Nom complet" className="auth-input" />
        <input type="email" placeholder="Email" className="auth-input" />
        <input type="password" placeholder="Mot de passe" className="auth-input" />
        
        <div className="auth-row">
          <input type="number" placeholder="Âge" className="auth-input" />
          <input type="number" placeholder="Taille (cm)" className="auth-input" />
          <input type="number" placeholder="Poids (kg)" className="auth-input" />
        </div>

        <select className="auth-input">
          <option value="">Sexe</option>
          <option value="homme">Homme</option>
          <option value="femme">Femme</option>
          <option value="autre">Autre</option>
        </select>

        <select className="auth-input">
          <option value="">Objectif</option>
          <option value="prise">Prise de masse</option>
          <option value="perte">Perte de poids</option>
          <option value="maintien">Maintien</option>
        </select>

        <select className="auth-input">
          <option value="">Niveau sportif</option>
          <option value="débutant">Débutant</option>
          <option value="intermédiaire">Intermédiaire</option>
          <option value="avancé">Avancé</option>
        </select>

        <input type="text" placeholder="Allergies ou restrictions (ex: gluten, lactose...)" className="auth-input" />
        
        <input type="number" placeholder="Nombre de repas par jour" className="auth-input" />
        <input type="number" placeholder="Budget alimentation / semaine (€)" className="auth-input" />

        <select className="auth-input">
          <option value="">Accès à du matériel ?</option>
          <option value="aucun">Aucun</option>
          <option value="maison">Matériel maison</option>
          <option value="salle">Salle de sport</option>
        </select>

        <input type="number" placeholder="Séances par semaine souhaitées" className="auth-input" />

        <div className="auth-buttons">
          <button className="btn btn-primary">Créer mon profil</button>
        </div>

        <p className="login-link">Déjà inscrit ? <Link to="/login">Se connecter</Link></p>
      </div>
    </div>
  );
}

export default SignUp;
