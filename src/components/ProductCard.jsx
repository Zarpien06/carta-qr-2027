import React, { useState } from 'react';
import { Ban, Minus, Plus, Sparkles, UtensilsCrossed } from 'lucide-react';
import { formatCOP } from '../utils/formatters';

function getInitials(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'QR';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function ProductCard({ producto, qty, onAdd, onDecrement, fallbackEmoji }) {
  const [imgFailed, setImgFailed] = useState(false);
  const isAvailable = Boolean(producto.disponible);
  const isFeatured = Boolean(producto.destacado);
  const hasValidImage = Boolean(producto.imagen_url) && !imgFailed;

  return (
    <article
      className={`group relative flex flex-col justify-between rounded-2xl bg-white/85 dark:bg-slate-900/80 backdrop-blur-md border transition-all duration-200 p-4 shadow-2xs ${
        !isAvailable
          ? 'border-slate-200/70 dark:border-slate-800/70 opacity-75'
          : qty > 0
          ? 'border-brand ring-1 ring-[var(--brand-primary)]/30 shadow-sm'
          : 'border-slate-200/85 dark:border-slate-800/90 hover:border-brand-soft hover:shadow-sm'
      }`}
    >
      {/* Cuerpo superior: Información + Imagen con fallback elegante */}
      <div className="flex items-start justify-between gap-3.5">
        <div className="min-w-0 flex-1">
          {/* Etiquetas de estado y categoría */}
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            {isFeatured && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-300/60 dark:border-amber-500/30">
                <Sparkles className="w-3 h-3" />
                <span>Destacado</span>
              </span>
            )}

            {!isAvailable && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold tracking-wide bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300 border border-rose-300/60 dark:border-rose-500/30">
                <Ban className="w-3 h-3" />
                <span>Agotado</span>
              </span>
            )}

            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {producto.categoria}
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
            {producto.nombre}
          </h3>

          {producto.descripcion && (
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
              {producto.descripcion}
            </p>
          )}
        </div>

        {/* Miniatura cuadrada con fallback elegante si no tiene foto o falla carga */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl overflow-hidden border border-slate-200/70 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/80">
          {hasValidImage ? (
            <img
              src={producto.imagen_url}
              alt={producto.nombre}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover transition-transform duration-300 ${
                isAvailable ? 'group-hover:scale-105' : 'grayscale contrast-90'
              }`}
            />
          ) : (
            <div
              className={`w-full h-full flex flex-col items-center justify-center p-2 text-center select-none bg-brand-soft ${
                !isAvailable ? 'grayscale' : ''
              }`}
              aria-hidden="true"
            >
              <span className="text-xl sm:text-2xl mb-0.5">{fallbackEmoji || '🍽️'}</span>
              <span className="text-xs font-extrabold tracking-widest text-brand opacity-85">
                {getInitials(producto.nombre)}
              </span>
              <UtensilsCrossed className="w-3 h-3 text-slate-400 dark:text-slate-500 mt-1 opacity-60" />
            </div>
          )}

          {!isAvailable && (
            <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[1px] flex items-center justify-center">
              <span className="px-2 py-0.5 rounded-md bg-slate-900/90 text-white text-[10px] font-bold uppercase tracking-wider">
                Agotado
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Pie de tarjeta: Precio en COP + Controles + / - */}
      <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-3">
        <div>
          <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
            {formatCOP(producto.precio)}
          </span>
        </div>

        {!isAvailable ? (
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700/70 cursor-not-allowed select-none"
          >
            Agotado
          </button>
        ) : qty === 0 ? (
          <button
            type="button"
            onClick={() => onAdd(producto)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-brand shadow-2xs hover:opacity-95 active:scale-95 transition cursor-pointer"
            aria-label={`Agregar ${producto.nombre} al pedido`}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Agregar</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/95 border border-slate-200/90 dark:border-slate-700">
            <button
              type="button"
              onClick={() => onDecrement(producto.id)}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition shadow-2xs cursor-pointer"
              aria-label={`Disminuir cantidad de ${producto.nombre}`}
            >
              <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>

            <span
              className="min-w-7 text-center text-sm font-extrabold text-slate-900 dark:text-white tabular-nums"
              aria-live="polite"
            >
              {qty}
            </span>

            <button
              type="button"
              onClick={() => onAdd(producto)}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-brand active:scale-95 transition shadow-2xs cursor-pointer"
              aria-label={`Aumentar cantidad de ${producto.nombre}`}
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
