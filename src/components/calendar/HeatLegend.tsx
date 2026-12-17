import { HEAT_LABELS, heatBg } from './heat';

export function HeatLegend() {
  return (
    <div
      className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted"
      aria-label="Heatmap legend"
    >
      <span className="flex items-center gap-1.5">
        <span
          className="h-3 w-3 rounded-[3px] border border-dashed border-border"
          style={{ background: heatBg(null) }}
        />
        No target
      </span>
      <span className="flex items-center gap-1">
        <span className="mr-1">Less</span>
        {HEAT_LABELS.map((l, i) => (
          <span
            key={l}
            title={l}
            className="h-3 w-3 rounded-[3px] border border-border/60"
            style={{ background: heatBg(i as 0 | 1 | 2 | 3 | 4) }}
          />
        ))}
        <span className="ml-1">More</span>
      </span>
      <span className="hidden text-subtle sm:inline">
        Shade = daily efficiency ({HEAT_LABELS.join(', ')})
      </span>
    </div>
  );
}
