const copFormatter = new Intl.NumberFormat('es-CO', {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export function formatCOP(value) {
  const num = Number(value);
  const safe = Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
  return `$${copFormatter.format(safe)}`;
}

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

export function normalizeSearch(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function normalizeWhatsappCO(rawPhone) {
  const digits = String(rawPhone || '').replace(/[^\d]/g, '');
  if (digits.length === 10 && digits.startsWith('3')) {
    return `57${digits}`;
  }
  return digits;
}

export function formatUpdatedAtCO(isoString, locale = 'es-CO') {
  if (!isoString) return locale.startsWith('en') ? 'Recently updated' : 'Actualizado recientemente';
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
      return locale.startsWith('en') ? 'Recently updated' : 'Actualizado recientemente';
    }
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
    return locale.startsWith('en') ? 'Recently updated' : 'Actualizado recientemente';
  }
}

export function getColombiaStatus(cliente) {
  const paused = Boolean(cliente?.pedidosPausados ?? cliente?.pausarPedidosHoy);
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

export function detectInAppBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Instagram|BytedanceWebview|musical_ly|TikTok|FBAN|FBAV/i.test(ua);
}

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
  const contrast = lum > 0.56 ? '#111111' : '#ffffff';

  const root = document.documentElement;
  root.style.setProperty('--brand-primary', `#${valid.toUpperCase()}`);
  root.style.setProperty('--brand-primary-rgb', `${r} ${g} ${b}`);
  root.style.setProperty('--brand-contrast', contrast);
}

/**
 * Normaliza defensivamente cualquier `config_json` con valores por defecto seguros
 * para evitar errores en primera carga o tiendas creadas con esquemas previos.
 */
