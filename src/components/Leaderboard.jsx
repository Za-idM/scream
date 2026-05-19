import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getTopScores } from '../lib/supabase';

export default function Leaderboard({ currentScore, currentName, onPlayAgain }) {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTopScores(10)
      .then(setScores)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const rankColor = (i) => {
    if (i === 0) return '#ffdd00';
    if (i === 1) return '#c0c0c0';
    if (i === 2) return '#cd7f32';
    return 'var(--text)';
  };

  return (
    <motion.div
      className="flex flex-col items-center gap-6 w-full max-w-md"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h2
        className="text-3xl font-black tracking-widest"
        style={{ fontFamily: 'Orbitron, monospace', color: 'var(--cyan)' }}
      >
        LEADERBOARD
      </h2>

      {loading ? (
        <p className="opacity-40 tracking-widest animate-pulse">Loading scores...</p>
      ) : (
        <div className="w-full flex flex-col gap-2">
          {scores.map((entry, i) => {
            const isCurrentPlayer = entry.name === currentName && entry.score === currentScore;
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex items-center gap-4 px-4 py-3 rounded-xl"
                style={{
                  background: isCurrentPlayer
                    ? 'rgba(0, 229, 255, 0.12)'
                    : 'rgba(255,255,255,0.04)',
                  border: isCurrentPlayer
                    ? '1px solid rgba(0, 229, 255, 0.4)'
                    : '1px solid rgba(255,255,255,0.06)',
                }}
              >
                <span
                  className="text-lg font-black w-8 text-center"
                  style={{ fontFamily: 'Orbitron, monospace', color: rankColor(i) }}
                >
                  {i + 1}
                </span>
                <span className="flex-1 text-sm tracking-wide truncate" style={{ fontFamily: 'Share Tech Mono' }}>
                  {entry.name}
                  {isCurrentPlayer && (
                    <span className="ml-2 text-xs opacity-60" style={{ color: 'var(--cyan)' }}>← YOU</span>
                  )}
                </span>
                <span
                  className="text-lg font-bold"
                  style={{ fontFamily: 'Orbitron, monospace', color: rankColor(i) }}
                >
                  {entry.score}
                </span>
              </motion.div>
            );
          })}

          {scores.length === 0 && (
            <p className="text-center opacity-40 py-8">No scores yet. Be the first!</p>
          )}
        </div>
      )}

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onPlayAgain}
        className="mt-4 px-10 py-4 rounded-2xl text-lg font-black tracking-widest uppercase cursor-pointer"
        style={{
          fontFamily: 'Orbitron, monospace',
          background: 'linear-gradient(135deg, #00e5ff22, #9b59f522)',
          border: '2px solid var(--cyan)',
          color: 'var(--cyan)',
          boxShadow: '0 0 20px #00e5ff44',
        }}
      >
        Play Again
      </motion.button>
    </motion.div>
  );
}
