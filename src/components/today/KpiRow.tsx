import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Delta } from '@/components/ui/Delta';
import { monthKeyOf } from '@/lib/dates';
import { formatHoursShort, formatMinutes, formatPct, pluralize } from '@/lib/format';
import { categoryStats, delta } from '@/lib/metrics';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import { useMonthComparison } from '@/store/useMetrics';
import { KpiCard } from './KpiCard';
import { METRIC_INFO } from '@/lib/metric-info';
import { gradeTone } from '@/components/ui/grade';

export function KpiRow() {
  const ctx = useMetricContext();
  const categories = useAllCategories();
  const logs = useStore((s) => s.logs);
  const { current, previous } = useMonthComparison(monthKeyOf(ctx.today));
  // Current streak: the longest running per-category streak right now.
  const streaks = categories
    .filter((c) => !c.archived)
    .map((c) => ({
      c,
      s: categoryStats(c, logs, { start: ctx.trackingStartDate, end: ctx.today }, ctx),
    }))
    .sort((a, b) => b.s.currentStreak - a.s.currentStreak || b.s.bestStreak - a.s.bestStreak);
  const top = streaks[0];

  const ranked = current.perCategory
    .filter((s) => s.efficiency != null)
    .sort((a, b) => (b.efficiency ?? 0) - (a.efficiency ?? 0));
  const byId = new Map(categories.map((c) => [c.id, c]));
  const best = ranked[0];
  const worst = ranked.length > 1 ? ranked[ranked.length - 1] : undefined;

  const catValue = (id?: string, eff?: number | null) => {
    const c = id ? byId.get(id) : undefined;
    if (!c) return <span className="num text-2xl text-subtle">—</span>;
    return (
      <span className="flex min-w-0 items-center gap-2">
        <CategoryIcon icon={c.icon} color={c.color} size="sm" />
        <span className="truncate text-[15px] font-medium">{c.name}</span>
        <span className="num text-xs text-muted">{formatPct(eff ?? null)}</span>
      </span>
    );
  };

  return (
    <section aria-label="Month to date" className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      <KpiCard
        label="Discipline score"
        info={METRIC_INFO.score}
        value={
          <>
            <span className="num text-2xl font-medium" data-testid="kpi-score">
              {current.score == null ? '—' : Math.round(current.score)}
            </span>
            {current.grade && (
              <span
                className={`num rounded-md px-1.5 py-0.5 text-xs font-medium ${gradeTone(current.grade)}`}
              >
                {current.grade}
              </span>
            )}
          </>
        }
        sub="Month to date"
        delta={<Delta value={delta(current.score, previous.score)} />}
      />
      <KpiCard
        label="Total time"
        info={METRIC_INFO.total}
        value={
          <span className="num text-2xl font-medium" data-testid="kpi-total">
            {formatMinutes(current.totalMinutes)}
          </span>
        }
        sub={`vs ${formatHoursShort(previous.totalMinutes)}`}
        delta={
          <Delta
            value={delta(current.totalMinutes, previous.totalMinutes)}
            unit=""
            format={(m) => formatMinutes(m)}
          />
        }
      />
      <KpiCard
        label="Current streak"
        info={METRIC_INFO.topStreak}
        value={
          <>
            <span className="num text-2xl font-medium">{top?.s.currentStreak ?? 0}</span>
            <span className="text-xs text-muted">
              {(top?.s.currentStreak ?? 0) === 1 ? 'day' : 'days'}
            </span>
          </>
        }
        sub={
          top && top.s.currentStreak > 0
            ? `${top.c.name} · best ${pluralize(top.s.bestStreak, 'day')}`
            : 'Hit a target to start one'
        }
      />
      <KpiCard
        label="Best category"
        info={METRIC_INFO.bestCategory}
        value={catValue(best?.categoryId, best?.efficiency)}
        sub="Highest efficiency"
      />
      <KpiCard
        label="Needs attention"
        info={METRIC_INFO.weakestCategory}
        value={catValue(worst?.categoryId, worst?.efficiency)}
        sub="Lowest efficiency"
      />
    </section>
  );
}
