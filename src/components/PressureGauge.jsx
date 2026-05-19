import { motion } from 'framer-motion';

// fillLevel 0–1 maps needle from -120deg to +120deg
export default function PressureGauge({ fillLevel, label = 'PSI' }) {
  const angle = -120 + fillLevel * 240;

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="90" height="90" viewBox="0 0 90 90">
        {/* Outer ring */}
        <circle cx="45" cy="45" r="42" fill="#0d1f3c" stroke="#1e3a5f" strokeWidth="3" />

        {/* Tick marks */}
        {Array.from({ length: 11 }).map((_, i) => {
          const tickAngle = -120 + i * 24;
          const rad = (tickAngle * Math.PI) / 180;
          const x1 = 45 + 34 * Math.cos(rad);
          const y1 = 45 + 34 * Math.sin(rad);
          const x2 = 45 + 28 * Math.cos(rad);
          const y2 = 45 + 28 * Math.sin(rad);
          const isRed = i >= 8;
          return (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={isRed ? '#ff2244' : '#4a7fa5'}
              strokeWidth={i % 5 === 0 ? 2 : 1}
            />
          );
        })}

        {/* Arc background */}
        <path
          d="M 12 72 A 38 38 0 1 1 78 72"
          fill="none"
          stroke="#1e3a5f"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Arc fill */}
        <motion.path
          d="M 12 72 A 38 38 0 1 1 78 72"
          fill="none"
          stroke={fillLevel > 0.8 ? '#ff4400' : fillLevel > 0.5 ? '#ffdd00' : '#00e5ff'}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="200"
          animate={{ strokeDashoffset: 200 - fillLevel * 200 }}
          transition={{ type: 'spring', stiffness: 60, damping: 15 }}
        />

        {/* Needle */}
        <motion.line
          x1="45" y1="45"
          x2="45" y2="14"
          stroke="#e0f7ff"
          strokeWidth="2"
          strokeLinecap="round"
          style={{ originX: '45px', originY: '45px' }}
          animate={{ rotate: angle }}
          transition={{ type: 'spring', stiffness: 60, damping: 15 }}
        />

        {/* Center dot */}
        <circle cx="45" cy="45" r="4" fill="#00e5ff" />
      </svg>

      <span
        className="text-xs tracking-widest opacity-60"
        style={{ fontFamily: 'Share Tech Mono', color: 'var(--cyan)' }}
      >
        {label}
      </span>
    </div>
  );
}
