import { Copy, Eraser } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Textarea } from '@/components/ui/Field';
import { useToast } from '@/components/ui/toast-context';
import { addDaysKey, formatShortDate } from '@/lib/dates';
import { isScheduled, minutesOn, targetOn } from '@/lib/metrics';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import type { DateKey } from '@/types';
import { LogRow } from './LogRow';
import { useUi } from '@/store/ui';

/** The shared logging surface used by Quick log (Today) and the Calendar day sheet. */
export function DayLogEditor({ date, autoFocus }: { date: DateKey; autoFocus?: number }) {
  const ctx = useMetricContext();
  const all = useAllCategories();
  const logs = useStore((s) => s.logs);
  const setMinutes = useStore((s) => s.setMinutes);
  const setNote = useStore((s) => s.setNote);
  const copyDay = useStore((s) => s.copyDay);
  const clearDay = useStore((s) => s.clearDay);
  const { toast } = useToast();
  const [confirmClear, setConfirmClear] = useState(false);
  const firstRow = useRef<HTMLDivElement>(null);

  const log = logs[date];
  const yesterday = addDaysKey(date, -1);
  const hasYesterday = Boolean(logs[yesterday] && Object.keys(logs[yesterday].entries).length);

  // Active categories, plus archived ones that hold time on this date.
  const categories = useMemo(
    () => all.filter((c) => !c.archived || minutesOn(logs, date, c.id) > 0),
    [all, logs, date],
  );

  const [note, setNoteDraft] = useState(log?.note ?? '');
  useEffect(() => setNoteDraft(logs[date]?.note ?? ''), [date, logs]);

  useEffect(() => {
    if (!autoFocus) return;
    firstRow.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    firstRow.current?.querySelector<HTMLInputElement>('input')?.focus();
  }, [autoFocus]);

  const change = (categoryId: string, minutes: number) => {
    setMinutes(date, categoryId, minutes);
    useUi.getState().markLog();
    toast('Saved');
  };

  if (categories.length === 0) {
    return (
      <p className="py-6 text-center text-[13px] text-muted">
        No focus areas yet. Add one in Categories to start logging.
      </p>
    );
  }

  return (
    <div>
      <div ref={firstRow} className="divide-y divide-border">
        {categories.map((c) => (
          <LogRow
            key={c.id}
            category={c}
            minutes={minutesOn(logs, date, c.id)}
            target={targetOn(c, date)}
            scheduled={isScheduled(c, date, ctx)}
            onChange={(m) => change(c.id, m)}
          />
        ))}
      </div>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-[13px] font-medium">Note</span>
        <Textarea
          placeholder="How did the day go? (optional)"
          value={note}
          maxLength={1000}
          onChange={(e) => setNoteDraft(e.target.value)}
          onBlur={() => {
            if ((log?.note ?? '') !== note) {
              setNote(date, note);
              useUi.getState().markLog();
              toast('Note saved');
            }
          }}
        />
      </label>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={!hasYesterday}
          onClick={() => {
            copyDay(yesterday, date);
            useUi.getState().markLog();
            toast(`Copied ${formatShortDate(yesterday)}`);
          }}
        >
          <Copy className="h-3.5 w-3.5" aria-hidden />
          Copy yesterday
        </Button>
        <Button size="sm" variant="ghost" disabled={!log} onClick={() => setConfirmClear(true)}>
          <Eraser className="h-3.5 w-3.5" aria-hidden />
          Clear day
        </Button>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title={`Clear ${formatShortDate(date)}?`}
        body="This removes all logged time and the note for this day. It can't be undone."
        confirmLabel="Clear day"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearDay(date);
          setConfirmClear(false);
          toast('Day cleared');
        }}
      />
    </div>
  );
}
