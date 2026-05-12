import { getBody, getClientIp, sendError, sendJson, setApiHeaders } from '../lib/http.js';
import { assertRateLimit } from '../lib/rate-limit.js';
import { calculateShippingQuote } from '../lib/shipping.js';

export default async function handler(request, response) {
  setApiHeaders(response, request);

  if (request.method === 'OPTIONS') {
    return response.status(204).end();
  }

  if (request.method !== 'POST') {
    return sendJson(response, 405, { ok: false, error: 'Metodo nao permitido.' });
  }

  try {
    assertRateLimit(`shipping:${getClientIp(request)}`, { limit: 60, windowMs: 10 * 60 * 1000 });
    const body = await getBody(request);
    const quote = await calculateShippingQuote({
      cep: body.cep || body.postalCode || body.shipping?.cep,
      items: body.items
    });
    return sendJson(response, 200, { ok: true, quote });
  } catch (error) {
    return sendError(response, error, 'Erro ao calcular o frete.');
  }
}
