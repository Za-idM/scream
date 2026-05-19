import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Cylinder from './components/Cylinder';
import Countdown from './components/Countdown';
import WarningLights from './components/WarningLights';
import PressureGauge from './components/PressureGauge';
import OverloadScreen from './components/OverloadScreen';
import Leaderboard from './components/Leaderboard';
import { initAudio, getVolume, getPeak, startCalibration, stopAudio, resetPeak } from './lib/audio';
import { saveScore } from './lib/supabase';

// Lazy-load heavy particles — only during active gameplay
const BackgroundEffects = lazy(() => import('./components/BackgroundEffects'));

// Game duration in seconds
const GAME_DURATION = 10;
// Volume threshold to count as "screaming"
const SCREAM_THRESHOLD = 0.1;

function getCylinderState(fill) {
  if (fill >= 1.0) return 'overload';
  if (fill >= 0.75) return 'extreme';
  if (fill >= 0.5) return 'high';
  if (fill >= 0.25) return 'medium';
  return 'low';
}

export default function App() {
  // Game states: idle | countdown | listening | calculating | overload | leaderboard
  const [gameState, setGameState] = useState('idle');
  const [fillLevel, setFillLevel] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [finalScore, setFinalScore] = useState(0);
  const [playerName, setPlayerName] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState('');

  const screamDurationRef = useRef(0);
  const rafRef = useRef(null);

  const cylinderState = getCylinderState(fillLevel);

  // ── Start flow ──────────────────────────────────────────────────────────────
  const handleStart = useCallback(async () => {
    if (!nameInput.trim()) {
      setError('Enter your name first');
      return;
    }
    setError('');
    setPlayerName(nameInput.trim());

    try {
      await initAudio();           // mic + AudioContext — inside click handler ✓
      setFillLevel(0);
      setTimeLeft(GAME_DURATION);
      screamDurationRef.current = 0;
      resetPeak();
      setGameState('countdown');
    } catch (err) {
      setError('Microphone access denied. Please allow mic and try again.');
      console.error(err);
    }
  }, [nameInput]);

  // ── After countdown finishes ─────────────────────────────────────────────
  const handleCountdownDone = useCallback(async () => {
    await startCalibration();     // 2s ambient noise measurement
    setGameState('listening');
  }, []);

  // ── Finish game ──────────────────────────────────────────────────────────
  const finishGame = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const peak = getPeak();
    const duration = screamDurationRef.current;
    const score = Math.round(peak * 100 * duration);
    setFinalScore(score);
    stopAudio();
    setGameState(peak >= 1.0 ? 'overload' : 'calculating');
  }, []);

  // ── Listening loop ───────────────────────────────────────────────────────
  useEffect(() => {
    if (gameState !== 'listening') return;

    const startTime = Date.now();
    let elapsed = 0;

    function loop() {
      const vol = getVolume();
      const peak = getPeak();
      elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.max(0, GAME_DURATION - elapsed);
      setTimeLeft(Math.ceil(remaining));

      // Accumulate scream duration
      if (vol > SCREAM_THRESHOLD) {
        screamDurationRef.current += 1 / 60; // ~60fps
      }

      // Cylinder shows live volume so it rises and falls with your voice
      setFillLevel(vol);

      if (peak >= 1.0) {
        // Overload triggered early
        finishGame();
        return;
      }

      if (remaining <= 0) {
        finishGame();
        return;
      }

      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [gameState, finishGame]);

  // ── Calculating → save score → leaderboard ───────────────────────────────
  useEffect(() => {
    if (gameState !== 'calculating') return;
    saveScore(playerName, finalScore)
      .catch(console.error)
      .finally(() => setGameState('leaderboard'));
  }, [gameState, playerName, finalScore]);

  // ── Overload → save score → leaderboard ─────────────────────────────────
  const handleOverloadDone = useCallback(() => {
    saveScore(playerName, finalScore)
      .catch(console.error)
      .finally(() => setGameState('leaderboard'));
  }, [playerName, finalScore]);

  // ── Play again ───────────────────────────────────────────────────────────
  const handlePlayAgain = useCallback(() => {
    setFillLevel(0);
    setFinalScore(0);
    setTimeLeft(GAME_DURATION);
    setGameState('idle');
  }, []);

  const showWarning = cylinderState === 'extreme' || cylinderState === 'overload';

  return (
    <div
      className={`relative w-full h-screen flex flex-col items-center justify-center overflow-hidden ${
        cylinderState === 'extreme' ? 'shake' : ''
      }`}
      style={{ background: 'var(--bg)' }}
    >
      {/* Background effects — lazy loaded, only during gameplay */}
      {(gameState === 'listening' || gameState === 'overload') && (
        <Suspense fallback={null}>
          <BackgroundEffects state={cylinderState} />
        </Suspense>
      )}

      {/* Overload screen */}
      <AnimatePresence>
        {gameState === 'overload' && (
          <OverloadScreen score={finalScore} onDone={handleOverloadDone} />
        )}
      </AnimatePresence>

      {/* Main content */}
      <AnimatePresence mode="wait">

        {/* ── IDLE ── */}
        {gameState === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="flex flex-col items-center gap-8 z-10"
          >
            <div className="text-center">
              <h1
                className="text-5xl font-black tracking-widest mb-2"
                style={{
                  fontFamily: 'Orbitron, monospace',
                  color: 'var(--cyan)',
                  textShadow: '0 0 30px var(--cyan)',
                }}
              >
                SCREAM
              </h1>
              <h1
                className="text-5xl font-black tracking-widest"
                style={{
                  fontFamily: 'Orbitron, monospace',
                  color: 'var(--purple)',
                  textShadow: '0 0 30px var(--purple)',
                }}
              >
                CYLINDER
              </h1>
              <p className="mt-4 text-sm opacity-50 tracking-widest">
                Scream to fill the reactor. Loudest scream wins.
              </p>
            </div>

            <div className="flex flex-col gap-3 w-72">
              <input
                type="text"
                placeholder="Enter your name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleStart()}
                maxLength={20}
                className="px-4 py-3 rounded-xl text-center text-sm tracking-widest outline-none"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(0,229,255,0.3)',
                  color: 'var(--text)',
                  fontFamily: 'Share Tech Mono',
                }}
              />
              {error && (
                <p className="text-xs text-center" style={{ color: 'var(--red-warn)' }}>{error}</p>
              )}
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleStart}
                className="px-8 py-4 rounded-2xl text-xl font-black tracking-widest uppercase cursor-pointer"
                style={{
                  fontFamily: 'Orbitron, monospace',
                  background: 'linear-gradient(135deg, #00e5ff33, #9b59f533)',
                  border: '2px solid var(--cyan)',
                  color: 'var(--cyan)',
                  boxShadow: '0 0 30px #00e5ff44',
                }}
              >
                START
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* ── COUNTDOWN ── */}
        {gameState === 'countdown' && (
          <motion.div
            key="countdown"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="z-10"
          >
            <Countdown onComplete={handleCountdownDone} />
          </motion.div>
        )}

        {/* ── LISTENING ── */}
        {gameState === 'listening' && (
          <motion.div
            key="listening"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6 z-10"
          >
            {/* Warning lights */}
            <WarningLights active={showWarning} />

            {/* Timer */}
            <div
              className="text-4xl font-black tabular-nums"
              style={{
                fontFamily: 'Orbitron, monospace',
                color: timeLeft <= 3 ? 'var(--red-warn)' : 'var(--cyan)',
                textShadow: `0 0 20px ${timeLeft <= 3 ? 'var(--red-warn)' : 'var(--cyan)'}`,
              }}
            >
              {timeLeft}s
            </div>

            {/* Cylinder + gauges row */}
            <div className="flex items-center gap-10">
              <PressureGauge fillLevel={fillLevel} label="VOL" />
              <Cylinder fillLevel={fillLevel} state={cylinderState} />
              <PressureGauge fillLevel={fillLevel} label="PSI" />
            </div>

            {/* Instruction */}
            <motion.p
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="text-lg tracking-widest uppercase"
              style={{ fontFamily: 'Orbitron, monospace', color: 'var(--cyan)' }}
            >
              🎤 SCREAM
            </motion.p>
          </motion.div>
        )}

        {/* ── CALCULATING ── */}
        {gameState === 'calculating' && (
          <motion.div
            key="calculating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-6 z-10"
          >
            <p
              className="text-2xl tracking-widest animate-pulse"
              style={{ fontFamily: 'Orbitron, monospace', color: 'var(--cyan)' }}
            >
              Calculating score...
            </p>
            <p
              className="text-6xl font-black"
              style={{ fontFamily: 'Orbitron, monospace', color: '#ffdd00', textShadow: '0 0 30px #ffdd00' }}
            >
              {finalScore}
            </p>
          </motion.div>
        )}

        {/* ── LEADERBOARD ── */}
        {gameState === 'leaderboard' && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="z-10 w-full flex justify-center px-4"
          >
            <Leaderboard
              currentScore={finalScore}
              currentName={playerName}
              onPlayAgain={handlePlayAgain}
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
