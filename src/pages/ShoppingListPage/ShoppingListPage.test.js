/* eslint-disable testing-library/no-container, testing-library/no-node-access --
   les dessins sont hors de l’arbre d’accessibilité : seul le DOM permet de les trouver. */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Routage } from '../../App';
import { AppProvider, CLE_STOCKAGE } from '../../context/AppContext';
import { profilExemple } from '../../data/exemple';

function rendre(etat) {
  localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={['/courses']}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
}

beforeEach(() => localStorage.clear());

test('la liste est rangée par rayon avec un total comparé au budget', () => {
  rendre({ profil: profilExemple });
  expect(screen.getByRole('heading', { level: 2, name: 'Fruits et légumes' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 2, name: 'Épicerie' })).toBeInTheDocument();
  expect(screen.getByText('Total estimé')).toBeInTheDocument();
  expect(screen.getByText('Budget de la semaine')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /imprimer la liste/i })).toBeInTheDocument();
});

test('cocher un article le garde coché après rechargement', async () => {
  const u = userEvent.setup();
  const { unmount } = rendre({ profil: profilExemple });
  const cases = screen.getAllByRole('checkbox');
  await u.click(cases[0]);
  expect(cases[0]).toBeChecked();
  expect(screen.getByText(/^1 \/ \d+ articles dans le panier$/)).toBeInTheDocument();
  unmount();
  render(
    <AppProvider>
      <MemoryRouter initialEntries={['/courses']}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
  expect(screen.getAllByRole('checkbox')[0]).toBeChecked();
  await u.click(screen.getByRole('button', { name: /tout décocher/i }));
  expect(screen.getAllByRole('checkbox')[0]).not.toBeChecked();
});

test('un article touché en rayon est rayé sur le ticket et posé sur le tapis', async () => {
  const u = userEvent.setup();
  const { container } = rendre({ profil: profilExemple });
  await u.click(container.querySelector('.gondole label[title="Carottes"]'));
  expect(screen.getByRole('checkbox', { name: /carottes/i })).toBeChecked();
  await u.click(screen.getByRole('checkbox', { name: /bananes/i }));
  expect(container.querySelectorAll('.tapis-articles .photo-produit')).toHaveLength(2);
  expect(container.querySelector('.tapis-compte')).toHaveTextContent('2 sur 23 3,15 €');
  expect(screen.getAllByRole('checkbox')).toHaveLength(23);
});
