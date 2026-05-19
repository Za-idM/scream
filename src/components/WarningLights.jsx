export default function WarningLights({ active }) {
  return (
    <div className="flex gap-4 items-center">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="rounded-full border-2"
          style={{
            width: 20,
            height: 20,
            borderColor: '#ff2244',
            backgroundColor: active ? '#ff2244' : 'transparent',
            boxShadow: active ? '0 0 12px 4px #ff224488' : 'none',
            animation: active ? `blink ${0.4 + i * 0.1}s infinite` : 'none',
          }}
        />
      ))}
      {active && (
        <span
          className="text-xs tracking-widest uppercase"
          style={{ color: '#ff2244', fontFamily: 'Orbitron, monospace' }}
        >
          DANGER
        </span>
      )}
      {[2, 1, 0].map((i) => (
        <div
          key={`r-${i}`}
          className="rounded-full border-2"
          style={{
            width: 20,
            height: 20,
            borderColor: '#ff2244',
            backgroundColor: active ? '#ff2244' : 'transparent',
            boxShadow: active ? '0 0 12px 4px #ff224488' : 'none',
            animation: active ? `blink ${0.4 + i * 0.1}s infinite` : 'none',
          }}
        />
      ))}
    </div>
  );
}
