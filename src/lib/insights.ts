/** Plain-language highlights for the monthly report. */
import type { Category, Logs, MetricContext, MonthKey } from '@/types';
import { addMonthsKey, formatMonthShort, monthRange, WEEKDAY_LONG } from './dates';
import { formatMinutes } from './format';
import { categoryStats, relativeChange, type PeriodSummary } from './metrics';
import { weekdayPattern } from './series';

export type Highlight = { tone: 'positive' | 'negative' | 'neutral'; text: string };

export function buildHighlights(
  categories: Category[],
  logs: Logs,
  month: MonthKey,
  current: PeriodSummary,
  previous: PeriodSummary,
  ctx: MetricContext,
): Highlight[] {
  const out: Highlight[] = [];
  const byId = new Map(categories.map((c) => [c.id, c]));
  const prevById = new Map(previous.perCategory.map((s) => [s.categoryId, s]));
  const prevMonthName = formatMonthShort(addMonthsKey(month, -1));
  const scored = current.perCategory.filter((s) => s.scheduledDays > 0);
  if (scored.length === 0) return out;

  // Longest streak this month
  const streakLeader = [...scored].sort((a, b) => b.bestStreak - a.bestStreak)[0];
  if (streakLeader && streakLeader.bestStreak >= 3) {
    const c = byId.get(streakLeader.categoryId);
    out.push({
      tone: 'positive',
      text: `${c?.name}: ${streakLeader.bestStreak}-day streak, your best this month.`,
    });
  }

  // Best category by efficiency
  const ranked = [...scored].sort((a, b) => (b.efficiency ?? 0) - (a.efficiency ?? 0));
  const best = ranked[0];
  const worst = ranked[ranked.length - 1];
  if (best && best.efficiency != null && ranked.length > 1) {
    out.push({
      tone: 'positive',
      text: `${byId.get(best.categoryId)?.name} leads at ${Math.round(best.efficiency)}% efficiency.`,
    });
  }

  // Biggest movers vs last month (relative change in efficiency)
  const movers = scored
    .map((s) => {
      const p = prevById.get(s.categoryId);
      return { s, change: relativeChange(s.efficiency, p?.efficiency ?? null) };
    })
    .filter((m): m is { s: (typeof scored)[number]; change: number } => m.change != null)
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
  for (const m of movers.slice(0, 2)) {
    if (Math.abs(m.change) < 10) continue;
    const name = byId.get(m.s.categoryId)?.name;
    const dir = m.change > 0 ? 'rose' : 'fell';
    out.push({
      tone: m.change > 0 ? 'positive' : 'negative',
      text: `${name} ${dir} ${Math.round(Math.abs(m.change))}% vs ${prevMonthName}.`,
    });
  }

  // Weakest category when it is clearly behind
  if (worst && worst !== best && worst.efficiency != null && worst.efficiency < 60) {
    out.push({
      tone: 'negative',
      text: `${byId.get(worst.categoryId)?.name} needs attention: ${Math.round(worst.efficiency)}% efficiency, target hit on ${worst.hitDays} of ${worst.scheduledDays} days.`,
    });
  }

  // Weekday pattern
  const pattern = weekdayPattern(categories, logs, monthRange(month), ctx).filter(
    (w) => w.avgEfficiency != null && w.days >= 2,
  );
  if (pattern.length >= 4) {
    const sorted = [...pattern].sort((a, b) => (a.avgEfficiency ?? 0) - (b.avgEfficiency ?? 0));
    const weakest = sorted[0];
    const strongest = sorted[sorted.length - 1];
    out.push({ tone: 'neutral', text: `${WEEKDAY_LONG[weakest.weekday]}s are your weakest day.` });
    if (strongest.weekday !== weakest.weekday) {
      out.push({
        tone: 'positive',
        text: `${WEEKDAY_LONG[strongest.weekday]}s are your strongest, averaging ${Math.round(strongest.avgEfficiency ?? 0)}%.`,
      });
    }
  }

  // Overall time vs last month
  const totalChange = relativeChange(current.totalMinutes, previous.totalMinutes);
  if (totalChange != null && Math.abs(totalChange) >= 5) {
    out.push({
      tone: totalChange > 0 ? 'positive' : 'negative',
      text: `${formatMinutes(current.totalMinutes)} logged in total, ${Math.round(Math.abs(totalChange))}% ${totalChange > 0 ? 'more' : 'less'} than ${prevMonthName}.`,
    });
  }

  // Overachiever: volume far above efficiency means binge days
  for (const s of scored) {
    if (s.volume != null && s.efficiency != null && s.volume - s.efficiency >= 25) {
      out.push({
        tone: 'neutral',
        text: `${byId.get(s.categoryId)?.name}: volume ${Math.round(s.volume)}% but efficiency ${Math.round(s.efficiency)}%. Long sessions are covering for skipped days.`,
      });
      break;
    }
  }

  return out.slice(0, 7);
}

/** Convenience used by the Today page: the all-time stats of one category. */
export function allTimeStats(category: Category, logs: Logs, ctx: MetricContext) {
  return categoryStats(category, logs, { start: ctx.trackingStartDate, end: ctx.today }, ctx);
}
