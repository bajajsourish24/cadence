import { ChartColumn, ImageDown, Printer } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { MonthNav } from '@/components/ui/MonthNav';
import { useToast } from '@/components/ui/toast-context';
import { Legend } from '@/components/charts/Legend';
import { StackedBars } from '@/components/charts/StackedBars';
import { TrendLines } from '@/components/charts/TrendLines';
import { Donut } from '@/components/charts/Donut';
import { WeekdayBars } from '@/components/charts/WeekdayBars';
import { EfficiencyRadar } from '@/components/charts/EfficiencyRadar';
import { Highlights } from '@/components/insights/Highlights';
import { Overview } from '@/components/insights/Overview';
import { ReportCard } from '@/components/insights/ReportCard';
import { useKeyboardShortcuts } from '@/app/shortcuts';
import { addMonthsKey, formatMonth, formatMonthShort, monthKeyOf } from '@/lib/dates';
import { downloadNodeAsPng } from '@/lib/export-image';
import { buildHighlights } from '@/lib/insights';
import { categoryStats, targetOn } from '@/lib/metrics';
import { dailySeries, distribution, efficiencyTrend, weekdayPattern } from '@/lib/series';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import { useMonthComparison } from '@/store/useMetrics';

export default function InsightsPage() {
  const ctx = useMetricContext();
  const all = useAllCategories();
  const logs = useStore((s) => s.logs);
  const weekStartsOn = useStore((s) => s.settings.weekStartsOn);
  const thisMonth = monthKeyOf(ctx.today);
  const [month, setMonth] = useState(thisMonth);
  const { current, previous, currentRange } = useMonthComparison(month);
  const report = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [exporting, setExporting] = useState(false);

  const shortcuts = useMemo(
    () => ({
      ArrowLeft: () => setMonth((m) => addMonthsKey(m, -1)),
      ArrowRight: () => setMonth((m) => (m < thisMonth ? addMonthsKey(m, 1) : m)),
    }),
    [thisMonth],
  );
  useKeyboardShortcuts(shortcuts);

  // Show a category if it was scheduled or logged this month (keeps archived history visible).
  const shownIds = new Set(
    current.perCategory
      .filter((s) => s.scheduledDays > 0 || s.totalMinutes > 0)
      .map((s) => s.categoryId),
  );
  const categories = all.filter((c) => shownIds.has(c.id));
  const prevById = new Map(previous.perCategory.map((s) => [s.categoryId, s]));
  const endOfView = currentRange.end < ctx.today ? currentRange.end : ctx.today;

  const data = useMemo(() => {
    const totals = Object.fromEntries(
      current.perCategory.map((s) => [s.categoryId, s.totalMinutes]),
    );
    return {
      daily: dailySeries(categories, logs, currentRange, ctx),
      trend: efficiencyTrend(categories, logs, currentRange, ctx),
      weekday: weekdayPattern(categories, logs, currentRange, ctx),
      slices: distribution(categories, totals),
      highlights: buildHighlights(all, logs, month, current, previous, ctx),
      streaks: new Map(
        all.map((c) => [
          c.id,
          categoryStats(
            c,
            logs,
            { start: ctx.trackingStartDate, end: endOfView },
            { ...ctx, today: endOfView },
          ).currentStreak,
        ]),
      ),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, previous, logs, ctx, month]);

  const prevLabel = formatMonthShort(addMonthsKey(month, -1));
  const empty = current.totalMinutes === 0 && current.score == null;

  const exportPng = async () => {
    if (!report.current) return;
    setExporting(true);
    try {
      await downloadNodeAsPng(report.current, `cadence-report-${month}.png`);
      toast('Report exported');
    } catch {
      toast('Export failed. Try Print instead.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <MonthNav
          label={formatMonth(month)}
          onPrev={() => setMonth((m) => addMonthsKey(m, -1))}
          onNext={() => setMonth((m) => addMonthsKey(m, 1))}
          nextDisabled={month >= thisMonth}
          onToday={() => setMonth(thisMonth)}
          todayDisabled={month === thisMonth}
        />
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => window.print()} disabled={empty}>
            <Printer className="h-3.5 w-3.5" aria-hidden /> Print
          </Button>
          <Button size="sm" variant="outline" onClick={exportPng} disabled={empty || exporting}>
            <ImageDown className="h-3.5 w-3.5" aria-hidden />{' '}
            {exporting ? 'Exporting…' : 'Export PNG'}
          </Button>
        </div>
      </div>

      {empty ? (
        <Card>
          <EmptyState
            icon={ChartColumn}
            title={`No data for ${formatMonth(month)}`}
            body="Your monthly report builds itself from the time you log. Log a few days, or load demo data in Settings to explore."
            action={
              <div className="flex gap-2">
                <Link
                  to="/"
                  className="inline-flex h-9 items-center rounded-input bg-accent px-3.5 text-sm font-medium text-white hover:bg-accent-hover"
                >
                  Log today
                </Link>
                <Link
                  to="/settings"
                  className="inline-flex h-9 items-center rounded-input border border-border px-3.5 text-sm font-medium hover:bg-elevated"
                >
                  Settings
                </Link>
              </div>
            }
          />
        </Card>
      ) : (
        <div ref={report} className="space-y-4 bg-bg md:space-y-5">
          <p className="hidden text-lg font-semibold print:block">
            Cadence report · {formatMonth(month)}
          </p>
          <Overview
            current={current}
            previous={previous}
            prevLabel={month === thisMonth ? `same days of ${prevLabel}` : prevLabel}
          />

          <div className="grid gap-4 md:gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader
                title="Daily time"
                description="Minutes by focus area, with your daily target"
              />
              <div className="px-3 pb-4 pt-4 md:px-4">
                <StackedBars
                  rows={data.daily}
                  categories={categories}
                  height={240}
                  xKey="day"
                  showTarget
                  label={`Daily time by focus area, ${formatMonth(month)}`}
                />
                <div className="mt-3 px-2">
                  <Legend categories={categories} extra={{ label: 'Target' }} />
                </div>
              </div>
            </Card>
            <Card>
              <CardHeader title="Highlights" description="What stood out this month" />
              <div className="p-5 pt-4">
                <Highlights items={data.highlights} />
              </div>
            </Card>
          </div>

          <section
            aria-label="Report cards"
            className="grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3"
          >
            {categories.map((c) => {
              const s = current.perCategory.find((x) => x.categoryId === c.id)!;
              return (
                <ReportCard
                  key={c.id}
                  category={c}
                  stats={s}
                  previous={prevById.get(c.id)}
                  currentStreak={data.streaks.get(c.id) ?? 0}
                  target={targetOn(c, endOfView)}
                />
              );
            })}
          </section>

          <div className="grid gap-4 md:gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Efficiency trend"
                description="Cumulative month-to-date efficiency"
              />
              <div className="px-3 pb-4 pt-4 md:px-4">
                <TrendLines rows={data.trend} categories={categories} />
                <div className="mt-3 px-2">
                  <Legend categories={categories} />
                </div>
              </div>
            </Card>
            <Card>
              <CardHeader title="Time distribution" description="Share of total time" />
              <div className="p-5">
                {data.slices.length ? (
                  <Donut slices={data.slices} />
                ) : (
                  <p className="text-[13px] text-muted">No time logged yet.</p>
                )}
              </div>
            </Card>
            <Card>
              <CardHeader title="Weekday pattern" description="Average time logged per weekday" />
              <div className="px-3 pb-4 pt-4 md:px-4">
                <WeekdayBars rows={data.weekday} weekStartsOn={weekStartsOn} />
              </div>
            </Card>
            <Card>
              <CardHeader
                title="Balance"
                description={`Efficiency by area, this month vs ${prevLabel}`}
              />
              <div className="px-3 pb-4 pt-2">
                <EfficiencyRadar
                  points={categories.map((c) => ({
                    name: c.name,
                    current: Math.round(
                      current.perCategory.find((s) => s.categoryId === c.id)?.efficiency ?? 0,
                    ),
                    previous:
                      prevById.get(c.id)?.efficiency != null
                        ? Math.round(prevById.get(c.id)!.efficiency!)
                        : null,
                  }))}
                />
                <div className="mt-2 flex justify-center gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="h-0.5 w-3 bg-accent" />
                    This month
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 border-t border-dashed border-muted" />
                    {prevLabel}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
