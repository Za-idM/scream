import { motion } from 'framer-motion';

const STATE_COLORS = {
  low:      { fill: '#00aaff', glow: '#00aaff', wave: 'slow' },
  medium:   { fill: '#00ff88', glow: '#00ff88', wave: 'slow' },
  high:     { fill: '#ffdd00', glow: '#ffdd00', wave: 'fast' },
  extreme:  { fill: '#ff4400', glow: '#ff6600', wave: 'fast' },
  overload: { fill: '#ffffff', glow: '#ffffff', wave: 'fast' },
};

export default function Cylinder({ fillLevel, state }) {
  const config = STATE_COLORS[state] || STATE_COLORS.low;
  const clampedFill = Math.min(1, Math.max(0, fillLevel));
  const fillPercent = clampedFill * 100;

  const glowIntensity = 10 + clampedFill * 40;
  const glowStyle = {
    boxShadow: `0 0 ${glowIntensity}px ${glowIntensity * 1.5}px ${config.glow}55,
                inset 0 0 ${glowIntensity / 2}px ${config.glow}33`,
  };

  const waveClass = config.wave === 'fast' ? 'wave-fast' : 'wave-slow';

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Cylinder shell */}
      <div
        className="relative rounded-2xl overflow-hidden border-2"
        style={{
          width: 120,
          height: 320,
          borderColor: config.glow,
          background: '#0a1628',
          ...glowStyle,
        }}
      >
        {/* Liquid fill */}
        <motion.div
          className="absolute bottom-0 left-0 right-0"
          animate={{ height: `${fillPercent}%` }}
          transition={{ type: 'spring', stiffness: 80, damping: 18 }}
          style={{ background: config.fill, opacity: 0.85 }}
        >
          {/* Wave surface */}
          <div
            className={`absolute top-0 left-0 right-0 h-3 ${waveClass}`}
            style={{
              background: `linear-gradient(90deg, transparent, ${config.fill}cc, transparent)`,
              animation: config.wave === 'fast'
                ? 'waveFast 0.6s ease-in-out infinite'
                : 'wave 1.4s ease-in-out infinite',
            }}
          />
        </motion.div>

        {/* Tick marks */}
        {[25, 50, 75].map((pct) => (
          <div
            key={pct}
            className="absolute left-0 right-0 flex items-center"
            style={{ bottom: `${pct}%` }}
          >
            <div className="w-4 h-px bg-white opacity-30" />
            <span className="text-white opacity-30 text-xs ml-1" style={{ fontFamily: 'Share Tech Mono' }}>
              {pct}
            </span>
          </div>
        ))}

        {/* Shine overlay */}
        <div
          className="absolute top-0 left-0 bottom-0 w-4 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, rgba(255,255,255,0.08), transparent)',
          }}
        />
      </div>

      {/* Fill % label */}
      <div
        className="text-sm tracking-widest"
        style={{ color: config.glow, fontFamily: 'Orbitron, monospace' }}
      >
        {Math.round(fillPercent)}%
      </div>
    </div>
  );
}
