#!/usr/bin/env node
/*
 * Lokalny serwer testowy dla iPhone'a (Wi-Fi), bez zależności zewnętrznych.
 *
 * Uruchomienie:
 *   node tools/iphone-harness/server.mjs
 *   PORT=8080 node tools/iphone-harness/server.mjs
 *
 * Serwer serwuje:
 *   /                      -> aplikacja (index.html)
 *   /__harness__/          -> strona test harness dla iPhone'a
 *   /__harness__/results   -> POST z wynikami testów (zapis do results/last-run.json)
 *   /__harness__/results/last -> GET z ostatnimi wynikami
 */
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const RESULTS_DIR = path.join(__dirname, 'results');
const LAST_RESULT_FILE = path.join(RESULTS_DIR, 'last-run.json');
const HISTORY_FILE = path.join(RESULTS_DIR, 'history.jsonl');

function argValue(name, fallback) {
  const i = process.argv.indexOf(name);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  const pref = name + '=';
  const eq = process.argv.find(a => a.startsWith(pref));
  if (eq) return eq.slice(pref.length);
  return fallback;
}

const PORT = Number(process.env.PORT || argValue('--port', '8000'));
const HOST = process.env.HOST || argValue('--host', '0.0.0.0');
const MAX_BODY = 2 * 1024 * 1024;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};

const HARNESS_FILES = {
  '/__harness__': 'harness.html',
  '/__harness__/': 'harness.html',
  '/__harness__/harness.js': 'harness.js',
  '/__harness__/harness.css': 'harness.css'
};

const seenClients = new Set();

function clientIp(req) {
  const raw = (req.socket && req.socket.remoteAddress) || '';
  return raw.startsWith('::ffff:') ? raw.slice(7) : raw;
}

function timestamp() {
  return new Date().toLocaleTimeString('pl-PL', { hour12: false });
}

function log(...args) {
  console.log(`[${timestamp()}]`, ...args);
}

function json(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function summarizeResults(result) {
  const tests = Array.isArray(result.tests) ? result.tests : [];
  const passed = tests.filter(t => t.status === 'pass').length;
  const failed = tests.length - passed;
  const device = result.device || {};
  const lines = [];
  lines.push('');
  lines.push('════════════════════════════════════════════════════════════');
  lines.push(`📱 WYNIKI Z iPHONE / PRZEGLĄDARKI — ${new Date(result.receivedAt || Date.now()).toLocaleString('pl-PL')}`);
  const who = [device.model, result.appVersion, device.viewport, device.userAgentShort].filter(Boolean).join(' · ');
  if (who) lines.push(`   ${who}`);
  if (result.clientIp) lines.push(`   Klient: ${result.clientIp}`);
  lines.push(`   Wynik: ${passed}/${tests.length} testów zaliczonych${failed ? `, ${failed} niezaliczonych` : ' ✅'}`);
  if (result.durationMs != null) lines.push(`   Czas: ${(result.durationMs / 1000).toFixed(2)} s`);
  lines.push('────────────────────────────────────────────────────────────');
  tests.forEach((t, i) => {
    const icon = t.status === 'pass' ? '✅' : '❌';
    const dur = t.durationMs != null ? ` (${(t.durationMs / 1000).toFixed(2)} s)` : '';
    lines.push(`${icon} ${i + 1}. ${t.name}${dur}`);
    if (t.status !== 'pass') {
      if (t.error) lines.push(`      Błąd: ${t.error}`);
      const bad = (t.checks || []).filter(c => !c.ok);
      bad.forEach(c => lines.push(`      ✗ ${c.name}${c.detail ? ` — ${c.detail}` : ''}`));
    }
  });
  lines.push('════════════════════════════════════════════════════════════');
  lines.push(`   Zapisano: ${path.relative(ROOT, LAST_RESULT_FILE)}`);
  lines.push('');
  return lines.join('\n');
}

async function saveResults(payload, req, res) {
  let data;
  try {
    data = JSON.parse(payload);
  } catch {
    return json(res, 400, { ok: false, error: 'Niepoprawny JSON' });
  }
  if (!data || typeof data !== 'object' || !Array.isArray(data.tests)) {
    return json(res, 400, { ok: false, error: 'Brak listy tests' });
  }
  data.receivedAt = new Date().toISOString();
  data.clientIp = clientIp(req);
  await fsp.mkdir(RESULTS_DIR, { recursive: true });
  await fsp.writeFile(LAST_RESULT_FILE, JSON.stringify(data, null, 2), 'utf8');
  await fsp.appendFile(HISTORY_FILE, JSON.stringify(data) + '\n', 'utf8');
  log(summarizeResults(data));
  json(res, 200, { ok: true, savedTo: path.relative(ROOT, LAST_RESULT_FILE), receivedAt: data.receivedAt });
}

async function serveFile(res, filePath, status = 200) {
  try {
    const stat = await fsp.stat(filePath);
    if (!stat.isFile()) throw new Error('not a file');
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(status, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Pragma': 'no-cache'
    });
    if (res.req && res.req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  } catch {
    if (!res.headersSent) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end('404 — nie znaleziono');
    }
  }
}

