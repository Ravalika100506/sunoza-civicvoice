import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  Keyboard,
  RefreshCw,
  MessageSquareText,
  Sparkles,
  X,
} from 'lucide-react';
import type { LangCode } from '@/lib/i18n';
import { LANGUAGES, t } from '@/lib/i18n';
import type { SpeechErrorCode } from '@/hooks/useSpeechRecognition';
import { MicButton } from './MicButton';
import {
  FOLLOW_UPS,
  SAMPLE_SCENARIOS,
  classifyIssue,
  issueLabel,
  type FollowUpQuestion,
  type IssueType,
} from '@/lib/civic';

export type VoiceStage = 'capture' | 'confirm' | 'followup';

export interface CollectedAnswers {
  [key: string]: string;
}

interface SpeechSurface {
  supported: boolean;
  listening: boolean;
  interim: string;
  finalText: string;
  error: SpeechErrorCode | null;
  start: () => void;
  stop: () => void;
  reset: () => void;
  setFinalText: (s: string) => void;
}

/** Map a speech error code to a localised, user-friendly message. */
function errorMessage(code: SpeechErrorCode, lang: LangCode): string {
  switch (code) {
    case 'not-supported':
      return t('errNotSupported', lang);
    case 'permission-denied':
      return t('errPermission', lang);
    case 'no-speech':
      return t('errNoSpeech', lang);
    case 'audio-capture':
      return t('errAudio', lang);
    case 'network':
      return t('errNetwork', lang);
    case 'start-failed':
      return t('errStartFailed', lang);
    default:
      return t('errUnknown', lang);
  }
}

interface VoiceScreenProps {
  lang: LangCode;
  onChangeLang: (l: LangCode) => void;
  onBack: () => void;
  speech: SpeechSurface;
  onComplete: (data: {
    issueType: IssueType;
    transcript: string;
    answers: CollectedAnswers;
  }) => void;
}

