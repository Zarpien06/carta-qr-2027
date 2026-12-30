import { useCallback, useEffect, useState } from 'react';
import { SEED_CLIENTES } from '../data/seedClientes';
import { withSafeClientDefaults } from '../utils/colombia';

export function useClientCatalog(slug, { forAdmin = false } = {}) {
  const [state, setState] = useState({
    cliente: null,
    version: 1,
    updatedAt: '',
    activo: 1,
    suspended: false,
    notFound: false,
    canEdit: false,
    isLoading: Boolean(slug),
    error: null,
  });

  const loadCatalog = useCallback(async () => {
    if (!slug) {
      setState((prev) => ({ ...prev, cliente: null, isLoading: false, error: null }));
      return null;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    const adminParam = forAdmin ? '&admin=1' : '';
    const url = `/api/menu?c=${encodeURIComponent(slug)}${adminParam}`;

    const fetchWithRetry = async () => {
      try {
        return await fetch(url, {
          method: 'GET',
          credentials: 'same-origin',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
      } catch (firstErr) {
        // Reintento automático único si la conexión móvil parpadea en primera carga
        await new Promise((r) => setTimeout(r, 450));
        return fetch(url, {
          method: 'GET',
          credentials: 'same-origin',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        }).catch(() => {
          throw firstErr;
        });
      }
    };

    try {
      const res = await fetchWithRetry();
      const contentType = res.headers.get('content-type') || '';

      if (!contentType.includes('application/json')) {
        const seed = SEED_CLIENTES[slug];
        if (!seed) {
          setState({
            cliente: null,
            version: 1,
            updatedAt: '',
            activo: 0,
            suspended: false,
            notFound: true,
            canEdit: false,
            isLoading: false,
            error: null,
          });
          return null;
        }
        const safeSeed = withSafeClientDefaults(seed, slug);
        const localPayload = {
          cliente: safeSeed,
          version: 1,
          updatedAt: new Date().toISOString(),
          activo: 1,
          suspended: false,
          notFound: false,
          canEdit: false,
          isLoading: false,
          error: null,
        };
        setState(localPayload);
        return localPayload;
      }

      const payload = await res.json();

      if (res.status === 404 || payload?.notFound) {
        setState({
          cliente: null,
          version: 1,
          updatedAt: '',
          activo: 0,
          suspended: false,
          notFound: true,
          canEdit: false,
          isLoading: false,
          error: payload?.error || 'Negocio no encontrado.',
        });
        return null;
      }

      if (!res.ok || !payload?.ok) {
        throw new Error(payload?.error || `HTTP ${res.status}`);
      }

      if (payload.suspended && !payload.data) {
        const susp = {
          cliente: { slug: payload.slug || slug, nombre: payload.nombre || slug, productos: [] },
          version: Number(payload.version) || 1,
          updatedAt: payload.updated_at || '',
          activo: 0,
          suspended: true,
          notFound: false,
          canEdit: Boolean(payload.canEdit),
          isLoading: false,
          error: null,
        };
        setState(susp);
        return susp;
      }

      const safeClient = withSafeClientDefaults(payload.data, payload.slug || slug);
      const nextState = {
        cliente: safeClient,
        version: Number(payload.version) || 1,
        updatedAt: payload.updated_at || '',
        activo: payload.activo !== undefined ? Number(payload.activo) : 1,
        suspended: Boolean(payload.suspended),
        notFound: false,
        canEdit: Boolean(payload.canEdit),
        isLoading: false,
        error: null,
      };
      setState(nextState);
      return nextState;
    } catch (err) {
      const seed = SEED_CLIENTES[slug];
      if (seed) {
        setState({
          cliente: withSafeClientDefaults(seed, slug),
          version: 1,
          updatedAt: new Date().toISOString(),
          activo: 1,
          suspended: false,
          notFound: false,
          canEdit: false,
          isLoading: false,
          error: null,
        });
        return null;
      }
      setState((prev) => ({
        ...prev,
        isLoading: false,
        error: err?.message || 'No fue posible cargar el catálogo. Revisa tu conexión.',
      }));
      return null;
    }
  }, [slug, forAdmin]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const applyPublishedUpdate = useCallback(
    ({ data, version, updated_at }) => {
      setState((prev) => ({
        ...prev,
        cliente: data ? withSafeClientDefaults(data, slug) : prev.cliente,
        version: version || prev.version,
        updatedAt: updated_at || prev.updatedAt,
        error: null,
      }));
    },
    [slug]
  );

  return {
    ...state,
    reloadCatalog: loadCatalog,
    applyPublishedUpdate,
  };
}
