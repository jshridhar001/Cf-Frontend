import { useEffect, useRef, useState } from 'react';

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly [index: number]: { transcript: string };
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  readonly error: string;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const speechWindow = window as Window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export interface UseSpeechToTextOptions {
  lang?: string;
  onResult: (transcript: string) => void;
  onError?: (message: string) => void;
}

export interface UseSpeechToTextResult {
  isSupported: boolean;
  isListening: boolean;
  start: () => void;
  stop: () => void;
}

export function useSpeechToText({
  lang = 'hi-IN',
  onResult,
  onError,
}: UseSpeechToTextOptions): UseSpeechToTextResult {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldListenRef = useRef(false);
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);
  const langRef = useRef(lang);
  const isSupported = isSpeechRecognitionSupported();

  onResultRef.current = onResult;
  onErrorRef.current = onError;
  langRef.current = lang;

  const stop = useRef(() => {
    shouldListenRef.current = false;
    setIsListening(false);
    const recognition = recognitionRef.current;
    if (!recognition) return;
    try {
      recognition.stop();
    } catch {
      // ignore if recognition was not started
    }
  }).current;

  const start = useRef(() => {
    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor) {
      onErrorRef.current?.('Speech recognition is not supported in this browser.');
      return;
    }

    if (shouldListenRef.current) return;

    const recognition = recognitionRef.current ?? new SpeechRecognitionCtor();
    recognitionRef.current = recognition;
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = langRef.current;

    recognition.onresult = (event) => {
      let finalTranscript = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result?.isFinal) {
          finalTranscript += result[0]?.transcript ?? '';
        }
      }

      const trimmed = finalTranscript.trim();
      if (trimmed) {
        onResultRef.current(trimmed);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'aborted' || event.error === 'no-speech') {
        return;
      }

      shouldListenRef.current = false;
      setIsListening(false);

      const message =
        event.error === 'not-allowed'
          ? 'Microphone permission was denied.'
          : event.error === 'audio-capture'
            ? 'No microphone was found.'
            : `Speech recognition failed (${event.error}).`;

      onErrorRef.current?.(message);
    };

    recognition.onend = () => {
      if (!shouldListenRef.current) {
        setIsListening(false);
        return;
      }

      // Chrome ends recognition after pauses even with continuous=true; restart while active.
      try {
        recognition.start();
      } catch {
        shouldListenRef.current = false;
        setIsListening(false);
      }
    };

    shouldListenRef.current = true;
    setIsListening(true);

    try {
      recognition.start();
    } catch {
      shouldListenRef.current = false;
      setIsListening(false);
      onErrorRef.current?.('Could not start speech recognition.');
    }
  }).current;

  useEffect(() => {
    return () => {
      shouldListenRef.current = false;
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      if (!recognition) return;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // ignore abort errors during teardown
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    start,
    stop,
  };
}
