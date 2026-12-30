import { useEffect, useMemo, useState } from 'react';

const LOCAL_TR_CACHE_KEY = 'cartaqr_auto_en_v1';

function readLocalDict() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_TR_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveLocalDict(dict) {
  if (typeof window === 'undefined') return;
  try {
    const keys = Object.keys(dict);
    // Limitar tamaño máximo en localStorage para no saturar memoria en móviles antiguos
    const trimmed =
      keys.length > 1200
        ? Object.fromEntries(keys.slice(keys.length - 1000).map((k) => [k, dict[k]]))
        : dict;
    window.localStorage.setItem(LOCAL_TR_CACHE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignorar errores de cuota
  }
}

function collectTranslatableTexts(cliente) {
  if (!cliente) return [];
  const set = new Set();
  const add = (s) => {
    const clean = String(s ?? '').trim();
    if (clean && !/^[\d\s$.,+-]+$/.test(clean)) set.add(clean);
  };

  add(cliente.subtitulo);
  add(cliente.horarioTexto);
  add(cliente.mensajePausa);
  add(cliente.textoBotonWhatsapp);
  add(cliente.tituloCartaPdf);

  (cliente.zonasDomicilio || []).forEach((z) => add(z.nombre));

  (cliente.productos || []).forEach((p) => {
    add(p.categoria);
    add(p.nombre);
    add(p.descripcion);
    (p.gruposOpciones || []).forEach((g) => {
      add(g.nombre);
      (g.opciones || []).forEach((o) => add(o.nombre));
    });
  });

  return Array.from(set);
}

/**
 * Traduce automáticamente todo el contenido dinámico del negocio al activar `EN`,
 * reutilizando caché en `localStorage` + `POST /api/translate` sin doble trabajo del dueño.
 */
export function useAutoTranslateClient(cliente, lang) {
  const [dict, setDict] = useState(readLocalDict);
  const [isTranslating, setIsTranslating] = useState(false);

  const textsNeeded = useMemo(
    () => (lang === 'en' ? collectTranslatableTexts(cliente) : []),
    [cliente, lang]
  );

  useEffect(() => {
    if (lang !== 'en' || textsNeeded.length === 0) {
      setIsTranslating(false);
      return undefined;
    }

    const currentDict = readLocalDict();
    const missing = textsNeeded.filter((txt) => !currentDict[txt]);
    if (missing.length === 0) {
      setDict(currentDict);
      setIsTranslating(false);
      return undefined;
    }

    let cancelled = false;
    setIsTranslating(true);

    fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ texts: missing, source: 'es', target: 'en' }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (cancelled || !payload?.translations) return;
        const merged = { ...readLocalDict(), ...payload.translations };
        saveLocalDict(merged);
        setDict(merged);
      })
      .catch(() => {
        // Fallback silencioso al texto original en español
      })
      .finally(() => {
        if (!cancelled) setIsTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [lang, textsNeeded]);

  const displayCliente = useMemo(() => {
    if (!cliente || lang !== 'en') return cliente;
    const tr = (s) => {
      const clean = String(s ?? '').trim();
      if (!clean) return s;
      return dict[clean] || s;
    };

    return {
      ...cliente,
      subtitulo: tr(cliente.subtitulo),
      horarioTexto: tr(cliente.horarioTexto),
      mensajePausa: tr(cliente.mensajePausa),
      textoBotonWhatsapp: tr(cliente.textoBotonWhatsapp),
      tituloCartaPdf: tr(cliente.tituloCartaPdf),
      zonasDomicilio: (cliente.zonasDomicilio || []).map((z) => ({
        ...z,
        nombre: tr(z.nombre),
      })),
      productos: (cliente.productos || []).map((p) => ({
        ...p,
        categoriaOriginal: p.categoria,
        categoria: tr(p.categoria),
        nombreOriginal: p.nombre,
        nombre: p.nombreEn || tr(p.nombre),
        descripcion: p.descripcionEn || tr(p.descripcion),
        gruposOpciones: (p.gruposOpciones || []).map((g) => ({
          ...g,
          nombreOriginal: g.nombre,
          nombre: tr(g.nombre),
          opciones: (g.opciones || []).map((o) => ({
            ...o,
            nombreOriginal: o.nombre,
            nombre: tr(o.nombre),
          })),
        })),
      })),
    };
  }, [cliente, lang, dict]);

  return { displayCliente, isTranslating };
}
