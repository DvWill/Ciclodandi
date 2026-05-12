import { isFullAdminRequest, sendJson, setApiHeaders } from '../lib/http.js';
import { cleanString } from '../lib/security.js';

function normalizePlaceId(placeId) {
  const value = cleanString(placeId || '', { field: 'Place ID', max: 200, required: false }).replace(/^places\//, '');
  return /^[A-Za-z0-9_-]*$/.test(value) ? value : '';
}

function parseGoogleMapsPlaceUrl(placeUrl) {
  if (!placeUrl) return {};

  try {
    const parsed = new URL(cleanString(placeUrl, { field: 'URL do Google Maps', max: 1000 }));
    if (!/(\.|^)google\.[A-Za-z.]+$/i.test(parsed.hostname) && !/(\.|^)goo\.gl$/i.test(parsed.hostname)) {
      return {};
    }
    const pathMatch = parsed.pathname.match(/\/maps\/place\/([^/@]+)/);
    const data = decodeURIComponent(parsed.pathname + parsed.search);
    const idMatch = data.match(/!1s([^!]+)/);
    const latMatch = data.match(/!3d(-?\d+(?:\.\d+)?)/);
    const lngMatch = data.match(/!4d(-?\d+(?:\.\d+)?)/);
    const mapsId = idMatch ? decodeURIComponent(idMatch[1]) : '';
    const query = pathMatch ? decodeURIComponent(pathMatch[1].replace(/\+/g, ' ')) : '';
    const isApiPlaceId = mapsId && !mapsId.startsWith('0x');

    return {
      placeId: isApiPlaceId ? mapsId.replace(/^places\//, '') : '',
      mapsId,
      query,
      latitude: latMatch ? Number(latMatch[1]) : null,
      longitude: lngMatch ? Number(lngMatch[1]) : null
    };
  } catch (error) {
    return {};
  }
}

async function resolvePlaceId(apiKey, explicitPlaceId, placeUrl) {
  const fromUrl = parseGoogleMapsPlaceUrl(placeUrl);
  if (explicitPlaceId) return { placeId: explicitPlaceId, source: 'env' };
  if (fromUrl.placeId) return { placeId: fromUrl.placeId, source: 'url' };

  if (!fromUrl.query) {
    return { placeId: '', source: 'missing', mapsId: fromUrl.mapsId || '' };
  }

  const body = {
    textQuery: fromUrl.query,
    languageCode: 'pt-BR',
    regionCode: 'BR'
  };

  if (Number.isFinite(fromUrl.latitude) && Number.isFinite(fromUrl.longitude)) {
    body.locationBias = {
      circle: {
        center: {
          latitude: fromUrl.latitude,
          longitude: fromUrl.longitude
        },
        radius: 800
      }
    };
  }

  const searchResponse = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress'
    },
    body: JSON.stringify(body)
  });
  const payload = await searchResponse.json();

  if (!searchResponse.ok) {
    throw new Error(payload.error?.message || 'Não foi possível resolver a loja no Google Places.');
  }

  const place = Array.isArray(payload.places) ? payload.places[0] : null;
  return {
    placeId: place?.id || '',
    source: 'text-search',
    mapsId: fromUrl.mapsId || '',
    resolvedName: place?.displayName?.text || '',
    resolvedAddress: place?.formattedAddress || ''
  };
}

function textValue(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value.text || '';
}

function normalizeReview(review, index, place) {
  const author = review.authorAttribution || {};
  return {
    id: review.name || `google-review-${index + 1}`,
    author: author.displayName || 'Cliente Google',
    authorUri: author.uri || '',
    photoUri: author.photoUri || '',
    rating: Number(review.rating || 0),
    text: textValue(review.text) || textValue(review.originalText),
    relativeTime: review.relativePublishTimeDescription || '',
    publishTime: review.publishTime || '',
    googleMapsUri: review.googleMapsUri || place.googleMapsUri || ''
  };
}

export default async function handler(request, response) {
  setApiHeaders(response, request);

  if (request.method === 'OPTIONS') {
    return response.status(204).end();
  }

  if (request.method !== 'GET') {
    return sendJson(response, 405, { ok: false, error: 'Método não permitido.' });
  }

  if (!isFullAdminRequest(request)) {
    return sendJson(response, 401, { ok: false, error: 'Sessão administrativa necessária.' });
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const explicitPlaceId = normalizePlaceId(process.env.GOOGLE_PLACE_ID || request.query?.placeId);
  const placeUrl = process.env.GOOGLE_MAPS_PLACE_URL || request.query?.placeUrl || '';

  const missingConfig = [
    !apiKey ? 'GOOGLE_PLACES_API_KEY' : '',
    (!explicitPlaceId && !placeUrl) ? 'GOOGLE_PLACE_ID ou GOOGLE_MAPS_PLACE_URL' : ''
  ].filter(Boolean);

  if (missingConfig.length) {
    return sendJson(response, 200, {
      ok: false,
      configured: false,
      error: `Configure ${missingConfig.join(' e ')} para carregar avaliações do Google.`,
      place: null,
      reviews: []
    });
  }

  let resolvedPlace;
  try {
    resolvedPlace = await resolvePlaceId(apiKey, explicitPlaceId, placeUrl);
  } catch (error) {
    console.error('google_reviews_resolve_failed', error);
    return sendJson(response, 500, {
      ok: false,
      configured: true,
      error: 'Nao foi possivel resolver a loja no Google Places.',
      place: null,
      reviews: []
    });
  }

  if (!resolvedPlace.placeId) {
    return sendJson(response, 200, {
      ok: false,
      configured: true,
      error: 'Não foi possível encontrar o Place ID. Configure GOOGLE_PLACE_ID diretamente ou confira a URL do Google Maps.',
      place: null,
      reviews: []
    });
  }

  const placeId = resolvedPlace.placeId;
  const fieldMask = 'id,displayName,rating,userRatingCount,reviews,googleMapsUri';
  const url = new URL(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`);
  url.searchParams.set('languageCode', 'pt-BR');
  url.searchParams.set('regionCode', 'BR');

  try {
    const googleResponse = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': fieldMask
      }
    });
    const place = await googleResponse.json();

    if (!googleResponse.ok) {
      return sendJson(response, googleResponse.status, {
        ok: false,
        configured: true,
        error: place.error?.message || 'Não foi possível carregar avaliações do Google.',
        place: null,
        reviews: []
      });
    }

    return sendJson(response, 200, {
      ok: true,
      configured: true,
      place: {
        id: place.id || placeId,
        name: textValue(place.displayName) || 'Google',
        rating: Number(place.rating || 0),
        userRatingCount: Number(place.userRatingCount || 0),
        googleMapsUri: place.googleMapsUri || '',
        resolvedFrom: resolvedPlace.source,
        resolvedName: resolvedPlace.resolvedName || '',
        resolvedAddress: resolvedPlace.resolvedAddress || ''
      },
      reviews: Array.isArray(place.reviews)
        ? place.reviews.map((review, index) => normalizeReview(review, index, place))
        : []
    });
  } catch (error) {
    console.error('google_reviews_fetch_failed', error);
    return sendJson(response, 500, {
      ok: false,
      configured: true,
      error: 'Erro ao carregar avaliacoes do Google.',
      place: null,
      reviews: []
    });
  }
}
