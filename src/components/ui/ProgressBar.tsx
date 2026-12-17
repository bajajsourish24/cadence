import { cn } from '@/lib/cn';

export function ProgressBar({
  value,
  color,
  className,
  label,
}: {
  value: number | null;
  color: string;
  className?: string;
  label?: string;
}) {
  const pct = value == null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-border/70', className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      aria-label={label}
    >
      <div
        className="h-full rounded-full transition-[width] duration-300 ease-out"
        style={{
          width: `${pct}%`,
          background: color,
          boxShadow: pct >= 100 ? `0 0 12px ${color}` : undefined,
        }}
      />
    </div>
  );
}
