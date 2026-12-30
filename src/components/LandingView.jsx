import React from 'react';
import {
  ArrowRight,
  Check,
  FileText,
  Layers,
  LogIn,
  MessageCircle,
  Printer,
  QrCode,
} from 'lucide-react';
import { useUiLang } from '../utils/i18n';

export function LandingView({ onNavigate }) {
  const { lang, setLang, t } = useUiLang();

  const demos = [
    {
      slug: 'demo-burger',
      initials: 'BS',
      category: t('ld_demo1_cat'),
      title: 'Brutal Smash Bogotá',
      desc: t('ld_demo1_desc'),
      accent: '#EA580C',
    },
    {
      slug: 'demo-cafe',
      initials: 'OC',
      category: t('ld_demo2_cat'),
      title: 'Origen Café & Panadería',
      desc: t('ld_demo2_desc'),
      accent: '#9A3412',
    },
  ];

  const planFeatures = [
    t('ld_f1'),
    t('ld_f2'),
    t('ld_f3'),
    t('ld_f4'),
    t('ld_f5'),
  ].filter(Boolean);

  return (
    <div className="min-h-[100dvh] bg-[#FAFAFA] text-[#111111] flex flex-col">
      {/* Header limpio y responsivo PC + móvil */}
      <header className="bg-white border-b border-[#E5E5E5] sticky top-0 z-30 pt-[env(safe-area-inset-top)]">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#111111] text-white flex items-center justify-center font-extrabold text-sm tracking-tight">
              CQ
            </div>
            <span className="font-extrabold text-lg tracking-tight text-[#111111]">
              CartaQR
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Selector ES | EN */}
            <div
              className="inline-flex items-center rounded-lg border border-[#E5E5E5] bg-[#F5F5F5] p-0.5 text-xs font-extrabold"
              role="group"
              aria-label={t('switchLang')}
            >
              <button
                type="button"
                onClick={() => setLang('es')}
                className={`px-2.5 py-1.5 rounded-md cursor-pointer transition ${
                  lang === 'es' ? 'bg-white text-[#111111] shadow-2xs' : 'text-[#666666]'
                }`}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1.5 rounded-md cursor-pointer transition ${
                  lang === 'en' ? 'bg-white text-[#111111] shadow-2xs' : 'text-[#666666]'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/ingresar')}
              className="h-9 px-3 rounded-lg text-sm font-bold text-[#333333] hover:text-[#111111] hover:bg-[#F5F5F5] inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <LogIn className="w-4 h-4" />
              <span>{t('ownerLoginLink')}</span>
            </button>

            <a
              href="#plan"
              className="hidden sm:inline-flex h-9 px-4 rounded-lg bg-[#111111] text-white text-sm font-bold items-center justify-center hover:bg-[#262626] transition"
            >
              {t('ld_seePrice')}
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 pt-12 pb-24 sm:pt-16 lg:pt-20 space-y-16 lg:space-y-20">
        {/* Hero centrado */}
        <section className="max-w-3xl mx-auto text-center space-y-5 pt-2">
          <p className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#EFECE6] text-[#444444] border border-[#E2DDD5]">
            {t('ld_tag')}
          </p>

          <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.1] text-[#111111]">
            {t('ld_title')}
          </h1>

          <p className="text-base sm:text-lg text-[#525252] leading-relaxed max-w-2xl mx-auto">
            {t('ld_sub')}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/demo-burger')}
              className="h-12 px-6 rounded-xl bg-[#EA580C] hover:bg-[#D94E07] text-white text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <span>{t('ld_ctaBurger')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/demo-cafe')}
              className="h-12 px-6 rounded-xl bg-white hover:bg-[#F5F5F5] text-[#111111] border border-[#D4D4D4] text-[15px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <span>{t('ld_ctaCafe')}</span>
            </button>
          </div>
        </section>

        {/* Grilla de 3 columnas en beneficios */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          <div className="rounded-2xl bg-white border border-[#E5E5E5] p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-[#111111] flex items-center justify-center">
              <Printer className="w-5 h-5" />
            </div>
            <h2 className="text-[17px] font-extrabold text-[#111111]">{t('ld_b1_t')}</h2>
            <p className="text-[15px] text-[#525252] leading-relaxed">{t('ld_b1_d')}</p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E5E5E5] p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-[#111111] flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <h2 className="text-[17px] font-extrabold text-[#111111]">{t('ld_b2_t')}</h2>
            <p className="text-[15px] text-[#525252] leading-relaxed">{t('ld_b2_d')}</p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E5E5E5] p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-[#111111] flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-[17px] font-extrabold text-[#111111]">{t('ld_b3_t')}</h2>
            <p className="text-[15px] text-[#525252] leading-relaxed">{t('ld_b3_d')}</p>
          </div>
        </section>

        {/* Demos: 2 columnas lado a lado en PC */}
        <section id="demos" className="space-y-5">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111111]">
              {t('ld_demosTitle')}
            </h2>
            <p className="text-[15px] text-[#525252] mt-1">{t('ld_demosSub')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {demos.map((demo) => (
              <article
                key={demo.slug}
                className="rounded-2xl bg-white border border-[#E5E5E5] p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="w-11 h-11 rounded-xl text-white font-extrabold text-sm tracking-wide flex items-center justify-center shrink-0"
                      style={{ backgroundColor: demo.accent }}
                    >
                      {demo.initials}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#666666]">{demo.category}</p>
                      <h3 className="text-lg font-extrabold text-[#111111] leading-snug">
                        {demo.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-[15px] text-[#525252] leading-relaxed">{demo.desc}</p>
                </div>

                <div className="grid grid-cols-[1.15fr_1.1fr_0.75fr] gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}`)}
                    className="h-11 px-2.5 sm:px-3 rounded-xl text-white text-[13px] sm:text-sm font-extrabold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer transition hover:opacity-95"
                    style={{ backgroundColor: demo.accent }}
                  >
                    <span>{t('ld_btnMenu')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}/carta`)}
                    className="h-11 px-2.5 sm:px-3 rounded-xl bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] border border-[#E5E5E5] text-[13px] sm:text-sm font-bold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>{t('ld_btnPdf')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(`/${demo.slug}/qr`)}
                    className="h-11 px-2 sm:px-3 rounded-xl bg-[#F5F5F5] hover:bg-[#EAEAEA] text-[#111111] border border-[#E5E5E5] text-[13px] sm:text-sm font-bold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer transition"
                  >
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>{t('ld_btnQr')}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Bloque de precio único centrado y proporcionado */}
        <section id="plan" className="max-w-2xl mx-auto w-full">
          <div className="rounded-2xl bg-white border-2 border-[#111111] p-6 sm:p-8 lg:p-9 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E5E5] pb-5">
              <div className="space-y-1">
                <span className="inline-block px-2.5 py-1 rounded-md text-xs font-extrabold uppercase tracking-wider bg-[#111111] text-white mb-1">
                  {t('ld_planBadge')}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111] leading-snug">
                  {t('ld_planHeading')}
                </h2>
                <p className="text-sm text-[#525252]">{t('ld_planSub')}</p>
              </div>

              <div className="sm:text-right shrink-0">
                <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111111] tabular-nums">
                  $100.000 <span className="text-base font-bold text-[#525252]">COP</span>
                </p>
                <p className="text-xs font-bold text-[#525252]">{t('ld_planPeriod')}</p>
              </div>
            </div>

            <ul className="space-y-3.5 list-none p-0 m-0">
              {planFeatures.map((featureText, idx) => (
                <li key={idx} className="flex items-start gap-3 text-[15px] text-[#222222]">
                  <span className="w-5 h-5 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                  <span className="leading-snug">{featureText}</span>
                </li>
              ))}
            </ul>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('/demo-burger')}
                className="h-12 w-full px-5 rounded-xl bg-[#111111] hover:bg-[#262626] text-white text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition"
              >
                <span>{t('ld_planCta')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer legal + firma clicable + Ingresar discreto */}
      <footer className="border-t border-[#E5E5E5] bg-white px-4 lg:px-8 pt-8 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#525252]">
          <a
            href="https://oscarcruzdev.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#222222] hover:text-[#EA580C] hover:underline transition text-center sm:text-left"
          >
            Desarrollado por Oscar Cruz · Soluciones Digitales · Bogotá, Colombia
          </a>

          <nav className="flex flex-wrap items-center justify-center gap-4 font-semibold">
            <button
              type="button"
              onClick={() => onNavigate('/privacidad')}
              className="hover:text-[#111111] hover:underline cursor-pointer"
            >
              {t('privacyLink')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/terminos')}
              className="hover:text-[#111111] hover:underline cursor-pointer"
            >
              {t('termsLink')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/ingresar')}
              className="hover:text-[#111111] hover:underline cursor-pointer"
            >
              {t('ownerLoginLink')}
            </button>
          </nav>
        </div>
      </footer>
    </div>
  );
}
