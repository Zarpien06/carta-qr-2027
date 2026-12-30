import React from 'react';
import {
  ArrowRight,
  Check,
  FileText,
  MessageCircle,
  Printer,
  QrCode,
  Smartphone,
} from 'lucide-react';

const DEMOS = [
  {
    slug: 'demo-burger',
    initials: 'BS',
    category: 'Hamburguesería artesanal · Bogotá',
    title: 'Brutal Smash Bogotá',
    desc: 'Menú visual con combos, elección de término, adiciones, tarifas de domicilio por barrio y pago con llave Bre-B o efectivo.',
    accent: '#EA580C',
  },
  {
    slug: 'demo-cafe',
    initials: 'OC',
    category: 'Cafetería y panadería · Medellín',
    title: 'Origen Café & Panadería',
    desc: 'Carta ágil estilo editorial con opciones de leche, adiciones de desayuno y cambio de idioma español / inglés para visitantes.',
    accent: '#9A3412',
  },
];

const PLAN_FEATURES = [
  'Carta digital rápida adaptada a los colores e identidad de tu negocio',
  'Carta física en PDF siempre sincronizada, lista para imprimir a color o blanco y negro',
  'Póster con código QR en alta resolución para mesas, mostrador y empaques',
  'Panel sencillo para cambiar precios, agregar platos o marcar agotados desde el celular',
  'Pedidos organizados directo a tu WhatsApp con zonas de domicilio y llave Bre-B / Nequi (o modo solo lectura en mesa)',
];

export function LandingView({ onNavigate }) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col">
      {/* Encabezado limpio */}
      <header className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#111111] text-white flex items-center justify-center font-extrabold text-sm tracking-tight">
              CQ
            </div>
            <span className="font-extrabold text-lg tracking-tight text-[#111111]">
              CartaQR
            </span>
          </div>

          <a
            href="#plan"
            className="h-10 px-4 rounded-lg bg-[#111111] text-white text-sm font-bold inline-flex items-center justify-center hover:bg-[#262626] transition"
          >
            Ver precio
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-10 sm:py-16 space-y-14">
        {/* Hero directo al grano */}
        <section className="max-w-3xl mx-auto text-center space-y-5">
          <p className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F0ECE6] text-[#525252] border border-[#E5E5E5]">
            Para restaurantes, cafeterías y comercios en Colombia
          </p>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-[#111111]">
            Carta digital + carta física PDF sincronizada + pedidos por WhatsApp sin mensualidades
          </h1>

          <p className="text-base sm:text-lg text-[#525252] leading-relaxed max-w-2xl mx-auto">
            Actualiza un precio desde tu celular en segundos y mantén al día tu menú con QR, tu carta impresa para las mesas y tus pedidos por WhatsApp.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/demo-burger')}
              className="h-12 px-6 rounded-xl bg-[#EA580C] hover:bg-[#D94E07] text-white text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Ver demo hamburguesería</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/demo-cafe')}
              className="h-12 px-6 rounded-xl bg-white hover:bg-[#F6F6F6] text-[#111111] border border-[#D4D4D4] text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Ver demo cafetería</span>
            </button>
          </div>
        </section>

        {/* 3 Beneficios prácticos */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white border border-[#E5E5E5] p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#F6F6F6] border border-[#E5E5E5] text-[#111111] flex items-center justify-center">
              <Printer className="w-5 h-5" />
            </div>
            <h2 className="text-[17px] font-extrabold text-[#111111]">
              Carta impresa siempre al día
            </h2>
            <p className="text-[15px] text-[#525252] leading-relaxed">
              Cada cambio en tu menú actualiza automáticamente una versión en PDF tamaño Carta lista para imprimir a color o en ahorro de tinta.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E5E5E5] p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#F6F6F6] border border-[#E5E5E5] text-[#111111] flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h2 className="text-[17px] font-extrabold text-[#111111]">
              Pedidos claros en tu WhatsApp
            </h2>
            <p className="text-[15px] text-[#525252] leading-relaxed">
              Recibe el pedido completo con opciones, dirección, valor del domicilio por barrio y copia de tu llave Bre-B o Nequi en un toque.
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E5E5E5] p-5 space-y-2.5">
            <div className="w-10 h-10 rounded-lg bg-[#F6F6F6] border border-[#E5E5E5] text-[#111111] flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <h2 className="text-[17px] font-extrabold text-[#111111]">
              Ágil en cualquier celular
            </h2>
            <p className="text-[15px] text-[#525252] leading-relaxed">
              Abre de inmediato al escanear el código QR sin descargar aplicaciones, con letra clara y platos visibles desde el primer vistazo.
            </p>
          </div>
        </section>

        {/* Demos reales con únicamente 3 enlaces limpios */}
        <section id="demos" className="space-y-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#111111]">
              Explora ejemplos en vivo
            </h2>
            <p className="text-[15px] text-[#525252] mt-1">
              Prueba cómo ven tus clientes el menú digital, la hoja imprimible y el código QR de mesa.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {DEMOS.map((demo) => (
              <article
                key={demo.slug}
                className="rounded-2xl bg-white border border-[#E5E5E5] p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl text-white font-extrabold text-sm tracking-wide flex items-center justify-center shrink-0"
                      style={{ backgroundColor: demo.accent }}
                    >
                      {demo.initials}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#525252]">{demo.category}</p>
                      <h3 className="text-lg font-extrabold text-[#111111] leading-snug">
                        {demo.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-[15px] text-[#525252] leading-relaxed">{demo.desc}</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}`)}
                    className="h-11 px-3 rounded-xl text-white text-sm font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: demo.accent }}
                  >
                    <span>Ver menú</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}/carta`)}
                    className="h-11 px-3 rounded-xl bg-[#F6F6F6] hover:bg-[#EDEDED] text-[#111111] border border-[#E5E5E5] text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>Carta PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}/qr`)}
                    className="h-11 px-3 rounded-xl bg-[#F6F6F6] hover:bg-[#EDEDED] text-[#111111] border border-[#E5E5E5] text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>QR</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Un solo plan claro y directo: $100.000 COP */}
        <section id="plan" className="max-w-2xl mx-auto">
          <div className="rounded-2xl bg-white border-2 border-[#111111] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E5E5E5] pb-5">
              <div>
                <span className="inline-block px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wider bg-[#111111] text-white mb-2">
                  Plan Todo Incluido
                </span>
                <h2 className="text-2xl font-extrabold text-[#111111]">
                  Tu carta lista para vender
                </h2>
                <p className="text-sm text-[#525252] mt-0.5">
                  12 meses de servicio incluidos · Sin cobros mensuales ni comisiones por venta
                </p>
              </div>

              <div className="sm:text-right shrink-0">
                <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] tabular-nums">
                  $100.000 <span className="text-base font-bold text-[#525252]">COP</span>
                </p>
                <p className="text-xs font-bold text-[#525252]">Pago único anual</p>
              </div>
            </div>

            <ul className="space-y-3">
              {PLAN_FEATURES.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] text-[#262626]">
                  <span className="w-5 h-5 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                  <span className="leading-snug">{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-1 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/demo-burger')}
                className="h-12 flex-1 px-5 rounded-xl bg-[#111111] hover:bg-[#262626] text-white text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Probar demostración interactiva</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E5E5E5] bg-white px-4 py-6 text-center text-xs text-[#525252]">
        Desarrollado por Oscar Cruz · Soluciones Digitales · Bogotá, Colombia
      </footer>
    </div>
  );
}
