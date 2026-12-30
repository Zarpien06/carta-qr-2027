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
import { formatCOP, formatUpdatedAtCO, getColombiaStatus, normalizeSearch } from '../utils/colombia';
import { catLabel, makeT, pDesc, pName } from '../utils/i18n';
import { useCartV2 } from '../hooks/useCartV2';
import { ProductOptionsModal } from './ProductOptionsModal';
import { CheckoutDrawerModal } from './CheckoutDrawerModal';

const SIGNATURE = 'Desarrollado por Oscar Cruz · Soluciones Digitales · Bogotá, Colombia';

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
  const words = String(name || '').replace(/[&+]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CQ';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function StoreLogo({ cliente, size = 40 }) {
  const [err, setErr] = useState(false);
  const style = { width: size, height: size };
  if (cliente.logoUrl && !err) {
    return (
      <img
        src={cliente.logoUrl}
        alt={cliente.nombre}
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
      className="r-card bg-brand-soft text-brand font-extrabold text-sm tracking-wide flex items-center justify-center shrink-0 select-none"
      aria-hidden="true"
    >
      {getInitials(cliente.nombre)}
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
      className={`w-9 h-9 r-card border theme-border flex items-center justify-center text-[12px] font-extrabold cursor-pointer ${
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
      <span className="h-9 px-3 r-chip flex items-center text-[12px] font-extrabold theme-muted theme-text-muted border theme-border">
        {t('soldOut')}
      </span>
    );
  }
  if (qtyTotal > 0 && !hasGroups && simpleLineKey) {
    return (
      <div className="flex items-center r-card border theme-border theme-muted" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={() => onMinus(simpleLineKey)}
          className="tap-44 flex items-center justify-center cursor-pointer"
          aria-label="-"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="min-w-6 text-center text-[15px] font-extrabold tabular-nums">{qtyTotal}</span>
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
        <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#111111] text-white text-[11px] font-extrabold flex items-center justify-center">
          {qtyTotal}
        </span>
      )}
    </button>
  );
}

function InfoSheet({ cliente, updatedAt, lang, t, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const mapsQuery = [cliente.direccionFisica, cliente.ciudad, cliente.nombre].filter(Boolean).join(', ');
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className="w-full max-w-lg max-h-[85vh] overflow-y-auto theme-card border-t theme-border p-5 space-y-4"
        style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <StoreLogo cliente={cliente} size={44} />
            <h2 className="h-display text-lg font-extrabold leading-tight truncate">{cliente.nombre}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label={t('close')} className="w-10 h-10 r-card theme-muted flex items-center justify-center cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {cliente.bannerUrl && (
          <img src={cliente.bannerUrl} alt="" loading="lazy" className="w-full h-28 object-cover r-card border theme-border" />
        )}

        {cliente.subtitulo && <p className="text-[15px] theme-text-muted leading-relaxed">{cliente.subtitulo}</p>}

        <dl className="space-y-3 text-[14px]">
          {cliente.horarioTexto && (
            <div className="flex gap-3">
              <Clock className="w-4 h-4 mt-0.5 text-brand shrink-0" />
              <div>
                <dt className="font-bold">{t('hours')}</dt>
                <dd className="theme-text-muted">{cliente.horarioTexto}</dd>
              </div>
            </div>
          )}
          {(cliente.direccionFisica || cliente.ciudad) && (
            <div className="flex gap-3">
              <MapPin className="w-4 h-4 mt-0.5 text-brand shrink-0" />
              <div>
                <dt className="font-bold">{t('address')}</dt>
                <dd className="theme-text-muted">{[cliente.direccionFisica, cliente.ciudad].filter(Boolean).join(' · ')}</dd>
              </div>
            </div>
          )}
        </dl>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="tap-44 w-full r-card bg-brand font-extrabold text-[15px] flex items-center justify-center gap-2"
        >
          <ExternalLink className="w-4 h-4" />
          <span>{t('maps')}</span>
        </a>

        <p className="text-[12px] theme-text-muted">
          {t('updated')}: <strong>{formatUpdatedAtCO(updatedAt, lang === 'en' ? 'en-CO' : 'es-CO')}</strong> · {t('pricesCop')}
        </p>
      </div>
    </div>
  );
}

export function CatalogView({ cliente, slug, updatedAt, initialProductId, onNavigate, onCatalogRefreshed }) {
  const estilo = ['claro', 'urbano', 'editorial'].includes(cliente?.estilo) ? cliente.estilo : 'claro';
  const canToggleTheme =
    cliente?.permitirCambioTema !== undefined ? Boolean(cliente.permitirCambioTema) : true;
  const bilingue =
    cliente?.bilingue !== undefined ? Boolean(cliente.bilingue) : slug === 'demo-cafe';
  const showSearchBtn = cliente?.mostrarBuscador !== false;
  const defaultTema =
    cliente?.temaPorDefecto === 'oscuro' ||
    (cliente?.temaPorDefecto === undefined && estilo === 'urbano')
      ? 'oscuro'
      : 'claro';

  const [temaOverride, setTemaOverride] = useState(() => readLS(`tema:${slug}`));
  const [langState, setLangState] = useState(() => readLS(`lang:${slug}`) || 'es');

  const tema = canToggleTheme && (temaOverride === 'claro' || temaOverride === 'oscuro') ? temaOverride : defaultTema;
  const lang = bilingue && langState === 'en' ? 'en' : 'es';
  const t = useMemo(() => makeT(lang), [lang]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-tema', tema);
    root.setAttribute('data-estilo', estilo);
    return () => {
      root.removeAttribute('data-tema');
      root.removeAttribute('data-estilo');
    };
  }, [tema, estilo]);

  const productos = useMemo(() => (Array.isArray(cliente?.productos) ? cliente.productos : []), [cliente]);
  const prodMap = useMemo(() => new Map(productos.map((p) => [p.id, p])), [productos]);

  const isWhatsappMode = cliente?.modoOperacion !== 'solo_carta';
  const statusCO = useMemo(() => getColombiaStatus(cliente), [cliente]);
  const canOrder = isWhatsappMode && !statusCO.isPausedToday;

  const {
    lines, totalItems, subtotal, getProductTotalQty, addConfiguredProduct,
    incrementLine, decrementLine, removeLine, clearCart, reconcileWithFreshProducts,
  } = useCartV2(slug);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('TODOS');
  const [activeProduct, setActiveProduct] = useState(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  useEffect(() => {
    if (!initialProductId || productos.length === 0) return;
    const target = productos.find((p) => p.id === initialProductId);
    if (target) setActiveProduct(target);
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

  const hasDestacados = useMemo(() => productos.some((p) => p.destacado), [productos]);

  const filtered = useMemo(() => {
    const q = normalizeSearch(searchQuery);
    return productos.filter((p) => {
      if (selectedCategory === 'DESTACADOS' && !p.destacado) return false;
      if (selectedCategory !== 'TODOS' && selectedCategory !== 'DESTACADOS' && p.categoria !== selectedCategory) return false;
      if (!q) return true;
      return normalizeSearch(`${p.nombre} ${p.nombreEn || ''} ${p.descripcion} ${p.categoria}`).includes(q);
    });
  }, [productos, searchQuery, selectedCategory]);

  const sections = useMemo(() => {
    if (selectedCategory !== 'TODOS' || searchQuery.trim() !== '') {
      const title =
        selectedCategory === 'DESTACADOS' ? t('featured') : selectedCategory === 'TODOS' ? t('search') : catLabel(lang, selectedCategory);
      return [{ category: title, items: filtered }];
    }
    const map = new Map();
    filtered.forEach((p) => {
      if (!map.has(p.categoria)) map.set(p.categoria, []);
      map.get(p.categoria).push(p);
    });
    return Array.from(map.entries()).map(([category, items]) => ({ category: catLabel(lang, category), items }));
  }, [filtered, selectedCategory, searchQuery, lang, t]);

  const simpleLine = (productId) =>
    lines.find((l) => l.productId === productId && (!l.selectedOptions || l.selectedOptions.length === 0));

  const handlePlus = (prod) => {
    if (!prod.disponible) return;
    const hasGroups = Array.isArray(prod.gruposOpciones) && prod.gruposOpciones.length > 0;
    if (hasGroups) setActiveProduct(prod);
    else addConfiguredProduct(prod, [], 1);
  };

  const toggleTheme = () => {
    const next = tema === 'oscuro' ? 'claro' : 'oscuro';
    setTemaOverride(next);
    writeLS(`tema:${slug}`, next);
  };
  const toggleLang = () => {
    const next = lang === 'es' ? 'en' : 'es';
    setLangState(next);
    writeLS(`lang:${slug}`, next);
  };

  const statusLabel = statusCO.isPausedToday ? t('paused') : statusCO.isOpen ? t('open') : t('closed');
  const statusDot = statusCO.isPausedToday ? 'bg-amber-500' : statusCO.isOpen ? 'bg-emerald-500' : 'bg-rose-500';
  const isList = cliente?.layout === 'lista';
  const cartBarVisible = canOrder && totalItems > 0;

  const chip = (active) =>
    `h-9 px-3.5 shrink-0 r-chip text-[13px] font-bold border cursor-pointer ${active ? 'bg-brand border-brand' : 'theme-muted theme-border'}`;

  const priceCls = `price text-[16px] font-extrabold tabular-nums ${estilo === 'urbano' ? 'text-brand' : ''}`;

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
      <div className="sticky top-0 z-30 theme-bg border-b theme-border">
        <div className="px-3 pt-2.5 pb-2 flex items-center gap-2.5">
          <StoreLogo cliente={cliente} size={40} />
          <div className="min-w-0 flex-1">
            <h1 className="h-display text-[16px] font-extrabold leading-tight truncate">{cliente.nombre}</h1>
            <div className="mt-0.5 flex items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 r-chip theme-muted border theme-border font-bold">
                <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                <span>{statusLabel}</span>
              </span>
              <button
                type="button"
                onClick={() => setInfoOpen(true)}
                className="font-bold underline underline-offset-2 theme-text-muted py-1 cursor-pointer"
              >
                {t('info')}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {showSearchBtn && (
              <IconBtn label={t('search')} active={searchOpen} onClick={() => setSearchOpen((v) => !v)}>
                <Search className="w-4 h-4" />
              </IconBtn>
            )}
            {bilingue && (
              <IconBtn label={t('switchLang')} onClick={toggleLang}>
                {lang === 'es' ? 'EN' : 'ES'}
              </IconBtn>
            )}
            {canToggleTheme && (
              <IconBtn label={tema === 'oscuro' ? t('toLight') : t('toDark')} onClick={toggleTheme}>
                {tema === 'oscuro' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </IconBtn>
            )}
          </div>
        </div>

        {searchOpen && showSearchBtn && (
          <div className="px-3 pb-2 relative">
            <Search className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 -mt-1 w-4 h-4 theme-text-muted" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPh')}
              aria-label={t('search')}
              className="w-full h-11 pl-10 pr-10 r-card text-[16px] theme-muted border theme-border focus:outline-none focus:border-brand"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('close')}
                className="absolute right-4 top-1/2 -translate-y-1/2 -mt-1 w-8 h-8 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        <nav className="px-3 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar" aria-label="Categorías">
          <button type="button" onClick={() => setSelectedCategory('TODOS')} className={chip(selectedCategory === 'TODOS')}>
            {t('all')}
          </button>
          {hasDestacados && (
            <button type="button" onClick={() => setSelectedCategory('DESTACADOS')} className={chip(selectedCategory === 'DESTACADOS')}>
              {t('featured')}
            </button>
          )}
          {categories.map((cat) => (
            <button key={cat} type="button" onClick={() => setSelectedCategory(cat)} className={chip(selectedCategory === cat)}>
              {catLabel(lang, cat)}
            </button>
          ))}
        </nav>
      </div>

      <main className={`flex-1 w-full max-w-3xl mx-auto px-3 pt-3 space-y-5 ${cartBarVisible ? 'pb-4' : 'pb-6'}`}>
        {statusCO.isPausedToday && (
          <div className="p-3 r-card bg-amber-100 text-amber-950 border border-amber-300 text-[13px]">
            <p className="font-extrabold">{t('pausedTitle')}</p>
            {cliente.mensajePausa && <p className="mt-0.5">{cliente.mensajePausa}</p>}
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
              <h2 className="h-display text-[15px] font-extrabold theme-text-muted px-0.5">{sec.category}</h2>

              <div className={isList ? 'r-card border theme-border theme-card overflow-hidden divide-y theme-border' : 'grid grid-cols-1 md:grid-cols-2 gap-2.5'}>
                {sec.items.map((prod) => {
                  const hasGroups = Array.isArray(prod.gruposOpciones) && prod.gruposOpciones.length > 0;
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
                        onClick={() => setActiveProduct(prod)}
                        className={`p-3 flex items-center gap-3 cursor-pointer ${!prod.disponible ? 'opacity-60' : ''}`}
                      >
                        {showImg && (
                          <img
                            src={prod.imagen_url}
                            alt=""
                            loading="lazy"
                            onError={() => setBrokenImages((p) => ({ ...p, [prod.id]: true }))}
                            className="w-14 h-14 r-card object-cover border theme-border shrink-0"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap gap-1 mb-0.5">{badges(prod)}</div>
                          <h3 className="h-display text-[15px] font-bold leading-snug">{pName(prod, lang)}</h3>
                          {pDesc(prod, lang) && (
                            <p className="text-[13px] theme-text-muted leading-snug line-clamp-2">{pDesc(prod, lang)}</p>
                          )}
                          <p className={`${priceCls} mt-0.5`}>{formatCOP(prod.precio)}</p>
                        </div>
                        {control}
                      </article>
                    );
                  }

                  return (
                    <article
                      key={prod.id}
                      onClick={() => setActiveProduct(prod)}
                      className={`p-3 r-card border theme-card flex gap-3 cursor-pointer ${
                        qtyTotal > 0 ? 'border-brand' : 'theme-border'
                      } ${!prod.disponible ? 'opacity-60' : ''}`}
                    >
                      <div className="min-w-0 flex-1 flex flex-col">
                        <div className="flex flex-wrap gap-1 mb-0.5">{badges(prod)}</div>
                        <h3 className="h-display text-[15px] font-bold leading-snug">{pName(prod, lang)}</h3>
                        {pDesc(prod, lang) && (
                          <p className="mt-0.5 text-[13px] theme-text-muted leading-snug line-clamp-2">{pDesc(prod, lang)}</p>
                        )}
                        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
                          <div>
                            <p className={priceCls}>{formatCOP(prod.precio)}</p>
                            {hasGroups && <p className="text-[11px] font-bold text-brand">{t('withOptions')}</p>}
                          </div>
                          {control}
                        </div>
                      </div>

                      <div className="w-[92px] h-[92px] r-card overflow-hidden border theme-border theme-muted shrink-0 self-start">
                        {showImg ? (
                          <img
                            src={prod.imagen_url}
                            alt={prod.nombre}
                            loading="lazy"
                            onError={() => setBrokenImages((p) => ({ ...p, [prod.id]: true }))}
                            className={`w-full h-full object-cover ${!prod.disponible ? 'grayscale' : ''}`}
                          />
                        ) : (
                          <div className="w-full h-full bg-brand-soft text-brand flex items-center justify-center font-extrabold text-lg select-none">
                            {getInitials(prod.nombre)}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      <footer className={`border-t theme-border px-4 py-5 text-center text-[11px] theme-text-muted space-y-1.5 ${cartBarVisible ? 'pb-24' : ''}`}>
        <p>
          {t('pricesCop')} ·{' '}
          <button type="button" onClick={() => onNavigate(`/${slug}/carta`)} className="underline cursor-pointer">
            {t('cartaPdf')}
          </button>{' '}
          ·{' '}
          <button type="button" onClick={() => onNavigate(`/${slug}/qr`)} className="underline cursor-pointer">
            {t('qr')}
          </button>
        </p>
        <p>{SIGNATURE}</p>
      </footer>

      {cartBarVisible && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-3 theme-bg border-t theme-border">
          <div className="max-w-3xl mx-auto">
            <button
              type="button"
              onClick={() => setIsCheckoutOpen(true)}
              className="w-full h-12 px-4 r-card bg-brand flex items-center justify-between gap-3 font-extrabold text-[15px] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                <span>
                  {t('viewOrder')} ({totalItems} {totalItems === 1 ? t('itemOne') : t('itemMany')})
                </span>
              </span>
              <span className="tabular-nums">{formatCOP(subtotal)}</span>
            </button>
          </div>
        </div>
      )}

      {infoOpen && <InfoSheet cliente={cliente} updatedAt={updatedAt} lang={lang} t={t} onClose={() => setInfoOpen(false)} />}

      <ProductOptionsModal
        producto={activeProduct}
        slug={slug}
        canOrder={canOrder}
        lang={lang}
        t={t}
        onClose={() => setActiveProduct(null)}
        onConfirmAdd={addConfiguredProduct}
      />

      <CheckoutDrawerModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cliente={cliente}
        slug={slug}
        lines={lines}
        subtotal={subtotal}
        t={t}
        lineName={(l) => {
          const p = prodMap.get(l.productId);
          return p ? pName(p, lang) : l.nombre;
        }}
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
