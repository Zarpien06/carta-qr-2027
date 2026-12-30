const SESSION_COOKIE_NAME = 'cartaqr_session';
const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 horas
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutos

const encoder = new TextEncoder();

export function getServerSecret(env) {
  return String(env?.SESSION_SECRET || 'dev-secret-change-in-cf');
}

export function getMasterKey(env) {
  return String(env?.MASTER_KEY || 'OSCAR-MASTER-2027');
}

export function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
      ...extraHeaders,
    },
  });
}

export function sanitizeSlug(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/(^-+|-+$)/g, '')
    .slice(0, 60);
}

function bytesToHex(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function bytesToBase64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64url) {
  const padded = String(b64url || '')
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(String(b64url || '').length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function generateSaltHex() {
  const random = new Uint8Array(16);
  crypto.getRandomValues(random);
  return bytesToHex(random);
}

/**
 * Hash rápido (< 1 ms CPU) con SHA-256 + salt por cliente + secreto del servidor.
 */
export async function hashPinWithSalt(pin, salt, secret) {
  const material = encoder.encode(`${String(pin)}:${String(salt)}:${String(secret)}`);
  const digest = await crypto.subtle.digest('SHA-256', material);
  return bytesToHex(new Uint8Array(digest));
}

/**
 * Comparación en tiempo constante para evitar ataques de timing.
 */
export function timingSafeEqualStr(a, b) {
  const strA = String(a || '');
  const strB = String(b || '');
  if (strA.length !== strB.length) return false;
  let diff = 0;
  for (let i = 0; i < strA.length; i += 1) {
    diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  }
  return diff === 0;
}

async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signSessionToken({ sub, role }, env) {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    sub: String(sub),
    role: role === 'master' ? 'master' : 'admin',
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
  };
  const payloadBytes = encoder.encode(JSON.stringify(payload));
  const payloadB64 = bytesToBase64Url(payloadBytes);

  const key = await importHmacKey(getServerSecret(env));
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadB64));
  const sigB64 = bytesToBase64Url(new Uint8Array(sigBuffer));

  return `${payloadB64}.${sigB64}`;
}

export async function verifySessionToken(token, env) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadB64, sigB64] = parts;
  try {
    const key = await importHmacKey(getServerSecret(env));
    const sigBytes = base64UrlToBytes(sigB64);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      encoder.encode(payloadB64)
    );
    if (!valid) return null;

    const payloadJson = new TextDecoder().decode(base64UrlToBytes(payloadB64));
    const payload = JSON.parse(payloadJson);
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload || typeof payload.exp !== 'number' || payload.exp <= nowSec) {
      return null;
    }
    return {
      sub: String(payload.sub || ''),
      role: payload.role === 'master' ? 'master' : 'admin',
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

function isLocalhostRequest(request) {
  try {
    const host = new URL(request.url).hostname;
    return host === 'localhost' || host === '127.0.0.1';
  } catch {
    return false;
  }
}

export function buildSessionCookieHeader(token, request) {
  const secureAttr = isLocalhostRequest(request) ? '' : ' Secure;';
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly;${secureAttr} SameSite=Lax; Path=/; Max-Age=${SESSION_TTL_SECONDS}`;
}

export function buildLogoutCookieHeader(request) {
  const secureAttr = isLocalhostRequest(request) ? '' : ' Secure;';
  return `${SESSION_COOKIE_NAME}=; HttpOnly;${secureAttr} SameSite=Lax; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
}

export async function getSessionFromRequest(request, env) {
  const cookieHeader = request.headers.get('Cookie') || '';
  if (!cookieHeader) return null;

  const cookies = cookieHeader.split(';');
  for (const part of cookies) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    if (name === SESSION_COOKIE_NAME) {
      const value = part.slice(idx + 1).trim();
      return verifySessionToken(value, env);
    }
  }
  return null;
}

export function getClientIp(request) {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'local'
  );
}

/**
 * Rate limit en D1 (`login_attempts`): bloquea 15 min tras 5 intentos fallidos por `target + ip`.
 */
