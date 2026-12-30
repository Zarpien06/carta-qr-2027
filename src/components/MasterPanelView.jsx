import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  ExternalLink,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  Power,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { formatUpdatedAtCO } from '../utils/colombia';

export function MasterPanelView({ onNavigate }) {
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [masterKeyInput, setMasterKeyInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  const [clients, setClients] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [actionMessage, setActionMessage] = useState(null);

  // Formulario nuevo cliente
  const [newSlug, setNewSlug] = useState('');
  const [newNombre, setNewNombre] = useState('');
  const [newPin, setNewPin] = useState('202700');
  const [newCiudad, setNewCiudad] = useState('Bogotá, Colombia');
  const [newWhatsapp, setNewWhatsapp] = useState('');
  const [newLayout, setNewLayout] = useState('tarjetas');
  const [newEstilo, setNewEstilo] = useState('claro');
  const [newTemaPorDefecto, setNewTemaPorDefecto] = useState('claro');
  const [newPermitirCambioTema, setNewPermitirCambioTema] = useState(true);
  const [newBilingue, setNewBilingue] = useState(false);
  const [newMostrarBuscador, setNewMostrarBuscador] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Modal inline para restablecer PIN
  const [resetTargetSlug, setResetTargetSlug] = useState('');
  const [resetPinValue, setResetPinValue] = useState('');

  const fetchMasterData = useCallback(async () => {
    setIsChecking(true);
    try {
      const res = await fetch('/api/master', {
        method: 'GET',
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (res.status === 401) {
        setIsAuthenticated(false);
        return;
      }
      const data = await res.json();
      if (res.ok && data?.ok) {
        setIsAuthenticated(true);
        setClients(data.clients || []);
        setAuditLogs(data.auditLogs || []);
      }
    } catch {
      setActionMessage({ type: 'error', text: 'Error al consultar D1 desde /api/master.' });
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    fetchMasterData();
  }, [fetchMasterData]);

  const handleMasterLogin = async (e) => {
    e.preventDefault();
    if (!masterKeyInput.trim()) {
      setAuthError('Ingresa la clave maestra.');
      return;
    }
    setIsSubmittingAuth(true);
    setAuthError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ masterKey: masterKeyInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setAuthError(data?.error || 'Clave maestra incorrecta.');
        return;
      }
      setMasterKeyInput(''); // Nunca se persiste en localStorage ni en URL
      await fetchMasterData();
    } catch {
      setAuthError('Error de conexión.');
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' }).catch(
      () => {}
    );
    setIsAuthenticated(false);
    setClients([]);
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    setActionMessage(null);
    try {
      const res = await fetch('/api/master', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          action: 'create',
          slug: newSlug,
          nombre: newNombre,
          pin: newPin,
          ciudad: newCiudad,
          whatsapp: newWhatsapp,
          layout: newLayout,
          estilo: newEstilo,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        setActionMessage({ type: 'error', text: data?.error || 'No se pudo crear.' });
        return;
      }

      // Guardar preferencias iniciales de tienda en config_json con la sesión master activa
      try {
        const menuRes = await fetch(`/api/menu?c=${encodeURIComponent(data.slug)}&admin=1`, {
          credentials: 'same-origin',
        });
        const menuJson = await menuRes.json();
        if (menuRes.ok && menuJson?.data) {
          await fetch(`/api/menu?c=${encodeURIComponent(data.slug)}`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              expectedVersion: menuJson.version || 1,
              data: {
                ...menuJson.data,
                temaPorDefecto: newTemaPorDefecto,
                permitirCambioTema: newPermitirCambioTema,
                bilingue: newBilingue,
                mostrarBuscador: newMostrarBuscador,
              },
            }),
          });
        }
      } catch {
        // Ignorar si no requiere ajuste adicional
      }

      setNewSlug('');
      setNewNombre('');
      setNewWhatsapp('');
      setActionMessage({ type: 'success', text: `Cliente "${data.slug}" creado en D1.` });
      await fetchMasterData();
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleActive = async (slug, currentActivo) => {
    const nextActivo = currentActivo === 1 ? 0 : 1;
    const res = await fetch('/api/master', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ action: 'toggle_active', slug, activo: nextActivo }),
    });
    const data = await res.json();
    if (res.ok && data?.ok) {
      setActionMessage({
        type: 'success',
        text: `Estado de "${slug}" actualizado a ${nextActivo === 1 ? 'ACTIVO' : 'PAUSADO'}.`,
      });
      await fetchMasterData();
    }
  };

  const handleConfirmResetPin = async (slug) => {
    if (!/^\d{6,12}$/.test(resetPinValue.trim())) {
      setActionMessage({
        type: 'error',
        text: 'El nuevo PIN debe tener al menos 6 dígitos numéricos.',
      });
      return;
    }
    const res = await fetch('/api/master', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ action: 'reset_pin', slug, newPin: resetPinValue.trim() }),
    });
    const data = await res.json();
    if (res.ok && data?.ok) {
      setResetTargetSlug('');
      setResetPinValue('');
      setActionMessage({ type: 'success', text: `PIN de "${slug}" restablecido con éxito.` });
      await fetchMasterData();
    } else {
      setActionMessage({ type: 'error', text: data?.error || 'Error restableciendo PIN.' });
    }
  };

  const handleExportClientBackup = async (slug) => {
    const res = await fetch(`/api/master?export=${encodeURIComponent(slug)}`, {
      method: 'GET',
      credentials: 'same-origin',
    });
    const data = await res.json();
    if (res.ok && data?.backup) {
      const blob = new Blob([JSON.stringify(data.backup, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `d1-backup-${slug}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleDeleteClient = async (slug) => {
    if (!window.confirm(`¿Eliminar definitivamente el negocio "${slug}" de D1?`)) return;
    const res = await fetch('/api/master', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ action: 'delete', slug }),
    });
    if (res.ok) {
      setActionMessage({ type: 'success', text: `Cliente "${slug}" eliminado.` });
      await fetchMasterData();
    }
  };

  if (isChecking && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-3xl bg-[#181818] border border-[#262626] p-6 space-y-5">
          <div className="text-center space-y-1.5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-500/15 text-orange-400 flex items-center justify-center">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-extrabold">Panel Maestro · CartaQR</h1>
            <p className="text-sm text-neutral-400">
              Acceso restringido para administración de tiendas.
            </p>
          </div>

          <form onSubmit={handleMasterLogin} className="space-y-4">
            <div>
              <label htmlFor="master-key" className="block text-xs font-bold uppercase text-neutral-300 mb-1.5">
                Clave Maestra
              </label>
              <input
                id="master-key"
                type="password"
                autoComplete="current-password"
                autoFocus
                value={masterKeyInput}
                onChange={(e) => {
                  setMasterKeyInput(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="••••••••••••••••"
                className="tap-target w-full px-4 py-3 rounded-xl text-base font-bold bg-[#0F0F0F] border border-[#333333] focus:outline-none focus:border-orange-500"
              />
              {authError && (
                <p className="mt-2 text-xs font-bold text-rose-400">{authError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmittingAuth}
              className="tap-target w-full py-3.5 rounded-xl text-base font-extrabold bg-orange-600 hover:bg-orange-500 text-white disabled:opacity-50 cursor-pointer"
            >
              {isSubmittingAuth ? 'Validando...' : 'Desbloquear Panel Maestro'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="tap-target w-full inline-flex items-center justify-center gap-2 text-sm font-bold text-slate-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-neutral-100 pb-14">
      <header className="border-b border-[#262626] bg-[#181818] px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="tap-target w-11 h-11 rounded-xl bg-[#262626] flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold">
                Panel Maestro ({clients.length} tiendas)
              </h1>
              <p className="text-xs text-neutral-400">
                Control de altas, suspensión, restablecimiento de PIN y respaldos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchMasterData}
              className="tap-target px-3 py-2 rounded-xl bg-[#262626] hover:bg-[#333333] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Actualizar</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="tap-target px-3 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 text-rose-200 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-8">
        {actionMessage && (
          <div
            className={`p-4 rounded-2xl border text-sm font-bold ${
              actionMessage.type === 'success'
                ? 'bg-emerald-950/60 text-emerald-200 border-emerald-700'
                : 'bg-rose-950/60 text-rose-200 border-rose-700'
            }`}
          >
            {actionMessage.text}
          </div>
        )}

        {/* Alta rápida de nuevo cliente */}
        <section className="rounded-2xl bg-[#181818] border border-[#262626] p-5 space-y-4">
          <h2 className="text-lg font-extrabold flex items-center gap-2">
            <Plus className="w-5 h-5 text-orange-400" />
            <span>Crear nuevo comercio</span>
          </h2>

          <form onSubmit={handleCreateClient} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={newSlug}
              onChange={(e) =>
                setNewSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
              }
              placeholder="slug (ej. asadero-don-pepe)"
              className="tap-target px-3.5 py-2.5 rounded-xl text-base bg-[#0F0F0F] border border-[#333333]"
            />
            <input
              type="text"
              required
              value={newNombre}
              onChange={(e) => setNewNombre(e.target.value)}
              placeholder="Nombre del negocio"
              className="tap-target px-3.5 py-2.5 rounded-xl text-base bg-[#0F0F0F] border border-[#333333]"
            />
            <input
              type="text"
              inputMode="numeric"
              required
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/[^\d]/g, ''))}
              placeholder="PIN 6 dígitos (ej. 202700)"
              className="tap-target px-3.5 py-2.5 rounded-xl text-base bg-[#0F0F0F] border border-[#333333]"
            />
            <input
              type="text"
              value={newCiudad}
              onChange={(e) => setNewCiudad(e.target.value)}
              placeholder="Ciudad"
              className="tap-target px-3.5 py-2.5 rounded-xl text-base bg-[#0F0F0F] border border-[#333333]"
            />
            <input
              type="tel"
              value={newWhatsapp}
              onChange={(e) => setNewWhatsapp(e.target.value.replace(/[^\d]/g, ''))}
              placeholder="WhatsApp (ej. 3001234567)"
              className="tap-target px-3.5 py-2.5 rounded-xl text-base bg-[#0F0F0F] border border-[#333333]"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newLayout}
                onChange={(e) => setNewLayout(e.target.value)}
                className="tap-target px-3 py-2.5 rounded-xl text-sm font-bold bg-[#0F0F0F] border border-[#333333]"
              >
                <option value="tarjetas">Tarjetas</option>
                <option value="lista">Lista</option>
              </select>
              <select
                value={newEstilo}
                onChange={(e) => setNewEstilo(e.target.value)}
                className="tap-target px-3 py-2.5 rounded-xl text-sm font-bold bg-[#0F0F0F] border border-[#333333]"
              >
                <option value="claro">Claro</option>
                <option value="urbano">Urbano</option>
                <option value="editorial">Editorial</option>
              </select>
            </div>

            <div className="sm:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <select
                value={newTemaPorDefecto}
                onChange={(e) => setNewTemaPorDefecto(e.target.value)}
                className="h-11 px-3 rounded-xl text-xs font-bold bg-[#0F0F0F] border border-[#333333]"
              >
                <option value="claro">Tema inicial: Claro</option>
                <option value="oscuro">Tema inicial: Oscuro</option>
              </select>

              <button
                type="button"
                onClick={() => setNewPermitirCambioTema((v) => !v)}
                className={`h-11 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  newPermitirCambioTema
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700'
                    : 'bg-[#0F0F0F] text-neutral-400 border-[#333333]'
                }`}
              >
                Toggle tema: {newPermitirCambioTema ? 'Sí' : 'No'}
              </button>

              <button
                type="button"
                onClick={() => setNewBilingue((v) => !v)}
                className={`h-11 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  newBilingue
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700'
                    : 'bg-[#0F0F0F] text-neutral-400 border-[#333333]'
                }`}
              >
                Idioma ES/EN: {newBilingue ? 'Sí' : 'No'}
              </button>

              <button
                type="button"
                onClick={() => setNewMostrarBuscador((v) => !v)}
                className={`h-11 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                  newMostrarBuscador
                    ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700'
                    : 'bg-[#0F0F0F] text-neutral-400 border-[#333333]'
                }`}
              >
                Buscador: {newMostrarBuscador ? 'Sí' : 'No'}
              </button>
            </div>

            <button
              type="submit"
              disabled={isCreating}
              className="tap-target sm:col-span-3 py-3 rounded-xl text-base font-extrabold bg-orange-600 hover:bg-orange-500 text-white cursor-pointer"
            >
              {isCreating ? 'Creando...' : 'Crear Comercio'}
            </button>
          </form>
        </section>

        {/* Lista de clientes con Kill-Switch, Reset PIN y Exportación */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold">Comercios registrados</h2>
          <div className="space-y-3">
            {clients.map((c) => (
              <div
                key={c.slug}
                className="rounded-2xl bg-[#181818] border border-[#262626] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                          c.activo === 1
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {c.activo === 1 ? '● Activo' : '⏸ Pausado (Kill-Switch)'}
                      </span>
                      <span className="text-xs font-mono text-slate-400">/{c.slug}</span>
                      <span className="text-xs text-slate-500">v{c.version}</span>
                    </div>
                    <h3 className="text-lg font-extrabold mt-1">{c.nombre}</h3>
                    <p className="text-xs text-slate-400">
                      {c.totalProductos} productos · {c.layout}/{c.estilo} · {c.ciudad} ·{' '}
                      Actualizado: {formatUpdatedAtCO(c.updated_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/${c.slug}`)}
                      className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-[#262626] hover:bg-[#333333] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Menú</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/${c.slug}/carta`)}
                      className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-[#262626] hover:bg-[#333333] cursor-pointer"
                    >
                      Carta PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/${c.slug}/admin`)}
                      className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-[#262626] hover:bg-[#333333] cursor-pointer"
                    >
                      Admin
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(c.slug, c.activo)}
                      className={`tap-target px-3 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${
                        c.activo === 1
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{c.activo === 1 ? 'Pausar' : 'Activar'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setResetTargetSlug(resetTargetSlug === c.slug ? '' : c.slug);
                        setResetPinValue('');
                      }}
                      className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-[#262626] hover:bg-[#333333] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>PIN</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportClientBackup(c.slug)}
                      className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-[#262626] hover:bg-[#333333] inline-flex items-center gap-1 cursor-pointer"
                      title="Exportar respaldo JSON sin hashes"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>JSON</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteClient(c.slug)}
                      className="tap-target px-3 py-2 rounded-xl text-xs font-extrabold bg-rose-950/60 text-rose-300 hover:bg-rose-900 cursor-pointer"
                      title="Eliminar cliente"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {resetTargetSlug === c.slug && (
                  <div className="pt-3 border-t border-[#262626] flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={resetPinValue}
                      onChange={(e) => setResetPinValue(e.target.value.replace(/[^\d]/g, ''))}
                      placeholder="Nuevo PIN (mín. 6 dígitos)"
                      className="tap-target px-3.5 py-2 rounded-xl text-sm font-bold bg-[#0F0F0F] border border-[#333333]"
                    />
                    <button
                      type="button"
                      onClick={() => handleConfirmResetPin(c.slug)}
                      className="tap-target px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 text-white cursor-pointer"
                    >
                      Guardar nuevo PIN
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Bitácora de auditoría */}
        {auditLogs.length > 0 && (
          <section className="rounded-2xl bg-[#181818] border border-[#262626] p-5 space-y-3">
            <h2 className="text-base font-extrabold">Últimos eventos de seguridad (`audit_logs`)</h2>
            <div className="space-y-1.5 text-xs text-slate-300 max-h-64 overflow-y-auto">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-1.5 border-b border-[#262626]"
                >
                  <span>
                    <strong className="text-orange-300">[{log.actor}]</strong>{' '}
                    {log.slug ? `/${log.slug} · ` : ''}
                    <strong>{log.action}</strong> {log.details ? `— ${log.details}` : ''}
                  </span>
                  <span className="text-slate-500">{formatUpdatedAtCO(log.created_at)}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
