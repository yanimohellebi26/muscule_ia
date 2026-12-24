import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Routage } from '../../App';
import { AppProvider, CLE_STOCKAGE } from '../../context/AppContext';
import { profilExemple } from '../../data/exemple';
import { listeDeCourses } from '../../lib/courses';
import { euros } from '../../lib/format';
import { calculerCibles } from '../../lib/nutrition';
import { planifier } from '../../lib/planificateur';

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
  expect(screen.getByText('Quantités mangées')).toBeInTheDocument();
  const lundi = screen.getByRole('region', { name: 'Lundi' });
  expect(within(lundi).getAllByText(/kcal, \d+ g de protéines/)).toHaveLength(4);
});

test('le ticket de caisse est affiché à côté du coût mangé, et le dépassement est chiffré', () => {
  rendre({ profil: { ...profilExemple, budget: 35 }, graine: 1 });
  const ticket = listeDeCourses(planifier({ cibles: calculerCibles(profilExemple), budget: 35, repas: 4, graine: 1 }));
  expect(screen.getByText('À payer en caisse')).toBeInTheDocument();
  expect(screen.getByText(euros(ticket.total).replace(/\s/g, ' '), { selector: '.semaine-resume .prix' })).toBeInTheDocument();
  expect(screen.getByText(/tu dépasses ton budget de/)).toHaveTextContent(euros(ticket.ecart).replace(/\s/g, ' '));
});

test('un ticket sous le budget est annoncé comme tel', () => {
  rendre({ profil: { ...profilExemple, budget: 90 }, graine: 1 });
  expect(screen.getByText(/tiennent dans ton budget : il reste/)).toBeInTheDocument();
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

test('un plat ouvre sa recette sous l’étagère, puis la referme en rendant le focus', async () => {
  const u = userEvent.setup();
  rendre({ profil: profilExemple, graine: 1 });
  const lundi = within(screen.getByRole('region', { name: 'Lundi' }));
  const plat = lundi.getByRole('button', { name: /dahl de lentilles/i });
  expect(plat).toHaveAttribute('aria-expanded', 'false');
  await u.click(plat);
  expect(plat).toHaveAttribute('aria-expanded', 'true');
  expect(lundi.getByRole('heading', { name: /^Ingrédients/ })).toBeInTheDocument();
  expect(lundi.getByText(/^Lentilles corail/)).toBeInTheDocument();
  await u.click(lundi.getByRole('button', { name: 'Fermer la recette' }));
  expect(lundi.queryByRole('heading', { name: /^Ingrédients/ })).not.toBeInTheDocument();
  expect(plat).toHaveFocus();
});
