import { useCallback, useEffect, useMemo, useState } from 'react';

function getCartStorageKey(slug) {
  return `cart:${slug}`;
}

function loadCartLines(slug) {
  if (typeof window === 'undefined' || !slug) return [];
  try {
    const raw = window.localStorage.getItem(getCartStorageKey(slug));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Construye una firma única por producto + combinación exacta de opciones elegidas.
 * Dos productos iguales con distintas opciones quedan como líneas separadas.
 */
export function buildLineSignature(productId, selectedOptions = []) {
  const normalizedOpts = [...selectedOptions]
    .map((o) => `${o.grupo}:${o.nombre}:${Number(o.precio) || 0}`)
    .sort()
    .join('|');
  return `${productId}::${normalizedOpts}`;
}

export function useCartV2(slug) {
  const [lines, setLines] = useState(() => loadCartLines(slug));

  useEffect(() => {
    setLines(loadCartLines(slug));
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    try {
      window.localStorage.setItem(getCartStorageKey(slug), JSON.stringify(lines));
    } catch {
      // Ignorar si almacenamiento está lleno
    }
  }, [slug, lines]);

  const addConfiguredProduct = useCallback((product, selectedOptions = [], qtyToAdd = 1) => {
    if (!product || !product.disponible) return;
    const optionsExtra = selectedOptions.reduce(
      (sum, o) => sum + (Number(o.precio) || 0),
      0
    );
    const basePrice = Number(product.precio) || 0;
    const unitPrice = basePrice + optionsExtra;
    const lineKey = buildLineSignature(product.id, selectedOptions);

    setLines((prev) => {
      const idx = prev.findIndex((l) => l.lineKey === lineKey);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          qty: copy[idx].qty + qtyToAdd,
          basePrice,
          unitPrice,
          nombre: product.nombre,
        };
        return copy;
      }

      return [
        ...prev,
        {
          lineKey,
          productId: product.id,
          nombre: product.nombre,
          basePrice,
          optionsExtra,
          unitPrice,
          qty: qtyToAdd,
          selectedOptions,
        },
      ];
    });
  }, []);

  const incrementLine = useCallback((lineKey) => {
    setLines((prev) =>
      prev.map((l) => (l.lineKey === lineKey ? { ...l, qty: l.qty + 1 } : l))
    );
  }, []);

  const decrementLine = useCallback((lineKey) => {
    setLines((prev) =>
      prev
        .map((l) => (l.lineKey === lineKey ? { ...l, qty: l.qty - 1 } : l))
        .filter((l) => l.qty > 0)
    );
  }, []);

  const removeLine = useCallback((lineKey) => {
    setLines((prev) => prev.filter((l) => l.lineKey !== lineKey));
  }, []);

  const clearCart = useCallback(() => {
    setLines([]);
  }, []);

  /**
   * Cantidad total agregada de un producto (sumando todas sus variantes en el carrito).
   */
  const getProductTotalQty = useCallback(
    (productId) =>
      lines
        .filter((l) => l.productId === productId)
        .reduce((sum, l) => sum + l.qty, 0),
    [lines]
  );

  /**
   * Reconcilia líneas del carrito contra datos frescos de `GET /api/menu`
   * antes de abrir WhatsApp. Retorna lista de alertas si algo cambió.
   */
  const reconcileWithFreshProducts = useCallback((freshProducts = []) => {
    const prodMap = new Map(freshProducts.map((p) => [p.id, p]));
    const changes = [];

    setLines((prev) => {
      const next = [];
      prev.forEach((line) => {
        const fresh = prodMap.get(line.productId);
        if (!fresh || !fresh.disponible) {
          changes.push(`"${line.nombre}" acaba de agotarse y fue retirado del pedido.`);
          return;
        }

        // Recalcular precio base y de opciones vigentes
        const freshOptPrices = new Map();
        (fresh.gruposOpciones || []).forEach((g) => {
          (g.opciones || []).forEach((o) => {
            freshOptPrices.set(`${g.nombre}::${o.nombre}`, Number(o.precio) || 0);
          });
        });

        let nextExtra = 0;
        const updatedOpts = (line.selectedOptions || []).map((opt) => {
          const key = `${opt.grupo}::${opt.nombre}`;
          const latestPrice = freshOptPrices.has(key)
            ? freshOptPrices.get(key)
            : Number(opt.precio) || 0;
          nextExtra += latestPrice;
          return { ...opt, precio: latestPrice };
        });

        const nextUnit = (Number(fresh.precio) || 0) + nextExtra;
        if (nextUnit !== line.unitPrice) {
          changes.push(
            `El precio de "${fresh.nombre}" se actualizó recientemente.`
          );
        }

        next.push({
          ...line,
          nombre: fresh.nombre,
          basePrice: Number(fresh.precio) || 0,
          optionsExtra: nextExtra,
          unitPrice: nextUnit,
          selectedOptions: updatedOpts,
        });
      });

      return next;
    });

    return changes;
  }, []);

  const totalItems = useMemo(
    () => lines.reduce((sum, l) => sum + l.qty, 0),
    [lines]
  );

  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0),
    [lines]
  );

  return {
    lines,
    totalItems,
    subtotal,
    getProductTotalQty,
    addConfiguredProduct,
    incrementLine,
    decrementLine,
    removeLine,
    clearCart,
    reconcileWithFreshProducts,
  };
}
