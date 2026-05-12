import { hasDatabaseUrl, getSql } from '../lib/db.js';
import { sendJson, setApiHeaders } from '../lib/http.js';

export default async function handler(request, response) {
  setApiHeaders(response, request);

  if (request.method === 'OPTIONS') {
    return response.status(204).end();
  }

  if (request.method !== 'GET') {
    return sendJson(response, 405, { ok: false, error: 'Metodo nao permitido.' });
  }

  if (!hasDatabaseUrl()) {
    return sendJson(response, 200, {
      ok: false,
      database: 'missing',
      message: 'DATABASE_URL ainda nao foi configurada.'
    });
  }

  try {
    const sql = getSql();
    const [result] = await sql`SELECT now() AS checked_at`;
    return sendJson(response, 200, {
      ok: true,
      database: 'connected',
      checkedAt: result.checked_at
    });
  } catch (error) {
    console.error('health_check_failed', error);
    return sendJson(response, 500, {
      ok: false,
      database: 'error',
      error: 'Falha ao verificar o banco de dados.'
    });
  }
}