export async function checkRateLimit(db, rateKey) {
  if (!db) return { blocked: false, attempts: 0 };
  const now = Date.now();
  const row = await db
    .prepare('SELECT attempts, locked_until FROM login_attempts WHERE key = ?1')
    .bind(rateKey)
    .first();

  if (!row) return { blocked: false, attempts: 0 };

  const lockedUntil = Number(row.locked_until) || 0;
  if (lockedUntil > now) {
    const minutesLeft = Math.max(1, Math.ceil((lockedUntil - now) / 60000));
    return {
      blocked: true,
      minutesLeft,
      lockedUntil,
    };
  }

  // Si el bloqueo anterior ya expiró, reiniciar contador
  if (lockedUntil > 0 && lockedUntil <= now) {
    await db.prepare('DELETE FROM login_attempts WHERE key = ?1').bind(rateKey).run();
    return { blocked: false, attempts: 0 };
  }

  return { blocked: false, attempts: Number(row.attempts) || 0 };
}

export async function recordFailedLogin(db, rateKey) {
  if (!db) return;
  const now = Date.now();
  const row = await db
    .prepare('SELECT attempts, locked_until FROM login_attempts WHERE key = ?1')
    .bind(rateKey)
    .first();

  const prevAttempts =
    row && Number(row.locked_until || 0) <= now ? Number(row.attempts) || 0 : 0;
  const nextAttempts = prevAttempts + 1;
  const lockedUntil = nextAttempts >= MAX_LOGIN_ATTEMPTS ? now + LOCKOUT_DURATION_MS : 0;

  await db
    .prepare(
      `INSERT INTO login_attempts (key, attempts, locked_until)
       VALUES (?1, ?2, ?3)
       ON CONFLICT(key) DO UPDATE SET attempts = ?2, locked_until = ?3`
    )
    .bind(rateKey, nextAttempts, lockedUntil)
    .run();
}

export async function clearLoginAttempts(db, rateKey) {
  if (!db) return;
  await db.prepare('DELETE FROM login_attempts WHERE key = ?1').bind(rateKey).run();
}

export async function logAudit(db, { slug = null, actor = 'system', action, details = '' }) {
  if (!db) return;
  try {
    await db
      .prepare(
        `INSERT INTO audit_logs (slug, actor, action, details, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5)`
      )
      .bind(slug, actor, action, String(details).slice(0, 500), new Date().toISOString())
      .run();
  } catch {
    // No interrumpir flujo principal por fallo secundario de log
  }
}

/**
 * Sanitiza la estructura completa de `config_json` de un negocio.
 */
