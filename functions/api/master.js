import {
  clearLoginAttempts,
  generateSaltHex,
  getServerSecret,
  getSessionFromRequest,
  hashPinWithSalt,
  jsonResponse,
  logAudit,
  sanitizeClientConfig,
  sanitizeSlug,
} from './_auth.js';

async function requireMasterSession(context) {
  const session = await getSessionFromRequest(context.request, context.env);
  if (!session || session.role !== 'master') {
    return null;
  }
  return session;
}

/**
 * GET /api/master
 * Lista todos los clientes de D1 + bitácora reciente, o exporta respaldo JSON
 * individual de un cliente (`?export=<slug>`) sin `pin_hash` ni `pin_salt`.
 */
export async function onRequestGet(context) {
  const db = context.env?.DB;
  if (!db) {
    return jsonResponse({ ok: false, error: 'D1 no configurado.' }, 503);
  }

  const session = await requireMasterSession(context);
  if (!session) {
    return jsonResponse({ ok: false, error: 'No autorizado. Requiere sesión Master.' }, 401);
  }

  const url = new URL(context.request.url);
  const exportSlug = sanitizeSlug(url.searchParams.get('export'));

  if (exportSlug) {
    const row = await db
      .prepare(
        'SELECT slug, nombre, activo, version, config_json, updated_at FROM clients WHERE slug = ?1'
      )
      .bind(exportSlug)
      .first();

    if (!row) {
      return jsonResponse({ ok: false, error: 'Cliente no encontrado.' }, 404);
    }

    let config = {};
    try {
      config = JSON.parse(row.config_json);
    } catch {
      config = {};
    }

    return jsonResponse({
      ok: true,
      backup: {
        exportedAt: new Date().toISOString(),
        slug: row.slug,
        nombre: row.nombre,
        activo: Number(row.activo) === 1,
        version: Number(row.version) || 1,
        updated_at: row.updated_at,
        config,
      },
    });
  }

  const [clientsRes, logsRes] = await Promise.all([
    db
      .prepare(
        'SELECT slug, nombre, activo, version, config_json, updated_at FROM clients ORDER BY updated_at DESC'
      )
      .all(),
    db
      .prepare(
        'SELECT id, slug, actor, action, details, created_at FROM audit_logs ORDER BY id DESC LIMIT 30'
      )
      .all(),
  ]);

  const clients = (clientsRes?.results || []).map((row) => {
    let cfg = {};
    try {
      cfg = JSON.parse(row.config_json);
    } catch {
      cfg = {};
    }
    return {
      slug: row.slug,
      nombre: row.nombre,
      activo: Number(row.activo) === 1 ? 1 : 0,
      version: Number(row.version) || 1,
      updated_at: row.updated_at,
      ciudad: cfg.ciudad || '',
      whatsapp: cfg.whatsapp || '',
      layout: cfg.layout || 'tarjetas',
      estilo: cfg.estilo || 'claro',
      modoOperacion: cfg.modoOperacion || 'whatsapp',
      totalProductos: Array.isArray(cfg.productos) ? cfg.productos.length : 0,
    };
  });

  return jsonResponse({
    ok: true,
    clients,
    auditLogs: logsRes?.results || [],
  });
}

/**
 * POST /api/master
 * Acciones soportadas:
 * - `create`: crear nuevo cliente con PIN de 6+ dígitos
 * - `toggle_active`: activar / suspender cliente (Kill-Switch `activo: 1 | 0`)
 * - `reset_pin`: restablecer PIN a 6+ dígitos
 * - `delete`: eliminar cliente definitivamente
 */
