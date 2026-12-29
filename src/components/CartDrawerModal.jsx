import React, { useEffect, useRef, useState } from 'react';
import {
  Bike,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { buildWhatsAppOrderUrl, formatCOP } from '../utils/formatters';

const CUSTOMER_PREFS_KEY = 'cartaqr_2027_customer_prefs';

function loadSavedCustomerPrefs() {
  if (typeof window === 'undefined') {
    return { customerName: '', modality: 'domicilio', address: '' };
  }
  try {
    const raw = window.localStorage.getItem(CUSTOMER_PREFS_KEY);
    if (!raw) return { customerName: '', modality: 'domicilio', address: '' };
    const parsed = JSON.parse(raw);
    return {
      customerName: parsed.customerName || '',
      modality: ['domicilio', 'recoger', 'mesa'].includes(parsed.modality)
        ? parsed.modality
        : 'domicilio',
      address: parsed.address || '',
    };
  } catch {
    return { customerName: '', modality: 'domicilio', address: '' };
  }
}

const MODALITY_OPTIONS = [
  { id: 'domicilio', label: 'Domicilio', icon: Bike },
  { id: 'recoger', label: 'Recoger en tienda', icon: Store },
  { id: 'mesa', label: 'Mesa', icon: Utensils },
];

export function CartDrawerModal({
  isOpen,
  onClose,
  cliente,
  items,
  totalItems,
  totalPrice,
  onAdd,
  onDecrement,
  onRemove,
  onClearCart,
}) {
  const initialPrefs = loadSavedCustomerPrefs();
  const [customerName, setCustomerName] = useState(initialPrefs.customerName);
  const [modality, setModality] = useState(initialPrefs.modality);
  const [address, setAddress] = useState(initialPrefs.address);
  const [tableNumber, setTableNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [nameError, setNameError] = useState(false);

  const nameInputRef = useRef(null);

  // Bloquear scroll de fondo y cerrar con Escape
  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Guardar preferencias básicas del comprador para futuras compras
  useEffect(() => {
    try {
      window.localStorage.setItem(
        CUSTOMER_PREFS_KEY,
        JSON.stringify({ customerName, modality, address })
      );
    } catch {
      // Ignorar errores de cuota
    }
  }, [customerName, modality, address]);

  // Cerrar automáticamente si el carrito queda vacío mientras el drawer está abierto
  useEffect(() => {
    if (isOpen && items.length === 0) {
      onClose();
    }
  }, [isOpen, items.length, onClose]);

  if (!isOpen) return null;

  const handleSendWhatsApp = (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!customerName.trim()) {
      setNameError(true);
      nameInputRef.current?.focus();
      return;
    }

    setNameError(false);
    const whatsappUrl = buildWhatsAppOrderUrl({
      cliente,
      items,
      customerName,
      modality,
      address,
      tableNumber,
      notes,
    });

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Backdrop con blur */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Contenedor Drawer / Modal */}
      <div className="relative z-10 w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Indicador superior móvil */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-11 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Cabecera */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-brand-soft flex items-center justify-center text-brand shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="cart-drawer-title"
                className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate"
              >
                Tu pedido ({totalItems})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {cliente.nombre}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClearCart}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
            >
              Vaciar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              aria-label="Cerrar resumen del pedido"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Cuerpo desplazable: Ítems + Formulario */}
        <form
          id="whatsapp-order-form"
          onSubmit={handleSendWhatsApp}
          className="flex-1 overflow-y-auto px-5 py-4 space-y-5"
        >
          {/* Lista de productos seleccionados */}
          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/75 dark:border-slate-800"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug truncate">
                    {item.nombre}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {formatCOP(item.precio)} c/u ·{' '}
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {formatCOP(item.precio * item.qty)}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => onDecrement(item.id)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                      aria-label={`Restar uno de ${item.nombre}`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="min-w-6 text-center text-xs font-extrabold text-slate-900 dark:text-white tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAdd(item)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center bg-brand transition cursor-pointer"
                      aria-label={`Sumar uno de ${item.nombre}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
                    aria-label={`Eliminar ${item.nombre} del pedido`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Datos de entrega */}
          <div className="space-y-3.5 pt-1">
            <div>
              <label
                htmlFor="customer-name"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Tu nombre *
              </label>
              <input
                ref={nameInputRef}
                id="customer-name"
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (nameError && e.target.value.trim()) setNameError(false);
                }}
                placeholder="Ej. Camila Restrepo"
                className={`w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder:text-slate-400 border transition focus:outline-none focus:ring-2 ${
                  nameError
                    ? 'border-rose-500 focus:ring-rose-500/30'
                    : 'border-slate-200 dark:border-slate-700 focus:ring-[var(--brand-primary)]/35 focus:border-[var(--brand-primary)]'
                }`}
              />
              {nameError && (
                <p className="mt-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  Escribe tu nombre para enviar el pedido por WhatsApp.
                </p>
              )}
            </div>

            {/* Selección de modalidad */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Modalidad del pedido
              </span>
              <div className="grid grid-cols-3 gap-2">
                {MODALITY_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = modality === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setModality(opt.id)}
                      className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl text-xs font-bold border text-center transition cursor-pointer ${
                        selected
                          ? 'bg-brand border-transparent shadow-brand'
                          : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-soft'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="leading-tight">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Campo contextual según modalidad */}
            {modality === 'domicilio' && (
              <div>
                <label
                  htmlFor="customer-address"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Dirección de entrega (opcional)
                </label>
                <input
                  id="customer-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej. Calle 10 # 43E-35, Apto 502 · El Poblado"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/35 focus:border-[var(--brand-primary)] transition"
                />
              </div>
            )}

            {modality === 'mesa' && (
              <div>
                <label
                  htmlFor="customer-table"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Número de mesa (opcional)
                </label>
                <input
                  id="customer-table"
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Ej. Mesa 5 - Terraza"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/35 focus:border-[var(--brand-primary)] transition"
                />
              </div>
            )}

            {/* Notas opcionales */}
            <div>
              <label
                htmlFor="customer-notes"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Notas o instrucciones opcionales
              </label>
              <textarea
                id="customer-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Sin cebolla, salsas aparte, pago por transferencia Nequi..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm font-medium bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white placeholder:text-slate-400 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/35 focus:border-[var(--brand-primary)] transition resize-none"
              />
            </div>
          </div>
        </form>

        {/* Pie fijo con total y CTA de WhatsApp */}
        <div className="px-5 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/95 space-y-3">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                Total a pagar
              </span>
              {modality === 'domicilio' && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  * Domicilio se confirma por WhatsApp
                </p>
              )}
            </div>
            <span className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
              {formatCOP(totalPrice)}{' '}
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {cliente.moneda || 'COP'}
              </span>
            </span>
          </div>

          <button
            type="submit"
            form="whatsapp-order-form"
            className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-2xl text-sm sm:text-base font-extrabold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] shadow-lg shadow-emerald-600/25 transition cursor-pointer"
          >
            <MessageCircle className="w-5 h-5 fill-white/15" />
            <span>Enviar pedido por WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}
