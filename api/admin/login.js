import { createAdminSession, findStaffUser } from '../../lib/admin-auth.js';
import { assertRateLimit } from '../../lib/rate-limit.js';
import { getBody, getClientIp, sendError, sendJson, setApiHeaders } from '../../lib/http.js';

export default async function handler(request, response) {
  setApiHeaders(response, request);

  if (request.method === 'OPTIONS') {
    return response.status(204).end();
  }

  if (request.method !== 'POST') {
    return sendJson(response, 405, { ok: false, error: 'Metodo nao permitido.' });
  }

  try {
    const ip = getClientIp(request);
    assertRateLimit(`admin-login:${ip}`, { limit: 20, windowMs: 15 * 60 * 1000 });
    const body = await getBody(request);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    assertRateLimit(`admin-login:${ip}:${email}`, { limit: 5, windowMs: 15 * 60 * 1000 });
    const user = findStaffUser(email, password);

    if (!user) {
      return sendJson(response, 401, { ok: false, error: 'Login administrativo invalido.' });
    }

    return sendJson(response, 200, {
      ok: true,
      token: createAdminSession(user),
      user
    });
  } catch (error) {
    return sendError(response, error, 'Erro ao entrar.');
  }
}
