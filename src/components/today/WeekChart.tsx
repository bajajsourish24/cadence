import { Card, CardHeader } from '@/components/ui/Card';
import { StackedBars } from '@/components/charts/StackedBars';
import { Legend } from '@/components/charts/Legend';
import { addDaysKey } from '@/lib/dates';
import { dailySeries } from '@/lib/series';
import { formatMinutes } from '@/lib/format';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import { useMemo } from 'react';

export function WeekChart() {
  const ctx = useMetricContext();
  const all = useAllCategories();
  const logs = useStore((s) => s.logs);
  const range = { start: addDaysKey(ctx.today, -6), end: ctx.today };
  const rows = useMemo(
    () => dailySeries(all, logs, { start: addDaysKey(ctx.today, -6), end: ctx.today }, ctx),
    [all, logs, ctx],
  );
  const shown = all.filter((c) => !c.archived || rows.some((r) => Number(r[c.id]) > 0));
  const total = rows.reduce((s, r) => s + r.total, 0);

  return (
    <Card>
      <CardHeader
        title="Last 7 days"
        description={
          <>
            <span className="num">{formatMinutes(total)}</span> logged · avg{' '}
            <span className="num">{formatMinutes(total / 7)}</span>/day
          </>
        }
      />
      <div className="px-3 pb-4 pt-4 md:px-4">
        <StackedBars
          rows={rows}
          categories={shown}
          height={180}
          xKey="weekday"
          compact
          showTarget
          label={`Minutes per category, ${range.start} to ${range.end}`}
        />
        <div className="mt-3 px-2">
          <Legend categories={shown} extra={{ label: 'Target', dashed: true }} />
        </div>
      </div>
    </Card>
  );
}
