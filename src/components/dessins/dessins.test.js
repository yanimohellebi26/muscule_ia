/* eslint-disable testing-library/no-container, testing-library/no-node-access --
   les dessins sont hors de l’arbre d’accessibilité : seul le DOM permet de les trouver. */
import { render } from '@testing-library/react';
import donneesAliments from '../../data/aliments.json';
import { RECETTES } from '../../lib/recettes';
import Plat, { platsDessines } from './Plat';
import Produit, { produitsDessines } from './Produit';

test('chaque recette et chaque aliment a son dessin', () => {
  expect(RECETTES.filter((r) => !platsDessines.includes(r.id)).map((r) => r.id)).toEqual([]);
  expect(donneesAliments.aliments.filter((a) => !produitsDessines.includes(a.id)).map((a) => a.id)).toEqual([]);
});

test('les dessins sont valides, cachés aux lecteurs d’écran et toujours identiques', () => {
  const tous = (
    <>
      {RECETTES.map((r) => (
        <Plat key={r.id} id={r.id} />
      ))}
      {donneesAliments.aliments.map((a) => (
        <Produit key={a.id} id={a.id} />
      ))}
    </>
  );
  const premier = render(tous).container.innerHTML;
  expect(premier).not.toMatch(/NaN|undefined|Infinity/);
  const { container } = render(tous);
  expect(container.innerHTML).toBe(premier);
  expect(container.querySelectorAll('svg:not([aria-hidden="true"])')).toHaveLength(0);
});
