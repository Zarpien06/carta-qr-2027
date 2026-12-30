const ES = {
  open: 'Abierto ahora', closed: 'Cerrado', paused: 'Pedidos en pausa',
  info: 'Info', search: 'Buscar', searchPh: 'Buscar plato, bebida o ingrediente...',
  all: 'Todos', featured: 'Destacados', featuredBadge: 'Destacado', soldOut: 'Agotado',
  add: 'Agregar', customize: 'Personalizar', noResults: 'No encontramos productos con esa búsqueda',
  seeAll: 'Ver toda la carta', viewOrder: 'Ver pedido', itemOne: 'ítem', itemMany: 'ítems',
  pausedTitle: 'Pedidos en pausa temporal hoy', withOptions: 'Con opciones',
  about: 'Sobre nosotros', hours: 'Horario', address: 'Dirección',
  maps: 'Cómo llegar en Google Maps', updated: 'Precios actualizados', pricesCop: 'Precios en pesos colombianos (COP)',
  close: 'Cerrar', cartaPdf: 'Carta PDF', qr: 'QR',
  toLight: 'Cambiar a modo claro', toDark: 'Cambiar a modo oscuro', switchLang: 'Cambiar idioma',
  basePrice: 'Precio base', pick1: 'Selecciona 1 opción', pickUpTo: 'Puedes elegir hasta {n}',
  ready: 'Listo', required: 'Obligatorio', optional: 'Opcional', included: 'Incluido',
  missing: 'Falta elegir: {list}', addFor: 'Agregar · {price}', copied: 'Copiado', link: 'Enlace',
  ck_title: 'Revisar pedido', ck_clear: 'Vaciar', ck_inapp: 'Estás en el navegador de Instagram/TikTok. Si WhatsApp no abre, usa "Copiar texto del pedido".',
  ck_updated: 'Actualizamos tu carrito con los precios vigentes:', ck_recheck: 'Revisa el nuevo total y vuelve a continuar.',
  ck_name: 'Tu nombre', ck_name_ph: 'Ej. Andrés Morales', ck_receive: '¿Cómo recibes tu pedido?',
  ck_delivery: 'Domicilio', ck_pickup: 'Recoger ($0)', ck_table: 'En mesa',
  ck_zone: 'Barrio / zona de domicilio', ck_min: 'mín.', ck_minMissing: 'Te faltan {amount} para el pedido mínimo de esta zona ({min}).',
  ck_address: 'Dirección exacta y referencia', ck_address_ph: 'Ej. Cra 13 # 85-24, Apto 402', ck_tableNo: 'Número de mesa',
  ck_pay: 'Método de pago', ck_transfer: 'Bre-B / Nequi / Transf.', ck_cash: 'Efectivo',
  ck_proof: 'Envía tu comprobante en el chat; el comercio verifica el ingreso en su app.',
  ck_copyKey: 'Copiar llave', ck_keyCopied: 'Copiada', ck_holder: 'Titular',
  ck_cashQ: '¿Con cuánto pagas? (opcional)', ck_cashPh: 'Ej. $50.000 o pago exacto',
  ck_notes: 'Notas (opcional)', ck_notesPh: 'Ej. Sin cebolla, timbrar en portería...',
  ck_subtotal: 'Subtotal', ck_fee: 'Domicilio', ck_total: 'Total estimado',
  ck_continue: 'Continuar pedido por WhatsApp', ck_verifying: 'Verificando precios vigentes...',
  ck_copyText: 'Copiar texto del pedido', ck_textCopied: 'Texto copiado',
  ck_privacy: 'Privacidad: no guardamos tus datos personales; el pedido viaja directo a tu chat de WhatsApp con el comercio.',
  ck_errName: 'Escribe tu nombre para identificar el pedido.', ck_errAddr: 'Escribe la dirección de entrega.',
  ck_errMin: 'El pedido mínimo para {zone} es {min}.', ck_errSusp: 'Este comercio pausó su atención temporalmente.',
  ck_each: 'c/u', ck_remove: 'Quitar',
};

