import { jsonResponse } from './_auth.js';

const memCache = new Map();
const MAX_MEM_ENTRIES = 2500;

const GLOSSARY_FALLBACK = {
  Destacados: 'Featured',
  'Menú Principal': 'Main Menu',
  Acompañamientos: 'Sides',
  'Malteadas & Bebidas': 'Shakes & Drinks',
  Postres: 'Desserts',
  'Cafés de Especialidad': 'Specialty Coffee',
  'Bebidas Frías': 'Cold Drinks',
  'Desayunos & Brunch': 'Breakfast & Brunch',
  'Panadería & Repostería': 'Bakery & Pastry',
  'Pollo & Sandwiches': 'Chicken & Sandwiches',
  Bebidas: 'Drinks',
  Entradas: 'Starters',
  'Platos Fuertes': 'Main Courses',
  Servicios: 'Services',
  'Solo hamburguesa': 'Burger only',
  'Solo sándwich': 'Sandwich only',
  'Bien asada': 'Well done',
  'Leche entera fresca': 'Fresh whole milk',
  'Leche deslactosada': 'Lactose-free milk',
  'Bebida de almendras o avena': 'Almond or oat milk',
};

function rememberInMemory(key, val) {
  if (memCache.size >= MAX_MEM_ENTRIES) {
    const firstKey = memCache.keys().next().value;
    if (firstKey !== undefined) memCache.delete(firstKey);
  }
  memCache.set(key, val);
}

async function sha256Short(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  const arr = new Uint8Array(buf);
  let hex = '';
  for (let i = 0; i < 12; i += 1) {
    hex += arr[i].toString(16).padStart(2, '0');
  }
  return hex;
}

async function translateSingleText(text, source, target) {
  if (target === 'en' && GLOSSARY_FALLBACK[text]) {
    return GLOSSARY_FALLBACK[text];
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4200);
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
      source
    )}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(text)}`;

    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Accept: 'application/json',
      },
    });

    if (!res.ok) return text;
    const data = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) return text;

    const joined = data[0]
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
      .join('')
      .trim();

    return joined || text;
  } catch {
    return GLOSSARY_FALLBACK[text] || text;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * POST /api/translate
 * Traduce textos dinámicos del catálogo (categorías, platos, descripciones, opciones)
 * con caché en memoria + Cloudflare Edge Cache y fallback seguro al texto original.
 */
export async function onRequestPost(context) {
  try {
    let body;
    try {
      body = await context.request.json();
    } catch {
      return jsonResponse({ ok: false, error: 'JSON inválido.' }, 400);
    }

    const source = String(body?.source || 'es').slice(0, 5).toLowerCase();
    const target = String(body?.target || 'en').slice(0, 5).toLowerCase();
    const rawTexts = Array.isArray(body?.texts) ? body.texts : [];

    if (source === target || rawTexts.length === 0) {
      return jsonResponse({ ok: true, translations: {} });
    }

    // Deduplicar y limitar longitud para proteger cuota de CPU y red
    const uniqueTexts = [];
    const seen = new Set();
    for (const item of rawTexts) {
      const clean = String(item ?? '').trim().slice(0, 420);
      if (!clean || /^[\d\s$.,+-]+$/.test(clean) || seen.has(clean)) continue;
      seen.add(clean);
      uniqueTexts.push(clean);
      if (uniqueTexts.length >= 140) break;
    }

    const translations = {};
    const toTranslate = [];
    const edgeCache = typeof caches !== 'undefined' ? caches.default : null;

    for (const txt of uniqueTexts) {
      const memKey = `${source}:${target}:${txt}`;
      if (memCache.has(memKey)) {
        translations[txt] = memCache.get(memKey);
        continue;
      }

      if (edgeCache) {
        try {
          const hash = await sha256Short(memKey);
          const cacheReq = new Request(`https://cartaqr-translate.cache/${hash}`);
          const hit = await edgeCache.match(cacheReq);
          if (hit) {
            const val = await hit.text();
            if (val) {
              rememberInMemory(memKey, val);
              translations[txt] = val;
              continue;
            }
          }
        } catch {
          // Continuar sin bloquear si falla lectura de caché
        }
      }

      toTranslate.push(txt);
    }

    // Traducir en lotes controlados de 10 en paralelo para máxima velocidad sin saturar conexiones
    const BATCH_SIZE = 10;
    for (let i = 0; i < toTranslate.length; i += BATCH_SIZE) {
      const chunk = toTranslate.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        chunk.map((txt) => translateSingleText(txt, source, target))
      );

      await Promise.all(
        chunk.map(async (txt, idx) => {
          const translated = results[idx] || txt;
          const memKey = `${source}:${target}:${txt}`;
          translations[txt] = translated;
          rememberInMemory(memKey, translated);

          if (edgeCache && translated !== txt) {
            try {
              const hash = await sha256Short(memKey);
              const cacheReq = new Request(`https://cartaqr-translate.cache/${hash}`);
              await edgeCache.put(
                cacheReq,
                new Response(translated, {
                  headers: {
                    'Content-Type': 'text/plain; charset=utf-8',
                    'Cache-Control': 'public, max-age=604800',
                  },
                })
              );
            } catch {
              // Ignorar error de escritura en caché
            }
          }
        })
      );
    }

    return jsonResponse({ ok: true, translations });
  } catch {
    return jsonResponse({ ok: true, translations: {} });
  }
}
