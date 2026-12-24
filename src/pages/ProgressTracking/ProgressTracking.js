import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import Courbe from '../../components/specific/Courbe/Courbe';
import { budgetSemaine, useCibles } from '../../hooks/useDonnees';
import { ecartBudget, semainesRecentes, tendancePoids, validerEntree } from '../../lib/suivi';
import { dateCourte } from '../../lib/dates';
import { decimal, entier, euros } from '../../lib/format';
import './ProgressTracking.css';

const kilos = (x) => `${decimal(x)}\u00a0kg`;
const signe = (x) => (x > 0 ? '+' : x < 0 ? '−' : '');
const enSaisie = (x) => (typeof x === 'number' ? String(x) : '');

function Formulaire() {
  const { etat, envoyer } = useApp();
  const semaines = semainesRecentes();
  const valeursDe = (semaine) => {
    const e = etat.suivi.find((x) => x.semaine === semaine);
    return { semaine, poids: enSaisie(e?.poids), depenses: enSaisie(e?.depenses) };
  };
  const [valeurs, setValeurs] = useState(() => valeursDe(semaines[0]));
  const [erreurs, setErreurs] = useState({});
  const [message, setMessage] = useState('');

  const changer = (e) => {
    const { name, value } = e.target;
    setMessage('');
    setErreurs({});
    setValeurs(name === 'semaine' ? valeursDe(value) : { ...valeurs, [name]: value });
  };

  const enregistrer = (e) => {
    e.preventDefault();
    const { erreurs: trouvees, entree } = validerEntree(valeurs, budgetSemaine(etat));
    setErreurs(trouvees);
    if (!entree) return;
    envoyer({ type: 'suivi/ajouter', entree });
    setMessage(`Semaine du ${dateCourte(entree.semaine)} enregistrée.`);
  };

  const champ = (nom, libelle, unite) => (
    <div className="suivi-champ">
      <label htmlFor={`suivi-${nom}`}>
        {libelle} <span className="note">({unite})</span>
      </label>
      <input
        id={`suivi-${nom}`}
        name={nom}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={valeurs[nom]}
        onChange={changer}
        aria-invalid={Boolean(erreurs[nom])}
        aria-describedby={erreurs[nom] ? `suivi-erreur-${nom}` : undefined}
      />
      {erreurs[nom] && (
        <p id={`suivi-erreur-${nom}`} className="suivi-erreur">
          {erreurs[nom]}
        </p>
      )}
    </div>
  );

  return (
    <form className="suivi-formulaire" onSubmit={enregistrer} noValidate aria-labelledby="titre-saisie">
      <h2 id="titre-saisie">Noter une semaine</h2>
      <div className="suivi-champs">
        <div className="suivi-champ">
          <label htmlFor="suivi-semaine">Semaine du</label>
          <select id="suivi-semaine" name="semaine" value={valeurs.semaine} onChange={changer}>
            {semaines.map((s, i) => (
              <option key={s} value={s}>
                {dateCourte(s)}
                {i === 0 ? ' (en cours)' : ''}
              </option>
            ))}
          </select>
        </div>
        {champ('poids', 'Poids', 'kg')}
        {champ('depenses', 'Dépenses de courses', '€')}
        <button type="submit" className="bouton">
          Enregistrer
        </button>
      </div>
      <p role="status" className="note">
        {message}
      </p>
    </form>
  );
}

function ProgressTracking() {
  const { etat, envoyer } = useApp();
  const cibles = useCibles();
  if (!etat.profil) return <BesoinProfil titre="Suivi" />;

  const budget = budgetSemaine(etat);
  const serie = (cle) =>
    etat.suivi
      .filter((e) => typeof e[cle] === 'number')
      .slice(-12)
      .map((e) => ({ semaine: e.semaine, valeur: e[cle] }));
  const pesees = serie('poids');
  const depenses = serie('depenses');
  const tendance = tendancePoids(etat.suivi);
  const ecarts = etat.suivi.map((e) => ecartBudget(e, budget)).filter((x) => x !== null);
  const cumul = ecarts.reduce((s, x) => s + x, 0);

  return (
    <div className="page suivi">
      <div className="page-entete">
        <h1>Suivi</h1>
        <p>
          Ton poids et tes dépenses, semaine après semaine. Tes cibles suivent la dernière pesée :{' '}
          {entier(cibles.calories)} kcal et {entier(cibles.proteines)} g de protéines par jour pour{' '}
          {kilos(cibles.poids)}.
        </p>
      </div>

      <Formulaire />

      {etat.suivi.length === 0 ? (
        <p>Rien pour l’instant : note une première semaine et les courbes apparaîtront ici.</p>
      ) : (
        <>
          <div className="suivi-courbes">
            {pesees.length > 0 && (
              <div className="suivi-courbe">
                <Courbe titre="Poids (kg)" type="ligne" points={pesees} format={kilos} />
                {tendance !== null && (
                  <p className="note">
                    En moyenne {signe(tendance)}
                    {decimal(Math.abs(tendance), 2)} kg par semaine depuis la première pesée.
                  </p>
                )}
              </div>
            )}
            {depenses.length > 0 && (
              <div className="suivi-courbe">
                <Courbe
                  titre="Dépenses de courses (€)"
                  type="barres"
                  points={depenses}
                  format={euros}
                  reference={{ nom: 'Budget', valeur: budget, texte: `${decimal(budget, 2)} €` }}
                />
                <p className="note">
                  {Math.abs(cumul) < 0.005
                    ? 'Budget tenu au centime près.'
                    : `${euros(Math.abs(cumul))} ${cumul > 0 ? 'au-dessus' : 'en dessous'} du budget au total, sur ${ecarts.length} semaine${ecarts.length > 1 ? 's' : ''}.`}
                </p>
              </div>
            )}
          </div>

          <h2>Toutes les semaines</h2>
          <div className="suivi-tableau">
            <table className="chiffres">
              <thead>
                <tr>
                  <th scope="col">Semaine du</th>
                  <th scope="col">Poids</th>
                  <th scope="col">Dépenses</th>
                  <th scope="col">Écart au budget</th>
                  <th scope="col">
                    <span className="visuellement-cache">Action</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...etat.suivi].reverse().map((e) => {
                  const ecart = ecartBudget(e, budget);
                  return (
                    <tr key={e.semaine}>
                      <th scope="row">{dateCourte(e.semaine)}</th>
                      <td>{typeof e.poids === 'number' ? kilos(e.poids) : 'non noté'}</td>
                      <td>{typeof e.depenses === 'number' ? euros(e.depenses) : 'non noté'}</td>
                      <td className={ecart > 0.005 ? 'suivi-depasse' : undefined}>{ecart === null ? '' : `${signe(ecart)}${euros(Math.abs(ecart))}`}</td>
                      <td>
                        <button
                          type="button"
                          aria-label={`Supprimer la semaine du ${dateCourte(e.semaine)}`}
                          onClick={() => envoyer({ type: 'suivi/supprimer', semaine: e.semaine })}
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default ProgressTracking;
