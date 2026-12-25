import fs from 'fs';
import path from 'path';
import { ALIMENTS } from './aliments';
import { LICENCES_AUTORISEES, PHOTOS_PLATS, PHOTOS_PRODUITS } from './photos';
import { RECETTES } from './recettes';

const PUBLIC = path.join(__dirname, '../../public');

function verifier(photo, poidsMax) {
  const fichier = path.join(PUBLIC, photo.fichier);
  expect(fs.existsSync(fichier)).toBe(true);
  expect(fs.statSync(fichier).size).toBeLessThanOrEqual(poidsMax);
  expect(photo.titre).toMatch(/\S/);
  expect(photo.auteur).toMatch(/\S/);
  expect(photo.auteur).not.toMatch(/[<>]/);
  expect(photo.licence).toMatch(LICENCES_AUTORISEES);
  if (photo.licence !== 'Domaine public') expect(photo.lienLicence).toMatch(/^https:\/\/creativecommons\.org\//);
  expect(photo.page).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
}

// Aucune photo libre trouvée ne montre ces plats : ils n'en ont pas, plutôt que celle d'un autre plat.
const SANS_PHOTO = ['colin_riz_brocoli', 'fromage_blanc_avoine', 'lentilles_oeufs', 'pates_epinards_oeuf', 'poulet_champignons', 'salade_riz_thon'];

test('chaque photo de plat existe, est légère, avec un crédit complet et une licence autorisée', () => {
  expect([...Object.keys(PHOTOS_PLATS), ...SANS_PHOTO].sort()).toEqual(RECETTES.map((r) => r.id).sort());
  for (const p of Object.values(PHOTOS_PLATS)) verifier(p, 62 * 1024);
});

test('une photo ne sert qu’à une seule recette', () => {
  const pages = Object.values(PHOTOS_PLATS).map((p) => p.page);
  expect(new Set(pages).size).toBe(pages.length);
});

// Deux aliments de la base n'ont pas de photo ; noisettes et sésame n'illustrent que le choix des allergies.
test('chaque photo de produit a le même crédit et montre un aliment de la base ou un allergène', () => {
  const attendus = ALIMENTS.map((a) => a.id).filter((id) => !['colin', 'legumes_couscous'].includes(id));
  expect(Object.keys(PHOTOS_PRODUITS).sort()).toEqual([...attendus, 'noisettes', 'sesame'].sort());
  for (const p of Object.values(PHOTOS_PRODUITS)) verifier(p, 20 * 1024);
});

test('les licences non commerciales ou sans modification sont refusées', () => {
  for (const l of ['CC BY-NC 2.0', 'CC BY-ND 4.0', 'CC BY-NC-SA 3.0', 'GFDL', 'Fair use']) expect(l).not.toMatch(LICENCES_AUTORISEES);
  for (const l of ['CC0', 'CC BY 2.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0 de']) expect(l).toMatch(LICENCES_AUTORISEES);
});
