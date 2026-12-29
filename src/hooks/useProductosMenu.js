import { useCallback, useEffect, useMemo, useState } from 'react';
import { normalizeProductos, parseGoogleSheetCsv } from '../utils/csvParser';

const CACHE_KEY_PREFIX = 'cartaqr_2027_csv_cache_v1_';

function readCachedMenu(slug, sheetUrl) {
  if (typeof window === 'undefined' || !sheetUrl) return null;
  try {
    const raw = window.localStorage.getItem(`${CACHE_KEY_PREFIX}${slug}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      parsed.sheetUrl === sheetUrl &&
      Array.isArray(parsed.productos) &&
      parsed.productos.length > 0
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCachedMenu(slug, sheetUrl, productos) {
  if (typeof window === 'undefined' || !sheetUrl) return;
  try {
    window.localStorage.setItem(
      `${CACHE_KEY_PREFIX}${slug}`,
      JSON.stringify({
        sheetUrl,
        productos,
        updatedAt: Date.now(),
      })
    );
  } catch {
    // Ignorar errores de almacenamiento
  }
}

/**
 * Gestiona la carga en tiempo real desde Google Sheets CSV con:
 * - Caché instantánea (Stale-While-Revalidate en localStorage)
 * - Skeleton loader elegante cuando aún no hay caché o se fuerza recarga visual
 * - Fallback automático a `cliente.fallbackProductos` si no hay URL o falla la red
 */
export function useProductosMenu(cliente, slug) {
  const fallbackList = useMemo(
    () => normalizeProductos(cliente?.fallbackProductos || [], slug),
    [cliente, slug]
  );

  const sheetUrl = (cliente?.sheetCsvUrl || '').trim();

  const [state, setState] = useState(() => {
    if (!sheetUrl) {
      return {
        productos: fallbackList,
        isLoading: false,
        isRefreshing: false,
        source: 'fallback',
        lastUpdated: null,
        error: null,
      };
    }

    const cached = readCachedMenu(slug, sheetUrl);
    if (cached) {
      return {
        productos: cached.productos,
        isLoading: false,
        isRefreshing: true,
        source: 'cache',
        lastUpdated: cached.updatedAt,
        error: null,
      };
    }

    return {
      productos: [],
      isLoading: true,
      isRefreshing: false,
      source: 'loading',
      lastUpdated: null,
      error: null,
    };
  });

  const syncMenu = useCallback(
    async ({ showSkeleton = false } = {}) => {
      if (!sheetUrl) {
        if (showSkeleton) {
          setState((prev) => ({ ...prev, isLoading: true, error: null }));
          await new Promise((resolve) => setTimeout(resolve, 380));
        }
        setState({
          productos: fallbackList,
          isLoading: false,
          isRefreshing: false,
          source: 'fallback',
          lastUpdated: Date.now(),
          error: null,
        });
        return;
      }

      const cached = !showSkeleton ? readCachedMenu(slug, sheetUrl) : null;
      if (cached) {
        setState({
          productos: cached.productos,
          isLoading: false,
          isRefreshing: true,
          source: 'cache',
          lastUpdated: cached.updatedAt,
          error: null,
        });
      } else {
        setState((prev) => ({
          ...prev,
          isLoading: true,
          isRefreshing: false,
          error: null,
        }));
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 9000);

      try {
        // Bust de caché HTTP sutil para obtener ediciones recientes del Google Sheet
        const separator = sheetUrl.includes('?') ? '&' : '?';
        const fetchUrl = `${sheetUrl}${separator}_t=${Math.floor(Date.now() / 15000)}`;

        const response = await fetch(fetchUrl, {
          signal: controller.signal,
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const csvText = await response.text();
        const parsedProducts = parseGoogleSheetCsv(csvText, slug);

        if (parsedProducts.length === 0) {
          throw new Error('El Google Sheet no contiene productos válidos.');
        }

        writeCachedMenu(slug, sheetUrl, parsedProducts);

        setState({
          productos: parsedProducts,
          isLoading: false,
          isRefreshing: false,
          source: 'sheet',
          lastUpdated: Date.now(),
          error: null,
        });
      } catch (err) {
        const cachedFallback = readCachedMenu(slug, sheetUrl);
        if (cachedFallback) {
          setState({
            productos: cachedFallback.productos,
            isLoading: false,
            isRefreshing: false,
            source: 'cache',
            lastUpdated: cachedFallback.updatedAt,
            error: 'Sin conexión reciente; mostrando última versión guardada.',
          });
        } else {
          setState({
            productos: fallbackList,
            isLoading: false,
            isRefreshing: false,
            source: 'fallback',
            lastUpdated: Date.now(),
            error:
              err?.name === 'AbortError'
                ? 'Tiempo de espera agotado; mostrando catálogo de respaldo.'
                : 'No se pudo conectar al Sheet; mostrando catálogo local.',
          });
        }
      } finally {
        clearTimeout(timeoutId);
      }
    },
    [sheetUrl, slug, fallbackList]
  );

  useEffect(() => {
    syncMenu({ showSkeleton: false });
  }, [syncMenu]);

  return {
    ...state,
    refreshMenu: () => syncMenu({ showSkeleton: true }),
  };
}
