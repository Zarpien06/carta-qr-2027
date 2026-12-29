export const DEFAULT_CLIENTE_SLUG = 'demo-cafe';
export const DEFAULT_ADMIN_PIN = '2027';

/**
 * Catálogo semilla de respaldo para Cloudflare KV (`MENUS_KV`) y modo local.
 * Cada entrada se almacena en KV bajo la clave `client:<slug>`.
 */
export const SEED_CLIENTES = {
  'demo-cafe': {
    slug: 'demo-cafe',
    pinAdmin: '2027',
    nombre: 'Origen Café & Brunch',
    subtitulo: 'Café de especialidad colombiano, brunch artesanal y repostería recién horneada.',
    whatsapp: '573001234567',
    ciudad: 'Medellín, Colombia',
    horario: 'Lun a Dom · 7:30 AM – 8:30 PM',
    abierto: true,
    moneda: 'COP',
    colorPrimario: '#D97706',
    logoEmoji: '☕',
    logoUrl: '',
    productos: [
      {
        id: 'demo-cafe--latte-vainilla',
        categoria: 'Cafés Especiales',
        nombre: 'Latte Artesanal Vainilla',
        descripcion:
          'Espresso doble de origen Huila con leche cremosa vaporizada y extracto natural de vainilla.',
        precio: 11500,
        imagen_url:
          'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: true,
      },
      {
        id: 'demo-cafe--cold-brew-naranja',
        categoria: 'Cafés Especiales',
        nombre: 'Cold Brew Naranja & Panela',
        descripcion:
          'Infusión en frío por 18 horas con notas cítricas, hielo cristalino y toque de panela orgánica.',
        precio: 13000,
        imagen_url:
          'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: false,
      },
      {
        id: 'demo-cafe--tostada-aguacate',
        categoria: 'Brunch & Salados',
        nombre: 'Tostada de Aguacate & Huevo Poché',
        descripcion:
          'Pan masa madre tostado, aguacate Hass cremoso, huevo poché, tomates cherry confitados y semillas.',
        precio: 24500,
        imagen_url:
          'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: true,
      },
      {
        id: 'demo-cafe--sandwich-pastrami',
        categoria: 'Brunch & Salados',
        nombre: 'Sándwich Pastrami & Queso Paipa',
        descripcion:
          'Pastrami ahumado artesanal, queso Paipa fundido, cebolla caramelizada y mostaza antigua en ciabatta.',
        precio: 28900,
        imagen_url:
          'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: false,
      },
      {
        id: 'demo-cafe--croissant-almendras',
        categoria: 'Repostería',
        nombre: 'Croissant Francés de Almendras',
        descripcion:
          'Hojaldre 100% mantequilla relleno de crema frangipane artesanal y láminas tostadas de almendra.',
        precio: 12500,
        imagen_url:
          'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: true,
      },
      {
        id: 'demo-cafe--cheesecake-maracuya',
        categoria: 'Repostería',
        nombre: 'Cheesecake Cremoso de Maracuyá',
        descripcion:
          'Base crocante de galleta con crema suave de queso y reducción natural de maracuyá fresco.',
        precio: 15500,
        imagen_url: '',
        disponible: true,
        destacado: false,
      },
      {
        id: 'demo-cafe--roll-canela',
        categoria: 'Repostería',
        nombre: 'Roll de Canela Glaseado',
        descripcion:
          'Masa suave horneada al momento con canela Ceilán, nueces pecanas y frosting de queso crema.',
        precio: 11900,
        imagen_url:
          'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=600&q=80',
        disponible: false,
        destacado: false,
      },
      {
        id: 'demo-cafe--matcha-helado',
        categoria: 'Bebidas Frías',
        nombre: 'Matcha Ceremonial Helado',
        descripcion:
          'Té verde matcha japonés grado ceremonial batido al momento con leche de almendras o deslactosada.',
        precio: 14900,
        imagen_url:
          'https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: false,
      },
    ],
  },

  'smash-lab': {
    slug: 'smash-lab',
    pinAdmin: '2027',
    nombre: 'Smash Lab Burgers',
    subtitulo: 'Smash burgers 100% angus certificado, papas rústicas y malteadas artesanales.',
    whatsapp: '573109876543',
    ciudad: 'Bogotá, Colombia',
    horario: 'Mar a Dom · 12:00 PM – 11:00 PM',
    abierto: true,
    moneda: 'COP',
    colorPrimario: '#E11D48',
    logoEmoji: '🍔',
    logoUrl: '',
    productos: [
      {
        id: 'smash-lab--doble-truffle',
        categoria: 'Smash Burgers',
        nombre: 'Doble Truffle Smash',
        descripcion:
          'Doble carne smash 90g en costra dorada, doble cheddar americano, mayo de trufa negra y cebolla crispy en brioche.',
        precio: 32900,
        imagen_url:
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: true,
      },
      {
        id: 'smash-lab--oklahoma-bacon',
        categoria: 'Smash Burgers',
        nombre: 'Oklahoma Bacon Melt',
        descripcion:
          'Doble carne aplastada con cebolla blanca finamente laminada, tocineta ahumada crocante y salsa secreta Lab.',
        precio: 30500,
        imagen_url:
          'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: true,
      },
      {
        id: 'smash-lab--crispy-chicken',
        categoria: 'Smash Burgers',
        nombre: 'Crispy Chicken Hot Honey',
        descripcion:
          'Pechuga crujiente marinada 24h en buttermilk, pepinillos artesanales, coleslaw y miel picante.',
        precio: 27900,
        imagen_url:
          'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: false,
      },
      {
        id: 'smash-lab--papas-pulled-pork',
        categoria: 'Para Compartir',
        nombre: 'Papas Bravas con Pulled Pork',
        descripcion:
          'Papas rústicas con piel, cerdo desmechado ahumado 8 horas, queso cheddar fundido y jalapeños.',
        precio: 22900,
        imagen_url:
          'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: true,
      },
      {
        id: 'smash-lab--aros-panko',
        categoria: 'Para Compartir',
        nombre: 'Aros de Cebolla Panko',
        descripcion:
          'Aros extra crocantes en apanado japonés panko acompañados de dip BBQ bourbon.',
        precio: 15900,
        imagen_url: '',
        disponible: true,
        destacado: false,
      },
      {
        id: 'smash-lab--shake-oreo',
        categoria: 'Malteadas & Bebidas',
        nombre: 'Shake Oreo & Caramelo Salado',
        descripcion:
          'Helado artesanal de vainilla batido con galleta Oreo triturada, crema chantilly y caramelo salado.',
        precio: 16500,
        imagen_url:
          'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: false,
      },
      {
        id: 'smash-lab--limonada-cereza',
        categoria: 'Malteadas & Bebidas',
        nombre: 'Limonada de Cereza Natural',
        descripcion: 'Cerezas naturales maceradas con zumo de limón Tahití recién exprimido y soda.',
        precio: 10900,
        imagen_url:
          'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: false,
      },
      {
        id: 'smash-lab--cookie-skillet',
        categoria: 'Postres',
        nombre: 'Cookie Skillet Tibia',
        descripcion:
          'Galleta recién horneada con chips de chocolate belga 70% y bola de helado de vainilla.',
        precio: 17500,
        imagen_url:
          'https://images.unsplash.com/photo-1499636136210-6f4ee9155583e?auto=format&fit=crop&w=600&q=80',
        disponible: false,
        destacado: false,
      },
    ],
  },

  'distrito-barber': {
    slug: 'distrito-barber',
    pinAdmin: '2027',
    nombre: 'Distrito Barber & Grooming',
    subtitulo: 'Cortes de autor, ritual de barba con toalla caliente y productos premium de cuidado masculino.',
    whatsapp: '573204567890',
    ciudad: 'Cali, Colombia',
    horario: 'Lun a Sáb · 9:00 AM – 8:00 PM',
    abierto: true,
    moneda: 'COP',
    colorPrimario: '#0F766E',
    logoEmoji: '💈',
    logoUrl: '',
    productos: [
      {
        id: 'distrito-barber--corte-ejecutivo',
        categoria: 'Servicios Estrella',
        nombre: 'Corte Ejecutivo + Lavado Spa',
        descripcion:
          'Asesoría de visagismo, corte degradado o clásico a tijera, lavado capilar revitalizante y styling con pomada.',
        precio: 38000,
        imagen_url:
          'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: true,
      },
      {
        id: 'distrito-barber--combo-distrito',
        categoria: 'Servicios Estrella',
        nombre: 'Combo Distrito (Corte + Ritual Barba)',
        descripcion:
          'Servicio completo de corte + perfilado de barba con navaja libre, ozonoterapia, toalla caliente y aceites esenciales.',
        precio: 58000,
        imagen_url:
          'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: true,
      },
      {
        id: 'distrito-barber--ritual-barba',
        categoria: 'Barba & Rostro',
        nombre: 'Ritual de Barba Clásico',
        descripcion:
          'Diseño geométrico de barba, espuma tibia, toalla aromática, hidratación profunda y aftershave refrescante.',
        precio: 28000,
        imagen_url:
          'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: false,
      },
      {
        id: 'distrito-barber--limpieza-facial',
        categoria: 'Barba & Rostro',
        nombre: 'Limpieza Facial Carbón Activo',
        descripcion:
          'Exfoliación ultrasónica, mascarilla black detox de carbón activado y parche descongestivo de contorno de ojos.',
        precio: 32000,
        imagen_url: '',
        disponible: true,
        destacado: false,
      },
      {
        id: 'distrito-barber--pomada-mate',
        categoria: 'Tienda Grooming',
        nombre: 'Pomada Mate Fijación Fuerte 120g',
        descripcion:
          'Acabado natural sin brillo, base agua fácil de retirar, aroma madera de sándalo y bergamota.',
        precio: 42000,
        imagen_url:
          'https://images.unsplash.com/photo-1626808642875-0aa545482dfb?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: true,
      },
      {
        id: 'distrito-barber--aceite-barba',
        categoria: 'Tienda Grooming',
        nombre: 'Aceite Orgánico para Barba 30ml',
        descripcion:
          'Blend de jojoba, argán marroquí y vitamina E que hidrata la piel y suaviza el vello sin sensación grasa.',
        precio: 36000,
        imagen_url:
          'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: false,
      },
      {
        id: 'distrito-barber--polvo-texturizador',
        categoria: 'Tienda Grooming',
        nombre: 'Polvo Texturizador Volumen Instantáneo',
        descripcion: 'Efecto volumen mate inmediato con control flexible durante todo el día.',
        precio: 39000,
        imagen_url: '',
        disponible: false,
        destacado: false,
      },
      {
        id: 'distrito-barber--cerveza-club',
        categoria: 'Bebidas Cortesía & Bar',
        nombre: 'Cerveza Artesanal Club Dorada',
        descripcion: 'Servida bien fría en vaso escarchado para acompañar tu turno o llevar.',
        precio: 9500,
        imagen_url:
          'https://images.unsplash.com/photo-1535958636474-b021ee887b13?auto=format&fit=crop&w=600&q=80',
        disponible: true,
        destacado: false,
      },
    ],
  },
};

export function sanitizeSlug(rawSlug) {
  const cleaned = String(rawSlug || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '');
  return cleaned || DEFAULT_CLIENTE_SLUG;
}

export function getSeedCliente(rawSlug) {
  const slug = sanitizeSlug(rawSlug);
  const found = SEED_CLIENTES[slug] || SEED_CLIENTES[DEFAULT_CLIENTE_SLUG];
  return JSON.parse(JSON.stringify(found));
}

export function stripAdminSecrets(clienteObj) {
  if (!clienteObj || typeof clienteObj !== 'object') return null;
  const copy = { ...clienteObj };
  delete copy.pinAdmin;
  return copy;
}

export default SEED_CLIENTES;
