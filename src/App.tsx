import { useMemo, useState } from 'react';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { VoiceScreen, type CollectedAnswers } from '@/components/VoiceScreen';
import { SummaryScreen } from '@/components/SummaryScreen';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { LANGUAGES, type LangCode } from '@/lib/i18n';
import type { IssueType } from '@/lib/supabase';

type Stage = 'welcome' | 'voice' | 'summary';

interface CompletedData {
  issueType: IssueType;
  transcript: string;
  answers: CollectedAnswers;
}

function App() {
  const [lang, setLang] = useState<LangCode>('te');
  const [stage, setStage] = useState<Stage>('welcome');
  const [completed, setCompleted] = useState<CompletedData | null>(null);

  const bcp47 = useMemo(
    () => LANGUAGES.find((l) => l.code === lang)?.bcp47 ?? 'en-IN',
    [lang],
  );

  // The speech hook is created at the App level so its state survives the
  // transitions between the capture, confirm and follow-up sub-stages. We pass
  // its surface down to the VoiceScreen.
  const speech = useSpeechRecognition({ lang: bcp47 });

  function startVoice() {
    setStage('voice');
  }

  function handleComplete(data: CompletedData) {
    setCompleted(data);
    setStage('summary');
  }

  function handleStartNew() {
    setCompleted(null);
    speech.reset();
    setStage('welcome');
  }

  function handleChangeLang(l: LangCode) {
    setLang(l);
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-slate-50 shadow-sm">
      {stage === 'welcome' && (
        <WelcomeScreen
          lang={lang}
          onSelectLang={handleChangeLang}
          onStart={startVoice}
        />
      )}

      {stage === 'voice' && (
        <VoiceScreen
          lang={lang}
          onChangeLang={handleChangeLang}
          onBack={() => {
            speech.stop();
            setStage('welcome');
          }}
          speech={speech}
          onComplete={handleComplete}
        />
      )}

      {stage === 'summary' && completed && (
        <SummaryScreen
          lang={lang}
          issueType={completed.issueType}
          transcript={completed.transcript}
          answers={completed.answers}
          onBack={() => {
            setStage('voice');
          }}
          onStartNew={handleStartNew}
        />
      )}
    </div>
  );
}

export default App;
