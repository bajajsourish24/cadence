import { Info } from 'lucide-react';
import { useId, useState } from 'react';
import { cn } from '@/lib/cn';

/** ⓘ tooltip explaining a metric in plain English. Works with hover, focus and tap. */
export function InfoTip({ text, className }: { text: string; className?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className={cn('relative inline-flex', className)}>
      <button
        type="button"
        aria-label="How this is calculated"
        aria-describedby={id}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full text-subtle hover:text-muted"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      >
        <Info className="h-3.5 w-3.5" aria-hidden />
      </button>
      <span
        role="tooltip"
        id={id}
        className={cn(
          'pointer-events-none absolute left-1/2 top-full z-50 mt-2 w-64 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-input border border-border bg-elevated px-3 py-2',
          'text-left text-xs font-normal normal-case leading-relaxed tracking-normal text-muted shadow-sheet',
          !open && 'hidden',
        )}
      >
        {text}
      </span>
    </span>
  );
}
