import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { InfoTip } from '@/components/ui/InfoTip';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatMinutes, formatPct } from '@/lib/format';
import { METRIC_INFO } from '@/lib/metric-info';
import type { PeriodSummary } from '@/lib/metrics';
import type { Category } from '@/types';

export function MonthSummary({
  summary,
  categories,
}: {
  summary: PeriodSummary;
  categories: Category[];
}) {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const rows = summary.perCategory.filter((s) => s.scheduledDays > 0 || s.totalMinutes > 0);
  if (rows.length === 0) {
    return <p className="text-[13px] text-muted">Nothing scheduled in this month yet.</p>;
  }
  return (
    <div>
      <div className="mb-3 flex items-center gap-1.5 text-xs text-muted">
        Efficiency by focus area <InfoTip text={METRIC_INFO.efficiency} />
      </div>
      <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((s) => {
          const c = byId.get(s.categoryId)!;
          return (
            <li key={s.categoryId} className="flex items-center gap-3">
              <CategoryIcon icon={c.icon} color={c.color} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px]">
                  <span className="truncate">{c.name}</span>
                  <span className="num shrink-0 text-xs text-muted">
                    {formatMinutes(s.totalMinutes)} ·{' '}
                    <span className="text-text">{formatPct(s.efficiency)}</span>
                  </span>
                </div>
                <ProgressBar value={s.efficiency} color={c.color} label={`${c.name} efficiency`} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
