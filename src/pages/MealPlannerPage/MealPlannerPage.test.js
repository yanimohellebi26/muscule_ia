import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Routage } from '../../App';
import { AppProvider, CLE_STOCKAGE } from '../../context/AppContext';
import { profilExemple } from '../../data/exemple';

function rendre(etat) {
  localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={['/repas']}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
}

beforeEach(() => localStorage.clear());

test('la semaine affiche sept jours et un résumé chiffré', () => {
  rendre({ profil: profilExemple });
  for (const j of ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']) {
    expect(screen.getByRole('heading', { level: 2, name: j })).toBeInTheDocument();
  }
  expect(screen.getByText('Coût estimé de la semaine')).toBeInTheDocument();
  const lundi = screen.getByRole('region', { name: 'Lundi' });
  expect(within(lundi).getAllByText(/kcal, \d+ g P/)).toHaveLength(4);
});

test('« Proposer une autre semaine » change la graine et la sauvegarde', async () => {
  const u = userEvent.setup();
  rendre({ profil: profilExemple, graine: 1 });
  await u.click(screen.getByRole('button', { name: /proposer une autre semaine/i }));
  expect(JSON.parse(localStorage.getItem(CLE_STOCKAGE)).graine).toBe(2);
});

test('un budget impossible est expliqué à l’écran', () => {
  rendre({ profil: { ...profilExemple, budget: 15 } });
  expect(screen.getByRole('status')).toHaveTextContent(/Budget trop bas pour 2\s962 kcal par jour/);
});
