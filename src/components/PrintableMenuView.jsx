import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Clock,
  MapPin,
  Palette,
  Phone,
  Printer,
} from 'lucide-react';
import {
  buildPublicCatalogUrl,
  formatCOP,
  formatUpdatedAtCO,
} from '../utils/colombia';

function getInitials(name) {
  const words = String(name || '').replace(/[&+]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'CQ';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function PrintableMenuView({ cliente, slug, updatedAt, onBack }) {
  const [inkSaverBW, setInkSaverBW] = useState(false);
  const qrCanvasRef = useRef(null);
  const publicUrl = buildPublicCatalogUrl(slug);

  const productos = useMemo(
    () => (Array.isArray(cliente?.productos) ? cliente.productos : []),
    [cliente]
  );

  const sections = useMemo(() => {
    const map = new Map();
    productos.forEach((p) => {
      const cat = p.categoria || 'Menú';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(p);
    });
    return Array.from(map.entries()).map(([category, items]) => ({
      category,
      items,
    }));
  }, [productos]);

  useEffect(() => {
    if (!qrCanvasRef.current) return;
    QRCode.toCanvas(qrCanvasRef.current, publicUrl, {
      width: 118,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    }).catch(() => {});
  }, [publicUrl]);

  const accentColor = inkSaverBW ? '#000000' : cliente.colorPrimario || '#EA580C';

  return (
    <div className="min-h-screen bg-[#F0F0F0] text-[#111111] py-6 px-3 sm:px-6 print:bg-white print:p-0">
      {/* Barra de controles (oculta al imprimir) */}
      <div className="no-print max-w-4xl mx-auto mb-5 bg-[#111111] text-white rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="tap-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold bg-[#1F1F1F] hover:bg-[#2A2A2A] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al menú</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-xl bg-[#1F1F1F] p-1 border border-[#2E2E2E]"
            role="group"
            aria-label="Modo de color de impresión"
          >
            <button
              type="button"
              onClick={() => setInkSaverBW(false)}
              className={`tap-target px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                !inkSaverBW ? 'bg-[#EA580C] text-white' : 'text-neutral-300'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>Full Color</span>
            </button>
            <button
              type="button"
              onClick={() => setInkSaverBW(true)}
              className={`tap-target px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold cursor-pointer ${
                inkSaverBW ? 'bg-white text-black' : 'text-neutral-300'
              }`}
            >
              Ahorro Tinta (B/N)
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="tap-target inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Guardar PDF</span>
          </button>
        </div>
      </div>

      {/* Hoja Carta / A4 Sincronizada con D1 */}
      <main
        className={`print-sheet max-w-4xl mx-auto bg-white text-black rounded-2xl print:rounded-none shadow-lg border ${
          inkSaverBW ? 'border-black' : 'border-slate-300'
        } overflow-hidden`}
      >
        {/* Cabecera de la Carta Física */}
        <header
          className="px-6 sm:px-10 py-6 border-b-2"
          style={{
            borderColor: accentColor,
            backgroundColor: inkSaverBW ? '#ffffff' : `${accentColor}10`,
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden border-2"
                style={{
                  borderColor: accentColor,
                  backgroundColor: '#ffffff',
                }}
              >
                {cliente.logoUrl ? (
                  <img
                    src={cliente.logoUrl}
                    alt={cliente.nombre}
                    className={`w-full h-full object-cover ${inkSaverBW ? 'grayscale contrast-125' : ''}`}
                  />
                ) : (
                  <span className="text-xl font-extrabold tracking-wide" style={{ color: accentColor }}>
                    {getInitials(cliente.nombre)}
                  </span>
                )}
              </div>

              <div>
                <h1
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight"
                  style={{ color: inkSaverBW ? '#000000' : '#0f172a' }}
                >
                  {cliente.nombre}
                </h1>
                {cliente.subtitulo && (
                  <p className="text-sm text-slate-700 mt-0.5 max-w-xl leading-snug">
                    {cliente.subtitulo}
                  </p>
                )}
              </div>
            </div>

            <div className="text-xs sm:text-right space-y-1 font-semibold text-slate-800">
              {cliente.horarioTexto && (
                <div className="inline-flex sm:flex items-center sm:justify-end gap-1.5">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{cliente.horarioTexto}</span>
                </div>
              )}
              {(cliente.direccionFisica || cliente.ciudad) && (
                <div className="flex items-center sm:justify-end gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {[cliente.direccionFisica, cliente.ciudad].filter(Boolean).join(' · ')}
                  </span>
                </div>
              )}
              {cliente.whatsapp && (
                <div className="flex items-center sm:justify-end gap-1.5 font-extrabold">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>Pedidos WhatsApp: +{cliente.whatsapp}</span>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Cuerpo de Categorías y Platos */}
        <div className="px-6 sm:px-10 py-6 space-y-6">
          {sections.map((section) => (
            <section key={section.category} className="space-y-3">
              <h2
                className="text-lg font-extrabold uppercase tracking-wider pb-1 border-b-2"
                style={{
                  color: accentColor,
                  borderColor: accentColor,
                }}
              >
                {section.category}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {section.items.map((prod) => (
                  <article
                    key={prod.id}
                    className={`print-avoid-break pb-2.5 border-b border-dotted border-slate-300 ${
                      !prod.disponible ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-base font-extrabold leading-snug text-black">
                        {prod.nombre}
                        {prod.destacado && (
                          <span
                            className="ml-1.5 text-[11px] font-extrabold px-1.5 py-0.5 rounded border align-middle"
                            style={{
                              borderColor: accentColor,
                              color: accentColor,
                            }}
                          >
                            ★ Recomendado
                          </span>
                        )}
                        {!prod.disponible && (
                          <span className="ml-1.5 text-[11px] font-bold uppercase text-slate-600">
                            (Agotado hoy)
                          </span>
                        )}
                      </h3>

                      <span className="text-base font-extrabold tabular-nums shrink-0 text-black">
                        {formatCOP(prod.precio)}
                      </span>
                    </div>

                    {prod.descripcion && (
                      <p className="mt-0.5 text-xs text-slate-700 leading-relaxed">
                        {prod.descripcion}
                      </p>
                    )}

                    {/* Opciones / Combos / Adiciones impresas con claridad */}
                    {Array.isArray(prod.gruposOpciones) && prod.gruposOpciones.length > 0 && (
                      <div className="mt-1.5 space-y-0.5 text-[11px] text-slate-800">
                        {prod.gruposOpciones.map((g, idx) => (
                          <p key={idx}>
                            <strong className="font-bold">{g.nombre}:</strong>{' '}
                            {(g.opciones || [])
                              .map((o) =>
                                o.precio > 0
                                  ? `${o.nombre} (+${formatCOP(o.precio)})`
                                  : o.nombre
                              )
                              .join(' / ')}
                          </p>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Pie sincronizado con QR a la carta viva y fecha de actualización */}
        <footer
          className="print-avoid-break px-6 sm:px-10 py-5 border-t-2 flex flex-col sm:flex-row items-center justify-between gap-4"
          style={{
            borderColor: accentColor,
            backgroundColor: inkSaverBW ? '#ffffff' : '#f8fafc',
          }}
        >
          <div className="space-y-1 text-center sm:text-left">
            <p className="text-sm font-extrabold text-black">
              ¿Pides desde la mesa o a domicilio? Escanea el código QR
            </p>
            <p className="text-xs text-slate-700">
              Consulta disponibilidad en tiempo real y arma tu pedido directo a nuestro WhatsApp.
            </p>
            <p className="text-xs font-mono font-bold text-black pt-0.5">{publicUrl}</p>
            <p className="text-[11px] text-slate-600">
              Precios en pesos colombianos (COP) · Carta sincronizada el{' '}
              <strong>{formatUpdatedAtCO(updatedAt)}</strong>
            </p>
          </div>

          <div className="flex flex-col items-center p-2 bg-white border-2 border-black rounded-xl shrink-0">
            <canvas ref={qrCanvasRef} className="w-28 h-28" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider mt-1 text-black">
              Menú Digital Vivo
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}