export async function onRequestPost(context) {
  const db = context.env?.DB;
  if (!db) {
    return jsonResponse({ ok: false, error: 'D1 no configurado.' }, 503);
  }

  const session = await requireMasterSession(context);
  if (!session) {
    return jsonResponse({ ok: false, error: 'No autorizado. Requiere sesión Master.' }, 401);
  }

  let body;
  try {
    body = await context.request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'JSON inválido.' }, 400);
  }

  const action = String(body?.action || '').trim();
  const slug = sanitizeSlug(body?.slug);

  if (!slug || ['master', 'api', 'assets', 'ingresar', 'privacidad', 'terminos'].includes(slug)) {
    return jsonResponse({ ok: false, error: 'Slug inválido o reservado.' }, 400);
  }

  const secret = getServerSecret(context.env);
  const nowIso = new Date().toISOString();

  if (action === 'create') {
    const nombre = String(body?.nombre || '').trim();
    const pin = String(body?.pin || '202700').trim();

    if (!nombre) {
      return jsonResponse({ ok: false, error: 'El nombre del negocio es obligatorio.' }, 400);
    }
    if (!/^\d{6,12}$/.test(pin)) {
      return jsonResponse(
        { ok: false, error: 'La clave inicial es muy corta o contiene caracteres no numéricos.' },
        400
      );
    }

    const exists = await db
      .prepare('SELECT slug FROM clients WHERE slug = ?1')
      .bind(slug)
      .first();

    if (exists) {
      return jsonResponse({ ok: false, error: `El slug "${slug}" ya existe.` }, 409);
    }

    const salt = generateSaltHex();
    const pinHash = await hashPinWithSalt(pin, salt, secret);

    const starterConfig = sanitizeClientConfig(
      {
        nombre,
        subtitulo: body?.subtitulo || 'Catálogo digital actualizado 2027.',
        whatsapp: body?.whatsapp || '573001234567',
        ciudad: body?.ciudad || 'Colombia',
        horarioTexto: body?.horarioTexto || 'Lun a Dom · 8:00 AM – 9:00 PM',
        layout: body?.layout || 'tarjetas',
        estilo: body?.estilo || 'claro',
        modoOperacion: body?.modoOperacion || 'whatsapp',
        colorPrimario: body?.colorPrimario || '#D97706',
        logoEmoji: body?.logoEmoji || '🍽️',
        productos: [
          {
            id: `${slug}-p-1`,
            categoria: 'Destacados',
            nombre: 'Producto de Ejemplo 2027',
            descripcion: 'Edita este producto desde tu panel /admin con tu clave de acceso.',
            precio: 18000,
            imagen_url: '',
            disponible: true,
            destacado: true,
            gruposOpciones: [],
          },
        ],
      },
      slug
    );

    await db
      .prepare(
        `INSERT INTO clients (slug, nombre, activo, version, pin_hash, pin_salt, config_json, updated_at)
         VALUES (?1, ?2, 1, 1, ?3, ?4, ?5, ?6)`
      )
      .bind(slug, starterConfig.nombre, pinHash, salt, JSON.stringify(starterConfig), nowIso)
      .run();

    await logAudit(db, {
      slug,
      actor: 'master',
      action: 'create_client',
      details: `Creado "${starterConfig.nombre}"`,
    });

    return jsonResponse({ ok: true, slug }, 201);
  }

  if (action === 'toggle_active') {
    const activo = Number(body?.activo) === 1 ? 1 : 0;
    const res = await db
      .prepare('UPDATE clients SET activo = ?1, updated_at = ?2 WHERE slug = ?3')
      .bind(activo, nowIso, slug)
      .run();

    if ((res?.meta?.changes ?? 0) === 0) {
      return jsonResponse({ ok: false, error: 'Cliente no encontrado.' }, 404);
    }

    await logAudit(db, {
      slug,
      actor: 'master',
      action: activo === 1 ? 'activate_client' : 'suspend_client',
      details: activo === 1 ? 'Servicio reactivado' : 'Kill-Switch activado (pausado)',
    });

    return jsonResponse({ ok: true, slug, activo });
  }

  if (action === 'reset_pin') {
    const newPin = String(body?.newPin || '').trim();
    if (!/^\d{6,12}$/.test(newPin)) {
      return jsonResponse(
        { ok: false, error: 'La nueva clave es muy corta o contiene caracteres no numéricos.' },
        400
      );
    }

    const salt = generateSaltHex();
    const pinHash = await hashPinWithSalt(newPin, salt, secret);

    const res = await db
      .prepare(
        'UPDATE clients SET pin_hash = ?1, pin_salt = ?2, updated_at = ?3 WHERE slug = ?4'
      )
      .bind(pinHash, salt, nowIso, slug)
      .run();

    if ((res?.meta?.changes ?? 0) === 0) {
      return jsonResponse({ ok: false, error: 'Cliente no encontrado.' }, 404);
    }

    // Limpiar posibles bloqueos por intentos previos de ese negocio
    await db
      .prepare('DELETE FROM login_attempts WHERE key LIKE ?1')
      .bind(`${slug}:%`)
      .run();

    await logAudit(db, {
      slug,
      actor: 'master',
      action: 'reset_pin',
      details: 'PIN restablecido por administrador maestro',
    });

    return jsonResponse({ ok: true, slug });
  }

  if (action === 'delete') {
    const res = await db
      .prepare('DELETE FROM clients WHERE slug = ?1')
      .bind(slug)
      .run();

    if ((res?.meta?.changes ?? 0) === 0) {
      return jsonResponse({ ok: false, error: 'Cliente no encontrado.' }, 404);
    }

    await logAudit(db, {
      slug,
      actor: 'master',
      action: 'delete_client',
      details: 'Cliente eliminado definitivamente',
    });

    return jsonResponse({ ok: true, slug });
  }

  return jsonResponse({ ok: false, error: `Acción no reconocida: ${action}` }, 400);
}
