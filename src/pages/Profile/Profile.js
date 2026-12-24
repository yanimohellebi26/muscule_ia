import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhotoProduit } from '../../components/common/Photo/Photo';
import { useApp } from '../../context/AppContext';
import { poidsActuel } from '../../hooks/useDonnees';
import {
  ALLERGENES,
  BORNES,
  CHOIX,
  profilVersValeurs,
  validerChamp,
  validerProfil,
  valeursVides,
} from '../../lib/profil';
import './Profile.css';

// Le dessin qui illustre chaque allergène.
const PRODUIT_ALLERGENE = {
  gluten: 'baguette',
  lait: 'lait',
  oeuf: 'oeufs',
  poisson: 'sardines',
  arachide: 'beurre_cacahuete',
  fruits_a_coque: 'noisettes',
  soja: 'sauce_soja',
  sesame: 'sesame',
};

function ChampNombre({ nom, libelle, unite, valeurs, erreurs, onChange, onBlur, refs, pas = 'any' }) {
  const b = BORNES[nom];
  const idErreur = `erreur-${nom}`;
  return (
    <div className={`champ champ-${nom}${erreurs[nom] ? ' champ-erreur' : ''}`}>
      <label htmlFor={`champ-${nom}`}>{libelle}</label>
      <div className="champ-saisie">
        <input
          id={`champ-${nom}`}
          name={nom}
          type="number"
          inputMode="decimal"
          min={b.min}
          max={b.max}
          step={pas}
          value={valeurs[nom]}
          onChange={onChange}
          onBlur={onBlur}
          ref={(el) => {
            refs.current[nom] = el;
          }}
          aria-invalid={Boolean(erreurs[nom])}
          aria-describedby={erreurs[nom] ? idErreur : `aide-${nom}`}
        />
        {unite && <span className="champ-unite">{unite}</span>}
      </div>
      {erreurs[nom] ? (
        <p className="champ-message" id={idErreur}>
          {erreurs[nom]}
        </p>
      ) : (
        <p className="champ-aide" id={`aide-${nom}`}>
          De {b.min} à {b.max}
        </p>
      )}
    </div>
  );
}

function ChampChoix({ nom, legende, valeurs, erreurs, onChange, refs }) {
  const idErreur = `erreur-${nom}`;
  return (
    <fieldset
      className={`champ choix${erreurs[nom] ? ' champ-erreur' : ''}`}
      aria-describedby={erreurs[nom] ? idErreur : undefined}
    >
      <legend>{legende}</legend>
      <div className="choix-options">
        {CHOIX[nom].map((c, i) => (
          <label key={c.id} className="choix-option">
            <input
              type="radio"
              name={nom}
              value={c.id}
              checked={valeurs[nom] === c.id}
              onChange={onChange}
              ref={
                i === 0
                  ? (el) => {
                      refs.current[nom] = el;
                    }
                  : undefined
              }
            />
            <span>{c.libelle}</span>
          </label>
        ))}
      </div>
      {erreurs[nom] && (
        <p className="champ-message" id={idErreur}>
          {erreurs[nom]}
        </p>
      )}
    </fieldset>
  );
}

