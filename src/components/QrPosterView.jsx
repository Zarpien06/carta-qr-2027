import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  MapPin,
  MessageCircle,
  Printer,
  Smartphone,
} from 'lucide-react';
import { buildCleanClientUrl } from '../utils/formatters';

export function QrPosterView({ cliente, slug, onBackToMenu }) {
  const canvasRef = useRef(null);
  const [pngDataUrl, setPngDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const cleanMenuUrl = buildCleanClientUrl(slug);

  useEffect(() => {
    let active = true;

    async function renderQr() {
      try {
        if (canvasRef.current) {
          await QRCode.toCanvas(canvasRef.current, cleanMenuUrl, {
            width: 280,
            margin: 2,
            errorCorrectionLevel: 'H',
            color: {
              dark: '#0f172a',
              light: '#ffffff',
            },
          });
        }

        // Imagen PNG en alta resolución (1200x1200) para descarga e imprenta
        const highResPng = await QRCode.toDataURL(cleanMenuUrl, {
          type: 'image/png',
          width: 1200,
          margin: 3,
          errorCorrectionLevel: 'H',
          color: {
            dark: '#0f172a',
            light: '#ffffff',
          },
        });

        if (active) {
          setPngDataUrl(highResPng);
        }
      } catch (err) {
        console.error('Error generando código QR:', err);
      }
    }

    renderQr();
    return () => {
      active = false;
    };
  }, [cleanMenuUrl]);

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const link = document.createElement('a');
    link.href = pngDataUrl;
    link.download = `qr-menu-${slug}-2027.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(cleanMenuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback silencioso
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-white py-6 px-4 transition-colors">
      {/* Barra de controles (oculta al imprimir) */}
      <div className="no-print max-w-xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToMenu}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:border-brand-soft shadow-2xs transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al menú</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:border-brand-soft shadow-2xs transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" />
                <span>URL copiada</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar enlace</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!pngDataUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-800 hover:border-brand shadow-2xs transition cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-brand" />
            <span>Descargar QR en PNG</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold bg-brand shadow-brand hover:opacity-95 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Guardar PDF</span>
          </button>
        </div>
      </div>

      {/* Hoja Póster lista para imprimir (A4 / Hablador de mesa acrílico) */}
      <main className="print-poster-sheet max-w-xl mx-auto rounded-[2rem] bg-white text-slate-900 shadow-xl border border-slate-200/90 overflow-hidden">
        {/* Franja superior con el color de marca */}
        <div className="bg-brand px-8 pt-8 pb-10 text-center relative overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, #ffffff 2px, transparent 2px), radial-gradient(circle at 80% 60%, #ffffff 2px, transparent 2px)',
              backgroundSize: '28px 28px',
            }}
            aria-hidden="true"
          />

          <div className="relative flex flex-col items-center">
            <div className="w-20 h-20 rounded-3xl bg-white/95 shadow-lg flex items-center justify-center overflow-hidden mb-4 border-2 border-white/60">
              {cliente.logoUrl && !logoError ? (
                <img
                  src={cliente.logoUrl}
                  alt={`Logo de ${cliente.nombre}`}
                  className="w-full h-full object-cover"
                  onError={() => setLogoError(true)}
                />
              ) : (
                <span className="text-4xl select-none" role="img" aria-label="Logo">
                  {cliente.logoEmoji || '🍽️'}
                </span>
              )}
            </div>

            <span className="inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-widest bg-black/15 backdrop-blur-xs mb-2">
              Menú Digital Oficial
            </span>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              {cliente.nombre}
            </h1>

            {cliente.subtitulo && (
              <p className="mt-1.5 text-xs sm:text-sm opacity-90 max-w-md leading-relaxed">
                {cliente.subtitulo}
              </p>
            )}
          </div>
        </div>

        {/* Cuerpo central del póster */}
        <div className="px-6 sm:px-10 py-8 text-center flex flex-col items-center">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight max-w-md leading-snug">
            Escanea nuestro menú actualizado 2027
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 max-w-sm">
            Apunta la cámara de tu celular al código QR para ver precios al día y pedir sin esperas.
          </p>

          {/* Marco del Código QR */}
          <div className="mt-6 p-5 rounded-3xl bg-white border-2 border-brand shadow-md inline-flex flex-col items-center">
            <canvas
              ref={canvasRef}
              className="w-64 h-64 sm:w-72 sm:h-72 rounded-xl"
              aria-label={`Código QR hacia el menú de ${cliente.nombre}`}
            />
            <span className="mt-2 text-[11px] font-bold uppercase tracking-widest text-brand">
              Escaneo directo · Sin instalar apps
            </span>
          </div>

          {/* Pasos rápidos */}
          <div className="mt-7 w-full grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="w-8 h-8 mx-auto mb-1.5 rounded-xl bg-brand-soft text-brand flex items-center justify-center font-extrabold text-xs">
                <Smartphone className="w-4 h-4" />
              </div>
              <p className="text-xs font-bold text-slate-800">1. Escanea el QR</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Con tu cámara</p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="w-8 h-8 mx-auto mb-1.5 rounded-xl bg-brand-soft text-brand flex items-center justify-center font-extrabold text-xs">
                2
              </div>
              <p className="text-xs font-bold text-slate-800">2. Arma tu pedido</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Precios en vivo</p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
              <div className="w-8 h-8 mx-auto mb-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center font-extrabold text-xs">
                <MessageCircle className="w-4 h-4" />
              </div>
              <p className="text-xs font-bold text-slate-800">3. Envía a WhatsApp</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Atención directa</p>
            </div>
          </div>

          {/* Pie informativo del póster */}
          <div className="mt-7 pt-5 border-t border-slate-200 w-full flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <div className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
              {cliente.ciudad && (
                <>
                  <MapPin className="w-3.5 h-3.5 text-brand" />
                  <span>{cliente.ciudad}</span>
                </>
              )}
            </div>

            <p className="font-mono text-[11px] text-slate-400 break-all">{cleanMenuUrl}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
