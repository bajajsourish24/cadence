import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatHoursShort, formatMinutes } from '@/lib/format';
import { formatShortDate } from '@/lib/dates';
import type { DailyRow } from '@/lib/series';
import type { Category } from '@/types';
import { ChartFrame } from './ChartFrame';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from './useChartTheme';

type Props = {
  rows: DailyRow[];
  categories: Category[];
  height: number;
  label: string;
  xKey: 'day' | 'weekday';
  showTarget?: boolean;
  compact?: boolean;
};

/** Stacked minutes per day by category, with an optional dashed target line. */
export function StackedBars({ rows, categories, height, label, xKey, showTarget, compact }: Props) {
  const t = useChartTheme();
  const data = rows.map((r) => ({
    ...r,
    weekday: formatShortDate(r.date).slice(0, 3),
    target: r.future ? null : r.target,
  }));
  const last = categories.length - 1;
  const Chart = showTarget ? ComposedChart : BarChart;

  return (
    <ChartFrame
      label={label}
      height={height}
      columns={[
        { key: 'date', label: 'Date' },
        ...categories.map((c) => ({ key: c.id, label: c.name })),
        { key: 'total', label: 'Total' },
      ]}
      rows={rows.map((r) => {
        const out: Record<string, string> = {
          date: formatShortDate(r.date),
          total: formatMinutes(r.total),
        };
        for (const c of categories) out[c.id] = formatMinutes(Number(r[c.id] ?? 0));
        return out;
      })}
    >
      <ResponsiveContainer width="100%" height="100%">
        <Chart
          data={data}
          margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
          barCategoryGap={compact ? '28%' : '22%'}
        >
          <CartesianGrid vertical={false} stroke={t.grid} strokeOpacity={0.6} />
          <XAxis
            dataKey={xKey}
            tickLine={false}
            axisLine={false}
            tick={{ fill: t.axis, fontSize: 11 }}
            interval={compact ? 0 : 'preserveStartEnd'}
            minTickGap={8}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: t.axis, fontSize: 11, fontFamily: 'JetBrains Mono' }}
            tickFormatter={(v: number) => formatHoursShort(v)}
            width={44}
            allowDecimals={false}
          />
          <Tooltip
            cursor={{ fill: t.border, fillOpacity: 0.35 }}
            content={({ active, payload, label: l }) => {
              const row = data.find((d) => d[xKey] === l);
              return (
                <ChartTooltip
                  active={active}
                  payload={payload?.filter((p) => p.dataKey !== 'target')}
                  title={row ? formatShortDate(row.date) : undefined}
                  footer={
                    row
                      ? `Total ${formatMinutes(row.total)}${row.target ? ` · target ${formatMinutes(row.target)}` : ''}`
                      : undefined
                  }
                />
              );
            }}
          />
          {categories.map((c, i) => (
            <Bar
              key={c.id}
              dataKey={c.id}
              name={c.name}
              stackId="a"
              fill={c.color}
              stroke={t.surface}
              strokeWidth={1}
              radius={i === last ? [4, 4, 0, 0] : 0}
              maxBarSize={compact ? 28 : 18}
              isAnimationActive={false}
            />
          ))}
          {showTarget && (
            <Line
              type="stepAfter"
              dataKey="target"
              name="Target"
              stroke={t.text}
              strokeDasharray="4 4"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          )}
        </Chart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
