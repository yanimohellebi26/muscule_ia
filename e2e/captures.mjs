// Captures d'écran de l'application en mode exemple (README et relecture visuelle).
// Avant : npm run build, puis node e2e/serveur.mjs 5055
// Usage : node e2e/captures.mjs [url] [dossier]   (par défaut http://localhost:5055 et docs/captures)
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:5055';
const dossier = process.argv[3] ?? 'docs/captures';
mkdirSync(dossier, { recursive: true });

const pages = [
  ['tableau', 'Tableau de bord'],
  ['repas', 'Repas'],
  ['recettes', 'Recettes'],
  ['courses', 'Courses'],
  ['seances', 'Séances'],
  ['suivi', 'Suivi'],
  ['profil', 'Profil'],
];

const navigateur = await chromium.launch({ channel: 'chrome', headless: true });
for (const [largeur, hauteur, suffixe] of [
  [1280, 860, ''],
  [390, 844, '-mobile'],
]) {
  const contexte = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, locale: 'fr-FR' });
  const page = await contexte.newPage();
  const erreurs = [];
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  page.on('pageerror', (e) => erreurs.push(String(e)));
  await page.goto(base + '/');
  await page.screenshot({ path: `${dossier}/accueil${suffixe}.png` });
  await page.locator('.accueil-section').first().screenshot({ path: `${dossier}/semaine${suffixe}.png` });
  await page.getByRole('button', { name: 'Voir un exemple' }).click();
  for (const [nom, lien] of pages) {
    const cible = page.getByRole('navigation').getByRole('link', { name: lien, exact: true });
    if (!(await cible.isVisible())) await page.getByRole('button', { name: 'Menu' }).click();
    await cible.click();
    if (nom === 'courses') for (const i of [0, 1, 3]) await page.getByRole('checkbox').nth(i).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${dossier}/${nom}${suffixe}.png`, fullPage: process.env.PLEINE_PAGE === '1' });
  }
  if (erreurs.length) console.log(`Erreurs console (${largeur}px) :`, erreurs);
  await contexte.close();
}
await navigateur.close();
console.log('captures dans', dossier);
