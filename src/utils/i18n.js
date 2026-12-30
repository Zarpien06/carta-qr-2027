import { useEffect, useState } from 'react';

const GLOBAL_LANG_KEY = 'cartaqr_ui_lang';

const ES = {
  // General & Navegación
  open: 'Abierto ahora',
  closed: 'Cerrado',
  paused: 'Pedidos en pausa',
  search: 'Buscar',
  searchPh: 'Buscar producto, servicio o ingrediente...',
  all: 'Todos',
  featured: 'Destacados',
  featuredBadge: 'Destacado',
  soldOut: 'Agotado',
  add: 'Agregar',
  customize: 'Opciones',
  noResults: 'No encontramos coincidencias para tu búsqueda',
  seeAll: 'Ver todo el catálogo',
  viewOrder: 'Ver pedido',
  itemOne: 'ítem',
  itemMany: 'ítems',
  pausedTitle: 'Atención de pedidos en pausa temporal hoy',
  withOptions: 'Personalizable',
  hours: 'Horario',
  address: 'Dirección',
  maps: 'Ver en Google Maps',
  updated: 'Actualizado',
  pricesCop: 'Precios en pesos colombianos (COP)',
  close: 'Cerrar',
  back: 'Volver',
  backMenu: 'Volver al catálogo',
  backHome: 'Volver al inicio',
  retry: 'Reintentar carga',
  cartaPdf: 'Carta PDF',
  qr: 'Código QR',
  toLight: 'Cambiar a modo claro',
  toDark: 'Cambiar a modo oscuro',
  switchLang: 'Cambiar idioma',
  translating: 'Traduciendo...',
  privacyLink: 'Política de Privacidad',
  termsLink: 'Términos de Uso',
  ownerLoginLink: 'Ingresar',

  // Modal de producto
  basePrice: 'Precio base',
  pick1: 'Selecciona 1 opción',
  pickUpTo: 'Elige hasta {n} opciones',
  ready: 'Listo',
  required: 'Obligatorio',
  optional: 'Opcional',
  included: 'Incluido',
  itemNoteLabel: 'Nota para este producto (opcional)',
  itemNotePh: 'Ej. sin cebolla, poca salsa, término especial...',
  missing: 'Selecciona primero: {list}',
  addFor: 'Agregar · {price}',
  copied: 'Copiado',
  link: 'Enlace',

  // Checkout y carrito
  ck_title: 'Tu pedido',
  ck_clear: 'Vaciar',
  ck_inapp:
    'Estás en el navegador interno de Instagram/TikTok. Si WhatsApp no abre, usa "Copiar texto del pedido".',
  ck_updated: 'Actualizamos tu carrito con los precios y disponibilidad vigentes:',
  ck_recheck: 'Verifica el total actualizado y pulsa nuevamente para enviar.',
  ck_name: 'Tu nombre',
  ck_name_ph: 'Ej. Camila Restrepo',
  ck_receive: 'Modalidad',
  ck_delivery: 'Domicilio',
  ck_pickup: 'Recoger',
  ck_table: 'En local',
  ck_request: 'Solicitud',
  ck_zone: 'Barrio / zona de domicilio',
  ck_min: 'mín.',
  ck_minMissing: 'Faltan {amount} para el pedido mínimo de esta zona ({min}).',
  ck_address: 'Dirección exacta y referencia',
  ck_address_ph: 'Ej. Cra 13 # 85-24, Apto 402',
  ck_tableNo: 'Mesa o ubicación en el local',
  ck_tablePh: 'Ej. Mesa 4',
  ck_suggestedTime: 'Fecha u hora sugerida',
  ck_suggestedTimePh: 'Ej. Hoy 4:30 PM o Sábado 11:00 AM',
  ck_pay: 'Forma de pago',
  ck_transfer: 'Bre-B / Nequi / Transf.',
  ck_cash: 'Efectivo',
  ck_proof: 'Envía tu comprobante en el chat; el comercio verifica el ingreso en su app.',
  ck_copyKey: 'Copiar llave',
  ck_keyCopied: 'Copiada',
  ck_holder: 'Titular',
  ck_cashQ: '¿Con cuánto pagas? (opcional)',
  ck_cashPh: 'Ej. $50.000 o pago exacto',
  ck_notes: 'Observaciones generales (opcional)',
  ck_notesPh: 'Ej. Timbrar en recepción, factura...',
  ck_subtotal: 'Subtotal',
  ck_fee: 'Domicilio',
  ck_total: 'Total',
  ck_continue: 'Enviar pedido por WhatsApp',
  ck_verifying: 'Validando catálogo actual...',
  ck_copyText: 'Copiar texto del pedido',
  ck_textCopied: 'Pedido copiado',
  ck_privacy:
    'Habeas Data (Ley 1581): no almacenamos tus datos personales; el pedido se envía directo de tu navegador al WhatsApp del comercio.',
  ck_errName: 'Escribe tu nombre para continuar.',
  ck_errAddr: 'Escribe la dirección de entrega.',
  ck_errMin: 'El pedido mínimo para {zone} es {min}.',
  ck_errSusp: 'Este comercio pausó temporalmente la recepción de pedidos.',
  ck_each: 'c/u',
  ck_remove: 'Eliminar',
  ck_itemNotePrefix: 'Nota',

  // Landing (/)
  ld_tag: 'Para restaurantes, cafeterías, barberías y comercios en Colombia',
  ld_title:
    'Carta digital + carta física PDF sincronizada + pedidos por WhatsApp sin mensualidades',
  ld_sub:
    'Actualiza un precio desde tu celular en segundos y mantén sincronizados tu menú QR móvil, tu carta impresa para mesas y tus pedidos o citas por WhatsApp.',
  ld_seePrice: 'Ver plan',
  ld_ctaBurger: 'Ver demo restaurante',
  ld_ctaCafe: 'Ver demo cafetería',
  ld_b1_t: 'Carta impresa siempre sincronizada',
  ld_b1_d:
    'Cada cambio actualiza al instante una hoja PDF tamaño Carta lista para imprimir en 1 página, con o sin fotos y en ahorro de tinta.',
  ld_b2_t: 'Comandas claras en tu WhatsApp',
  ld_b2_d:
    'Recibe pedidos tipo ticket de cocina con opciones, notas por producto, tarifa de domicilio por barrio y copia de llave Bre-B o Nequi.',
  ld_b3_t: 'Sirve para 10 tipos de negocio',
  ld_b3_d:
    'Ideal para restaurantes, cafés, reposterías, barberías, salones, tiendas o servicios con solicitud de cita o modo solo lista de precios.',
  ld_demosTitle: 'Explora demostraciones reales en vivo',
  ld_demosSub:
    'Prueba cómo ven tus clientes el catálogo móvil, la carta física PDF y el póster QR en distintos formatos.',
  ld_demo1_cat: 'Hamburguesería artesanal · Bogotá',
  ld_demo1_desc:
    'Catálogo visual con combos obligatorios, adiciones, nota por plato, tarifas de domicilio por barrio y llave Bre-B.',
  ld_demo2_cat: 'Cafetería y panadería · Medellín',
  ld_demo2_desc:
    'Formato lista ágil estilo editorial con opciones de leche, adiciones de desayuno y traducción automática español / inglés.',
  ld_btnMenu: 'Ver menú',
  ld_btnPdf: 'Carta PDF',
  ld_btnQr: 'QR',
  ld_planBadge: 'Plan Único Anual',
  ld_planHeading: 'Tu menú digital e impreso siempre al día',
  ld_planSub: '12 meses incluidos · Sin mensualidades ni comisiones por venta',
  ld_planPeriod: 'Pago único anual',
  ld_f1: 'Catálogo digital personalizado con tu logo, colores, modo claro y modo oscuro',
  ld_f2: 'Carta física en PDF sincronizada (modo compacto 1 hoja, fotos opcionales y ahorro de tinta)',
  ld_f3: 'Generador de código QR en 3 formatos (solo sticker QR, compacto de mesa y con datos)',
  ld_f4: 'Panel sencillo desde PC o celular para editar precios, orden de platos y agotados en un toque',
  ld_f5: 'Pedidos o citas por WhatsApp con zonas de domicilio, llave Bre-B / Nequi y traducción automática ES/EN',
  ld_planCta: 'Probar demostración en vivo',

  // Ingresar (/ingresar)
  lg_title: 'Acceso para comercios',
  lg_sub: 'Ingresa el identificador de tu negocio y tu clave de acceso para administrar tu catálogo.',
  lg_pinPh: 'Ingresa tu clave',
  lg_slugLabel: 'Identificador del negocio',
  lg_slugPh: 'ej. mi-restaurante',
  lg_pinLabel: 'Clave de acceso',
  lg_submit: 'Entrar a mi panel',
  lg_loading: 'Verificando acceso...',
  lg_errMissing: 'Ingresa el identificador de tu negocio y tu clave de acceso.',

  // Carta Física PDF (/<slug>/carta)
  pr_defaultTitle: 'Carta de Menú',
  pr_color: 'Color',
  pr_bw: 'B/N Tinta',
  pr_compact: 'Compacto (1 hoja)',
  pr_standard: 'Estándar (2 col)',
  pr_noPhotos: 'Sin fotos',
  pr_withPhotos: 'Con fotos',
  pr_addonsOn: 'Adiciones: Sí',
  pr_addonsOff: 'Adiciones: No',
  pr_soldOutOn: 'Agotados: Sí',
  pr_soldOutOff: 'Agotados: No',
  pr_printBtn: 'Imprimir / Guardar PDF',
  pr_recommended: 'Recomendado',
  pr_soldOutToday: 'Agotado',
  pr_scanTitle: 'Escanea el código QR para ver el catálogo vivo o pedir por WhatsApp',
  pr_syncedOn: 'Sincronizado el',

  // Póster QR (/<slug>/qr)
  qr_fmtOnly: 'Solo QR',
  qr_fmtCompact: 'Compacto',
  qr_fmtDetails: 'Con datos',
  qr_scanShort: 'Escanea el menú',
  qr_copyUrl: 'Copiar URL',
  qr_downloadPng: 'Descargar PNG',
  qr_printPdf: 'Imprimir / PDF',
  qr_inappWarn:
    'Estás en el navegador interno de Instagram o TikTok. Para descargar el PNG o imprimir sin bloqueos, abre este enlace en Chrome o Safari.',

  // Legal (/privacidad y /terminos)
  leg_privTitle: 'Política de Privacidad y Tratamiento de Datos (Ley 1581 de 2012)',
  leg_termsTitle: 'Términos y Condiciones de Uso (Ley 1480 de 2011)',
};

