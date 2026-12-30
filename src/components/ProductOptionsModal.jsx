import React, { useEffect, useMemo, useState } from 'react';
import { Check, Link2, Minus, Plus, X } from 'lucide-react';
import { formatCOP } from '../utils/colombia';
import { useModalHistory } from '../hooks/useModalHistory';

export function ProductOptionsModal({
  producto,
  slug,
  canOrder,
  t,
  onClose,
  onConfirmAdd,
}) {
  const grupos = useMemo(
    () => (Array.isArray(producto?.gruposOpciones) ? producto.gruposOpciones : []),
    [producto]
  );
  const [selections, setSelections] = useState({});
  const [qty, setQty] = useState(1);
  const [itemNote, setItemNote] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const requestClose = useModalHistory(Boolean(producto), onClose);

  useEffect(() => {
    setSelections({});
    setQty(1);
    setItemNote('');
  }, [producto?.id]);

  if (!producto) return null;

  const toggleOption = (gIdx, group, optKey) => {
    setSelections((prev) => {
      const cur = prev[gIdx] || [];
      const exists = cur.includes(optKey);
      if (group.max === 1) {
        if (exists && !group.obligatorio) return { ...prev, [gIdx]: [] };
        return { ...prev, [gIdx]: [optKey] };
      }
      if (exists) return { ...prev, [gIdx]: cur.filter((n) => n !== optKey) };
      if (cur.length >= group.max) return prev;
      return { ...prev, [gIdx]: [...cur, optKey] };
    });
  };

  const missingGroups = grupos.filter((g, idx) => {
    const need = g.obligatorio ? Math.max(1, g.min || 1) : g.min || 0;
    return (selections[idx] || []).length < need;
  });

  const selectedList = [];
  grupos.forEach((g, idx) => {
    const chosen = selections[idx] || [];
    (g.opciones || []).forEach((o, oIdx) => {
      const optKey = `${oIdx}:${o.nombreOriginal || o.nombre}`;
      if (chosen.includes(optKey)) {
        selectedList.push({
          grupo: g.nombreOriginal || g.nombre,
          grupoDisplay: g.nombre,
          nombre: o.nombreOriginal || o.nombre,
          nombreDisplay: o.nombre,
          nombreOriginal: o.nombreOriginal || o.nombre,
          grupoOriginal: g.nombreOriginal || g.nombre,
          precio: Number(o.precio) || 0,
        });
      }
    });
  });

  const unit = (Number(producto.precio) || 0) + selectedList.reduce((s, o) => s + o.precio, 0);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/${encodeURIComponent(slug)}?p=${encodeURIComponent(producto.id)}`
      );
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignorar
    }
  };

  const handleAdd = () => {
    if (!canOrder || !producto.disponible || missingGroups.length > 0) return;
    onConfirmAdd(producto, selectedList, qty, itemNote);
    requestClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center pt-[max(1.25rem,env(safe-area-inset-top))] sm:p-4 bg-black/75"
      onClick={requestClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full sm:max-w-lg max-h-[90dvh] flex flex-col theme-card border theme-border overflow-hidden rounded-t-[20px] sm:rounded-[20px] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-20 theme-card flex items-center justify-between gap-2 px-4 py-3 border-b theme-border shrink-0">
          <h2 className="h-display text-[17px] font-extrabold leading-tight truncate">
            {producto.nombre}
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={copyLink}
              className="h-10 px-3 r-card theme-muted border theme-border text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
              <span>{copiedLink ? t('copied') : t('link')}</span>
            </button>
            <button
              type="button"
              onClick={requestClose}
              aria-label={t('close')}
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border-2 border-zinc-400 theme-muted flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-4">
          {producto.imagen_url && (
            <img
              src={producto.imagen_url}
              alt={producto.nombre}
              loading="lazy"
              className="w-full h-44 object-cover r-card border theme-border"
            />
          )}

          <div className="space-y-1">
            <p className="price-text text-[18px] font-extrabold">
              {t('basePrice')}: {formatCOP(producto.precio)}
            </p>
            {producto.descripcion && (
              <p className="text-[15px] theme-text-muted leading-relaxed">
                {producto.descripcion}
              </p>
            )}
          </div>

          {grupos.map((g, gIdx) => {
            const chosen = selections[gIdx] || [];
            const need = g.obligatorio ? Math.max(1, g.min || 1) : g.min || 0;
            const ok = chosen.length >= need;
            return (
              <div
                key={`${g.nombre}-${gIdx}`}
                className="r-card border theme-border p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[15px] font-extrabold">{g.nombre}</h3>
                    <p className="text-[12px] theme-text-muted">
                      {g.max === 1 ? t('pick1') : t('pickUpTo', { n: g.max })}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 r-chip text-[11px] font-extrabold shrink-0 ${
                      g.obligatorio
                        ? ok
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-500 text-[#111111]'
                        : 'theme-muted theme-text-muted border theme-border'
                    }`}
                  >
                    {g.obligatorio ? (ok ? t('ready') : t('required')) : t('optional')}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {(g.opciones || []).map((o, oIdx) => {
                    const optKey = `${oIdx}:${o.nombreOriginal || o.nombre}`;
                    const checked = chosen.includes(optKey);
                    const blocked = !checked && g.max > 1 && chosen.length >= g.max;
                    return (
                      <button
                        key={optKey}
                        type="button"
                        disabled={blocked || !producto.disponible}
                        onClick={() => toggleOption(gIdx, g, optKey)}
                        className={`w-full min-h-11 px-3 py-2 r-card border flex items-center justify-between gap-3 text-left cursor-pointer disabled:opacity-50 ${
                          checked
                            ? 'border-brand bg-brand-soft font-bold'
                            : 'theme-border theme-muted'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-5 h-5 ${
                              g.max === 1 ? 'rounded-full' : 'rounded-md'
                            } border-2 flex items-center justify-center shrink-0 transition ${
                              checked
                                ? 'bg-brand border-brand'
                                : 'border-zinc-400 bg-transparent'
                            }`}
                          >
                            {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                          <span className="text-[14px] leading-snug">{o.nombre}</span>
                        </span>
                        <span className="price-text text-[13px] font-extrabold tabular-nums shrink-0">
                          {o.precio > 0 ? `+${formatCOP(o.precio)}` : t('included')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Nota opcional por producto */}
          {canOrder && producto.disponible && (
            <div>
              <label htmlFor="item-note-input" className="block text-[13px] font-extrabold mb-1.5">
                {t('itemNoteLabel')}
              </label>
              <input
                id="item-note-input"
                type="text"
                maxLength={140}
                value={itemNote}
                onChange={(e) => setItemNote(e.target.value)}
                placeholder={t('itemNotePh')}
                className="w-full h-11 px-3.5 r-card text-[16px] theme-muted border theme-border focus:outline-none focus:border-brand"
              />
            </div>
          )}
        </div>

        {canOrder && (
          <div className="shrink-0 px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t theme-border theme-muted space-y-2">
            {missingGroups.length > 0 && producto.disponible && (
              <p className="text-[12px] font-bold text-amber-500">
                {t('missing', { list: missingGroups.map((g) => g.nombre).join(', ') })}
              </p>
            )}
            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center r-card border theme-border theme-card">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="tap-44 flex items-center justify-center cursor-pointer"
                  aria-label="-"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-[15px] font-extrabold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="tap-44 flex items-center justify-center cursor-pointer"
                  aria-label="+"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!producto.disponible || missingGroups.length > 0}
                onClick={handleAdd}
                className="flex-1 h-11 px-3 r-card bg-brand text-[15px] font-extrabold disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                {!producto.disponible
                  ? t('soldOut')
                  : t('addFor', { price: formatCOP(unit * qty) })}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
