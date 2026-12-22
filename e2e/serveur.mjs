// Sert build/ comme Vercel : fichiers statiques, api/coach.js, puis index.html pour les routes.
// Usage : node e2e/serveur.mjs [port]   (après npm run build)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const coach = createRequire(import.meta.url)('../api/coach.js');
const racine = fileURLToPath(new URL('../build/', import.meta.url));
const port = Number(process.argv[2] ?? 5055);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
};

createServer(async (req, res) => {
  const chemin = normalize(decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (chemin === '/api/coach') {
    let corps = '';
    for await (const morceau of req) corps += morceau;
    try {
      req.body = corps ? JSON.parse(corps) : undefined;
    } catch {
      req.body = undefined;
    }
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
