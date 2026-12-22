import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Routage } from '../../App';
import { AppProvider } from '../../context/AppContext';
import { RECETTES } from '../../lib/recettes';

function rendre() {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={['/recettes']}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
}

test('la bibliothèque liste toutes les recettes sans profil', () => {
  rendre();
  expect(screen.getByText(`${RECETTES.length} recettes`)).toBeInTheDocument();
  expect(screen.getByText('Dahl de lentilles corail et riz')).toBeInTheDocument();
});

test('les filtres réduisent la liste et se désactivent', async () => {
  const u = userEvent.setup();
  rendre();
  const veg = screen.getByRole('button', { name: 'Végétarien' });
  await u.click(veg);
  expect(veg).toHaveAttribute('aria-pressed', 'true');
  expect(screen.queryByText('Pâtes au thon et à la tomate')).not.toBeInTheDocument();
  expect(screen.getByText('Chili sin carne')).toBeInTheDocument();
  await u.click(screen.getByRole('button', { name: 'Sans lactose' }));
  expect(screen.queryByText('Pâtes aux épinards et œuf')).not.toBeInTheDocument();
  await u.click(veg);
  await u.click(screen.getByRole('button', { name: 'Sans lactose' }));
  expect(screen.getByText(`${RECETTES.length} recettes`)).toBeInTheDocument();
});

test('la recherche porte aussi sur les ingrédients', async () => {
  const u = userEvent.setup();
  rendre();
  await u.type(screen.getByLabelText(/chercher un plat/i), 'sardine');
  expect(screen.getByText('1 recette')).toBeInTheDocument();
  expect(screen.getByText('Sardines, pommes de terre et haricots verts')).toBeInTheDocument();
});
