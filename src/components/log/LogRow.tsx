import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Stepper } from '@/components/ui/Stepper';
import { cn } from '@/lib/cn';
import { formatMinutes, splitMinutes } from '@/lib/format';
import type { Category } from '@/types';

type Props = {
  category: Category;
  minutes: number;
  target: number;
  scheduled: boolean;
  onChange: (minutes: number) => void;
  disabled?: boolean;
};

const CHIPS = [
  { label: '+15m', delta: 15 },
  { label: '+30m', delta: 30 },
  { label: '+1h', delta: 60 },
];

export function LogRow({ category, minutes, target, scheduled, onChange, disabled }: Props) {
  const { h, m } = splitMinutes(minutes);
  const hit = target > 0 && minutes >= target;
  const progress = target > 0 ? (minutes / target) * 100 : minutes > 0 ? 100 : 0;

  return (
    <div className="group py-3.5" data-testid={`log-row-${category.name}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <div className="flex min-w-0 flex-1 basis-40 items-center gap-3">
          <CategoryIcon icon={category.icon} color={category.color} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-medium">{category.name}</span>
              {hit && (
                <motion.span
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                  className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-success text-white shadow-[0_0_12px_rgb(34_197_94/0.6)]"
                  role="img"
                  aria-label="Target hit"
                  title="Target hit"
                >
                  <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                </motion.span>
              )}
            </div>
            <div className="num text-xs text-muted">
              {scheduled ? (
                <>
                  {formatMinutes(minutes)}{' '}
                  <span className="text-subtle">/ {formatMinutes(target)}</span>
                </>
              ) : (
                <>
                  {formatMinutes(minutes)} <span className="font-sans text-subtle">· rest day</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Stepper
            label={`${category.name} hours`}
            unit="h"
            value={h}
            max={24}
            disabled={disabled}
            onChange={(nh) => onChange(Math.min(24 * 60, nh * 60 + m))}
          />
          <Stepper
            label={`${category.name} minutes`}
            unit="m"
            value={m}
            max={59}
            step={5}
            disabled={disabled}
            onChange={(nm) => onChange(h * 60 + nm)}
          />
        </div>
        <div
          className="flex items-center gap-1"
          role="group"
          aria-label={`Quick add for ${category.name}`}
        >
          {CHIPS.map((c) => (
            <motion.button
              whileTap={{ scale: 0.9 }}
              whileHover={{ y: -1 }}
              key={c.label}
              type="button"
              disabled={disabled}
              onClick={() => onChange(Math.min(24 * 60, minutes + c.delta))}
              aria-label={`Add ${c.label.slice(1)} to ${category.name}`}
              className={cn(
                'num h-8 rounded-input border border-border px-2 text-xs text-muted transition-colors duration-150',
                'hover:border-accent/50 hover:bg-accent/10 hover:text-text disabled:opacity-40',
              )}
            >
              {c.label}
            </motion.button>
          ))}
        </div>
      </div>
      <ProgressBar
        className="mt-3"
        value={progress}
        color={hit ? 'rgb(var(--success))' : category.color}
        label={`${category.name} progress toward target`}
      />
    </div>
  );
}
