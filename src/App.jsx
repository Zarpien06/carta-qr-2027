import React, { useCallback, useEffect, useState } from 'react';
import { AlertOctagon, ArrowLeft, PauseOctagon, RefreshCw } from 'lucide-react';
import { applyBrandColor, parseAppRoute } from './utils/colombia';
import { useClientCatalog } from './hooks/useClientCatalog';
import { CatalogSkeleton } from './components/CatalogSkeleton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { OwnerLoginView } from './components/OwnerLoginView';
import { LegalView } from './components/LegalView';
import { CatalogView } from './components/CatalogView';
import { PrintableMenuView } from './components/PrintableMenuView';
import { QrPosterView } from './components/QrPosterView';
import { AdminOwnerPanel } from './components/AdminOwnerPanel';
import { MasterPanelView } from './components/MasterPanelView';

export default function App() {
  const [route, setRoute] = useState(parseAppRoute);

  useEffect(() => {
    const onPopState = () => {
      const next = parseAppRoute();
      setRoute((prev) =>
        prev.view === next.view &&
        prev.slug === next.slug &&
        prev.productId === next.productId
          ? prev
          : next
      );
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((toPath) => {
    if (toPath !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', toPath);
    }
    const next = parseAppRoute();
    setRoute(next);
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
    error,
    reloadCatalog,
    applyPublishedUpdate,
  } = useClientCatalog(needsClient ? route.slug : '', {
    forAdmin: route.view === 'admin',
  });

  useEffect(() => {
    if (route.view === 'landing') {
      document.title = 'CartaQR — Menú Digital, Carta Física PDF y Pedidos por WhatsApp';
      return;
    }
    if (route.view === 'ingresar') {
      document.title = 'Ingresar · CartaQR';
      return;
    }
    if (route.view === 'privacidad') {
      document.title = 'Política de Privacidad · CartaQR';
      return;
    }
    if (route.view === 'terminos') {
      document.title = 'Términos de Uso · CartaQR';
      return;
    }
    if (route.view === 'master') {
      document.title = 'Panel Maestro · CartaQR';
      return;
    }
    if (cliente?.colorPrimario) {
      applyBrandColor(cliente.colorPrimario);
    }
    if (cliente?.nombre) {
      const prefixes = {
        catalog: '',
        carta: 'Carta PDF · ',
        qr: 'QR · ',
        admin: 'Admin · ',
      };
      document.title = `${prefixes[route.view] || ''}${cliente.nombre}`;
    }
  }, [route.view, cliente]);

  if (route.view === 'landing') {
    return <LandingView onNavigate={navigate} />;
  }

  if (route.view === 'ingresar') {
    return <OwnerLoginView onNavigate={navigate} />;
  }

  if (route.view === 'privacidad' || route.view === 'terminos') {
    return <LegalView mode={route.view} onNavigate={navigate} />;
  }

  if (route.view === 'master') {
    return <MasterPanelView onNavigate={navigate} />;
  }

  // Skeleton limpio durante la primera carga o transición de ruta (nunca pantallas vacías ni crash por null)
  if (isLoading || (!cliente && !notFound && !error)) {
    return <CatalogSkeleton />;
  }

  // Manejo de error de red con botón de reintento limpio
  if (error && !cliente && !notFound) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-white border border-[#E5E5E5] p-6 text-center space-y-4">
          <AlertOctagon className="w-9 h-9 text-amber-600 mx-auto" />
          <h1 className="text-lg font-extrabold">Conexión inestable</h1>
          <p className="text-sm text-[#525252]">{error}</p>
          <button
            type="button"
            onClick={reloadCatalog}
            className="h-11 px-5 rounded-xl text-sm font-extrabold bg-[#111111] text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reintentar carga</span>
          </button>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-white border border-[#E5E5E5] p-6 text-center space-y-4">
          <AlertOctagon className="w-9 h-9 text-rose-600 mx-auto" />
          <h1 className="text-xl font-extrabold">Catálogo no encontrado</h1>
          <p className="text-[15px] text-[#525252]">
            No existe un comercio activo en la ruta <strong>/{route.slug}</strong>.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-12 px-5 rounded-xl text-[15px] font-extrabold bg-[#111111] text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ir al inicio</span>
          </button>
        </div>
      </div>
    );
  }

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

  if (suspended) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-white border border-[#E5E5E5] p-6 text-center space-y-4">
          <PauseOctagon className="w-9 h-9 text-amber-600 mx-auto" />
          <h1 className="text-xl font-extrabold">{cliente?.nombre || route.slug}</h1>
          <p className="text-[15px] text-[#525252]">
            Este catálogo se encuentra temporalmente en mantenimiento.
          </p>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="h-11 px-5 rounded-xl text-sm font-bold bg-[#F5F5F5] border border-[#E5E5E5] text-[#111111] cursor-pointer"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  if (route.view === 'carta') {
    return (
      <ErrorBoundary key={`carta:${route.slug}`} onRetry={reloadCatalog}>
        <PrintableMenuView
          cliente={cliente}
          slug={route.slug}
          updatedAt={updatedAt}
          onBack={() => navigate(`/${route.slug}`)}
        />
      </ErrorBoundary>
    );
  }

  if (route.view === 'qr') {
    return (
      <ErrorBoundary key={`qr:${route.slug}`} onRetry={reloadCatalog}>
        <QrPosterView
          cliente={cliente}
          slug={route.slug}
          onBackToMenu={() => navigate(`/${route.slug}`)}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary key={`catalog:${route.slug}`} onRetry={reloadCatalog}>
      <CatalogView
        cliente={cliente}
        slug={route.slug}
        updatedAt={updatedAt}
        initialProductId={route.productId}
        onNavigate={navigate}
        onCatalogRefreshed={applyPublishedUpdate}
      />
    </ErrorBoundary>
  );
}
