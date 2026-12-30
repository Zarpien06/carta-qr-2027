import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Loader2, MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import { buildColombianOrderMessage, detectInAppBrowser, formatCOP } from '../utils/colombia';

const inputCls =
  'w-full h-11 px-3.5 r-card text-[16px] theme-muted border theme-border focus:outline-none focus:border-brand';
const labelCls = 'block text-[13px] font-extrabold mb-1';

export function CheckoutDrawerModal({
  isOpen,
  onClose,
  cliente,
  slug,
  lines,
  subtotal,
  t,
  lineName,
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

  // Modalidades independientes por tienda (10 tipos de negocio)
  const availableModes = useMemo(() => {
    const list = [];
    if (cliente?.habilitarDomicilio !== false) {
      list.push({ id: 'domicilio', label: t('ck_delivery') });
    }
    if (cliente?.habilitarRecoger !== false) {
      list.push({ id: 'recoger', label: t('ck_pickup') });
    }
    if (cliente?.habilitarEnLocal !== false) {
      list.push({ id: 'mesa', label: t('ck_table') });
    }
    if (list.length === 0) {
      list.push({ id: 'solicitud', label: t('ck_request') });
    }
    return list;
  }, [cliente, t]);

  const acceptsTransfer = cliente?.pagos?.aceptaTransferencia !== false;
  const acceptsCash = cliente?.pagos?.aceptaEfectivo !== false;
  const llave = (cliente?.pagos?.llaveBreB || '').trim();

  const [customerName, setCustomerName] = useState('');
  const [deliveryType, setDeliveryType] = useState(availableModes[0]?.id || 'domicilio');
  const [zoneId, setZoneId] = useState('');
  const [address, setAddress] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [suggestedDateTime, setSuggestedDateTime] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(
    acceptsTransfer ? 'transferencia' : 'efectivo'
  );
  const [cashAmount, setCashAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [error, setError] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [busy, setBusy] = useState(false);
  const isInApp = useMemo(() => detectInAppBrowser(), []);

  useEffect(() => {
    if (!availableModes.some((m) => m.id === deliveryType)) {
      setDeliveryType(availableModes[0]?.id || 'solicitud');
    }
  }, [availableModes, deliveryType]);

  useEffect(() => {
    if (zonas.length > 0 && !zonas.some((z) => z.id === zoneId)) {
      setZoneId(zonas[0].id);
    }
  }, [zonas, zoneId]);

  useEffect(() => {
    if (!acceptsTransfer && acceptsCash && paymentMethod === 'transferencia') {
      setPaymentMethod('efectivo');
    } else if (acceptsTransfer && !acceptsCash && paymentMethod === 'efectivo') {
      setPaymentMethod('transferencia');
    }
  }, [acceptsTransfer, acceptsCash, paymentMethod]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && lines.length === 0) onClose();
  }, [isOpen, lines.length, onClose]);

  if (!isOpen) return null;

  const zone =
    deliveryType === 'domicilio'
      ? zonas.find((z) => z.id === zoneId) || zonas[0] || null
      : null;
  const fee = zone ? Number(zone.precio) || 0 : 0;
  const minimum = zone ? Number(zone.pedidoMinimo) || 0 : 0;
  const belowMin = deliveryType === 'domicilio' && minimum > 0 && subtotal < minimum;
  const total = subtotal + fee;

  const order = buildColombianOrderMessage({
    cliente,
    lines,
    customerName,
    deliveryType,
    selectedZone: zone,
    address,
    tableNumber,
    suggestedDateTime: cliente?.habilitarFechaHoraSugerida ? suggestedDateTime : '',
    paymentMethod: !acceptsTransfer && !acceptsCash ? '' : paymentMethod,
    cashAmount,
    notes,
  });

  const copy = async (text, setter) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2200);
    } catch {
      // ignorar
    }
  };

  const handleContinue = async (e) => {
    e.preventDefault();
    setError('');
    setAlerts([]);
    if (!customerName.trim()) return setError(t('ck_errName'));
    if (deliveryType === 'domicilio' && !address.trim()) return setError(t('ck_errAddr'));
    if (belowMin && zone) {
      return setError(t('ck_errMin', { zone: zone.nombre, min: formatCOP(minimum) }));
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/menu?c=${encodeURIComponent(slug)}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
        const fresh = await res.json();
        if (fresh?.suspended) {
          setError(t('ck_errSusp'));
          setBusy(false);
          return;
        }
        if (fresh?.data) {
          onCatalogRefreshed?.(fresh);
          if (fresh.data.pedidosPausados || fresh.data.pausarPedidosHoy) {
            setError(fresh.data.mensajePausa || t('ck_errSusp'));
            setBusy(false);
            return;
          }
          const changes = onReconcileFreshProducts(fresh.data.productos || []);
          if (changes.length > 0) {
            setAlerts(changes);
            setBusy(false);
            return;
          }
        }
      }
    } catch {
      // Permitir continuar si falla momentáneamente la consulta de revalidación
    }
    setBusy(false);
    window.open(order.waUrl, '_blank', 'noopener,noreferrer');
  };

  const choice = (active) =>
    `min-h-11 px-2.5 r-card border text-[13px] font-extrabold flex items-center justify-center text-center cursor-pointer transition ${
      active ? 'bg-brand border-brand' : 'theme-muted theme-border'
    }`;

  const whatsappBtnText = (cliente?.textoBotonWhatsapp || '').trim() || t('ck_continue');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full sm:max-w-lg max-h-[94vh] flex flex-col theme-card border theme-border overflow-hidden rounded-t-[20px] sm:rounded-[20px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b theme-border">
          <div className="min-w-0">
            <h2 className="h-display text-[17px] font-extrabold">{t('ck_title')}</h2>
            <p className="text-[12px] theme-text-muted truncate">{cliente.nombre}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClearCart}
              className="h-10 px-3 r-card theme-muted border theme-border text-[12px] font-bold text-rose-500 cursor-pointer"
            >
              {t('ck_clear')}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('close')}
              className="w-10 h-10 r-card theme-muted flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form
          id="checkout-form"
          onSubmit={handleContinue}
          className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
        >
          {isInApp && (
            <div className="p-3 r-card border theme-alert-warn text-[13px] font-semibold">
              {t('ck_inapp')}
            </div>
          )}

          {alerts.length > 0 && (
            <div className="p-3 r-card border theme-alert-warn text-[13px] space-y-1">
              <p className="font-extrabold">{t('ck_updated')}</p>
              <ul className="list-disc pl-5">
                {alerts.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
              <p className="font-bold">{t('ck_recheck')}</p>
            </div>
          )}

          {/* Líneas de productos */}
          <div className="space-y-2">
            {lines.map((line) => (
              <div key={line.lineKey} className="p-3 r-card border theme-border theme-muted">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[15px] font-extrabold leading-snug">{lineName(line)}</p>
                    {(line.selectedOptions || []).length > 0 && (
                      <ul className="mt-0.5 text-[12px] theme-text-muted space-y-0.5">
                        {line.selectedOptions.map((o, i) => (
                          <li key={i}>
                            • {o.grupoDisplay || o.grupo}:{' '}
                            <strong>{o.nombreDisplay || o.nombre}</strong>
                            {o.precio > 0 ? ` (+${formatCOP(o.precio)})` : ''}
                          </li>
                        ))}
                      </ul>
                    )}
                    {line.itemNote && (
                      <p className="mt-0.5 text-[12px] font-semibold text-brand">
                        • {t('ck_itemNotePrefix')}: {line.itemNote}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveLine(line.lineKey)}
                    aria-label={t('ck_remove')}
                    className="w-9 h-9 flex items-center justify-center text-rose-500 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <span className="price-text text-[15px] font-extrabold tabular-nums">
                    {formatCOP(line.unitPrice * line.qty)}
                    {line.qty > 1 && (
                      <span className="text-[12px] font-normal theme-text-muted">
                        {' '}
                        ({formatCOP(line.unitPrice)} {t('ck_each')})
                      </span>
                    )}
                  </span>
                  <div className="inline-flex items-center r-card border theme-border theme-card">
                    <button
                      type="button"
                      onClick={() => onDecrementLine(line.lineKey)}
                      className="tap-44 flex items-center justify-center cursor-pointer"
                      aria-label="-"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-7 text-center text-[15px] font-extrabold tabular-nums">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onIncrementLine(line.lineKey)}
                      className="tap-44 flex items-center justify-center cursor-pointer"
                      aria-label="+"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <label htmlFor="co-name" className={labelCls}>
              {t('ck_name')} *
            </label>
            <input
              id="co-name"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder={t('ck_name_ph')}
              className={inputCls}
            />
          </div>

          {/* Selector de modalidad según lo habilitado por la tienda */}
          {availableModes.length > 1 && (
            <div>
              <span className={labelCls}>{t('ck_receive')}</span>
              <div
                className="grid gap-2"
                style={{
                  gridTemplateColumns: `repeat(${availableModes.length}, minmax(0, 1fr))`,
                }}
              >
                {availableModes.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setDeliveryType(m.id)}
                    className={choice(deliveryType === m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {deliveryType === 'domicilio' && (
            <div className="space-y-3">
              {zonas.length > 0 && (
                <div>
                  <label htmlFor="co-zone" className={labelCls}>
                    {t('ck_zone')}
                  </label>
                  <select
                    id="co-zone"
                    value={zone?.id || ''}
                    onChange={(e) => setZoneId(e.target.value)}
                    className={inputCls}
                  >
                    {zonas.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.nombre} — {formatCOP(z.precio)}
                        {z.pedidoMinimo > 0
                          ? ` (${t('ck_min')} ${formatCOP(z.pedidoMinimo)})`
                          : ''}
                      </option>
                    ))}
                  </select>
                  {belowMin && (
                    <p className="mt-1.5 text-[12px] font-bold text-rose-500">
                      {t('ck_minMissing', {
                        amount: formatCOP(minimum - subtotal),
                        min: formatCOP(minimum),
                      })}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="co-address" className={labelCls}>
                  {t('ck_address')} *
                </label>
                <input
                  id="co-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t('ck_address_ph')}
                  className={inputCls}
                />
              </div>
            </div>
          )}

          {deliveryType === 'mesa' && (
            <div>
              <label htmlFor="co-table" className={labelCls}>
                {t('ck_tableNo')}
              </label>
              <input
                id="co-table"
                type="text"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder={t('ck_tablePh')}
                className={inputCls}
              />
            </div>
          )}

          {/* Fecha / Hora sugerida opcional (barberías, uñas, tortas, lavaderos, citas) */}
          {cliente?.habilitarFechaHoraSugerida && (
            <div>
              <label htmlFor="co-datetime" className={labelCls}>
                {t('ck_suggestedTime')}
              </label>
              <input
                id="co-datetime"
                type="text"
                maxLength={80}
                value={suggestedDateTime}
                onChange={(e) => setSuggestedDateTime(e.target.value)}
                placeholder={t('ck_suggestedTimePh')}
                className={inputCls}
              />
            </div>
          )}

          {(acceptsTransfer || acceptsCash) && (
            <div className="space-y-2.5">
              <span className={labelCls}>{t('ck_pay')}</span>
              {acceptsTransfer && acceptsCash && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('transferencia')}
                    className={choice(paymentMethod === 'transferencia')}
                  >
                    {t('ck_transfer')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('efectivo')}
                    className={choice(paymentMethod === 'efectivo')}
                  >
                    {t('ck_cash')}
                  </button>
                </div>
              )}

              {paymentMethod === 'transferencia' && acceptsTransfer && llave && (
                <div className="p-3.5 r-card border-2 border-brand bg-brand-soft space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-brand">
                        {cliente.pagos?.etiquetaLlave || 'Bre-B / Nequi'}
                      </p>
                      <p className="price-text text-[17px] font-extrabold select-all break-all">
                        {llave}
                      </p>
                      {cliente.pagos?.titularCuenta && (
                        <p className="text-[12px] theme-text-muted">
                          {t('ck_holder')}: {cliente.pagos.titularCuenta}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => copy(llave, setCopiedKey)}
                      className="h-11 px-3 r-card bg-brand text-[13px] font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedKey ? t('ck_keyCopied') : t('ck_copyKey')}</span>
                    </button>
                  </div>
                  <p className="text-[12px] font-bold">{t('ck_proof')}</p>
                </div>
              )}

              {paymentMethod === 'efectivo' && acceptsCash && (
                <div>
                  <label htmlFor="co-cash" className={labelCls}>
                    {t('ck_cashQ')}
                  </label>
                  <input
                    id="co-cash"
                    type="text"
                    value={cashAmount}
                    onChange={(e) => setCashAmount(e.target.value)}
                    placeholder={t('ck_cashPh')}
                    className={inputCls}
                  />
                </div>
              )}
            </div>
          )}

          <div>
            <label htmlFor="co-notes" className={labelCls}>
              {t('ck_notes')}
            </label>
            <textarea
              id="co-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('ck_notesPh')}
              className="w-full px-3.5 py-2 r-card text-[16px] theme-muted border theme-border focus:outline-none focus:border-brand resize-none"
            />
          </div>

          {error && (
            <div className="p-3 r-card border theme-alert-error text-[13px] font-bold">
              {error}
            </div>
          )}
        </form>

        <div className="px-4 py-3 border-t theme-border theme-muted space-y-2">
          <div className="text-[13px] space-y-0.5">
            <div className="flex justify-between">
              <span className="theme-text-muted">{t('ck_subtotal')}</span>
              <span className="font-bold tabular-nums">{formatCOP(subtotal)}</span>
            </div>
            {deliveryType === 'domicilio' && (
              <div className="flex justify-between">
                <span className="theme-text-muted">{t('ck_fee')}</span>
                <span className="font-bold tabular-nums">{formatCOP(fee)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-1 border-t theme-border">
              <span className="text-[15px] font-extrabold">{t('ck_total')}</span>
              <span className="price-text text-[19px] font-extrabold tabular-nums">
                {formatCOP(total)} COP
              </span>
            </div>
          </div>

          <button
            type="submit"
            form="checkout-form"
            disabled={busy || belowMin}
            className="w-full h-12 r-card text-[15px] font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed transition"
          >
            {busy ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{t('ck_verifying')}</span>
              </>
            ) : (
              <>
                <MessageCircle className="w-5 h-5" />
                <span>{whatsappBtnText}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => copy(order.text, setCopiedText)}
            className="w-full h-11 r-card theme-card border theme-border text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {copiedText ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedText ? t('ck_textCopied') : t('ck_copyText')}</span>
          </button>

          <p className="text-[11px] text-center theme-text-muted leading-snug">
            {t('ck_privacy')}
          </p>
        </div>
      </div>
    </div>
  );
}
