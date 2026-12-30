import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bike,
  Check,
  Copy,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  Store,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import {
  buildColombianOrderMessage,
  detectInAppBrowser,
  formatCOP,
} from '../utils/colombia';

export function CheckoutDrawerModal({
  isOpen,
  onClose,
  cliente,
  slug,
  lines,
  subtotal,
  onIncrementLine,
  onDecrementLine,
  onRemoveLine,
  onClearCart,
  onReconcileFreshProducts,
  onCatalogRefreshed,
}) {
  const zonas = useMemo(
    () => (Array.isArray(cliente?.zonasDomicilio) ? cliente.zonasDomicilio : []),
    [cliente]
  );

  const [customerName, setCustomerName] = useState('');
  const [deliveryType, setDeliveryType] = useState('domicilio'); // 'domicilio' | 'recoger' | 'mesa'
  const [selectedZoneId, setSelectedZoneId] = useState('');
  const [address, setAddress] = useState('');
  const [tableNumber, setTableNumber] = useState('');

  const acceptsTransfer = cliente?.pagos?.aceptaTransferencia !== false;
  const acceptsCash = cliente?.pagos?.aceptaEfectivo !== false;

  const [paymentMethod, setPaymentMethod] = useState(
    acceptsTransfer ? 'transferencia' : 'efectivo'
  );
  const [cashAmount, setCashAmount] = useState('');
  const [notes, setNotes] = useState('');

  const [copiedBreB, setCopiedBreB] = useState(false);
  const [copiedOrderText, setCopiedOrderText] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [revalidationAlerts, setRevalidationAlerts] = useState([]);
  const [isRevalidating, setIsRevalidating] = useState(false);

  const isInApp = useMemo(() => detectInAppBrowser(), []);

  useEffect(() => {
    if (zonas.length > 0 && !zonas.some((z) => z.id === selectedZoneId)) {
      setSelectedZoneId(zonas[0].id);
    }
  }, [zonas, selectedZoneId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && lines.length === 0) {
      onClose();
    }
  }, [isOpen, lines.length, onClose]);

  if (!isOpen) return null;

  const selectedZone =
    deliveryType === 'domicilio'
      ? zonas.find((z) => z.id === selectedZoneId) || zonas[0] || null
      : null;

  const deliveryCost =
    deliveryType === 'domicilio' && selectedZone ? Number(selectedZone.precio) || 0 : 0;
  const minimumOrder =
    deliveryType === 'domicilio' && selectedZone ? Number(selectedZone.pedidoMinimo) || 0 : 0;
  const belowMinimum = deliveryType === 'domicilio' && minimumOrder > 0 && subtotal < minimumOrder;

  const grandTotal = subtotal + deliveryCost;

  const orderPreview = buildColombianOrderMessage({
    cliente,
    lines,
    customerName,
    deliveryType,
    selectedZone,
    address,
    tableNumber,
    paymentMethod,
    cashAmount,
    notes,
  });

  const handleCopyBreB = async () => {
    if (!cliente?.pagos?.llaveBreB) return;
    try {
      await navigator.clipboard.writeText(cliente.pagos.llaveBreB);
      setCopiedBreB(true);
      setTimeout(() => setCopiedBreB(false), 2400);
    } catch {
      // Ignorar
    }
  };

  const handleCopyOrderText = async () => {
    try {
      await navigator.clipboard.writeText(orderPreview.text);
      setCopiedOrderText(true);
      setTimeout(() => setCopiedOrderText(false), 2400);
    } catch {
      // Ignorar
    }
  };

  const handleContinueToWhatsApp = async (e) => {
    e.preventDefault();
    setValidationError('');
    setRevalidationAlerts([]);

    if (!customerName.trim()) {
      setValidationError('Por favor escribe tu nombre para identificar el pedido.');
      return;
    }

    if (deliveryType === 'domicilio' && !address.trim()) {
      setValidationError('Escribe la dirección de entrega para el domicilio.');
      return;
    }

    if (belowMinimum) {
      setValidationError(
        `El pedido mínimo para ${selectedZone.nombre} es de ${formatCOP(minimumOrder)}.`
      );
      return;
    }

    // Revalidar precios y disponibilidad actuales contra GET /api/menu antes de abrir WhatsApp
    setIsRevalidating(true);
    try {
      const res = await fetch(`/api/menu?c=${encodeURIComponent(slug)}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });

      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const freshPayload = await res.json();

        if (freshPayload?.suspended) {
          setValidationError('Este comercio acaba de pausar su atención temporalmente.');
          setIsRevalidating(false);
          return;
        }

        if (freshPayload?.data) {
          onCatalogRefreshed?.(freshPayload);

          if (freshPayload.data.pausarPedidosHoy) {
            setValidationError(
              freshPayload.data.mensajePausa || 'El comercio pausó temporalmente los pedidos hoy.'
            );
            setIsRevalidating(false);
            return;
          }

          const changes = onReconcileFreshProducts(freshPayload.data.productos || []);
          if (changes.length > 0) {
            setRevalidationAlerts(changes);
            setIsRevalidating(false);
            return;
          }
        }
      }
    } catch {
      // Si falla momentáneamente la red móvil del cliente, permitir continuar con el mensaje armado
    } finally {
      setIsRevalidating(false);
    }

    window.open(orderPreview.waUrl, '_blank', 'noopener,noreferrer');
  };

  const llaveBreB = (cliente?.pagos?.llaveBreB || '').trim();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div className="w-full sm:max-w-lg max-h-[94vh] flex flex-col rounded-t-3xl sm:rounded-3xl theme-card border theme-border overflow-hidden">
        {/* Cabecera */}
        <div className="flex items-center justify-between gap-2 px-5 py-4 border-b theme-border">
          <div>
            <h2 id="checkout-title" className="text-lg font-extrabold">
              Revisar pedido
            </h2>
            <p className="text-xs theme-text-muted">{cliente.nombre}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClearCart}
              className="tap-target px-3 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 theme-muted cursor-pointer"
            >
              Vaciar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="tap-target w-12 h-12 rounded-xl theme-muted flex items-center justify-center cursor-pointer"
              aria-label="Cerrar carrito"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Contenido */}
        <form
          id="colombia-checkout-form"
          onSubmit={handleContinueToWhatsApp}
          className="flex-1 overflow-y-auto px-5 py-4 space-y-5"
        >
          {/* Aviso navegador Instagram / TikTok */}
          {isInApp && (
            <div className="p-3.5 rounded-2xl bg-amber-100 text-amber-950 border border-amber-300 text-sm font-semibold">
              Detectamos el navegador interno de Instagram/TikTok. Si WhatsApp no abre directo, usa el botón{' '}
              <strong>&ldquo;Copiar texto del pedido&rdquo;</strong> abajo.
            </div>
          )}

          {/* Alertas de revalidación de precios/disponibilidad */}
          {revalidationAlerts.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-100 text-amber-950 border border-amber-400 space-y-1.5">
              <div className="flex items-center gap-2 font-extrabold text-sm">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Actualizamos tu carrito con los precios vigentes:</span>
              </div>
              <ul className="list-disc pl-5 text-sm space-y-0.5">
                {revalidationAlerts.map((msg, i) => (
                  <li key={i}>{msg}</li>
                ))}
              </ul>
              <p className="text-xs font-bold pt-1">
                Revisa el nuevo total y pulsa nuevamente &ldquo;Continuar pedido por WhatsApp&rdquo;.
              </p>
            </div>
          )}

          {/* Líneas del carrito (separadas por combinación de opciones) */}
          <div className="space-y-2.5">
            {lines.map((line) => (
              <div
                key={line.lineKey}
                className="p-3.5 rounded-2xl border theme-border theme-muted space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-base font-extrabold leading-snug">{line.nombre}</p>
                    {Array.isArray(line.selectedOptions) && line.selectedOptions.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-xs theme-text-muted font-medium">
                        {line.selectedOptions.map((opt, idx) => (
                          <li key={idx}>
                            • {opt.grupo}: <strong>{opt.nombre}</strong>
                            {opt.precio > 0 ? ` (+${formatCOP(opt.precio)})` : ''}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveLine(line.lineKey)}
                    className="p-2 rounded-xl text-rose-600 hover:bg-rose-500/10 cursor-pointer"
                    aria-label={`Quitar ${line.nombre}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-sm font-extrabold tabular-nums">
                    {formatCOP(line.unitPrice * line.qty)}
                    {line.qty > 1 && (
                      <span className="text-xs font-normal theme-text-muted">
                        {' '}
                        ({formatCOP(line.unitPrice)} c/u)
                      </span>
                    )}
                  </span>

                  <div className="inline-flex items-center rounded-xl border theme-border theme-card">
                    <button
                      type="button"
                      onClick={() => onDecrementLine(line.lineKey)}
                      className="w-11 h-11 flex items-center justify-center cursor-pointer"
                      aria-label="Restar unidad"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-base font-extrabold tabular-nums">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onIncrementLine(line.lineKey)}
                      className="w-11 h-11 flex items-center justify-center cursor-pointer"
                      aria-label="Sumar unidad"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Nombre del cliente */}
          <div>
            <label htmlFor="co-name" className="block text-sm font-extrabold mb-1.5">
              Tu nombre *
            </label>
            <input
              id="co-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ej. Andrés Morales"
              className="tap-target w-full px-4 py-3 rounded-xl text-base theme-muted border theme-border focus:outline-none focus:border-brand"
            />
          </div>

          {/* Modalidad de entrega */}
          <div>
            <span className="block text-sm font-extrabold mb-1.5">¿Cómo recibes tu pedido?</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'domicilio', label: 'Domicilio', icon: Bike },
                { id: 'recoger', label: 'Recoger ($0)', icon: Store },
                { id: 'mesa', label: 'En mesa', icon: Utensils },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = deliveryType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryType(opt.id)}
                    className={`tap-target flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl border text-xs font-extrabold cursor-pointer ${
                      active ? 'bg-brand border-brand' : 'theme-muted theme-border'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Zonas de domicilio por barrio */}
          {deliveryType === 'domicilio' && (
            <div className="space-y-3">
              {zonas.length > 0 && (
                <div>
                  <label htmlFor="co-zone" className="block text-sm font-extrabold mb-1.5">
                    Selecciona tu barrio / zona de domicilio
                  </label>
                  <select
                    id="co-zone"
                    value={selectedZone?.id || ''}
                    onChange={(e) => setSelectedZoneId(e.target.value)}
                    className="tap-target w-full px-3.5 py-3 rounded-xl text-base font-bold theme-muted border theme-border focus:outline-none focus:border-brand"
                  >
                    {zonas.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.nombre} — {formatCOP(z.precio)}
                        {z.pedidoMinimo > 0 ? ` (mín. ${formatCOP(z.pedidoMinimo)})` : ''}
                      </option>
                    ))}
                  </select>
                  {belowMinimum && (
                    <p className="mt-1.5 text-xs font-bold text-rose-600 dark:text-rose-400">
                      Te faltan {formatCOP(minimumOrder - subtotal)} para cumplir el pedido mínimo de esta zona ({formatCOP(minimumOrder)}).
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="co-address" className="block text-sm font-extrabold mb-1.5">
                  Dirección exacta y punto de referencia *
                </label>
                <input
                  id="co-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej. Cra 13 # 85-24, Apto 402 · Edificio Torre Norte"
                  className="tap-target w-full px-4 py-3 rounded-xl text-base theme-muted border theme-border focus:outline-none focus:border-brand"
                />
              </div>
            </div>
          )}

          {deliveryType === 'mesa' && (
            <div>
              <label htmlFor="co-table" className="block text-sm font-extrabold mb-1.5">
                Número de mesa
              </label>
              <input
                id="co-table"
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="Ej. Mesa 4"
                className="tap-target w-full px-4 py-3 rounded-xl text-base theme-muted border theme-border focus:outline-none focus:border-brand"
              />
            </div>
          )}

          {/* Métodos de pago Colombia: Bre-B / Nequi / Daviplata + Efectivo */}
          <div className="space-y-3">
            <span className="block text-sm font-extrabold">Método de pago</span>
            <div className="grid grid-cols-2 gap-2">
              {acceptsTransfer && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('transferencia')}
                  className={`tap-target px-3 py-3 rounded-xl border text-sm font-extrabold cursor-pointer ${
                    paymentMethod === 'transferencia'
                      ? 'bg-brand border-brand'
                      : 'theme-muted theme-border'
                  }`}
                >
                  Bre-B / Nequi / Transf.
                </button>
              )}
              {acceptsCash && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('efectivo')}
                  className={`tap-target px-3 py-3 rounded-xl border text-sm font-extrabold cursor-pointer ${
                    paymentMethod === 'efectivo'
                      ? 'bg-brand border-brand'
                      : 'theme-muted theme-border'
                  }`}
                >
                  Efectivo
                </button>
              )}
            </div>

            {paymentMethod === 'transferencia' && llaveBreB && (
              <div className="p-4 rounded-2xl border-2 border-brand bg-brand-soft space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-brand block">
                      {cliente.pagos?.etiquetaLlave || 'Llave Bre-B / Nequi / Daviplata'}
                    </span>
                    <span className="text-lg font-extrabold tracking-wide select-all">
                      {llaveBreB}
                    </span>
                    {cliente.pagos?.titularCuenta && (
                      <span className="block text-xs theme-text-muted font-semibold">
                        Titular: {cliente.pagos.titularCuenta}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyBreB}
                    className="tap-target px-3.5 py-2.5 rounded-xl text-sm font-extrabold bg-brand inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {copiedBreB ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copiar llave</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs font-bold leading-snug">
                  Envía tu comprobante en el chat; el comercio verifica el ingreso en su app.
                </p>
              </div>
            )}

            {paymentMethod === 'efectivo' && (
              <div>
                <label htmlFor="co-cash" className="block text-sm font-extrabold mb-1.5">
                  ¿Con cuánto pagas? (opcional, para llevar vueltas)
                </label>
                <input
                  id="co-cash"
                  type="text"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  placeholder="Ej. $50.000 o Pago exacto"
                  className="tap-target w-full px-4 py-3 rounded-xl text-base theme-muted border theme-border focus:outline-none focus:border-brand"
                />
              </div>
            )}
          </div>

          {/* Notas opcionales */}
          <div>
            <label htmlFor="co-notes" className="block text-sm font-extrabold mb-1.5">
              Notas para cocina o entrega (opcional)
            </label>
            <textarea
              id="co-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Timbrar en portería, salsas aparte..."
              className="w-full px-4 py-3 rounded-xl text-base theme-muted border theme-border focus:outline-none focus:border-brand resize-none"
            />
          </div>

          {validationError && (
            <div className="p-3.5 rounded-xl bg-rose-100 text-rose-900 border border-rose-300 text-sm font-bold">
              {validationError}
            </div>
          )}
        </form>

        {/* Pie con desglose honesto, botón WhatsApp, botón Copiar texto y aviso de privacidad */}
        <div className="px-5 py-4 border-t theme-border theme-muted space-y-2.5">
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="theme-text-muted">Subtotal productos</span>
              <span className="font-bold tabular-nums">{formatCOP(subtotal)}</span>
            </div>
            {deliveryType === 'domicilio' && (
              <div className="flex justify-between">
                <span className="theme-text-muted">
                  Domicilio {selectedZone ? `(${selectedZone.nombre})` : ''}
                </span>
                <span className="font-bold tabular-nums">{formatCOP(deliveryCost)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-1 border-t theme-border">
              <span className="text-base font-extrabold">Total estimado</span>
              <span className="text-xl font-extrabold tabular-nums">
                {formatCOP(grandTotal)} COP
              </span>
            </div>
          </div>

          <button
            type="submit"
            form="colombia-checkout-form"
            disabled={isRevalidating}
            className="tap-target w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl text-base font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 cursor-pointer"
          >
            {isRevalidating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Verificando precios vigentes...</span>
              </>
            ) : (
              <>
                <MessageCircle className="w-5 h-5" />
                <span>Continuar pedido por WhatsApp</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyOrderText}
            className="tap-target w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold theme-card border theme-border cursor-pointer"
          >
            {copiedOrderText ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Texto del pedido copiado al portapapeles</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar texto del pedido</span>
              </>
            )}
          </button>

          <p className="text-[11px] text-center theme-text-muted leading-snug">
            Privacidad: no guardamos tus datos personales en ningún servidor; la orden viaja directamente a tu chat de WhatsApp con el comercio.
          </p>
        </div>
      </div>
    </div>
  );
}
