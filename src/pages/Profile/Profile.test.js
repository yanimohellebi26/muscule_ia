import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Routage } from '../../App';
import { AppProvider, CLE_STOCKAGE } from '../../context/AppContext';

function rendreProfil() {
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={['/profil']}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
}

async function remplir(utilisateur, valeurs) {
  for (const [libelle, valeur] of Object.entries(valeurs)) {
    const champ = screen.getByLabelText(new RegExp(`^${libelle}$`, 'i'));
    await utilisateur.clear(champ);
    await utilisateur.type(champ, valeur);
  }
}

async function choisir(utilisateur, groupe, option) {
  const fieldset = screen.getByRole('group', { name: groupe });
  await utilisateur.click(within(fieldset).getByLabelText(option));
}

beforeEach(() => localStorage.clear());

test('le formulaire ne demande ni nom, ni e-mail, ni mot de passe', () => {
  rendreProfil();
  expect(screen.queryByLabelText(/nom/i)).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/e-mail|email/i)).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/mot de passe/i)).not.toBeInTheDocument();
});

test('envoyer un formulaire vide affiche un message sous chaque champ', async () => {
  const u = userEvent.setup();
  rendreProfil();
  await u.click(screen.getByRole('button', { name: /créer mon profil/i }));
  expect(screen.getByRole('alert')).toHaveTextContent('10 champs sont à corriger.');
  expect(screen.getByText('Indique un âge entre 16 et 80 ans.')).toBeInTheDocument();
  expect(screen.getByText('Indique un budget entre 15 et 150 € par semaine.')).toBeInTheDocument();
  expect(screen.getByText('Choisis entre 1 et 6 séances par semaine.')).toBeInTheDocument();
  expect(screen.getByLabelText(/^âge$/i)).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByLabelText(/^âge$/i)).toHaveFocus();
  expect(localStorage.getItem(CLE_STOCKAGE)).toBeNull();
});

test('une valeur hors bornes est signalée en quittant le champ, puis corrigée', async () => {
  const u = userEvent.setup();
  rendreProfil();
  const age = screen.getByLabelText(/^âge$/i);
  await u.type(age, '12');
  await u.tab();
  expect(screen.getByText('Indique un âge entre 16 et 80 ans.')).toBeInTheDocument();
  await u.clear(age);
  await u.type(age, '21');
  expect(screen.queryByText('Indique un âge entre 16 et 80 ans.')).not.toBeInTheDocument();
});

test('un profil valide est enregistré dans le navigateur et ouvre le tableau de bord', async () => {
  const u = userEvent.setup();
  rendreProfil();
  await remplir(u, {
    'Âge': '22',
    'Taille': '165',
    'Poids': '58',
    'Budget courses': '40',
    'Repas par jour': '3',
    'Séances par semaine': '4',
  });
  await choisir(u, 'Sexe', 'Femme');
  await choisir(u, 'Objectif', 'Maintien');
  await choisir(u, 'Niveau en musculation', 'Intermédiaire');
  await choisir(u, 'Matériel disponible', 'Salle de sport');
  await u.click(screen.getByLabelText('Lait et lactose'));
  await u.click(screen.getByRole('button', { name: /créer mon profil/i }));

  expect(await screen.findByRole('heading', { level: 1, name: /tableau de bord/i })).toBeInTheDocument();
  const sauve = JSON.parse(localStorage.getItem(CLE_STOCKAGE));
  expect(sauve.profil).toEqual({
    age: 22,
    sexe: 'femme',
    taille: 165,
    poids: 58,
    objectif: 'maintien',
    niveau: 'intermediaire',
    repas: 3,
    budget: 40,
    materiel: 'salle',
    seances: 4,
    allergies: ['lait'],
  });
});
