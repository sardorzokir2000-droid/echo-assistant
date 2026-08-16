import { useState, useCallback, useRef } from 'react';
import VoiceCore from './components/VoiceCore';
import TranscriptLog from './components/TranscriptLog';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { askEcho } from './api/gemini';
import './styles/global.scss';
import './App.scss';

export default function App() {
  const [log, setLog] = useState([]);
  const [appState, setAppState] = useState('idle'); // idle | listening | thinking | speaking
  const [error, setError] = useState(null);
  const historyRef = useRef([]); // raw {role, content} pairs sent to the API

  const { speak, speaking } = useSpeechSynthesis({ lang: 'ru-RU' });

  const handleFinalTranscript = useCallback(
    async (text) => {
      if (!text) return;
      setError(null);

      const userEntry = { id: crypto.randomUUID(), role: 'user', text };
      setLog((prev) => [...prev, userEntry]);
      historyRef.current = [...historyRef.current, { role: 'user', content: text }];

      setAppState('thinking');

      try {
        const reply = await askEcho(historyRef.current);
        historyRef.current = [...historyRef.current, { role: 'assistant', content: reply }];

        const echoEntry = { id: crypto.randomUUID(), role: 'assistant', text: reply };
        setLog((prev) => [...prev, echoEntry]);

        setAppState('speaking');
        speak(reply);
      } catch (err) {
        const message = err.message || '';
        if (message.includes('429')) {
          setError('Слишком много запросов подряд — подожди минуту');
        } else if (message.includes('GEMINI_API_KEY')) {
          setError('Ключ не настроен на сервере — проверь Environment Variables в Vercel');
        } else {
          setError('Не получилось связаться с сервером. Попробуй ещё раз');
        }
        setAppState('idle');
      }
    },
    [speak]
  );

  const { listening, interimText, supported, start, stop } = useSpeechRecognition({
    lang: 'ru-RU',
    onResult: handleFinalTranscript,
  });

  const handlePress = () => {
    if (listening) {
      stop();
      setAppState('idle');
      return;
    }
    if (appState === 'thinking' || speaking) return;
    setAppState('listening');
    start();
  };

  // keep appState in sync once speaking actually finishes
  if (!speaking && appState === 'speaking') {
    setAppState('idle');
  }

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__brand">ECHO</div>
        <div className="app__brand-sub">v1.0 // персональный ассистент</div>
      </header>

      <div className="app__stage">
        <VoiceCore state={appState} onPress={handlePress} supported={supported} />
        {error && <p className="app__error">{error}</p>}
      </div>

      <TranscriptLog log={log} interimText={listening ? interimText : ''} />
    </div>
  );
}
