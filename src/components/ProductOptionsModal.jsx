import React, { useEffect, useMemo, useState } from 'react';
import { Check, Link2, Minus, Plus, X } from 'lucide-react';
import { formatCOP } from '../utils/colombia';

export function ProductOptionsModal({
  producto,
  slug,
  canOrder,
  onClose,
  onConfirmAdd,
}) {
  const grupos = useMemo(
    () => (Array.isArray(producto?.gruposOpciones) ? producto.gruposOpciones : []),
    [producto]
  );

  // Estado: mapa groupIndex -> array de nombres de opción seleccionados
  const [selections, setSelections] = useState({});
  const [qty, setQty] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!producto) return;
    // Preseleccionar la primera opción solo si el grupo es obligatorio de 1 opción exacta?
    // Mejor dejar que el usuario elija conscientemente para evitar errores de pedido.
    setSelections({});
    setQty(1);
  }, [producto]);

  useEffect(() => {
    if (!producto) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [producto, onClose]);

  if (!producto) return null;

  const toggleOption = (groupIdx, group, optName) => {
    setSelections((prev) => {
      const current = prev[groupIdx] || [];
      const exists = current.includes(optName);

      // Comportamiento radio cuando max === 1
      if (group.max === 1) {
        if (exists && !group.obligatorio) {
          return { ...prev, [groupIdx]: [] };
        }
        return { ...prev, [groupIdx]: [optName] };
      }

      if (exists) {
        return { ...prev, [groupIdx]: current.filter((n) => n !== optName) };
      }
      if (current.length >= group.max) {
        return prev;
      }
      return { ...prev, [groupIdx]: [...current, optName] };
    });
  };

  // Validar todos los grupos obligatorios / mínimos
  const missingGroups = grupos.filter((g, idx) => {
    const count = (selections[idx] || []).length;
    const requiredMin = g.obligatorio ? Math.max(1, g.min || 1) : g.min || 0;
    return count < requiredMin;
  });

  const selectedOptionsList = [];
  grupos.forEach((g, idx) => {
    const chosenNames = selections[idx] || [];
    (g.opciones || []).forEach((opt) => {
      if (chosenNames.includes(opt.nombre)) {
        selectedOptionsList.push({
          grupo: g.nombre,
          nombre: opt.nombre,
          precio: Number(opt.precio) || 0,
        });
      }
    });
  });

  const optionsExtra = selectedOptionsList.reduce((s, o) => s + o.precio, 0);
  const unitTotal = (Number(producto.precio) || 0) + optionsExtra;
  const totalForQty = unitTotal * qty;

  const handleCopyProductLink = async () => {
    try {
      const link = `${window.location.origin}/${encodeURIComponent(slug)}?p=${encodeURIComponent(
        producto.id
      )}`;
      await navigator.clipboard.writeText(link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignorar
    }
  };

  const handleAdd = () => {
    if (!canOrder || !producto.disponible || missingGroups.length > 0) return;
    onConfirmAdd(producto, selectedOptionsList, qty);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl theme-card border theme-border overflow-hidden">
        {/* Cabecera */}
        <div className="flex items-center justify-between gap-2 px-5 py-4 border-b theme-border">
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-brand">
              {producto.categoria}
            </span>
            <h2 id="product-modal-title" className="text-lg font-extrabold truncate">
              {producto.nombre}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyProductLink}
              className="tap-target px-3 rounded-xl text-xs font-bold theme-muted border theme-border inline-flex items-center gap-1.5 cursor-pointer"
              title="Copiar enlace directo a este producto"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4" />
                  <span>Enlace</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="tap-target w-12 h-12 rounded-xl theme-muted flex items-center justify-center cursor-pointer"
              aria-label="Cerrar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cuerpo con descripción y grupos de opciones */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {producto.imagen_url && (
            <img
              src={producto.imagen_url}
              alt={producto.nombre}
              loading="lazy"
              className="w-full h-48 object-cover rounded-2xl border theme-border"
            />
          )}

          <div className="space-y-1">
            <p className="text-xl font-extrabold text-brand">
              Precio base: {formatCOP(producto.precio)}
            </p>
            {producto.descripcion && (
              <p className="text-base theme-text-muted leading-relaxed">
                {producto.descripcion}
              </p>
            )}
          </div>

          {grupos.map((grupo, gIdx) => {
            const selectedInGroup = selections[gIdx] || [];
            const reqMin = grupo.obligatorio ? Math.max(1, grupo.min || 1) : grupo.min || 0;
            const isSatisfied = selectedInGroup.length >= reqMin;

            return (
              <div
                key={`${grupo.nombre}-${gIdx}`}
                className="rounded-2xl border theme-border p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold">{grupo.nombre}</h3>
                    <p className="text-xs theme-text-muted font-semibold">
                      {grupo.max === 1
                        ? 'Selecciona 1 opción'
                        : `Puedes elegir hasta ${grupo.max} opciones`}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                      grupo.obligatorio
                        ? isSatisfied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-500 text-slate-950'
                        : 'theme-muted theme-text-muted'
                    }`}
                  >
                    {grupo.obligatorio ? (isSatisfied ? 'Listo' : 'Obligatorio') : 'Opcional'}
                  </span>
                </div>

                <div className="space-y-2">
                  {(grupo.opciones || []).map((opt) => {
                    const checked = selectedInGroup.includes(opt.nombre);
                    const disabledMax =
                      !checked && grupo.max > 1 && selectedInGroup.length >= grupo.max;

                    return (
                      <button
                        key={opt.nombre}
                        type="button"
                        disabled={disabledMax || !producto.disponible}
                        onClick={() => toggleOption(gIdx, grupo, opt.nombre)}
                        className={`tap-target w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border text-left transition cursor-pointer disabled:opacity-50 ${
                          checked
                            ? 'border-brand bg-brand-soft font-bold'
                            : 'theme-border theme-muted'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                              checked ? 'bg-brand border-brand' : 'border-slate-400'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                          <span className="text-base leading-snug">{opt.nombre}</span>
                        </div>

                        <span className="text-sm font-extrabold shrink-0 tabular-nums">
                          {opt.precio > 0 ? `+${formatCOP(opt.precio)}` : 'Incluido'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Pie de confirmación (oculto en modo solo_carta) */}
        {canOrder && (
          <div className="px-5 py-4 border-t theme-border theme-muted space-y-3">
            {missingGroups.length > 0 && producto.disponible && (
              <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
                Falta elegir: {missingGroups.map((g) => g.nombre).join(', ')}
              </p>
            )}

            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-xl border theme-border theme-card">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="tap-target w-12 h-12 flex items-center justify-center cursor-pointer"
                  aria-label="Restar cantidad"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-9 text-center text-base font-extrabold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="tap-target w-12 h-12 flex items-center justify-center cursor-pointer"
                  aria-label="Sumar cantidad"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!producto.disponible || missingGroups.length > 0}
                onClick={handleAdd}
                className="tap-target flex-1 px-4 py-3.5 rounded-xl text-base font-extrabold bg-brand disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                {!producto.disponible
                  ? 'Producto agotado'
                  : `Agregar · ${formatCOP(totalForQty)}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
