import 'dotenv/config';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import adminLoginHandler from '../api/admin/login.js';
import customersHandler from '../api/customers.js';
import googleReviewsHandler from '../api/google-reviews.js';
import healthHandler from '../api/health.js';
import mercadoPagoPreferenceHandler from '../api/mercado-pago/preference.js';
import productsHandler from '../api/products.js';
import shippingHandler from '../api/shipping.js';
import { getJsonBodyLimit } from '../lib/security.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const defaultPort = 3000;
const requestedPort = Number(process.env.PORT || defaultPort);
const hasCustomPort = Boolean(process.env.PORT);
let activePort = requestedPort;

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ico': 'image/x-icon'
};

function decorateApiResponse(response) {
  response.status = (statusCode) => {
    response.statusCode = statusCode;
    return response;
  };
  response.json = (payload) => {
    if (!response.hasHeader('Content-Type')) {
      response.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    response.end(JSON.stringify(payload));
  };
  return response;
}

async function readRequestBody(request) {
  const chunks = [];
  let size = 0;
  const limit = getJsonBodyLimit();
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) {
      const error = new Error('Payload excede o limite permitido.');
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (error) {
    return raw;
  }
}

function setStaticSecurityHeaders(response) {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self)');
  response.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob: https:",
    "connect-src 'self' https://api.mercadopago.com",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'"
  ].join('; '));
}

async function runApi(handler, request, response, url) {
  request.query = Object.fromEntries(url.searchParams.entries());
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    request.body = await readRequestBody(request);
  }
  return handler(request, decorateApiResponse(response));
}

function resolveStaticPath(url) {
  let pathname = decodeURIComponent(url.pathname);

  if (pathname === '/') pathname = '/index.html';
  if (/^\/produto\/[^/]+\/?$/.test(pathname)) pathname = '/pages/produto.html';
  if (!path.extname(pathname)) pathname = `${pathname}.html`;

  const absolutePath = path.resolve(root, `.${pathname}`);
  if (!absolutePath.startsWith(root)) return null;
  return absolutePath;
}

async function serveStatic(request, response, url) {
  const filePath = resolveStaticPath(url);
  if (!filePath) {
    response.statusCode = 403;
    response.end('Forbidden');
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    response.statusCode = 200;
    setStaticSecurityHeaders(response);
    response.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    if (request.method === 'HEAD') response.end();
    else response.end(file);
  } catch (error) {
    response.statusCode = 404;
    response.setHeader('Content-Type', 'text/plain; charset=utf-8');
    response.end('Not found');
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url || '/', `http://${request.headers.host || `localhost:${activePort}`}`);

  try {
    if (url.pathname === '/api/health') {
      await runApi(healthHandler, request, response, url);
      return;
    }

    if (url.pathname === '/api/google-reviews') {
      await runApi(googleReviewsHandler, request, response, url);
      return;
    }

    if (url.pathname === '/api/customers') {
      await runApi(customersHandler, request, response, url);
      return;
    }

    if (url.pathname === '/api/admin/login') {
      await runApi(adminLoginHandler, request, response, url);
      return;
    }

    if (url.pathname === '/api/products') {
      await runApi(productsHandler, request, response, url);
      return;
    }

    if (url.pathname === '/api/shipping') {
      await runApi(shippingHandler, request, response, url);
      return;
    }

    if (url.pathname === '/api/mercado-pago/preference') {
      await runApi(mercadoPagoPreferenceHandler, request, response, url);
      return;
    }

    await serveStatic(request, response, url);
  } catch (error) {
    response.statusCode = Number(error.status || 500);
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.end(JSON.stringify({
      ok: false,
      error: response.statusCode === 413 ? 'Payload excede o limite permitido.' : 'Erro interno.'
    }));
  }
});

function listenOnPort(port) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      server.off('error', onError);
      server.off('listening', onListening);
    };
    const onError = (error) => {
      cleanup();
      reject(error);
    };
    const onListening = () => {
      cleanup();
      resolve();
    };

    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port);
  });
}

async function listen(port) {
  for (let retries = 0; retries <= 10; retries += 1) {
    try {
      await listenOnPort(port);
      activePort = port;
      console.log(`Ciclodandi rodando em http://localhost:${port}`);
      return;
    } catch (error) {
      if (error.code === 'EADDRINUSE' && !hasCustomPort && retries < 10) {
        const nextPort = port + 1;
        console.warn(`Porta ${port} ocupada. Tentando http://localhost:${nextPort}...`);
        port = nextPort;
        continue;
      }

      if (error.code === 'EADDRINUSE') {
        console.error(`Porta ${port} ocupada. Encerre o processo atual ou rode com outra porta.`);
        console.error(`PowerShell: $env:PORT=${port + 1}; npm run dev`);
      } else {
        console.error(error);
      }

      process.exit(1);
    }
  }
}

listen(requestedPort);
