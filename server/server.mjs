// ─── Mega Prosound production server ────────────────────────────────────────
// Zero-dependency Node server for the built React app (dist/). Run behind the
// AWS Application Load Balancer, which terminates HTTPS.
//
//  • Serves static files from dist/ with long-lived caching for hashed assets
//  • Falls back to index.html for client-side routes (/hire, /equipment/…)
//  • Gzip/Brotli compression for text responses
//  • /health endpoint for the ALB target-group health check
//  • Redirects the bare domain to www (when ALB forwards it here)
//  • Sensible security headers
//
// Usage:  PORT=3001 node server/server.mjs

import { createReadStream, existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(process.env.DIST_DIR || path.join(__dirname, '..', 'dist'));
const PORT = Number(process.env.PORT || 3001);
const HOST = process.env.HOST || '0.0.0.0';
const CANONICAL_HOST = process.env.CANONICAL_HOST || 'www.megaprosound.com';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.mp4': 'video/mp4',
  '.pdf': 'application/pdf',
};
const COMPRESSIBLE = /^(text\/|application\/(json|javascript|xml|manifest\+json)|image\/svg\+xml)/;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    "connect-src 'self'",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '),
};

if (!existsSync(path.join(DIST, 'index.html'))) {
  console.error(`dist/index.html not found in ${DIST}. Run "npm run build" first.`);
  process.exit(1);
}

let indexHtml = await readFile(path.join(DIST, 'index.html'));

function send(req, res, status, body, type, cacheControl) {
  const headers = { ...SECURITY_HEADERS, 'Content-Type': type, 'Cache-Control': cacheControl, Vary: 'Accept-Encoding' };
  const enc = String(req.headers['accept-encoding'] || '');
  if (COMPRESSIBLE.test(type) && body.length > 1024) {
    if (/\bbr\b/.test(enc)) {
      body = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
      headers['Content-Encoding'] = 'br';
    } else if (/\bgzip\b/.test(enc)) {
      body = zlib.gzipSync(body, { level: 6 });
      headers['Content-Encoding'] = 'gzip';
    }
  }
  headers['Content-Length'] = body.length;
  res.writeHead(status, headers);
  res.end(req.method === 'HEAD' ? undefined : body);
}

// Small in-memory cache of compressed-once text assets
const textCache = new Map();

async function serveFile(req, res, filePath, stat) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const rel = path.relative(DIST, filePath).split(path.sep).join('/');
  // Vite puts content-hashed files under /assets – safe to cache for a year
  const cache = rel.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600';

  if (COMPRESSIBLE.test(type)) {
    let body = textCache.get(filePath);
    if (!body) {
      body = await readFile(filePath);
      if (body.length < 2_000_000) textCache.set(filePath, body);
    }
    return send(req, res, 200, body, type, cache);
  }

  // Binary files (images, fonts, video) are streamed as-is
  res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': type, 'Content-Length': stat.size, 'Cache-Control': cache });
  if (req.method === 'HEAD') return res.end();
  createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ status: 'ok', uptime: Math.round(process.uptime()) }));
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      return res.end();
    }

    // megaprosound.com → www.megaprosound.com (keeps one canonical address)
    const host = String(req.headers.host || '').toLowerCase().split(':')[0];
    if (CANONICAL_HOST && host && host === CANONICAL_HOST.replace(/^www\./, '')) {
      res.writeHead(301, { Location: `https://${CANONICAL_HOST}${req.url}` });
      return res.end();
    }

    // Renamed pages: permanent redirects so links and search rankings carry over
    const MOVED = [
      [/^\/our-work(\/.*)?$/, '/events-gallery'],
      [/^\/contact\/?$/, '/quote'],
      [/^\/hire\/power-amplifiers\/?$/, '/hire/sound-equipment?sub=power-amplifiers'],
    ];
    for (const [from, to] of MOVED) {
      if (from.test(pathname)) {
        const sep = to.includes('?') ? '&' : '?';
        res.writeHead(301, { Location: url.search ? `${to}${sep}${url.search.slice(1)}` : to });
        return res.end();
      }
    }

    // Resolve inside dist/ only (blocks ../ path traversal)
    const filePath = path.join(DIST, path.normalize(pathname).replace(/^(\.\.[/\\])+/, ''));
    if (!filePath.startsWith(DIST)) {
      res.writeHead(400);
      return res.end();
    }

    if (existsSync(filePath)) {
      const stat = statSync(filePath);
      if (stat.isFile()) return await serveFile(req, res, filePath, stat);
    }

    // Missing static asset → real 404 (stops broken images returning HTML)
    if (path.extname(pathname)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }

    // Client-side route → the app shell
    return send(req, res, 200, indexHtml, MIME['.html'], 'no-cache');
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Server error');
  }
});

// Re-read index.html after a rebuild without restarting (`kill -HUP <pid>`)
process.on('SIGHUP', async () => {
  indexHtml = await readFile(path.join(DIST, 'index.html'));
  textCache.clear();
  console.log('Reloaded dist/');
});

// Graceful shutdown for PM2 reloads
const shutdown = () => server.close(() => process.exit(0));
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Slightly longer than the ALB idle timeout (60s) to avoid 502s
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

server.listen(PORT, HOST, () => {
  console.log(`Mega Prosound serving ${DIST} on http://${HOST}:${PORT}`);
});
