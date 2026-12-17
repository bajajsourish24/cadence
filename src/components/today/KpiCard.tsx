import type { ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { InfoTip } from '@/components/ui/InfoTip';

export function KpiCard({
  label,
  info,
  value,
  sub,
  delta,
}: {
  label: string;
  info: string;
  value: ReactNode;
  sub?: ReactNode;
  delta?: ReactNode;
}) {
  return (
    <Card className="flex min-w-0 flex-col p-4">
      <div className="flex items-center gap-1.5 text-xs text-muted">
        <span className="truncate">{label}</span>
        <InfoTip text={info} />
      </div>
      <div className="mt-2 flex items-baseline gap-2">{value}</div>
      <div className="mt-1 flex min-h-[18px] items-center justify-between gap-2 text-xs text-muted">
        <span className="min-w-0 leading-snug">{sub}</span>
        {delta}
      </div>
    </Card>
  );
}
