import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  MapPin,
  Palette,
  Printer,
} from 'lucide-react';
import { buildPublicCatalogUrl, detectInAppBrowser } from '../utils/colombia';

function getInitials(name) {
  const words = String(name || '').replace(/[&+]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CQ';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function QrPosterView({ cliente, slug, onBackToMenu }) {
  const canvasRef = useRef(null);
  const [bwMode, setBwMode] = useState(false);
  const [pngDataUrl, setPngDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const cleanMenuUrl = buildPublicCatalogUrl(slug);
  const isInApp = useMemo(() => detectInAppBrowser(), []);
  const brandHex = bwMode ? '#000000' : cliente.colorPrimario || '#EA580C';

  useEffect(() => {
    let active = true;

    async function renderQr() {
      try {
        const qrDark = bwMode ? '#000000' : '#0f172a';
        if (canvasRef.current) {
          await QRCode.toCanvas(canvasRef.current, cleanMenuUrl, {
            width: 280,
            margin: 2,
            errorCorrectionLevel: 'H',
            color: { dark: qrDark, light: '#ffffff' },
          });
        }

        const highRes = await QRCode.toDataURL(cleanMenuUrl, {
          type: 'image/png',
          width: 1200,
          margin: 3,
          errorCorrectionLevel: 'H',
          color: { dark: qrDark, light: '#ffffff' },
        });

        if (active) setPngDataUrl(highRes);
      } catch (err) {
        console.error('Error generando QR:', err);
      }
    }

    renderQr();
    return () => {
      active = false;
    };
  }, [cleanMenuUrl, bwMode]);

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const link = document.createElement('a');
    link.href = pngDataUrl;
    link.download = `qr-${slug}-${bwMode ? 'bn' : 'color'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(cleanMenuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignorar
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F0F0] text-[#111111] py-6 px-4 print:bg-white print:p-0">
      {/* Aviso si detecta navegador interno de Instagram o TikTok */}
      {isInApp && (
        <div className="no-print max-w-xl mx-auto mb-4 p-4 rounded-2xl bg-amber-100 text-amber-950 border border-amber-400 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm font-semibold">
            Estás viendo esto dentro del navegador interno de Instagram o TikTok. Para descargar el PNG o guardar en PDF sin bloqueos, toca el menú <strong>(•••)</strong> y elige <strong>&ldquo;Abrir en el navegador&rdquo;</strong>.
          </div>
        </div>
      )}

      {/* Barra superior (oculta al imprimir) */}
      <div className="no-print max-w-xl mx-auto mb-5 bg-[#111111] text-white rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBackToMenu}
          className="tap-target inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-extrabold bg-[#1F1F1F] hover:bg-[#2A2A2A] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Menú</span>
        </button>

        <div className="inline-flex rounded-xl bg-[#1F1F1F] p-1 border border-[#2E2E2E]">
          <button
            type="button"
            onClick={() => setBwMode(false)}
            className={`tap-target px-3 py-2 rounded-lg text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${
              !bwMode ? 'bg-[#EA580C] text-white' : 'text-neutral-300'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Color</span>
          </button>
          <button
            type="button"
            onClick={() => setBwMode(true)}
            className={`tap-target px-3 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
              bwMode ? 'bg-white text-black' : 'text-neutral-300'
            }`}
          >
            Blanco y Negro
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={handleCopyUrl}
            className="tap-target inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold bg-[#1F1F1F] hover:bg-[#2A2A2A] cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copiado' : 'URL'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!pngDataUrl}
            className="tap-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold bg-[#1F1F1F] hover:bg-[#2A2A2A] cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>PNG</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="tap-target inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      {/* Póster QR Listo para Imprimir */}
      <main
        className={`print-sheet max-w-xl mx-auto rounded-3xl print:rounded-2xl bg-white text-black shadow-xl overflow-hidden border-2`}
        style={{ borderColor: brandHex }}
      >
        {/* Cabecera del póster */}
        <div
          className="px-8 py-8 text-center border-b-2"
          style={{
            backgroundColor: bwMode ? '#ffffff' : brandHex,
            color: bwMode ? '#000000' : '#ffffff',
            borderColor: brandHex,
          }}
        >
          <div
            className="w-20 h-20 mx-auto mb-3 rounded-2xl bg-white text-black flex items-center justify-center overflow-hidden border-2"
            style={{ borderColor: bwMode ? '#000000' : '#ffffff' }}
          >
            {cliente.logoUrl && !logoError ? (
              <img
                src={cliente.logoUrl}
                alt={cliente.nombre}
                onError={() => setLogoError(true)}
                className={`w-full h-full object-cover ${bwMode ? 'grayscale contrast-125' : ''}`}
              />
            ) : (
              <span className="text-2xl font-extrabold tracking-wide" style={{ color: brandHex }}>
                {getInitials(cliente.nombre)}
              </span>
            )}
          </div>

          <p className="text-xs font-extrabold uppercase tracking-widest opacity-90">
            Menú Digital Oficial
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold leading-tight">
            {cliente.nombre}
          </h1>
          {cliente.subtitulo && (
            <p className="mt-1.5 text-sm opacity-90 max-w-md mx-auto leading-snug">
              {cliente.subtitulo}
            </p>
          )}
        </div>

        {/* Cuerpo QR */}
        <div className="px-6 sm:px-10 py-8 text-center flex flex-col items-center">
          <h2 className="text-xl sm:text-2xl font-extrabold text-black leading-snug">
            Escanea nuestro menú actualizado 2027
          </h2>
          <p className="mt-1 text-sm text-slate-700 max-w-sm">
            Abre la cámara de tu celular y apunta al código QR para ver nuestros precios al día y pedir por WhatsApp.
          </p>

          <div
            className="mt-6 p-5 rounded-3xl bg-white border-4 inline-flex flex-col items-center"
            style={{ borderColor: brandHex }}
          >
            <canvas
              ref={canvasRef}
              className="w-64 h-64 sm:w-72 sm:h-72"
              aria-label={`Código QR de ${cliente.nombre}`}
            />
          </div>

          {/* URL escrita claramente debajo del QR */}
          <div className="mt-4 px-4 py-2 rounded-xl bg-slate-100 border border-slate-300">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              O ingresa directamente en tu navegador:
            </p>
            <p className="text-sm sm:text-base font-mono font-extrabold text-black break-all mt-0.5">
              {cleanMenuUrl}
            </p>
          </div>

          <div className="mt-6 w-full grid grid-cols-3 gap-2.5 text-center text-xs">
            <div className="p-3 rounded-xl border border-slate-300">
              <p className="font-extrabold text-black">1. Escanea</p>
              <p className="text-slate-600 mt-0.5">Con tu cámara</p>
            </div>
            <div className="p-3 rounded-xl border border-slate-300">
              <p className="font-extrabold text-black">2. Elige</p>
              <p className="text-slate-600 mt-0.5">Precios claros COP</p>
            </div>
            <div className="p-3 rounded-xl border border-slate-300">
              <p className="font-extrabold text-black">3. Pide</p>
              <p className="text-slate-600 mt-0.5">Directo a WhatsApp</p>
            </div>
          </div>

          {(cliente.direccionFisica || cliente.ciudad) && (
            <div className="mt-6 pt-4 border-t border-slate-200 w-full flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700">
              <MapPin className="w-3.5 h-3.5" />
              <span>{[cliente.direccionFisica, cliente.ciudad].filter(Boolean).join(' · ')}</span>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
