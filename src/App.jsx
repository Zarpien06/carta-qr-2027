import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Lock, QrCode, SearchX, Sparkles, Store } from 'lucide-react';
import SEED_CLIENTES, { DEFAULT_CLIENTE_SLUG } from './data/seedClientes';
import { applyBrandTheme } from './utils/formatters';
import { useTheme } from './hooks/useTheme';
import { useClientCatalog } from './hooks/useClientCatalog';
import { useCart } from './hooks/useCart';
import { MenuHeader } from './components/MenuHeader';
import { ProductSkeletonGrid } from './components/ProductSkeletonGrid';
import { ProductCard } from './components/ProductCard';
import { FloatingCartBar } from './components/FloatingCartBar';
import { CartDrawerModal } from './components/CartDrawerModal';
import { QrPosterView } from './components/QrPosterView';
import { AdminOwnerPanel } from './components/AdminOwnerPanel';

function readUrlParams() {
  if (typeof window === 'undefined') {
    return { slugParam: DEFAULT_CLIENTE_SLUG, isQrPoster: false, isAdmin: false };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    slugParam: params.get('c') || DEFAULT_CLIENTE_SLUG,
    isQrPoster: params.get('qr') === '1',
    isAdmin: params.get('admin') === '1',
  };
}

export default function App() {
  const [urlState, setUrlState] = useState(readUrlParams);
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    const onPopState = () => setUrlState(readUrlParams());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateRoute = useCallback((nextSlug, { qr = false, admin = false } = {}) => {
    const url = new URL(window.location.href);
    url.search = '';
    url.searchParams.set('c', nextSlug);
    if (qr) url.searchParams.set('qr', '1');
    if (admin) url.searchParams.set('admin', '1');
    window.history.pushState({}, '', url.toString());
    setUrlState(readUrlParams());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Carga en tiempo real desde Cloudflare Pages Functions + KV (/api/menu?c=<slug>)
  const {
    cliente,
    resolvedSlug: slug,
    isLoading,
    isRefreshing,
    source,
    error,
    refreshCatalog,
    applySavedClientData,
  } = useClientCatalog(urlState.slugParam);

  const productos = useMemo(() => cliente?.productos || [], [cliente]);

  // Aplicar variables CSS dinámicas --brand-primary según cliente activo
  useEffect(() => {
    if (!cliente) return;
    applyBrandTheme(cliente.colorPrimario);
    if (urlState.isAdmin) {
      document.title = `Admin · ${cliente.nombre} | CartaQR 2027`;
    } else if (urlState.isQrPoster) {
      document.title = `Póster QR · ${cliente.nombre} | CartaQR 2027`;
    } else {
      document.title = `${cliente.nombre} — Menú Digital | CartaQR 2027`;
    }
  }, [cliente, urlState.isAdmin, urlState.isQrPoster]);

  // Carrito persistente por cliente
  const {
    items: cartItems,
    totalItems,
    totalPrice,
    getItemQty,
    addItem,
    decrementItem,
    removeItem,
    clearCart,
  } = useCart(slug, productos);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('TODOS');
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    setSearchQuery('');
    setSelectedCategory('TODOS');
    setIsCartOpen(false);
  }, [slug]);

  const categories = useMemo(() => {
    const seen = new Set();
    const ordered = [];
    productos.forEach((p) => {
      if (p.categoria && !seen.has(p.categoria)) {
        seen.add(p.categoria);
        ordered.push(p.categoria);
      }
    });
    return ordered;
  }, [productos]);

  const hasDestacados = useMemo(
    () => productos.some((p) => p.destacado),
    [productos]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return productos.filter((p) => {
      if (selectedCategory === 'DESTACADOS' && !p.destacado) return false;
      if (
        selectedCategory !== 'TODOS' &&
        selectedCategory !== 'DESTACADOS' &&
        p.categoria !== selectedCategory
      ) {
        return false;
      }

      if (!query) return true;
      return (
        p.nombre.toLowerCase().includes(query) ||
        p.descripcion.toLowerCase().includes(query) ||
        p.categoria.toLowerCase().includes(query)
      );
    });
  }, [productos, searchQuery, selectedCategory]);

  const groupedSections = useMemo(() => {
    if (selectedCategory !== 'TODOS' || searchQuery.trim() !== '') {
      const label =
        selectedCategory === 'DESTACADOS'
          ? 'Recomendados de la casa'
          : selectedCategory === 'TODOS'
          ? `Resultados (${filteredProducts.length})`
          : selectedCategory;

      return [{ category: label, items: filteredProducts }];
    }

    const map = new Map();
    filteredProducts.forEach((item) => {
      if (!map.has(item.categoria)) {
        map.set(item.categoria, []);
      }
      map.get(item.categoria).push(item);
    });

    return Array.from(map.entries()).map(([category, items]) => ({
      category,
      items,
    }));
  }, [filteredProducts, selectedCategory, searchQuery]);

  // 1) Vista Mini-Panel de Dueño en Tiempo Real (?c=<slug>&admin=1)
  if (urlState.isAdmin) {
    return (
      <AdminOwnerPanel
        cliente={cliente}
        slug={slug}
        onSaveSuccess={applySavedClientData}
        onBackToMenu={() => navigateRoute(slug, { qr: false, admin: false })}
      />
    );
  }

  // 2) Vista Póster QR Listo para Imprimir (?c=<slug>&qr=1)
  if (urlState.isQrPoster) {
    return (
      <QrPosterView
        cliente={cliente}
        slug={slug}
        onBackToMenu={() => navigateRoute(slug, { qr: false, admin: false })}
      />
    );
  }

  const demoSlugs = Object.keys(SEED_CLIENTES);

  // 3) Vista Pública del Menú Digital (?c=<slug>)
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <MenuHeader
        cliente={cliente}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenQrPoster={() => navigateRoute(slug, { qr: true })}
        onOpenAdmin={() => navigateRoute(slug, { admin: true })}
        onRefreshMenu={refreshCatalog}
        isRefreshing={isLoading || isRefreshing}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        hasDestacados={hasDestacados}
      />

      <main
        className={`flex-1 max-w-4xl w-full mx-auto px-4 pt-5 ${
          totalItems > 0 ? 'pb-32' : 'pb-14'
        }`}
      >
        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-2xl text-xs font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
            {error}
          </div>
        )}

        {isLoading ? (
          <ProductSkeletonGrid count={6} />
        ) : filteredProducts.length === 0 ? (
          <div className="py-14 px-4 text-center rounded-3xl bg-white/75 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800">
            <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-brand-soft text-brand flex items-center justify-center">
              <SearchX className="w-6 h-6" />
            </div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              No encontramos coincidencias
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
              Prueba con otro término o vuelve a ver todas las categorías disponibles.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('TODOS');
              }}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-brand shadow-2xs cursor-pointer"
            >
              Ver todo el menú
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedSections.map((section) => (
              <section key={section.category} className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                    {selectedCategory === 'DESTACADOS' && (
                      <Sparkles className="w-5 h-5 text-brand" />
                    )}
                    <span>{section.category}</span>
                  </h2>
                  <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">
                    {section.items.length}{' '}
                    {section.items.length === 1 ? 'opción' : 'opciones'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.items.map((producto) => (
                    <ProductCard
                      key={producto.id}
                      producto={producto}
                      qty={getItemQty(producto.id)}
                      onAdd={addItem}
                      onDecrement={decrementItem}
                      fallbackEmoji={cliente.logoEmoji}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>

      <footer
        className={`border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/50 backdrop-blur-md px-4 py-6 ${
          totalItems > 0 ? 'pb-28' : ''
        }`}
      >
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
              <Store className="w-3.5 h-3.5 text-brand" />
              <span>Demos multi-cliente:</span>
            </span>
            {demoSlugs.map((demoSlug) => {
              const itemCliente = SEED_CLIENTES[demoSlug];
              const isCurrent = demoSlug === slug;
              return (
                <button
                  key={demoSlug}
                  type="button"
                  onClick={() => navigateRoute(demoSlug, { qr: false, admin: false })}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition cursor-pointer ${
                    isCurrent
                      ? 'bg-brand shadow-2xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {itemCliente.logoEmoji} {itemCliente.nombre}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigateRoute(slug, { qr: true })}
              className="inline-flex items-center gap-1 font-bold text-brand hover:underline cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Póster QR</span>
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigateRoute(slug, { admin: true })}
              className="inline-flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300 hover:text-brand transition cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Panel Dueño</span>
            </button>
            <span aria-hidden="true">·</span>
            <span>
              CartaQR 2027 ({source === 'kv' ? 'Cloudflare KV' : 'Catálogo semilla'})
            </span>
          </div>
        </div>
      </footer>

      <FloatingCartBar
        totalItems={totalItems}
        totalPrice={totalPrice}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <CartDrawerModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cliente={cliente}
        items={cartItems}
        totalItems={totalItems}
        totalPrice={totalPrice}
        onAdd={addItem}
        onDecrement={decrementItem}
        onRemove={removeItem}
        onClearCart={clearCart}
      />
    </div>
  );
}
