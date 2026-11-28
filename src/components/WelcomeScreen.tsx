import { Check } from 'lucide-react';
import type { LangCode } from '@/lib/i18n';
import { LANGUAGES, t } from '@/lib/i18n';
import { Mic, Languages, ArrowRight, HeartHandshake } from 'lucide-react';

interface WelcomeScreenProps {
  lang: LangCode;
  onSelectLang: (l: LangCode) => void;
  onStart: () => void;
}

export function WelcomeScreen({ lang, onSelectLang, onStart }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Decorative top band */}
      <div className="relative h-44 bg-gradient-to-br from-sky-600 via-cyan-600 to-teal-500 overflow-hidden">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute right-16 top-16 h-24 w-24 rounded-full bg-white/10" />
        <div className="absolute -left-8 bottom-0 h-28 w-28 rounded-full bg-white/10" />
        <div className="relative h-full flex flex-col justify-center px-6 text-white">
          <div className="flex items-center gap-2 text-sm font-medium text-sky-100">
            <HeartHandshake size={18} />
            <span>{t('poweredBy', lang)}</span>
          </div>
          <h1 className="mt-1 text-4xl font-bold tracking-tight">
            {t('appName', lang)}
          </h1>
          <p className="mt-1 text-sky-50/90 text-sm">{t('tagline', lang)}</p>
        </div>
      </div>

      <div className="flex-1 px-6 py-8 flex flex-col">
        <div className="sunoza-fade-up">
          <div className="flex items-start gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600">
              <Mic size={20} />
            </div>
            <p className="text-[15px] leading-relaxed text-slate-700">
              {t('welcomeIntro', lang)}
            </p>
          </div>
        </div>

        <div className="mt-8 sunoza-fade-up" style={{ animationDelay: '0.08s' }}>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 mb-3">
            <Languages size={18} />
            <span>{t('chooseLanguage', lang)}</span>
          </div>
          <div className="grid gap-3">
            {LANGUAGES.map((l) => {
              const active = l.code === lang;
              return (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => onSelectLang(l.code)}
                  className={[
                    'flex items-center justify-between rounded-2xl border-2 px-5 py-4 text-left transition-all',
                    active
                      ? 'border-sky-500 bg-sky-50 shadow-sm'
                      : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={[
                        'flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold',
                        active
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-100 text-slate-500',
                      ].join(' ')}
                    >
                      {l.flag}
                    </span>
                    <div>
                      <div className="text-lg font-semibold text-slate-800">
                        {l.label}
                      </div>
                      <div className="text-xs text-slate-500">{l.sublabel}</div>
                    </div>
                  </div>
                  {active && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-white">
                      <Check size={16} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-auto pt-8 sunoza-fade-up" style={{ animationDelay: '0.16s' }}>
          <button
            type="button"
            onClick={onStart}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-600 px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-sky-500/30 transition-all hover:from-sky-600 hover:to-cyan-700 active:scale-[0.98]"
          >
            {t('start', lang)}
            <ArrowRight size={22} />
          </button>
        </div>
      </div>
    </div>
  );
}
