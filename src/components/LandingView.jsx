import React from 'react';
import {
  CheckCircle2,
  FileText,
  Lock,
  MessageCircle,
  Printer,
  QrCode,
  ShieldCheck,
  Smartphone,
  Store,
} from 'lucide-react';

const DEMO_CARDS = [
  {
    slug: 'demo-burger',
    emoji: '🍔',
    title: 'Brutal Smash Bogotá',
    badge: 'Layout Tarjetas · Estilo Urbano',
    desc: 'Hamburguesería con grupos obligatorios (término y combo), adiciones, 3 zonas de domicilio en Bogotá y llave Bre-B.',
    accent: '#EA580C',
  },
  {
    slug: 'demo-cafe',
    emoji: '☕',
    title: 'Origen Café & Panadería',
    badge: 'Layout Lista · Estilo Editorial',
    desc: 'Cafetería de especialidad y panadería artesanal con lectura rápida tipo carta, opciones de leche y adiciones de brunch.',
    accent: '#9A3412',
  },
];

export function LandingView({ onNavigate }) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      {/* Barra superior */}
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center font-extrabold text-lg">
              QR
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight block leading-none">
                CartaQR 2027
              </span>
              <span className="text-xs text-slate-400">Edición Colombia · V2 Blindada</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/master')}
            className="tap-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 text-orange-400" />
            <span>Panel Maestro</span>
          </button>
        </div>
      </header>

      {/* Hero de ventas directo */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-10 sm:py-14 space-y-12">
        <section className="text-center max-w-3xl mx-auto space-y-5">
          <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-orange-500/15 text-orange-300 border border-orange-500/30">
            Hecho para restaurantes, cafés y comercios en Colombia
          </span>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white">
            Carta digital + Carta física imprimible sincronizada + Pedidos por WhatsApp sin mensualidades
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Cambia un precio desde tu celular en 5 segundos y actualiza al mismo tiempo tu{' '}
            <strong className="text-white">menú QR móvil</strong>, tus{' '}
            <strong className="text-white">pedidos a WhatsApp con llave Bre-B / Nequi</strong> y tu{' '}
            <strong className="text-white">carta física lista para imprimir en papel o PDF</strong>.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/demo-burger')}
              className="tap-target inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-base font-extrabold bg-orange-600 hover:bg-orange-500 text-white cursor-pointer"
            >
              <span>🍔 Probar Demo Hamburguesería</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/demo-cafe')}
              className="tap-target inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-base font-extrabold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 cursor-pointer"
            >
              <span>☕ Probar Demo Cafetería</span>
            </button>
          </div>
        </section>

        {/* Diferenciadores clave */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2">
            <div className="w-11 h-11 rounded-xl bg-orange-500/15 text-orange-400 flex items-center justify-center">
              <Printer className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-white">
              Carta física siempre sincronizada
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              ¿Actualizaste precios 2027? Genera en 1 clic tu carta tamaño Carta/A4 a color o en modo ahorro de tinta B/N lista para laminar o imprimir.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-white">
              Pedidos reales para Colombia
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              Combos obligatorios, adiciones, tarifas de domicilio por barrio, copia de llave Bre-B / Nequi en 1 toque y respaldo para navegadores de Instagram.
            </p>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2">
            <div className="w-11 h-11 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-white">
              Vuela en cualquier celular
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              Interfaz ligera sin efectos pesados, botones grandes de 48px, 2 layouts × 3 estilos y panel de dueño blindado con publicación en borrador.
            </p>
          </div>
        </section>

        {/* Tarjetas de Demos en Vivo con acceso a todas las rutas */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-extrabold text-white">Demos interactivas en vivo (Cloudflare D1)</h2>
              <p className="text-base text-slate-400">
                Explora la vista del cliente, la carta física imprimible, el póster QR y el panel del dueño (PIN de prueba: <strong className="text-orange-300">202700</strong>).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {DEMO_CARDS.map((demo) => (
              <div
                key={demo.slug}
                className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-3xl">{demo.emoji}</span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-200 border border-slate-700">
                      {demo.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-white">{demo.title}</h3>
                  <p className="text-base text-slate-300 leading-relaxed">{demo.desc}</p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}`)}
                    className="tap-target col-span-2 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-base font-extrabold text-white cursor-pointer"
                    style={{ backgroundColor: demo.accent }}
                  >
                    <Store className="w-4 h-4" />
                    <span>Abrir Menú Público</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}/carta`)}
                    className="tap-target inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-orange-400" />
                    <span>Carta Física PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}/qr`)}
                    className="tap-target inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 text-orange-400" />
                    <span>Póster QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}/admin`)}
                    className="tap-target col-span-2 inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-700 cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-emerald-400" />
                    <span>Panel Dueño (PIN: 202700)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Lista corta de garantías técnicas */}
        <section className="rounded-2xl bg-slate-900 border border-slate-800 p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-sm font-semibold text-slate-200">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Precios completos COP ($18.000)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Sesiones seguras HttpOnly</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Modo Solo Carta o WhatsApp</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Sin guardar datos personales</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-slate-900 px-4 py-6 text-center text-sm text-slate-400">
        CartaQR 2027 · Infraestructura Cloudflare Pages + D1 · Colombia
      </footer>
    </div>
  );
}