const EN = {
  open: 'Open now',
  closed: 'Closed',
  paused: 'Orders paused',
  search: 'Search',
  searchPh: 'Search dish, service or ingredient...',
  all: 'All',
  featured: 'Featured',
  featuredBadge: 'Featured',
  soldOut: 'Sold out',
  add: 'Add',
  customize: 'Options',
  noResults: 'No items match your search',
  seeAll: 'View full catalog',
  viewOrder: 'View order',
  itemOne: 'item',
  itemMany: 'items',
  pausedTitle: 'Orders temporarily paused today',
  withOptions: 'Customizable',
  hours: 'Hours',
  address: 'Address',
  maps: 'Open in Google Maps',
  updated: 'Updated',
  pricesCop: 'Prices in Colombian pesos (COP)',
  close: 'Close',
  back: 'Back',
  backMenu: 'Back to menu',
  backHome: 'Back to home',
  retry: 'Retry loading',
  cartaPdf: 'Menu PDF',
  qr: 'QR Code',
  toLight: 'Switch to light mode',
  toDark: 'Switch to dark mode',
  switchLang: 'Switch language',
  translating: 'Translating...',
  privacyLink: 'Privacy Policy',
  termsLink: 'Terms of Use',
  ownerLoginLink: 'Sign in',

  basePrice: 'Base price',
  pick1: 'Select 1 option',
  pickUpTo: 'Select up to {n} options',
  ready: 'Done',
  required: 'Required',
  optional: 'Optional',
  included: 'Included',
  itemNoteLabel: 'Note for this item (optional)',
  itemNotePh: 'e.g. no onions, sauce on the side...',
  missing: 'Please select: {list}',
  addFor: 'Add · {price}',
  copied: 'Copied',
  link: 'Link',

  ck_title: 'Your order',
  ck_clear: 'Clear',
  ck_inapp:
    'You are using the Instagram/TikTok in-app browser. If WhatsApp does not open, tap "Copy order text".',
  ck_updated: 'We updated your cart with the latest prices and availability:',
  ck_recheck: 'Review the updated total and tap again to continue.',
  ck_name: 'Your name',
  ck_name_ph: 'e.g. Camila Restrepo',
  ck_receive: 'Order type',
  ck_delivery: 'Delivery',
  ck_pickup: 'Pickup',
  ck_table: 'On-site',
  ck_request: 'Request',
  ck_zone: 'Neighborhood / delivery zone',
  ck_min: 'min.',
  ck_minMissing: 'Add {amount} more to reach this zone minimum ({min}).',
  ck_address: 'Exact address and landmark',
  ck_address_ph: 'e.g. Cra 13 # 85-24, Apt 402',
  ck_tableNo: 'Table or location',
  ck_tablePh: 'e.g. Table 4',
  ck_suggestedTime: 'Suggested date or time',
  ck_suggestedTimePh: 'e.g. Today 4:30 PM or Saturday 11:00 AM',
  ck_pay: 'Payment method',
  ck_transfer: 'Bre-B / Nequi / Transfer',
  ck_cash: 'Cash',
  ck_proof: 'Send your payment receipt in the chat; the merchant verifies it in their banking app.',
  ck_copyKey: 'Copy key',
  ck_keyCopied: 'Copied',
  ck_holder: 'Account holder',
  ck_cashQ: 'Paying cash with? (optional)',
  ck_cashPh: 'e.g. $50,000 or exact amount',
  ck_notes: 'General notes (optional)',
  ck_notesPh: 'e.g. Ring at front desk...',
  ck_subtotal: 'Subtotal',
  ck_fee: 'Delivery',
  ck_total: 'Total',
  ck_continue: 'Send order on WhatsApp',
  ck_verifying: 'Verifying live catalog...',
  ck_copyText: 'Copy order text',
  ck_textCopied: 'Order copied',
  ck_privacy:
    'Privacy (Law 1581): we do not store your personal data; your order goes directly from your browser to the merchant on WhatsApp.',
  ck_errName: 'Please enter your name.',
  ck_errAddr: 'Please enter your delivery address.',
  ck_errMin: 'Minimum order for {zone} is {min}.',
  ck_errSusp: 'This merchant has temporarily paused orders.',
  ck_each: 'ea',
  ck_remove: 'Remove',
  ck_itemNotePrefix: 'Note',

  ld_tag: 'Built for restaurants, cafés, barbershops and local businesses in Colombia',
  ld_title:
    'Digital menu + synced printable PDF menu + WhatsApp orders with no monthly fees',
  ld_sub:
    'Update a price from your phone in seconds and keep your mobile QR menu, printed table menu and WhatsApp orders or bookings in sync.',
  ld_seePrice: 'See pricing',
  ld_ctaBurger: 'View restaurant demo',
  ld_ctaCafe: 'View café demo',
  ld_b1_t: 'Printed menu always in sync',
  ld_b1_d:
    'Every edit updates a Letter-size PDF ready to print on 1 sheet, with optional photos and ink-saving black & white mode.',
  ld_b2_t: 'Kitchen-ticket WhatsApp orders',
  ld_b2_d:
    'Receive structured tickets with item options, per-dish notes, neighborhood delivery fees and one-tap Bre-B or Nequi key copy.',
  ld_b3_t: 'Fits 10+ business types',
  ld_b3_d:
    'Ready for restaurants, cafés, bakeries, barbershops, nail salons, stores or appointment services—or price-list-only mode.',
  ld_demosTitle: 'Explore live interactive demos',
  ld_demosSub:
    'See how customers experience the mobile catalog, printable PDF menu and 3-format QR poster.',
  ld_demo1_cat: 'Artisan burger shop · Bogotá',
  ld_demo1_desc:
    'Visual card layout with required combo choices, add-ons, per-item notes, Bogotá delivery zones and Bre-B payment key.',
  ld_demo2_cat: 'Specialty café & bakery · Medellín',
  ld_demo2_desc:
    'Compact editorial list layout with milk options, brunch add-ons and automatic Spanish / English translation.',
  ld_btnMenu: 'View menu',
  ld_btnPdf: 'Menu PDF',
  ld_btnQr: 'QR',
  ld_planBadge: 'Single Annual Plan',
  ld_planHeading: 'Your digital and printed menu, always up to date',
  ld_planSub: '12 months included · No monthly fees or per-order commissions',
  ld_planPeriod: 'One-time annual payment',
  ld_f1: 'Custom digital catalog with your logo, brand color, light mode and dark mode',
  ld_f2: 'Synced printable PDF menu (1-page compact mode, optional photos and ink-saver B&W)',
  ld_f3: 'QR poster generator in 3 formats (QR-only sticker, compact table sign and with contact info)',
  ld_f4: 'Responsive owner panel for desktop and mobile to edit prices, item order and sold-out status',
  ld_f5: 'WhatsApp orders or bookings with delivery zones, Bre-B / Nequi key and automatic ES/EN translation',
  ld_planCta: 'Try live demo',

  lg_title: 'Merchant sign in',
  lg_sub: 'Enter your store identifier and your access key to manage your catalog.',
  lg_pinPh: 'Enter your key',
  lg_slugLabel: 'Store identifier',
  lg_slugPh: 'e.g. my-restaurant',
  lg_pinLabel: 'Access key',
  lg_submit: 'Open my panel',
  lg_loading: 'Signing in...',
  lg_errMissing: 'Enter your store identifier and your access key.',

  pr_defaultTitle: 'Menu',
  pr_color: 'Color',
  pr_bw: 'B&W Ink Saver',
  pr_compact: 'Compact (1 page)',
  pr_standard: 'Standard (2 col)',
  pr_noPhotos: 'No photos',
  pr_withPhotos: 'With photos',
  pr_addonsOn: 'Add-ons: On',
  pr_addonsOff: 'Add-ons: Off',
  pr_soldOutOn: 'Sold out: On',
  pr_soldOutOff: 'Sold out: Off',
  pr_printBtn: 'Print / Save PDF',
  pr_recommended: 'Featured',
  pr_soldOutToday: 'Sold out',
  pr_scanTitle: 'Scan the QR code to view the live menu or order via WhatsApp',
  pr_syncedOn: 'Synced on',

  qr_fmtOnly: 'QR Only',
  qr_fmtCompact: 'Compact',
  qr_fmtDetails: 'With info',
  qr_scanShort: 'Scan the menu',
  qr_copyUrl: 'Copy URL',
  qr_downloadPng: 'Download PNG',
  qr_printPdf: 'Print / PDF',
  qr_inappWarn:
    'You are inside the Instagram or TikTok browser. To download the PNG or print properly, open this page in Chrome or Safari.',

  leg_privTitle: 'Privacy & Data Protection Policy (Colombian Law 1581 of 2012)',
  leg_termsTitle: 'Terms & Conditions of Use (Colombian Law 1480 of 2011)',
};

