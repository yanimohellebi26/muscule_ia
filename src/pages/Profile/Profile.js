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
import { tr } from '../../i18n/langue';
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
          {tr('De', 'From')} {b.min} {tr('à', 'to')} {b.max}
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
        <h1>{tr('Mon profil', 'My profile')}</h1>
        <p>
          {tr(
            'Ces informations servent à calculer tes besoins et à composer ta semaine. Elles restent dans ton navigateur.',
            'This information is used to calculate your needs and plan your week. It stays in your browser.'
          )}
        </p>
      </div>

      {etat.demo && (
        <div className="info">
          <p>
            {tr(
              'Tu regardes l’exemple. Enregistrer ce formulaire remplace l’exemple par ton propre profil.',
              'You are viewing the example. Saving this form replaces it with your own profile.'
            )}
          </p>
        </div>
      )}

      <form onSubmit={enregistrer} noValidate className="profil-formulaire">
        {nbErreurs > 0 && (
          <div className="alerte" role="alert">
            <p>
              {nbErreurs === 1
                ? tr('Un champ est à corriger.', 'One field needs fixing.')
                : tr(`${nbErreurs} champs sont à corriger.`, `${nbErreurs} fields need fixing.`)}
            </p>
          </div>
        )}

        <section className="profil-groupe" aria-labelledby="g-corps">
          <h2 id="g-corps">{tr('Toi', 'You')}</h2>
          <div>
          <div className="profil-ligne">
            <ChampNombre nom="age" libelle={tr('Âge', 'Age')} unite={tr('ans', 'years')} pas="1" {...props} />
            <ChampNombre nom="taille" libelle={tr('Taille', 'Height')} unite="cm" {...props} />
            <ChampNombre nom="poids" libelle={tr('Poids', 'Weight')} unite="kg" {...props} />
          </div>
          <ChampChoix nom="sexe" legende={tr('Sexe', 'Sex')} {...props} />
          </div>
        </section>

        <section className="profil-groupe" aria-labelledby="g-objectif">
          <h2 id="g-objectif">{tr('Ton objectif', 'Your goal')}</h2>
          <div>
          <ChampChoix nom="objectif" legende={tr('Objectif', 'Goal')} {...props} />
          <ChampChoix nom="niveau" legende={tr('Niveau en musculation', 'Training level')} {...props} />
          </div>
        </section>

        <section className="profil-groupe" aria-labelledby="g-semaine">
          <h2 id="g-semaine">{tr('Ta semaine', 'Your week')}</h2>
          <div>
          <div className="profil-ligne">
            <ChampNombre nom="budget" libelle={tr('Budget courses', 'Grocery budget')} unite={tr('€ / semaine', '€ / week')} {...props} />
            <ChampNombre nom="repas" libelle={tr('Repas par jour', 'Meals per day')} pas="1" {...props} />
            <ChampNombre nom="seances" libelle={tr('Séances par semaine', 'Workouts per week')} pas="1" {...props} />
          </div>
          <ChampChoix nom="materiel" legende={tr('Matériel disponible', 'Available equipment')} {...props} />
          </div>
        </section>

        <section className="profil-groupe" aria-labelledby="g-allergies">
          <h2 id="g-allergies">{tr('À éviter', 'To avoid')}</h2>
          <div>
          <fieldset className="champ">
            <legend>{tr('Allergies et intolérances', 'Allergies and intolerances')}</legend>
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
            <p className="champ-aide">
              {tr(
                'Aucun repas de ta semaine ne contiendra un aliment coché. Ces huit familles sont les seules que l’application connaît (ni céleri, ni moutarde, ni crustacés, par exemple) et elle ignore les traces : lis toujours les étiquettes. Elle ne remplace pas un avis médical.',
                'No meal in your week will contain a ticked food. These eight groups are the only ones the app knows (not celery, mustard or shellfish, for example) and it ignores traces: always read the labels. It does not replace medical advice.'
              )}
            </p>
          </fieldset>
          </div>
        </section>

        <div className="boutons">
          <button type="submit" className="bouton">
            {profilPropre ? tr('Enregistrer les modifications', 'Save changes') : tr('Créer mon profil', 'Create my profile')}
          </button>
        </div>
      </form>

      {profilPropre && (
        <section className="profil-effacer">
          <h2>{tr('Effacer mes données', 'Delete my data')}</h2>
          <p className="note">{tr('Supprime ton profil, ton suivi et tes réglages de ce navigateur.', 'Removes your profile, your tracking and your settings from this browser.')}</p>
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
                {tr('Oui, tout effacer', 'Yes, delete everything')}
              </button>
              <button type="button" className="bouton bouton-discret" onClick={() => setConfirmerEffacement(false)}>
                {tr('Annuler', 'Cancel')}
              </button>
            </div>
          ) : (
            <button type="button" className="bouton bouton-second" onClick={() => setConfirmerEffacement(true)}>
              {tr('Effacer mes données', 'Delete my data')}
            </button>
          )}
        </section>
      )}
    </div>
  );
}

export default Profile;
