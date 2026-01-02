import { useEffect, useRef, useState } from "react";

type OnSentence = (text: string) => void;

export function useSpeech(onSentence: OnSentence, sourceLang = "en-US") {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState<boolean>(true);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = sourceLang || "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript.trim();
        if (result.isFinal) {
          // Split by sentence-ending punctuation to get sentence-level segments
          const parts = text
            .split(/(?<=[.!?])\s+/)
            .map((s: string) => s.trim())
            .filter(Boolean);
          parts.forEach((p: string) => onSentence(p));
        }
      }
    };

    recognition.onerror = (e: any) => {
      console.error("SpeechRecognition error", e);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch (e) {
        /* ignore */
      }
      recognitionRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onSentence, sourceLang]);

  useEffect(() => {
    try {
      if (recognitionRef.current) {
        recognitionRef.current.lang = sourceLang;
      }
    } catch (e) {
      // ignore
    }
  }, [sourceLang]);

  const start = async () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.start();
      setListening(true);
    } catch (e) {
      console.warn(e);
    }
  };

  const stop = () => {
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (e) {
      /* ignore */
    }
    setListening(false);
  };

  return { start, stop, listening, supported };
}
