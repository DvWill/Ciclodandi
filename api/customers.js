import { verifyCustomerSession } from '../lib/customer-auth.js';
import { getCustomerById, listCustomers, loginCustomer, registerCustomer } from '../lib/customers-repository.js';
import {
  getBody,
  getBearerToken,
  getClientIp,
  isFullAdminRequest,
  sendError,
  sendJson,
  setApiHeaders
} from '../lib/http.js';
import { assertRateLimit } from '../lib/rate-limit.js';
import { createHttpError } from '../lib/security.js';

export default async function handler(request, response) {
  setApiHeaders(response, request);

  if (request.method === 'OPTIONS') {
    return response.status(204).end();
  }

  try {
    if (request.method === 'POST') {
      const ip = getClientIp(request);
      assertRateLimit(`customer-auth:${ip}`, { limit: 30, windowMs: 15 * 60 * 1000 });
      const body = await getBody(request);
      const action = String(body.action || '').toLowerCase();
      if (!['register', 'login'].includes(action)) {
        throw createHttpError(400, 'Acao invalida.');
      }

      const email = String(body.email || '').trim().toLowerCase();
      assertRateLimit(`customer-auth:${ip}:${email || 'empty'}`, { limit: 10, windowMs: 15 * 60 * 1000 });
      const result = action === 'register'
        ? await registerCustomer(body)
        : await loginCustomer(body);
      return sendJson(response, 200, { ok: true, ...result });
    }

    if (request.method === 'GET') {
      if (request.query?.admin === '1') {
        if (!isFullAdminRequest(request)) {
          return sendJson(response, 403, { ok: false, error: 'Acesso permitido apenas ao administrador.' });
        }
        const customers = await listCustomers({ includeInactive: request.query?.includeInactive === '1' });
        return sendJson(response, 200, { ok: true, customers });
      }

      const session = verifyCustomerSession(getBearerToken(request));
      if (!session) return sendJson(response, 401, { ok: false, error: 'Sessao expirada.' });
      const customer = await getCustomerById(session.id);
      if (!customer) return sendJson(response, 404, { ok: false, error: 'Cliente nao encontrado.' });
      return sendJson(response, 200, { ok: true, customer });
    }

    return sendJson(response, 405, { ok: false, error: 'Metodo nao permitido.' });
  } catch (error) {
    return sendError(response, error, 'Erro no cadastro.');
  }
}
