import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function parseArgs(argv) {
  let port = Number(process.env.PORT || 4321);
  let host = process.env.HOST || '127.0.0.1';
  let base = process.env.BASE_PATH || '/';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--port' && argv[i + 1]) {
      port = Number(argv[i + 1]);
      i += 1;
    } else if (argv[i] === '--host' && argv[i + 1]) {
      host = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--base' && argv[i + 1]) {
      base = argv[i + 1];
      i += 1;
    }
  }
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return { port, host, base };
}

function resolveDistFile(pathname, base) {
  let rel = decodeURIComponent(pathname);
  if (base !== '/') {
    if (!rel.startsWith(base)) {
      if (rel === base.slice(0, -1)) {
        return { redirect: base };
      }
      return { notFound: true };
    }
    rel = `/${rel.slice(base.length)}`;
  }

  const normalized = path.posix.normalize(rel).replace(/^\/+/, '');
  const candidate = path.resolve(DIST, normalized);
  if (!candidate.startsWith(DIST)) {
    return { notFound: true };
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return { file: candidate };
  }
  const indexHtml = path.join(candidate, 'index.html');
  if (fs.existsSync(indexHtml) && fs.statSync(indexHtml).isFile()) {
    return { file: indexHtml };
  }
  const htmlFile = `${candidate}.html`;
  if (fs.existsSync(htmlFile) && fs.statSync(htmlFile).isFile()) {
    return { file: htmlFile };
  }
  return { notFound: true };
}

if (!fs.existsSync(DIST)) {
  console.error('Error: dist/ directory not found. Run "npm run build" before "npm start".');
  process.exit(1);
}

const { port, host, base } = parseArgs(process.argv.slice(2));

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', `http://${host}:${port}`);
  const result = resolveDistFile(url.pathname, base);

  if (result.redirect) {
    res.writeHead(302, { Location: result.redirect });
    res.end();
    return;
  }

  if (result.notFound) {
    const notFoundPage = path.join(DIST, '404.html');
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    if (fs.existsSync(notFoundPage)) {
      fs.createReadStream(notFoundPage).pipe(res);
    } else {
      res.end('404 Not Found');
    }
    return;
  }

  const ext = path.extname(result.file).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': contentType });
  fs.createReadStream(result.file).pipe(res);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} on ${host} is already in use.`);
    console.error(`Free port ${port}, or start on another port: npm start -- --port 4322`);
  } else {
    console.error('Failed to start static server:', err.message);
  }
  process.exit(1);
});

server.listen(port, host, () => {
  console.log(`AIMetaPhD Product Gallery static server listening at http://${host}:${port}${base}`);
});
