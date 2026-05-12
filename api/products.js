import {
  deleteProduct,
  getProductById,
  listProducts,
  upsertProduct
} from '../lib/products-repository.js';
import {
  getAdminRequestRole,
  getBody,
  isFullAdminRequest,
  requireAdmin,
  sendError,
  sendJson,
  setApiHeaders
} from '../lib/http.js';

function isLargeDataUrl(value) {
  return typeof value === 'string'
    && /^data:/i.test(value);
}

function publicAsset(value) {
  return isLargeDataUrl(value) ? '' : value;
}

function publicMedia(media) {
  if (!Array.isArray(media)) return [];
  return media
    .map((item) => {
      if (!item) return null;
      if (typeof item === 'string') return publicAsset(item) || null;

      const src = item.src || item.url || item.path || '';
      if (!publicAsset(src)) return null;
      return {
        id: item.id,
        type: item.type,
        src,
        name: item.name,
        isPrimary: item.isPrimary
      };
    })
    .filter(Boolean);
}

function publicProductSummary(product) {
  return {
    id: product.id,
    name: product.name,
    cat: product.cat,
    price: product.price,
    oldPrice: product.oldPrice,
    regularPrice: product.regularPrice,
    promotionalPrice: product.promotionalPrice,
    icon: product.icon,
    image: publicAsset(product.image),
    media: publicMedia(product.media),
    tag: product.tag,
    stars: product.stars,
    brand: product.brand,
    stock: product.stock,
    sku: product.sku,
    description: product.description,
    active: product.active,
    source: product.source,
    position: product.position,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt
  };
}

export default async function handler(request, response) {
  setApiHeaders(response, request);

  if (request.method === 'OPTIONS') {
    return response.status(204).end();
  }

  try {
    const id = request.query?.id ? String(request.query.id) : '';
    const includeInactive = request.query?.includeInactive === '1' && isFullAdminRequest(request);

    if (request.method === 'GET') {
      if (id) {
        const product = await getProductById(id, { includeInactive });
        if (!product) return sendJson(response, 404, { ok: false, error: 'Produto nao encontrado.' });
        return sendJson(response, 200, { ok: true, product });
      }

      const products = await listProducts({ includeInactive });
      if (!includeInactive) {
        return sendJson(response, 200, { ok: true, products: products.map(publicProductSummary) });
      }
      return sendJson(response, 200, { ok: true, products });
    }

    if (request.method === 'POST' || request.method === 'PUT') {
      if (!requireAdmin(request, response)) return;
      const body = await getBody(request);
      const role = getAdminRequestRole(request);
      if (role === 'seller' && (request.method === 'PUT' || body.id)) {
        return sendJson(response, 403, {
          ok: false,
          error: 'Vendedor pode apenas adicionar novos produtos.'
        });
      }
      const product = await upsertProduct(body);
      return sendJson(response, 200, { ok: true, product });
    }

    if (request.method === 'DELETE') {
      if (!requireAdmin(request, response)) return;
      if (getAdminRequestRole(request) === 'seller') {
        return sendJson(response, 403, {
          ok: false,
          error: 'Vendedor nao pode excluir produtos.'
        });
      }
      if (!id) return sendJson(response, 400, { ok: false, error: 'Informe o id do produto.' });
      const deleted = await deleteProduct(id);
      return sendJson(response, deleted ? 200 : 404, {
        ok: deleted,
        deleted,
        error: deleted ? null : 'Produto nao encontrado.'
      });
    }

    return sendJson(response, 405, { ok: false, error: 'Metodo nao permitido.' });
  } catch (error) {
    return sendError(response, error, 'Erro interno.');
  }
}
