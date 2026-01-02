import { useEffect, useState, useCallback } from "react";
import "./App.css";
import { useSpeech } from "./hooks/useSpeech";
import socket, {
  sendTranslate,
  onTranslation,
  onTranslationError,
  onConnect,
  onDisconnect,
} from "./socket";

type Sentence = {
  id: string;
  text: string;
  translatedText?: string;
  status: "pending" | "done" | "error";
  createdAt: string;
};

function App() {
  const [sentences, setSentences] = useState<Sentence[]>([]);
  const [connected, setConnected] = useState(false);
  const languageOptions = [
    { label: "English", code: "en-US", name: "English" },
    { label: "Arabic", code: "ar-SA", name: "Arabic" },
    { label: "French", code: "fr-FR", name: "French" },
    { label: "Spanish", code: "es-ES", name: "Spanish" },
  ];

  const [sourceLang, setSourceLang] = useState<string>(languageOptions[0].code);
  const [targetLanguage, setTargetLanguage] = useState<string>(
    languageOptions[3].name
  );

  const handleSentence = useCallback(
    (text: string) => {
      const id = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
      const s: Sentence = {
        id,
        text,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      setSentences((prev) => [s, ...prev]);
      sendTranslate(id, text, targetLanguage);
    },
    [targetLanguage]
  );

  const { start, stop, listening, supported } = useSpeech(
    handleSentence,
    sourceLang
  );

  useEffect(() => {
    onConnect(() => setConnected(true));
    onDisconnect(() => setConnected(false));

    onTranslation((data) => {
      setSentences((prev) =>
        prev.map((p) =>
          p.id === data.id
            ? { ...p, translatedText: data.translatedText, status: "done" }
            : p
        )
      );
    });

    onTranslationError((err) => {
      setSentences((prev) =>
        prev.map((p) => (p.id === err.id ? { ...p, status: "error" } : p))
      );
      console.error("Translation error:", err);
    });

    return () => {
      // cleanup listeners if needed
      try {
        socket.off("translation");
        socket.off("translation-error");
        socket.off("connect");
        socket.off("disconnect");
      } catch (e) {
        console.warn(e);
      }
    };
  }, []);

  return (
    <div className="app-root">
      <header>
        <h1>Realtime Voice Translator</h1>
        <div className="status">
          Socket:{" "}
          {connected ? (
            <span className="ok">Connected</span>
          ) : (
            <span className="bad">Disconnected</span>
          )}
        </div>
      </header>

      <main>
        <section className="controls">
          <div className="lang-row">
            <label>
              Source:
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
              >
                {languageOptions.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Target:
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
              >
                {languageOptions.map((l) => (
                  <option key={l.name} value={l.name}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              onClick={() => (listening ? stop() : start())}
              className="primary"
            >
              {listening ? "Stop Recording" : "Start Recording"}
            </button>

            <div className="note">
              Target: {targetLanguage} • Speech API supported:{" "}
              {supported ? "yes" : "no"}
            </div>
          </div>
        </section>

        <section className="list">
          {sentences.length === 0 && (
            <div className="empty">No sentences yet — start speaking.</div>
          )}
          {sentences.map((s) => (
            <article key={s.id} className="sentence">
              <div className="original">{s.text}</div>
              <div className="translated">
                {s.status === "pending" ? (
                  <em>Translating...</em>
                ) : (
                  s.translatedText
                )}
              </div>
              <div className={`tag ${s.status}`}>{s.status}</div>
            </article>
          ))}
        </section>
      </main>

      <footer>
        <small>
          Local demo with Ollama (Mistral) backend. See README for setup.
        </small>
      </footer>
    </div>
  );
}

export default App;
