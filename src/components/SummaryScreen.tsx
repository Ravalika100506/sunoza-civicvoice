import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Edit3,
  Lightbulb,
  ListChecks,
  MapPin,
  Clock,
  Layers,
  AlertTriangle,
  Loader2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import type { LangCode } from '@/lib/i18n';
import { t } from '@/lib/i18n';
import {
  buildChecklist,
  buildDraft,
  buildNextStep,
  buildSummary,
  issueLabel,
  type ChecklistItem,
  type IssueType,
} from '@/lib/civic';

interface SummaryScreenProps {
  lang: LangCode;
  issueType: IssueType;
  transcript: string;
  answers: Record<string, string>;
  onBack: () => void;
  onStartNew: () => void;
}

export function SummaryScreen({
  lang,
  issueType,
  transcript,
  answers,
  onBack,
  onStartNew,
}: SummaryScreenProps) {
  const [draft, setDraft] = useState(() =>
    buildDraft(issueType, lang, transcript, answers),
  );
  const [editingDraft, setEditingDraft] = useState(false);
  const [copied, setCopied] = useState(false);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(() =>
    buildChecklist(issueType, lang),
  );
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>(
    'idle',
  );

  const summary = useMemo(
    () => buildSummary(issueType, lang, answers),
    [issueType, lang, answers],
  );
  const nextStep = useMemo(() => buildNextStep(issueType, lang), [issueType, lang]);

  function handleCopy() {
    void navigator.clipboard.writeText(draft).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  }

  function toggleChecklist(i: number) {
    setChecklist((items) =>
      items.map((it, idx) => (idx === i ? { ...it, done: !it.done } : it)),
    );
  }

  async function handleSave() {
    setSaveState('saving');
    try {
      const { supabase } = await import('@/lib/supabase');
      if (!supabase) {
        // No backend configured — still let the user copy the draft.
        setSaveState('error');
        return;
      }
      const payload = {
        language: lang,
        issue_type: issueType,
        raw_transcript: transcript,
        summary,
        draft,
        locality: answers.locality ?? null,
        landmark: answers.landmark ?? null,
        duration: answers.duration ?? null,
        scope: answers.scope ?? null,
        extra_details: null,
      };
      const { error } = await supabase.from('complaints').insert(payload);
      if (error) throw error;
      setSaveState('saved');
    } catch {
      setSaveState('error');
    }
  }

  const loc = answers.locality?.trim();
  const landmark = answers.landmark?.trim();
  const duration = answers.duration?.trim();
  const scope = answers.scope?.trim();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="flex items-center justify-between px-4 py-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
            aria-label={t('back', lang)}
          >
            <ArrowLeft size={22} />
          </button>
          <span className="font-semibold text-slate-700">
            {t('summaryTitle', lang)}
          </span>
          <button
            type="button"
            onClick={onStartNew}
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
            aria-label={t('startNew', lang)}
          >
            <Plus size={22} />
          </button>
        </div>
      </div>

      <div className="flex-1 px-6 py-6 space-y-5">
        {/* Issue card */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sunoza-fade-up">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">
              {issueLabel(issueType, lang)}
            </span>
          </div>
          <h2 className="mt-3 text-lg font-bold text-slate-800">
            {issueLabel(issueType, lang)}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{summary}</p>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <DetailRow
              icon={<MapPin size={16} />}
              label={t('location', lang)}
              value={loc ?? landmark ? [loc, landmark].filter(Boolean).join(', ') : null}
              fallback={t('notProvided', lang)}
            />
            <DetailRow
              icon={<Clock size={16} />}
              label={t('duration', lang)}
              value={duration ?? null}
              fallback={t('notProvided', lang)}
            />
            <DetailRow
              icon={<Layers size={16} />}
              label={t('scope', lang)}
              value={scope ?? null}
              fallback={t('notProvided', lang)}
            />
          </div>
        </div>

        {/* Next step */}
        <div className="rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200 sunoza-fade-up">
          <div className="flex items-center gap-2 text-amber-800">
            <Lightbulb size={18} />
            <span className="font-semibold">{t('nextStep', lang)}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-amber-900">{nextStep}</p>
        </div>

        {/* Draft */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sunoza-fade-up">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800">{t('complaintDraft', lang)}</h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setEditingDraft((e) => !e)}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <Edit3 size={15} />
                {t('edit', lang)}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1.5 text-sm font-semibold text-sky-700 hover:bg-sky-100"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                {copied ? t('copied', lang) : t('copy', lang)}
              </button>
            </div>
          </div>

          {editingDraft ? (
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={10}
              className="mt-3 w-full resize-y rounded-xl border border-slate-200 p-3 text-sm leading-relaxed text-slate-700 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
            />
          ) : (
            <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700 font-sans">
              {draft}
            </pre>
          )}
        </div>

        {/* Checklist */}
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sunoza-fade-up">
          <div className="flex items-center gap-2">
            <ListChecks size={18} className="text-emerald-600" />
            <h3 className="font-bold text-slate-800">{t('checklist', lang)}</h3>
          </div>
          <ul className="mt-3 space-y-2">
            {checklist.map((item, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => toggleChecklist(i)}
                  className="flex w-full items-start gap-3 rounded-xl p-2 text-left transition-colors hover:bg-slate-50"
                >
                  <span
                    className={[
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all',
                      item.done
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-slate-300 bg-white',
                    ].join(' ')}
                  >
                    {item.done && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span
                    className={[
                      'text-sm',
                      item.done ? 'text-slate-400 line-through' : 'text-slate-700',
                    ].join(' ')}
                  >
                    {item.text[lang]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Authority note */}
        <div className="flex items-start gap-2 rounded-2xl bg-slate-100 p-4 text-xs leading-relaxed text-slate-600 sunoza-fade-up">
          <AlertTriangle size={16} className="mt-0.5 shrink-0 text-slate-500" />
          <p>{t('authorityNote', lang)}</p>
        </div>

        {/* Save / new */}
        <div className="space-y-3 pt-1 sunoza-fade-up">
          {saveState === 'saved' ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-50 px-6 py-4 font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <Check size={20} />
              {t('savedTitle', lang)}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSave}
              disabled={saveState === 'saving'}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-emerald-500/30 transition-all hover:from-emerald-600 hover:to-teal-700 active:scale-[0.98] disabled:opacity-60"
            >
              {saveState === 'saving' ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <Check size={20} />
              )}
              {saveState === 'saving' ? t('saving', lang) : t('save', lang)}
            </button>
          )}

          {saveState === 'error' && (
            <p className="text-center text-sm text-rose-600">{t('saveFailed', lang)}</p>
          )}

          <button
            type="button"
            onClick={onStartNew}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-6 py-4 text-lg font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition-all hover:bg-slate-50 active:scale-[0.98]"
          >
            <RotateCcw size={20} />
            {t('startNew', lang)}
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
  fallback,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
  fallback: string;
}) {
  const missing = !value;
  return (
    <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
      <span className="text-slate-400">{icon}</span>
      <div className="min-w-0">
        <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
          {label}
        </div>
        <div
          className={[
            'truncate text-sm font-medium',
            missing ? 'text-slate-400 italic' : 'text-slate-700',
          ].join(' ')}
        >
          {missing ? fallback : value}
        </div>
      </div>
    </div>
  );
}
