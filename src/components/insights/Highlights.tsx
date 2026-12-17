import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { Highlight } from '@/lib/insights';
import { cn } from '@/lib/cn';

export function Highlights({ items }: { items: Highlight[] }) {
  if (items.length === 0) {
    return (
      <p className="text-[13px] text-muted">Log a few more days and highlights will appear here.</p>
    );
  }
  return (
    <ul className="space-y-2.5">
      {items.map((h) => {
        const Icon =
          h.tone === 'positive' ? ArrowUpRight : h.tone === 'negative' ? ArrowDownRight : Minus;
        return (
          <li key={h.text} className="flex items-start gap-2.5 text-[13px] leading-relaxed">
            <span
              className={cn(
                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md',
                h.tone === 'positive' && 'bg-success/12 text-success',
                h.tone === 'negative' && 'bg-danger/12 text-danger',
                h.tone === 'neutral' && 'bg-elevated text-muted',
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden />
              <span className="sr-only">{h.tone}</span>
            </span>
            <span>{h.text}</span>
          </li>
        );
      })}
    </ul>
  );
}
