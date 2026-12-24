import fs from 'fs';
import path from 'path';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Routage } from '../../App';
import { AppProvider } from '../../context/AppContext';
import { APPAREILS, TOUS_LES_EXERCICES, chercherExercices, photoDe } from '../../lib/exercices';
import { GROUPES } from '../../lib/seances';

const existe = (f) => fs.existsSync(path.join(process.cwd(), 'public', f));

test('chaque exercice a ses photos, un muscle principal, une consigne et un matériel connus', () => {
  expect(new Set(TOUS_LES_EXERCICES.map((e) => e.id)).size).toBe(TOUS_LES_EXERCICES.length);
  for (const e of TOUS_LES_EXERCICES) {
    const { sens } = photoDe(e.id);
    const attendues = sens === 'u' ? [0] : [0, 1];
    expect(attendues.filter((i) => !existe(`exercices/${e.id}-${i}.webp`))).toEqual([]);
    expect(e.groupes.length).toBeGreaterThan(0);
    expect([...e.groupes, ...e.secondaires].filter((g) => !GROUPES[g])).toEqual([]);
    expect(e.consigne).toMatch(/\.$/);
    expect(APPAREILS[e.appareil]).toBeDefined();
  }
});

test('la recherche ignore les accents et place le muscle principal en premier', () => {
  expect(chercherExercices({ texte: 'developpe couche' }).length).toBeGreaterThan(3);
  const triceps = chercherExercices({ muscle: 'triceps' });
  const premierAppui = triceps.findIndex((e) => !e.groupes.includes('triceps'));
  expect(premierAppui).toBeGreaterThan(0);
  expect(triceps.slice(premierAppui).some((e) => e.groupes.includes('triceps'))).toBe(false);
});

test('choisir un muscle et un matériel réduit la liste', async () => {
  const u = userEvent.setup();
  render(
    <AppProvider>
      <MemoryRouter initialEntries={['/exercices']}>
        <Routage />
      </MemoryRouter>
    </AppProvider>
  );
  expect(screen.getByText(`${TOUS_LES_EXERCICES.length} exercices`)).toBeInTheDocument();
  await u.click(within(screen.getByRole('group', { name: 'Muscle' })).getByRole('button', { name: 'Biceps' }));
  await u.selectOptions(screen.getByLabelText('Matériel'), 'barre');
  const attendus = chercherExercices({ muscle: 'biceps', appareil: 'barre' });
  expect(screen.getByText(`${attendus.length} exercices`)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: attendus[0].nom })).toBeInTheDocument();
});
