import React, { useCallback, useEffect, useState } from 'react';
import { AlertOctagon, ArrowLeft, Loader2, PauseOctagon } from 'lucide-react';
import { applyBrandColor, parseAppRoute } from './utils/colombia';
import { useTheme } from './hooks/useTheme';
import { useClientCatalog } from './hooks/useClientCatalog';
import { LandingView } from './components/LandingView';
import { CatalogView } from './components/CatalogView';
import { PrintableMenuView } from './components/PrintableMenuView';
import { QrPosterView } from './components/QrPosterView';
import { AdminOwnerPanel } from './components/AdminOwnerPanel';
import { MasterPanelView } from './components/MasterPanelView';

export default function App() {
  const [route, setRoute] = useState(parseAppRoute);
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    const onPopState = () => setRoute(parseAppRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((toPath) => {
    window.history.pushState({}, '', toPath);
    setRoute(parseAppRoute());
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const needsClient = ['catalog', 'carta', 'qr', 'admin'].includes(route.view);
  const {
    cliente,
    version,
    updatedAt,
    suspended,
    notFound,
    canEdit,
    isLoading,
    reloadCatalog,
    applyPublishedUpdate,
  } = useClientCatalog(needsClient ? route.slug : '', {
    forAdmin: route.view === 'admin',
  });

  useEffect(() => {
    if (route.view === 'landing') {
      document.title =
        'CartaQR 2027 — Carta Digital + Carta Física Imprimible + WhatsApp';
      return;
    }
    if (route.view === 'master') {
      document.title = 'Panel Maestro · CartaQR 2027';
      return;
    }
    if (cliente?.colorPrimario) {
      applyBrandColor(cliente.colorPrimario);
    }
    if (cliente?.nombre) {
      const prefixes = {
        catalog: '',
        carta: 'Carta Física · ',
        qr: 'Póster QR · ',
        admin: 'Panel Dueño · ',
      };
      document.title = `${prefixes[route.view] || ''}${cliente.nombre} | CartaQR 2027`;
    }
  }, [route.view, cliente]);

  // 1) Landing de ventas (/)
  if (route.view === 'landing') {
    return <LandingView onNavigate={navigate} />;
  }

  // 2) Panel Maestro (/master)
  if (route.view === 'master') {
    return <MasterPanelView onNavigate={navigate} />;
  }

  // Estado cargando desde Cloudflare D1
  if (isLoading && !cliente) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center gap-3 p-4">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
        <p className="text-base font-bold">Cargando catálogo...</p>
      </div>
    );
  }

  // 404 Comercio no encontrado
  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-slate-900 border border-slate-800 p-6 text-center space-y-4">
          <AlertOctagon className="w-10 h-10 text-rose-400 mx-auto" />
          <h1 className="text-xl font-extrabold">Catálogo no encontrado</h1>
          <p className="text-base text-slate-300">
            No existe un comercio registrado con el enlace <strong>/{route.slug}</strong>.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="tap-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-base font-extrabold bg-orange-600 text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ir a CartaQR 2027</span>
          </button>
        </div>
      </div>
    );
  }

  // 3) Panel de Dueño (/<slug>/admin) — permite entrar incluso si está suspendido si tiene sesión
  if (route.view === 'admin') {
    return (
      <AdminOwnerPanel
        cliente={cliente}
        slug={route.slug}
        version={version}
        canEdit={canEdit}
        onReloadCatalog={reloadCatalog}
        onPublished={applyPublishedUpdate}
        onNavigate={navigate}
      />
    );
  }

  // Pantalla Kill-Switch cuando `activo === 0` en rutas públicas
  if (suspended) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-slate-900 border border-slate-800 p-6 text-center space-y-4">
          <PauseOctagon className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="text-xl font-extrabold">{cliente?.nombre || route.slug}</h1>
          <p className="text-base text-slate-300">
            Este catálogo digital se encuentra temporalmente fuera de servicio.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="tap-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-slate-800 text-slate-200 cursor-pointer"
          >
            <span>Conocer CartaQR 2027</span>
          </button>
        </div>
      </div>
    );
  }

  // 4) Carta Física Imprimible Sincronizada (/<slug>/carta)
  if (route.view === 'carta') {
    return (
      <PrintableMenuView
        cliente={cliente}
        slug={route.slug}
        updatedAt={updatedAt}
        onBack={() => navigate(`/${route.slug}`)}
      />
    );
  }

  // 5) Póster QR Descargable / Imprimible (/<slug>/qr)
  if (route.view === 'qr') {
    return (
      <QrPosterView
        cliente={cliente}
        slug={route.slug}
        onBackToMenu={() => navigate(`/${route.slug}`)}
      />
    );
  }

  // 6) Catálogo y Pedido Colombiano Real (/<slug>)
  return (
    <CatalogView
      cliente={cliente}
      slug={route.slug}
      updatedAt={updatedAt}
      initialProductId={route.productId}
      isDarkOverride={isDark}
      onToggleDark={toggleTheme}
      onNavigate={navigate}
      onCatalogRefreshed={applyPublishedUpdate}
    />
  );
}
