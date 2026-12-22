import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Routage } from '../../App';
import { AppProvider, CLE_STOCKAGE } from '../../context/AppContext';
import { profilExemple } from '../../data/exemple';

beforeEach(() => localStorage.clear());

test('le programme suit le profil et la semaine choisie', async () => {
  localStorage.setItem(CLE_STOCKAGE, JSON.stringify({ profil: profilExemple }));
  render(
    <AppProvider>
      <MemoryRouter initialEntries={['/seances']}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
  expect(screen.getByRole('heading', { level: 2, name: 'Lundi : Corps entier A' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: 'Vendredi : Corps entier C' })).toBeInTheDocument();
  expect(screen.getAllByText('3 × 10 à 12').length).toBeGreaterThan(0);
  await userEvent.click(screen.getByRole('button', { name: 'Semaine 4' }));
  expect(screen.getByText(/Semaine allégée/)).toBeInTheDocument();
  expect(screen.getAllByText('2 × 10 à 12').length).toBeGreaterThan(0);
});
