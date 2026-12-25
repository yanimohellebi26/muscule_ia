// Sert build/ comme Vercel : en-têtes de vercel.json, fichiers statiques, api/coach.js, puis index.html pour les routes.
// Usage : node e2e/serveur.mjs [port]   (après npm run build)
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const coach = createRequire(import.meta.url)('../api/coach.js');
const racine = fileURLToPath(new URL('../build/', import.meta.url));
const port = Number(process.argv[2] ?? 5055);
const entetes = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).headers[0].headers;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
};

createServer(async (req, res) => {
  for (const { key, value } of entetes) res.setHeader(key, value);
  const chemin = normalize(decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (chemin === '/api/coach') {
    let corps = '';
    for await (const morceau of req) corps += morceau;
    // Comme sur Vercel : le JSON est lu au premier accès, et une erreur part à ce moment-là.
    Object.defineProperty(req, 'body', { get: () => (corps ? JSON.parse(corps) : undefined) });
    res.status = (s) => {
      res.statusCode = s;
      return res;
    };
    res.json = (c) => {
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify(c));
    };
    return coach(req, res);
  }
  const fichier = extname(chemin) ? chemin : '/index.html';
  try {
    const contenu = await readFile(join(racine, fichier));
    res.setHeader('content-type', TYPES[extname(fichier)] ?? 'application/octet-stream');
    res.end(contenu);
  } catch {
    res.statusCode = 404;
    res.end('introuvable');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
