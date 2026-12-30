import {
  buildSessionCookieHeader,
  checkRateLimit,
  clearLoginAttempts,
  getClientIp,
  getMasterKey,
  getServerSecret,
  hashPinWithSalt,
  jsonResponse,
  logAudit,
  recordFailedLogin,
  sanitizeSlug,
  signSessionToken,
  timingSafeEqualStr,
} from '../_auth.js';

export async function onRequestPost(context) {
  const db = context.env?.DB;
  if (!db) {
    return jsonResponse(
      { ok: false, error: 'Base de datos D1 (DB) no vinculada en este entorno.' },
      503
    );
  }

  let body;
  try {
    body = await context.request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'JSON inválido.' }, 400);
  }

  const ip = getClientIp(context.request);
  const secret = getServerSecret(context.env);

  // 1) Autenticación de Panel Maestro (/master)
  if (body?.masterKey !== undefined) {
    const rateKey = `master:${ip}`;
    const limit = await checkRateLimit(db, rateKey);
    if (limit.blocked) {
      return jsonResponse(
        {
          ok: false,
          error: `Demasiados intentos fallidos. Bloqueado por ${limit.minutesLeft} min.`,
        },
        429
      );
    }

    const providedKey = String(body.masterKey || '').trim();
    const expectedKey = getMasterKey(context.env);

    // Hash ambos lados a longitud fija 64-hex para comparación en tiempo constante
    const [providedDigest, expectedDigest] = await Promise.all([
      hashPinWithSalt(providedKey, 'master-salt', secret),
      hashPinWithSalt(expectedKey, 'master-salt', secret),
    ]);

    if (!providedKey || !timingSafeEqualStr(providedDigest, expectedDigest)) {
      await recordFailedLogin(db, rateKey);
      return jsonResponse({ ok: false, error: 'Clave maestra incorrecta.' }, 401);
    }

    await clearLoginAttempts(db, rateKey);
    await logAudit(db, {
      slug: null,
      actor: 'master',
      action: 'master_login',
      details: `IP ${ip}`,
    });

    const token = await signSessionToken({ sub: 'master', role: 'master' }, context.env);
    return jsonResponse(
      { ok: true, role: 'master' },
      200,
      { 'Set-Cookie': buildSessionCookieHeader(token, context.request) }
    );
  }

  // 2) Autenticación de Dueño de Negocio (/<slug>/admin)
  const slug = sanitizeSlug(body?.slug);
  const pin = String(body?.pin || '').trim();

  if (!slug || !pin) {
    return jsonResponse({ ok: false, error: 'Ingresa el identificador y la clave de acceso.' }, 400);
  }

  const rateKey = `${slug}:${ip}`;
  const limit = await checkRateLimit(db, rateKey);
  if (limit.blocked) {
    return jsonResponse(
      {
        ok: false,
        error: `Cuenta bloqueada temporalmente tras 5 intentos fallidos. Intenta en ${limit.minutesLeft} min.`,
      },
      429
    );
  }

  const clientRow = await db
    .prepare('SELECT slug, nombre, activo, pin_hash, pin_salt FROM clients WHERE slug = ?1')
    .bind(slug)
    .first();

  if (!clientRow) {
    await recordFailedLogin(db, rateKey);
    return jsonResponse({ ok: false, error: 'Identificador o clave incorrectos.' }, 401);
  }

  const computedHash = await hashPinWithSalt(pin, clientRow.pin_salt, secret);
  if (!timingSafeEqualStr(computedHash, clientRow.pin_hash)) {
    await recordFailedLogin(db, rateKey);
    return jsonResponse({ ok: false, error: 'Identificador o clave incorrectos.' }, 401);
  }

  await clearLoginAttempts(db, rateKey);
  await logAudit(db, {
    slug,
    actor: 'owner',
    action: 'admin_login',
    details: `IP ${ip}`,
  });

  const token = await signSessionToken({ sub: slug, role: 'admin' }, context.env);
  return jsonResponse(
    { ok: true, role: 'admin', slug },
    200,
    { 'Set-Cookie': buildSessionCookieHeader(token, context.request) }
  );
}
