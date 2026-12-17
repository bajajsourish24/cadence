import { cn } from '@/lib/cn';

/** ▲ / ▼ month-over-month change. `unit` defaults to percentage points. */
export function Delta({
  value,
  unit = 'pts',
  digits = 0,
  invert = false,
  className,
  format,
}: {
  value: number | null;
  unit?: string;
  digits?: number;
  invert?: boolean;
  className?: string;
  format?: (abs: number) => string;
}) {
  if (value == null || !Number.isFinite(value)) {
    return <span className={cn('num text-xs text-subtle', className)}>—</span>;
  }
  const rounded = Number(value.toFixed(digits));
  const up = rounded > 0;
  const flat = rounded === 0;
  const good = invert ? !up : up;
  const text = format
    ? format(Math.abs(value))
    : `${Math.abs(rounded).toFixed(digits)}${unit ? ` ${unit}` : ''}`;
  return (
    <span
      className={cn(
        'num inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap text-xs',
        flat ? 'text-muted' : good ? 'text-success' : 'text-danger',
        className,
      )}
      aria-label={`${flat ? 'No change' : up ? 'Up' : 'Down'} ${text} vs last month`}
    >
      <span aria-hidden>{flat ? '•' : up ? '▲' : '▼'}</span>
      {text}
    </span>
  );
}
