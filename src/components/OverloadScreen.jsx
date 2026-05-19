import { useEffect } from 'react';
import { motion } from 'framer-motion';

export default function OverloadScreen({ score, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ animation: 'flash 0.3s infinite' }}
    >
      <motion.h1
        className="text-6xl font-black text-center"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 12 }}
        style={{
          fontFamily: 'Orbitron, monospace',
          color: '#ffffff',
          textShadow: '0 0 60px #ff2244, 0 0 120px #ff4400',
        }}
      >
        ⚡ FACTORY OVERLOAD ⚡
      </motion.h1>

      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center"
      >
        <p className="text-xl opacity-70 tracking-widest mb-2" style={{ fontFamily: 'Share Tech Mono' }}>
          FINAL SCORE
        </p>
        <p
          className="text-8xl font-black"
          style={{
            fontFamily: 'Orbitron, monospace',
            color: '#ffdd00',
            textShadow: '0 0 40px #ffdd00',
          }}
        >
          {score}
        </p>
      </motion.div>

      <p className="text-sm opacity-40 tracking-widest animate-pulse">
        Uploading to leaderboard...
      </p>
    </motion.div>
  );
}
