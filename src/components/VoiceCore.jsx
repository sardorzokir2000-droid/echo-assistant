import { motion } from 'framer-motion';
import './VoiceCore.scss';

const STATE_LABEL = {
  idle: 'ОЖИДАНИЕ',
  listening: 'СЛУШАЮ',
  thinking: 'ОБРАБОТКА',
  speaking: 'ОТВЕТ',
};

export default function VoiceCore({ state, onPress, supported }) {
  return (
    <div className="voice-core">
      <div className="voice-core__coords">
        <span>SYS.ECHO_01</span>
        <span>{STATE_LABEL[state]}</span>
      </div>

      <button
        className={`voice-core__ring-wrap voice-core__ring-wrap--${state}`}
        onClick={onPress}
        disabled={!supported}
        aria-label="Активировать голосовой ввод"
      >
        {/* tick marks like a targeting reticle */}
        <svg className="voice-core__ticks" viewBox="0 0 240 240">
          {Array.from({ length: 24 }).map((_, i) => {
            const angle = (i / 24) * 360;
            const isMajor = i % 6 === 0;
            return (
              <line
                key={i}
                x1="120"
                y1={isMajor ? 6 : 12}
                x2="120"
                y2={isMajor ? 18 : 20}
                transform={`rotate(${angle} 120 120)`}
                className={isMajor ? 'tick tick--major' : 'tick'}
              />
            );
          })}
        </svg>

        <motion.div
          className="voice-core__ring voice-core__ring--outer"
          animate={
            state === 'listening'
              ? { scale: [1, 1.06, 1], opacity: [0.5, 0.9, 0.5] }
              : state === 'thinking'
              ? { rotate: 360 }
              : { scale: 1, opacity: 0.4 }
          }
          transition={
            state === 'listening'
              ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
              : state === 'thinking'
              ? { duration: 2.2, repeat: Infinity, ease: 'linear' }
              : { duration: 0.4 }
          }
        />

        <motion.div
          className="voice-core__ring voice-core__ring--mid"
          animate={
            state === 'speaking'
              ? { scale: [1, 1.1, 0.96, 1.05, 1] }
              : { scale: 1 }
          }
          transition={
            state === 'speaking'
              ? { duration: 0.9, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.3 }
          }
        />

        <div className="voice-core__core">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M19 11a7 7 0 0 1-14 0M12 18v3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </button>

      {!supported && (
        <p className="voice-core__warning">
          Голосовой ввод не поддерживается — открой в Chrome
        </p>
      )}
    </div>
  );
}