const EN = {
  open: 'Open now', closed: 'Closed', paused: 'Orders paused',
  info: 'Info', search: 'Search', searchPh: 'Search dish, drink or ingredient...',
  all: 'All', featured: 'Featured', featuredBadge: 'Featured', soldOut: 'Sold out',
  add: 'Add', customize: 'Customize', noResults: 'No products match your search',
  seeAll: 'See full menu', viewOrder: 'View order', itemOne: 'item', itemMany: 'items',
  pausedTitle: 'Orders temporarily paused today', withOptions: 'Options available',
  about: 'About', hours: 'Hours', address: 'Address',
  maps: 'Open in Google Maps', updated: 'Prices updated', pricesCop: 'Prices in Colombian pesos (COP)',
  close: 'Close', cartaPdf: 'Menu PDF', qr: 'QR',
  toLight: 'Switch to light mode', toDark: 'Switch to dark mode', switchLang: 'Change language',
  basePrice: 'Base price', pick1: 'Choose 1 option', pickUpTo: 'Choose up to {n}',
  ready: 'Done', required: 'Required', optional: 'Optional', included: 'Included',
  missing: 'Still to choose: {list}', addFor: 'Add · {price}', copied: 'Copied', link: 'Link',
  ck_title: 'Review order', ck_clear: 'Clear', ck_inapp: 'You are in the Instagram/TikTok browser. If WhatsApp does not open, use "Copy order text".',
  ck_updated: 'We updated your cart with current prices:', ck_recheck: 'Check the new total and continue again.',
  ck_name: 'Your name', ck_name_ph: 'e.g. Andrew Morales', ck_receive: 'How do you want to receive it?',
  ck_delivery: 'Delivery', ck_pickup: 'Pickup ($0)', ck_table: 'Dine-in',
  ck_zone: 'Delivery zone', ck_min: 'min.', ck_minMissing: 'You need {amount} more to reach this zone\'s minimum ({min}).',
  ck_address: 'Exact address and landmark', ck_address_ph: 'e.g. Cra 13 # 85-24, Apt 402', ck_tableNo: 'Table number',
  ck_pay: 'Payment method', ck_transfer: 'Bre-B / Nequi / Transfer', ck_cash: 'Cash',
  ck_proof: 'Send your receipt in the chat; the store checks the deposit in its app.',
  ck_copyKey: 'Copy key', ck_keyCopied: 'Copied', ck_holder: 'Holder',
  ck_cashQ: 'How much will you pay with? (optional)', ck_cashPh: 'e.g. $50,000 or exact change',
  ck_notes: 'Notes (optional)', ck_notesPh: 'e.g. No onions, ring the doorbell...',
  ck_subtotal: 'Subtotal', ck_fee: 'Delivery', ck_total: 'Estimated total',
  ck_continue: 'Continue order on WhatsApp', ck_verifying: 'Checking current prices...',
  ck_copyText: 'Copy order text', ck_textCopied: 'Text copied',
  ck_privacy: 'Privacy: we do not store your personal data; the order goes straight to your WhatsApp chat with the store.',
  ck_errName: 'Enter your name so we can identify your order.', ck_errAddr: 'Enter the delivery address.',
  ck_errMin: 'Minimum order for {zone} is {min}.', ck_errSusp: 'This store has temporarily paused service.',
  ck_each: 'each', ck_remove: 'Remove',
};

const DICT = { es: ES, en: EN };

export function makeT(lang) {
  const table = DICT[lang] || ES;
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

const CATEGORY_EN = {
  Destacados: 'Featured',
  'Smash Burgers': 'Smash Burgers',
  'Pollo & Sandwiches': 'Chicken & Sandwiches',
  Acompañamientos: 'Sides',
  'Malteadas & Bebidas': 'Shakes & Drinks',
  Postres: 'Desserts',
  'Cafés de Especialidad': 'Specialty Coffee',
  'Bebidas Frías': 'Cold Drinks',
  'Desayunos & Brunch': 'Breakfast & Brunch',
  'Panadería & Repostería': 'Bakery & Pastry',
  Bebidas: 'Drinks',
  Entradas: 'Starters',
  'Platos Fuertes': 'Mains',
  Adicionales: 'Extras',
  'Menú Principal': 'Main Menu',
};

export function catLabel(lang, cat) {
  return lang === 'en' ? CATEGORY_EN[cat] || cat : cat;
}

export function pName(p, lang) {
  return lang === 'en' && p?.nombreEn ? p.nombreEn : p?.nombre || '';
}

export function pDesc(p, lang) {
  return lang === 'en' && p?.descripcionEn ? p.descripcionEn : p?.descripcion || '';
}
