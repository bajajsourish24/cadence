import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { TrendRow } from '@/lib/series';
import { formatShortDate } from '@/lib/dates';
import { formatPct } from '@/lib/format';
import type { Category } from '@/types';
import { ChartFrame } from './ChartFrame';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from './useChartTheme';

export function TrendLines({
  rows,
  categories,
  height = 240,
}: {
  rows: TrendRow[];
  categories: Category[];
  height?: number;
}) {
  const t = useChartTheme();
  return (
    <ChartFrame
      label="Cumulative month-to-date efficiency per focus area"
      height={height}
      columns={[
        { key: 'date', label: 'Date' },
        ...categories.map((c) => ({ key: c.id, label: c.name })),
      ]}
      rows={rows.map((r) => {
        const out: Record<string, string> = { date: formatShortDate(r.date) };
        for (const c of categories) out[c.id] = formatPct(r[c.id] as number | null);
        return out;
      })}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={t.grid} strokeOpacity={0.6} />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tick={{ fill: t.axis, fontSize: 11 }}
            minTickGap={12}
          />
          <YAxis
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickLine={false}
            axisLine={false}
            width={44}
            tick={{ fill: t.axis, fontSize: 11, fontFamily: 'JetBrains Mono' }}
            tickFormatter={(v: number) => `${v}%`}
          />
          <ReferenceLine y={100} stroke={t.axis} strokeDasharray="4 4" strokeOpacity={0.5} />
          <Tooltip
            cursor={{ stroke: t.axis, strokeDasharray: '3 3' }}
            content={({ active, payload, label }) => {
              const row = rows.find((r) => r.day === label);
              return (
                <ChartTooltip
                  active={active}
                  payload={payload}
                  title={row ? formatShortDate(row.date) : undefined}
                  format={(v) => formatPct(v)}
                />
              );
            }}
          />
          {categories.map((c) => (
            <Line
              key={c.id}
              type="monotone"
              dataKey={c.id}
              name={c.name}
              stroke={c.color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: t.surface }}
              connectNulls
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
