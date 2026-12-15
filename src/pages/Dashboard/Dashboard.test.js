import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Routage } from '../../App';
import { AppProvider, CLE_STOCKAGE } from '../../context/AppContext';

const profil = {
  age: 20,
  sexe: 'homme',
  taille: 178,
  poids: 72,
  objectif: 'prise',
  niveau: 'debutant',
  repas: 4,
  budget: 35,
  materiel: 'aucun',
  seances: 3,
  allergies: [],
};

function rendre(etat) {
  localStorage.setItem(CLE_STOCKAGE, JSON.stringify(etat));
  return render(
    <AppProvider>
      <MemoryRouter initialEntries={['/tableau']}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
}

beforeEach(() => localStorage.clear());

test('le tableau de bord affiche les cibles et le détail du calcul', () => {
  rendre({ profil });
  expect(screen.getByText(/^2\s?962$/, { selector: 'strong' })).toBeInTheDocument();
  expect(screen.getByText(/kcal par jour/)).toBeInTheDocument();
  expect(screen.getByText('130 g')).toBeInTheDocument();
  expect(screen.getByText('481 g')).toBeInTheDocument();
  expect(screen.getByText('58 g')).toBeInTheDocument();
  expect(screen.getByText(/Métabolisme de base/)).toBeInTheDocument();
  expect(screen.getByText(/1,550 \(activité modérée/)).toBeInTheDocument();
});

test('pour « Autre », la moyenne des formules est signalée', () => {
  rendre({ profil: { ...profil, sexe: 'autre' } });
  expect(screen.getByText(/moyenne des formules homme et femme\./)).toBeInTheDocument();
});

test('les cibles suivent la dernière pesée du suivi', () => {
  rendre({ profil, suivi: [{ semaine: '2026-11-30', poids: 75, depenses: 30 }] });
  // 75 kg : 3 014 kcal et 135 g de protéines (voir nutrition.test.js)
  expect(screen.getByText(/^3\s?014$/, { selector: 'strong' })).toBeInTheDocument();
  expect(screen.getByText('135 g')).toBeInTheDocument();
});
