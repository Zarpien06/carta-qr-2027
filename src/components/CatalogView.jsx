import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  MapPin,
  Minus,
  Moon,
  Plus,
  Search,
  ShoppingBag,
  Sun,
  X,
} from 'lucide-react';
import {
  formatCOP,
  formatUpdatedAtCO,
  getColombiaStatus,
  normalizeSearch,
} from '../utils/colombia';
import { useUiLang } from '../utils/i18n';
import { useAutoTranslateClient } from '../hooks/useAutoTranslate';
import { useCartV2 } from '../hooks/useCartV2';
import { ProductOptionsModal } from './ProductOptionsModal';
import { CheckoutDrawerModal } from './CheckoutDrawerModal';

function readLS(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeLS(key, val) {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // ignorar
  }
}

function getInitials(name) {
  const words = String(name || '')
    .replace(/[&+]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'CQ';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function StoreLogo({ cliente, size = 38 }) {
  const [err, setErr] = useState(false);
  const style = { width: size, height: size };
  if (cliente?.logoUrl && !err) {
    return (
      <img
        src={cliente.logoUrl}
        alt={cliente.nombre || ''}
        style={style}
        loading="lazy"
        onError={() => setErr(true)}
        className="r-card object-cover border theme-border shrink-0"
      />
    );
  }
  return (
    <div
      style={style}
      className="r-card bg-brand text-xs font-extrabold tracking-wide flex items-center justify-center shrink-0 select-none"
      aria-hidden="true"
    >
      {getInitials(cliente?.nombre)}
    </div>
  );
}

function IconBtn({ onClick, label, children, active }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`h-9 min-w-9 px-2 r-card border theme-border flex items-center justify-center text-[12px] font-extrabold cursor-pointer transition ${
        active ? 'bg-brand border-brand' : 'theme-muted'
      }`}
    >
      {children}
    </button>
  );
}

function AddControl({ prod, canOrder, hasGroups, qtyTotal, simpleLineKey, onPlus, onMinus, t }) {
  if (!canOrder) return null;
  if (!prod.disponible) {
    return (
      <span className="h-9 px-3 r-chip flex items-center text-[11px] font-extrabold theme-muted theme-text-muted border theme-border shrink-0">
        {t('soldOut')}
      </span>
    );
  }
  if (qtyTotal > 0 && !hasGroups && simpleLineKey) {
    return (
      <div
        className="flex items-center r-card border theme-border theme-muted shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onMinus(simpleLineKey)}
          className="tap-44 flex items-center justify-center cursor-pointer"
          aria-label="-"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="min-w-6 text-center text-[15px] font-extrabold tabular-nums">
          {qtyTotal}
        </span>
        <button
          type="button"
          onClick={() => onPlus(prod)}
          className="tap-44 flex items-center justify-center cursor-pointer"
          aria-label="+"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onPlus(prod);
      }}
      aria-label={`${t('add')} ${prod.nombre}`}
      className="relative tap-44 r-card bg-brand flex items-center justify-center cursor-pointer shrink-0"
    >
      <Plus className="w-5 h-5 stroke-[2.5]" />
      {qtyTotal > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#111111] text-white border border-[#333333] text-[11px] font-extrabold flex items-center justify-center">
          {qtyTotal}
        </span>
      )}
    </button>
  );
}