const DICT = { es: ES, en: EN };

export function makeT(lang) {
  const table = DICT[lang === 'en' ? 'en' : 'es'] || ES;
  return (key, vars) => {
    let s = table[key] ?? ES[key] ?? key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        s = s.split(`{${k}}`).join(String(vars[k]));
      });
    }
    return s;
  };
}

export function readStoredLang(scopeKey = GLOBAL_LANG_KEY) {
  if (typeof window === 'undefined') return 'es';
  try {
    const val =
      window.localStorage.getItem(scopeKey) || window.localStorage.getItem(GLOBAL_LANG_KEY);
    return val === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

export function writeStoredLang(nextLang, scopeKey = GLOBAL_LANG_KEY) {
  const clean = nextLang === 'en' ? 'en' : 'es';
  if (typeof window === 'undefined') return clean;
  try {
    window.localStorage.setItem(scopeKey, clean);
    window.localStorage.setItem(GLOBAL_LANG_KEY, clean);
  } catch {
    // Ignorar errores de cuota
  }
  return clean;
}

export function useUiLang(scopeKey = GLOBAL_LANG_KEY) {
  const [lang, setLang] = useState(() => readStoredLang(scopeKey));

  useEffect(() => {
    setLang(readStoredLang(scopeKey));
  }, [scopeKey]);

  const changeLang = (next) => {
    const clean = writeStoredLang(next, scopeKey);
    setLang(clean);
  };

  const toggleLang = () => changeLang(lang === 'es' ? 'en' : 'es');

  return { lang, setLang: changeLang, toggleLang, t: makeT(lang) };
}
