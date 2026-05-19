import { useCallback } from 'react';
import Particles from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

export default function BackgroundEffects({ state }) {
  const isOverload = state === 'overload' || state === 'extreme';

  const particlesInit = useCallback(async (engine) => {
    await loadSlim(engine);
  }, []);

  const steamOptions = {
    fullScreen: { enable: false },
    background: { color: { value: 'transparent' } },
    fpsLimit: 60,
    particles: {
      number: { value: isOverload ? 0 : 18 },
      color: { value: '#aaddff' },
      shape: { type: 'circle' },
      opacity: { value: { min: 0.05, max: 0.2 }, animation: { enable: true, speed: 0.5 } },
      size: { value: { min: 8, max: 20 } },
      move: {
        enable: true,
        direction: 'top',
        speed: { min: 0.5, max: 1.5 },
        outModes: { default: 'out' },
        random: true,
      },
    },
    detectRetina: true,
  };

  const sparkOptions = {
    fullScreen: { enable: false },
    background: { color: { value: 'transparent' } },
    fpsLimit: 60,
    particles: {
      number: { value: isOverload ? 60 : 0 },
      color: { value: ['#ff4400', '#ffdd00', '#ff8800'] },
      shape: { type: 'circle' },
      opacity: { value: { min: 0.4, max: 1 }, animation: { enable: true, speed: 3, destroy: 'min' } },
      size: { value: { min: 1, max: 4 } },
      move: {
        enable: true,
        direction: 'none',
        speed: { min: 3, max: 8 },
        outModes: { default: 'destroy' },
        random: true,
        gravity: { enable: true, acceleration: 5 },
      },
      life: { duration: { value: 0.8 }, count: 0 },
    },
    emitters: isOverload ? [
      { position: { x: 50, y: 60 }, rate: { delay: 0.05, quantity: 3 } },
    ] : [],
    detectRetina: true,
  };

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Static pipe decorations */}
      <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.25 }}>
        {/* Horizontal pipes */}
        <rect x="0" y="80" width="120" height="12" rx="6" fill="#1e3a5f" />
        <rect x="0" y="80" width="120" height="12" rx="6" fill="none" stroke="#2a5580" strokeWidth="1" />
        <circle cx="115" cy="86" r="8" fill="#1e3a5f" stroke="#2a5580" strokeWidth="1" />

        <rect x="100%" y="140" width="-130" height="12" rx="6" fill="#1e3a5f" transform="translate(-130,0)" />
        <circle cx="calc(100% - 125px)" cy="146" r="8" fill="#1e3a5f" stroke="#2a5580" strokeWidth="1" />

        {/* Vertical pipes */}
        <rect x="60" y="0" width="12" height="90" rx="6" fill="#1e3a5f" stroke="#2a5580" strokeWidth="1" />
        <rect x="calc(100% - 72px)" y="0" width="12" height="150" rx="6" fill="#1e3a5f" stroke="#2a5580" strokeWidth="1" />

        {/* Bottom pipes */}
        <rect x="0" y="calc(100% - 60px)" width="200" height="12" rx="6" fill="#1e3a5f" stroke="#2a5580" strokeWidth="1" />
        <rect x="calc(100% - 200px)" y="calc(100% - 100px)" width="200" height="12" rx="6" fill="#1e3a5f" stroke="#2a5580" strokeWidth="1" />
      </svg>

      {/* Steam particles */}
      <Particles
        id="steam"
        init={particlesInit}
        options={steamOptions}
        style={{ position: 'absolute', inset: 0 }}
      />

      {/* Spark particles — only on overload/extreme */}
      {isOverload && (
        <Particles
          id="sparks"
          init={particlesInit}
          options={sparkOptions}
          style={{ position: 'absolute', inset: 0 }}
        />
      )}
    </div>
  );
}
