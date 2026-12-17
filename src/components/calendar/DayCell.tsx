import { cn } from '@/lib/cn';
import { formatLongDate } from '@/lib/dates';
import { formatMinutes, formatPct } from '@/lib/format';
import { heatBg, isStrongHeat, type DayInfo } from './heat';

type Props = {
  info: DayInfo;
  inMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
  selected: boolean;
  onOpen: () => void;
};

export function DayCell({ info, inMonth, isToday, isFuture, selected, onOpen }: Props) {
  const day = Number(info.date.slice(8, 10));
  const strong = !isFuture && isStrongHeat(info.level);
  const label = `${formatLongDate(info.date)}${isToday ? ' (today)' : ''}. ${
    isFuture
      ? 'Future date.'
      : `${formatMinutes(info.total)} logged, efficiency ${info.efficiency == null ? 'no target' : formatPct(info.efficiency)}.`
  }`;

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={isFuture}
      aria-current={isToday ? 'date' : undefined}
      aria-pressed={selected}
      data-testid={`day-${info.date}`}
      className={cn(
        'group relative flex w-full min-h-[52px] flex-col rounded-[8px] border p-1.5 text-left transition-[border-color,transform] duration-150 ease-out sm:min-h-[84px] sm:p-2 lg:min-h-[96px]',
        'border-border/70 hover:border-subtle disabled:cursor-default disabled:hover:border-border/70',
        !inMonth && 'opacity-35',
        isFuture && 'opacity-45',
        selected && 'border-accent',
        isToday && 'ring-2 ring-accent ring-offset-2 ring-offset-bg',
      )}
      style={{
        background: isFuture ? 'transparent' : heatBg(info.level),
        borderStyle: !isFuture && info.level == null ? 'dashed' : undefined,
      }}
    >
      <span className="sr-only">{label}</span>
      <span className="flex items-center justify-between" aria-hidden>
        <span
          className={cn(
            'num text-[11px] sm:text-xs',
            isToday
              ? 'flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-hover px-1 font-medium text-white'
              : strong
                ? 'text-white'
                : 'text-muted',
          )}
        >
          {day}
        </span>
        {isToday && (
          <span className="hidden text-[10px] font-medium uppercase tracking-wider text-text sm:inline">
            Today
          </span>
        )}
      </span>
      {!isFuture && info.total > 0 && (
        <span className="mt-auto flex flex-col gap-1">
          <span className="hidden h-1 w-full overflow-hidden rounded-full sm:flex" aria-hidden>
            {info.parts.map((p) => (
              <span
                key={p.id}
                style={{ background: p.color, flexGrow: p.minutes }}
                className="h-full first:rounded-l-full last:rounded-r-full [&:not(:last-child)]:mr-px"
              />
            ))}
          </span>
          <span className="flex gap-0.5 sm:hidden" aria-hidden>
            {info.parts.slice(0, 4).map((p) => (
              <span key={p.id} className="h-1 w-1 rounded-full" style={{ background: p.color }} />
            ))}
          </span>
          <span
            className={cn(
              'num hidden text-[11px] sm:block',
              strong ? 'text-white/90' : 'text-text/80',
            )}
          >
            {formatMinutes(info.total)}
          </span>
        </span>
      )}
    </button>
  );
}
