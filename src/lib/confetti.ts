import confetti from 'canvas-confetti';

const COLORS = ['#6366F1', '#A855F7', '#22D3EE', '#F59E0B', '#EC4899', '#22C55E'];

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function burst(kind: 'small' | 'big' | 'epic' = 'small', origin = { x: 0.5, y: 0.3 }) {
  if (reduced() || typeof window === 'undefined' || !('HTMLCanvasElement' in window)) return;
  try {
    if (kind === 'small') {
      void confetti({
        particleCount: 70,
        spread: 70,
        startVelocity: 38,
        origin,
        colors: COLORS,
        scalar: 0.9,
        ticks: 160,
      });
      return;
    }
    const end = Date.now() + (kind === 'epic' ? 1600 : 900);
    const frame = () => {
      void confetti({
        particleCount: 6,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
        colors: COLORS,
      });
      void confetti({
        particleCount: 6,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
        colors: COLORS,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
    void confetti({
      particleCount: kind === 'epic' ? 180 : 110,
      spread: 100,
      startVelocity: 45,
      origin,
      colors: COLORS,
    });
  } catch {
    // Canvas unavailable (e.g. tests): celebrations are decorative.
  }
}