export function withSafeClientDefaults(rawConfig, fallbackSlug = '') {
  const src = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};
  const slug = String(src.slug || fallbackSlug || '').trim().toLowerCase();
  const estilo = ['claro', 'urbano', 'editorial'].includes(src.estilo) ? src.estilo : 'claro';
  const layout = ['lista', 'tarjetas'].includes(src.layout) ? src.layout : 'tarjetas';

  const rawModo = String(src.modoOperacion || 'whatsapp').toLowerCase();
  const carritoActivo =
    src.carritoActivo !== undefined ? Boolean(src.carritoActivo) : rawModo !== 'solo_carta';

  const pedidosPausados = Boolean(src.pedidosPausados ?? src.pausarPedidosHoy ?? false);

  const productos = Array.isArray(src.productos)
    ? src.productos
        .filter((p) => p && typeof p === 'object' && String(p.nombre || '').trim())
        .map((p, idx) => ({
          id: String(p.id || `${slug || 'item'}-p-${idx + 1}`),
          categoria: String(p.categoria || 'Menú Principal').trim() || 'Menú Principal',
          nombre: String(p.nombre || '').trim(),
          descripcion: String(p.descripcion || '').trim(),
          precio: parseCleanCOP(p.precio),
          imagen_url: String(p.imagen_url || '').trim(),
          disponible: p.disponible !== undefined ? Boolean(p.disponible) : true,
          destacado: Boolean(p.destacado),
          gruposOpciones: Array.isArray(p.gruposOpciones)
            ? p.gruposOpciones
                .filter((g) => g && typeof g === 'object' && String(g.nombre || '').trim())
                .map((g) => {
                  const opciones = Array.isArray(g.opciones)
                    ? g.opciones
                        .filter((o) => o && String(o.nombre || '').trim())
                        .map((o) => ({
                          nombre: String(o.nombre).trim(),
                          precio: parseCleanCOP(o.precio),
                        }))
                    : [];
                  const obligatorio = Boolean(g.obligatorio);
                  const min = obligatorio ? Math.max(1, Number(g.min) || 1) : Math.max(0, Number(g.min) || 0);
                  const max = Math.max(min, Number(g.max) || 1);
                  return {
                    nombre: String(g.nombre).trim(),
                    obligatorio,
                    min,
                    max,
                    opciones,
                  };
                })
                .filter((g) => g.opciones.length > 0)
            : [],
        }))
    : [];

  const zonasDomicilio = Array.isArray(src.zonasDomicilio)
    ? src.zonasDomicilio
        .filter((z) => z && String(z.nombre || '').trim())
        .map((z, idx) => ({
          id: String(z.id || `zona-${idx + 1}`),
          nombre: String(z.nombre).trim(),
          precio: parseCleanCOP(z.precio),
          pedidoMinimo: parseCleanCOP(z.pedidoMinimo),
        }))
    : [];

  const pagosSrc = src.pagos && typeof src.pagos === 'object' ? src.pagos : {};

  return {
    slug,
    nombre: String(src.nombre || slug || 'Catálogo Digital').trim(),
    subtitulo: String(src.subtitulo || '').trim(),
    whatsapp: normalizeWhatsappCO(src.whatsapp || ''),
    ciudad: String(src.ciudad || '').trim(),
    direccionFisica: String(src.direccionFisica || '').trim(),
    horarioTexto: String(src.horarioTexto || src.horario || '').trim(),
    horaApertura: String(src.horaApertura || '').trim(),
    horaCierre: String(src.horaCierre || '').trim(),
    pedidosPausados,
    pausarPedidosHoy: pedidosPausados,
    mensajePausa: String(src.mensajePausa || '').trim(),
    layout,
    estilo,
    temaPorDefecto:
      src.temaPorDefecto === 'oscuro' || (src.temaPorDefecto === undefined && estilo === 'urbano')
        ? 'oscuro'
        : 'claro',
    permitirCambioTema:
      src.permitirCambioTema !== undefined ? Boolean(src.permitirCambioTema) : true,
    bilingue:
      src.bilingue !== undefined ? Boolean(src.bilingue) : true,
    mostrarBuscador: src.mostrarBuscador !== undefined ? Boolean(src.mostrarBuscador) : true,
    colorPrimario: /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(src.colorPrimario || '').trim())
      ? String(src.colorPrimario).trim().toUpperCase()
      : '#EA580C',
    logoUrl: String(src.logoUrl || '').trim(),
    bannerUrl: String(src.bannerUrl || '').trim(),
    carritoActivo,
    modoOperacion: carritoActivo ? 'whatsapp' : 'solo_carta',
    habilitarDomicilio:
      src.habilitarDomicilio !== undefined ? Boolean(src.habilitarDomicilio) : true,
    habilitarRecoger:
      src.habilitarRecoger !== undefined ? Boolean(src.habilitarRecoger) : true,
    habilitarEnLocal:
      src.habilitarEnLocal !== undefined ? Boolean(src.habilitarEnLocal) : true,
    habilitarFechaHoraSugerida: Boolean(src.habilitarFechaHoraSugerida),
    textoBotonWhatsapp: String(src.textoBotonWhatsapp || '').trim(),
    tituloCartaPdf: String(src.tituloCartaPdf || '').trim(),
    moneda: 'COP',
    pagos: {
      aceptaEfectivo: pagosSrc.aceptaEfectivo !== undefined ? Boolean(pagosSrc.aceptaEfectivo) : true,
      aceptaTransferencia:
        pagosSrc.aceptaTransferencia !== undefined ? Boolean(pagosSrc.aceptaTransferencia) : true,
      llaveBreB: String(pagosSrc.llaveBreB || '').trim(),
      etiquetaLlave:
        String(pagosSrc.etiquetaLlave || 'Llave Bre-B / Nequi / Daviplata').trim() ||
        'Llave Bre-B / Nequi / Daviplata',
      titularCuenta: String(pagosSrc.titularCuenta || '').trim(),
    },
    zonasDomicilio,
    productos,
  };
}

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

  if (segments[0] === 'master') {
    return { view: 'master', slug: '', productId: '' };
  }
  if (segments[0] === 'ingresar') {
    return { view: 'ingresar', slug: '', productId: '' };
  }
  if (segments[0] === 'privacidad') {
    return { view: 'privacidad', slug: '', productId: '' };
  }
  if (segments[0] === 'terminos') {
    return { view: 'terminos', slug: '', productId: '' };
  }

  if (segments.length === 0) {
    const legacySlug = (params.get('c') || '').trim().toLowerCase();
    if (!legacySlug) {
      return { view: 'landing', slug: '', productId: '' };
    }
    if (params.get('admin') === '1') return { view: 'admin', slug: legacySlug, productId: '' };
    if (params.get('qr') === '1') return { view: 'qr', slug: legacySlug, productId: '' };
    if (params.get('carta') === '1') return { view: 'carta', slug: legacySlug, productId: '' };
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
 * Formatea la comanda final de WhatsApp tipo ticket de cocina / mostrador.
 */
export function buildColombianOrderMessage({
  cliente,
  lines,
  customerName,
  deliveryType, // 'domicilio' | 'recoger' | 'mesa' | 'solicitud'
  selectedZone,
  address,
  tableNumber,
  suggestedDateTime,
  paymentMethod, // 'transferencia' | 'efectivo'
  cashAmount,
  notes,
}) {
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
  const deliveryCost =
    deliveryType === 'domicilio' && selectedZone ? Number(selectedZone.precio) || 0 : 0;
  const grandTotal = subtotal + deliveryCost;

  const headerMap = {
    domicilio: 'DOMICILIO',
    recoger: 'RECOGER EN LOCAL',
    mesa: 'EN LOCAL / MESA',
    solicitud: 'SOLICITUD',
  };
  const headerMode = headerMap[deliveryType] || 'SOLICITUD';

  const out = [
    `*${headerMode}*`,
    `${cliente.nombre}`,
    '------------------------------',
    `Cliente: ${(customerName || '').trim()}`,
  ];

  if (deliveryType === 'domicilio') {
    if (selectedZone) {
      out.push(`Zona: ${selectedZone.nombre} (${formatCOP(deliveryCost)})`);
    }
    if ((address || '').trim()) {
      out.push(`Dirección: ${address.trim()}`);
    }
  } else if (deliveryType === 'mesa' && (tableNumber || '').trim()) {
    out.push(`Mesa / Ubicación: ${tableNumber.trim()}`);
  }

  if ((suggestedDateTime || '').trim()) {
    out.push(`Fecha/Hora sugerida: ${suggestedDateTime.trim()}`);
  }

  out.push('------------------------------');

  lines.forEach((line) => {
    const lineTotal = line.unitPrice * line.qty;
    out.push(`*${line.qty}x ${line.nombre}* — ${formatCOP(lineTotal)}`);
    if (Array.isArray(line.selectedOptions) && line.selectedOptions.length > 0) {
      line.selectedOptions.forEach((opt) => {
        const extra = opt.precio > 0 ? ` (+${formatCOP(opt.precio)})` : '';
        out.push(`  • ${opt.grupo}: ${opt.nombre}${extra}`);
      });
    }
    if ((line.itemNote || '').trim()) {
      out.push(`  • Nota: ${line.itemNote.trim()}`);
    }
  });

  if ((notes || '').trim()) {
    out.push('------------------------------');
    out.push(`Observaciones: ${notes.trim()}`);
  }

  out.push('------------------------------');
  out.push(`Subtotal: ${formatCOP(subtotal)}`);
  if (deliveryType === 'domicilio') {
    out.push(`Domicilio: ${formatCOP(deliveryCost)}`);
  }
  out.push(`*TOTAL: ${formatCOP(grandTotal)} COP*`);

  if (paymentMethod === 'transferencia') {
    const etiqueta = cliente.pagos?.etiquetaLlave || 'Bre-B / Nequi';
    out.push(`Pago: ${etiqueta} (envío comprobante en el chat)`);
  } else if (paymentMethod === 'efectivo') {
    const cambioTxt = (cashAmount || '').trim()
      ? ` — paga con ${cashAmount.trim()}`
      : '';
    out.push(`Pago: Efectivo${cambioTxt}`);
  }

  const text = out.join('\n');
  const phone = normalizeWhatsappCO(cliente.whatsapp);
  const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

  return { text, waUrl, subtotal, deliveryCost, grandTotal };
}
