import { Flame } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Delta } from '@/components/ui/Delta';
import { InfoTip } from '@/components/ui/InfoTip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatShortDate } from '@/lib/dates';
import { formatMinutes, formatPct } from '@/lib/format';
import { METRIC_INFO } from '@/lib/metric-info';
import { delta, type CategoryStats } from '@/lib/metrics';
import type { Category } from '@/types';

type Props = {
  category: Category;
  stats: CategoryStats;
  previous?: CategoryStats;
  currentStreak: number;
  target: number;
};

function Stat({
  label,
  info,
  value,
  d,
}: {
  label: string;
  info: string;
  value: string;
  d?: number | null;
}) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1 text-[11px] text-muted">
        {label}
        <InfoTip text={info} />
      </dt>
      <dd className="mt-0.5 flex items-baseline gap-1.5">
        <span className="num text-sm">{value}</span>
        {d !== undefined && <Delta value={d} />}
      </dd>
    </div>
  );
}

export function ReportCard({ category, stats, previous, currentStreak, target }: Props) {
  const prev = previous ?? null;
  return (
    <Card className="flex flex-col p-5" data-testid={`report-${category.name}`}>
      <div className="flex items-start gap-3">
        <CategoryIcon icon={category.icon} color={category.color} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">
            {category.name}
            {category.archived && (
              <span className="ml-2 text-xs font-normal text-subtle">archived</span>
            )}
          </h3>
          <p className="num truncate text-xs text-muted">
            {formatMinutes(stats.totalMinutes)} total · target {formatMinutes(target)}/day
          </p>
        </div>
        <div className="text-right">
          <div className="num text-2xl font-medium leading-none">{formatPct(stats.efficiency)}</div>
          <div className="mt-1 flex items-center justify-end gap-1 text-[11px] text-muted">
            efficiency <InfoTip text={METRIC_INFO.efficiency} />
          </div>
        </div>
      </div>
      <ProgressBar
        className="mt-4"
        value={stats.efficiency}
        color={category.color}
        label={`${category.name} efficiency`}
      />
      <div className="mt-1.5 flex justify-end">
        <Delta value={delta(stats.efficiency, prev?.efficiency ?? null)} />
      </div>

      <dl className="mb-4 mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
        <Stat
          label="Volume"
          info={METRIC_INFO.volume}
          value={formatPct(stats.volume)}
          d={delta(stats.volume, prev?.volume ?? null)}
        />
        <Stat
          label="Consistency"
          info={METRIC_INFO.consistency}
          value={formatPct(stats.consistency)}
          d={delta(stats.consistency, prev?.consistency ?? null)}
        />
        <Stat
          label="Showed up"
          info={METRIC_INFO.showedUp}
          value={formatPct(stats.showedUp)}
          d={delta(stats.showedUp, prev?.showedUp ?? null)}
        />
        <Stat
          label="Avg / day"
          info={METRIC_INFO.avgPerDay}
          value={formatMinutes(stats.avgPerDay)}
        />
        <Stat
          label="Per active day"
          info={METRIC_INFO.avgPerActiveDay}
          value={formatMinutes(stats.avgPerActiveDay)}
        />
        <Stat
          label="Days on target"
          info={METRIC_INFO.consistency}
          value={`${stats.hitDays}/${stats.scheduledDays}`}
        />
      </dl>

      <div className="mt-auto flex flex-col gap-1.5 border-t border-border pt-3 text-xs text-muted">
        <span className="mt-1 flex items-center gap-1.5 whitespace-nowrap">
          <Flame className="h-3.5 w-3.5 text-warning" aria-hidden />
          Streak <span className="num text-text">{currentStreak}</span> current ·
          <span className="num text-text">{stats.bestStreak}</span> best this month
          <InfoTip text={METRIC_INFO.streak} />
        </span>
        <span className="truncate">
          Best day:{' '}
          <span className="num text-text">
            {stats.bestDay
              ? `${formatMinutes(stats.bestDay.minutes)} · ${formatShortDate(stats.bestDay.date)}`
              : '—'}
          </span>
        </span>
      </div>
    </Card>
  );
}
