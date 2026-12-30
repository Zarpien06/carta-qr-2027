import {
  generateSaltHex,
  getServerSecret,
  getSessionFromRequest,
  hashPinWithSalt,
  jsonResponse,
  logAudit,
  sanitizeClientConfig,
  sanitizeSlug,
} from './_auth.js';
import { SEED_CLIENTES } from '../../src/data/seedClientes.js';

/**
 * GET /api/menu?c=<slug>
 * Lee desde Cloudflare D1 (`clients`). Nunca expone `pin_hash` ni `pin_salt`.
 * Si `activo === 0`, devuelve `{ ok: true, suspended: true, nombre }` al público.
 */
export async function onRequestGet(context) {
  try {
    const url = new URL(context.request.url);
    const slug = sanitizeSlug(url.searchParams.get('c') || 'demo-burger');
    const includeAdminDraft = url.searchParams.get('admin') === '1';
    const db = context.env?.DB;

    const session = await getSessionFromRequest(context.request, context.env);
    const canEdit = Boolean(
      session &&
        (session.role === 'master' || (session.role === 'admin' && session.sub === slug))
    );

    if (db) {
      const row = await db
        .prepare(
          'SELECT slug, nombre, activo, version, config_json, updated_at FROM clients WHERE slug = ?1'
        )
        .bind(slug)
        .first();

      if (!row) {
        return jsonResponse(
          { ok: false, notFound: true, slug, error: 'Este catálogo no existe.' },
          404
        );
      }

      const isActive = Number(row.activo) === 1;

      if (!isActive && !(canEdit && includeAdminDraft)) {
        return jsonResponse({
          ok: true,
          suspended: true,
          slug: row.slug,
          nombre: row.nombre,
          version: Number(row.version) || 1,
          updated_at: row.updated_at,
          canEdit,
        });
      }

      let parsedConfig = {};
      try {
        parsedConfig = JSON.parse(row.config_json);
      } catch {
        parsedConfig = { slug: row.slug, nombre: row.nombre, productos: [] };
      }

      return jsonResponse({
        ok: true,
        suspended: !isActive,
        slug: row.slug,
        nombre: row.nombre,
        activo: isActive ? 1 : 0,
        version: Number(row.version) || 1,
        updated_at: row.updated_at,
        canEdit,
        data: parsedConfig,
      });
    }

    // Fallback únicamente para desarrollo local sin D1 activo
    const seed = SEED_CLIENTES[slug];
    if (!seed) {
      return jsonResponse({ ok: false, notFound: true, error: 'No encontrado.' }, 404);
    }

    return jsonResponse({
      ok: true,
      suspended: false,
      slug,
      nombre: seed.nombre,
      activo: 1,
      version: 1,
      updated_at: seed.updatedAt || new Date().toISOString(),
      canEdit,
      data: seed,
    });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: 'Error al consultar el catálogo.', details: err?.message },
      500
    );
  }
}

/**
 * POST /api/menu?c=<slug>
 * Requiere cookie HttpOnly válida para ese `slug` o sesión `master`.
 * Aplica control de versiones optimista (`expectedVersion`), incrementa `version`,
 * permite cambiar PIN (>= 6 dígitos) y escribe en `audit_logs`.
 */
export async function onRequestPost(context) {
  try {
    const db = context.env?.DB;
    if (!db) {
      return jsonResponse({ ok: false, error: 'Base de datos D1 no disponible.' }, 503);
    }

    const url = new URL(context.request.url);
    const slug = sanitizeSlug(url.searchParams.get('c'));
    if (!slug) {
      return jsonResponse({ ok: false, error: 'Parámetro `c` requerido.' }, 400);
    }

    const session = await getSessionFromRequest(context.request, context.env);
    const authorized = Boolean(
      session &&
        (session.role === 'master' || (session.role === 'admin' && session.sub === slug))
    );

    if (!authorized) {
      return jsonResponse(
        { ok: false, error: 'Tu sesión expiró o no tienes permiso. Inicia sesión nuevamente.' },
        401
      );
    }

    let body;
    try {
      body = await context.request.json();
    } catch {
      return jsonResponse({ ok: false, error: 'Cuerpo JSON inválido.' }, 400);
    }

    const expectedVersion = Number(body?.expectedVersion);
    if (!Number.isInteger(expectedVersion) || expectedVersion < 1) {
      return jsonResponse(
        { ok: false, error: 'Se requiere `expectedVersion` entero para publicar cambios.' },
        400
      );
    }

    const currentRow = await db
      .prepare(
        'SELECT slug, nombre, activo, version, pin_hash, pin_salt, config_json FROM clients WHERE slug = ?1'
      )
      .bind(slug)
      .first();

    if (!currentRow) {
      return jsonResponse({ ok: false, error: 'Cliente no encontrado en D1.' }, 404);
    }

    const currentVersion = Number(currentRow.version) || 1;
    if (expectedVersion !== currentVersion) {
      return jsonResponse(
        {
          ok: false,
          conflict: true,
          currentVersion,
          error: `Conflicto de versión: el menú ya va en la versión ${currentVersion}. Recarga antes de publicar para no sobrescribir cambios.`,
        },
        409
      );
    }

    let existingConfig = {};
    try {
      existingConfig = JSON.parse(currentRow.config_json);
    } catch {
      existingConfig = {};
    }

    const cleanConfig = sanitizeClientConfig(body?.data, slug, existingConfig);

    let nextPinHash = currentRow.pin_hash;
    let nextPinSalt = currentRow.pin_salt;
    let changedPin = false;

    if (body?.newPin !== undefined && String(body.newPin).trim() !== '') {
      const cleanNewPin = String(body.newPin).trim();
      if (!/^\d{6,12}$/.test(cleanNewPin)) {
        return jsonResponse(
          { ok: false, error: 'La nueva clave es muy corta o contiene caracteres no numéricos.' },
          400
        );
      }
      nextPinSalt = generateSaltHex();
      nextPinHash = await hashPinWithSalt(
        cleanNewPin,
        nextPinSalt,
        getServerSecret(context.env)
      );
      changedPin = true;
    }

    const nowIso = new Date().toISOString();
    const nextVersion = currentVersion + 1;

    const updateRes = await db
      .prepare(
        `UPDATE clients
         SET nombre = ?1,
             version = version + 1,
             pin_hash = ?2,
             pin_salt = ?3,
             config_json = ?4,
             updated_at = ?5
         WHERE slug = ?6 AND version = ?7`
      )
      .bind(
        cleanConfig.nombre,
        nextPinHash,
        nextPinSalt,
        JSON.stringify(cleanConfig),
        nowIso,
        slug,
        currentVersion
      )
      .run();

    const changes = updateRes?.meta?.changes ?? 1;
    if (changes === 0) {
      return jsonResponse(
        {
          ok: false,
          conflict: true,
          error: 'Otro usuario publicó cambios simultáneamente. Recarga el panel.',
        },
        409
      );
    }

    await logAudit(db, {
      slug,
      actor: session.role === 'master' ? 'master' : 'owner',
      action: changedPin ? 'publish_menu_and_pin' : 'publish_menu',
      details: `v${nextVersion} · ${cleanConfig.productos.length} productos`,
    });

    return jsonResponse({
      ok: true,
      slug,
      version: nextVersion,
      updated_at: nowIso,
      changedPin,
      data: cleanConfig,
    });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: 'Error al publicar cambios en D1.', details: err?.message },
      500
    );
  }
}
