import './build.mjs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
const port = Number(process.env.PORT || 4277);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
};
export const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (!/^\/[a-z0-9./_-]*$/i.test(path) || path.includes('..')) throw Error();
    const file =
      'dist' + path + (path.endsWith('/') ? 'index.html' : extname(path) ? '' : '/index.html');
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405).end();
      return;
    }
    const bytes = await readFile(file);
    res.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Robots-Tag': 'noindex, nofollow',
      'Content-Length': bytes.length,
    });
    res.end(req.method === 'HEAD' ? undefined : bytes);
  } catch {
    res.writeHead(404).end('Page not found.');
  }
}).listen(port, '127.0.0.1', () =>
  console.log('Kingdom Pathway review on http://127.0.0.1:' + server.address().port + '/'),
);
