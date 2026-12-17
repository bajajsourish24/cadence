import { Check } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { Stepper } from '@/components/ui/Stepper';
import { cn } from '@/lib/cn';
import { orderedWeekdays, WEEKDAY_LONG, WEEKDAY_SHORT } from '@/lib/dates';
import { CATEGORY_ICONS, ICON_NAMES } from '@/lib/icons';
import { splitMinutes } from '@/lib/format';
import { CATEGORY_PALETTE } from '@/store/defaults';
import type { CategoryInput } from '@/store';

type Props = {
  initial: CategoryInput;
  /** Names already used by other focus areas (compared case-insensitively). */
  takenNames?: string[];
  weekStartsOn: 0 | 1;
  submitLabel: string;
  onSubmit: (value: CategoryInput) => void;
  onCancel?: () => void;
  targetHint?: string;
};

export function CategoryForm({
  initial,
  takenNames = [],
  weekStartsOn,
  submitLabel,
  onSubmit,
  onCancel,
  targetHint,
}: Props) {
  const [v, setV] = useState<CategoryInput>(initial);
  const [error, setError] = useState<string | null>(null);
  const nameId = useId();
  const { h, m } = splitMinutes(v.dailyTargetMinutes);
  const set = (patch: Partial<CategoryInput>) => setV((prev) => ({ ...prev, ...patch }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!v.name.trim()) return setError('Give this focus area a name.');
    if (takenNames.some((n) => n.toLowerCase() === v.name.trim().toLowerCase()))
      return setError('You already have a focus area with this name.');
    if (v.activeWeekdays.length === 0) return setError('Pick at least one active day.');
    onSubmit({ ...v, name: v.name.trim() });
  };

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <Field label="Name" htmlFor={nameId}>
        <Input
          id={nameId}
          value={v.name}
          maxLength={32}
          placeholder="e.g. Deep work"
          onChange={(e) => {
            set({ name: e.target.value });
            setError(null);
          }}
          aria-invalid={Boolean(error && !v.name.trim())}
          autoFocus
        />
      </Field>

      <fieldset>
        <legend className="mb-1.5 text-[13px] font-medium">Color</legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Color">
          {CATEGORY_PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={v.color === c}
              aria-label={c}
              onClick={() => set({ color: c })}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-150 hover:scale-110',
                v.color === c && 'ring-2 ring-text ring-offset-2 ring-offset-surface',
              )}
              style={{ background: c }}
            >
              {v.color === c && (
                <Check className="h-4 w-4 text-white" strokeWidth={3} aria-hidden />
              )}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-[13px] font-medium">Icon</legend>
        <div
          className="grid grid-cols-7 gap-1.5 sm:grid-cols-9"
          role="radiogroup"
          aria-label="Icon"
        >
          {ICON_NAMES.map((name) => {
            const Icon = CATEGORY_ICONS[name];
            const active = v.icon === name;
            return (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={name}
                title={name}
                onClick={() => set({ icon: name })}
                className={cn(
                  'flex aspect-square items-center justify-center rounded-input border transition-colors duration-150',
                  active
                    ? 'border-transparent'
                    : 'border-border text-muted hover:bg-elevated hover:text-text',
                )}
                style={
                  active
                    ? {
                        background: `${v.color}26`,
                        color: v.color,
                        boxShadow: `inset 0 0 0 1px ${v.color}`,
                      }
                    : undefined
                }
              >
                <Icon className="h-4 w-4" aria-hidden />
              </button>
            );
          })}
        </div>
      </fieldset>

      <Field label="Daily target" hint={targetHint ?? 'Set 0 to track time without scoring it.'}>
        <div className="flex items-center gap-2">
          <Stepper
            label="Target hours"
            unit="h"
            value={h}
            max={24}
            onChange={(nh) => set({ dailyTargetMinutes: Math.min(1440, nh * 60 + m) })}
          />
          <Stepper
            label="Target minutes"
            unit="m"
            value={m}
            max={59}
            step={5}
            onChange={(nm) => set({ dailyTargetMinutes: h * 60 + nm })}
          />
        </div>
      </Field>

      <fieldset>
        <legend className="mb-1.5 text-[13px] font-medium">Active days</legend>
        <div className="flex flex-wrap gap-1.5">
          {orderedWeekdays(weekStartsOn).map((d) => {
            const on = v.activeWeekdays.includes(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                aria-label={WEEKDAY_LONG[d]}
                onClick={() => {
                  set({
                    activeWeekdays: on
                      ? v.activeWeekdays.filter((x) => x !== d)
                      : [...v.activeWeekdays, d].sort(),
                  });
                  setError(null);
                }}
                className={cn(
                  'h-8 w-11 rounded-input border text-xs font-medium transition-colors duration-150',
                  on
                    ? 'border-accent/50 bg-accent/15 text-text'
                    : 'border-border text-subtle hover:text-muted',
                )}
              >
                {WEEKDAY_SHORT[d]}
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-muted">
          Only active days count toward scores. Other days are rest days.
        </p>
      </fieldset>

      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
