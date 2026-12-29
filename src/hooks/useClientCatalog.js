import { useCallback, useEffect, useState } from 'react';
import { getSeedCliente, sanitizeSlug } from '../data/seedClientes';

const KV_CACHE_PREFIX = 'cartaqr_2027_kv_client_v2_';

function readLocalClientCache(slug) {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${KV_CACHE_PREFIX}${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.data && Array.isArray(parsed.data.productos)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeLocalClientCache(slug, data, source) {
  if (typeof window === 'undefined' || !data) return;
  try {
    window.localStorage.setItem(
      `${KV_CACHE_PREFIX}${slug}`,
      JSON.stringify({
        data,
        source,
        updatedAt: Date.now(),
      })
    );
  } catch {
    // Ignorar errores de almacenamiento
  }
}

/**
 * Carga y sincroniza en tiempo real el perfil completo y productos del cliente
 * desde `GET /api/menu?c=<slug>` (Cloudflare Pages Functions + MENUS_KV),
 * con respaldo automático a `seedClientes.js`.
 */
export function useClientCatalog(rawSlug) {
  const slug = sanitizeSlug(rawSlug);

  const [state, setState] = useState(() => {
    const cached = readLocalClientCache(slug);
    if (cached) {
      return {
        cliente: cached.data,
        resolvedSlug: cached.data.slug || slug,
        isLoading: false,
        isRefreshing: true,
        source: cached.source || 'cache',
        error: null,
      };
    }

    const seed = getSeedCliente(slug);
    return {
      cliente: seed,
      resolvedSlug: seed.slug || slug,
      isLoading: true,
      isRefreshing: false,
      source: 'seed',
      error: null,
    };
  });

  const fetchCatalog = useCallback(
    async ({ showSkeleton = false } = {}) => {
      const cached = !showSkeleton ? readLocalClientCache(slug) : null;
      const seedFallback = getSeedCliente(slug);

      if (showSkeleton || !cached) {
        setState((prev) => ({
          ...prev,
          cliente: cached?.data || seedFallback,
          resolvedSlug: cached?.data?.slug || seedFallback.slug,
          isLoading: showSkeleton || !cached,
          isRefreshing: Boolean(cached),
          error: null,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          cliente: cached.data,
          resolvedSlug: cached.data.slug || slug,
          isLoading: false,
          isRefreshing: true,
          error: null,
        }));
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      try {
        const response = await fetch(`/api/menu?c=${encodeURIComponent(slug)}`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
          signal: controller.signal,
        });

        const contentType = response.headers.get('content-type') || '';
        if (!response.ok || !contentType.includes('application/json')) {
          throw new Error(`API unavailable (${response.status})`);
        }

        const payload = await response.json();
        if (!payload?.ok || !payload?.data) {
          throw new Error(payload?.error || 'Respuesta inválida del servidor');
        }

        const effectiveSlug = payload.slug || slug;
        writeLocalClientCache(effectiveSlug, payload.data, payload.source || 'kv');

        setState({
          cliente: payload.data,
          resolvedSlug: effectiveSlug,
          isLoading: false,
          isRefreshing: false,
          source: payload.source || 'kv',
          error: null,
        });
      } catch {
        // Fallback limpio a caché reciente o seed local si aún no corre en Pages Functions
        const fallbackCache = readLocalClientCache(slug);
        if (fallbackCache) {
          setState({
            cliente: fallbackCache.data,
            resolvedSlug: fallbackCache.data.slug || slug,
            isLoading: false,
            isRefreshing: false,
            source: fallbackCache.source || 'cache',
            error: null,
          });
        } else {
          setState({
            cliente: seedFallback,
            resolvedSlug: seedFallback.slug,
            isLoading: false,
            isRefreshing: false,
            source: 'seed',
            error: null,
          });
        }
      } finally {
        clearTimeout(timeoutId);
      }
    },
    [slug]
  );

  useEffect(() => {
    fetchCatalog({ showSkeleton: false });
  }, [fetchCatalog]);

  const applySavedClientData = useCallback(
    (newClientData) => {
      if (!newClientData) return;
      const effectiveSlug = newClientData.slug || slug;
      writeLocalClientCache(effectiveSlug, newClientData, 'kv');
      setState({
        cliente: newClientData,
        resolvedSlug: effectiveSlug,
        isLoading: false,
        isRefreshing: false,
        source: 'kv',
        error: null,
      });
    },
    [slug]
  );

  return {
    ...state,
    refreshCatalog: () => fetchCatalog({ showSkeleton: true }),
    applySavedClientData,
  };
}
