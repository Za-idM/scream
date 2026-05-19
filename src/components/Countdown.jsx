import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Countdown({ onComplete }) {
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (count === 0) {
      const t = setTimeout(onComplete, 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center gap-6">
      <p
        className="text-lg tracking-widest uppercase opacity-60"
        style={{ fontFamily: 'Orbitron, monospace', color: 'var(--cyan)' }}
      >
        Get Ready
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={count}
          initial={{ scale: 2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.35 }}
          className="text-9xl font-black"
          style={{
            fontFamily: 'Orbitron, monospace',
            color: count === 0 ? '#00ff88' : 'var(--cyan)',
            textShadow: `0 0 40px ${count === 0 ? '#00ff88' : 'var(--cyan)'}`,
          }}
        >
          {count === 0 ? 'GO' : count}
        </motion.div>
      </AnimatePresence>

      <p className="text-sm opacity-40 tracking-widest">
        {count > 0 ? 'Calibrating ambient noise...' : 'SCREAM NOW'}
      </p>
    </div>
  );
}
