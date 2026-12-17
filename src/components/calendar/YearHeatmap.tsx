import { format } from 'date-fns';
import { cn } from '@/lib/cn';
import {
  addDaysKey,
  formatLongDate,
  fromDateKey,
  orderedWeekdays,
  weekRange,
  WEEKDAY_SHORT,
} from '@/lib/dates';
import { formatMinutes, formatPct } from '@/lib/format';
import type { DateKey } from '@/types';
import { heatBg } from './heat';
import { useDayInfo } from './useDayInfo';

type Props = {
  year: number;
  weekStartsOn: 0 | 1;
  today: DateKey;
  onOpen: (date: DateKey) => void;
};

/** GitHub-contribution-style grid: one column per week, one row per weekday. */
export function YearHeatmap({ year, weekStartsOn, today, onOpen }: Props) {
  const first = `${year}-01-01`;
  const last = `${year}-12-31`;
  const start = weekRange(first, weekStartsOn).start;
  const end = weekRange(last, weekStartsOn).end;
  const info = useDayInfo(start, end);

  const weeks: DateKey[][] = [];
  for (let d = start; d <= end; d = addDaysKey(d, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDaysKey(d, i)));
  }
  const days = orderedWeekdays(weekStartsOn);

  let total = 0;
  let active = 0;
  for (const [date, v] of info) {
    if (date >= first && date <= last && date <= today) {
      total += v.total;
      if (v.total > 0) active += 1;
    }
  }

  return (
    <div>
      <p className="mb-4 text-[13px] text-muted">
        <span className="num text-text">{formatMinutes(total)}</span> logged across{' '}
        <span className="num text-text">{active}</span> active days in {year}.
      </p>
      <div className="overflow-x-auto pb-2 scrollbar-none">
        <div className="inline-flex gap-2">
          <div className="mt-5 grid grid-rows-7 gap-[3px] text-[10px] text-subtle" aria-hidden>
            {days.map((d, i) => (
              <span key={d} className="h-[12px] leading-[12px]">
                {i % 2 === 0 ? WEEKDAY_SHORT[d] : ''}
              </span>
            ))}
          </div>
          <div role="grid" aria-label={`Year heatmap ${year}`}>
            <div className="mb-1.5 flex h-[14px] gap-[3px] text-[10px] text-subtle" aria-hidden>
              {weeks.map((w) => {
                const firstOfMonth = w.find((d) => d.endsWith('-01') && d.startsWith(String(year)));
                return (
                  <span key={w[0]} className="w-[12px] overflow-visible whitespace-nowrap">
                    {firstOfMonth ? format(fromDateKey(firstOfMonth), 'MMM') : ''}
                  </span>
                );
              })}
            </div>
            <div className="flex gap-[3px]">
              {weeks.map((w) => (
                <div role="row" key={w[0]} className="grid grid-rows-7 gap-[3px]">
                  {w.map((date) => {
                    const v = info.get(date)!;
                    const outside = date < first || date > last;
                    const future = date > today;
                    return (
                      <span role="gridcell" key={date}>
                        <button
                          type="button"
                          disabled={outside || future}
                          onClick={() => onOpen(date)}
                          aria-label={`${formatLongDate(date)}: ${formatMinutes(v.total)}, ${v.efficiency == null ? 'no target' : formatPct(v.efficiency)}`}
                          title={`${formatLongDate(date)} · ${formatMinutes(v.total)} · ${v.efficiency == null ? 'no target' : formatPct(v.efficiency)}`}
                          className={cn(
                            'block h-[12px] w-[12px] rounded-[3px] transition-transform duration-150 hover:scale-125 disabled:hover:scale-100',
                            outside && 'invisible',
                            date === today &&
                              'ring-1 ring-accent ring-offset-1 ring-offset-surface',
                          )}
                          style={{
                            background: future ? 'rgb(var(--border) / 0.35)' : heatBg(v.level),
                            boxShadow:
                              !future && v.level == null
                                ? 'inset 0 0 0 1px rgb(var(--border))'
                                : undefined,
                          }}
                        />
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
