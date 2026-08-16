import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './TranscriptLog.scss';

export default function TranscriptLog({ log, interimText }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [log, interimText]);

  return (
    <div className="transcript-log">
      <div className="transcript-log__header">
        <span>LOG</span>
        <span className="transcript-log__count">{String(log.length).padStart(3, '0')}</span>
      </div>

      <div className="transcript-log__body">
        {log.length === 0 && !interimText && (
          <p className="transcript-log__empty">Нажми на ядро и скажи что-нибудь</p>
        )}

        <AnimatePresence initial={false}>
          {log.map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`transcript-log__entry transcript-log__entry--${entry.role}`}
            >
              <span className="transcript-log__tag">
                {entry.role === 'user' ? 'ТЫ' : 'ECHO'}
              </span>
              <p>{entry.text}</p>
            </motion.div>
          ))}
        </AnimatePresence>

        {interimText && (
          <div className="transcript-log__entry transcript-log__entry--user transcript-log__entry--interim">
            <span className="transcript-log__tag">ТЫ</span>
            <p>{interimText}</p>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
