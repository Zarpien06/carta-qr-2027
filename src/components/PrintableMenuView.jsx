import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Clock,
  Image as ImageIcon,
  MapPin,
  Phone,
  Printer,
} from 'lucide-react';
import {
  buildPublicCatalogUrl,
  formatCOP,
  formatUpdatedAtCO,
} from '../utils/colombia';
import { useUiLang } from '../utils/i18n';
import { useAutoTranslateClient } from '../hooks/useAutoTranslate';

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

export function PrintableMenuView({ cliente, slug, updatedAt, onBack }) {
  const { lang: storedLang, setLang, t } = useUiLang(`lang:${slug}`);
  const bilingue = cliente?.bilingue !== false;
  const lang = bilingue ? storedLang : 'es';

  const { displayCliente, isTranslating } = useAutoTranslateClient(cliente, lang);

  // Controles previos a impresión
  const [inkSaverBW, setInkSaverBW] = useState(false);
  const [density, setDensity] = useState('compacto'); // 'compacto' | 'estandar'
  const [showPhotos, setShowPhotos] = useState(false); // Sin fotos por defecto
  const [showAddons, setShowAddons] = useState(true); // Detalles de adiciones ON/OFF
  const [includeSoldOut, setIncludeSoldOut] = useState(false); // Agotados OFF por defecto al imprimir
  const [brokenImgs, setBrokenImgs] = useState({});

  const qrCanvasRef = useRef(null);
  const publicUrl = buildPublicCatalogUrl(slug);
  const shortUrl = publicUrl.replace(/^https?:\/\//, '');

  const visibleProducts = useMemo(() => {
    const raw = Array.isArray(displayCliente?.productos) ? displayCliente.productos : [];
    return includeSoldOut ? raw : raw.filter((p) => p.disponible);
  }, [displayCliente, includeSoldOut]);

  const sections = useMemo(() => {
    const map = new Map();
    visibleProducts.forEach((p) => {
      const cat = p.categoria || 'Menú';
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(p);
    });
    return Array.from(map.entries()).map(([category, items]) => ({
      category,
      items,
    }));
  }, [visibleProducts]);

  const isCompact = density === 'compacto';

  useEffect(() => {
    if (!qrCanvasRef.current) return;
    QRCode.toCanvas(qrCanvasRef.current, publicUrl, {
      width: isCompact ? 86 : 108,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    }).catch(() => {});
  }, [publicUrl, isCompact]);

  const accentColor = inkSaverBW ? '#111111' : displayCliente?.colorPrimario || '#EA580C';
  const menuHeading =
    (displayCliente?.tituloCartaPdf || '').trim() || t('pr_defaultTitle');

  const pillBtn = (active) =>
    `h-9 px-3 rounded-lg text-xs font-extrabold border cursor-pointer transition whitespace-nowrap ${
      active
        ? 'bg-[#111111] text-white border-[#111111]'
        : 'bg-white text-[#333333] border-[#D4D4D4] hover:bg-[#F5F5F5]'
    }`;

  return (
    <div className="min-h-[100dvh] bg-[#F5F5F5] text-[#111111] pb-24 print:bg-white print:pb-0">
      {/* Barra superior clara y minimalista (oculta al imprimir) */}
      <div className="no-print sticky top-0 z-30 bg-white border-b border-[#E5E5E5] pt-[env(safe-area-inset-top)]">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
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

            {isTranslating && (
              <span className="text-xs font-bold text-[#EA580C]">{t('translating')}</span>
            )}
          </div>

          {/* Opciones de configuración de hoja antes de imprimir */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setInkSaverBW((v) => !v)}
              className={pillBtn(inkSaverBW)}
            >
              {inkSaverBW ? t('pr_bw') : t('pr_color')}
            </button>

            <button
              type="button"
              onClick={() =>
                setDensity((d) => (d === 'compacto' ? 'estandar' : 'compacto'))
              }
              className={pillBtn(isCompact)}
            >
              {isCompact ? t('pr_compact') : t('pr_standard')}
            </button>

            <button
              type="button"
              onClick={() => setShowPhotos((v) => !v)}
              className={`${pillBtn(showPhotos)} inline-flex items-center gap-1`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>{showPhotos ? t('pr_withPhotos') : t('pr_noPhotos')}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAddons((v) => !v)}
              className={pillBtn(showAddons)}
            >
              {showAddons ? t('pr_addonsOn') : t('pr_addonsOff')}
            </button>

            <button
              type="button"
              onClick={() => setIncludeSoldOut((v) => !v)}
              className={pillBtn(includeSoldOut)}
            >
              {includeSoldOut ? t('pr_soldOutOn') : t('pr_soldOutOff')}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-4 rounded-lg text-xs font-extrabold bg-[#111111] hover:bg-[#262626] text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t('pr_printBtn')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Contenedor Hoja Carta con padding seguro (@page margin: 0 elimina encabezados del navegador) */}
      <div className="max-w-4xl mx-auto mt-5 px-3 sm:px-6 print:mt-0 print:px-0">
        <main className="print-sheet print-page-pad bg-white text-[#111111] rounded-2xl border border-[#E5E5E5] p-6 sm:p-9">
          {/* Cabecera con bloque derecho perfectamente alineado ícono + texto */}
          <header
            className={`border-b-2 ${isCompact ? 'pb-3.5 mb-4' : 'pb-5 mb-6'}`}
            style={{ borderColor: accentColor }}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`${
                    isCompact ? 'w-12 h-12' : 'w-14 h-14'
                  } rounded-xl flex items-center justify-center shrink-0 overflow-hidden border-2 bg-white`}
                  style={{ borderColor: accentColor }}
                >
                  {displayCliente.logoUrl && !brokenImgs.__logo ? (
                    <img
                      src={displayCliente.logoUrl}
                      alt={displayCliente.nombre}
                      onError={() => setBrokenImgs((p) => ({ ...p, __logo: true }))}
                      className={`w-full h-full object-cover ${
                        inkSaverBW ? 'grayscale contrast-125' : ''
                      }`}
                    />
                  ) : (
                    <span
                      className="text-base font-extrabold tracking-wide"
                      style={{ color: accentColor }}
                    >
                      {getInitials(displayCliente.nombre)}
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <p
                    className="text-[10px] font-extrabold uppercase tracking-widest"
                    style={{ color: accentColor }}
                  >
                    {menuHeading}
                  </p>
                  <h1
                    className={`${
                      isCompact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
                    } font-extrabold tracking-tight leading-tight text-[#111111]`}
                  >
                    {displayCliente.nombre}
                  </h1>
                  {displayCliente.subtitulo && (
                    <p
                      className={`${
                        isCompact ? 'text-[11px]' : 'text-xs'
                      } text-[#444444] mt-0.5 max-w-lg leading-snug`}
                    >
                      {displayCliente.subtitulo}
                    </p>
                  )}
                </div>
              </div>

              {/* Bloque derecho: cada ícono alineado con su línea de texto */}
              <div className="text-[11px] space-y-1 text-[#222222] shrink-0">
                {displayCliente.horarioTexto && (
                  <div className="flex items-center sm:justify-end gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                    <span className="font-medium leading-tight">
                      {displayCliente.horarioTexto}
                    </span>
                  </div>
                )}

                {(displayCliente.direccionFisica || displayCliente.ciudad) && (
                  <div className="flex items-center sm:justify-end gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                    <span className="font-medium leading-tight">
                      {[displayCliente.direccionFisica, displayCliente.ciudad]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                )}

                {displayCliente.whatsapp && (
                  <div className="flex items-center sm:justify-end gap-1.5">
                    <Phone className="w-3.5 h-3.5 shrink-0" style={{ color: accentColor }} />
                    <span className="font-extrabold leading-tight">
                      WhatsApp: +{displayCliente.whatsapp}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Secciones del menú con protección contra títulos huérfanos y platos cortados */}
          <div className={isCompact ? 'space-y-3.5' : 'space-y-6'}>
            {sections.map((section) => (
              <section key={section.category}>
                <h2
                  className={`print-keep-heading ${
                    isCompact ? 'text-xs mb-2 pb-0.5' : 'text-sm mb-3 pb-1'
                  } font-extrabold uppercase tracking-wider border-b`}
                  style={{
                    color: accentColor,
                    borderColor: accentColor,
                  }}
                >
                  {section.category}
                </h2>

                <div
                  className={`grid grid-cols-1 md:grid-cols-2 print:grid-cols-2 ${
                    isCompact ? 'gap-x-6 gap-y-2' : 'gap-x-8 gap-y-3.5'
                  }`}
                >
                  {section.items.map((prod) => {
                    const hasPhoto =
                      showPhotos && Boolean(prod.imagen_url) && !brokenImgs[prod.id];

                    return (
                      <article
                        key={prod.id}
                        className={`print-avoid-break ${
                          isCompact ? 'pb-1.5' : 'pb-2.5'
                        } border-b border-dotted border-[#D4D4D4] flex items-start gap-2.5 ${
                          !prod.disponible ? 'opacity-60' : ''
                        }`}
                      >
                        {hasPhoto && (
                          <img
                            src={prod.imagen_url}
                            alt={prod.nombre}
                            onError={() =>
                              setBrokenImgs((p) => ({ ...p, [prod.id]: true }))
                            }
                            className={`${
                              isCompact ? 'w-11 h-11' : 'w-14 h-14'
                            } rounded-lg object-cover border border-[#D4D4D4] shrink-0 ${
                              inkSaverBW ? 'grayscale contrast-125' : ''
                            }`}
                          />
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h3
                              className={`${
                                isCompact ? 'text-[13px]' : 'text-[14.5px]'
                              } font-extrabold leading-snug text-[#111111]`}
                            >
                              <span>{prod.nombre}</span>
                              {prod.destacado && (
                                <span
                                  className="ml-1.5 inline-flex items-center gap-0.5 whitespace-nowrap align-middle text-[10px] font-extrabold px-1.5 py-0.5 rounded border leading-none"
                                  style={{
                                    borderColor: accentColor,
                                    color: accentColor,
                                  }}
                                >
                                  ★ {t('pr_recommended')}
                                </span>
                              )}
                              {!prod.disponible && (
                                <span className="ml-1.5 inline-flex items-center whitespace-nowrap align-middle text-[10px] font-bold uppercase text-[#666666]">
                                  ({t('pr_soldOutToday')})
                                </span>
                              )}
                            </h3>

                            <span
                              className={`${
                                isCompact ? 'text-[13px]' : 'text-[14.5px]'
                              } font-extrabold tabular-nums shrink-0 text-[#111111]`}
                            >
                              {formatCOP(prod.precio)}
                            </span>
                          </div>

                          {prod.descripcion && (
                            <p
                              className={`mt-0.5 ${
                                isCompact ? 'text-[10.5px] leading-snug' : 'text-xs leading-relaxed'
                              } text-[#444444]`}
                            >
                              {prod.descripcion}
                            </p>
                          )}

                          {showAddons &&
                            Array.isArray(prod.gruposOpciones) &&
                            prod.gruposOpciones.length > 0 && (
                              <div
                                className={`mt-1 space-y-0.5 ${
                                  isCompact ? 'text-[10px]' : 'text-[11px]'
                                } text-[#333333] leading-snug`}
                              >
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
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          {/* Pie de carta compacto con QR al catálogo digital */}
          <footer
            className={`print-avoid-break ${
              isCompact ? 'mt-4 pt-3' : 'mt-6 pt-4'
            } border-t-2 flex items-center justify-between gap-4`}
            style={{ borderColor: accentColor }}
          >
            <div className="space-y-0.5">
              <p className={`${isCompact ? 'text-xs' : 'text-sm'} font-extrabold text-[#111111]`}>
                {t('pr_scanTitle')}
              </p>
              <p className="text-[11px] font-mono font-bold text-[#222222]">{shortUrl}</p>
              <p className="text-[10px] text-[#555555]">
                {t('pricesCop')} · {t('pr_syncedOn')}{' '}
                <strong>
                  {formatUpdatedAtCO(updatedAt, lang === 'en' ? 'en-CO' : 'es-CO')}
                </strong>
              </p>
            </div>

            <div className="p-1.5 bg-white border border-[#111111] rounded-lg shrink-0">
              <canvas
                ref={qrCanvasRef}
                className={isCompact ? 'w-[76px] h-[76px]' : 'w-24 h-24'}
              />
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
