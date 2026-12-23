const { defineConfig, devices } = require('@playwright/test');

// URL=https://... teste un site déjà en ligne ; sinon build/ est servi en local.
const enLigne = process.env.URL;

module.exports = defineConfig({
  testDir: './e2e',
  testMatch: '*.spec.mjs',
  workers: 2,
  use: { baseURL: enLigne || 'http://127.0.0.1:5055', channel: 'chrome', locale: 'fr-FR' },
  webServer: enLigne ? undefined : { command: 'node e2e/serveur.mjs 5055', url: 'http://127.0.0.1:5055' },
  projects: [
    { name: 'ordinateur', use: { viewport: { width: 1280, height: 860 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 }, channel: 'chrome' } },
  ],
});
