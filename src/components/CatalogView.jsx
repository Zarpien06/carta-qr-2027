import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  FileText,
  Lock,
  MapPin,
  Moon,
  PauseCircle,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  formatCOP,
  formatUpdatedAtCO,
  getColombiaStatus,
  normalizeSearch,
} from '../utils/colombia';
import { useCartV2 } from '../hooks/useCartV2';
import { ProductOptionsModal } from './ProductOptionsModal';
import { CheckoutDrawerModal } from './CheckoutDrawerModal';

function getMonogram(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'QR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function CatalogView({
  cliente,
  slug,
  updatedAt,
  initialProductId,
  isDarkOverride,
  onToggleDark,
  onNavigate,
  onCatalogRefreshed,
}) {
  const productos = useMemo(
    () => (Array.isArray(cliente?.productos) ? cliente.productos : []),
    [cliente]
  );

  const isWhatsappMode = cliente?.modoOperacion !== 'solo_carta';
  const statusCO = useMemo(() => getColombiaStatus(cliente), [cliente]);
  const canPlaceOrders = isWhatsappMode && !statusCO.isPausedToday;

  const {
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
  } = useCartV2(slug);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('TODOS');
  const [activeProductModal, setActiveProductModal] = useState(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  // Soporte de enlace directo a un producto (?p=<id>)
  useEffect(() => {
    if (!initialProductId || productos.length === 0) return;
    const target = productos.find((p) => p.id === initialProductId);
    if (target) {
      setActiveProductModal(target);
    }
  }, [initialProductId, productos]);

  const categories = useMemo(() => {
    const seen = new Set();
    const list = [];
    productos.forEach((p) => {
      if (p.categoria && !seen.has(p.categoria)) {
        seen.add(p.categoria);
        list.push(p.categoria);
      }
    });
    return list;
  }, [productos]);

  const hasDestacados = useMemo(
    () => productos.some((p) => p.destacado),
    [productos]
  );

  const filteredProducts = useMemo(() => {
    const q = normalizeSearch(searchQuery);
    return productos.filter((p) => {
      if (selectedCategory === 'DESTACADOS' && !p.destacado) return false;
      if (
        selectedCategory !== 'TODOS' &&
        selectedCategory !== 'DESTACADOS' &&
        p.categoria !== selectedCategory
      ) {
        return false;
      }
      if (!q) return true;
      const haystack = normalizeSearch(`${p.nombre} ${p.descripcion} ${p.categoria}`);
      return haystack.includes(q);
    });
  }, [productos, searchQuery, selectedCategory]);

  const groupedSections = useMemo(() => {
    if (selectedCategory !== 'TODOS' || searchQuery.trim() !== '') {
      const title =
        selectedCategory === 'DESTACADOS'
          ? 'Destacados de la casa'
          : selectedCategory === 'TODOS'
          ? `Resultados (${filteredProducts.length})`
          : selectedCategory;
      return [{ category: title, items: filteredProducts }];
    }

    const map = new Map();
    filteredProducts.forEach((p) => {
      if (!map.has(p.categoria)) map.set(p.categoria, []);
      map.get(p.categoria).push(p);
    });
    return Array.from(map.entries()).map(([category, items]) => ({ category, items }));
  }, [filteredProducts, selectedCategory, searchQuery]);

  const handleTapProductAction = (prod) => {
    if (!prod.disponible) return;
    const hasGroups = Array.isArray(prod.gruposOpciones) && prod.gruposOpciones.length > 0;
    if (hasGroups || !canPlaceOrders) {
      setActiveProductModal(prod);
    } else {
      addConfiguredProduct(prod, [], 1);
    }
  };

  const isListLayout = cliente?.layout === 'lista';
  const estilo = cliente?.estilo || 'claro';

  return (
    <div data-estilo={estilo} className="min-h-screen theme-bg flex flex-col">
      {/* Banner superior opcional */}
      {cliente.bannerUrl && (
        <div className="w-full h-36 sm:h-48 overflow-hidden border-b theme-border">
          <img
            src={cliente.bannerUrl}
            alt={`Portada de ${cliente.nombre}`}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Encabezado sólido y ligero (cero backdrop-filter) */}
      <header className="px-4 pt-4 pb-3 border-b theme-border theme-card">
        <div className="max-w-4xl mx-auto space-y-3.5">
          {/* Barra superior de estado y accesos */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-extrabold theme-muted border theme-border">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  statusCO.isPausedToday
                    ? 'bg-amber-500'
                    : statusCO.isOpen
                    ? 'bg-emerald-500'
                    : 'bg-rose-500'
                }`}
              />
              <span>
                {statusCO.isPausedToday
                  ? 'Pedidos pausados hoy'
                  : statusCO.isOpen
                  ? 'Abierto ahora'
                  : 'Cerrado en este horario'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate(`/${slug}/carta`)}
                className="tap-target inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold theme-muted border theme-border cursor-pointer"
                title="Abrir carta física lista para imprimir"
              >
                <FileText className="w-4 h-4 text-brand" />
                <span>Carta Física</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(`/${slug}/qr`)}
                className="tap-target inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold theme-muted border theme-border cursor-pointer"
                title="Abrir póster QR"
              >
                <QrCode className="w-4 h-4 text-brand" />
                <span>QR</span>
              </button>

              <button
                type="button"
                onClick={onToggleDark}
                className="tap-target w-12 h-12 rounded-xl theme-muted border theme-border flex items-center justify-center cursor-pointer"
                aria-label="Cambiar contraste de color"
              >
                {isDarkOverride || estilo === 'urbano' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Identidad del negocio */}
          <div className="flex items-start gap-3.5">
            <div className="w-16 h-16 rounded-2xl bg-brand-soft border border-brand flex items-center justify-center overflow-hidden shrink-0">
              {cliente.logoUrl && !brokenImages.__logo ? (
                <img
                  src={cliente.logoUrl}
                  alt={cliente.nombre}
                  loading="lazy"
                  onError={() => setBrokenImages((p) => ({ ...p, __logo: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl select-none">{cliente.logoEmoji || '🍽️'}</span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="text-xl sm:text-2xl font-extrabold leading-tight">
                {cliente.nombre}
              </h1>
              {cliente.subtitulo && (
                <p className="mt-1 text-base theme-text-muted leading-snug">
                  {cliente.subtitulo}
                </p>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold theme-text-muted">
                {cliente.horarioTexto && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-brand shrink-0" />
                    <span>{cliente.horarioTexto}</span>
                  </span>
                )}
                {(cliente.direccionFisica || cliente.ciudad) && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-brand shrink-0" />
                    <span>
                      {[cliente.direccionFisica, cliente.ciudad].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                )}
              </div>

              <p className="mt-1.5 text-xs theme-text-muted">
                Precios en COP · Última actualización: <strong>{formatUpdatedAtCO(updatedAt)}</strong>
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Barra pegajosa sólida con buscador tolerante a tildes y categorías */}
      <div className="sticky top-0 z-30 theme-card border-b theme-border px-4 py-3">
        <div className="max-w-4xl mx-auto space-y-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 theme-text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar plato, bebida o ingrediente..."
              aria-label="Buscar en el catálogo"
              className="tap-target w-full pl-11 pr-11 py-2.5 rounded-xl text-base theme-muted border theme-border focus:outline-none focus:border-brand"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg flex items-center justify-center cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <nav
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
            aria-label="Categorías"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('TODOS')}
              className={`tap-target shrink-0 px-4 py-2 rounded-xl text-sm font-extrabold border cursor-pointer ${
                selectedCategory === 'TODOS'
                  ? 'bg-brand border-brand'
                  : 'theme-muted theme-border'
              }`}
            >
              Todos
            </button>

            {hasDestacados && (
              <button
                type="button"
                onClick={() => setSelectedCategory('DESTACADOS')}
                className={`tap-target shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-extrabold border cursor-pointer ${
                  selectedCategory === 'DESTACADOS'
                    ? 'bg-brand border-brand'
                    : 'theme-muted theme-border'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Destacados</span>
              </button>
            )}

            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`tap-target shrink-0 px-4 py-2 rounded-xl text-sm font-extrabold border cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-brand border-brand'
                    : 'theme-muted theme-border'
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Contenido del catálogo */}
      <main
        className={`flex-1 max-w-4xl w-full mx-auto px-4 pt-5 space-y-6 ${
          canPlaceOrders && totalItems > 0 ? 'pb-32' : 'pb-14'
        }`}
      >
        {/* Banner de "Pausar pedidos hoy" */}
        {statusCO.isPausedToday && (
          <div className="p-4 rounded-2xl bg-amber-100 text-amber-950 border border-amber-300 flex items-start gap-3">
            <PauseCircle className="w-6 h-6 shrink-0 mt-0.5 text-amber-700" />
            <div>
              <p className="font-extrabold text-base">Pedidos en pausa temporal hoy</p>
              <p className="text-sm mt-0.5">
                {cliente.mensajePausa || 'Puedes consultar nuestra carta actualizada mientras reanudamos pedidos.'}
              </p>
            </div>
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div className="p-8 rounded-2xl border theme-border theme-card text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-brand mx-auto" />
            <p className="text-lg font-extrabold">No encontramos productos con esa búsqueda</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('TODOS');
              }}
              className="tap-target px-5 py-2.5 rounded-xl text-sm font-extrabold bg-brand cursor-pointer"
            >
              Ver toda la carta
            </button>
          </div>
        ) : (
          groupedSections.map((sec) => (
            <section key={sec.category} className="space-y-3">
              <div className="flex items-baseline justify-between border-b theme-border pb-1.5">
                <h2 className="text-xl font-extrabold">{sec.category}</h2>
                <span className="text-xs font-bold theme-text-muted">
                  {sec.items.length} {sec.items.length === 1 ? 'ítem' : 'ítems'}
                </span>
              </div>

              {/* LAYOUT 1: LISTA COMPACTA (ideal restaurantes / cafeterías con muchos platos) */}
              {isListLayout ? (
                <div className="divide-y theme-border rounded-2xl border theme-border theme-card overflow-hidden">
                  {sec.items.map((prod) => {
                    const qtyInCart = getProductTotalQty(prod.id);
                    const hasGroups =
                      Array.isArray(prod.gruposOpciones) && prod.gruposOpciones.length > 0;

                    return (
                      <article
                        key={prod.id}
                        className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          !prod.disponible ? 'opacity-65' : ''
                        }`}
                      >
                        <div
                          className="min-w-0 flex-1 cursor-pointer"
                          onClick={() => setActiveProductModal(prod)}
                        >
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            {prod.destacado && (
                              <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-amber-400/25 text-amber-900 dark:text-amber-200">
                                ★ Destacado
                              </span>
                            )}
                            {!prod.disponible && (
                              <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-rose-500/20 text-rose-700 dark:text-rose-300">
                                Agotado
                              </span>
                            )}
                            {qtyInCart > 0 && (
                              <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-brand">
                                {qtyInCart} en tu pedido
                              </span>
                            )}
                          </div>

                          <h3 className="text-base sm:text-lg font-extrabold leading-snug">
                            {prod.nombre}
                          </h3>

                          {prod.descripcion && (
                            <p className="mt-0.5 text-base theme-text-muted leading-snug">
                              {prod.descripcion}
                            </p>
                          )}

                          {hasGroups && (
                            <p className="mt-1 text-xs font-bold text-brand">
                              Personalizable: {prod.gruposOpciones.map((g) => g.nombre).join(' · ')}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-1 sm:pt-0">
                          <span className="text-lg font-extrabold tabular-nums">
                            {formatCOP(prod.precio)}
                          </span>

                          {canPlaceOrders && (
                            <button
                              type="button"
                              disabled={!prod.disponible}
                              onClick={() => handleTapProductAction(prod)}
                              className="tap-target px-4 py-2.5 rounded-xl text-sm font-extrabold bg-brand disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1.5"
                            >
                              {!prod.disponible ? (
                                <span>Agotado</span>
                              ) : (
                                <>
                                  <Plus className="w-4 h-4 stroke-[2.5]" />
                                  <span>{hasGroups ? 'Elegir' : 'Agregar'}</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                /* LAYOUT 2: TARJETAS VISUALES CON FOTO */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {sec.items.map((prod) => {
                    const qtyInCart = getProductTotalQty(prod.id);
                    const hasGroups =
                      Array.isArray(prod.gruposOpciones) && prod.gruposOpciones.length > 0;
                    const showImg = Boolean(prod.imagen_url) && !brokenImages[prod.id];

                    return (
                      <article
                        key={prod.id}
                        className={`rounded-2xl border theme-card p-4 flex flex-col justify-between gap-3.5 ${
                          qtyInCart > 0 ? 'border-brand border-2' : 'theme-border'
                        } ${!prod.disponible ? 'opacity-70' : ''}`}
                      >
                        <div
                          className="flex items-start justify-between gap-3.5 cursor-pointer"
                          onClick={() => setActiveProductModal(prod)}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                              {prod.destacado && (
                                <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-amber-400/25 text-amber-900 dark:text-amber-200">
                                  ★ Destacado
                                </span>
                              )}
                              {!prod.disponible && (
                                <span className="px-2 py-0.5 rounded-md text-xs font-extrabold bg-rose-500/20 text-rose-700 dark:text-rose-300">
                                  Agotado
                                </span>
                              )}
                            </div>

                            <h3 className="text-lg font-extrabold leading-snug">
                              {prod.nombre}
                            </h3>

                            {prod.descripcion && (
                              <p className="mt-1 text-base theme-text-muted line-clamp-3 leading-snug">
                                {prod.descripcion}
                              </p>
                            )}
                          </div>

                          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border theme-border theme-muted shrink-0 flex items-center justify-center">
                            {showImg ? (
                              <img
                                src={prod.imagen_url}
                                alt={prod.nombre}
                                loading="lazy"
                                onError={() =>
                                  setBrokenImages((prev) => ({ ...prev, [prod.id]: true }))
                                }
                                className={`w-full h-full object-cover ${
                                  !prod.disponible ? 'grayscale' : ''
                                }`}
                              />
                            ) : (
                              <div className="w-full h-full bg-brand-soft flex flex-col items-center justify-center select-none">
                                <span className="text-2xl">{cliente.logoEmoji || '🍽️'}</span>
                                <span className="text-xs font-extrabold text-brand mt-0.5">
                                  {getMonogram(prod.nombre)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t theme-border flex items-center justify-between gap-3">
                          <div>
                            <span className="text-xl font-extrabold tabular-nums">
                              {formatCOP(prod.precio)}
                            </span>
                            {hasGroups && (
                              <span className="block text-xs font-bold text-brand">
                                + Opciones disponibles
                              </span>
                            )}
                          </div>

                          {canPlaceOrders && (
                            <button
                              type="button"
                              disabled={!prod.disponible}
                              onClick={() => handleTapProductAction(prod)}
                              className="tap-target px-4 py-2.5 rounded-xl text-sm font-extrabold bg-brand disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1.5"
                            >
                              {!prod.disponible ? (
                                <span>Agotado</span>
                              ) : (
                                <>
                                  <Plus className="w-4 h-4 stroke-[2.5]" />
                                  <span>
                                    {qtyInCart > 0
                                      ? `Agregar (${qtyInCart})`
                                      : hasGroups
                                      ? 'Personalizar'
                                      : 'Agregar'}
                                  </span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          ))
        )}
      </main>

      {/* Pie limpio */}
      <footer
        className={`border-t theme-border theme-card px-4 py-6 text-sm theme-text-muted ${
          canPlaceOrders && totalItems > 0 ? 'pb-28' : ''
        }`}
      >
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="font-bold hover:underline cursor-pointer"
            >
              CartaQR 2027
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => onNavigate(`/${slug}/carta`)}
              className="font-bold text-brand hover:underline cursor-pointer"
            >
              Carta Física Imprimible
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => onNavigate(`/${slug}/qr`)}
              className="font-bold hover:underline cursor-pointer"
            >
              Póster QR
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => onNavigate(`/${slug}/admin`)}
              className="inline-flex items-center gap-1 font-bold hover:underline cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Dueño</span>
            </button>
          </div>

          <span className="text-xs">Precios expresados en pesos colombianos (COP)</span>
        </div>
      </footer>

      {/* Barra flotante inferior sólida cuando hay ítems */}
      {canPlaceOrders && totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-4 theme-bg border-t theme-border">
          <div className="max-w-2xl mx-auto">
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              className="tap-target w-full flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-brand font-extrabold text-base cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5" />
                <span>
                  Ver pedido ({totalItems} {totalItems === 1 ? 'ítem' : 'ítems'})
                </span>
              </div>
              <span className="text-lg font-extrabold tabular-nums">
                {formatCOP(subtotal)}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Modal de opciones de producto / detalle con enlace directo */}
      <ProductOptionsModal
        producto={activeProductModal}
        slug={slug}
        canOrder={canPlaceOrders}
        onClose={() => setActiveProductModal(null)}
        onConfirmAdd={addConfiguredProduct}
      />

      {/* Drawer de checkout colombiano */}
      <CheckoutDrawerModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cliente={cliente}
        slug={slug}
        lines={lines}
        subtotal={subtotal}
        onIncrementLine={incrementLine}
        onDecrementLine={decrementLine}
        onRemoveLine={removeLine}
        onClearCart={clearCart}
        onReconcileFreshProducts={reconcileWithFreshProducts}
        onCatalogRefreshed={onCatalogRefreshed}
      />
    </div>
  );
}
