import { useCallback, useEffect, useRef, useState } from 'react';

// Minimal typings for the Web Speech API (not in the TS lib by default).
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}
interface ISpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}
type SpeechRecognitionCtor = new () => ISpeechRecognition;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Normalised error codes the UI can map to friendly per-language messages.
 * Raw Web Speech API error strings are folded into this stable set.
 */
export type SpeechErrorCode =
  | 'not-supported'      // browser has no SpeechRecognition
  | 'permission-denied'  // microphone permission blocked
  | 'no-speech'          // nothing audible was captured
  | 'audio-capture'      // microphone hardware problem
  | 'network'            // recognition service unreachable
  | 'aborted'            // user/system cancelled — not a real error
  | 'start-failed'       // start() threw synchronously
  | 'unknown';

function normalizeError(raw: string): SpeechErrorCode {
  switch (raw) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'permission-denied';
    case 'no-speech':
      return 'no-speech';
    case 'audio-capture-error':
      return 'audio-capture';
    case 'network':
      return 'network';
    case 'aborted':
      return 'aborted';
    default:
      return 'unknown';
  }
}

export interface UseSpeechRecognitionOptions {
  /** BCP-47 locale, e.g. "te-IN". Changing it re-arms the recogniser. */
  lang: string;
  /** Optional callback fired once for each finalised phrase. */
  onFinal?: (text: string) => void;
}

export interface SpeechRecognitionState {
  /** true when the browser exposes a SpeechRecognition implementation. */
  supported: boolean;
  /** true while the mic is actively listening. */
  listening: boolean;
  /** Live partial transcript shown as the user speaks. */
  interim: string;
  /** Accumulated final transcript. */
  finalText: string;
  /** Last error code, or null when everything is fine. */
  error: SpeechErrorCode | null;
  /** Begin listening. Resets any previous transcript + error first. */
  start: () => void;
  /** Stop listening gracefully (keeps final transcript). Not an error. */
  stop: () => void;
  /** Clear transcript, interim text and error. */
  reset: () => void;
  /** Programmatically set the final transcript (e.g. from typed text). */
  setFinalText: (t: string) => void;
}

export function useSpeechRecognition(
  opts: UseSpeechRecognitionOptions,
): SpeechRecognitionState {
  const { lang, onFinal } = opts;
  const supported = !!getRecognitionCtor();

  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [finalText, setFinalText] = useState('');
  const [error, setError] = useState<SpeechErrorCode | null>(null);

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const onFinalRef = useRef(onFinal);
  // Monotonic token. Each start() increments it; callbacks compare against the
  // token captured at creation time so a stale recogniser can't write state.
  const tokenRef = useRef(0);
  // True when WE called stop()/abort() — suppresses the "aborted" error path.
  const intentionalStopRef = useRef(false);

  useEffect(() => {
    onFinalRef.current = onFinal;
  }, [onFinal]);

  const stop = useCallback(() => {
    intentionalStopRef.current = true;
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    }
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setError('not-supported');
      return;
    }
    // Tear down any previous instance so a new lang takes effect and its
    // stale callbacks are ignored via the token check.
    intentionalStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    const myToken = ++tokenRef.current;
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      if (tokenRef.current !== myToken) return;
      intentionalStopRef.current = false;
      setListening(true);
      setError(null);
    };

    rec.onresult = (e: SpeechRecognitionEvent) => {
      if (tokenRef.current !== myToken) return;
      let interimStr = '';
      let finalStr = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const alt = res[0];
        if (res.isFinal) {
          finalStr += alt.transcript;
        } else {
          interimStr += alt.transcript;
        }
      }
      if (finalStr) {
        const trimmed = finalStr.trim();
        setFinalText((prev) => (prev ? prev + ' ' + trimmed : trimmed));
        setInterim('');
        onFinalRef.current?.(trimmed);
      } else {
        setInterim(interimStr);
      }
    };

    rec.onerror = (e: SpeechRecognitionErrorEvent) => {
      if (tokenRef.current !== myToken) return;
      const code = normalizeError(e.error || 'unknown');
      // An abort we requested ourselves is not an error to surface.
      if (code === 'aborted' && intentionalStopRef.current) {
        return;
      }
      setError(code);
      setListening(false);
      setInterim('');
    };

    rec.onend = () => {
      if (tokenRef.current !== myToken) return;
      setListening(false);
      setInterim('');
    };

    recognitionRef.current = rec;
    intentionalStopRef.current = false;
    try {
      rec.start();
    } catch {
      if (tokenRef.current === myToken) {
        setError('start-failed');
      }
    }
  }, [lang]);

  const reset = useCallback(() => {
    setFinalText('');
    setInterim('');
    setError(null);
  }, []);

  // Clean up on unmount.
  useEffect(() => {
    return () => {
      tokenRef.current += 1; // invalidate any in-flight callbacks
      intentionalStopRef.current = true;
      const rec = recognitionRef.current;
      if (rec) {
        try {
          rec.abort();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return {
    supported,
    listening,
    interim,
    finalText,
    error,
    start,
    stop,
    reset,
    setFinalText,
  };
}