export function CatalogView({
  cliente,
  slug,
  updatedAt,
  initialProductId,
  onNavigate,
  onCatalogRefreshed,
}) {
  const estilo = ['claro', 'urbano', 'editorial'].includes(cliente?.estilo)
    ? cliente.estilo
    : 'claro';
  const canToggleTheme = cliente?.permitirCambioTema !== false;
  const bilingue = cliente?.bilingue !== false;
  const showSearchBtn = cliente?.mostrarBuscador !== false;
  const defaultTema = cliente?.temaPorDefecto === 'oscuro' ? 'oscuro' : 'claro';

  const [temaOverride, setTemaOverride] = useState(() => readLS(`tema:${slug}`));
  const { lang: storedLang, setLang, t: rawT } = useUiLang(`lang:${slug}`);

  const tema =
    canToggleTheme && (temaOverride === 'claro' || temaOverride === 'oscuro')
      ? temaOverride
      : defaultTema;
  const lang = bilingue ? storedLang : 'es';
  const t = useMemo(() => (bilingue ? rawT : (k, v) => rawT(k, v)), [bilingue, rawT]);

  // Traducción automática dinámica del catálogo cuando lang === 'en'
  const { displayCliente, isTranslating } = useAutoTranslateClient(cliente, lang);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-tema', tema);
    root.setAttribute('data-estilo', estilo);
    return () => {
      root.removeAttribute('data-tema');
      root.removeAttribute('data-estilo');
    };
  }, [tema, estilo]);

  const productos = useMemo(
    () => (Array.isArray(displayCliente?.productos) ? displayCliente.productos : []),
    [displayCliente]
  );
  const prodMap = useMemo(() => new Map(productos.map((p) => [p.id, p])), [productos]);

  const carritoActivo =
    displayCliente?.carritoActivo !== undefined
      ? Boolean(displayCliente.carritoActivo)
      : displayCliente?.modoOperacion !== 'solo_carta';

  const statusCO = useMemo(() => getColombiaStatus(displayCliente), [displayCliente]);
  const canOrder = carritoActivo && !statusCO.isPausedToday;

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

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('TODOS');
  const [activeProductId, setActiveProductId] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  useEffect(() => {
    if (!initialProductId || productos.length === 0) return;
    if (productos.some((p) => p.id === initialProductId)) {
      setActiveProductId(initialProductId);
    }
  }, [initialProductId, productos]);

  const activeProduct = useMemo(
    () => (activeProductId ? prodMap.get(activeProductId) || null : null),
    [activeProductId, prodMap]
  );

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

  // Resetear filtro si cambia el idioma y el nombre de categoría traducido cambió
  useEffect(() => {
    if (
      selectedCategory !== 'TODOS' &&
      selectedCategory !== 'DESTACADOS' &&
      !categories.includes(selectedCategory)
    ) {
      setSelectedCategory('TODOS');
    }
  }, [categories, selectedCategory]);

  const hasDestacados = useMemo(() => productos.some((p) => p.destacado), [productos]);

  const filtered = useMemo(() => {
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
      return normalizeSearch(
        `${p.nombre} ${p.nombreOriginal || ''} ${p.descripcion} ${p.categoria}`
      ).includes(q);
    });
  }, [productos, searchQuery, selectedCategory]);

  const sections = useMemo(() => {
    if (selectedCategory !== 'TODOS' || searchQuery.trim() !== '') {
      const title =
        selectedCategory === 'DESTACADOS'
          ? t('featured')
          : selectedCategory === 'TODOS'
          ? t('search')
          : selectedCategory;
      return [{ category: title, items: filtered }];
    }
    const map = new Map();
    filtered.forEach((p) => {
      if (!map.has(p.categoria)) map.set(p.categoria, []);
      map.get(p.categoria).push(p);
    });
    return Array.from(map.entries()).map(([category, items]) => ({ category, items }));
  }, [filtered, selectedCategory, searchQuery, t]);

  const simpleLine = (productId) =>
    lines.find(
      (l) =>
        l.productId === productId &&
        (!l.selectedOptions || l.selectedOptions.length === 0) &&
        !l.itemNote
    );

  const handlePlus = (prod) => {
    if (!prod.disponible) return;
    const hasGroups = Array.isArray(prod.gruposOpciones) && prod.gruposOpciones.length > 0;
    if (hasGroups) {
      setActiveProductId(prod.id);
    } else {
      addConfiguredProduct(prod, [], 1, '');
    }
  };

  const toggleTheme = () => {
    const next = tema === 'oscuro' ? 'claro' : 'oscuro';
    setTemaOverride(next);
    writeLS(`tema:${slug}`, next);
  };

  const statusLabel = statusCO.isPausedToday
    ? t('paused')
    : statusCO.isOpen
    ? t('open')
    : t('closed');
  const statusDot = statusCO.isPausedToday
    ? 'bg-amber-500'
    : statusCO.isOpen
    ? 'bg-emerald-500'
    : 'bg-rose-500';

  const isList = displayCliente?.layout === 'lista';
  const cartBarVisible = canOrder && totalItems > 0;

  const addressLine = [displayCliente.direccionFisica, displayCliente.ciudad]
    .filter(Boolean)
    .join(', ');
  const mapsUrl = addressLine
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${displayCliente.nombre}, ${addressLine}`
      )}`
    : '';

  const chip = (active) =>
    `h-8 px-3.5 shrink-0 r-chip text-[13px] font-bold border cursor-pointer transition ${
      active ? 'bg-brand border-brand' : 'theme-muted theme-border'
    }`;

  const badges = (prod) => (
    <>
      {prod.destacado && (
        <span className="px-1.5 py-0.5 r-chip text-[10px] font-extrabold uppercase tracking-wide bg-brand-soft text-brand">
          {t('featuredBadge')}
        </span>
      )}
      {!prod.disponible && (
        <span className="px-1.5 py-0.5 r-chip text-[10px] font-extrabold uppercase tracking-wide theme-muted theme-text-muted border theme-border">
          {t('soldOut')}
        </span>
      )}
    </>
  );

  return (
    <div data-tema={tema} data-estilo={estilo} className="min-h-screen theme-bg flex flex-col">
      {/* Encabezado superior + franja natural de información + barra sticky de categorías */}
      <header className="theme-bg border-b theme-border">
        <div className="max-w-4xl mx-auto px-3 pt-2.5 pb-2 space-y-1.5">
          {/* Fila 1: Logo + Nombre + Controles derechos */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <StoreLogo cliente={displayCliente} size={38} />
              <div className="min-w-0">
                <h1 className="h-display text-[16px] sm:text-[18px] font-extrabold leading-tight truncate">
                  {displayCliente.nombre}
                </h1>
                {isTranslating && (
                  <span className="block text-[11px] font-semibold text-brand">
                    {t('translating')}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {showSearchBtn && (
                <IconBtn
                  label={t('search')}
                  active={searchOpen}
                  onClick={() => setSearchOpen((v) => !v)}
                >
                  <Search className="w-4 h-4" />
                </IconBtn>
              )}

              {bilingue && (
                <div
                  className="inline-flex items-center h-9 r-card border theme-border theme-muted p-0.5 text-[11px] font-extrabold"
                  role="group"
                  aria-label={t('switchLang')}
                >
                  <button
                    type="button"
                    onClick={() => setLang('es')}
                    className={`h-7 px-2 rounded-md cursor-pointer ${
                      lang === 'es' ? 'bg-brand' : 'theme-text-muted'
                    }`}
                  >
                    ES
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`h-7 px-2 rounded-md cursor-pointer ${
                      lang === 'en' ? 'bg-brand' : 'theme-text-muted'
                    }`}
                  >
                    EN
                  </button>
                </div>
              )}

              {canToggleTheme && (
                <IconBtn
                  label={tema === 'oscuro' ? t('toLight') : t('toDark')}
                  onClick={toggleTheme}
                >
                  {tema === 'oscuro' ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </IconBtn>
              )}
            </div>
          </div>

          {/* Franja natural compacta con Estado, Horario corto y Dirección clicable a Google Maps */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] theme-text-muted leading-snug">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[var(--text-main)]">
              <span className={`w-2 h-2 rounded-full ${statusDot}`} />
              <span>{statusLabel}</span>
            </span>

            {displayCliente.horarioTexto && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 shrink-0 text-brand" />
                <span>{displayCliente.horarioTexto}</span>
              </span>
            )}

            {addressLine && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:text-brand"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0 text-brand" />
                <span className="truncate max-w-[240px] sm:max-w-none">{addressLine}</span>
                <ExternalLink className="w-3 h-3 shrink-0 opacity-75" />
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Barra sticky de buscador (cuando se activa) + pills de categorías */}
      <div className="sticky top-0 z-30 theme-bg border-b theme-border">
        <div className="max-w-4xl mx-auto px-3 py-2 space-y-2">
          {searchOpen && showSearchBtn && (
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 theme-text-muted" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPh')}
                aria-label={t('search')}
                className="w-full h-10 pl-10 pr-10 r-card text-[16px] theme-muted border theme-border focus:outline-none focus:border-brand"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t('close')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          <nav
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
            aria-label="Categorías"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('TODOS')}
              className={chip(selectedCategory === 'TODOS')}
            >
              {t('all')}
            </button>
            {hasDestacados && (
              <button
                type="button"
                onClick={() => setSelectedCategory('DESTACADOS')}
                className={chip(selectedCategory === 'DESTACADOS')}
              >
                {t('featured')}
              </button>
            )}
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={chip(selectedCategory === cat)}
              >
                {cat}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Contenido del catálogo */}
      <main
        className={`flex-1 w-full max-w-4xl mx-auto px-3 pt-3 space-y-5 ${
          cartBarVisible ? 'pb-6' : 'pb-8'
        }`}
      >
        {statusCO.isPausedToday && (
          <div className="p-3.5 r-card border theme-alert-warn text-[13px]">
            <p className="font-extrabold">{t('pausedTitle')}</p>
            {displayCliente.mensajePausa && (
              <p className="mt-0.5 opacity-95">{displayCliente.mensajePausa}</p>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="p-6 r-card border theme-border theme-card text-center space-y-3">
            <p className="text-[15px] font-extrabold">{t('noResults')}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('TODOS');
              }}
              className="tap-44 px-4 r-card bg-brand text-[14px] font-extrabold cursor-pointer"
            >
              {t('seeAll')}
            </button>
          </div>
        ) : (
          sections.map((sec) => (
            <section key={sec.category} className="space-y-2">
              <h2 className="h-display text-[15px] font-extrabold theme-text-muted px-0.5">
                {sec.category}
              </h2>

              <div
                className={
                  isList
                    ? 'r-card border theme-border theme-card overflow-hidden divide-y theme-border'
                    : 'grid grid-cols-1 md:grid-cols-2 gap-2.5'
                }
              >
                {sec.items.map((prod) => {
                  const hasGroups =
                    Array.isArray(prod.gruposOpciones) && prod.gruposOpciones.length > 0;
                  const qtyTotal = getProductTotalQty(prod.id);
                  const sl = simpleLine(prod.id);
                  const showImg = Boolean(prod.imagen_url) && !brokenImages[prod.id];

                  const control = (
                    <AddControl
                      prod={prod}
                      canOrder={canOrder}
                      hasGroups={hasGroups}
                      qtyTotal={qtyTotal}
                      simpleLineKey={sl?.lineKey}
                      onPlus={handlePlus}
                      onMinus={decrementLine}
                      t={t}
                    />
                  );

                  if (isList) {
                    return (
                      <article
                        key={prod.id}
                        onClick={() => setActiveProductId(prod.id)}
                        className={`p-3 flex items-center justify-between gap-3 cursor-pointer ${
                          !prod.disponible ? 'opacity-55' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {showImg && (
                            <img
                              src={prod.imagen_url}
                              alt={prod.nombre}
                              loading="lazy"
                              onError={() =>
                                setBrokenImages((p) => ({ ...p, [prod.id]: true }))
                              }
                              className={`w-14 h-14 r-card object-cover border theme-border shrink-0 ${
                                !prod.disponible ? 'grayscale' : ''
                              }`}
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            {(prod.destacado || !prod.disponible) && (
                              <div className="flex flex-wrap gap-1 mb-0.5">{badges(prod)}</div>
                            )}
                            <h3 className="h-display text-[15px] font-bold leading-snug">
                              {prod.nombre}
                            </h3>
                            {prod.descripcion && (
                              <p className="text-[13px] theme-text-muted leading-snug line-clamp-2">
                                {prod.descripcion}
                              </p>
                            )}
                            <div className="mt-1 flex items-center gap-2">
                              <span className="price-text text-[16px] font-extrabold tabular-nums">
                                {formatCOP(prod.precio)}
                              </span>
                              {hasGroups && (
                                <span className="text-[11px] font-bold text-brand">
                                  · {t('withOptions')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {control}
                      </article>
                    );
                  }

                  /* Tarjeta visual: si tiene foto la muestra a la derecha; si NO tiene foto, se adapta limpia a todo el ancho sin recuadros vacíos */
                  return (
                    <article
                      key={prod.id}
                      onClick={() => setActiveProductId(prod.id)}
                      className={`p-3.5 r-card border theme-card flex items-stretch justify-between gap-3 cursor-pointer ${
                        qtyTotal > 0 ? 'border-brand border-2' : 'theme-border'
                      } ${!prod.disponible ? 'opacity-55' : ''}`}
                    >
                      <div className="min-w-0 flex-1 flex flex-col justify-between">
                        <div>
                          {(prod.destacado || !prod.disponible) && (
                            <div className="flex flex-wrap gap-1 mb-1">{badges(prod)}</div>
                          )}
                          <h3 className="h-display text-[15px] sm:text-[16px] font-bold leading-snug">
                            {prod.nombre}
                          </h3>
                          {prod.descripcion && (
                            <p className="mt-0.5 text-[13px] theme-text-muted leading-snug line-clamp-2">
                              {prod.descripcion}
                            </p>
                          )}
                        </div>

                        <div className="pt-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="price-text text-[16px] sm:text-[17px] font-extrabold tabular-nums">
                              {formatCOP(prod.precio)}
                            </p>
                            {hasGroups && (
                              <p className="text-[11px] font-bold text-brand">
                                {t('withOptions')}
                              </p>
                            )}
                          </div>
                          {!showImg && control}
                        </div>
                      </div>

                      {showImg && (
                        <div className="flex flex-col items-end justify-between gap-2 shrink-0">
                          <div className="w-[84px] h-[84px] sm:w-[92px] sm:h-[92px] r-card overflow-hidden border theme-border">
                            <img
                              src={prod.imagen_url}
                              alt={prod.nombre}
                              loading="lazy"
                              onError={() =>
                                setBrokenImages((p) => ({ ...p, [prod.id]: true }))
                              }
                              className={`w-full h-full object-cover ${
                                !prod.disponible ? 'grayscale' : ''
                              }`}
                            />
                          </div>
                          {control}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      {/* Footer discreto con firma clicable, legal y última actualización */}
      <footer
        className={`border-t theme-border px-4 pt-6 text-center text-[11px] theme-text-muted space-y-2 ${
          cartBarVisible ? 'pb-28' : 'pb-24'
        }`}
      >
        <p>
          {t('pricesCop')} · {t('updated')}:{' '}
          <strong>{formatUpdatedAtCO(updatedAt, lang === 'en' ? 'en-CO' : 'es-CO')}</strong>
        </p>
        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <button
            type="button"
            onClick={() => onNavigate(`/${slug}/carta`)}
            className="underline cursor-pointer hover:text-brand"
          >
            {t('cartaPdf')}
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => onNavigate(`/${slug}/qr`)}
            className="underline cursor-pointer hover:text-brand"
          >
            {t('qr')}
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => onNavigate('/privacidad')}
            className="underline cursor-pointer hover:text-brand"
          >
            {t('privacyLink')}
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => onNavigate('/terminos')}
            className="underline cursor-pointer hover:text-brand"
          >
            {t('termsLink')}
          </button>
        </p>
        <p>
          <a
            href="https://oscarcruzdev.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline font-semibold"
          >
            Desarrollado por Oscar Cruz · Soluciones Digitales · Bogotá, Colombia
          </a>
        </p>
      </footer>

      {cartBarVisible && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] theme-bg border-t theme-border">
          <div className="max-w-4xl mx-auto">
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              className="w-full h-12 px-4 r-card bg-brand flex items-center justify-between gap-3 font-extrabold text-[15px] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                <span>
                  {t('viewOrder')} ({totalItems}{' '}
                  {totalItems === 1 ? t('itemOne') : t('itemMany')})
                </span>
              </span>
              <span className="tabular-nums">{formatCOP(subtotal)}</span>
            </button>
          </div>
        </div>
      )}

      <ProductOptionsModal
        producto={activeProduct}
        slug={slug}
        canOrder={canOrder}
        t={t}
        onClose={() => setActiveProductId('')}
        onConfirmAdd={addConfiguredProduct}
      />

      <CheckoutDrawerModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cliente={displayCliente}
        slug={slug}
        lines={lines}
        subtotal={subtotal}
        t={t}
        lineName={(l) => prodMap.get(l.productId)?.nombre || l.nombre}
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
