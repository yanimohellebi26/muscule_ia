// Permet à Node d'exécuter src/lib tel quel : imports sans extension et fichiers JSON,
// que Create React App résout d'habitude. À charger avec : node --import ./scripts/mesures/charger.mjs
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const racine = new URL('../../src/', import.meta.url).href;

registerHooks({
  resolve(cible, contexte, suite) {
    if (cible.startsWith('.') && contexte.parentURL?.startsWith(racine)) {
      const url = new URL(cible, contexte.parentURL);
      if (!existsSync(fileURLToPath(url)) && existsSync(fileURLToPath(url) + '.js')) url.pathname += '.js';
      return { url: url.href, shortCircuit: true };
    }
    return suite(cible, contexte);
  },
  load(url, contexte, suite) {
    // api/ lit les mêmes JSON par require : Node sait déjà le faire.
    if (!url.startsWith(racine) || contexte.conditions?.includes('require')) return suite(url, contexte);
    const source = readFileSync(new URL(url), 'utf8');
    return {
      format: 'module',
      source: url.endsWith('.json') ? `export default ${source}` : source,
      shortCircuit: true,
    };
  },
});
