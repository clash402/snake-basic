import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import url from 'node:url';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const publicDir = path.join(projectRoot, 'public');
const srcDir = path.join(projectRoot, 'src');
const port = process.env.PORT || 5173;

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

async function serveFile(filePath, res) {
  try {
    const stats = await stat(filePath);
    if (stats.isDirectory()) {
      return false;
    }
    const ext = path.extname(filePath);
    const type = mimeTypes[ext] || 'application/octet-stream';
    const body = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': type });
    res.end(body);
    return true;
  } catch (err) {
    return false;
  }
}

const server = http.createServer(async (req, res) => {
  if (!req.url) {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }
  const parsed = new URL(req.url, `http://${req.headers.host}`);
  const normalizedPath = parsed.pathname === '/' ? 'index.html' : path.normalize(parsed.pathname).replace(/^\/+/, '');
  const candidates = [
    path.join(publicDir, normalizedPath),
    path.join(srcDir, normalizedPath),
  ];

  for (const candidate of candidates) {
    if (candidate.startsWith(publicDir) || candidate.startsWith(srcDir)) {
      if (await serveFile(candidate, res)) {
        return;
      }
    }
  }

  // fallback to index.html for unknown routes
  if (await serveFile(path.join(publicDir, 'index.html'), res)) {
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

server.listen(port, () => {
  console.log(`Dev server running at http://localhost:${port}`);
});
