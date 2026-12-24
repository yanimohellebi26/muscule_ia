import { expect, test } from '@playwright/test';

const taille = (page) => page.evaluate(() => window.localStorage.length);
let erreurs = [];

test.beforeEach(({ page }) => {
  erreurs = [];
  page.on('pageerror', (e) => erreurs.push(String(e)));
  // Un 503 de /api/coach (pas de clé) est attendu : le navigateur le note en erreur de ressource.
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.location().url.includes('/api/coach')) erreurs.push(m.text());
  });
});

test.afterEach(() => expect(erreurs).toEqual([]));

async function sansDebordement(page) {
  // clientWidth et non innerWidth : sur mobile, innerWidth s'élargit avec le contenu et cache le débordement.
  const trop = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(trop).toBeLessThanOrEqual(0);
}

// Sur téléphone, Recettes, Tableau de bord et Profil s'ouvrent par le bouton Menu.
async function ouvrir(page, nom) {
  const menu = page.getByRole('navigation', { name: 'Navigation principale' });
  const lien = menu.getByRole('link', { name: nom, exact: true });
  if (!(await lien.isVisible())) await menu.getByRole('button', { name: 'Menu' }).click();
  await lien.click();
}

test('visiteur : toutes les pages de l’exemple, sans rien enregistrer', async ({ page }) => {
  await page.goto('/');
  await sansDebordement(page);
  await page.getByRole('button', { name: 'Voir un exemple' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeVisible();
  for (const [lien, titre] of [
    ['Repas', 'Repas de la semaine'],
    ['Recettes', /recettes/i],
    ['Courses', 'Liste de courses'],
    ['Séances', 'Séances'],
    ['Suivi', 'Suivi'],
    ['Profil', 'Mon profil'],
    ['Tableau de bord', 'Tableau de bord'],
  ]) {
    await ouvrir(page, lien);
    await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'Mode exemple' })).toBeVisible();
    await sansDebordement(page);
  }
  expect(await taille(page)).toBe(0);
  await page.getByRole('button', { name: 'Quitter l’exemple' }).click();
  await expect(page.getByRole('link', { name: 'Créer mon profil' })).toBeVisible();
  expect(await taille(page)).toBe(0);
});

test('visiteur : une demande au coach change la semaine', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Voir un exemple' }).click();
  await page.getByRole('link', { name: 'Repas', exact: true }).click();
  await page.getByLabel('Que veux-tu changer ?').fill('pas de poisson');
  await page.getByRole('button', { name: 'Appliquer' }).click();
  await expect(page.getByText(/^Sans : Thon/)).toBeVisible();
  await expect(page.locator('.jour-plat', { hasText: /thon|colin|sardines/i })).toHaveCount(0);
});

test('profil personnel : créé, conservé après rechargement', async ({ page }) => {
  await page.goto('/profil');
  for (const [champ, valeur] of [
    ['Âge', '22'],
    ['Taille', '168'],
    ['Poids', '60'],
    ['Budget courses', '45'],
    ['Repas par jour', '3'],
    ['Séances par semaine', '4'],
  ]) {
    await page.getByLabel(champ, { exact: true }).fill(valeur);
  }
  for (const choix of ['Femme', 'Maintien', 'Intermédiaire', 'Matériel maison']) {
    await page.getByText(choix, { exact: true }).click();
  }
  await page.getByRole('button', { name: 'Créer mon profil' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeVisible();
  await page.goto('/seances');
  await expect(page.getByText(/4 séances par semaine avec haltères/)).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Mode exemple' })).toHaveCount(0);
});
