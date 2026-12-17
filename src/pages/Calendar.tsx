import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { MonthNav } from '@/components/ui/MonthNav';
import { Segmented } from '@/components/ui/Segmented';
import { DaySheet } from '@/components/calendar/DaySheet';
import { HeatLegend } from '@/components/calendar/HeatLegend';
import { MonthGrid } from '@/components/calendar/MonthGrid';
import { MonthSummary } from '@/components/calendar/MonthSummary';
import { YearHeatmap } from '@/components/calendar/YearHeatmap';
import { useKeyboardShortcuts } from '@/app/shortcuts';
import { addMonthsKey, formatMonth, monthKeyOf } from '@/lib/dates';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import { useMonthComparison } from '@/store/useMetrics';
import type { DateKey } from '@/types';

type View = 'month' | 'year';

export default function CalendarPage() {
  const ctx = useMetricContext();
  const weekStartsOn = useStore((s) => s.settings.weekStartsOn);
  const categories = useAllCategories();
  const thisMonth = monthKeyOf(ctx.today);
  const thisYear = Number(ctx.today.slice(0, 4));
  const [month, setMonth] = useState(thisMonth);
  const [year, setYear] = useState(thisYear);
  const [view, setView] = useState<View>('month');
  const [selected, setSelected] = useState<DateKey | null>(null);
  const { current } = useMonthComparison(month);

  const prev = () =>
    view === 'month' ? setMonth((m) => addMonthsKey(m, -1)) : setYear((y) => y - 1);
  const next = () =>
    view === 'month' ? setMonth((m) => addMonthsKey(m, 1)) : setYear((y) => y + 1);
  const shortcuts = useMemo(
    () => ({ ArrowLeft: prev, ArrowRight: next }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [view],
  );
  useKeyboardShortcuts(shortcuts);

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MonthNav
          label={view === 'month' ? formatMonth(month) : String(year)}
          onPrev={prev}
          onNext={next}
          onToday={() => {
            setMonth(thisMonth);
            setYear(thisYear);
          }}
          todayDisabled={view === 'month' ? month === thisMonth : year === thisYear}
        />
        <Segmented<View>
          label="Calendar view"
          value={view}
          onChange={setView}
          options={[
            { value: 'month', label: 'Month' },
            { value: 'year', label: 'Year heatmap' },
          ]}
        />
      </div>

      <Card className="p-3 sm:p-5">
        {view === 'month' ? (
          <MonthGrid
            month={month}
            weekStartsOn={weekStartsOn}
            today={ctx.today}
            selected={selected}
            onOpen={setSelected}
          />
        ) : (
          <YearHeatmap
            year={year}
            weekStartsOn={weekStartsOn}
            today={ctx.today}
            onOpen={setSelected}
          />
        )}
        <div className="mt-5 border-t border-border pt-4">
          <HeatLegend />
        </div>
      </Card>

      {view === 'month' && (
        <Card className="p-5">
          <MonthSummary summary={current} categories={categories} />
        </Card>
      )}

      <DaySheet
        date={selected}
        today={ctx.today}
        onClose={() => setSelected(null)}
        onNavigate={setSelected}
      />
    </div>
  );
}