export function sanitizeClientConfig(rawConfig, slug, fallbackBase = {}) {
  const src = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
  const base = fallbackBase && typeof fallbackBase === 'object' ? fallbackBase : {};

  const cleanPrice = (val) => {
    if (typeof val === 'number') return Number.isFinite(val) ? Math.max(0, Math.round(val)) : 0;
    const digits = String(val ?? '')
      .replace(/[.,]\d{2}$/, '')
      .replace(/[^\d]/g, '');
    const n = Number.parseInt(digits, 10);
    return Number.isFinite(n) ? Math.max(0, n) : 0;
  };

  const rawLayout = String(src.layout || base.layout || 'tarjetas').toLowerCase();
  const layout = ['lista', 'tarjetas'].includes(rawLayout) ? rawLayout : 'tarjetas';

  const rawEstilo = String(src.estilo || base.estilo || 'claro').toLowerCase();
  const estilo = ['urbano', 'claro', 'editorial'].includes(rawEstilo) ? rawEstilo : 'claro';

  const rawModo = String(src.modoOperacion || base.modoOperacion || 'whatsapp').toLowerCase();
  const carritoActivo =
    src.carritoActivo !== undefined
      ? Boolean(src.carritoActivo)
      : base.carritoActivo !== undefined
      ? Boolean(base.carritoActivo)
      : rawModo !== 'solo_carta';
  const modoOperacion = carritoActivo ? 'whatsapp' : 'solo_carta';

  const pedidosPausados =
    src.pedidosPausados !== undefined
      ? Boolean(src.pedidosPausados)
      : src.pausarPedidosHoy !== undefined
      ? Boolean(src.pausarPedidosHoy)
      : Boolean(base.pedidosPausados ?? base.pausarPedidosHoy ?? false);

  const habilitarDomicilio =
    src.habilitarDomicilio !== undefined
      ? Boolean(src.habilitarDomicilio)
      : base.habilitarDomicilio !== undefined
      ? Boolean(base.habilitarDomicilio)
      : true;

  const habilitarRecoger =
    src.habilitarRecoger !== undefined
      ? Boolean(src.habilitarRecoger)
      : base.habilitarRecoger !== undefined
      ? Boolean(base.habilitarRecoger)
      : true;

  const habilitarEnLocal =
    src.habilitarEnLocal !== undefined
      ? Boolean(src.habilitarEnLocal)
      : base.habilitarEnLocal !== undefined
      ? Boolean(base.habilitarEnLocal)
      : true;

  const habilitarFechaHoraSugerida =
    src.habilitarFechaHoraSugerida !== undefined
      ? Boolean(src.habilitarFechaHoraSugerida)
      : base.habilitarFechaHoraSugerida !== undefined
      ? Boolean(base.habilitarFechaHoraSugerida)
      : false;

  const textoBotonWhatsapp = String(
    src.textoBotonWhatsapp ?? base.textoBotonWhatsapp ?? ''
  )
    .trim()
    .slice(0, 80);

  const tituloCartaPdf = String(src.tituloCartaPdf ?? base.tituloCartaPdf ?? '')
    .trim()
    .slice(0, 80);

  const rawTema = String(
    src.temaPorDefecto ?? base.temaPorDefecto ?? (estilo === 'urbano' ? 'oscuro' : 'claro')
  ).toLowerCase();
  const temaPorDefecto = rawTema === 'oscuro' ? 'oscuro' : 'claro';

  const permitirCambioTema =
    src.permitirCambioTema !== undefined
      ? Boolean(src.permitirCambioTema)
      : base.permitirCambioTema !== undefined
      ? Boolean(base.permitirCambioTema)
      : true;

  const bilingue =
    src.bilingue !== undefined
      ? Boolean(src.bilingue)
      : base.bilingue !== undefined
      ? Boolean(base.bilingue)
      : false;

  const mostrarBuscador =
    src.mostrarBuscador !== undefined
      ? Boolean(src.mostrarBuscador)
      : base.mostrarBuscador !== undefined
      ? Boolean(base.mostrarBuscador)
      : true;

  const rawHex = String(src.colorPrimario || base.colorPrimario || '#D97706').trim();
  const colorPrimario = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(rawHex)
    ? rawHex.toUpperCase()
    : '#D97706';

  let cleanWhatsapp = String(src.whatsapp ?? base.whatsapp ?? '')
    .replace(/[^\d]/g, '');
  if (cleanWhatsapp.length === 10 && cleanWhatsapp.startsWith('3')) {
    cleanWhatsapp = `57${cleanWhatsapp}`;
  }

  const rawPagos = src.pagos && typeof src.pagos === 'object' ? src.pagos : base.pagos || {};
  const pagos = {
    aceptaEfectivo:
      rawPagos.aceptaEfectivo !== undefined ? Boolean(rawPagos.aceptaEfectivo) : true,
    aceptaTransferencia:
      rawPagos.aceptaTransferencia !== undefined ? Boolean(rawPagos.aceptaTransferencia) : true,
    llaveBreB: String(rawPagos.llaveBreB ?? '').trim().slice(0, 80),
    etiquetaLlave:
      String(rawPagos.etiquetaLlave ?? 'Llave Bre-B / Nequi / Daviplata').trim().slice(0, 60) ||
      'Llave Bre-B / Nequi / Daviplata',
    titularCuenta: String(rawPagos.titularCuenta ?? '').trim().slice(0, 80),
  };

  const rawZonas = Array.isArray(src.zonasDomicilio)
    ? src.zonasDomicilio
    : Array.isArray(base.zonasDomicilio)
    ? base.zonasDomicilio
    : [];

  const zonasDomicilio = rawZonas
    .map((z, idx) => {
      const nombre = String(z?.nombre || '').trim();
      if (!nombre) return null;
      return {
        id: String(z?.id || `zona-${idx + 1}`).trim(),
        nombre: nombre.slice(0, 80),
        precio: cleanPrice(z?.precio),
        pedidoMinimo: cleanPrice(z?.pedidoMinimo),
      };
    })
    .filter(Boolean);

  const rawProductos = Array.isArray(src.productos)
    ? src.productos
    : Array.isArray(base.productos)
    ? base.productos
    : [];

  const productos = rawProductos
    .map((p, idx) => {
      const nombre = String(p?.nombre || '').trim();
      if (!nombre) return null;

      const grupos = Array.isArray(p?.gruposOpciones)
        ? p.gruposOpciones
            .map((g) => {
              const gNombre = String(g?.nombre || '').trim();
              if (!gNombre) return null;
              const opciones = Array.isArray(g?.opciones)
                ? g.opciones
                    .map((o) => {
                      const oNombre = String(o?.nombre || '').trim();
                      if (!oNombre) return null;
                      return {
                        nombre: oNombre.slice(0, 80),
                        precio: cleanPrice(o?.precio),
                      };
                    })
                    .filter(Boolean)
                : [];
              if (opciones.length === 0) return null;

              const obligatorio = Boolean(g?.obligatorio);
              const min = obligatorio
                ? Math.max(1, Math.min(opciones.length, Number.parseInt(g?.min, 10) || 1))
                : Math.max(0, Number.parseInt(g?.min, 10) || 0);
              const max = Math.max(
                min,
                Math.min(opciones.length, Number.parseInt(g?.max, 10) || 1)
              );

              return {
                nombre: gNombre.slice(0, 80),
                obligatorio,
                min,
                max,
                opciones,
              };
            })
            .filter(Boolean)
        : [];

      return {
        id: String(p?.id || `${slug}-p-${idx + 1}`).trim(),
        categoria: (String(p?.categoria || '').trim() || 'Menú Principal').slice(0, 60),
        nombre: nombre.slice(0, 120),
        nombreEn: String(p?.nombreEn || '').trim().slice(0, 120),
        descripcion: String(p?.descripcion || '').trim().slice(0, 360),
        descripcionEn: String(p?.descripcionEn || '').trim().slice(0, 360),
        precio: cleanPrice(p?.precio),
        imagen_url: String(p?.imagen_url || '').trim().slice(0, 500),
        disponible: p?.disponible !== undefined ? Boolean(p.disponible) : true,
        destacado: Boolean(p?.destacado),
        gruposOpciones: grupos,
      };
    })
    .filter(Boolean);

  return {
    slug,
    nombre: (String(src.nombre ?? base.nombre ?? 'Mi Negocio').trim() || 'Mi Negocio').slice(
      0,
      100
    ),
    subtitulo: String(src.subtitulo ?? base.subtitulo ?? '').trim().slice(0, 220),
    whatsapp: cleanWhatsapp,
    ciudad: String(src.ciudad ?? base.ciudad ?? 'Colombia').trim().slice(0, 80),
    direccionFisica: String(src.direccionFisica ?? base.direccionFisica ?? '').trim().slice(0, 120),
    horarioTexto: String(src.horarioTexto ?? src.horario ?? base.horarioTexto ?? '')
      .trim()
      .slice(0, 100),
    horaApertura: String(src.horaApertura ?? base.horaApertura ?? '').trim().slice(0, 5),
    horaCierre: String(src.horaCierre ?? base.horaCierre ?? '').trim().slice(0, 5),
    pausarPedidosHoy: pedidosPausados,
    pedidosPausados,
    mensajePausa:
      String(
        src.mensajePausa ??
          base.mensajePausa ??
          'Pedidos por WhatsApp pausados temporalmente hoy. Consulta nuestra carta.'
      )
        .trim()
        .slice(0, 180),
    layout,
    estilo,
    temaPorDefecto,
    permitirCambioTema,
    bilingue,
    mostrarBuscador,
    colorPrimario,
    logoEmoji: (String(src.logoEmoji ?? base.logoEmoji ?? '🍽️').trim() || '🍽️').slice(0, 8),
    logoUrl: String(src.logoUrl ?? base.logoUrl ?? '').trim().slice(0, 500),
    bannerUrl: String(src.bannerUrl ?? base.bannerUrl ?? '').trim().slice(0, 500),
    modoOperacion,
    carritoActivo,
    habilitarDomicilio,
    habilitarRecoger,
    habilitarEnLocal,
    habilitarFechaHoraSugerida,
    textoBotonWhatsapp,
    tituloCartaPdf,
    moneda: 'COP',
    pagos,
    zonasDomicilio,
    productos,
  };
}
