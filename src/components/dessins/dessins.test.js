/* eslint-disable testing-library/no-container, testing-library/no-node-access --
   les dessins sont hors de l’arbre d’accessibilité : seul le DOM permet de les trouver. */
import { render } from '@testing-library/react';
import { EXERCICES } from '../../lib/seances';
import Mouvement from './Mouvement';
import { CORPS, POSES, squelette } from './poses';

const ecart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

test('chaque exercice a son dessin', () => {
  expect(EXERCICES.filter((e) => !POSES[e.id]).map((e) => e.id)).toEqual([]);
});

test('les dessins sont valides, cachés aux lecteurs d’écran et toujours identiques', () => {
  const tous = (
    <>
      {EXERCICES.map((e) => (
        <Mouvement key={e.id} exercice={e.id} muscles={e.groupes} />
      ))}
    </>
  );
  const premier = render(tous).container.innerHTML;
  expect(premier).not.toMatch(/NaN|undefined|Infinity/);
  const { container } = render(tous);
  expect(container.innerHTML).toBe(premier);
  expect(container.querySelectorAll('svg:not([aria-hidden="true"])')).toHaveLength(0);
});

test('les membres gardent leur longueur dans toutes les positions', () => {
  for (const { poses = [] } of Object.values(POSES)) {
    for (const s of poses.map(squelette)) {
      expect(ecart(s.e, s.bras.milieu)).toBeCloseTo(CORPS.bras, 3);
      expect(ecart(s.bras.milieu, s.bras.bout)).toBeCloseTo(CORPS.avantBras, 3);
      expect(ecart(s.h, s.jambe.milieu)).toBeCloseTo(CORPS.cuisse, 3);
      expect(ecart(s.jambe.milieu, s.jambe.bout)).toBeCloseTo(CORPS.jambe, 3);
    }
  }
});
