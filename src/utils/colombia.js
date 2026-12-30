const copFormatter = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

/**
 * Cumplimiento de precios Colombia: siempre precios completos en COP ($18.000), nunca abreviados (18K).
 */
export function formatCOP(value) {
  const num = Number(value);
  const safe = Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
  return `$${copFormatter.format(safe)}`;
}

/**
 * Limpia automáticamente '$', puntos, comas y espacios al escribir precios en celular.
 */
export function parseCleanCOP(raw) {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
  }
  let s = String(raw ?? '').trim();
  if (!s) return 0;
  if (/[.,]\d{2}$/.test(s)) {
    s = s.slice(0, -3);
  }
  const digits = s.replace(/[^\d]/g, '');
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

/**
 * Normalización tolerante a tildes y eñes para el buscador de productos.
 */
export function normalizeSearch(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Limpia el número de WhatsApp e inyecta automáticamente el indicativo 57 si son 10 dígitos móviles de Colombia.
 */
export function normalizeWhatsappCO(rawPhone) {
  const digits = String(rawPhone || '').replace(/[^\d]/g, '');
  if (digits.length === 10 && digits.startsWith('3')) {
    return `57${digits}`;
  }
  return digits;
}

/**
 * Formatea fecha ISO de última actualización (`updated_at`) en zona horaria `America/Bogota`.
 */
export function formatUpdatedAtCO(isoString, locale = 'es-CO') {
  if (!isoString) return 'Actualizado recientemente';
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'Actualizado recientemente';
    return new Intl.DateTimeFormat(locale, {
      timeZone: 'America/Bogota',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return 'Actualizado recientemente';
  }
}

/**
 * Evalúa si el comercio está abierto ahora según la hora oficial de Colombia (`America/Bogota`)
 * y si tiene activado "Pausar pedidos hoy".
 */
export function getColombiaStatus(cliente) {
  const paused = Boolean(cliente?.pausarPedidosHoy);
  let bogotaNow = '';
  let isOpenBySchedule = true;

  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Bogota',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());

    const hh = Number(parts.find((p) => p.type === 'hour')?.value ?? 12);
    const mm = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    const nowMinutes = hh * 60 + mm;
    bogotaNow = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;

    const parseHm = (str) => {
      const m = /^(\d{1,2}):(\d{2})$/.exec(String(str || '').trim());
      if (!m) return null;
      return Number(m[1]) * 60 + Number(m[2]);
    };

    const openMin = parseHm(cliente?.horaApertura);
    const closeMin = parseHm(cliente?.horaCierre);

    if (openMin !== null && closeMin !== null) {
      if (closeMin >= openMin) {
        isOpenBySchedule = nowMinutes >= openMin && nowMinutes <= closeMin;
      } else {
        // Horario nocturno que cruza medianoche (ej. 18:00 a 02:00)
        isOpenBySchedule = nowMinutes >= openMin || nowMinutes <= closeMin;
      }
    }
  } catch {
    isOpenBySchedule = true;
  }

  return {
    isOpen: isOpenBySchedule && !paused,
    isOpenBySchedule,
    isPausedToday: paused,
    bogotaNow,
  };
}

/**
 * Detecta navegadores internos (WebViews) de Instagram, TikTok o Facebook.
 */
export function detectInAppBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Instagram|BytedanceWebview|musical_ly|TikTok|FBAN|FBAV/i.test(ua);
}

/**
 * Aplica variables CSS del color de marca con contraste AA garantizado.
 */
