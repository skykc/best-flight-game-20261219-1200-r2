// SENJA RUNWAY AGUNG — server statis lokal untuk memainkan game/.
// Jalankan: node serve.ts  lalu buka http://localhost:8080
// Frame screenshot deterministik: ?scene=cover|approach|codex|ledger

import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = join(fileURLToPath(new URL('.', import.meta.url)), 'game');
const port = Number(process.env.PORT ?? 8080);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let path = decodeURIComponent(url.pathname);
  if (path === '/') path = '/index.html';
  const filePath = join(gameDir, normalize(path));
  if (!filePath.startsWith(gameDir) || !existsSync(filePath)
      || !statSync(filePath).isFile()) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('tidak ditemukan: ' + path);
    return;
  }
  res.writeHead(200, {
    'content-type': MIME[extname(filePath)] ?? 'application/octet-stream',
    'cache-control': 'no-store',
  });
  res.end(readFileSync(filePath));
});

server.listen(port, () => {
  console.log('SENJA RUNWAY AGUNG melayani game/ di http://localhost:' + port);
});
