import { useEffect, useMemo, useState } from 'react';
import { dailyEfficiency } from '@/lib/metrics';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';

type Palette = { a: string; b: string; c: string; stars: number };

/** Sky colours by local hour: dawn, day, dusk and night each have their own mood. */
function paletteFor(hour: number): Palette {
  if (hour >= 5 && hour < 9)
    return { a: '251 146 60', b: '236 72 153', c: '99 102 241', stars: 0.15 }; // dawn
  if (hour >= 9 && hour < 16)
    return { a: '56 189 248', b: '99 102 241', c: '45 212 191', stars: 0 }; // day
  if (hour >= 16 && hour < 20)
    return { a: '244 63 94', b: '168 85 247', c: '251 146 60', stars: 0.35 }; // dusk
  return { a: '99 102 241', b: '168 85 247', c: '34 211 238', stars: 1 }; // night
}

function useHour() {
  const [h, setH] = useState(() => new Date().getHours());
  useEffect(() => {
    const t = window.setInterval(() => setH(new Date().getHours()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return h;
}

const STARS = Array.from({ length: 70 }, (_, i) => {
  // Deterministic pseudo-random so stars don't jump between renders.
  const r = (n: number) => {
    const x = Math.sin(i * 999 + n * 77) * 10000;
    return x - Math.floor(x);
  };
  return { x: r(1) * 100, y: r(2) * 70, s: 1 + r(3) * 1.8, d: 2 + r(4) * 5, o: r(5) * 4 };
});

/**
 * The app's living backdrop. It follows the time of day, and glows brighter as
 * today's targets fill up, so the whole screen reflects how the day is going.
 */
export function LivingSky() {
  const hour = useHour();
  const ctx = useMetricContext();
  const categories = useAllCategories();
  const logs = useStore((s) => s.logs);
  const eff = dailyEfficiency(categories, logs, ctx.today, ctx) ?? 0;
  const p = useMemo(() => paletteFor(hour), [hour]);
  const energy = 0.35 + Math.min(1, eff / 100) * 0.65;

  return (
    <div
      aria-hidden
      className="living-sky pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={
        {
          '--sky-a': p.a,
          '--sky-b': p.b,
          '--sky-c': p.c,
          '--energy': energy,
        } as React.CSSProperties
      }
    >
      <div className="sky-blob sky-blob-1" />
      <div className="sky-blob sky-blob-2" />
      <div className="sky-blob sky-blob-3" />
      {p.stars > 0 && (
        <div className="absolute inset-0 hidden dark:block" style={{ opacity: p.stars }}>
          {STARS.map((s, i) => (
            <span
              key={i}
              className="sky-star"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.s,
                height: s.s,
                animationDuration: `${s.d}s`,
                animationDelay: `${s.o}s`,
              }}
            />
          ))}
        </div>
      )}
      <div className="sky-grain" />
    </div>
  );
}
