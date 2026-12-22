import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App, { Routage } from './App';
import { AppProvider, CLE_STOCKAGE, reducteur, etatVide } from './context/AppContext';
import { profilExemple } from './data/exemple';

function rendreA(chemin) {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={[chemin]}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
}

beforeEach(() => localStorage.clear());

test("l'accueil propose deux boutons et plus aucun faux formulaire de connexion", () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: /sans dépasser ton budget/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /créer mon profil/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /voir un exemple/i })).toBeInTheDocument();
  expect(screen.queryByPlaceholderText(/mot de passe/i)).not.toBeInTheDocument();
  expect(screen.queryByPlaceholderText(/identifiant/i)).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /se connecter/i })).not.toBeInTheDocument();
});

test('« Créer mon profil » mène à la page profil', async () => {
  rendreA('/');
  await userEvent.click(screen.getByRole('link', { name: /créer mon profil/i }));
  expect(await screen.findByRole('heading', { level: 1, name: /mon profil/i })).toBeInTheDocument();
});

test.each([
  ['/tableau', /tableau de bord/i],
  ['/repas', /repas/i],
  ['/courses', /liste de courses/i],
  ['/seances', /séances/i],
  ['/suivi', /suivi/i],
])('la route %s existe et demande un profil quand il manque', (chemin, titre) => {
  rendreA(chemin);
  expect(screen.getByRole('heading', { level: 1, name: titre })).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /créer mon profil/i }).length).toBeGreaterThan(0);
});

test('une route inconnue et l’ancienne /signup redirigent', () => {
  rendreA('/signup');
  expect(screen.getByRole('heading', { level: 1, name: /mon profil/i })).toBeInTheDocument();
});

test('l’en-tête et le pied de page sont communs à toutes les pages', () => {
  rendreA('/recettes');
  expect(screen.getByRole('navigation', { name: /navigation principale/i })).toBeInTheDocument();
  expect(screen.getByText(/pas un avis de professionnel de santé/i)).toBeInTheDocument();
});

describe('état global', () => {
  test('enregistrer un profil depuis l’exemple repart d’un état propre', () => {
    const exemple = reducteur({ ...etatVide, demo: false }, { type: 'exemple/charger' });
    expect(exemple.demo).toBe(true);
    expect(exemple.suivi).toHaveLength(4);
    const etat = reducteur(exemple, { type: 'profil/enregistrer', profil: { age: 22 } });
    expect(etat.profil).toEqual({ age: 22 });
    expect(etat.demo).toBe(false);
    expect(etat.suivi).toEqual([]);
  });

  test('le profil déjà sauvegardé est relu au démarrage', () => {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify({ profil: { age: 30, poids: 80 } }));
    rendreA('/');
    expect(screen.getByRole('link', { name: /ouvrir mon tableau de bord/i })).toBeInTheDocument();
  });
});

describe('mode visiteur', () => {
  test('« Voir un exemple » affiche le bandeau et n’écrit rien dans le navigateur', async () => {
    rendreA('/');
    await userEvent.click(screen.getByRole('button', { name: /voir un exemple/i }));
    expect(screen.getByRole('heading', { level: 1, name: /tableau de bord/i })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: /mode exemple/i })).toBeInTheDocument();
    expect(localStorage).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: /quitter l’exemple/i }));
    expect(screen.getByRole('heading', { level: 1, name: /sans dépasser ton budget/i })).toBeInTheDocument();
    expect(screen.queryByRole('complementary', { name: /mode exemple/i })).not.toBeInTheDocument();
  });

  test('quitter l’exemple retrouve le profil déjà enregistré', async () => {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify({ profil: { ...profilExemple, age: 30 } }));
    rendreA('/');
    await userEvent.click(screen.getByRole('button', { name: /voir un exemple/i }));
    expect(JSON.parse(localStorage.getItem(CLE_STOCKAGE)).profil.age).toBe(30);
    await userEvent.click(screen.getByRole('button', { name: /quitter l’exemple/i }));
    expect(screen.getByRole('link', { name: /ouvrir mon tableau de bord/i })).toBeInTheDocument();
  });
});
