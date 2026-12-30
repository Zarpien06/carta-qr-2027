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
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((l) => l && typeof l === 'object' && l.productId && Number(l.qty) > 0)
      .map((l) => ({
        lineKey: String(l.lineKey || l.productId),
        productId: String(l.productId),
        nombre: String(l.nombre || ''),
        basePrice: Number(l.basePrice) || 0,
        optionsExtra: Number(l.optionsExtra) || 0,
        unitPrice: Number(l.unitPrice) || 0,
        qty: Math.max(1, Number(l.qty) || 1),
        selectedOptions: Array.isArray(l.selectedOptions) ? l.selectedOptions : [],
        itemNote: String(l.itemNote || ''),
      }));
  } catch {
    return [];
  }
}

export function buildLineSignature(productId, selectedOptions = [], itemNote = '') {
  const normalizedOpts = [...selectedOptions]
    .map((o) => `${o.grupo}:${o.nombre}:${Number(o.precio) || 0}`)
    .sort()
    .join('|');
  const cleanNote = String(itemNote || '').trim().toLowerCase();
  return `${productId}::${normalizedOpts}::${cleanNote}`;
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
      // Ignorar si almacenamiento está restringido
    }
  }, [slug, lines]);

  const addConfiguredProduct = useCallback(
    (product, selectedOptions = [], qtyToAdd = 1, itemNote = '') => {
      if (!product || !product.disponible) return;
      const optionsExtra = selectedOptions.reduce(
        (sum, o) => sum + (Number(o.precio) || 0),
        0
      );
      const basePrice = Number(product.precio) || 0;
      const unitPrice = basePrice + optionsExtra;
      const cleanNote = String(itemNote || '').trim().slice(0, 140);
      const displayName = product.nombreOriginal || product.nombre;
      const lineKey = buildLineSignature(product.id, selectedOptions, cleanNote);

      setLines((prev) => {
        const idx = prev.findIndex((l) => l.lineKey === lineKey);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = {
            ...copy[idx],
            qty: copy[idx].qty + qtyToAdd,
            basePrice,
            unitPrice,
            nombre: displayName,
          };
          return copy;
        }

        return [
          ...prev,
          {
            lineKey,
            productId: product.id,
            nombre: displayName,
            basePrice,
            optionsExtra,
            unitPrice,
            qty: qtyToAdd,
            selectedOptions,
            itemNote: cleanNote,
          },
        ];
      });
    },
    []
  );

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

  const getProductTotalQty = useCallback(
    (productId) =>
      lines
        .filter((l) => l.productId === productId)
        .reduce((sum, l) => sum + l.qty, 0),
    [lines]
  );

  const reconcileWithFreshProducts = useCallback((freshProducts = []) => {
    const prodMap = new Map(freshProducts.map((p) => [p.id, p]));
    const changes = [];

    setLines((prev) => {
      const next = [];
      prev.forEach((line) => {
        const fresh = prodMap.get(line.productId);
        if (!fresh || !fresh.disponible) {
          changes.push(`"${line.nombre}" se agotó y fue retirado del pedido.`);
          return;
        }

        const freshOptPrices = new Map();
        (fresh.gruposOpciones || []).forEach((g) => {
          (g.opciones || []).forEach((o) => {
            freshOptPrices.set(`${g.nombre}::${o.nombre}`, Number(o.precio) || 0);
          });
        });

        let nextExtra = 0;
        const updatedOpts = (line.selectedOptions || []).map((opt) => {
          const key = `${opt.grupoOriginal || opt.grupo}::${opt.nombreOriginal || opt.nombre}`;
          const latestPrice = freshOptPrices.has(key)
            ? freshOptPrices.get(key)
            : Number(opt.precio) || 0;
          nextExtra += latestPrice;
          return { ...opt, precio: latestPrice };
        });

        const nextUnit = (Number(fresh.precio) || 0) + nextExtra;
        if (nextUnit !== line.unitPrice) {
          changes.push(`El precio de "${fresh.nombre}" cambió recientemente.`);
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
