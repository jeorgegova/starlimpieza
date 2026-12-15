const BUBBLES = [
  { size: 95, left: '6%', duration: '15s', delay: '0s', opacity: 0.45 },
  { size: 55, left: '16%', duration: '12s', delay: '2s', opacity: 0.35 },
  { size: 130, left: '28%', duration: '19s', delay: '4s', opacity: 0.3 },
  { size: 70, left: '44%', duration: '14s', delay: '1s', opacity: 0.38 },
  { size: 110, left: '62%', duration: '17s', delay: '3s', opacity: 0.32 },
  { size: 50, left: '75%', duration: '11s', delay: '5s', opacity: 0.42 },
  { size: 140, left: '86%', duration: '21s', delay: '2.5s', opacity: 0.28 },
  { size: 65, left: '93%', duration: '13s', delay: '6s', opacity: 0.36 },
]

export default function FloatingBubbles({ contained = false }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: contained ? 'absolute' : 'fixed',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      <style>{`
        @keyframes starBubbleRise {
          0% {
            transform: translateY(105vh) translateX(0) scale(0.85);
          }
          50% {
            transform: translateY(45vh) translateX(18px) scale(1);
          }
          100% {
            transform: translateY(-25vh) translateX(-14px) scale(1.06);
          }
        }
      `}</style>
      {BUBBLES.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: b.left,
            bottom: '-20%',
            width: b.size,
            height: b.size,
            borderRadius: '50%',
            opacity: b.opacity,
            background:
              'radial-gradient(circle at 32% 30%, rgba(255,255,255,0.95) 0%, rgba(190,232,249,0.75) 45%, rgba(176,247,219,0.55) 85%, rgba(255,255,255,0.85) 100%)',
            boxShadow:
              'inset -6px -8px 16px rgba(23, 104, 157, 0.14), inset 5px 5px 12px rgba(255, 255, 255, 0.9), 0 8px 24px rgba(59, 130, 246, 0.12)',
            border: '1px solid rgba(255, 255, 255, 0.75)',
            animation: `starBubbleRise ${b.duration} linear ${b.delay} infinite`,
          }}
        />
      ))}
    </div>
  )
}
