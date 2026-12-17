import { monthGrid, monthKeyOf, orderedWeekdays, WEEKDAY_SHORT } from '@/lib/dates';
import type { DateKey, MonthKey } from '@/types';
import { DayCell } from './DayCell';
import { useDayInfo } from './useDayInfo';

type Props = {
  month: MonthKey;
  weekStartsOn: 0 | 1;
  today: DateKey;
  selected: DateKey | null;
  onOpen: (date: DateKey) => void;
};

export function MonthGrid({ month, weekStartsOn, today, selected, onOpen }: Props) {
  const grid = monthGrid(month, weekStartsOn);
  const flat = grid.flat();
  const info = useDayInfo(flat[0], flat[flat.length - 1]);

  return (
    <div role="grid" aria-label="Month calendar" className="select-none">
      <div role="row" className="mb-2 grid grid-cols-7 gap-1 sm:gap-1.5">
        {orderedWeekdays(weekStartsOn).map((d) => (
          <div
            role="columnheader"
            key={d}
            className="text-center text-[11px] font-medium uppercase tracking-wider text-subtle"
          >
            <span className="sm:hidden">{WEEKDAY_SHORT[d][0]}</span>
            <span className="hidden sm:inline">{WEEKDAY_SHORT[d]}</span>
          </div>
        ))}
      </div>
      <div className="space-y-1 sm:space-y-1.5">
        {grid.map((row) => (
          <div role="row" key={row[0]} className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {row.map((date) => (
              <div role="gridcell" key={date}>
                <DayCell
                  info={info.get(date)!}
                  inMonth={monthKeyOf(date) === month}
                  isToday={date === today}
                  isFuture={date > today}
                  selected={date === selected}
                  onOpen={() => onOpen(date)}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
