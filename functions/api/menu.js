import {
  DEFAULT_ADMIN_PIN,
  DEFAULT_CLIENTE_SLUG,
  SEED_CLIENTES,
  sanitizeSlug,
  stripAdminSecrets,
} from '../../src/data/seedClientes.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Cache-Control': 'no-store, max-age=0',
};

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

function sanitizeProducto(rawProd, slug, index) {
  const nombre = String(rawProd?.nombre || '').trim();
  if (!nombre) return null;

  const categoria = String(rawProd?.categoria || '').trim() || 'Menú General';
  const descripcion = String(rawProd?.descripcion || '').trim();
  const rawPrecio = Number(rawProd?.precio);
  const precio = Number.isFinite(rawPrecio) ? Math.max(0, Math.round(rawPrecio)) : 0;
  const imagen_url = String(rawProd?.imagen_url || '').trim();

  const parseBool = (val, fallback) => {
    if (typeof val === 'boolean') return val;
    const s = String(val ?? '').trim().toUpperCase();
    if (['SI', 'SÍ', 'TRUE', '1'].includes(s)) return true;
    if (['NO', 'FALSE', '0'].includes(s)) return false;
    return fallback;
  };

  const disponible = parseBool(rawProd?.disponible, true);
  const destacado = parseBool(rawProd?.destacado, false);

  const fallbackId = `${slug}--item-${index + 1}-${Date.now().toString(36)}`;
  const id = String(rawProd?.id || fallbackId).trim();

  return {
    id,
    categoria,
    nombre,
    descripcion,
    precio,
    imagen_url,
    disponible,
    destacado,
  };
}

function sanitizeClientePayload(rawData, existingRecord, slug) {
  const base = existingRecord || SEED_CLIENTES[slug] || SEED_CLIENTES[DEFAULT_CLIENTE_SLUG];

  const rawProductos = Array.isArray(rawData?.productos)
    ? rawData.productos
    : base?.productos || [];

  const productos = rawProductos
    .map((item, idx) => sanitizeProducto(item, slug, idx))
    .filter(Boolean);

  const rawHex = String(rawData?.colorPrimario || base?.colorPrimario || '#D97706').trim();
  const colorPrimario = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawHex)
    ? rawHex.toUpperCase()
    : '#D97706';

  return {
    slug,
    pinAdmin: String(existingRecord?.pinAdmin || base?.pinAdmin || DEFAULT_ADMIN_PIN),
    nombre: String(rawData?.nombre ?? base?.nombre ?? 'Mi Negocio').trim() || 'Mi Negocio',
    subtitulo: String(rawData?.subtitulo ?? base?.subtitulo ?? '').trim(),
    whatsapp: String(rawData?.whatsapp ?? base?.whatsapp ?? '573001234567').replace(/[^\d]/g, ''),
    ciudad: String(rawData?.ciudad ?? base?.ciudad ?? 'Colombia').trim(),
    horario: String(rawData?.horario ?? base?.horario ?? '').trim(),
    abierto: rawData?.abierto !== undefined ? Boolean(rawData.abierto) : Boolean(base?.abierto ?? true),
    moneda: String(rawData?.moneda || base?.moneda || 'COP').trim().toUpperCase(),
    colorPrimario,
    logoEmoji: String(rawData?.logoEmoji ?? base?.logoEmoji ?? '🍽️').trim() || '🍽️',
    logoUrl: String(rawData?.logoUrl ?? base?.logoUrl ?? '').trim(),
    productos,
    updatedAt: new Date().toISOString(),
  };
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

/**
 * GET /api/menu?c=<slug>
 * Lee `client:<slug>` desde MENUS_KV. Si no existe o no hay KV disponible,
 * responde con el catálogo de respaldo desde `src/data/seedClientes.js`.
 */
export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const requestedSlug = sanitizeSlug(url.searchParams.get('c'));
    const kv = context.env?.MENUS_KV;

    if (kv && typeof kv.get === 'function') {
      const kvRecord = await kv.get(`client:${requestedSlug}`, 'json');
      if (kvRecord && typeof kvRecord === 'object') {
        return jsonResponse({
          ok: true,
          slug: requestedSlug,
          source: 'kv',
          data: stripAdminSecrets(kvRecord),
        });
      }
    }

    // Respaldo automático desde seedClientes.js
    const resolvedSlug = SEED_CLIENTES[requestedSlug] ? requestedSlug : DEFAULT_CLIENTE_SLUG;
    const seedRecord = SEED_CLIENTES[resolvedSlug];

    return jsonResponse({
      ok: true,
      slug: resolvedSlug,
      source: 'seed',
      data: stripAdminSecrets(seedRecord),
    });
  } catch (error) {
    return jsonResponse(
      {
        ok: false,
        error: 'Error interno al consultar el menú.',
        details: error?.message || 'Unknown error',
      },
      500
    );
  }
}

/**
 * POST /api/menu?c=<slug>
 * Recibe `{ pin, data }` (o `{ pin, verifyOnly: true }`), valida `pin` contra `pinAdmin`
 * (por defecto "2027") y persiste el JSON actualizado en `MENUS_KV`.
 */
export async function onRequestPost(context) {
  try {
    const url = new URL(context.request.url);
    const slug = sanitizeSlug(url.searchParams.get('c'));
    const kv = context.env?.MENUS_KV;

    let body;
    try {
      body = await context.request.json();
    } catch {
      return jsonResponse(
        { ok: false, error: 'El cuerpo de la petición debe ser JSON válido.' },
        400
      );
    }

    const providedPin = String(body?.pin ?? '').trim();

    let existingRecord = null;
    if (kv && typeof kv.get === 'function') {
      existingRecord = await kv.get(`client:${slug}`, 'json');
    }

    const seedFallback = SEED_CLIENTES[slug] || null;
    const expectedPin = String(
      existingRecord?.pinAdmin || seedFallback?.pinAdmin || DEFAULT_ADMIN_PIN
    ).trim();

    if (!providedPin || providedPin !== expectedPin) {
      return jsonResponse(
        {
          ok: false,
          error: 'PIN incorrecto. Verifica el código de 4 dígitos del negocio.',
        },
        401
      );
    }

    // Modo verificación rápida al desbloquear el panel admin
    if (body?.verifyOnly) {
      const currentData =
        existingRecord || seedFallback || SEED_CLIENTES[DEFAULT_CLIENTE_SLUG];
      return jsonResponse({
        ok: true,
        verified: true,
        slug,
        source: existingRecord ? 'kv' : 'seed',
        data: stripAdminSecrets(currentData),
      });
    }

    if (!body?.data || typeof body.data !== 'object') {
      return jsonResponse(
        { ok: false, error: 'Falta el objeto `data` con los datos del negocio y productos.' },
        400
      );
    }

    const updatedRecord = sanitizeClientePayload(body.data, existingRecord || seedFallback, slug);

    if (!kv || typeof kv.put !== 'function') {
      return jsonResponse(
        {
          ok: false,
          error: 'El binding MENUS_KV no está configurado en este entorno.',
        },
        503
      );
    }

    await kv.put(`client:${slug}`, JSON.stringify(updatedRecord));

    return jsonResponse({
      ok: true,
      slug,
      source: 'kv',
      data: stripAdminSecrets(updatedRecord),
    });
  } catch (error) {
    return jsonResponse(
      {
        ok: false,
        error: 'No se pudieron guardar los cambios del menú.',
        details: error?.message || 'Unknown error',
      },
      500
    );
  }
}