export function VoiceScreen({
  lang,
  onChangeLang,
  onBack,
  speech,
  onComplete,
}: VoiceScreenProps) {
  const [stage, setStage] = useState<VoiceStage>('capture');
  const [editing, setEditing] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [issueType, setIssueType] = useState<IssueType | null>(null);
  const [answers, setAnswers] = useState<CollectedAnswers>({});
  const [followUpIndex, setFollowUpIndex] = useState(0);
  const [followUpAnswer, setFollowUpAnswer] = useState('');

  // When language changes, reset speech hook state.
  useEffect(() => {
    speech.reset();
    setStage('capture');
    setIssueType(null);
    setAnswers({});
    setFollowUpIndex(0);
    setFollowUpAnswer('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const displayText = speech.finalText || (editing ? typedText : '');

  function handleMicToggle() {
    if (speech.listening) {
      speech.stop();
    } else {
      speech.reset();
      setTypedText('');
      speech.start();
    }
  }

  function handleConfirm() {
    const text = (speech.finalText || typedText).trim();
    if (!text) return;
    const match = classifyIssue(text);
    setIssueType(match.type);
    setStage('followup');
    setFollowUpIndex(0);
    setFollowUpAnswer('');
  }

  function handleUseTyped() {
    if (typedText.trim()) {
      speech.setFinalText(typedText.trim());
      setEditing(false);
    }
  }

  // --- Follow-up flow ---
  const followUps: FollowUpQuestion[] = issueType
    ? FOLLOW_UPS[issueType]
    : [];
  const currentQuestion = followUps[followUpIndex];
  const isLastQuestion = followUpIndex >= followUps.length - 1;

  function handleFollowUpMicToggle() {
    if (speech.listening) {
      speech.stop();
    } else {
      speech.reset();
      setFollowUpAnswer('');
      speech.start();
    }
  }

  // While in follow-up stage, route final speech into the follow-up answer box.
  useEffect(() => {
    if (stage === 'followup' && speech.finalText) {
      setFollowUpAnswer((prev) =>
        prev ? prev + ' ' + speech.finalText : speech.finalText,
      );
      speech.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, speech.finalText]);

  function handleNextFollowUp() {
    const key = currentQuestion?.key;
    if (key && followUpAnswer.trim()) {
      setAnswers((prev) => ({ ...prev, [key]: followUpAnswer.trim() }));
    }
    if (isLastQuestion) {
      const finalAnswers = {
        ...answers,
        ...(key && followUpAnswer.trim() ? { [key]: followUpAnswer.trim() } : {}),
      };
      const transcript = (speech.finalText || typedText).trim();
      onComplete({
        issueType: issueType ?? 'other',
        transcript,
        answers: finalAnswers,
      });
    } else {
      setFollowUpIndex((i) => i + 1);
      setFollowUpAnswer('');
    }
  }

  function handleSkipFollowUp() {
    if (isLastQuestion) {
      const transcript = (speech.finalText || typedText).trim();
      onComplete({
        issueType: issueType ?? 'other',
        transcript,
        answers,
      });
    } else {
      setFollowUpIndex((i) => i + 1);
      setFollowUpAnswer('');
    }
  }

  function handlePrevFollowUp() {
    if (followUpIndex > 0) {
      const prevKey = followUps[followUpIndex - 1]?.key;
      setFollowUpIndex((i) => i - 1);
      // Restore the previously given answer so the user can edit it, and keep
      // the rest of the collected answers intact (context is preserved).
      setFollowUpAnswer(prevKey && answers[prevKey] ? answers[prevKey] : '');
      speech.reset();
    }
  }

  // Sample scenarios are a typing aid only — they prefill the editable
  // textarea. They never inject text as if it came from the microphone, so we
  // never fake successful recognition.
  function handleUseSample(sample: string) {
    setTypedText(sample);
    setEditing(true);
    setStage('confirm');
  }

  const errorText =
    speech.error && speech.error !== 'aborted'
      ? errorMessage(speech.error, lang)
      : null;

  const showNotClear =
    stage === 'capture' &&
    !speech.listening &&
    speech.finalText.trim().length === 0 &&
    (speech.error === 'no-speech' ||
      speech.error === 'audio-capture' ||
      speech.error === 'network' ||
      speech.error === 'start-failed' ||
      speech.error === 'unknown');

  return (
    <div className="min-h-screen flex flex-col">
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
          <div className="flex items-center gap-1.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => onChangeLang(l.code)}
                className={[
                  'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                  l.code === lang
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                ].join(' ')}
              >
                {l.flag}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 px-6 py-6 flex flex-col">
        {/* Stage: capture */}
        {stage === 'capture' && (
          <CaptureStage
            lang={lang}
            supported={speech.supported}
            listening={speech.listening}
            interim={speech.interim}
            finalText={speech.finalText}
            notClear={showNotClear}
            errorText={errorText}
            errorCode={speech.error}
            onMicToggle={handleMicToggle}
            onUseSample={handleUseSample}
            onTypeInstead={() => {
              setTypedText(speech.finalText);
              setEditing(true);
              setStage('confirm');
            }}
          />
        )}

        {/* Stage: confirm transcript */}
        {stage === 'confirm' && (
          <ConfirmStage
            lang={lang}
            text={displayText}
            interim={speech.interim}
            listening={speech.listening}
            editing={editing}
            typedText={typedText}
            onToggleEdit={() => {
              setEditing((e) => !e);
              setTypedText(speech.finalText);
            }}
            onTypedChange={setTypedText}
            onUseTyped={handleUseTyped}
            onRetry={() => {
              speech.reset();
              setTypedText('');
              setStage('capture');
            }}
            onMicToggle={handleMicToggle}
            onConfirm={handleConfirm}
          />
        )}

        {/* Stage: follow-up */}
        {stage === 'followup' && currentQuestion && (
          <FollowUpStage
            lang={lang}
            question={currentQuestion}
            index={followUpIndex}
            total={followUps.length}
            issueType={issueType ?? 'other'}
            answer={followUpAnswer}
            onAnswerChange={setFollowUpAnswer}
            listening={speech.listening}
            interim={speech.interim}
            onMicToggle={handleFollowUpMicToggle}
            onNext={handleNextFollowUp}
            onPrev={handlePrevFollowUp}
            onSkip={handleSkipFollowUp}
            isFirst={followUpIndex === 0}
            isLast={isLastQuestion}
          />
        )}
      </div>
    </div>
  );
}

// ---------------- Capture stage ----------------

interface CaptureStageProps {
  lang: LangCode;
  supported: boolean;
  listening: boolean;
  interim: string;
  finalText: string;
  notClear: boolean;
  errorText: string | null;
  errorCode: SpeechErrorCode | null;
  onMicToggle: () => void;
  onUseSample: (s: string) => void;
  onTypeInstead: () => void;
}

function CaptureStage({
  lang,
  supported,
  listening,
  interim,
  finalText,
  notClear,
  errorText,
  errorCode,
  onMicToggle,
  onUseSample,
  onTypeInstead,
}: CaptureStageProps) {
  const permissionDenied = errorCode === 'permission-denied';
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center">
      <div className="sunoza-fade-up flex flex-col items-center">
        <h2 className="text-2xl font-bold text-slate-800">
          {t('micPrompt', lang)}
        </h2>
        <p className="mt-2 text-slate-500">
          {listening ? t('stopListening', lang) : t('tapMicTip', lang)}
        </p>

        <div className="mt-10">
          <MicButton
            listening={listening}
            disabled={!supported}
            onClick={onMicToggle}
            label={t('micPrompt', lang)}
          />
        </div>

        {/* live transcript preview */}
        {(interim || finalText) && (
          <div className="mt-8 w-full max-w-md rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-100 sunoza-fade-up">
            <div className="text-xs font-semibold uppercase tracking-wide text-sky-600">
              {t('youSaid', lang)}
            </div>
            <p className="mt-1 text-[15px] text-slate-700">
              {finalText}{' '}
              <span className="text-slate-400">{interim}</span>
            </p>
          </div>
        )}

        {listening && (
          <div className="mt-6 flex items-center gap-1.5 text-sky-600">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="sunoza-wave-bar h-5 w-1.5 rounded-full bg-sky-500"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
            ))}
            <span className="ml-2 text-sm font-medium">{t('listening', lang)}</span>
          </div>
        )}

        {/* Error / permission / unsupported states */}
        {!supported && (
          <div className="mt-6 max-w-sm rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
            {t('errNotSupported', lang)}
          </div>
        )}

        {supported && permissionDenied && (
          <div className="mt-6 max-w-sm rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200 sunoza-fade-up">
            <div className="font-semibold">{t('grantMic', lang)}</div>
            <p className="mt-1">{errorText}</p>
            <button
              type="button"
              onClick={onTypeInstead}
              className="mt-3 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
            >
              {t('typeInstead', lang)}
            </button>
          </div>
        )}

        {supported && notClear && !permissionDenied && (
          <div className="mt-6 max-w-sm rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200 sunoza-fade-up">
            {errorText ?? t('notClear', lang)}
          </div>
        )}

        {/* When real speech produced a transcript, show a continue button */}
        {finalText.trim() && !listening && (
          <button
            type="button"
            onClick={() => onUseSample('')}
            className="mt-6 flex items-center gap-2 rounded-full bg-sky-500 px-6 py-3 font-semibold text-white shadow-md transition-colors hover:bg-sky-600"
          >
            {t('confirm', lang)}
            <ArrowRight size={18} />
          </button>
        )}
      </div>

      {/* Sample scenarios — a typing aid when the mic is unavailable or fails.
          These prefill the editable textbox; they never simulate recognition. */}
      <div className="mt-12 w-full max-w-md sunoza-fade-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <Sparkles size={14} />
          <span>Sample scenarios</span>
        </div>
        <div className="mt-2 space-y-2">
          {SAMPLE_SCENARIOS[lang].map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onUseSample(s)}
              className="flex w-full items-start gap-2 rounded-xl bg-white px-4 py-3 text-left text-sm text-slate-600 shadow-sm ring-1 ring-slate-100 transition-all hover:ring-sky-200 hover:text-sky-700"
            >
              <MessageSquareText size={16} className="mt-0.5 shrink-0 text-sky-400" />
              <span>{s}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------------- Confirm stage ----------------

interface ConfirmStageProps {
  lang: LangCode;
  text: string;
  interim: string;
  listening: boolean;
  editing: boolean;
  typedText: string;
  onToggleEdit: () => void;
  onTypedChange: (s: string) => void;
  onUseTyped: () => void;
  onRetry: () => void;
  onMicToggle: () => void;
  onConfirm: () => void;
}

function ConfirmStage({
  lang,
  text,
  interim,
  listening,
  editing,
  typedText,
  onToggleEdit,
  onTypedChange,
  onUseTyped,
  onRetry,
  onMicToggle,
  onConfirm,
}: ConfirmStageProps) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="sunoza-fade-up">
        <h2 className="text-xl font-bold text-slate-800">{t('youSaid', lang)}</h2>
        <p className="mt-1 text-sm text-slate-500">{t('confirmOrEdit', lang)}</p>
      </div>

      <div className="mt-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100 sunoza-fade-up">
        {editing ? (
          <div>
            <textarea
              value={typedText}
              onChange={(e) => onTypedChange(e.target.value)}
              placeholder={t('typeHere', lang)}
              rows={4}
              className="w-full resize-none rounded-xl border border-slate-200 p-3 text-[15px] text-slate-700 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
              autoFocus
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onToggleEdit}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100"
              >
                {t('cancel', lang)}
              </button>
              <button
                type="button"
                onClick={onUseTyped}
                className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600"
              >
                {t('save', lang)}
              </button>
            </div>
          </div>
        ) : (
          <p className="text-[16px] leading-relaxed text-slate-700">
            {text}
            {interim && <span className="text-slate-400"> {interim}</span>}
            {!text && !interim && (
              <span className="text-slate-400 italic">
                {t('emptyTranscript', lang)}
              </span>
            )}
          </p>
        )}
      </div>

      {!editing && (
        <div className="mt-4 flex flex-wrap gap-2 sunoza-fade-up">
          <button
            type="button"
            onClick={onMicToggle}
            className={[
              'flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors',
              listening
                ? 'bg-rose-500 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200',
            ].join(' ')}
          >
            <RefreshCw size={16} />
            {t('retry', lang)}
          </button>
          <button
            type="button"
            onClick={onToggleEdit}
            className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            <Keyboard size={16} />
            {t('typeInstead', lang)}
          </button>
          <button
            type="button"
            onClick={onToggleEdit}
            className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            <Edit3 size={16} />
            {t('edit', lang)}
          </button>
        </div>
      )}

      <div className="mt-auto pt-8 sunoza-fade-up">
        <button
          type="button"
          onClick={onConfirm}
          disabled={!text.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-600 px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-sky-500/30 transition-all hover:from-sky-600 hover:to-cyan-700 active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
        >
          <Check size={22} />
          {t('confirm', lang)}
        </button>
      </div>
    </div>
  );
}

