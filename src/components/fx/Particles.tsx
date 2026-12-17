import { AnimatePresence, motion } from 'framer-motion';
import { useFx } from './fx-store';

export function ParticleLayer() {
  const bursts = useFx((s) => s.bursts);
  return (
    <div className="pointer-events-none fixed inset-0 z-[85]" aria-hidden>
      <AnimatePresence>
        {bursts.map((b) => (
          <div key={b.id}>
            {b.label && (
              <motion.span
                className="num absolute whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-semibold text-white"
                style={{
                  left: b.x,
                  top: b.y,
                  background: b.color,
                  boxShadow: `0 0 24px ${b.color}`,
                }}
                initial={{ x: '-50%', y: '-50%', scale: 0.6, opacity: 0 }}
                animate={{ y: '-260%', scale: 1.1, opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.1, ease: 'easeOut' }}
              >
                {b.label}
              </motion.span>
            )}
            {Array.from({ length: 14 }, (_, i) => {
              const spread = (i - 7) * 18;
              const midX = (b.x + b.tx) / 2 + spread * 2;
              const midY = Math.min(b.y, b.ty) - 80 - Math.abs(spread);
              return (
                <motion.span
                  key={i}
                  className="absolute h-2 w-2 rounded-full"
                  style={{
                    left: 0,
                    top: 0,
                    background: b.color,
                    boxShadow: `0 0 10px 2px ${b.color}`,
                  }}
                  initial={{ x: b.x, y: b.y, scale: 1, opacity: 1 }}
                  animate={{
                    x: [b.x, midX, b.tx],
                    y: [b.y, midY, b.ty],
                    scale: [1, 1.3, 0.3],
                    opacity: [1, 1, 0.2],
                  }}
                  transition={{
                    duration: 0.9 + i * 0.03,
                    ease: [0.5, 0, 0.2, 1],
                    delay: i * 0.025,
                  }}
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
