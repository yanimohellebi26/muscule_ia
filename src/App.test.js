import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

test('renders the home page headline and feature cards', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { level: 1, name: /objectifs de musculation/i })
  ).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /repas personnalisés/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /entraînements sur-mesure/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /suivi intelligent/i })).toBeInTheDocument();
});

test('the sign-up link opens the profile form', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('link', { name: /s'inscrire/i }));
  expect(
    await screen.findByRole('heading', { name: /créer un profil/i })
  ).toBeInTheDocument();
  expect(screen.getByPlaceholderText(/budget alimentation/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /créer mon profil/i })).toBeInTheDocument();
});
