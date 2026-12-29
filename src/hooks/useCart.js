import { useCallback, useEffect, useMemo, useState } from 'react';

const CART_KEY_PREFIX = 'cartaqr_2027_cart_';

function readStoredCart(slug) {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(`${CART_KEY_PREFIX}${slug}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function useCart(slug, productos) {
  const [cartMap, setCartMap] = useState(() => readStoredCart(slug));

  // Recargar carrito si cambia el cliente activo
  useEffect(() => {
    setCartMap(readStoredCart(slug));
  }, [slug]);

  // Persistir carrito por cliente en localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(`${CART_KEY_PREFIX}${slug}`, JSON.stringify(cartMap));
    } catch {
      // Ignorar errores de cuota
    }
  }, [slug, cartMap]);

  // Sincronizar precios/disponibilidad actuales desde la lista de productos
  const items = useMemo(() => {
    const productById = new Map((productos || []).map((p) => [p.id, p]));
    const list = [];

    Object.entries(cartMap).forEach(([id, entry]) => {
      if (!entry || entry.qty <= 0) return;
      const liveProduct = productById.get(id);
      if (liveProduct) {
        if (!liveProduct.disponible) return; // Omitir si pasó a agotado en el Sheet
        list.push({
          ...liveProduct,
          qty: entry.qty,
        });
      } else if (entry.snapshot) {
        list.push({
          ...entry.snapshot,
          qty: entry.qty,
        });
      }
    });

    return list;
  }, [cartMap, productos]);

  const getItemQty = useCallback(
    (productId) => {
      return cartMap[productId]?.qty || 0;
    },
    [cartMap]
  );

  const addItem = useCallback((product) => {
    if (!product || !product.disponible) return;
    setCartMap((prev) => {
      const currentQty = prev[product.id]?.qty || 0;
      return {
        ...prev,
        [product.id]: {
          qty: currentQty + 1,
          snapshot: {
            id: product.id,
            nombre: product.nombre,
            precio: product.precio,
            categoria: product.categoria,
            imagen_url: product.imagen_url,
            disponible: product.disponible,
          },
        },
      };
    });
  }, []);

  const decrementItem = useCallback((productId) => {
    setCartMap((prev) => {
      const existing = prev[productId];
      if (!existing) return prev;
      if (existing.qty <= 1) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return {
        ...prev,
        [productId]: {
          ...existing,
          qty: existing.qty - 1,
        },
      };
    });
  }, []);

  const removeItem = useCallback((productId) => {
    setCartMap((prev) => {
      if (!prev[productId]) return prev;
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartMap({});
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.precio * item.qty, 0),
    [items]
  );

  return {
    items,
    totalItems,
    totalPrice,
    getItemQty,
    addItem,
    decrementItem,
    removeItem,
    clearCart,
  };
}
