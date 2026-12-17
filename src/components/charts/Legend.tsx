import type { Category } from '@/types';

export function Legend({
  categories,
  extra,
}: {
  categories: Category[];
  extra?: { label: string; dashed?: boolean };
}) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
      {categories.map((c) => (
        <li key={c.id} className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[2px]" style={{ background: c.color }} aria-hidden />
          {c.name}
        </li>
      ))}
      {extra && (
        <li className="flex items-center gap-1.5">
          <span className="h-0 w-3 border-t border-dashed border-muted" aria-hidden />
          {extra.label}
        </li>
      )}
    </ul>
  );
}
