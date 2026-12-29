import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Palette,
  Plus,
  Save,
  Sparkles,
  Store,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { DEFAULT_ADMIN_PIN, SEED_CLIENTES } from '../data/seedClientes';
import { applyBrandTheme, formatCOP } from '../utils/formatters';

const BRAND_SWATCHES = [
  '#D97706', // Ámbar Café
  '#E11D48', // Carmesí Burger
  '#0F766E', // Teal Barber
  '#2563EB', // Azul Real
  '#7C3AED', // Violeta
  '#16A34A', // Esmeralda
];

function getSessionPinKey(slug) {
  return `cartaqr_2027_admin_pin_${slug}`;
}

export function AdminOwnerPanel({
  cliente,
  slug,
  onSaveSuccess,
  onBackToMenu,
}) {
  const [pinInput, setPinInput] = useState('');
  const [unlockedPin, setUnlockedPin] = useState(() => {
    if (typeof window === 'undefined') return '';
    try {
      return window.sessionStorage.getItem(getSessionPinKey(slug)) || '';
    } catch {
      return '';
    }
  });
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const [activeTab, setActiveTab] = useState('productos'); // 'productos' | 'negocio'
  const [formState, setFormState] = useState(() => cloneClientForForm(cliente));
  const [expandedIds, setExpandedIds] = useState({});
  const [filterText, setFilterText] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null); // { type: 'success' | 'error', text }

  // Sincronizar datos iniciales cuando llega la respuesta fresca de KV y no hay edición en curso
  useEffect(() => {
    if (!isDirty && cliente) {
      setFormState(cloneClientForForm(cliente));
    }
  }, [cliente, isDirty]);

  // Previsualizar color de marca en vivo mientras el dueño edita
  useEffect(() => {
    if (unlockedPin && formState.colorPrimario) {
      applyBrandTheme(formState.colorPrimario);
    }
  }, [unlockedPin, formState.colorPrimario]);

  const handleVerifyPin = async (e) => {
    e.preventDefault();
    const cleanPin = pinInput.trim();
    if (cleanPin.length < 4) {
      setAuthError('Ingresa el PIN de 4 dígitos del negocio.');
      return;
    }

    setIsVerifying(true);
    setAuthError('');

    try {
      const response = await fetch(`/api/menu?c=${encodeURIComponent(slug)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ pin: cleanPin, verifyOnly: true }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('application/json')) {
        const result = await response.json();
        if (response.status === 401 || !result.ok) {
          setAuthError(result.error || 'PIN incorrecto. Verifica e intenta de nuevo.');
          setIsVerifying(false);
          return;
        }

        if (result.data) {
          setFormState(cloneClientForForm(result.data));
          onSaveSuccess(result.data);
        }
      } else {
        // Fallback únicamente cuando se ejecuta `vite` puro sin Pages Functions
        const expectedFallback = SEED_CLIENTES[slug]?.pinAdmin || DEFAULT_ADMIN_PIN;
        if (cleanPin !== expectedFallback) {
          setAuthError('PIN incorrecto.');
          setIsVerifying(false);
          return;
        }
      }

      setUnlockedPin(cleanPin);
      try {
        window.sessionStorage.setItem(getSessionPinKey(slug), cleanPin);
      } catch {
        // Ignorar errores de sessionStorage
      }
    } catch {
      setAuthError('Error de red al verificar el PIN. Intenta nuevamente.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleLockSession = () => {
    setUnlockedPin('');
    setPinInput('');
    try {
      window.sessionStorage.removeItem(getSessionPinKey(slug));
    } catch {
      // Ignorar
    }
  };

  const updateBusinessField = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
    setSaveMessage(null);
  };

  const updateProductField = (productId, field, value) => {
    setFormState((prev) => ({
      ...prev,
      productos: prev.productos.map((prod) =>
        prod.id === productId ? { ...prod, [field]: value } : prod
      ),
    }));
    setIsDirty(true);
    setSaveMessage(null);
  };

  const adjustProductPrice = (productId, delta) => {
    setFormState((prev) => ({
      ...prev,
      productos: prev.productos.map((prod) => {
        if (prod.id !== productId) return prod;
        const nextPrice = Math.max(0, (Number(prod.precio) || 0) + delta);
        return { ...prod, precio: nextPrice };
      }),
    }));
    setIsDirty(true);
    setSaveMessage(null);
  };

  const handleAddNewProduct = () => {
    const newId = `${slug}--nuevo-${Date.now().toString(36)}`;
    const defaultCategory =
      formState.productos[0]?.categoria || 'Especiales 2027';

    const newProduct = {
      id: newId,
      categoria: defaultCategory,
      nombre: 'Nuevo Producto',
      descripcion: '',
      precio: 15000,
      imagen_url: '',
      disponible: true,
      destacado: false,
    };

    setFormState((prev) => ({
      ...prev,
      productos: [newProduct, ...prev.productos],
    }));
    setExpandedIds((prev) => ({ ...prev, [newId]: true }));
    setFilterText('');
    setIsDirty(true);
    setSaveMessage(null);
  };

  const handleDeleteProduct = (productId) => {
    setFormState((prev) => ({
      ...prev,
      productos: prev.productos.filter((p) => p.id !== productId),
    }));
    setIsDirty(true);
    setSaveMessage(null);
  };

  const toggleExpandProduct = (productId) => {
    setExpandedIds((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  const handleSaveChanges = async () => {
    if (!unlockedPin) return;

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const response = await fetch(`/api/menu?c=${encodeURIComponent(slug)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          pin: unlockedPin,
          data: formState,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'El endpoint /api/menu requiere Cloudflare Pages Functions (wrangler pages dev o producción).'
        );
      }

      const result = await response.json();

      if (response.status === 401) {
        handleLockSession();
        setAuthError('Tu sesión expiró o el PIN cambió. Ingresa el PIN nuevamente.');
        return;
      }

      if (!response.ok || !result.ok) {
        throw new Error(result.error || 'No fue posible guardar en Cloudflare KV.');
      }

      setFormState(cloneClientForForm(result.data));
      onSaveSuccess(result.data);
      setIsDirty(false);
      setSaveMessage({
        type: 'success',
        text: '¡Cambios guardados en Cloudflare KV y publicados al instante!',
      });
    } catch (err) {
      setSaveMessage({
        type: 'error',
        text: err?.message || 'Error de conexión al guardar cambios.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const visibleProducts = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return formState.productos;
    return formState.productos.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q)
    );
  }, [formState.productos, filterText]);

  // PANTALLA DE BLOQUEO POR PIN (4 DÍGITOS)
  if (!unlockedPin) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center px-4 py-10 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
        <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-7 shadow-xl">
          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-brand-soft border border-brand-soft flex items-center justify-center text-brand mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand">
              Panel de Dueño · CartaQR 2027
            </span>
            <h1 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              {cliente.nombre}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ingresa tu PIN de 4 dígitos para editar precios 2027, productos y disponibilidad en vivo.
            </p>
          </div>

          <form onSubmit={handleVerifyPin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-pin-input"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5 text-center"
              >
                PIN de Administrador
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  id="admin-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/[^\d]/g, ''));
                    if (authError) setAuthError('');
                  }}
                  placeholder="••••"
                  className="w-full pl-10 pr-10 py-3 rounded-2xl text-center text-2xl font-extrabold tracking-[0.45em] bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/40 focus:border-[var(--brand-primary)] transition"
                />
              </div>
              {authError && (
                <p className="mt-2 text-xs font-semibold text-center text-rose-600 dark:text-rose-400">
                  {authError}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl text-sm font-extrabold bg-brand shadow-brand hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verificando PIN...</span>
                </>
              ) : (
                <span>Ingresar al Panel</span>
              )}
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToMenu}
            className="mt-4 w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver al menú público</span>
          </button>
        </div>
      </div>
    );
  }

  // PANEL DE ADMINISTRACIÓN EN TIEMPO REAL
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-28">
      {/* Cabecera fija del administrador */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToMenu}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              title="Ver menú público"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-lg">{formState.logoEmoji || '🍽️'}</span>
                <h1 className="text-sm sm:text-base font-extrabold truncate">
                  Admin · {formState.nombre}
                </h1>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Edición en vivo conectada a Cloudflare KV (`client:{slug}`)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onBackToMenu}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver menú</span>
            </button>

            <button
              type="button"
              onClick={handleLockSession}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
              title="Bloquear panel"
              aria-label="Cerrar sesión de administrador"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Selector de pestañas móvil */}
        <div className="max-w-3xl mx-auto mt-3 grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/90">
          <button
            type="button"
            onClick={() => setActiveTab('productos')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              activeTab === 'productos'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4 text-brand" />
            <span>Precios y Productos ({formState.productos.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('negocio')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
              activeTab === 'negocio'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Store className="w-4 h-4 text-brand" />
            <span>Datos del Negocio</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-4 space-y-4">
        {/* Banner de estado al guardar */}
        {saveMessage && (
          <div
            className={`px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-between gap-2 border ${
              saveMessage.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800'
            }`}
          >
            <span>{saveMessage.text}</span>
            {saveMessage.type === 'success' && (
              <button
                type="button"
                onClick={onBackToMenu}
                className="shrink-0 underline font-extrabold cursor-pointer"
              >
                Abrir menú →
              </button>
            )}
          </div>
        )}

        {activeTab === 'productos' ? (
          <>
            {/* Barra de búsqueda rápida + Botón Agregar Producto */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="search"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filtrar producto o categoría..."
                className="flex-1 px-3.5 py-2.5 rounded-2xl text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/35"
              />

              <button
                type="button"
                onClick={handleAddNewProduct}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold bg-brand shadow-brand hover:opacity-95 transition cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Agregar producto</span>
              </button>
            </div>

            {/* Tarjetas de edición rápida de precios 2027 */}
            <div className="space-y-3">
              {visibleProducts.map((prod) => {
                const isExpanded = Boolean(expandedIds[prod.id]);
                return (
                  <div
                    key={prod.id}
                    className={`rounded-2xl bg-white dark:bg-slate-900 border p-4 shadow-2xs transition ${
                      prod.disponible
                        ? 'border-slate-200/90 dark:border-slate-800'
                        : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/30 dark:bg-rose-950/15'
                    }`}
                  >
                    {/* Fila 1: Nombre + Categoría + Eliminar */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={prod.nombre}
                          onChange={(e) =>
                            updateProductField(prod.id, 'nombre', e.target.value)
                          }
                          placeholder="Nombre del producto"
                          aria-label="Nombre del producto"
                          className="sm:col-span-2 px-3 py-2 rounded-xl text-sm font-bold bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)]"
                        />
                        <input
                          type="text"
                          value={prod.categoria}
                          onChange={(e) =>
                            updateProductField(prod.id, 'categoria', e.target.value)
                          }
                          placeholder="Categoría"
                          aria-label="Categoría"
                          className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(prod.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                        title="Eliminar producto"
                        aria-label={`Eliminar ${prod.nombre}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Fila 2: Edición rápida de precio COP + Toggles Disponible y Destacado */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-1.5">
                        <div className="relative w-32 sm:w-36">
                          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400">
                            $
                          </span>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            step={100}
                            value={prod.precio}
                            onChange={(e) =>
                              updateProductField(
                                prod.id,
                                'precio',
                                Math.max(0, Number.parseInt(e.target.value || '0', 10) || 0)
                              )
                            }
                            aria-label={`Precio de ${prod.nombre} en COP`}
                            className="w-full pl-6 pr-2.5 py-2 rounded-xl text-sm font-extrabold tabular-nums bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)]"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => adjustProductPrice(prod.id, -500)}
                          className="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                        >
                          -500
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustProductPrice(prod.id, 1000)}
                          className="px-2 py-1.5 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                        >
                          +1.000
                        </button>

                        <span className="hidden sm:inline-block text-xs font-bold text-slate-500 dark:text-slate-400 pl-1 tabular-nums">
                          ({formatCOP(prod.precio)})
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {/* Toggle Disponible / Agotado */}
                        <button
                          type="button"
                          onClick={() =>
                            updateProductField(prod.id, 'disponible', !prod.disponible)
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                            prod.disponible
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                              : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                          }`}
                        >
                          {prod.disponible ? '● Disponible' : '✕ Agotado'}
                        </button>

                        {/* Toggle Destacado */}
                        <button
                          type="button"
                          onClick={() =>
                            updateProductField(prod.id, 'destacado', !prod.destacado)
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            prod.destacado
                              ? 'bg-amber-400/20 text-amber-800 dark:text-amber-300 border-amber-400/40'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-transparent'
                          }`}
                          title="Marcar como producto destacado"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Destacado</span>
                        </button>

                        {/* Expandir descripción e imagen */}
                        <button
                          type="button"
                          onClick={() => toggleExpandProduct(prod.id)}
                          className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                          title="Editar descripción y foto"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Detalles opcionales colapsables (Descripción + URL Imagen) */}
                    {isExpanded && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                            Descripción
                          </label>
                          <textarea
                            rows={2}
                            value={prod.descripcion}
                            onChange={(e) =>
                              updateProductField(prod.id, 'descripcion', e.target.value)
                            }
                            placeholder="Ingredientes, tamaño o detalle del servicio..."
                            className="w-full px-3 py-2 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)] resize-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                            URL de Foto (opcional)
                          </label>
                          <input
                            type="url"
                            value={prod.imagen_url}
                            onChange={(e) =>
                              updateProductField(prod.id, 'imagen_url', e.target.value)
                            }
                            placeholder="https://..."
                            className="w-full px-3 py-2 rounded-xl text-xs font-medium bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* PESTAÑA DE DATOS BÁSICOS DEL NEGOCIO */
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 space-y-4 shadow-2xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Nombre del negocio
                </label>
                <input
                  type="text"
                  value={formState.nombre}
                  onChange={(e) => updateBusinessField('nombre', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  WhatsApp de pedidos (con indicativo 57)
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={formState.whatsapp}
                  onChange={(e) =>
                    updateBusinessField('whatsapp', e.target.value.replace(/[^\d]/g, ''))
                  }
                  placeholder="573001234567"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Subtítulo / Especialidad
              </label>
              <input
                type="text"
                value={formState.subtitulo}
                onChange={(e) => updateBusinessField('subtitulo', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Horario de atención
                </label>
                <input
                  type="text"
                  value={formState.horario}
                  onChange={(e) => updateBusinessField('horario', e.target.value)}
                  placeholder="Lun a Dom · 8:00 AM – 9:00 PM"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Ciudad / Sede
                </label>
                <input
                  type="text"
                  value={formState.ciudad}
                  onChange={(e) => updateBusinessField('ciudad', e.target.value)}
                  placeholder="Medellín, Colombia"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-[var(--brand-primary)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {/* Selector de Color de Marca */}
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  <Palette className="w-3.5 h-3.5 text-brand" />
                  <span>Color primario de marca</span>
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    type="color"
                    value={formState.colorPrimario}
                    onChange={(e) =>
                      updateBusinessField('colorPrimario', e.target.value.toUpperCase())
                    }
                    className="w-11 h-11 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer bg-transparent p-0.5"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {BRAND_SWATCHES.map((swatch) => (
                      <button
                        key={swatch}
                        type="button"
                        onClick={() => updateBusinessField('colorPrimario', swatch)}
                        className="w-7 h-7 rounded-full border-2 border-white dark:border-slate-800 shadow-xs flex items-center justify-center cursor-pointer"
                        style={{ backgroundColor: swatch }}
                        aria-label={`Elegir color ${swatch}`}
                      >
                        {formState.colorPrimario.toUpperCase() === swatch && (
                          <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Emoji + Estado Abierto/Cerrado */}
              <div className="flex items-end justify-between gap-3">
                <div className="w-24">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Emoji Logo
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={formState.logoEmoji}
                    onChange={(e) => updateBusinessField('logoEmoji', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-center text-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  />
                </div>

                <div className="flex-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Estado del local
                  </label>
                  <button
                    type="button"
                    onClick={() => updateBusinessField('abierto', !formState.abierto)}
                    className={`w-full py-2.5 px-3 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                      formState.abierto
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                    }`}
                  >
                    {formState.abierto ? '🟢 Abierto al público' : '🔴 Cerrado temporalmente'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Barra inferior fija para Guardar Cambios en Cloudflare KV */}
      <div className="fixed inset-x-0 bottom-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200/85 dark:border-slate-800 p-3 sm:p-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
            {isDirty ? (
              <span className="text-amber-600 dark:text-amber-400 font-bold">
                ● Tienes cambios listos para publicar
              </span>
            ) : (
              <span>Catálogo sincronizado</span>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={isSaving}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold bg-brand shadow-brand hover:opacity-95 active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Guardando en KV...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Guardar cambios</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function cloneClientForForm(cliente) {
  return {
    nombre: cliente?.nombre || '',
    subtitulo: cliente?.subtitulo || '',
    whatsapp: cliente?.whatsapp || '',
    ciudad: cliente?.ciudad || '',
    horario: cliente?.horario || '',
    abierto: cliente?.abierto !== false,
    moneda: cliente?.moneda || 'COP',
    colorPrimario: cliente?.colorPrimario || '#D97706',
    logoEmoji: cliente?.logoEmoji || '☕',
    logoUrl: cliente?.logoUrl || '',
    productos: Array.isArray(cliente?.productos)
      ? cliente.productos.map((p) => ({ ...p }))
      : [],
  };
}
