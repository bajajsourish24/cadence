import { formatMinutes } from '@/lib/format';

type Item = {
  name?: string | number;
  value?: number | string | (string | number)[];
  color?: string;
  dataKey?: string | number;
};

/** Shared tooltip body: title + one row per series, text in text tokens, swatch carries identity. */
export function ChartTooltip({
  active,
  payload,
  title,
  format = (v) => formatMinutes(v),
  footer,
}: {
  active?: boolean;
  payload?: Item[];
  title?: string;
  format?: (v: number) => string;
  footer?: string;
}) {
  if (!active || !payload?.length) return null;
  const items = payload.filter(
    (p) => (typeof p.value === 'number' && (p.value as number) > 0) || p.dataKey === 'value',
  );
  return (
    <div className="min-w-[160px] rounded-input border border-border bg-elevated px-3 py-2 text-xs shadow-sheet">
      {title && <div className="mb-1.5 font-medium text-text">{title}</div>}
      {items.length === 0 && <div className="text-muted">Nothing logged</div>}
      {items.map((p) => (
        <div key={String(p.dataKey ?? p.name)} className="flex items-center gap-2 py-0.5">
          <span className="h-2 w-2 rounded-[2px]" style={{ background: p.color }} aria-hidden />
          <span className="flex-1 text-muted">{p.name}</span>
          <span className="num text-text">{format(Number(p.value))}</span>
        </div>
      ))}
      {footer && <div className="mt-1.5 border-t border-border pt-1.5 text-muted">{footer}</div>}
    </div>
  );
}
