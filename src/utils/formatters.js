const copNumberFormatter = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

/**
 * Formatea un valor numérico en pesos colombianos: $18.500
 */
export function formatCOP(value) {
  const numeric = Number(value);
  const safeValue = Number.isFinite(numeric) ? Math.max(0, Math.round(numeric)) : 0;
  return `$${copNumberFormatter.format(safeValue)}`;
}

/**
 * Parsea precios escritos en Google Sheets como número o texto:
 * Ej: 18500, "18.500", "$18.500", "$ 18,500", "18500.00" -> 18500
 */
export function parsePriceCOP(rawValue) {
  if (typeof rawValue === 'number') {
    return Number.isFinite(rawValue) ? Math.max(0, Math.round(rawValue)) : 0;
  }
  if (rawValue == null) return 0;

  let str = String(rawValue)
    .trim()
    .replace(/COP/gi, '')
    .replace(/\$/g, '')
    .replace(/\s+/g, '');

  if (!str) return 0;

  // Si termina en decimales explícitos tipo ,00 o .00 (2 dígitos finales)
  if (/[.,]\d{2}$/.test(str)) {
    str = str.slice(0, -3);
  }

  // Elimina separadores de miles (puntos o comas) y cualquier carácter no numérico
  const digitsOnly = str.replace(/[^\d-]/g, '');
  const parsed = Number.parseInt(digitsOnly, 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

/**
 * Convierte un color hexadecimal (#RRGGBB o #RGB) en componentes RGB y aplica
 * dinámicamente las variables CSS --brand-primary, --brand-primary-rgb y --brand-contrast.
 */
export function hexToRgb(hex) {
  const clean = String(hex || '#D97706').trim().replace('#', '');
  const expanded =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;

  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    return { r: 217, g: 119, b: 6, hex: '#D97706' };
  }

  const num = Number.parseInt(expanded, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
    hex: `#${expanded.toUpperCase()}`,
  };
}

export function applyBrandTheme(colorPrimario) {
  if (typeof document === 'undefined') return;
  const { r, g, b, hex } = hexToRgb(colorPrimario);

  // Luminancia relativa para garantizar alto contraste en botones primarios
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  const contrastColor = luminance > 0.58 ? '#0f172a' : '#ffffff';

  const root = document.documentElement;
  root.style.setProperty('--brand-primary', hex);
  root.style.setProperty('--brand-primary-rgb', `${r} ${g} ${b}`);
  root.style.setProperty('--brand-contrast', contrastColor);
}

/**
 * Construye la URL limpia del menú de un cliente (sin &qr=1)
 */
export function buildCleanClientUrl(slug) {
  if (typeof window === 'undefined') return `/?c=${encodeURIComponent(slug)}`;
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('c', slug);
  return url.toString();
}

/**
 * Construye la URL del póster QR imprimible (?c=<slug>&qr=1)
 */
export function buildQrPosterUrl(slug) {
  if (typeof window === 'undefined') return `/?c=${encodeURIComponent(slug)}&qr=1`;
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('c', slug);
  url.searchParams.set('qr', '1');
  return url.toString();
}

/**
 * Genera el enlace https://wa.me/<whatsapp>?text=<mensaje_codificado>
 * con resumen estructurado del pedido en pesos colombianos.
 */
export function buildWhatsAppOrderUrl({
  cliente,
  items,
  customerName,
  modality,
  address,
  tableNumber,
  notes,
}) {
  const cleanPhone = String(cliente?.whatsapp || '')
    .replace(/[^\d]/g, '');

  const modalityLabels = {
    domicilio: '🛵 Domicilio',
    recoger: '🛍️ Recoger en tienda',
    mesa: '🍽️ Consumo en mesa',
  };

  const totalAmount = items.reduce((acc, item) => acc + item.precio * item.qty, 0);
  const totalCount = items.reduce((acc, item) => acc + item.qty, 0);

  const lines = [
    `👋 ¡Hola *${cliente.nombre}*! Quiero realizar el siguiente pedido:`,
    '',
    `👤 *Cliente:* ${(customerName || '').trim() || 'Cliente CartaQR'}`,
    `📍 *Modalidad:* ${modalityLabels[modality] || modality}`,
  ];

  if (modality === 'domicilio' && (address || '').trim()) {
    lines.push(`🏠 *Dirección:* ${address.trim()}`);
  }

  if (modality === 'mesa' && (tableNumber || '').trim()) {
    lines.push(`🪑 *Mesa:* ${tableNumber.trim()}`);
  }

  lines.push('');
  lines.push(`🧾 *DETALLE DEL PEDIDO (${totalCount} ${totalCount === 1 ? 'ítem' : 'ítems'}):*`);

  items.forEach((item) => {
    const subtotal = item.precio * item.qty;
    lines.push(`• ${item.qty}x *${item.nombre}* (${formatCOP(item.precio)} c/u) = ${formatCOP(subtotal)}`);
  });

  if ((notes || '').trim()) {
    lines.push('');
    lines.push(`📝 *Notas:* ${notes.trim()}`);
  }

  lines.push('');
  lines.push(`💰 *TOTAL A PAGAR: ${formatCOP(totalAmount)} ${cliente.moneda || 'COP'}*`);
  lines.push('');
  lines.push('_Enviado desde CartaQR 2027_ ✨');

  const encodedMessage = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
}
