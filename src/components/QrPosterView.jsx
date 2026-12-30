import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  MapPin,
  Phone,
  Printer,
} from 'lucide-react';
import { buildPublicCatalogUrl, detectInAppBrowser } from '../utils/colombia';
import { useUiLang } from '../utils/i18n';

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

export function QrPosterView({ cliente, slug, onBackToMenu }) {
  const { lang: storedLang, setLang, t } = useUiLang(`lang:${slug}`);
  const bilingue = cliente?.bilingue !== false;
  const lang = bilingue ? storedLang : 'es';

  const canvasRef = useRef(null);
  const [format, setFormat] = useState('compacto'); // 'solo_qr' | 'compacto' | 'con_datos'
  const [bwMode, setBwMode] = useState(false);
  const [pngDataUrl, setPngDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const cleanMenuUrl = buildPublicCatalogUrl(slug);
  const shortUrl = cleanMenuUrl.replace(/^https?:\/\//, '');
  const isInApp = useMemo(() => detectInAppBrowser(), []);
  const accentHex = bwMode ? '#111111' : cliente?.colorPrimario || '#EA580C';

  useEffect(() => {
    let active = true;

    async function renderQr() {
      try {
        const qrDark = '#111111';
        const displaySize = format === 'solo_qr' ? 320 : 280;
        if (canvasRef.current) {
          await QRCode.toCanvas(canvasRef.current, cleanMenuUrl, {
            width: displaySize,
            margin: 2,
            errorCorrectionLevel: 'H',
            color: { dark: qrDark, light: '#ffffff' },
          });
        }

        const highRes = await QRCode.toDataURL(cleanMenuUrl, {
          type: 'image/png',
          width: 1400,
          margin: 3,
          errorCorrectionLevel: 'H',
          color: { dark: qrDark, light: '#ffffff' },
        });

        if (active) setPngDataUrl(highRes);
      } catch {
        // Ignorar error de canvas
      }
    }

    renderQr();
    return () => {
      active = false;
    };
  }, [cleanMenuUrl, bwMode, format]);

  const handleDownloadPng = () => {
    if (!pngDataUrl) return;
    const link = document.createElement('a');
    link.href = pngDataUrl;
    link.download = `qr-${slug}-${format}.png`;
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

  const segBtn = (active) =>
    `h-9 px-3 rounded-lg text-xs font-extrabold cursor-pointer transition whitespace-nowrap ${
      active
        ? 'bg-[#111111] text-white'
        : 'text-[#444444] hover:text-[#111111] hover:bg-[#EAEAEA]'
    }`;

  const addressLine = [cliente?.direccionFisica, cliente?.ciudad].filter(Boolean).join(' · ');

  return (
    <div className="min-h-[100dvh] bg-[#F5F5F5] text-[#111111] pb-24 print:bg-white print:pb-0">
      {/* Barra superior clara minimalista acorde al fondo blanco (oculta al imprimir) */}
      <div className="no-print sticky top-0 z-30 bg-white border-b border-[#E5E5E5] pt-[env(safe-area-inset-top)]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToMenu}
              className="h-9 px-3 rounded-lg text-xs font-extrabold bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] border border-[#E5E5E5] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('backMenu')}</span>
            </button>

            {bilingue && (
              <div className="inline-flex items-center rounded-lg border border-[#D4D4D4] bg-[#F5F5F5] p-0.5 text-xs font-extrabold">
                <button
                  type="button"
                  onClick={() => setLang('es')}
                  className={`px-2 py-1 rounded-md cursor-pointer ${
                    lang === 'es' ? 'bg-white text-[#111111]' : 'text-[#666666]'
                  }`}
                >
                  ES
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2 py-1 rounded-md cursor-pointer ${
                    lang === 'en' ? 'bg-white text-[#111111]' : 'text-[#666666]'
                  }`}
                >
                  EN
                </button>
              </div>
            )}
          </div>

          {/* Selector de los 3 formatos */}
          <div
            className="inline-flex items-center rounded-xl bg-[#F5F5F5] border border-[#E5E5E5] p-1 gap-0.5"
            role="group"
            aria-label="Formato del póster QR"
          >
            <button
              type="button"
              onClick={() => setFormat('solo_qr')}
              className={segBtn(format === 'solo_qr')}
            >
              {t('qr_fmtOnly')}
            </button>
            <button
              type="button"
              onClick={() => setFormat('compacto')}
              className={segBtn(format === 'compacto')}
            >
              {t('qr_fmtCompact')}
            </button>
            <button
              type="button"
              onClick={() => setFormat('con_datos')}
              className={segBtn(format === 'con_datos')}
            >
              {t('qr_fmtDetails')}
            </button>
          </div>

          {/* Acciones: Color/B&N, Copiar URL, Descargar PNG, Imprimir/PDF */}
          <div className="flex flex-wrap items-center gap-1.5">
            {format !== 'solo_qr' && (
              <button
                type="button"
                onClick={() => setBwMode((v) => !v)}
                className="h-9 px-3 rounded-lg text-xs font-extrabold bg-white text-[#333333] border border-[#D4D4D4] hover:bg-[#F5F5F5] cursor-pointer"
              >
                {bwMode ? 'B/N' : t('pr_color')}
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyUrl}
              className="h-9 px-3 rounded-lg text-xs font-extrabold bg-white text-[#333333] border border-[#D4D4D4] hover:bg-[#F5F5F5] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t('copied') : t('qr_copyUrl')}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={!pngDataUrl}
              className="h-9 px-3 rounded-lg text-xs font-extrabold bg-white text-[#333333] border border-[#D4D4D4] hover:bg-[#F5F5F5] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t('qr_downloadPng')}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-4 rounded-lg text-xs font-extrabold bg-[#111111] hover:bg-[#262626] text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('qr_printPdf')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Aviso si detecta navegador interno de Instagram o TikTok */}
      {isInApp && (
        <div className="no-print max-w-md mx-auto mt-4 px-4">
          <div className="p-3.5 rounded-xl bg-amber-50 text-amber-950 border border-amber-300 flex items-start gap-2.5 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t('qr_inappWarn')}</span>
          </div>
        </div>
      )}

      {/* Área imprimible limpia centrada con @page margin: 0 + padding interno seguro */}
      <div className="max-w-md mx-auto mt-8 px-4 print:mt-0 print:px-0 print:max-w-none print:min-h-screen print:flex print:items-center print:justify-center">
        <main className="print-sheet print-page-pad bg-white text-[#111111] rounded-2xl border border-[#E5E5E5] p-8 sm:p-10 flex flex-col items-center text-center">
          {/* FORMATO 1: SOLO QR (stickers y empaques) */}
          {format === 'solo_qr' && (
            <div className="p-3 bg-white inline-flex items-center justify-center">
              <canvas
                ref={canvasRef}
                className="w-72 h-72 sm:w-80 sm:h-80"
                aria-label={`QR ${cliente.nombre}`}
              />
            </div>
          )}

          {/* FORMATO 2: COMPACTO (por defecto: nombre + 1 línea corta + QR protagonista + link corto) */}
          {format === 'compacto' && (
            <div className="flex flex-col items-center space-y-5 w-full">
              <div className="space-y-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111] leading-tight">
                  {cliente.nombre}
                </h1>
                <p
                  className="text-sm font-bold uppercase tracking-widest"
                  style={{ color: accentHex }}
                >
                  {t('qr_scanShort')}
                </p>
              </div>

              <div
                className="p-4 rounded-2xl bg-white border-2 inline-flex items-center justify-center"
                style={{ borderColor: accentHex }}
              >
                <canvas
                  ref={canvasRef}
                  className="w-64 h-64 sm:w-72 sm:h-72"
                  aria-label={`QR ${cliente.nombre}`}
                />
              </div>

              <p className="text-xs sm:text-sm font-mono font-bold text-[#333333] break-all">
                {shortUrl}
              </p>
            </div>
          )}

          {/* FORMATO 3: CON DATOS (sobrio, agregando logo, WhatsApp y dirección sin saturar) */}
          {format === 'con_datos' && (
            <div className="flex flex-col items-center space-y-5 w-full">
              <div className="flex flex-col items-center space-y-2.5">
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center overflow-hidden border-2 bg-white"
                  style={{ borderColor: accentHex }}
                >
                  {cliente.logoUrl && !logoError ? (
                    <img
                      src={cliente.logoUrl}
                      alt={cliente.nombre}
                      onError={() => setLogoError(true)}
                      className={`w-full h-full object-cover ${
                        bwMode ? 'grayscale contrast-125' : ''
                      }`}
                    />
                  ) : (
                    <span
                      className="text-base font-extrabold tracking-wide"
                      style={{ color: accentHex }}
                    >
                      {getInitials(cliente.nombre)}
                    </span>
                  )}
                </div>

                <div className="space-y-0.5">
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#111111] leading-tight">
                    {cliente.nombre}
                  </h1>
                  <p
                    className="text-xs font-extrabold uppercase tracking-widest"
                    style={{ color: accentHex }}
                  >
                    {t('qr_scanShort')}
                  </p>
                </div>
              </div>

              <div
                className="p-4 rounded-2xl bg-white border-2 inline-flex items-center justify-center"
                style={{ borderColor: accentHex }}
              >
                <canvas
                  ref={canvasRef}
                  className="w-64 h-64 sm:w-72 sm:h-72"
                  aria-label={`QR ${cliente.nombre}`}
                />
              </div>

              <div className="space-y-1.5 pt-1 text-xs text-[#333333]">
                <p className="font-mono font-bold text-[#111111] break-all">{shortUrl}</p>

                {cliente.whatsapp && (
                  <p className="inline-flex items-center justify-center gap-1.5 font-semibold">
                    <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                    <span>WhatsApp: +{cliente.whatsapp}</span>
                  </p>
                )}

                {addressLine && (
                  <p className="flex items-center justify-center gap-1.5 text-[#555555]">
                    <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: accentHex }} />
                    <span>{addressLine}</span>
                  </p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
