import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Loader2, Store } from 'lucide-react';
import { useUiLang } from '../utils/i18n';

export function OwnerLoginView({ onNavigate }) {
  const { lang, setLang, t } = useUiLang();
  const [slugInput, setSlugInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanSlug = slugInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')
      .replace(/(^-+|-+$)/g, '');
    const cleanPin = pinInput.trim();

    if (!cleanSlug || !cleanPin) {
      setError(t('lg_errMissing'));
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ slug: cleanSlug, pin: cleanPin }),
      });

      const payload = await res.json();
      if (!res.ok || !payload?.ok) {
        setError(payload?.error || 'Identificador o clave incorrectos.');
        return;
      }

      setPinInput('');
      onNavigate(`/${cleanSlug}/admin`);
    } catch {
      setError('No fue posible conectar con el servidor. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#FAFAFA] text-[#111111] flex flex-col justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-24">
      <div className="max-w-md w-full mx-auto pt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="h-10 px-3 rounded-lg text-sm font-bold text-[#444444] hover:bg-[#EFEFEF] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('backHome')}</span>
        </button>

        <div className="inline-flex items-center rounded-lg border border-[#E5E5E5] bg-white p-0.5 text-xs font-extrabold">
          <button
            type="button"
            onClick={() => setLang('es')}
            className={`px-2.5 py-1 rounded-md cursor-pointer ${
              lang === 'es' ? 'bg-[#111111] text-white' : 'text-[#666666]'
            }`}
          >
            ES
          </button>
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-2.5 py-1 rounded-md cursor-pointer ${
              lang === 'en' ? 'bg-[#111111] text-white' : 'text-[#666666]'
            }`}
          >
            EN
          </button>
        </div>
      </div>

      <main className="w-full max-w-sm mx-auto my-8">
        <div className="rounded-2xl bg-white border border-[#E5E5E5] p-6 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <div className="w-10 h-10 rounded-xl bg-[#111111] text-white flex items-center justify-center font-extrabold text-sm">
              CQ
            </div>
            <h1 className="text-xl font-extrabold text-[#111111] pt-1">{t('lg_title')}</h1>
            <p className="text-sm text-[#525252] leading-relaxed">{t('lg_sub')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="owner-slug"
                className="block text-xs font-extrabold uppercase tracking-wide text-[#444444] mb-1.5"
              >
                {t('lg_slugLabel')}
              </label>
              <div className="relative">
                <Store className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
                <input
                  id="owner-slug"
                  type="text"
                  autoCapitalize="none"
                  autoCorrect="off"
                  required
                  value={slugInput}
                  onChange={(e) => {
                    setSlugInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                    if (error) setError('');
                  }}
                  placeholder={t('lg_slugPh')}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl text-[16px] font-semibold bg-[#FAFAFA] border border-[#D4D4D4] focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="owner-pin"
                className="block text-xs font-extrabold uppercase tracking-wide text-[#444444] mb-1.5"
              >
                {t('lg_pinLabel')}
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#777777]" />
                <input
                  id="owner-pin"
                  type="password"
                  inputMode="numeric"
                  required
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value.replace(/[^\d]/g, ''));
                    if (error) setError('');
                  }}
                  placeholder={t('lg_pinPh')}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl text-[16px] font-bold bg-[#FAFAFA] border border-[#D4D4D4] focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-xl bg-[#111111] hover:bg-[#262626] text-white text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t('lg_loading')}</span>
                </>
              ) : (
                <span>{t('lg_submit')}</span>
              )}
            </button>
          </form>
        </div>
      </main>

      <footer className="text-center pb-3 text-xs text-[#666666]">
        <a
          href="https://oscarcruzdev.netlify.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Desarrollado por Oscar Cruz · Soluciones Digitales · Bogotá, Colombia
        </a>
      </footer>
    </div>
  );
}
