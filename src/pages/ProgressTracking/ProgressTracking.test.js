import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Routage } from '../../App';
import { AppProvider, CLE_STOCKAGE } from '../../context/AppContext';
import { profilExemple } from '../../data/exemple';
import { graduations, tendancePoids, validerEntree } from '../../lib/suivi';
import { lundiDe } from '../../lib/dates';

function rendre(etat, chemin = '/suivi') {
  localStorage.setItem(CLE_STOCKAGE, JSON.stringify({ profil: profilExemple, ...etat }));
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[chemin]}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
}
const lu = () => JSON.parse(localStorage.getItem(CLE_STOCKAGE));

beforeEach(() => localStorage.clear());

test('saisir une semaine l’enregistre, trace les courbes et recalcule les cibles', async () => {
  const u = userEvent.setup();
  rendre({});
  expect(screen.getByText(/2\s962 kcal et 130 g/)).toBeInTheDocument();
  await u.type(screen.getByLabelText(/^Poids/), '75');
  await u.type(screen.getByLabelText(/^Dépenses/), '38,50');
  await u.click(screen.getByRole('button', { name: 'Enregistrer' }));
  expect(lu().suivi).toEqual([{ semaine: lundiDe(), poids: 75, depenses: 38.5, budget: 50 }]);
  expect(screen.getByText(/3\s014 kcal et 135 g/)).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Poids (kg)' })).toBeInTheDocument();
  expect(within(screen.getByRole('table')).getByText(/^[-−–]11,50 €$/)).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: /^Supprimer/ }));
  expect(lu().suivi).toEqual([]);
});

test('saisie vide ou hors bornes : message et rien d’enregistré', async () => {
  const u = userEvent.setup();
  rendre({});
  await u.click(screen.getByRole('button', { name: 'Enregistrer' }));
  expect(screen.getByText(/au moins le poids ou les dépenses/)).toBeInTheDocument();
  await u.type(screen.getByLabelText(/^Poids/), '12');
  await u.click(screen.getByRole('button', { name: 'Enregistrer' }));
  expect(screen.getByText(/entre 40 et 200 kg/)).toBeInTheDocument();
  expect(lu().suivi).toEqual([]);
});

test('changer le poids dans le profil compte comme une nouvelle pesée', async () => {
  const u = userEvent.setup();
  rendre({ suivi: [{ semaine: '2026-11-30', poids: 75, depenses: 30 }] }, '/profil');
  const champ = screen.getByLabelText('Poids');
  expect(champ).toHaveValue(75);
  await u.clear(champ);
  await u.type(champ, '72');
  await u.click(screen.getByRole('button', { name: /enregistrer les modifications/i }));
  expect(screen.getByText(/^2\s962$/, { selector: 'strong' })).toBeInTheDocument();
  expect(lu().suivi.map((e) => e.poids)).toEqual([75, 72]);
});

test('calculs du suivi', () => {
  expect(tendancePoids([{ semaine: '2026-11-02', poids: 70 }, { semaine: '2026-11-30', poids: 72 }])).toBeCloseTo(0.5);
  expect(tendancePoids([{ semaine: '2026-11-02', poids: 70 }])).toBeNull();
  expect(graduations(70.8, 72)).toEqual([70.5, 71, 71.5, 72]);
  expect(graduations(0, 36.2)).toEqual([0, 10, 20, 30, 40]);
  expect(graduations(70, 70)).toEqual([70, 70.5]);
  expect(validerEntree({ semaine: 's', poids: '', depenses: '0' }, 35).entree).toEqual({ semaine: 's', poids: null, depenses: 0, budget: 35 });
  expect(validerEntree({ semaine: 's', poids: 'abc', depenses: '' }, 35).entree).toBeNull();
});
