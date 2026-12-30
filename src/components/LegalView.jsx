import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useUiLang } from '../utils/i18n';

export function LegalView({ mode = 'privacidad', onNavigate }) {
  const { lang, setLang, t } = useUiLang();
  const isPrivacy = mode === 'privacidad';

  return (
    <div className="min-h-[100dvh] bg-[#FAFAFA] text-[#111111] flex flex-col">
      <header className="bg-white border-b border-[#E5E5E5] sticky top-0 z-20 pt-[env(safe-area-inset-top)]">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="h-10 px-3 rounded-lg text-sm font-bold text-[#333333] hover:bg-[#F5F5F5] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('backHome')}</span>
          </button>

          <div className="inline-flex items-center rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-0.5 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setLang('es')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                lang === 'es' ? 'bg-white text-[#111111]' : 'text-[#666666]'
              }`}
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 rounded-md cursor-pointer ${
                lang === 'en' ? 'bg-white text-[#111111]' : 'text-[#666666]'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-10 pb-24">
        <article className="rounded-2xl bg-white border border-[#E5E5E5] p-6 sm:p-9 space-y-6 text-[15px] leading-relaxed text-[#262626]">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] leading-snug">
            {isPrivacy ? t('leg_privTitle') : t('leg_termsTitle')}
          </h1>

          {isPrivacy ? (
            lang === 'en' ? (
              <div className="space-y-4">
                <p>
                  In compliance with <strong>Colombian Statutory Law 1581 of 2012 (Habeas Data)</strong> and Decree 1377 of 2013 on personal data protection, CartaQR informs visitors and end buyers of the following:
                </p>
                <h2 className="text-lg font-extrabold text-[#111111]">
                  1. Zero Server Storage of Buyer Personal Data
                </h2>
                <p>
                  CartaQR <strong>does not collect, store, or process personal data of buyers</strong> (such as names, delivery addresses, phone numbers, or payment receipts) on its servers or databases.
                </p>
                <h2 className="text-lg font-extrabold text-[#111111]">
                  2. Local Browser Order Assembly & Direct WhatsApp Transmission
                </h2>
                <p>
                  Selected items and checkout details are assembled strictly locally in the user&apos;s browser (`localStorage` for cart convenience) and sent directly by the user through WhatsApp (`wa.me`) to the chosen merchant.
                </p>
                <h2 className="text-lg font-extrabold text-[#111111]">
                  3. Data Controller (Responsable del Tratamiento)
                </h2>
                <p>
                  Once the buyer initiates the WhatsApp conversation with the merchant, <strong>the respective merchant acts as the sole Data Controller</strong> regarding contact, billing, or delivery information shared in that chat, and buyers may exercise their rights to know, update, or delete their data directly before that merchant.
                </p>
                <h2 className="text-lg font-extrabold text-[#111111]">
                  4. Functional Cookies
                </h2>
                <p>
                  Strictly technical `HttpOnly` session cookies are used exclusively to authenticate store owners when editing their own catalog. No advertising or third-party tracking cookies are used.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <p>
                  En cumplimiento de la <strong>Ley Estatutaria 1581 de 2012 (Régimen General de Protección de Datos Personales — Habeas Data)</strong> y el Decreto Reglamentario 1377 de 2013 de la República de Colombia, se informa a los usuarios y compradores lo siguiente:
                </p>
                <h2 className="text-lg font-extrabold text-[#111111]">
                  1. No almacenamiento de datos personales de compradores
                </h2>
                <p>
                  La plataforma tecnológica CartaQR <strong>no recolecta, no almacena ni conserva en sus servidores bases de datos con información personal de los consumidores finales</strong> (nombres, direcciones de domicilio, teléfonos ni comprobantes de pago).
                </p>
                <h2 className="text-lg font-extrabold text-[#111111]">
                  2. Armado local en el navegador y envío directo a WhatsApp
                </h2>
                <p>
                  La selección de productos y los datos escritos al confirmar un pedido se procesan únicamente de forma temporal en el navegador del dispositivo del comprador y se transmiten directamente hacia el canal oficial de WhatsApp del comercio seleccionado cuando el usuario decide pulsar el botón de envío.
                </p>
                <h2 className="text-lg font-extrabold text-[#111111]">
                  3. Responsable del Tratamiento
                </h2>
                <p>
                  Una vez enviado el mensaje por WhatsApp, <strong>cada establecimiento comercial o prestador del servicio actúa como único Responsable del Tratamiento</strong> de los datos recibidos en su línea de atención para gestionar la entrega, reserva o facturación. El titular podrá ejercer sus derechos de conocer, actualizar, rectificar y suprimir sus datos directamente ante dicho comercio.
                </p>
                <h2 className="text-lg font-extrabold text-[#111111]">
                  4. Almacenamiento técnico local
                </h2>
                <p>
                  El sitio utiliza únicamente memoria local del navegador (`localStorage`) para recordar el carrito activo e idioma preferido, y cookies técnicas seguras (`HttpOnly`) exclusivas para la sesión de administración de los dueños de comercio.
                </p>
              </div>
            )
          ) : lang === 'en' ? (
            <div className="space-y-4">
              <p>
                These Terms of Use govern access to the digital menus, printable menus, and QR catalogs powered by CartaQR in accordance with <strong>Colombian Law 1480 of 2011 (Consumer Protection Statute)</strong>.
              </p>
              <h2 className="text-lg font-extrabold text-[#111111]">
                1. Nature of the Technological Service
              </h2>
              <p>
                CartaQR provides digital and printable catalog display software for independent merchants. CartaQR does not sell food or goods directly, does not process online payments, and does not charge sales commissions.
              </p>
              <h2 className="text-lg font-extrabold text-[#111111]">
                2. Merchant Responsibility (Law 1480 of 2011)
              </h2>
              <p>
                Under Colombian Law 1480 of 2011, <strong>each participating merchant is solely and directly responsible</strong> before consumers for: (a) accurate pricing in Colombian Pesos (COP), (b) product/service quality, safety, and availability, (c) delivery times, fees, and fulfillment, and (d) statutory consumer warranties and payment verification in their own banking apps (Bre-B, Nequi, Daviplata, or cash).
              </p>
              <h2 className="text-lg font-extrabold text-[#111111]">
                3. Order Confirmation
              </h2>
              <p>
                Generating a WhatsApp message constitutes an order or booking request that becomes binding once confirmed by the merchant in their WhatsApp chat.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p>
                Los presentes Términos de Uso regulan la consulta de catálogos digitales, cartas imprimibles y generación de solicitudes hacia WhatsApp operados con tecnología CartaQR, en observancia de la <strong>Ley 1480 de 2011 (Estatuto del Consumidor de Colombia)</strong>.
              </p>
              <h2 className="text-lg font-extrabold text-[#111111]">
                1. Naturaleza de la plataforma tecnológica
              </h2>
              <p>
                CartaQR provee exclusivamente la infraestructura de visualización de menús y catálogos para negocios independientes. CartaQR no interviene en la preparación de productos, no recauda dinero ni procesa pasarelas de pago.
              </p>
              <h2 className="text-lg font-extrabold text-[#111111]">
                2. Responsabilidad directa de cada comercio (Ley 1480 de 2011)
              </h2>
              <p>
                De conformidad con el Estatuto del Consumidor (Ley 1480 de 2011), <strong>cada comercio afiliado es el único y directo responsable</strong> frente al consumidor por: (a) la veracidad y vigencia de los precios publicados en pesos colombianos (COP), (b) la disponibilidad, calidad, idoneidad e inocuidad de sus productos o servicios, (c) el cumplimiento de tiempos y tarifas de domicilio, y (d) la verificación de pagos por transferencia (Bre-B, Nequi, Daviplata o efectivo) y la garantía legal correspondiente.
              </p>
              <h2 className="text-lg font-extrabold text-[#111111]">
                3. Perfeccionamiento del pedido o cita
              </h2>
              <p>
                El envío del resumen por WhatsApp corresponde a una solicitud directa al comercio, cuya aceptación, tiempo de entrega y confirmación final se realizan directamente en el chat oficial del establecimiento.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-[#E5E5E5] flex flex-wrap gap-4 text-sm font-bold">
            <button
              type="button"
              onClick={() => onNavigate(isPrivacy ? '/terminos' : '/privacidad')}
              className="text-[#EA580C] hover:underline cursor-pointer"
            >
              {isPrivacy ? t('termsLink') : t('privacyLink')}
            </button>
          </div>
        </article>
      </main>

      <footer className="border-t border-[#E5E5E5] bg-white px-4 py-6 text-center text-xs text-[#525252]">
        <a
          href="https://oscarcruzdev.netlify.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline font-semibold"
        >
          Desarrollado por Oscar Cruz · Soluciones Digitales · Bogotá, Colombia
        </a>
      </footer>
    </div>
  );
}