function Profile() {
  const { etat, envoyer, effacerTout } = useApp();
  const naviguer = useNavigate();
  const profilPropre = etat.demo ? null : etat.profil;
  const [valeurs, setValeurs] = useState(() =>
    profilVersValeurs(profilPropre && { ...profilPropre, poids: poidsActuel(etat) })
  );
  const [erreurs, setErreurs] = useState({});
  const [confirmerEffacement, setConfirmerEffacement] = useState(false);
  const refs = useRef({});

  const changer = (e) => {
    const { name, value, type, checked } = e.target;
    let suivant;
    if (type === 'checkbox') {
      const liste = checked ? [...valeurs.allergies, value] : valeurs.allergies.filter((a) => a !== value);
      suivant = { ...valeurs, allergies: liste };
    } else {
      suivant = { ...valeurs, [name]: value };
    }
    setValeurs(suivant);
    // Une erreur déjà affichée disparaît dès que la saisie devient valide.
    if (erreurs[name]) {
      const message = validerChamp(name, suivant[name]);
      setErreurs((prec) => {
        const copie = { ...prec };
        if (message) copie[name] = message;
        else delete copie[name];
        return copie;
      });
    }
  };

  const quitterChamp = (e) => {
    const { name, value } = e.target;
    if (value === '') return;
    const message = validerChamp(name, value);
    setErreurs((prec) => {
      const copie = { ...prec };
      if (message) copie[name] = message;
      else delete copie[name];
      return copie;
    });
  };

  const enregistrer = (e) => {
    e.preventDefault();
    const { erreurs: trouvees, profil } = validerProfil(valeurs);
    setErreurs(trouvees);
    if (!profil) {
      const premier = Object.keys(valeursVides).find((n) => trouvees[n]);
      refs.current[premier]?.focus();
      return;
    }
    envoyer({ type: 'profil/enregistrer', profil });
    naviguer('/tableau');
  };

  const nbErreurs = Object.keys(erreurs).length;
  const props = { valeurs, erreurs, onChange: changer, onBlur: quitterChamp, refs };

  return (
    <div className="page profil">
      <div className="page-entete">
        <h1>Mon profil</h1>
        <p>Ces informations servent à calculer tes besoins et à composer ta semaine. Elles restent dans ton navigateur.</p>
      </div>

      {etat.demo && (
        <div className="info">
          <p>Tu regardes l’exemple. Enregistrer ce formulaire remplace l’exemple par ton propre profil.</p>
        </div>
      )}

      <form onSubmit={enregistrer} noValidate className="profil-formulaire">
        {nbErreurs > 0 && (
          <div className="alerte" role="alert">
            <p>
              {nbErreurs === 1 ? 'Un champ est à corriger.' : `${nbErreurs} champs sont à corriger.`}
            </p>
          </div>
        )}

        <section className="profil-groupe" aria-labelledby="g-corps">
          <h2 id="g-corps">Toi</h2>
          <div>
          <div className="profil-ligne">
            <ChampNombre nom="age" libelle="Âge" unite="ans" pas="1" {...props} />
            <ChampNombre nom="taille" libelle="Taille" unite="cm" {...props} />
            <ChampNombre nom="poids" libelle="Poids" unite="kg" {...props} />
          </div>
          <ChampChoix nom="sexe" legende="Sexe" {...props} />
          </div>
        </section>

        <section className="profil-groupe" aria-labelledby="g-objectif">
          <h2 id="g-objectif">Ton objectif</h2>
          <div>
          <ChampChoix nom="objectif" legende="Objectif" {...props} />
          <ChampChoix nom="niveau" legende="Niveau en musculation" {...props} />
          </div>
        </section>

        <section className="profil-groupe" aria-labelledby="g-semaine">
          <h2 id="g-semaine">Ta semaine</h2>
          <div>
          <div className="profil-ligne">
            <ChampNombre nom="budget" libelle="Budget courses" unite="€ / semaine" {...props} />
            <ChampNombre nom="repas" libelle="Repas par jour" pas="1" {...props} />
            <ChampNombre nom="seances" libelle="Séances par semaine" pas="1" {...props} />
          </div>
          <ChampChoix nom="materiel" legende="Matériel disponible" {...props} />
          </div>
        </section>

        <section className="profil-groupe" aria-labelledby="g-allergies">
          <h2 id="g-allergies">À éviter</h2>
          <div>
          <fieldset className="champ">
            <legend>Allergies et intolérances</legend>
            <div className="choix-options choix-allergenes">
              {ALLERGENES.map((a) => (
                <label key={a.id} className="choix-option">
                  <input
                    type="checkbox"
                    name="allergies"
                    value={a.id}
                    checked={valeurs.allergies.includes(a.id)}
                    onChange={changer}
                  />
                  <span>
                    <PhotoProduit id={PRODUIT_ALLERGENE[a.id]} />
                    {a.libelle}
                  </span>
                </label>
              ))}
            </div>
            <p className="champ-aide">Aucune recette contenant un aliment coché ne sera proposée.</p>
          </fieldset>
          </div>
        </section>

        <div className="boutons">
          <button type="submit" className="bouton">
            {profilPropre ? 'Enregistrer les modifications' : 'Créer mon profil'}
          </button>
        </div>
      </form>

      {profilPropre && (
        <section className="profil-effacer">
          <h2>Effacer mes données</h2>
          <p className="note">Supprime ton profil, ton suivi et tes réglages de ce navigateur.</p>
          {confirmerEffacement ? (
            <div className="boutons">
              <button
                type="button"
                className="bouton bouton-danger"
                onClick={() => {
                  effacerTout();
                  naviguer('/');
                }}
              >
                Oui, tout effacer
              </button>
              <button type="button" className="bouton bouton-discret" onClick={() => setConfirmerEffacement(false)}>
                Annuler
              </button>
            </div>
          ) : (
            <button type="button" className="bouton bouton-second" onClick={() => setConfirmerEffacement(true)}>
              Effacer mes données
            </button>
          )}
        </section>
      )}
    </div>
  );
}

export default Profile;
