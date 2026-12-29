import React, { useState } from 'react';
import {
  Clock,
  Lock,
  MapPin,
  Moon,
  QrCode,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';

export function MenuHeader({
  cliente,
  isDark,
  onToggleTheme,
  onOpenQrPoster,
  onOpenAdmin,
  onRefreshMenu,
  isRefreshing,
  searchQuery,
  onSearchChange,
  categories,
  selectedCategory,
  onSelectCategory,
  hasDestacados,
}) {
  const [logoError, setLogoError] = useState(false);
  const isOpen = cliente.abierto !== false;

  return (
    <>
      {/* Encabezado del negocio con efecto glassmorphism y aura de marca */}
      <header className="relative overflow-hidden pt-4 pb-3 px-4">
        <div
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-[115%] max-w-3xl rounded-full blur-3xl opacity-25 dark:opacity-30 transition-colors duration-500"
          style={{
            background:
              'radial-gradient(circle, rgb(var(--brand-primary-rgb) / 0.75) 0%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-4xl mx-auto">
          {/* Barra superior de utilidades */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/75 dark:bg-slate-900/75 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 text-slate-700 dark:text-slate-200 shadow-2xs">
              <span
                className={`h-2 w-2 rounded-full ${
                  isOpen ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                }`}
              />
              <span>{isOpen ? 'Abierto ahora' : 'Cerrado'}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onOpenQrPoster}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 shadow-2xs transition cursor-pointer"
                title="Abrir Póster QR listo para imprimir"
              >
                <QrCode className="w-3.5 h-3.5 text-brand" />
                <span>Póster QR</span>
              </button>

              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 shadow-2xs transition cursor-pointer"
                  title="Panel de dueño (PIN)"
                >
                  <Lock className="w-3.5 h-3.5 text-brand" />
                  <span className="hidden sm:inline">Admin</span>
                </button>
              )}

              <button
                type="button"
                onClick={onRefreshMenu}
                disabled={isRefreshing}
                className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 shadow-2xs transition cursor-pointer disabled:opacity-60"
                aria-label="Sincronizar precios y disponibilidad"
                title="Actualizar catálogo"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-brand' : ''}`}
                />
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 shadow-2xs transition cursor-pointer"
                aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                title={isDark ? 'Modo claro' : 'Modo oscuro'}
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
              </button>
            </div>
          </div>

          {/* Tarjeta principal de identidad del negocio */}
          <div className="rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/85 dark:border-slate-800/90 p-4 sm:p-5 shadow-sm">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-2xl bg-brand-soft border border-brand-soft flex items-center justify-center overflow-hidden shadow-inner">
                {cliente.logoUrl && !logoError ? (
                  <img
                    src={cliente.logoUrl}
                    alt={`Logo de ${cliente.nombre}`}
                    className="w-full h-full object-cover"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <span className="text-3xl sm:text-4xl select-none" role="img" aria-label="Logo">
                    {cliente.logoEmoji || '🍽️'}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-snug">
                  {cliente.nombre}
                </h1>
                {cliente.subtitulo && (
                  <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {cliente.subtitulo}
                  </p>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
                  {cliente.horario && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-brand shrink-0" />
                      <span>{cliente.horario}</span>
                    </span>
                  )}
                  {cliente.ciudad && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                      <span>{cliente.ciudad}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Barra pegajosa con buscador en vivo y pills de categorías */}
      <div className="sticky top-0 z-30 bg-slate-50/85 dark:bg-slate-950/85 backdrop-blur-xl border-b border-slate-200/75 dark:border-slate-800/80 py-3 px-4 transition-colors">
        <div className="max-w-4xl mx-auto space-y-2.5">
          {/* Buscador en vivo */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar platos, bebidas o servicios..."
              aria-label="Buscar productos en el menú"
              className="w-full pl-10 pr-10 py-2.5 rounded-2xl text-sm font-medium bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200/90 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/40 focus:border-[var(--brand-primary)] transition shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Pills deslizables horizontales */}
          <nav
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1"
            aria-label="Categorías del menú"
          >
            <button
              type="button"
              onClick={() => onSelectCategory('TODOS')}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                selectedCategory === 'TODOS'
                  ? 'bg-brand shadow-brand'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/90 dark:border-slate-800 hover:border-brand-soft'
              }`}
            >
              Todos
            </button>

            {hasDestacados && (
              <button
                type="button"
                onClick={() => onSelectCategory('DESTACADOS')}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  selectedCategory === 'DESTACADOS'
                    ? 'bg-brand shadow-brand'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/90 dark:border-slate-800 hover:border-brand-soft'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Destacados</span>
              </button>
            )}

            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-brand shadow-brand'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200/90 dark:border-slate-800 hover:border-brand-soft'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
}
