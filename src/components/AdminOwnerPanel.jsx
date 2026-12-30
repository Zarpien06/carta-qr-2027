import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileText,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  applyBrandColor,
  formatCOP,
  parseCleanCOP,
  withSafeClientDefaults,
} from '../utils/colombia';

const COLOR_SWATCHES = ['#EA580C', '#9A3412', '#E11D48', '#0F766E', '#2563EB', '#16A34A'];

function deepCloneConfig(cfg, slug) {
  return JSON.parse(JSON.stringify(withSafeClientDefaults(cfg, slug)));
}

export function AdminOwnerPanel({
  cliente,
  slug,
  version,
  canEdit,
  onReloadCatalog,
  onPublished,
  onNavigate,
}) {
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(canEdit));
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [tab, setTab] = useState('productos'); // 'productos' | 'modalidades' | 'apariencia' | 'herramientas'
  const [draft, setDraft] = useState(() => deepCloneConfig(cliente, slug));
  const [isDirty, setIsDirty] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [expandedProdId, setExpandedProdId] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');

  const [isPublishing, setIsPublishing] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null);

  useEffect(() => {
    setIsAuthenticated(Boolean(canEdit));
  }, [canEdit]);

  useEffect(() => {
    if (!isDirty && cliente) {
      setDraft(deepCloneConfig(cliente, slug));
    }
  }, [cliente, slug, isDirty]);

  useEffect(() => {
    if (isAuthenticated && draft.colorPrimario) {
      applyBrandColor(draft.colorPrimario);
    }
  }, [isAuthenticated, draft.colorPrimario]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleanPin = pinInput.trim();
    if (cleanPin.length < 6) {
      setAuthError('Ingresa tu PIN numérico de 6 dígitos.');
      return;
    }

    setIsLoggingIn(true);
    setAuthError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ slug, pin: cleanPin }),
      });

      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setAuthError(data?.error || 'PIN inválido.');
        return;
      }

      setPinInput('');
      setIsAuthenticated(true);
      await onReloadCatalog();
    } catch {
      setAuthError('No se pudo conectar con el servidor. Verifica tu conexión.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } catch {
      // Ignorar
    }
    setIsAuthenticated(false);
    setPinInput('');
  };

  const markChanged = (updater) => {
    setDraft((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    setIsDirty(true);
    setStatusBanner(null);
  };

  const handleDiscardDraft = () => {
    setDraft(deepCloneConfig(cliente, slug));
    setNewPin('');
    setIsDirty(false);
    setStatusBanner(null);
  };

  // --- Categorías únicas y reordenamiento de categorías ---
  const orderedCategories = useMemo(() => {
    const seen = new Set();
    const list = [];
    (draft.productos || []).forEach((p) => {
      const cat = p.categoria || 'Menú Principal';
      if (!seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    });
    return list;
  }, [draft.productos]);

  const moveCategory = (catName, direction) => {
    const idx = orderedCategories.indexOf(catName);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= orderedCategories.length) return;

    const nextCats = [...orderedCategories];
    const [moved] = nextCats.splice(idx, 1);
    nextCats.splice(targetIdx, 0, moved);

    markChanged((prev) => {
      const grouped = new Map(nextCats.map((c) => [c, []]));
      prev.productos.forEach((p) => {
        const c = p.categoria || 'Menú Principal';
        if (!grouped.has(c)) grouped.set(c, []);
        grouped.get(c).push(p);
      });
      const rebuilt = [];
      grouped.forEach((items) => rebuilt.push(...items));
      return { ...prev, productos: rebuilt };
    });
  };

  // --- Acciones sobre productos y reordenamiento arriba/abajo ---
  const moveProduct = (prodId, direction) => {
    markChanged((prev) => {
      const list = [...prev.productos];
      const idx = list.findIndex((p) => p.id === prodId);
      const targetIdx = idx + direction;
      if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return prev;
      const [moved] = list.splice(idx, 1);
      list.splice(targetIdx, 0, moved);
      return { ...prev, productos: list };
    });
  };

  const updateProd = (id, patch) => {
    markChanged((prev) => ({
      ...prev,
      productos: prev.productos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const addProduct = () => {
    const id = `${slug}-p-${Date.now().toString(36)}`;
    const defaultCat = draft.productos[0]?.categoria || 'Menú Principal';
    const item = {
      id,
      categoria: defaultCat,
      nombre: 'Nuevo ítem',
      descripcion: '',
      precio: 18000,
      imagen_url: '',
      disponible: true,
      destacado: false,
      gruposOpciones: [],
    };
    markChanged((prev) => ({
      ...prev,
      productos: [item, ...prev.productos],
    }));
    setExpandedProdId(id);
    setSearchFilter('');
  };

  const duplicateProduct = (prod) => {
    const id = `${slug}-copia-${Date.now().toString(36)}`;
    const copy = JSON.parse(JSON.stringify(prod));
    copy.id = id;
    copy.nombre = `${prod.nombre} (Copia)`;
    markChanged((prev) => {
      const idx = prev.productos.findIndex((p) => p.id === prod.id);
      const list = [...prev.productos];
      list.splice(idx + 1, 0, copy);
      return { ...prev, productos: list };
    });
    setExpandedProdId(id);
  };

  const deleteProduct = (id) => {
    markChanged((prev) => ({
      ...prev,
      productos: prev.productos.filter((p) => p.id !== id),
    }));
  };

  // --- Grupos de opciones ---
  const addOptionGroup = (prodId) => {
    markChanged((prev) => ({
      ...prev,
      productos: prev.productos.map((p) => {
        if (p.id !== prodId) return p;
        const groups = Array.isArray(p.gruposOpciones) ? [...p.gruposOpciones] : [];
        groups.push({
          nombre: 'Elige una opción',
          obligatorio: true,
          min: 1,
          max: 1,
          opciones: [
            { nombre: 'Opción 1', precio: 0 },
            { nombre: 'Opción 2', precio: 3000 },
          ],
        });
        return { ...p, gruposOpciones: groups };
      }),
    }));
  };

  const updateOptionGroup = (prodId, gIdx, patch) => {
    markChanged((prev) => ({
      ...prev,
      productos: prev.productos.map((p) => {
        if (p.id !== prodId) return p;
        const groups = p.gruposOpciones.map((g, i) => (i === gIdx ? { ...g, ...patch } : g));
        return { ...p, gruposOpciones: groups };
      }),
    }));
  };

  const removeOptionGroup = (prodId, gIdx) => {
    markChanged((prev) => ({
      ...prev,
      productos: prev.productos.map((p) => {
        if (p.id !== prodId) return p;
        return {
          ...p,
          gruposOpciones: p.gruposOpciones.filter((_, i) => i !== gIdx),
        };
      }),
    }));
  };

  const addOptionChoice = (prodId, gIdx) => {
    markChanged((prev) => ({
      ...prev,
      productos: prev.productos.map((p) => {
        if (p.id !== prodId) return p;
        const groups = p.gruposOpciones.map((g, i) => {
          if (i !== gIdx) return g;
          return {
            ...g,
            opciones: [...(g.opciones || []), { nombre: 'Nueva opción', precio: 0 }],
          };
        });
        return { ...p, gruposOpciones: groups };
      }),
    }));
  };

  const updateOptionChoice = (prodId, gIdx, oIdx, patch) => {
    markChanged((prev) => ({
      ...prev,
      productos: prev.productos.map((p) => {
        if (p.id !== prodId) return p;
        const groups = p.gruposOpciones.map((g, i) => {
          if (i !== gIdx) return g;
          const opciones = g.opciones.map((o, j) => (j === oIdx ? { ...o, ...patch } : o));
          return { ...g, opciones };
        });
        return { ...p, gruposOpciones: groups };
      }),
    }));
  };

  const removeOptionChoice = (prodId, gIdx, oIdx) => {
    markChanged((prev) => ({
      ...prev,
      productos: prev.productos.map((p) => {
        if (p.id !== prodId) return p;
        const groups = p.gruposOpciones.map((g, i) => {
          if (i !== gIdx) return g;
          return { ...g, opciones: g.opciones.filter((_, j) => j !== oIdx) };
        });
        return { ...p, gruposOpciones: groups };
      }),
    }));
  };

  // --- Zonas de domicilio ---
  const addDeliveryZone = () => {
    markChanged((prev) => ({
      ...prev,
      zonasDomicilio: [
        ...prev.zonasDomicilio,
        {
          id: `zona-${Date.now().toString(36)}`,
          nombre: 'Nuevo barrio / zona',
          precio: 5000,
          pedidoMinimo: 20000,
        },
      ],
    }));
  };

  const updateZone = (zId, patch) => {
    markChanged((prev) => ({
      ...prev,
      zonasDomicilio: prev.zonasDomicilio.map((z) => (z.id === zId ? { ...z, ...patch } : z)),
    }));
  };

  const removeZone = (zId) => {
    markChanged((prev) => ({
      ...prev,
      zonasDomicilio: prev.zonasDomicilio.filter((z) => z.id !== zId),
    }));
  };

  // --- Publicar cambios en D1 ---
  const handlePublishChanges = async () => {
    if (newPin.trim() !== '' && !/^\d{6,12}$/.test(newPin.trim())) {
      setStatusBanner({
        type: 'error',
        text: 'El nuevo PIN debe ser numérico y tener mínimo 6 dígitos.',
      });
      return;
    }

    setIsPublishing(true);
    setStatusBanner(null);

    try {
      const payloadBody = {
        expectedVersion: version,
        data: {
          ...draft,
          pausarPedidosHoy: Boolean(draft.pedidosPausados),
          modoOperacion: draft.carritoActivo ? 'whatsapp' : 'solo_carta',
        },
      };
      if (newPin.trim()) {
        payloadBody.newPin = newPin.trim();
      }

      const res = await fetch(`/api/menu?c=${encodeURIComponent(slug)}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payloadBody),
      });

      const result = await res.json();

      if (res.status === 401) {
        setIsAuthenticated(false);
        setAuthError('Tu sesión expiró. Ingresa nuevamente tu PIN.');
        return;
      }

      if (res.status === 409 || result?.conflict) {
        setStatusBanner({
          type: 'conflict',
          text:
            result?.error ||
            'Otro dispositivo publicó cambios recientemente. Recarga la versión actual para evitar sobrescribir.',
        });
        return;
      }

      if (!res.ok || !result?.ok) {
        throw new Error(result?.error || 'Error al guardar los cambios.');
      }

      onPublished({
        data: result.data,
        version: result.version,
        updated_at: result.updated_at,
      });
      setDraft(deepCloneConfig(result.data, slug));
      setNewPin('');
      setIsDirty(false);
      setStatusBanner({
        type: 'success',
        text: `Cambios publicados (v${result.version}). Menú digital, traducción y carta PDF actualizados.`,
      });
    } catch (err) {
      setStatusBanner({
        type: 'error',
        text: err?.message || 'Fallo de red al publicar.',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const exportCatalogJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respaldo-${slug}-v${version}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCatalogCsv = () => {
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const header = ['categoria', 'nombre', 'descripcion', 'precio', 'disponible', 'destacado'];
    const rows = draft.productos.map((p) =>
      [
        escapeCsv(p.categoria),
        escapeCsv(p.nombre),
        escapeCsv(p.descripcion),
        p.precio,
        p.disponible ? 'SI' : 'NO',
        p.destacado ? 'SI' : 'NO',
      ].join(',')
    );
    const csvContent = `\uFEFF${[header.join(','), ...rows].join('\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `catalogo-${slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const visibleProducts = useMemo(() => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return draft.productos;
    return draft.productos.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) || p.categoria.toLowerCase().includes(q)
    );
  }, [draft.productos, searchFilter]);

  // PANTALLA DE LOGIN CON PIN DE 6 DÍGITOS
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl bg-[#1A1A1A] border border-[#2C2C2C] p-6 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 mx-auto rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-orange-400">
              Panel de Administración
            </p>
            <h1 className="text-xl font-extrabold">{cliente?.nombre || slug}</h1>
            <p className="text-sm text-neutral-400">
              Ingresa tu PIN de 6 dígitos para editar tu catálogo.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="pin-6"
                className="block text-xs font-bold uppercase text-neutral-300 mb-1.5 text-center"
              >
                PIN de 6 dígitos
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                <input
                  id="pin-6"
                  type="password"
                  inputMode="numeric"
                  autoComplete="current-password"
                  maxLength={12}
                  autoFocus
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/[^\d]/g, ''));
                    if (authError) setAuthError('');
                  }}
                  placeholder="••••••"
                  className="tap-target w-full pl-11 pr-4 py-3 rounded-xl text-center text-2xl font-extrabold tracking-[0.35em] bg-[#111111] border border-[#333333] focus:outline-none focus:border-orange-500"
                />
              </div>
              {authError && (
                <p className="mt-2 text-xs font-bold text-rose-400 text-center">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="tap-target w-full py-3.5 rounded-xl text-base font-extrabold bg-[#EA580C] hover:bg-[#D94E07] text-white disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Verificando...</span>
                </>
              ) : (
                <span>Entrar al Panel</span>
              )}
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate(`/${slug}`)}
            className="tap-target w-full inline-flex items-center justify-center gap-2 text-sm font-bold text-neutral-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al menú público</span>
          </button>
        </div>
      </div>
    );
  }

  const toggleBtn = (active, labelOn, labelOff) => (
    <button
      type="button"
      onClick={() => {}}
      className={`h-10 px-3.5 rounded-lg text-xs font-extrabold cursor-pointer ${
        active ? 'bg-emerald-600 text-white' : 'bg-neutral-200 text-neutral-700'
      }`}
    >
      {active ? labelOn : labelOff}
    </button>
  );
  void toggleBtn;

  // PANEL DE DUEÑO RESPONSIVO PC (max-w-6xl) + CELULAR
  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#111111] pb-28 overflow-x-hidden">
      {/* Cabecera con los 3 accesos rápidos siempre visibles + switch Pausar hoy */}
      <header className="sticky top-0 z-30 bg-[#111111] text-white border-b border-[#262626]">
        <div className="max-w-6xl mx-auto px-4 py-3 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold truncate">{draft.nombre}</h1>
              <p className="text-xs text-neutral-400">
                /{slug} · Versión activa: <strong>v{version}</strong>
              </p>
            </div>

            {/* 3 accesos rápidos permanentes + Pausar hoy + Salir */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate(`/${slug}`)}
                className="h-9 px-3 rounded-lg text-xs font-extrabold bg-[#222222] hover:bg-[#2E2E2E] text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-orange-400" />
                <span>Ver mi menú</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(`/${slug}/carta`)}
                className="h-9 px-3 rounded-lg text-xs font-extrabold bg-[#222222] hover:bg-[#2E2E2E] text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-orange-400" />
                <span>Carta PDF</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(`/${slug}/qr`)}
                className="h-9 px-3 rounded-lg text-xs font-extrabold bg-[#222222] hover:bg-[#2E2E2E] text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5 text-orange-400" />
                <span>Sacar QR</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  markChanged((p) => ({
                    ...p,
                    pedidosPausados: !p.pedidosPausados,
                    pausarPedidosHoy: !p.pedidosPausados,
                  }))
                }
                className={`h-9 px-3 rounded-lg text-xs font-extrabold cursor-pointer ${
                  draft.pedidosPausados
                    ? 'bg-amber-400 text-[#111111]'
                    : 'bg-emerald-600/25 text-emerald-300 border border-emerald-600/40'
                }`}
              >
                {draft.pedidosPausados ? 'Pausado hoy' : 'Pausar pedidos hoy'}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="h-9 w-9 rounded-lg bg-[#222222] hover:bg-rose-900/60 text-neutral-300 flex items-center justify-center cursor-pointer"
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Pestañas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {[
              { id: 'productos', label: `Productos (${draft.productos.length})` },
              { id: 'modalidades', label: 'Modalidades y Pagos' },
              { id: 'apariencia', label: 'Diseño y Negocio' },
              { id: 'herramientas', label: 'PIN y Respaldo' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`h-10 px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition ${
                  tab === t.id
                    ? 'bg-[#EA580C] text-white'
                    : 'bg-[#1F1F1F] text-neutral-300 hover:bg-[#2A2A2A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-5 space-y-5">
        {statusBanner && (
          <div
            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm font-bold ${
              statusBanner.type === 'success'
                ? 'bg-emerald-50 text-emerald-950 border-emerald-300'
                : statusBanner.type === 'conflict'
                ? 'bg-amber-50 text-amber-950 border-amber-300'
                : 'bg-rose-50 text-rose-950 border-rose-300'
            }`}
          >
            <div className="flex items-start gap-2">
              {statusBanner.type !== 'success' && (
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <span>{statusBanner.text}</span>
            </div>

            {statusBanner.type === 'conflict' && (
              <button
                type="button"
                onClick={async () => {
                  const fresh = await onReloadCatalog();
                  if (fresh?.cliente) {
                    setDraft(deepCloneConfig(fresh.cliente, slug));
                    setIsDirty(false);
                    setStatusBanner(null);
                  }
                }}
                className="h-10 px-4 rounded-lg bg-[#111111] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Recargar versión actual</span>
              </button>
            )}
          </div>
        )}

        {/* TAB 1: PRODUCTOS (TABLA ANCHA EN PC + TARJETAS EN CELULAR + REORDENAMIENTO) */}
        {tab === 'productos' && (
          <div className="space-y-4">
            {/* Reordenar categorías en 1 clic */}
            {orderedCategories.length > 1 && (
              <div className="rounded-xl bg-white border border-neutral-300 p-3.5 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                  Orden de categorías en la carta
                </p>
                <div className="flex flex-wrap gap-2">
                  {orderedCategories.map((cat, idx) => (
                    <div
                      key={cat}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-neutral-100 border border-neutral-300 text-xs font-bold"
                    >
                      <span>{cat}</span>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveCategory(cat, -1)}
                        className="w-6 h-6 rounded hover:bg-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                        title="Subir categoría"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedCategories.length - 1}
                        onClick={() => moveCategory(cat, 1)}
                        className="w-6 h-6 rounded hover:bg-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                        title="Bajar categoría"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Buscador + Botón Nuevo */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="search"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filtrar por nombre o categoría..."
                className="h-11 flex-1 px-4 rounded-xl text-base bg-white border border-neutral-300"
              />
              <button
                type="button"
                onClick={addProduct}
                className="h-11 px-5 rounded-xl text-sm font-extrabold bg-[#111111] hover:bg-[#262626] text-white inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo producto o servicio</span>
              </button>
            </div>

            {/* Encabezado de columnas visible en escritorio lg+ */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-3 px-4 text-xs font-extrabold uppercase tracking-wider text-neutral-500">
              <div className="col-span-4">Nombre del producto / servicio</div>
              <div className="col-span-2">Categoría</div>
              <div className="col-span-2">Precio COP</div>
              <div className="col-span-4 text-right">Estado, Orden y Opciones</div>
            </div>

            <div className="space-y-2.5">
              {visibleProducts.map((prod) => {
                const isOpen = expandedProdId === prod.id;
                const fullIndex = draft.productos.findIndex((p) => p.id === prod.id);
                const isFirst = fullIndex <= 0;
                const isLast = fullIndex === draft.productos.length - 1;

                return (
                  <div
                    key={prod.id}
                    className={`rounded-xl bg-white border p-3.5 lg:px-4 lg:py-3 space-y-3 ${
                      prod.disponible
                        ? 'border-neutral-300'
                        : 'border-rose-300 bg-rose-50/40'
                    }`}
                  >
                    {/* Fila principal responsiva: 12 columnas en PC, apilada limpia en celular */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 lg:items-center">
                      <div className="lg:col-span-4 min-w-0">
                        <input
                          type="text"
                          value={prod.nombre}
                          onChange={(e) => updateProd(prod.id, { nombre: e.target.value })}
                          placeholder="Nombre en español"
                          className="h-11 w-full px-3 rounded-lg text-[15px] font-bold bg-neutral-50 border border-neutral-300"
                        />
                      </div>

                      <div className="lg:col-span-2 min-w-0">
                        <input
                          type="text"
                          value={prod.categoria}
                          onChange={(e) => updateProd(prod.id, { categoria: e.target.value })}
                          placeholder="Categoría"
                          className="h-11 w-full px-3 rounded-lg text-sm font-semibold bg-neutral-50 border border-neutral-300"
                        />
                      </div>

                      <div className="lg:col-span-2 flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-extrabold text-neutral-500">
                            $
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={prod.precio}
                            onChange={(e) =>
                              updateProd(prod.id, { precio: parseCleanCOP(e.target.value) })
                            }
                            aria-label={`Precio de ${prod.nombre}`}
                            className="h-11 w-full pl-6 pr-2.5 rounded-lg text-[15px] font-extrabold tabular-nums bg-neutral-50 border border-neutral-300"
                          />
                        </div>
                        <span className="lg:hidden text-xs font-extrabold text-neutral-600 tabular-nums">
                          {formatCOP(prod.precio)}
                        </span>
                      </div>

                      {/* Switch 1 toque Disponible/Agotado + Subir/Bajar + Destacado + Opciones */}
                      <div className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateProd(prod.id, { disponible: !prod.disponible })}
                          className={`h-10 px-3 rounded-lg text-xs font-extrabold border cursor-pointer ${
                            prod.disponible
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                              : 'bg-rose-100 text-rose-900 border-rose-400'
                          }`}
                        >
                          {prod.disponible ? 'Disponible' : 'Agotado'}
                        </button>

                        <button
                          type="button"
                          disabled={isFirst}
                          onClick={() => moveProduct(prod.id, -1)}
                          className="h-10 w-9 rounded-lg bg-neutral-100 border border-neutral-300 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                          title="Subir orden"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          disabled={isLast}
                          onClick={() => moveProduct(prod.id, 1)}
                          className="h-10 w-9 rounded-lg bg-neutral-100 border border-neutral-300 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                          title="Bajar orden"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => updateProd(prod.id, { destacado: !prod.destacado })}
                          className={`h-10 w-9 rounded-lg border flex items-center justify-center cursor-pointer ${
                            prod.destacado
                              ? 'bg-amber-100 text-amber-900 border-amber-400'
                              : 'bg-neutral-100 text-neutral-500 border-neutral-300'
                          }`}
                          title="Destacar"
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => duplicateProduct(prod)}
                          className="h-10 w-9 rounded-lg bg-neutral-100 text-neutral-800 border border-neutral-300 flex items-center justify-center cursor-pointer"
                          title="Duplicar"
                        >
                          <Copy className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteProduct(prod.id)}
                          className="h-10 w-9 rounded-lg bg-neutral-100 text-rose-700 border border-neutral-300 flex items-center justify-center cursor-pointer"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedProdId(isOpen ? null : prod.id)}
                          className="h-10 px-2.5 rounded-lg text-xs font-extrabold bg-[#111111] text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Detalles ({prod.gruposOpciones?.length || 0})</span>
                          {isOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Panel expandible: Descripción en español (traducción EN es 100% automática), foto y grupos de opciones */}
                    {isOpen && (
                      <div className="pt-3 border-t border-neutral-200 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                              Descripción (se traduce a inglés automáticamente)
                            </label>
                            <textarea
                              rows={2}
                              value={prod.descripcion}
                              onChange={(e) =>
                                updateProd(prod.id, { descripcion: e.target.value })
                              }
                              className="w-full px-3 py-2 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                              URL de Foto externa (opcional)
                            </label>
                            <input
                              type="url"
                              value={prod.imagen_url}
                              onChange={(e) =>
                                updateProd(prod.id, { imagen_url: e.target.value })
                              }
                              placeholder="https://... (deja vacío si no lleva foto)"
                              className="h-11 w-full px-3 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-extrabold">
                              Grupos de opciones / variantes / adiciones
                            </h4>
                            <button
                              type="button"
                              onClick={() => addOptionGroup(prod.id)}
                              className="h-9 px-3 rounded-lg text-xs font-extrabold bg-[#EA580C] text-white inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Agregar grupo</span>
                            </button>
                          </div>

                          {(prod.gruposOpciones || []).map((g, gIdx) => (
                            <div
                              key={gIdx}
                              className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-300 space-y-3"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="text"
                                  value={g.nombre}
                                  onChange={(e) =>
                                    updateOptionGroup(prod.id, gIdx, { nombre: e.target.value })
                                  }
                                  placeholder="Ej. Elige bebida o variante"
                                  className="h-10 flex-1 min-w-[160px] px-3 rounded-lg text-sm font-extrabold bg-white border border-neutral-300"
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateOptionGroup(prod.id, gIdx, {
                                      obligatorio: !g.obligatorio,
                                      min: !g.obligatorio ? 1 : 0,
                                    })
                                  }
                                  className={`h-10 px-3 rounded-lg text-xs font-extrabold border cursor-pointer ${
                                    g.obligatorio
                                      ? 'bg-amber-200 text-amber-950 border-amber-400'
                                      : 'bg-white text-neutral-700 border-neutral-300'
                                  }`}
                                >
                                  {g.obligatorio ? 'Obligatorio' : 'Opcional'}
                                </button>

                                <label className="text-xs font-bold flex items-center gap-1">
                                  <span>Máx:</span>
                                  <input
                                    type="number"
                                    min={1}
                                    max={15}
                                    value={g.max}
                                    onChange={(e) =>
                                      updateOptionGroup(prod.id, gIdx, {
                                        max: Math.max(1, Number(e.target.value) || 1),
                                      })
                                    }
                                    className="h-10 w-16 px-2 rounded-lg text-sm font-extrabold bg-white border border-neutral-300 text-center"
                                  />
                                </label>

                                <button
                                  type="button"
                                  onClick={() => removeOptionGroup(prod.id, gIdx)}
                                  className="h-10 px-2.5 rounded-lg text-rose-700 bg-white border border-neutral-300 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="space-y-2 pl-2 border-l-2 border-neutral-300">
                                {(g.opciones || []).map((opt, oIdx) => (
                                  <div key={oIdx} className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={opt.nombre}
                                      onChange={(e) =>
                                        updateOptionChoice(prod.id, gIdx, oIdx, {
                                          nombre: e.target.value,
                                        })
                                      }
                                      placeholder="Opción"
                                      className="h-10 flex-1 min-w-0 px-3 rounded-lg text-sm bg-white border border-neutral-300"
                                    />
                                    <input
                                      type="text"
                                      inputMode="numeric"
                                      value={opt.precio}
                                      onChange={(e) =>
                                        updateOptionChoice(prod.id, gIdx, oIdx, {
                                          precio: parseCleanCOP(e.target.value),
                                        })
                                      }
                                      placeholder="+$0"
                                      className="h-10 w-24 sm:w-28 px-3 rounded-lg text-sm font-bold tabular-nums bg-white border border-neutral-300"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removeOptionChoice(prod.id, gIdx, oIdx)}
                                      className="h-10 px-2.5 rounded-lg text-rose-600 bg-white border border-neutral-300 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                ))}

                                <button
                                  type="button"
                                  onClick={() => addOptionChoice(prod.id, gIdx)}
                                  className="h-9 px-3 rounded-lg text-xs font-extrabold bg-white border border-neutral-300 cursor-pointer"
                                >
                                  + Añadir opción
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: FLEXIBILIDAD PARA 10 TIPOS DE NEGOCIO (CARRITO, MODALIDADES, BRE-B Y ZONAS) */}
        {tab === 'modalidades' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Bloque izquierdo: Carrito, Modalidades independientes y Textos personalizados */}
            <div className="rounded-2xl bg-white border border-neutral-300 p-5 space-y-4">
              <h2 className="text-lg font-extrabold">
                Configuración según tu tipo de negocio
              </h2>

              {/* Carrito ON / OFF */}
              <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-300 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold">Carrito / Solicitudes a WhatsApp</p>
                  <p className="text-xs text-neutral-600">
                    Apágalo si solo deseas mostrar lista de precios sin botón de pedido.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    markChanged((p) => ({
                      ...p,
                      carritoActivo: !p.carritoActivo,
                      modoOperacion: !p.carritoActivo ? 'whatsapp' : 'solo_carta',
                    }))
                  }
                  className={`h-10 px-4 rounded-lg text-xs font-extrabold cursor-pointer shrink-0 ${
                    draft.carritoActivo
                      ? 'bg-emerald-600 text-white'
                      : 'bg-neutral-200 text-neutral-700'
                  }`}
                >
                  {draft.carritoActivo ? 'ACTIVO' : 'SOLO CARTA'}
                </button>
              </div>

              {/* Modalidades independientes */}
              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                  Modalidades habilitadas en checkout
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      key: 'habilitarDomicilio',
                      title: 'Domicilio',
                      sub: 'Restaurantes y tiendas',
                    },
                    {
                      key: 'habilitarRecoger',
                      title: 'Recoger en local',
                      sub: 'Para llevar / mostrador',
                    },
                    {
                      key: 'habilitarEnLocal',
                      title: 'En local / Mesa',
                      sub: 'Consumo o atención en sede',
                    },
                    {
                      key: 'habilitarFechaHoraSugerida',
                      title: 'Pedir fecha/hora sugerida',
                      sub: 'Barberías, uñas, tortas, citas',
                    },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        markChanged((p) => ({ ...p, [item.key]: !p[item.key] }))
                      }
                      className={`p-3 rounded-xl border text-left cursor-pointer transition ${
                        draft[item.key]
                          ? 'border-emerald-600 bg-emerald-50/70'
                          : 'border-neutral-300 bg-white opacity-70'
                      }`}
                    >
                      <p className="text-sm font-extrabold">
                        {draft[item.key] ? '✓ ' : ''}
                        {item.title}
                      </p>
                      <p className="text-xs text-neutral-600">{item.sub}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Textos personalizados */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-200">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                    Texto del botón WhatsApp
                  </label>
                  <input
                    type="text"
                    value={draft.textoBotonWhatsapp}
                    onChange={(e) =>
                      markChanged((p) => ({ ...p, textoBotonWhatsapp: e.target.value }))
                    }
                    placeholder="Enviar pedido por WhatsApp"
                    className="h-11 w-full px-3 rounded-xl text-sm bg-neutral-50 border border-neutral-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                    Título en Carta PDF
                  </label>
                  <input
                    type="text"
                    value={draft.tituloCartaPdf}
                    onChange={(e) =>
                      markChanged((p) => ({ ...p, tituloCartaPdf: e.target.value }))
                    }
                    placeholder="Carta de Menú / Tarifario 2027"
                    className="h-11 w-full px-3 rounded-xl text-sm bg-neutral-50 border border-neutral-300"
                  />
                </div>
              </div>

              {/* Mensaje cuando Pausar pedidos hoy está activo */}
              <div>
                <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                  Mensaje al pausar pedidos hoy
                </label>
                <input
                  type="text"
                  value={draft.mensajePausa}
                  onChange={(e) =>
                    markChanged((p) => ({ ...p, mensajePausa: e.target.value }))
                  }
                  placeholder="Estamos atendiendo alta demanda..."
                  className="h-11 w-full px-3 rounded-xl text-sm bg-neutral-50 border border-neutral-300"
                />
              </div>
            </div>

            {/* Bloque derecho: Pagos Bre-B/Nequi y Zonas de domicilio */}
            <div className="space-y-5">
              <div className="rounded-2xl bg-white border border-neutral-300 p-5 space-y-4">
                <h2 className="text-lg font-extrabold">Pagos: Llave Bre-B / Nequi / Efectivo</h2>

                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      markChanged((p) => ({
                        ...p,
                        pagos: {
                          ...p.pagos,
                          aceptaTransferencia: !p.pagos.aceptaTransferencia,
                        },
                      }))
                    }
                    className={`h-10 px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      draft.pagos.aceptaTransferencia
                        ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                        : 'bg-neutral-100 text-neutral-600 border-neutral-300'
                    }`}
                  >
                    {draft.pagos.aceptaTransferencia
                      ? '✓ Bre-B / Nequi activo'
                      : 'Sin transferencia'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      markChanged((p) => ({
                        ...p,
                        pagos: { ...p.pagos, aceptaEfectivo: !p.pagos.aceptaEfectivo },
                      }))
                    }
                    className={`h-10 px-3.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      draft.pagos.aceptaEfectivo
                        ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                        : 'bg-neutral-100 text-neutral-600 border-neutral-300'
                    }`}
                  >
                    {draft.pagos.aceptaEfectivo ? '✓ Efectivo activo' : 'Sin efectivo'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                      Etiqueta
                    </label>
                    <input
                      type="text"
                      value={draft.pagos.etiquetaLlave}
                      onChange={(e) =>
                        markChanged((p) => ({
                          ...p,
                          pagos: { ...p.pagos, etiquetaLlave: e.target.value },
                        }))
                      }
                      className="h-11 w-full px-3 rounded-xl text-sm bg-neutral-50 border border-neutral-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                      Llave Bre-B o Nequi
                    </label>
                    <input
                      type="text"
                      value={draft.pagos.llaveBreB}
                      onChange={(e) =>
                        markChanged((p) => ({
                          ...p,
                          pagos: { ...p.pagos, llaveBreB: e.target.value },
                        }))
                      }
                      placeholder="@minegocio o celular"
                      className="h-11 w-full px-3 rounded-xl text-sm font-extrabold bg-neutral-50 border border-neutral-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                      Titular
                    </label>
                    <input
                      type="text"
                      value={draft.pagos.titularCuenta}
                      onChange={(e) =>
                        markChanged((p) => ({
                          ...p,
                          pagos: { ...p.pagos, titularCuenta: e.target.value },
                        }))
                      }
                      className="h-11 w-full px-3 rounded-xl text-sm bg-neutral-50 border border-neutral-300"
                    />
                  </div>
                </div>
              </div>

              {draft.habilitarDomicilio && (
                <div className="rounded-2xl bg-white border border-neutral-300 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-extrabold">Zonas de domicilio</h2>
                      <p className="text-xs text-neutral-600">
                        Barrio, tarifa y pedido mínimo en COP.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addDeliveryZone}
                      className="h-10 px-3.5 rounded-xl text-xs font-extrabold bg-[#111111] text-white inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Agregar zona</span>
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {draft.zonasDomicilio.map((z) => (
                      <div
                        key={z.id}
                        className="grid grid-cols-1 sm:grid-cols-7 gap-2 p-3 rounded-xl bg-neutral-50 border border-neutral-300 items-center"
                      >
                        <input
                          type="text"
                          value={z.nombre}
                          onChange={(e) => updateZone(z.id, { nombre: e.target.value })}
                          placeholder="Barrios"
                          className="h-10 sm:col-span-3 px-3 rounded-lg text-sm font-bold bg-white border border-neutral-300"
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          value={z.precio}
                          onChange={(e) =>
                            updateZone(z.id, { precio: parseCleanCOP(e.target.value) })
                          }
                          placeholder="Tarifa"
                          className="h-10 sm:col-span-2 px-3 rounded-lg text-sm font-bold bg-white border border-neutral-300"
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          value={z.pedidoMinimo}
                          onChange={(e) =>
                            updateZone(z.id, {
                              pedidoMinimo: parseCleanCOP(e.target.value),
                            })
                          }
                          placeholder="Mínimo"
                          className="h-10 sm:col-span-1 px-2.5 rounded-lg text-xs font-bold bg-white border border-neutral-300"
                        />
                        <button
                          type="button"
                          onClick={() => removeZone(z.id)}
                          className="h-10 px-3 rounded-lg text-rose-600 bg-white border border-neutral-300 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: DISEÑO Y DATOS DEL NEGOCIO */}
        {tab === 'apariencia' && (
          <div className="rounded-2xl bg-white border border-neutral-300 p-5 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-extrabold mb-2">Disposición del catálogo</h2>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      {
                        id: 'tarjetas',
                        title: 'Tarjetas',
                        sub: 'Destaca fotos cuando existan',
                      },
                      {
                        id: 'lista',
                        title: 'Lista compacta',
                        sub: 'Ideal para cartas amplias o tarifas',
                      },
                    ].map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => markChanged((p) => ({ ...p, layout: l.id }))}
                        className={`p-3.5 rounded-xl border text-left cursor-pointer ${
                          draft.layout === l.id
                            ? 'border-[#EA580C] bg-orange-50'
                            : 'border-neutral-300'
                        }`}
                      >
                        <p className="text-sm font-extrabold">{l.title}</p>
                        <p className="text-xs text-neutral-600">{l.sub}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-base font-extrabold mb-2">Estilo tipográfico</h2>
                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { id: 'urbano', title: 'Urbano', bg: '#111111', fg: '#F5F5F5' },
                      { id: 'claro', title: 'Claro', bg: '#FFFFFF', fg: '#111111' },
                      { id: 'editorial', title: 'Editorial', bg: '#F8F5F0', fg: '#221A13' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => markChanged((p) => ({ ...p, estilo: s.id }))}
                        className={`p-3 rounded-xl border-2 text-left cursor-pointer ${
                          draft.estilo === s.id ? 'border-[#EA580C]' : 'border-neutral-300'
                        }`}
                        style={{ backgroundColor: s.bg, color: s.fg }}
                      >
                        <p className="text-sm font-extrabold">{s.title}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-extrabold mb-2">Color de marca</span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="color"
                      value={draft.colorPrimario}
                      onChange={(e) =>
                        markChanged((p) => ({
                          ...p,
                          colorPrimario: e.target.value.toUpperCase(),
                        }))
                      }
                      className="w-11 h-11 rounded-xl border border-neutral-300 cursor-pointer"
                    />
                    {COLOR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => markChanged((p) => ({ ...p, colorPrimario: hex }))}
                        className={`w-10 h-10 rounded-xl border-2 cursor-pointer ${
                          draft.colorPrimario.toUpperCase() === hex
                            ? 'border-black scale-105'
                            : 'border-white'
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Color ${hex}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Controles de modo claro/oscuro, idioma automático ES/EN y buscador */}
              <div className="space-y-3">
                <h2 className="text-base font-extrabold">Controles de experiencia en tienda</h2>

                <div className="p-3.5 rounded-xl border border-neutral-300 bg-neutral-50 space-y-2">
                  <span className="block text-xs font-extrabold uppercase text-neutral-600">
                    Tema al abrir la tienda
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'claro', label: 'Modo Claro' },
                      { id: 'oscuro', label: 'Modo Oscuro' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => markChanged((p) => ({ ...p, temaPorDefecto: opt.id }))}
                        className={`h-10 px-3 rounded-lg text-xs font-extrabold border cursor-pointer ${
                          draft.temaPorDefecto === opt.id
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-[#111111] border-neutral-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {[
                  {
                    key: 'permitirCambioTema',
                    title: 'Botón Claro / Oscuro para clientes',
                    sub: 'Permite alternar contraste en el encabezado',
                  },
                  {
                    key: 'bilingue',
                    title: 'Traducción automática ES | EN',
                    sub: 'Traduce interfaz y catálogo sin escribir en inglés',
                  },
                  {
                    key: 'mostrarBuscador',
                    title: 'Lupa de búsqueda rápida',
                    sub: 'Buscador desplegable en el encabezado',
                  },
                ].map((ctrl) => (
                  <div
                    key={ctrl.key}
                    className="p-3.5 rounded-xl border border-neutral-300 bg-neutral-50 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-extrabold">{ctrl.title}</p>
                      <p className="text-xs text-neutral-600">{ctrl.sub}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        markChanged((p) => ({ ...p, [ctrl.key]: !p[ctrl.key] }))
                      }
                      className={`h-10 px-3.5 rounded-lg text-xs font-extrabold cursor-pointer shrink-0 ${
                        draft[ctrl.key]
                          ? 'bg-emerald-600 text-white'
                          : 'bg-neutral-200 text-neutral-700'
                      }`}
                    >
                      {draft[ctrl.key] ? 'Activo' : 'Oculto'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Datos generales */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t border-neutral-200">
              <div>
                <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                  Nombre comercial
                </label>
                <input
                  type="text"
                  value={draft.nombre}
                  onChange={(e) => markChanged((p) => ({ ...p, nombre: e.target.value }))}
                  className="h-11 w-full px-3.5 rounded-xl text-base font-bold bg-neutral-50 border border-neutral-300"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                  WhatsApp (10 dígitos o con 57)
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  value={draft.whatsapp}
                  onChange={(e) =>
                    markChanged((p) => ({
                      ...p,
                      whatsapp: e.target.value.replace(/[^\d]/g, ''),
                    }))
                  }
                  className="h-11 w-full px-3.5 rounded-xl text-base font-bold bg-neutral-50 border border-neutral-300"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                  Ciudad
                </label>
                <input
                  type="text"
                  value={draft.ciudad}
                  onChange={(e) => markChanged((p) => ({ ...p, ciudad: e.target.value }))}
                  className="h-11 w-full px-3.5 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                  Descripción corta
                </label>
                <input
                  type="text"
                  value={draft.subtitulo}
                  onChange={(e) => markChanged((p) => ({ ...p, subtitulo: e.target.value }))}
                  className="h-11 w-full px-3.5 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                  Dirección (enlace a Google Maps)
                </label>
                <input
                  type="text"
                  value={draft.direccionFisica}
                  onChange={(e) =>
                    markChanged((p) => ({ ...p, direccionFisica: e.target.value }))
                  }
                  className="h-11 w-full px-3.5 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                  Horario visible
                </label>
                <input
                  type="text"
                  value={draft.horarioTexto}
                  onChange={(e) =>
                    markChanged((p) => ({ ...p, horarioTexto: e.target.value }))
                  }
                  className="h-11 w-full px-3.5 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                    Abre (24h CO)
                  </label>
                  <input
                    type="time"
                    value={draft.horaApertura}
                    onChange={(e) =>
                      markChanged((p) => ({ ...p, horaApertura: e.target.value }))
                    }
                    className="h-11 w-full px-3 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                    Cierra (24h CO)
                  </label>
                  <input
                    type="time"
                    value={draft.horaCierre}
                    onChange={(e) =>
                      markChanged((p) => ({ ...p, horaCierre: e.target.value }))
                    }
                    className="h-11 w-full px-3 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                  URL Logo (opcional)
                </label>
                <input
                  type="url"
                  value={draft.logoUrl}
                  onChange={(e) => markChanged((p) => ({ ...p, logoUrl: e.target.value }))}
                  placeholder="https://..."
                  className="h-11 w-full px-3.5 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CAMBIAR PIN Y RESPALDO */}
        {tab === 'herramientas' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-2xl bg-white border border-neutral-300 p-5 space-y-3">
              <h2 className="text-lg font-extrabold">Cambiar PIN (mínimo 6 dígitos)</h2>
              <p className="text-xs text-neutral-600">
                Escribe un nuevo PIN numérico y pulsa &ldquo;Publicar cambios&rdquo; abajo.
              </p>
              <input
                type="password"
                inputMode="numeric"
                maxLength={12}
                value={newPin}
                onChange={(e) => {
                  setNewPin(e.target.value.replace(/[^\d]/g, ''));
                  setIsDirty(true);
                }}
                placeholder="Dejar vacío para conservar PIN actual"
                className="h-11 w-full px-4 rounded-xl text-base font-extrabold bg-neutral-50 border border-neutral-300"
              />
            </div>

            <div className="rounded-2xl bg-white border border-neutral-300 p-5 space-y-3">
              <h2 className="text-lg font-extrabold">Exportar copia de respaldo</h2>
              <p className="text-xs text-neutral-600">
                Descarga tu catálogo completo en Excel/CSV o JSON en cualquier momento.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={exportCatalogCsv}
                  className="h-11 px-4 rounded-xl text-sm font-extrabold bg-neutral-100 border border-neutral-300 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Excel / CSV</span>
                </button>
                <button
                  type="button"
                  onClick={exportCatalogJson}
                  className="h-11 px-4 rounded-xl text-sm font-extrabold bg-neutral-100 border border-neutral-300 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Respaldo JSON</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Barra fija inferior de publicación */}
      <div className="fixed inset-x-0 bottom-0 z-40 bg-[#111111] text-white border-t border-[#262626] p-3 sm:p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            {isDirty ? (
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-amber-400 truncate">
                  ● Cambios en borrador sin publicar
                </span>
                <button
                  type="button"
                  onClick={handleDiscardDraft}
                  className="text-xs underline text-neutral-300 hover:text-white shrink-0 cursor-pointer"
                >
                  Descartar
                </button>
              </div>
            ) : (
              <span className="text-xs sm:text-sm font-semibold text-neutral-300">
                Catálogo sincronizado · v{version}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handlePublishChanges}
            disabled={isPublishing}
            className="h-11 px-5 rounded-xl text-sm sm:text-base font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            {isPublishing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Publicando...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Publicar cambios</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
