export const DEFAULT_DEMO_SLUG = 'demo-burger';

export const SEED_CLIENTES = {
  'demo-burger': {
    slug: 'demo-burger',
    nombre: 'Brutal Smash Bogotá',
    subtitulo:
      'Hamburguesas smash 100% pecho y morrillo de res madurada, pan papa artesanal y papas crocantes.',
    whatsapp: '573104567890',
    ciudad: 'Bogotá, Colombia',
    direccionFisica: 'Cra. 13 # 85-24, Chapinero Norte',
    horarioTexto: 'Lun a Dom · 11:30 AM – 10:30 PM',
    horaApertura: '08:00',
    horaCierre: '23:30',
    pausarPedidosHoy: false,
    mensajePausa:
      'En este momento tenemos alta demanda en cocina. Reanudamos pedidos por WhatsApp en 20 minutos.',
    layout: 'tarjetas',
    estilo: 'urbano',
    temaPorDefecto: 'oscuro',
    permitirCambioTema: true,
    bilingue: false,
    mostrarBuscador: true,
    colorPrimario: '#EA580C',
    logoEmoji: '🍔',
    logoUrl: '',
    bannerUrl: '',
    modoOperacion: 'whatsapp',
    moneda: 'COP',
    pagos: {
      aceptaEfectivo: true,
      aceptaTransferencia: true,
      llaveBreB: '@brutalsmash2027',
      etiquetaLlave: 'Llave Bre-B / Nequi',
      titularCuenta: 'Brutal Smash Bogotá SAS',
    },
    zonasDomicilio: [
      {
        id: 'bog-chapinero',
        nombre: 'Chapinero / Zona T / Chicó',
        precio: 5000,
        pedidoMinimo: 24000,
      },
      {
        id: 'bog-usaquen',
        nombre: 'Usaquén / Cedritos / Santa Bárbara',
        precio: 7500,
        pedidoMinimo: 32000,
      },
      {
        id: 'bog-teusaquillo',
        nombre: 'Teusaquillo / Galerías / Salitre',
        precio: 6500,
        pedidoMinimo: 28000,
      },
    ],
    productos: [
      {
        id: 'burger-doble-clasica',
        categoria: 'Smash Burgers',
        nombre: 'Doble Brutal Cheese & Tocineta',
        descripcion:
          'Doble carne smash 90g con costra caramelizada, doble queso cheddar americano, tocineta ahumada al manzano, pepinillos de la casa y salsa Brutal en pan de papa.',
        precio: 28500,
        imagen_url:
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: true,
        gruposOpciones: [
          {
            nombre: 'Término de la carne',
            obligatorio: true,
            min: 1,
            max: 1,
            opciones: [
              { nombre: 'Jugosa con costra (recomendado)', precio: 0 },
              { nombre: 'Bien asada', precio: 0 },
            ],
          },
          {
            nombre: 'Elige bebida o combo',
            obligatorio: true,
            min: 1,
            max: 1,
            opciones: [
              { nombre: 'Solo hamburguesa', precio: 0 },
              { nombre: 'Combo Papas Rústicas + Coca-Cola Original 400ml', precio: 8500 },
              { nombre: 'Combo Papas Rústicas + Coca-Cola Sin Azúcar 400ml', precio: 8500 },
              { nombre: 'Combo Papas Rústicas + Quatro Toronja 400ml', precio: 8500 },
            ],
          },
          {
            nombre: 'Adiciones (opcional, máx. 3)',
            obligatorio: false,
            min: 0,
            max: 3,
            opciones: [
              { nombre: 'Carne Smash Extra 90g + Cheddar', precio: 7500 },
              { nombre: 'Porción Extra Tocineta Ahumada', precio: 4500 },
              { nombre: 'Cebolla Crispy Dorada', precio: 2500 },
              { nombre: 'Huevo Frito Campesino', precio: 3000 },
            ],
          },
        ],
      },
      {
        id: 'burger-oklahoma-onion',
        categoria: 'Smash Burgers',
        nombre: 'Oklahoma Onion Melt',
        descripcion:
          'Doble carne aplastada sobre cama generosa de cebolla blanca finamente laminada a la plancha, triple queso americano y mostaza suave.',
        precio: 26500,
        imagen_url:
          'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: true,
        gruposOpciones: [
          {
            nombre: 'Elige bebida o combo',
            obligatorio: true,
            min: 1,
            max: 1,
            opciones: [
              { nombre: 'Solo hamburguesa', precio: 0 },
              { nombre: 'Combo Papas Francesas + Gaseosa 400ml', precio: 8500 },
              { nombre: 'Combo Papas + Limonada Natural', precio: 10000 },
            ],
          },
          {
            nombre: 'Salsas aparte (máx. 2)',
            obligatorio: false,
            min: 0,
            max: 2,
            opciones: [
              { nombre: 'Salsa Brutal Ahumada', precio: 0 },
              { nombre: 'Mayonesa de Ajo Rostizado', precio: 1500 },
              { nombre: 'Miel Picante (Hot Honey)', precio: 2000 },
            ],
          },
        ],
      },
      {
        id: 'burger-crispy-chicken',
        categoria: 'Pollo & Sandwiches',
        nombre: 'Crispy Chicken Miel Picante',
        descripcion:
          'Contramuslo crocante marinado 24h en suero costeño y especias, ensalada coleslaw fresca, pepinillos y toque de miel de chiles.',
        precio: 25000,
        imagen_url:
          'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: false,
        gruposOpciones: [
          {
            nombre: 'Nivel de picante',
            obligatorio: true,
            min: 1,
            max: 1,
            opciones: [
              { nombre: 'Suave dulce (apto para todos)', precio: 0 },
              { nombre: 'Picante medio', precio: 0 },
              { nombre: 'Sin picante (miel clásica)', precio: 0 },
            ],
          },
          {
            nombre: 'Elige bebida o combo',
            obligatorio: true,
            min: 1,
            max: 1,
            opciones: [
              { nombre: 'Solo sándwich', precio: 0 },
              { nombre: 'Combo Papas + Bebida 400ml', precio: 8500 },
            ],
          },
        ],
      },
      {
        id: 'papas-cargadas-cerdo',
        categoria: 'Acompañamientos',
        nombre: 'Papas Bravas con Cerdo Ahumado',
        descripcion:
          'Canasta de papas rústicas con cáscara, bondiola desmechada ahumada 8 horas, salsa de queso cheddar, pico de gallo y sour cream.',
        precio: 22000,
        imagen_url:
          'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: true,
        gruposOpciones: [],
      },
      {
        id: 'deditos-queso-costeno',
        categoria: 'Acompañamientos',
        nombre: 'Tequeños de Queso Costeño (5 uds)',
        descripcion:
          'Bastones crocantes rellenos de queso costeño semiduro acompañados de reducción artesanal de guayaba agria.',
        precio: 14500,
        imagen_url: '',
        disponible: true,
        destacado: false,
        gruposOpciones: [],
      },
      {
        id: 'malteada-oreo-salted',
        categoria: 'Malteadas & Bebidas',
        nombre: 'Malteada Oreo & Caramelo Salado',
        descripcion:
          'Helado cremoso de vainilla batido con galleta Oreo triturada, chantilly natural y salsa de arequipe con sal marina.',
        precio: 15500,
        imagen_url:
          'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: false,
        gruposOpciones: [],
      },
      {
        id: 'limonada-cereza-hierbabuena',
        categoria: 'Malteadas & Bebidas',
        nombre: 'Limonada Frappé de Cereza',
        descripcion:
          'Preparada al instante con zumo de limón Tahití recién exprimido y cerezas naturales.',
        precio: 9500,
        imagen_url:
          'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: false,
        gruposOpciones: [],
      },
      {
        id: 'brownie-helado-fundido',
        categoria: 'Postres',
        nombre: 'Cookie Skillet de Chocolate 70%',
        descripcion:
          'Galleta tibia horneada al momento con trozos de chocolate tumaco 70% y bola de helado artesanal.',
        precio: 16000,
        imagen_url:
          'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=640&q=80',
        disponible: false,
        destacado: false,
        gruposOpciones: [],
      },
    ],
  },

  'demo-cafe': {
    slug: 'demo-cafe',
    nombre: 'Origen Café & Panadería Artesanal',
    subtitulo:
      'Café de especialidad cultivado en el Huila, panadería de masa madre horneada cada mañana y desayunos.',
    whatsapp: '573001234567',
    ciudad: 'Medellín, Colombia',
    direccionFisica: 'Calle 10A # 37-18, El Poblado',
    horarioTexto: 'Lun a Dom · 7:00 AM – 8:30 PM',
    horaApertura: '07:00',
    horaCierre: '21:30',
    pausarPedidosHoy: false,
    mensajePausa: 'Estamos horneando una nueva tanda. Pronto habilitamos pedidos a domicilio.',
    layout: 'lista',
    estilo: 'editorial',
    temaPorDefecto: 'claro',
    permitirCambioTema: true,
    bilingue: true,
    mostrarBuscador: true,
    colorPrimario: '#9A3412',
    logoEmoji: '☕',
    logoUrl: '',
    bannerUrl: '',
    modoOperacion: 'whatsapp',
    moneda: 'COP',
    pagos: {
      aceptaEfectivo: true,
      aceptaTransferencia: true,
      llaveBreB: '3001234567',
      etiquetaLlave: 'Llave Bre-B / Nequi / Daviplata',
      titularCuenta: 'Origen Café Especial SAS',
    },
    zonasDomicilio: [
      {
        id: 'med-poblado',
        nombre: 'El Poblado / Provenza / Manila',
        precio: 4500,
        pedidoMinimo: 20000,
      },
      {
        id: 'med-laureles',
        nombre: 'Laureles / Estadio / Conquistadores',
        precio: 7000,
        pedidoMinimo: 28000,
      },
    ],
    productos: [
      {
        id: 'cafe-latte-huila',
        categoria: 'Cafés de Especialidad',
        nombre: 'Latte Artesanal Doble Carga (10 oz)',
        nombreEn: 'Double-Shot Artisan Latte (10 oz)',
        descripcion:
          'Doble espresso de tueste medio con notas a panela y cacao, texturizado con leche cremosa.',
        descripcionEn:
          'Double medium-roast espresso with panela and cocoa notes, textured with silky steamed milk.',
        precio: 9500,
        imagen_url:
          'https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: true,
        gruposOpciones: [
          {
            nombre: 'Elige tipo de leche',
            obligatorio: true,
            min: 1,
            max: 1,
            opciones: [
              { nombre: 'Leche entera fresca', precio: 0 },
              { nombre: 'Leche deslactosada', precio: 0 },
              { nombre: 'Bebida de almendras o avena', precio: 2500 },
            ],
          },
          {
            nombre: 'Toque adicional (opcional)',
            obligatorio: false,
            min: 0,
            max: 2,
            opciones: [
              { nombre: 'Sirope natural de vainilla', precio: 1500 },
              { nombre: 'Shot extra de espresso', precio: 2500 },
            ],
          },
        ],
      },
      {
        id: 'cafe-filtrado-v60',
        categoria: 'Cafés de Especialidad',
        nombre: 'Filtrado V60 Geisha / Bourbon Rosado',
        descripcion:
          'Extracción limpia preparada en mesa que resalta notas florales, frutos amarillos y acidez brillante.',
        precio: 12500,
        imagen_url: '',
        disponible: true,
        destacado: true,
        gruposOpciones: [],
      },
      {
        id: 'cafe-cold-brew-naranja',
        categoria: 'Bebidas Frías',
        nombre: 'Cold Brew Naranja & Romero',
        descripcion:
          'Maceración en frío durante 18 horas servida sobre hielo cristalino, rodaja de naranja dulce y romero fresco.',
        precio: 11900,
        imagen_url:
          'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: false,
        gruposOpciones: [],
      },
      {
        id: 'brunch-huevos-benedictinos',
        categoria: 'Desayunos & Brunch',
        nombre: 'Tostada en Masa Madre, Aguacate & Poché',
        nombreEn: 'Sourdough Avocado & Poached Eggs Toast',
        descripcion:
          'Tajada gruesa de hogaza fermentada 36h, aguacate Hass machacado, dos huevos campesinos poché y tomates asados.',
        descripcionEn:
          'Thick 36h fermented sourdough slice, smashed Hass avocado, two free-range poached eggs and roasted tomatoes.',
        precio: 23500,
        imagen_url:
          'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: true,
        gruposOpciones: [
          {
            nombre: 'Adición para tu brunch (opcional)',
            obligatorio: false,
            min: 0,
            max: 2,
            opciones: [
              { nombre: 'Tocineta artesanal crocante', precio: 5000 },
              { nombre: 'Queso feta desmoronado', precio: 4500 },
            ],
          },
        ],
      },
      {
        id: 'brunch-sandwich-queso-paipa',
        categoria: 'Desayunos & Brunch',
        nombre: 'Sándwich Caliente de Pastrami & Queso Paipa',
        descripcion:
          'Ciabatta rústica dorada en mantequilla con pastrami ahumado, queso Paipa D.O. fundido y cebolla caramelizada.',
        precio: 26900,
        imagen_url:
          'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: false,
        gruposOpciones: [],
      },
      {
        id: 'pan-croissant-almendras',
        categoria: 'Panadería & Repostería',
        nombre: 'Croissant Francés de Almendras',
        descripcion:
          'Laminado 100% mantequilla relleno con crema frangipane tostada y azúcar pulverizada.',
        precio: 10500,
        imagen_url:
          'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=640&q=80',
        disponible: true,
        destacado: true,
        gruposOpciones: [],
      },
      {
        id: 'pan-almojabana-caliente',
        categoria: 'Panadería & Repostería',
        nombre: 'Canasta de Pandebonos & Almojábanas (4 uds)',
        descripcion:
          'Recién salidos del horno con cuajada fresca y queso costeño seleccionado.',
        precio: 12000,
        imagen_url: '',
        disponible: true,
        destacado: false,
        gruposOpciones: [],
      },
      {
        id: 'pan-roll-canela-pecanas',
        categoria: 'Panadería & Repostería',
        nombre: 'Roll de Canela Ceilán & Queso Crema',
        descripcion:
          'Rollo esponjoso horneado en bandeja pequeña con glaseado tibio de vainilla y nueces pecanas.',
        precio: 11500,
        imagen_url:
          'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=640&q=80',
        disponible: false,
        destacado: false,
        gruposOpciones: [],
      },
    ],
  },
};

export default SEED_CLIENTES;