export function applyBrandColor(hexColor) {
  if (typeof document === 'undefined') return;
  const clean = String(hexColor || '#EA580C').trim().replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;

  const valid = /^[0-9a-fA-F]{6}$/.test(full) ? full : 'EA580C';
  const num = Number.parseInt(valid, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  const toLin = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  const contrast = lum > 0.56 ? '#0f172a' : '#ffffff';

  const root = document.documentElement;
  root.style.setProperty('--brand-primary', `#${valid.toUpperCase()}`);
  root.style.setProperty('--brand-primary-rgb', `${r} ${g} ${b}`);
  root.style.setProperty('--brand-contrast', contrast);
}

/**
 * Parsea la ruta actual soportando rutas limpias y parámetros legacy `?c=<slug>`.
 */
export function parseAppRoute() {
  if (typeof window === 'undefined') {
    return { view: 'landing', slug: '', productId: '' };
  }

  const { pathname, search } = window.location;
  const params = new URLSearchParams(search);
  const productId = params.get('p') || '';

  const segments = pathname
    .split('/')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  // /master
  if (segments[0] === 'master') {
    return { view: 'master', slug: '', productId: '' };
  }

  // Compatibilidad con /?c=<slug>(&qr=1|&admin=1|&carta=1)
  if (segments.length === 0) {
    const legacySlug = (params.get('c') || '').trim().toLowerCase();
    if (!legacySlug) {
      return { view: 'landing', slug: '', productId: '' };
    }
    if (params.get('admin') === '1') {
      return { view: 'admin', slug: legacySlug, productId: '' };
    }
    if (params.get('qr') === '1') {
      return { view: 'qr', slug: legacySlug, productId: '' };
    }
    if (params.get('carta') === '1') {
      return { view: 'carta', slug: legacySlug, productId: '' };
    }
    return { view: 'catalog', slug: legacySlug, productId };
  }

  const slug = segments[0];
  const subview = segments[1] || '';

  if (subview === 'carta') return { view: 'carta', slug, productId: '' };
  if (subview === 'qr') return { view: 'qr', slug, productId: '' };
  if (subview === 'admin') return { view: 'admin', slug, productId: '' };

  return { view: 'catalog', slug, productId };
}

export function buildPublicCatalogUrl(slug) {
  if (typeof window === 'undefined') return `/${slug}`;
  return `${window.location.origin}/${encodeURIComponent(slug)}`;
}

/**
 * Construye el texto ordenado del pedido y la URL wa.me con indicativo 57 automático.
 */
export function buildColombianOrderMessage({
  cliente,
  lines,
  customerName,
  deliveryType, // 'domicilio' | 'recoger' | 'mesa'
  selectedZone,
  address,
  tableNumber,
  paymentMethod, // 'transferencia' | 'efectivo'
  cashAmount,
  notes,
}) {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
  const deliveryCost =
    deliveryType === 'domicilio' && selectedZone ? Number(selectedZone.precio) || 0 : 0;
  const grandTotal = subtotal + deliveryCost;

  const deliveryLabels = {
    domicilio: '🛵 Domicilio',
    recoger: '🛍️ Recoger en local ($0)',
    mesa: '🍽️ Pedido en mesa',
  };

  const out = [
    `Hola *${cliente.nombre}*, quiero continuar con este pedido:`,
    '',
    `👤 *Nombre:* ${(customerName || '').trim()}`,
    `📍 *Entrega:* ${deliveryLabels[deliveryType] || deliveryType}`,
  ];

  if (deliveryType === 'domicilio') {
    if (selectedZone) {
      out.push(`🗺️ *Zona:* ${selectedZone.nombre} (${formatCOP(deliveryCost)})`);
    }
    if ((address || '').trim()) {
      out.push(`🏠 *Dirección:* ${address.trim()}`);
    }
  } else if (deliveryType === 'mesa' && (tableNumber || '').trim()) {
    out.push(`🪑 *Mesa:* ${tableNumber.trim()}`);
  }

  out.push('');
  out.push('*DETALLE DEL PEDIDO:*');

  lines.forEach((line) => {
    const lineTotal = line.unitPrice * line.qty;
    out.push(`• ${line.qty}x *${line.nombre}* — ${formatCOP(lineTotal)}`);
    if (Array.isArray(line.selectedOptions) && line.selectedOptions.length > 0) {
      line.selectedOptions.forEach((opt) => {
        const extra = opt.precio > 0 ? ` (+${formatCOP(opt.precio)})` : '';
        out.push(`   ↳ ${opt.grupo}: ${opt.nombre}${extra}`);
      });
    }
  });

  if ((notes || '').trim()) {
    out.push('');
    out.push(`📝 *Notas:* ${notes.trim()}`);
  }

  out.push('');
  out.push(`Subtotal productos: ${formatCOP(subtotal)}`);
  if (deliveryType === 'domicilio') {
    out.push(`Domicilio (${selectedZone?.nombre || 'Por confirmar'}): ${formatCOP(deliveryCost)}`);
  }
  out.push(`💰 *TOTAL ESTIMADO: ${formatCOP(grandTotal)} COP*`);

  out.push('');
  if (paymentMethod === 'transferencia') {
    const etiqueta = cliente.pagos?.etiquetaLlave || 'Transferencia Bre-B / Nequi';
    out.push(`💳 *Pago:* ${etiqueta} (enviaré comprobante en este chat)`);
  } else {
    const cambioTxt = (cashAmount || '').trim()
      ? ` (pago con ${cashAmount.trim()})`
      : '';
    out.push(`💵 *Pago:* Efectivo${cambioTxt}`);
  }

  const text = out.join('\n');
  const phone = normalizeWhatsappCO(cliente.whatsapp);
  const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

  return { text, waUrl, subtotal, deliveryCost, grandTotal };
}
