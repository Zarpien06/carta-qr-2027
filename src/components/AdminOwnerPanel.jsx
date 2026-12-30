import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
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
import { applyBrandColor, formatCOP, parseCleanCOP } from '../utils/colombia';

const COLOR_SWATCHES = ['#EA580C', '#9A3412', '#E11D48', '#0F766E', '#2563EB', '#16A34A'];

function deepCloneConfig(cfg) {
  const estilo = cfg?.estilo || 'claro';
  return JSON.parse(
    JSON.stringify({
      nombre: cfg?.nombre || '',
      subtitulo: cfg?.subtitulo || '',
      whatsapp: cfg?.whatsapp || '',
      ciudad: cfg?.ciudad || '',
      direccionFisica: cfg?.direccionFisica || '',
      horarioTexto: cfg?.horarioTexto || '',
      horaApertura: cfg?.horaApertura || '',
      horaCierre: cfg?.horaCierre || '',
      pausarPedidosHoy: Boolean(cfg?.pausarPedidosHoy),
      mensajePausa:
        cfg?.mensajePausa ||
        'En este momento tenemos alta demanda. Reanudamos pedidos en breve.',
      layout: cfg?.layout || 'tarjetas',
      estilo,
      temaPorDefecto:
        cfg?.temaPorDefecto || (estilo === 'urbano' ? 'oscuro' : 'claro'),
      permitirCambioTema:
        cfg?.permitirCambioTema !== undefined ? Boolean(cfg.permitirCambioTema) : true,
      bilingue: Boolean(cfg?.bilingue),
      mostrarBuscador:
        cfg?.mostrarBuscador !== undefined ? Boolean(cfg.mostrarBuscador) : true,
      colorPrimario: cfg?.colorPrimario || '#EA580C',
      logoUrl: cfg?.logoUrl || '',
      bannerUrl: cfg?.bannerUrl || '',
      modoOperacion: cfg?.modoOperacion || 'whatsapp',
      pagos: {
        aceptaEfectivo: cfg?.pagos?.aceptaEfectivo !== false,
        aceptaTransferencia: cfg?.pagos?.aceptaTransferencia !== false,
        llaveBreB: cfg?.pagos?.llaveBreB || '',
        etiquetaLlave: cfg?.pagos?.etiquetaLlave || 'Llave Bre-B / Nequi / Daviplata',
        titularCuenta: cfg?.pagos?.titularCuenta || '',
      },
      zonasDomicilio: Array.isArray(cfg?.zonasDomicilio) ? cfg.zonasDomicilio : [],
      productos: Array.isArray(cfg?.productos) ? cfg.productos : [],
    })
  );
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

  const [tab, setTab] = useState('productos'); // 'productos' | 'operacion' | 'apariencia' | 'herramientas'
  const [draft, setDraft] = useState(() => deepCloneConfig(cliente));
  const [isDirty, setIsDirty] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [expandedProdId, setExpandedProdId] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');

  const [isPublishing, setIsPublishing] = useState(false);
  const [statusBanner, setStatusBanner] = useState(null); // { type: 'success'|'error'|'conflict', text }

  useEffect(() => {
    setIsAuthenticated(Boolean(canEdit));
  }, [canEdit]);

  useEffect(() => {
    if (!isDirty && cliente) {
      setDraft(deepCloneConfig(cliente));
    }
  }, [cliente, isDirty]);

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

      setPinInput(''); // Jamás guardar PIN en memoria persistente ni localStorage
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
    setDraft(deepCloneConfig(cliente));
    setNewPin('');
    setIsDirty(false);
    setStatusBanner(null);
  };

  // --- Acciones sobre productos ---
  const updateProd = (id, patch) => {
    markChanged((prev) => ({
      ...prev,
      productos: prev.productos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const addProduct = () => {
    const id = `${slug}-p-${Date.now().toString(36)}`;
    const defaultCat = draft.productos[0]?.categoria || 'Especiales';
    const item = {
      id,
      categoria: defaultCat,
      nombre: 'Nuevo producto',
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

  // --- Acciones sobre grupos de opciones de un producto ---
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

  // --- Publicación en D1 con control optimista expectedVersion ---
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
        data: draft,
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
        throw new Error(result?.error || 'Error al guardar en Cloudflare D1.');
      }

      onPublished({
        data: result.data,
        version: result.version,
        updated_at: result.updated_at,
      });
      setDraft(deepCloneConfig(result.data));
      setNewPin('');
      setIsDirty(false);
      setStatusBanner({
        type: 'success',
        text: `¡Publicado con éxito! Versión v${result.version} sincronizada en menú digital y carta física.`,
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

  // --- Exportar respaldo JSON / CSV ---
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
    a.download = `catalogo-${slug}-2027.csv`;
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

  // PANTALLA DE LOGIN CON PIN DE 6 DÍGITOS (COOKIE HTTPONLY)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl bg-[#181818] border border-[#262626] p-6 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-500/15 text-orange-400 flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-orange-400">
              Panel de Dueño · Sesión Segura
            </p>
            <h1 className="text-xl font-extrabold">{cliente?.nombre || slug}</h1>
            <p className="text-sm text-slate-400">
              Ingresa tu PIN de 6 dígitos para editar precios, productos y carta física.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="pin-6" className="block text-xs font-bold uppercase text-slate-300 mb-1.5 text-center">
                PIN de 6 dígitos
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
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
                  className="tap-target w-full pl-11 pr-4 py-3 rounded-xl text-center text-2xl font-extrabold tracking-[0.35em] bg-[#0F0F0F] border border-[#333333] focus:outline-none focus:border-orange-500"
                />
              </div>
              {authError && (
                <p className="mt-2 text-xs font-bold text-rose-400 text-center">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="tap-target w-full py-3.5 rounded-xl text-base font-extrabold bg-orange-600 hover:bg-orange-500 text-white disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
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
            className="tap-target w-full inline-flex items-center justify-center gap-2 text-sm font-bold text-slate-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al menú público</span>
          </button>
        </div>
      </div>
    );
  }

  // PANEL DE DUEÑO CON BORRADOR LOCAL
  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#111111] pb-28">
      {/* Cabecera */}
      <header className="sticky top-0 z-30 bg-[#111111] text-white border-b border-[#262626] px-4 py-3">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => onNavigate(`/${slug}`)}
                className="tap-target w-11 h-11 rounded-xl bg-[#1F1F1F] flex items-center justify-center cursor-pointer"
                title="Abrir menú público"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-extrabold truncate">
                  {draft.nombre}
                </h1>
                <p className="text-xs text-neutral-400">
                  Versión publicada: <strong>v{version}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onNavigate(`/${slug}/carta`)}
                className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-[#1F1F1F] hover:bg-[#2A2A2A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-orange-400" />
                <span className="hidden sm:inline">Carta Física</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(`/${slug}/qr`)}
                className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-[#1F1F1F] hover:bg-[#2A2A2A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <QrCode className="w-4 h-4 text-orange-400" />
                <span>QR</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate(`/${slug}`)}
                className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-[#1F1F1F] hover:bg-[#2A2A2A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">Ver</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="tap-target w-11 h-11 rounded-xl bg-[#1F1F1F] hover:bg-rose-900/60 text-neutral-300 flex items-center justify-center cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Pestañas */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {[
              { id: 'productos', label: `Productos (${draft.productos.length})` },
              { id: 'operacion', label: 'Domicilios y Bre-B' },
              { id: 'apariencia', label: 'Diseño y Local' },
              { id: 'herramientas', label: 'PIN y Respaldo' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`tap-target py-2 px-3 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer ${
                  tab === t.id
                    ? 'bg-orange-600 text-white'
                    : 'bg-[#1F1F1F] text-neutral-300 hover:bg-[#2A2A2A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-4 space-y-4">
        {/* Mensajes de estado o conflicto 409 */}
        {statusBanner && (
          <div
            className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm font-bold ${
              statusBanner.type === 'success'
                ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                : statusBanner.type === 'conflict'
                ? 'bg-amber-100 text-amber-950 border-amber-400'
                : 'bg-rose-100 text-rose-950 border-rose-400'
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
                    setDraft(deepCloneConfig(fresh.cliente));
                    setIsDirty(false);
                    setStatusBanner(null);
                  }
                }}
                className="tap-target px-4 py-2 rounded-xl bg-amber-900 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Recargar última versión</span>
              </button>
            )}
          </div>
        )}

        {/* TAB 1: PRODUCTOS Y GRUPOS DE OPCIONES */}
        {tab === 'productos' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="search"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filtrar por nombre o categoría..."
                className="tap-target flex-1 px-4 py-2.5 rounded-xl text-base bg-white border border-slate-300"
              />
              <button
                type="button"
                onClick={addProduct}
                className="tap-target px-5 py-3 rounded-xl text-sm font-extrabold bg-[#111111] text-white inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo producto</span>
              </button>
            </div>

            <div className="space-y-3">
              {visibleProducts.map((prod) => {
                const isOpen = expandedProdId === prod.id;
                return (
                  <div
                    key={prod.id}
                    className={`rounded-2xl bg-white border p-4 space-y-3 ${
                      prod.disponible ? 'border-slate-300' : 'border-rose-300 bg-rose-50/40'
                    }`}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        value={prod.nombre}
                        onChange={(e) => updateProd(prod.id, { nombre: e.target.value })}
                        placeholder="Nombre del producto"
                        className="tap-target sm:col-span-2 px-3.5 py-2.5 rounded-xl text-base font-extrabold bg-slate-50 border border-slate-300"
                      />
                      <input
                        type="text"
                        value={prod.categoria}
                        onChange={(e) => updateProd(prod.id, { categoria: e.target.value })}
                        placeholder="Categoría"
                        className="tap-target px-3.5 py-2.5 rounded-xl text-base font-semibold bg-slate-50 border border-slate-300"
                      />
                    </div>

                    {/* Fila rápida: Precio COP + Agotado 1 toque + Destacado + Duplicar + Expandir */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2">
                        <div className="relative w-36">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-extrabold text-slate-500">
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
                            className="tap-target w-full pl-7 pr-3 py-2 rounded-xl text-base font-extrabold tabular-nums bg-slate-50 border border-slate-300"
                          />
                        </div>
                        <span className="text-xs font-extrabold text-slate-600 tabular-nums">
                          {formatCOP(prod.precio)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateProd(prod.id, { disponible: !prod.disponible })}
                          className={`tap-target px-3.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                            prod.disponible
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                              : 'bg-rose-100 text-rose-900 border-rose-400'
                          }`}
                        >
                          {prod.disponible ? '● Disponible' : '✕ Agotado'}
                        </button>

                        <button
                          type="button"
                          onClick={() => updateProd(prod.id, { destacado: !prod.destacado })}
                          className={`tap-target px-3 py-2 rounded-xl text-xs font-extrabold border inline-flex items-center gap-1 cursor-pointer ${
                            prod.destacado
                              ? 'bg-amber-100 text-amber-950 border-amber-400'
                              : 'bg-slate-100 text-slate-600 border-slate-300'
                          }`}
                          title="Destacar"
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => duplicateProduct(prod)}
                          className="tap-target px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300 inline-flex items-center gap-1 cursor-pointer"
                          title="Duplicar producto"
                        >
                          <Copy className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteProduct(prod.id)}
                          className="tap-target px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-rose-700 border border-slate-300 cursor-pointer"
                          title="Eliminar producto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setExpandedProdId(isOpen ? null : prod.id)}
                          className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-[#111111] text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Opciones ({prod.gruposOpciones?.length || 0})</span>
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Editor expandible: Descripción, traducción opcional EN, URL imagen y Grupos de Opciones */}
                    {isOpen && (
                      <div className="pt-3 border-t border-neutral-200 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                              Descripción (ES)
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
                              placeholder="https://..."
                              className="tap-target w-full px-3 py-2 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                            />
                          </div>
                        </div>

                        {draft.bilingue && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-neutral-50 border border-neutral-200">
                            <div>
                              <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                                Nombre en inglés (opcional)
                              </label>
                              <input
                                type="text"
                                value={prod.nombreEn || ''}
                                onChange={(e) =>
                                  updateProd(prod.id, { nombreEn: e.target.value })
                                }
                                placeholder={prod.nombre}
                                className="tap-target w-full px-3 py-2 rounded-xl text-sm bg-white border border-neutral-300"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                                Descripción en inglés (opcional)
                              </label>
                              <input
                                type="text"
                                value={prod.descripcionEn || ''}
                                onChange={(e) =>
                                  updateProd(prod.id, { descripcionEn: e.target.value })
                                }
                                placeholder="English description..."
                                className="tap-target w-full px-3 py-2 rounded-xl text-sm bg-white border border-neutral-300"
                              />
                            </div>
                          </div>
                        )}

                        {/* Grupos de Opciones / Combos / Adiciones */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-extrabold">
                              Grupos de opciones (bebidas, términos, adiciones)
                            </h4>
                            <button
                              type="button"
                              onClick={() => addOptionGroup(prod.id)}
                              className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-orange-600 text-white inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Agregar grupo</span>
                            </button>
                          </div>

                          {(prod.gruposOpciones || []).map((g, gIdx) => (
                            <div
                              key={gIdx}
                              className="p-3.5 rounded-xl bg-slate-50 border border-slate-300 space-y-3"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="text"
                                  value={g.nombre}
                                  onChange={(e) =>
                                    updateOptionGroup(prod.id, gIdx, { nombre: e.target.value })
                                  }
                                  placeholder="Ej. Elige tu bebida"
                                  className="tap-target flex-1 min-w-[180px] px-3 py-2 rounded-lg text-sm font-extrabold bg-white border border-slate-300"
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    updateOptionGroup(prod.id, gIdx, {
                                      obligatorio: !g.obligatorio,
                                      min: !g.obligatorio ? 1 : 0,
                                    })
                                  }
                                  className={`tap-target px-3 py-2 rounded-lg text-xs font-extrabold border cursor-pointer ${
                                    g.obligatorio
                                      ? 'bg-amber-200 text-amber-950 border-amber-400'
                                      : 'bg-white text-slate-700 border-slate-300'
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
                                    className="tap-target w-16 px-2 py-1.5 rounded-lg text-sm font-extrabold bg-white border border-slate-300 text-center"
                                  />
                                </label>

                                <button
                                  type="button"
                                  onClick={() => removeOptionGroup(prod.id, gIdx)}
                                  className="tap-target px-2.5 py-2 rounded-lg text-rose-700 bg-white border border-slate-300 cursor-pointer"
                                  title="Quitar grupo"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="space-y-2 pl-2 border-l-2 border-slate-300">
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
                                      className="tap-target flex-1 px-3 py-2 rounded-lg text-sm bg-white border border-slate-300"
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
                                      className="tap-target w-28 px-3 py-2 rounded-lg text-sm font-bold tabular-nums bg-white border border-slate-300"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removeOptionChoice(prod.id, gIdx, oIdx)}
                                      className="tap-target px-2.5 rounded-lg text-rose-600 bg-white border border-slate-300 cursor-pointer"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                ))}

                                <button
                                  type="button"
                                  onClick={() => addOptionChoice(prod.id, gIdx)}
                                  className="tap-target px-3 py-1.5 rounded-lg text-xs font-extrabold bg-white border border-slate-300 cursor-pointer"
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

        {/* TAB 2: OPERACIÓN, PAUSA HOY, ZONAS DE DOMICILIO Y BRE-B */}
        {tab === 'operacion' && (
          <div className="space-y-5">
            {/* Modo de operación y Pausa rápida */}
            <div className="rounded-2xl bg-white border border-slate-300 p-5 space-y-4">
              <h2 className="text-lg font-extrabold">Modo del catálogo y estado de pedidos</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => markChanged((p) => ({ ...p, modoOperacion: 'whatsapp' }))}
                  className={`tap-target p-3.5 rounded-xl border text-left cursor-pointer ${
                    draft.modoOperacion === 'whatsapp'
                      ? 'border-orange-600 bg-orange-50 font-extrabold'
                      : 'border-slate-300'
                  }`}
                >
                  <p className="text-base font-extrabold">Pedidos por WhatsApp</p>
                  <p className="text-xs text-slate-600">Activa carrito, opciones y domicilio</p>
                </button>

                <button
                  type="button"
                  onClick={() => markChanged((p) => ({ ...p, modoOperacion: 'solo_carta' }))}
                  className={`tap-target p-3.5 rounded-xl border text-left cursor-pointer ${
                    draft.modoOperacion === 'solo_carta'
                      ? 'border-orange-600 bg-orange-50 font-extrabold'
                      : 'border-slate-300'
                  }`}
                >
                  <p className="text-base font-extrabold">Solo Carta (Lectura en mesa)</p>
                  <p className="text-xs text-slate-600">Oculta el carrito de compras</p>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-extrabold">Pausar pedidos hoy</p>
                    <p className="text-xs text-slate-600">
                      Muestra tu carta pero detiene temporalmente nuevos pedidos por alta demanda.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      markChanged((p) => ({ ...p, pausarPedidosHoy: !p.pausarPedidosHoy }))
                    }
                    className={`tap-target px-4 py-2.5 rounded-xl text-sm font-extrabold cursor-pointer ${
                      draft.pausarPedidosHoy
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {draft.pausarPedidosHoy ? '⏸ Pedidos Pausados' : '▶ Recibiendo Pedidos'}
                  </button>
                </div>

                {draft.pausarPedidosHoy && (
                  <input
                    type="text"
                    value={draft.mensajePausa}
                    onChange={(e) =>
                      markChanged((p) => ({ ...p, mensajePausa: e.target.value }))
                    }
                    placeholder="Mensaje visible para tus clientes..."
                    className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                  />
                )}
              </div>
            </div>

            {/* Llave Bre-B / Nequi / Daviplata */}
            <div className="rounded-2xl bg-white border border-slate-300 p-5 space-y-4">
              <h2 className="text-lg font-extrabold">Pagos: Llave Bre-B / Nequi / Efectivo</h2>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    markChanged((p) => ({
                      ...p,
                      pagos: { ...p.pagos, aceptaTransferencia: !p.pagos.aceptaTransferencia },
                    }))
                  }
                  className={`tap-target px-4 py-2.5 rounded-xl text-sm font-extrabold border cursor-pointer ${
                    draft.pagos.aceptaTransferencia
                      ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                      : 'bg-slate-100 text-slate-600 border-slate-300'
                  }`}
                >
                  {draft.pagos.aceptaTransferencia ? '✓ Acepta Bre-B / Nequi' : '✕ Sin transferencia'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    markChanged((p) => ({
                      ...p,
                      pagos: { ...p.pagos, aceptaEfectivo: !p.pagos.aceptaEfectivo },
                    }))
                  }
                  className={`tap-target px-4 py-2.5 rounded-xl text-sm font-extrabold border cursor-pointer ${
                    draft.pagos.aceptaEfectivo
                      ? 'bg-emerald-100 text-emerald-950 border-emerald-400'
                      : 'bg-slate-100 text-slate-600 border-slate-300'
                  }`}
                >
                  {draft.pagos.aceptaEfectivo ? '✓ Acepta Efectivo' : '✕ Sin efectivo'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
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
                    className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                    Llave Bre-B o Celular Nequi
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
                    placeholder="Ej. @minegocio2027 o 3001234567"
                    className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base font-extrabold bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                    Nombre del titular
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
                    className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                  />
                </div>
              </div>
            </div>

            {/* Zonas de domicilio */}
            <div className="rounded-2xl bg-white border border-slate-300 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold">Zonas de domicilio por barrio</h2>
                  <p className="text-xs text-slate-600">
                    Define tarifas claras y pedido mínimo en COP.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addDeliveryZone}
                  className="tap-target px-4 py-2.5 rounded-xl text-xs font-extrabold bg-[#111111] text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar zona</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {draft.zonasDomicilio.map((z) => (
                  <div
                    key={z.id}
                    className="grid grid-cols-1 sm:grid-cols-7 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-300 items-center"
                  >
                    <input
                      type="text"
                      value={z.nombre}
                      onChange={(e) => updateZone(z.id, { nombre: e.target.value })}
                      placeholder="Barrios incluidos"
                      className="tap-target sm:col-span-3 px-3 py-2 rounded-lg text-base font-bold bg-white border border-slate-300"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={z.precio}
                      onChange={(e) =>
                        updateZone(z.id, { precio: parseCleanCOP(e.target.value) })
                      }
                      placeholder="Tarifa COP"
                      aria-label="Valor domicilio"
                      className="tap-target sm:col-span-2 px-3 py-2 rounded-lg text-base font-bold bg-white border border-slate-300"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={z.pedidoMinimo}
                      onChange={(e) =>
                        updateZone(z.id, { pedidoMinimo: parseCleanCOP(e.target.value) })
                      }
                      placeholder="Mínimo COP"
                      aria-label="Pedido mínimo"
                      className="tap-target sm:col-span-1 px-3 py-2 rounded-lg text-sm font-bold bg-white border border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => removeZone(z.id)}
                      className="tap-target px-3 py-2 rounded-lg text-rose-600 bg-white border border-slate-300 flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: APARIENCIA (2 LAYOUTS x 3 ESTILOS) Y DATOS DEL LOCAL */}
        {tab === 'apariencia' && (
          <div className="rounded-2xl bg-white border border-slate-300 p-5 space-y-5">
            <div>
              <h2 className="text-lg font-extrabold mb-2">Layout de productos (2 opciones)</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'tarjetas', title: 'Tarjetas con foto', sub: 'Visual para comidas rápidas y tiendas' },
                  { id: 'lista', title: 'Lista compacta', sub: 'Lectura ágil para cartas amplias' },
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => markChanged((p) => ({ ...p, layout: l.id }))}
                    className={`tap-target p-3.5 rounded-xl border text-left cursor-pointer ${
                      draft.layout === l.id
                        ? 'border-orange-600 bg-orange-50'
                        : 'border-slate-300'
                    }`}
                  >
                    <p className="text-base font-extrabold">{l.title}</p>
                    <p className="text-xs text-slate-600">{l.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-extrabold mb-2">Estilo tipográfico y acabado (3 ambientes)</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'urbano', title: 'Urbano', bg: '#0F0F0F', fg: '#F5F5F5' },
                  { id: 'claro', title: 'Claro Moderno', bg: '#FFFFFF', fg: '#111111' },
                  { id: 'editorial', title: 'Editorial Papel', bg: '#F8F5F0', fg: '#241C14' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => markChanged((p) => ({ ...p, estilo: s.id }))}
                    className={`tap-target p-3.5 rounded-xl border-2 text-left cursor-pointer ${
                      draft.estilo === s.id ? 'border-orange-600' : 'border-neutral-300'
                    }`}
                    style={{ backgroundColor: s.bg, color: s.fg }}
                  >
                    <p className="text-base font-extrabold">{s.title}</p>
                    <p className="text-xs opacity-80">Alto contraste móvil</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Controles por tienda: temaPorDefecto, permitirCambioTema, bilingue, mostrarBuscador */}
            <div className="pt-2 border-t border-neutral-200 space-y-3">
              <h2 className="text-lg font-extrabold">Controles del encabezado y experiencia</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-neutral-300 bg-neutral-50 space-y-2">
                  <span className="block text-xs font-extrabold uppercase text-neutral-600">
                    Tema inicial de la tienda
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

                <div className="p-3.5 rounded-xl border border-neutral-300 bg-neutral-50 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold">Permitir cambio Claro / Oscuro</p>
                    <p className="text-xs text-neutral-600">Muestra el botón de tema al visitante</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      markChanged((p) => ({ ...p, permitirCambioTema: !p.permitirCambioTema }))
                    }
                    className={`h-10 px-3.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                      draft.permitirCambioTema
                        ? 'bg-emerald-600 text-white'
                        : 'bg-neutral-200 text-neutral-700'
                    }`}
                  >
                    {draft.permitirCambioTema ? 'Activo' : 'Oculto'}
                  </button>
                </div>

                <div className="p-3.5 rounded-xl border border-neutral-300 bg-neutral-50 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold">Menú bilingüe (ES / EN)</p>
                    <p className="text-xs text-neutral-600">Activa selector de idioma inglés</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => markChanged((p) => ({ ...p, bilingue: !p.bilingue }))}
                    className={`h-10 px-3.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                      draft.bilingue
                        ? 'bg-emerald-600 text-white'
                        : 'bg-neutral-200 text-neutral-700'
                    }`}
                  >
                    {draft.bilingue ? 'Activo' : 'Inactivo'}
                  </button>
                </div>

                <div className="p-3.5 rounded-xl border border-neutral-300 bg-neutral-50 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-extrabold">Buscador con lupa</p>
                    <p className="text-xs text-neutral-600">Ícono compacto desplegable</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      markChanged((p) => ({ ...p, mostrarBuscador: !p.mostrarBuscador }))
                    }
                    className={`h-10 px-3.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                      draft.mostrarBuscador
                        ? 'bg-emerald-600 text-white'
                        : 'bg-neutral-200 text-neutral-700'
                    }`}
                  >
                    {draft.mostrarBuscador ? 'Visible' : 'Oculto'}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <span className="block text-sm font-extrabold mb-2">Color primario de marca</span>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="color"
                  value={draft.colorPrimario}
                  onChange={(e) =>
                    markChanged((p) => ({ ...p, colorPrimario: e.target.value.toUpperCase() }))
                  }
                  className="w-12 h-12 rounded-xl border border-slate-300 cursor-pointer"
                />
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => markChanged((p) => ({ ...p, colorPrimario: hex }))}
                    className={`w-11 h-11 rounded-xl border-2 cursor-pointer ${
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Nombre comercial
                </label>
                <input
                  type="text"
                  value={draft.nombre}
                  onChange={(e) => markChanged((p) => ({ ...p, nombre: e.target.value }))}
                  className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base font-bold bg-slate-50 border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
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
                  className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base font-bold bg-slate-50 border border-slate-300"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Descripción corta
                </label>
                <input
                  type="text"
                  value={draft.subtitulo}
                  onChange={(e) => markChanged((p) => ({ ...p, subtitulo: e.target.value }))}
                  className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Ciudad
                </label>
                <input
                  type="text"
                  value={draft.ciudad}
                  onChange={(e) => markChanged((p) => ({ ...p, ciudad: e.target.value }))}
                  className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Dirección física
                </label>
                <input
                  type="text"
                  value={draft.direccionFisica}
                  onChange={(e) =>
                    markChanged((p) => ({ ...p, direccionFisica: e.target.value }))
                  }
                  className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  Texto de horario
                </label>
                <input
                  type="text"
                  value={draft.horarioTexto}
                  onChange={(e) =>
                    markChanged((p) => ({ ...p, horarioTexto: e.target.value }))
                  }
                  className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                    Abre (24h CO)
                  </label>
                  <input
                    type="time"
                    value={draft.horaApertura}
                    onChange={(e) =>
                      markChanged((p) => ({ ...p, horaApertura: e.target.value }))
                    }
                    className="tap-target w-full px-3 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                    Cierra (24h CO)
                  </label>
                  <input
                    type="time"
                    value={draft.horaCierre}
                    onChange={(e) =>
                      markChanged((p) => ({ ...p, horaCierre: e.target.value }))
                    }
                    className="tap-target w-full px-3 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-neutral-600 mb-1">
                  URL Logo de imagen (opcional)
                </label>
                <input
                  type="url"
                  value={draft.logoUrl}
                  onChange={(e) => markChanged((p) => ({ ...p, logoUrl: e.target.value }))}
                  placeholder="https://... (si está vacío usa iniciales)"
                  className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base bg-neutral-50 border border-neutral-300"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase text-slate-600 mb-1">
                  URL Banner superior (opcional)
                </label>
                <input
                  type="url"
                  value={draft.bannerUrl}
                  onChange={(e) => markChanged((p) => ({ ...p, bannerUrl: e.target.value }))}
                  placeholder="https://..."
                  className="tap-target w-full px-3.5 py-2.5 rounded-xl text-base bg-slate-50 border border-slate-300"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CAMBIAR PIN, EXPORTAR CSV/JSON E IMPRIMIBLES */}
        {tab === 'herramientas' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-slate-300 p-5 space-y-3">
              <h2 className="text-lg font-extrabold">Imprimibles sincronizados</h2>
              <p className="text-sm text-slate-600">
                Abre tu carta física tamaño Carta/A4 o tu póster QR actualizado con los últimos precios publicados.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate(`/${slug}/carta`)}
                  className="tap-target px-4 py-3 rounded-xl text-base font-extrabold bg-[#111111] text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="w-5 h-5 text-orange-400" />
                  <span>Abrir Carta Física PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(`/${slug}/qr`)}
                  className="tap-target px-4 py-3 rounded-xl text-base font-extrabold bg-[#111111] text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <QrCode className="w-5 h-5 text-orange-400" />
                  <span>Abrir Póster QR</span>
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-300 p-5 space-y-3">
              <h2 className="text-lg font-extrabold">Cambiar PIN de acceso (mínimo 6 dígitos)</h2>
              <p className="text-xs text-slate-600">
                Escribe un nuevo PIN numérico y pulsa &ldquo;Publicar cambios&rdquo; abajo para aplicarlo.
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
                className="tap-target w-full sm:max-w-xs px-4 py-2.5 rounded-xl text-base font-extrabold bg-slate-50 border border-slate-300"
              />
            </div>

            <div className="rounded-2xl bg-white border border-slate-300 p-5 space-y-3">
              <h2 className="text-lg font-extrabold">Exportar copia de respaldo</h2>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={exportCatalogCsv}
                  className="tap-target px-4 py-2.5 rounded-xl text-sm font-extrabold bg-slate-100 border border-slate-300 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Excel / CSV</span>
                </button>
                <button
                  type="button"
                  onClick={exportCatalogJson}
                  className="tap-target px-4 py-2.5 rounded-xl text-sm font-extrabold bg-slate-100 border border-slate-300 inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Respaldo JSON</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Barra fija inferior de Publicación en Borrador */}
      <div className="fixed inset-x-0 bottom-0 z-40 bg-[#111111] text-white border-t border-[#262626] p-3 sm:p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            {isDirty ? (
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-extrabold text-amber-400 truncate">
                  ● Cambios sin publicar (borrador)
                </span>
                <button
                  type="button"
                  onClick={handleDiscardDraft}
                  className="text-xs underline text-slate-300 hover:text-white shrink-0 cursor-pointer"
                >
                  Descartar
                </button>
              </div>
            ) : (
              <span className="text-xs sm:text-sm font-semibold text-slate-300">
                Todo publicado · v{version}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handlePublishChanges}
            disabled={isPublishing}
            className="tap-target px-5 py-3 rounded-xl text-sm sm:text-base font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 inline-flex items-center gap-2 shrink-0 cursor-pointer"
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
