import React from 'react';
import { ChevronRight, ShoppingBag } from 'lucide-react';
import { formatCOP } from '../utils/formatters';

export function FloatingCartBar({ totalItems, totalPrice, onOpenCart }) {
  if (totalItems <= 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-4 pointer-events-none">
      <div className="max-w-2xl mx-auto pointer-events-auto">
        <button
          type="button"
          onClick={onOpenCart}
          className="w-full flex items-center justify-between gap-3 p-3.5 sm:px-5 sm:py-4 rounded-2xl bg-brand shadow-brand ring-1 ring-white/20 hover:opacity-95 active:scale-[0.99] transition cursor-pointer"
          aria-label={`Ver pedido con ${totalItems} productos por un total de ${formatCOP(totalPrice)}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-black/15 backdrop-blur-xs font-extrabold text-sm tabular-nums">
              <ShoppingBag className="w-4 h-4 mr-1" />
              <span>{totalItems}</span>
            </div>
            <div className="text-left min-w-0">
              <p className="text-xs font-medium opacity-90 leading-tight">
                {totalItems === 1 ? '1 producto agregado' : `${totalItems} productos agregados`}
              </p>
              <p className="text-sm sm:text-base font-extrabold leading-tight truncate">
                Ver pedido y enviar a WhatsApp
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pl-2">
            <span className="text-base sm:text-lg font-extrabold tabular-nums">
              {formatCOP(totalPrice)}
            </span>
            <ChevronRight className="w-5 h-5" />
          </div>
        </button>
      </div>
    </div>
  );
}
