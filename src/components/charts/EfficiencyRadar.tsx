import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { formatPct } from '@/lib/format';
import { ChartFrame } from './ChartFrame';
import { ChartTooltip } from './ChartTooltip';
import { useChartTheme } from './useChartTheme';

export type RadarPoint = { name: string; current: number; previous: number | null };

export function EfficiencyRadar({
  points,
  height = 240,
}: {
  points: RadarPoint[];
  height?: number;
}) {
  const t = useChartTheme();
  return (
    <ChartFrame
      label="Efficiency across focus areas, this month vs last month"
      height={height}
      columns={[
        { key: 'name', label: 'Focus area' },
        { key: 'current', label: 'This month' },
        { key: 'previous', label: 'Last month' },
      ]}
      rows={points.map((p) => ({
        name: p.name,
        current: formatPct(p.current),
        previous: formatPct(p.previous),
      }))}
    >
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart
          data={points}
          outerRadius="68%"
          margin={{ top: 8, right: 36, bottom: 8, left: 36 }}
        >
          <PolarGrid stroke={t.grid} />
          <PolarAngleAxis dataKey="name" tick={{ fill: t.text, fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name="Last month"
            dataKey="previous"
            stroke={t.axis}
            strokeDasharray="4 3"
            fill="none"
            strokeWidth={1.5}
            isAnimationActive={false}
          />
          <Radar
            name="This month"
            dataKey="current"
            stroke={t.accent}
            fill={t.accent}
            fillOpacity={0.18}
            strokeWidth={2}
            isAnimationActive={false}
          />
          <Tooltip
            content={({ active, payload, label }) => (
              <ChartTooltip
                active={active}
                payload={payload}
                title={String(label ?? '')}
                format={(v) => formatPct(v)}
              />
            )}
          />
        </RadarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
