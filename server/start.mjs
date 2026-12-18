import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { createApi } from './api.mjs';

const root = resolve('dist');
const api = createApi({
  filename: process.env.DLH_DB || '.devlinkhub/live.sqlite',
  secure: process.env.DLH_ORIGIN?.startsWith('https://'),
});
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
};
const server = createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; form-action 'self'"
  );
  if (req.url.startsWith('/api/')) {
    req.url = req.url.slice(4);
    return api(req, res);
  }
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405).end();
    return;
  }
  const path = req.url.split('?')[0];
  const file = resolve(root, '.' + (extname(path) ? path : '/index.html'));
  const type = types[extname(file)];
  if (
    !file.startsWith(root + sep) ||
    !type ||
    !statSync(file, { throwIfNoEntry: false })?.isFile()
  ) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader('Content-Type', type);
  res.setHeader('Vary', 'Accept-Encoding');
  res.setHeader(
    'Cache-Control',
    path.startsWith('/assets/') ? 'public,max-age=31536000,immutable' : 'no-cache'
  );
  let target = file;
  const accepted = (req.headers['accept-encoding'] || '').split(',').map((value) => value.trim());
  for (const [encoding, suffix] of [
    ['br', '.br'],
    ['gzip', '.gz'],
  ]) {
    if (
      accepted.includes(encoding) &&
      statSync(file + suffix, { throwIfNoEntry: false })?.isFile()
    ) {
      target = file + suffix;
      res.setHeader('Content-Encoding', encoding);
      break;
    }
  }
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(target)
    .on('error', () => res.destroy())
    .pipe(res);
});
server.listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1');
server.on('close', api.close);
