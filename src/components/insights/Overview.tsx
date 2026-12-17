import { Card } from '@/components/ui/Card';
import { Delta } from '@/components/ui/Delta';
import { InfoTip } from '@/components/ui/InfoTip';
import { Ring } from '@/components/ui/Ring';
import { gradeTone } from '@/components/ui/grade';
import { formatMinutes, formatPct } from '@/lib/format';
import { METRIC_INFO } from '@/lib/metric-info';
import { delta, type PeriodSummary } from '@/lib/metrics';

export function Overview({
  current,
  previous,
  prevLabel,
}: {
  current: PeriodSummary;
  previous: PeriodSummary;
  prevLabel: string;
}) {
  const items = [
    {
      label: 'Efficiency',
      info: METRIC_INFO.efficiency,
      value: formatPct(current.efficiency),
      d: delta(current.efficiency, previous.efficiency),
    },
    {
      label: 'Consistency',
      info: METRIC_INFO.consistency,
      value: formatPct(current.consistency),
      d: delta(current.consistency, previous.consistency),
    },
    {
      label: 'Total time',
      info: METRIC_INFO.total,
      value: formatMinutes(current.totalMinutes),
      d: delta(current.totalMinutes, previous.totalMinutes),
      fmt: (m: number) => formatMinutes(m),
    },
  ];
  return (
    <Card className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center md:p-6">
      <div className="flex items-center gap-5">
        <Ring
          value={current.score}
          size={104}
          stroke={9}
          label={`Discipline score ${current.score == null ? 'not available' : Math.round(current.score)}`}
        >
          <span className="num text-2xl font-medium">
            {current.score == null ? '—' : Math.round(current.score)}
          </span>
          <span className="text-[11px] text-muted">score</span>
        </Ring>
        <div>
          <div className="flex items-center gap-1.5 text-xs text-muted">
            Discipline score <InfoTip text={METRIC_INFO.score} />
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            {current.grade ? (
              <span
                className={`num rounded-md px-2 py-0.5 text-lg font-medium ${gradeTone(current.grade)}`}
              >
                {current.grade}
              </span>
            ) : (
              <span className="num text-lg text-subtle">—</span>
            )}
            <Delta value={delta(current.score, previous.score)} />
          </div>
          <p className="mt-1 text-xs text-subtle">vs {prevLabel}</p>
        </div>
      </div>
      <dl className="grid flex-1 grid-cols-3 gap-4 sm:border-l sm:border-border sm:pl-6">
        {items.map((it) => (
          <div key={it.label} className="min-w-0">
            <dt className="flex items-center gap-1 text-xs text-muted">
              {it.label} <InfoTip text={it.info} />
            </dt>
            <dd className="num mt-1 whitespace-nowrap text-base font-medium sm:text-xl">
              {it.value}
            </dd>
            <dd>
              <Delta value={it.d} unit={it.fmt ? '' : 'pts'} format={it.fmt} />
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
