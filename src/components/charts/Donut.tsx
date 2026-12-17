import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { DistributionSlice } from '@/lib/series';
import { formatMinutes } from '@/lib/format';
import { ChartFrame } from './ChartFrame';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from './useChartTheme';

export function Donut({ slices, height = 220 }: { slices: DistributionSlice[]; height?: number }) {
  const t = useChartTheme();
  const total = slices.reduce((s, x) => s + x.minutes, 0);
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative w-full max-w-[220px]">
        <ChartFrame
          label="Time distribution by focus area"
          height={height}
          columns={[
            { key: 'name', label: 'Focus area' },
            { key: 'time', label: 'Time' },
            { key: 'share', label: 'Share' },
          ]}
          rows={slices.map((s) => ({
            name: s.name,
            time: formatMinutes(s.minutes),
            share: `${Math.round((s.minutes / total) * 100)}%`,
          }))}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                rootTabIndex={-1}
                data={slices}
                dataKey="minutes"
                nameKey="name"
                innerRadius="68%"
                outerRadius="96%"
                paddingAngle={slices.length > 1 ? 1.5 : 0}
                stroke={t.surface}
                strokeWidth={2}
                isAnimationActive={false}
              >
                {slices.map((s) => (
                  <Cell key={s.id} fill={s.color} />
                ))}
              </Pie>
              <Tooltip
                content={({ active, payload }) => (
                  <ChartTooltip
                    active={active}
                    payload={payload?.map((p) => ({
                      ...p,
                      color: (p.payload as DistributionSlice).color,
                    }))}
                  />
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartFrame>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="num text-lg font-medium">{formatMinutes(total)}</span>
          <span className="text-[11px] text-muted">total</span>
        </div>
      </div>
      <ul className="w-full flex-1 space-y-2">
        {slices.map((s) => (
          <li key={s.id} className="flex items-center gap-2 text-[13px]">
            <span className="h-2 w-2 rounded-[2px]" style={{ background: s.color }} aria-hidden />
            <span className="flex-1 truncate text-muted">{s.name}</span>
            <span className="num text-xs">{formatMinutes(s.minutes)}</span>
            <span className="num w-10 text-right text-xs text-muted">
              {Math.round((s.minutes / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
