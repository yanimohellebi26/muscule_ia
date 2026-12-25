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
  const menu = page.getByRole('navigation', { name: /Navigation principale|Main navigation/ });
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

test.describe('navigateur en anglais', () => {
  test.use({ locale: 'en-US' });

  test('toutes les pages en anglais, une demande en anglais, puis le français gardé en mémoire', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.getByRole('button', { name: 'See an example' }).click();
    for (const [lien, titre] of [
      ['Recipes', 'Recipes'],
      ['Groceries', 'Grocery list'],
      ['Workouts', 'Workouts'],
      ['Exercises', 'Exercises'],
      ['Tracking', 'Tracking'],
      ['Profile', 'My profile'],
      ['Dashboard', 'Dashboard'],
      ['Meals', 'Meals of the week'],
    ]) {
      await ouvrir(page, lien);
      await expect(page.getByRole('heading', { level: 1, name: titre })).toBeVisible();
      // Un texte français oublié se trahit presque toujours par un accent. « Français » est le bouton de langue.
      const texte = (await page.locator('body').innerText()).replace(/Citation|Français/g, '');
      expect(texte.match(/.{0,30}[àâçèêëîïôùûœ].{0,30}/gi) ?? []).toEqual([]);
      await sansDebordement(page);
    }
    // La semaine de l'exemple contient du poisson : la demande change vraiment quelque chose.
    await expect(page.locator('.jour-plat', { hasText: /tuna/i })).not.toHaveCount(0);
    await expect(page.getByText('Tick allergies in your profile.')).toBeVisible();
    await page.getByLabel('What do you want to change?').fill('no fish this week');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByText(/^Without: Canned tuna/)).toBeVisible();
    await expect(page.locator('.jour-plat', { hasText: /tuna|pollock|sardines/i })).toHaveCount(0);

    await page.getByRole('button', { name: 'Français' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Repas de la semaine' })).toBeVisible();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  });

  test('une allergie cochée reste hors de la semaine, et le lien du coach mène aux cases', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'See an example' }).click();
    await ouvrir(page, 'Meals');
    await page.getByRole('link', { name: 'Tick my allergies' }).click();
    await expect(page.getByText('Fish', { exact: true })).toBeInViewport();
    await page.getByText('Fish', { exact: true }).click();
    for (const [champ, valeur] of [['Age', '20'], ['Height', '178'], ['Weight', '72'], ['Grocery budget', '50'], ['Meals per day', '4'], ['Workouts per week', '3']]) {
      await page.getByLabel(champ, { exact: true }).fill(valeur);
    }
    for (const choix of ['Male', 'Build muscle', 'Beginner', 'None']) await page.getByText(choix, { exact: true }).click();
    await page.getByRole('button', { name: 'Create my profile' }).click();
    await ouvrir(page, 'Meals');
    await expect(page.getByText('Ticked right now: fish.')).toBeVisible();
    await expect(page.locator('.jour-plat', { hasText: /tuna|pollock|sardines/i })).toHaveCount(0);
  });
});

test('en-têtes de sécurité', async ({ request }) => {
  const entetes = (await request.get('/')).headers();
  expect(entetes['content-security-policy']).toContain("default-src 'self'");
  expect(entetes['x-frame-options']).toBe('DENY');
  expect(entetes['x-content-type-options']).toBe('nosniff');
});

test('service du coach : une demande invalide reçoit 400', async ({ request }) => {
  const illisible = await request.post('/api/coach', { headers: { 'content-type': 'application/json' }, data: Buffer.from('{') });
  expect([400, 503]).toContain(illisible.status()); // 503 : pas de clé sur le serveur local
});
