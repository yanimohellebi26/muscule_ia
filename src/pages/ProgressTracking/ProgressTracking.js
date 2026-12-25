import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import BesoinProfil from '../../components/common/BesoinProfil';
import Courbe from '../../components/specific/Courbe/Courbe';
import { budgetSemaine, useCibles } from '../../hooks/useDonnees';
import { ecartBudget, semainesRecentes, tendancePoids, validerEntree } from '../../lib/suivi';
import { dateCourte } from '../../lib/dates';
import { compte, decimal, entier, euros, eurosRonds } from '../../lib/format';
import { tr } from '../../i18n/langue';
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
    setMessage(tr(`Semaine du ${dateCourte(entree.semaine)} enregistrée.`, `Week of ${dateCourte(entree.semaine)} saved.`));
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
      <h2 id="titre-saisie">{tr('Noter une semaine', 'Log a week')}</h2>
      <div className="suivi-champs">
        <div className="suivi-champ">
          <label htmlFor="suivi-semaine">{tr('Semaine du', 'Week of')}</label>
          <select id="suivi-semaine" name="semaine" value={valeurs.semaine} onChange={changer}>
            {semaines.map((s, i) => (
              <option key={s} value={s}>
                {dateCourte(s)}
                {i === 0 ? tr(' (en cours)', ' (current)') : ''}
              </option>
            ))}
          </select>
        </div>
        {champ('poids', tr('Poids', 'Weight'), 'kg')}
        {champ('depenses', tr('Dépenses de courses', 'Grocery spending'), '€')}
        <button type="submit" className="bouton">
          {tr('Enregistrer', 'Save')}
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
  if (!etat.profil) return <BesoinProfil titre={tr('Suivi', 'Tracking')} />;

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
        <h1>{tr('Suivi', 'Tracking')}</h1>
        <p>
          {tr(
            `Ton poids et tes dépenses, semaine après semaine. Tes cibles suivent la dernière pesée : ${entier(cibles.calories)} kcal et ${entier(cibles.proteines)} g de protéines par jour pour ${kilos(cibles.poids)}.`,
            `Your weight and your spending, week after week. Your targets follow your latest weigh-in: ${entier(cibles.calories)} kcal and ${entier(cibles.proteines)} g of protein a day for ${kilos(cibles.poids)}.`
          )}
        </p>
      </div>

      <Formulaire />

      {etat.suivi.length === 0 ? (
        <p>
          {tr(
            'Rien pour l’instant : note une première semaine et les courbes apparaîtront ici.',
            'Nothing yet: log a first week and the charts will show up here.'
          )}
        </p>
      ) : (
        <>
          <div className="suivi-courbes">
            {pesees.length > 0 && (
              <div className="suivi-courbe">
                <Courbe titre={tr('Poids (kg)', 'Weight (kg)')} type="ligne" points={pesees} format={kilos} />
                {tendance !== null && (
                  <p className="note">
                    {tr('En moyenne', 'On average')} {signe(tendance)}
                    {decimal(Math.abs(tendance), 2)} kg{' '}
                    {tr('par semaine depuis la première pesée.', 'per week since the first weigh-in.')}
                  </p>
                )}
              </div>
            )}
            {depenses.length > 0 && (
              <div className="suivi-courbe">
                <Courbe
                  titre={tr('Dépenses de courses (€)', 'Grocery spending (€)')}
                  type="barres"
                  points={depenses}
                  format={euros}
                  reference={{ nom: 'Budget', valeur: budget, texte: eurosRonds(budget) }}
                />
                <p className="note">
                  {Math.abs(cumul) < 0.005
                    ? tr('Budget tenu au centime près.', 'Right on budget, to the cent.')
                    : tr(
                        `${euros(Math.abs(cumul))} ${cumul > 0 ? 'au-dessus' : 'en dessous'} du budget au total, sur ${compte(ecarts.length, 'semaine', 'semaines')}.`,
                        `${euros(Math.abs(cumul))} ${cumul > 0 ? 'over' : 'under'} budget in total, over ${compte(ecarts.length, 'week', 'weeks')}.`
                      )}
                </p>
              </div>
            )}
          </div>

          <h2>{tr('Toutes les semaines', 'All weeks')}</h2>
          <div className="suivi-tableau">
            <table className="chiffres">
              <thead>
                <tr>
                  <th scope="col">{tr('Semaine du', 'Week of')}</th>
                  <th scope="col">{tr('Poids', 'Weight')}</th>
                  <th scope="col">{tr('Dépenses', 'Spending')}</th>
                  <th scope="col">{tr('Écart au budget', 'Versus budget')}</th>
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
                      <td>{typeof e.poids === 'number' ? kilos(e.poids) : tr('non noté', 'not logged')}</td>
                      <td>{typeof e.depenses === 'number' ? euros(e.depenses) : tr('non noté', 'not logged')}</td>
                      <td className={ecart > 0.005 ? 'suivi-depasse' : undefined}>{ecart === null ? '' : `${signe(ecart)}${euros(Math.abs(ecart))}`}</td>
                      <td>
                        <button
                          type="button"
                          aria-label={tr(`Supprimer la semaine du ${dateCourte(e.semaine)}`, `Delete the week of ${dateCourte(e.semaine)}`)}
                          onClick={() => envoyer({ type: 'suivi/supprimer', semaine: e.semaine })}
                        >
                          {tr('Supprimer', 'Delete')}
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