// ---------------- Follow-up stage ----------------

interface FollowUpStageProps {
  lang: LangCode;
  question: FollowUpQuestion;
  index: number;
  total: number;
  issueType: IssueType;
  answer: string;
  onAnswerChange: (s: string) => void;
  listening: boolean;
  interim: string;
  onMicToggle: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
  isFirst: boolean;
  isLast: boolean;
}

function FollowUpStage({
  lang,
  question,
  index,
  total,
  issueType,
  answer,
  onAnswerChange,
  listening,
  interim,
  onMicToggle,
  onNext,
  onPrev,
  onSkip,
  isFirst,
  isLast,
}: FollowUpStageProps) {
  return (
    <div className="flex flex-1 flex-col">
      {/* progress dots */}
      <div className="flex items-center gap-2 sunoza-fade-up">
        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700">
          {issueLabel(issueType, lang)}
        </span>
        <div className="ml-auto flex items-center gap-1.5">
          {Array.from({ length: total }).map((_, i) => (
            <span
              key={i}
              className={[
                'h-1.5 rounded-full transition-all',
                i === index ? 'w-6 bg-sky-500' : i < index ? 'w-1.5 bg-sky-300' : 'w-1.5 bg-slate-200',
              ].join(' ')}
            />
          ))}
        </div>
      </div>

      <div className="mt-6 sunoza-fade-up">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-sky-600">
          <Sparkles size={14} />
          <span>
            {t('followUpIntro', lang)} ({index + 1}/{total})
          </span>
        </div>
        <h2 className="mt-2 text-2xl font-bold leading-snug text-slate-800">
          {question.question[lang]}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {t('answerByVoiceOrType', lang)} · {question.hint[lang]}
        </p>
      </div>

      {/* Answer area */}
      <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-100 sunoza-fade-up">
        <textarea
          value={answer}
          onChange={(e) => onAnswerChange(e.target.value)}
          placeholder={question.example[lang]}
          rows={3}
          className="w-full resize-none rounded-xl border border-slate-200 p-3 text-[15px] text-slate-700 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-200"
        />
        {interim && (
          <p className="mt-2 px-1 text-sm text-slate-400">{interim}</p>
        )}
      </div>

      {/* Mic for this answer */}
      <div className="mt-6 flex flex-col items-center sunoza-fade-up">
        <MicButton
          listening={listening}
          onClick={onMicToggle}
          label={t('micPrompt', lang)}
          size="lg"
        />
        {listening && (
          <div className="mt-4 flex items-center gap-1.5 text-sky-600">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="sunoza-wave-bar h-4 w-1.5 rounded-full bg-sky-500"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
            ))}
            <span className="ml-2 text-sm font-medium">{t('listening', lang)}</span>
          </div>
        )}
      </div>

      {/* Footer actions */}
      <div className="mt-auto pt-8 flex items-center gap-3 sunoza-fade-up">
        {!isFirst ? (
          <button
            type="button"
            onClick={onPrev}
            className="flex items-center gap-1.5 rounded-2xl bg-slate-100 px-5 py-4 font-semibold text-slate-600 transition-colors hover:bg-slate-200"
          >
            <ArrowLeft size={18} />
            {t('prev', lang)}
          </button>
        ) : (
          <button
            type="button"
            onClick={onSkip}
            className="flex items-center gap-1.5 rounded-2xl bg-slate-100 px-5 py-4 font-semibold text-slate-600 transition-colors hover:bg-slate-200"
          >
            <X size={18} />
            {t('skip', lang)}
          </button>
        )}
        <button
          type="button"
          onClick={onNext}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-600 px-6 py-4 text-lg font-semibold text-white shadow-lg shadow-sky-500/30 transition-all hover:from-sky-600 hover:to-cyan-700 active:scale-[0.98]"
        >
          {isLast ? t('finish', lang) : t('next', lang)}
          {isLast ? <Check size={20} /> : <ArrowRight size={20} />}
        </button>
      </div>
    </div>
  );
}
