import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

/** Animates a number from its previous value to the new one. */
export function CountUp({
  value,
  format = (n) => Math.round(n).toLocaleString('en-IN'),
  className,
  duration = 0.9,
}: {
  value: number;
  format?: (n: number) => string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = format(value);
      from.current = value;
      return;
    }
    const controls = animate(from.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = format(v)),
    });
    from.current = value;
    return () => controls.stop();
  }, [value, format, duration, reduce]);
  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
