import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { WeekdayRow } from '@/lib/series';
import { orderedWeekdays, WEEKDAY_LONG, WEEKDAY_SHORT } from '@/lib/dates';
import { formatHoursShort, formatMinutes, formatPct } from '@/lib/format';
import { ChartFrame } from './ChartFrame';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from './useChartTheme';

export function WeekdayBars({
  rows,
  weekStartsOn,
  height = 220,
}: {
  rows: WeekdayRow[];
  weekStartsOn: 0 | 1;
  height?: number;
}) {
  const t = useChartTheme();
  const data = orderedWeekdays(weekStartsOn).map((d) => ({
    label: WEEKDAY_SHORT[d],
    name: WEEKDAY_LONG[d],
    value: rows[d].avgMinutes ?? 0,
    eff: rows[d].avgEfficiency,
  }));
  const max = Math.max(...data.map((d) => d.value));
  return (
    <ChartFrame
      label="Average minutes logged by weekday"
      height={height}
      columns={[
        { key: 'name', label: 'Weekday' },
        { key: 'avg', label: 'Average time' },
        { key: 'eff', label: 'Average efficiency' },
      ]}
      rows={data.map((d) => ({ name: d.name, avg: formatMinutes(d.value), eff: formatPct(d.eff) }))}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
          barCategoryGap="28%"
        >
          <CartesianGrid vertical={false} stroke={t.grid} strokeOpacity={0.6} />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: t.axis, fontSize: 11 }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={44}
            tick={{ fill: t.axis, fontSize: 11, fontFamily: 'JetBrains Mono' }}
            tickFormatter={(v: number) => formatHoursShort(v)}
          />
          <Tooltip
            cursor={{ fill: t.border, fillOpacity: 0.35 }}
            content={({ active, payload }) => {
              const d = payload?.[0]?.payload as (typeof data)[number] | undefined;
              return (
                <ChartTooltip
                  active={active}
                  title={d?.name}
                  payload={
                    d
                      ? [{ name: 'Average', value: d.value, color: t.accent, dataKey: 'value' }]
                      : []
                  }
                  footer={d ? `Avg efficiency ${formatPct(d.eff)}` : undefined}
                />
              );
            }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false}>
            {data.map((d) => (
              <Cell
                key={d.label}
                fill={t.accent}
                fillOpacity={d.value === max && max > 0 ? 1 : 0.45}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
