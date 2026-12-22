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
  expect(screen.getAllByRole('status')[0]).toHaveTextContent(/Budget trop bas pour 2\s962 kcal par jour/);
});

test('une demande au coach recalcule la semaine, sans service IA', async () => {
  global.fetch = jest.fn(async () => ({ ok: false, status: 503 }));
  const u = userEvent.setup();
  rendre({ profil: { ...profilExemple, budget: 45 } });
  await u.type(screen.getByLabelText(/que veux-tu changer/i), 'pas de poisson');
  await u.click(screen.getByRole('button', { name: 'Appliquer' }));
  expect(await screen.findByText(/règles simples, sans IA/)).toBeInTheDocument();
  expect(screen.getByText(/^Sans : Thon/)).toBeInTheDocument();
  for (const plat of [/pâtes au thon/i, /colin/i, /sardines/i]) {
    expect(screen.queryAllByText(plat, { selector: '.jour-plat' })).toHaveLength(0);
  }
  await u.click(screen.getByRole('button', { name: /annuler tous les ajustements/i }));
  expect(JSON.parse(localStorage.getItem(CLE_STOCKAGE)).coach.exclureAliments).toEqual([]);
});
