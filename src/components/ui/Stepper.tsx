import { Minus, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/cn';

type Props = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  step?: number;
  unit: string;
  label: string;
  disabled?: boolean;
};

/** Compact numeric stepper: [-] 03 h [+]. Typing is allowed; the value commits on blur/Enter. */
export function Stepper({ value, onChange, min = 0, max, step = 1, unit, label, disabled }: Props) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);

  const commit = (raw: string) => {
    const n = Math.round(Number(raw));
    const next = Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : value;
    setDraft(String(next));
    if (next !== value) onChange(next);
  };

  const btn =
    'flex h-8 w-7 items-center justify-center text-subtle transition-colors hover:text-text disabled:opacity-30';

  return (
    <div
      className={cn(
        'inline-flex h-8 items-center rounded-input border border-border bg-bg/60',
        'focus-within:border-accent/60',
        disabled && 'opacity-50',
      )}
    >
      <button
        type="button"
        className={btn}
        aria-label={`Decrease ${label}`}
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - step))}
      >
        <Minus className="h-3.5 w-3.5" aria-hidden />
      </button>
      <label className="flex items-baseline">
        <span className="sr-only">{label}</span>
        <input
          type="number"
          inputMode="numeric"
          className="num w-7 bg-transparent text-center text-sm text-text outline-none"
          value={draft}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit((e.target as HTMLInputElement).value);
          }}
          onFocus={(e) => e.target.select()}
        />
        <span className="text-xs text-subtle" aria-hidden>
          {unit}
        </span>
      </label>
      <button
        type="button"
        className={btn}
        aria-label={`Increase ${label}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + step))}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}