const server = http.createServer(async (req, res) => {
  const started = Date.now();
  let pathname = '/';
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Niepoprawny adres');
  }

  res.on('finish', () => {
    if (pathname === '/favicon.ico') return;
    const ms = Date.now() - started;
    if (pathname.startsWith('/__harness__') || pathname === '/' || pathname === '/index.html' || req.method !== 'GET') {
      log(`${clientIp(req)} ${req.method} ${req.url} → ${res.statusCode} (${ms} ms)`);
    }
  });

  try {
    if (req.method === 'POST' && (pathname === '/__harness__/results' || pathname === '/__harness__/results/')) {
      const body = await collectBody(req);
      return await saveResults(body, req, res);
    }

    if (req.method === 'GET' && (pathname === '/__harness__/results/last' || pathname === '/__harness__/results')) {
      try {
        const raw = await fsp.readFile(LAST_RESULT_FILE, 'utf8');
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          'Content-Length': Buffer.byteLength(raw)
        });
        return res.end(raw);
      } catch {
        return json(res, 404, { ok: false, error: 'Brak wyników — uruchom testy na iPhonie.' });
      }
    }

    if (req.method === 'GET' && (pathname === '/__harness__/ping' || pathname === '/__harness__/ping/')) {
      return json(res, 200, { ok: true, time: new Date().toISOString(), server: 'iphone-harness' });
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Method Not Allowed');
    }

    if (Object.prototype.hasOwnProperty.call(HARNESS_FILES, pathname)) {
      const ip = clientIp(req);
      if (!seenClients.has(ip)) {
        seenClients.add(ip);
        log(`📱 Nowy klient otworzył test harness: ${ip} (${String(req.headers['user-agent'] || '').slice(0, 120)})`);
      }
      return await serveFile(res, path.join(__dirname, HARNESS_FILES[pathname]));
    }

    if (pathname === '/__harness__/results' || pathname === '/__harness__/results/last') {
      return json(res, 404, { ok: false });
    }

    // Statyczne pliki aplikacji z katalogu głównego repo
    let rel = pathname.replace(/^\/+/, '');
    if (!rel || pathname.endsWith('/')) rel = path.join(rel, 'index.html');
    const target = path.resolve(ROOT, rel);
    if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('403 — zabronione');
    }
    let stat = null;
    try { stat = await fsp.stat(target); } catch {}
    if (stat && stat.isDirectory()) {
      return await serveFile(res, path.join(target, 'index.html'));
    }
    if (!stat) {
      // Miły komunikat dla ścieżek SPA / literówek
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end('404 — nie znaleziono pliku');
    }
    return await serveFile(res, target);
  } catch (err) {
    log('Błąd serwera:', err && err.message || err);
    if (!res.headersSent) json(res, 500, { ok: false, error: 'Błąd serwera' });
    else res.end();
  }
});

function lanAddresses() {
  const out = [];
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const e of entries || []) {
      if (e && e.family === 'IPv4' && !e.internal) out.push(e.address);
    }
  }
  return [...new Set(out)];
}

server.on('error', err => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} jest już zajęty.`);
    console.error(`   Zamknij inny serwer na tym porcie albo uruchom: PORT=8080 node tools/iphone-harness/server.mjs\n`);
  } else {
    console.error('❌ Błąd serwera:', err);
  }
  process.exit(1);
});

server.listen(PORT, HOST, () => {
  const ips = lanAddresses();
  const primary = ips[0] || '127.0.0.1';
  console.log('');
  console.log('🚀 Serwer testowy iPhone (Wi-Fi) uruchomiony');
  console.log('────────────────────────────────────────────────────────────');
  console.log(`   Aplikacja:          http://${primary}:${PORT}/`);
  console.log(`   Test harness (iPhone): http://${primary}:${PORT}/__harness__/`);
  if (ips.length > 1) {
    ips.slice(1).forEach(ip => console.log(`   Inny adres LAN:     http://${ip}:${PORT}/__harness__/`));
  }
  console.log(`   Na tym Macu:        http://localhost:${PORT}/__harness__/`);
  console.log(`   Katalog aplikacji:  ${ROOT}`);
  console.log('────────────────────────────────────────────────────────────');
  console.log('1. Otwórz adres „Test harness” w Safari na iPhonie (ta sama sieć Wi-Fi).');
  console.log('2. Kliknij „Uruchom wszystkie testy”.');
  console.log('3. Wyniki pojawią się tutaj oraz w tools/iphone-harness/results/last-run.json');
  console.log('');
});

process.on('SIGINT', () => { console.log('\nZatrzymano serwer.'); server.close(() => process.exit(0)); });
