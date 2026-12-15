// Captures d'écran de l'application en mode exemple (README et relecture visuelle).
// Usage : node e2e/captures.mjs [url] [dossier]   (par défaut http://localhost:5055 et docs/captures)
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:5055';
const dossier = process.argv[3] ?? 'docs/captures';
mkdirSync(dossier, { recursive: true });

const pages = [
  ['accueil', '/', false],
  ['tableau', '/tableau', true],
  ['repas', '/repas', true],
  ['recettes', '/recettes', true],
  ['courses', '/courses', true],
  ['seances', '/seances', true],
  ['suivi', '/suivi', true],
  ['profil', '/profil', true],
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
  await page.getByRole('button', { name: 'Voir un exemple' }).click();
  for (const [nom, chemin, exemple] of pages.slice(1)) {
    if (!exemple) continue;
    await page.getByRole('navigation').getByRole('link', { name: new RegExp('^' + nom.slice(0, 4), 'i') }).first().click().catch(async () => {
      await page.evaluate((c) => window.history.pushState({}, '', c), chemin);
    });
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${dossier}/${nom}${suffixe}.png`, fullPage: process.env.PLEINE_PAGE === '1' });
  }
  if (erreurs.length) console.log(`Erreurs console (${largeur}px) :`, erreurs);
  await contexte.close();
}
await navigateur.close();
console.log('captures dans', dossier);
