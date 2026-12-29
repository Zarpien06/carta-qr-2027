import React from 'react';

export function ProductSkeletonGrid({ count = 6 }) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 gap-4"
      aria-busy="true"
      aria-label="Cargando productos del menú"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/75 backdrop-blur-md p-4 shadow-xs animate-pulse"
        >
          <div className="flex justify-between gap-4">
            <div className="flex-1 space-y-2.5">
              <div className="flex items-center gap-2">
                <div className="h-4 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="h-4 w-16 rounded-full bg-slate-200/70 dark:bg-slate-800/70" />
              </div>
              <div className="h-5 w-3/4 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-1.5 pt-0.5">
                <div className="h-3.5 w-full rounded bg-slate-200/80 dark:bg-slate-800/80" />
                <div className="h-3.5 w-4/5 rounded bg-slate-200/70 dark:bg-slate-800/70" />
              </div>
            </div>
            <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
            <div className="h-6 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="h-9 w-28 rounded-xl bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
