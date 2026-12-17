import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export function MonthNav({
  label,
  onPrev,
  onNext,
  onToday,
  nextDisabled,
  todayDisabled,
}: {
  label: string;
  onPrev: () => void;
  onNext: () => void;
  onToday?: () => void;
  nextDisabled?: boolean;
  todayDisabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Previous"
        onClick={onPrev}
        aria-keyshortcuts="ArrowLeft"
      >
        <ChevronLeft className="h-4 w-4" aria-hidden />
      </Button>
      <h1
        className="min-w-[9.5rem] text-center text-lg font-semibold tracking-tight"
        aria-live="polite"
      >
        {label}
      </h1>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Next"
        onClick={onNext}
        disabled={nextDisabled}
        aria-keyshortcuts="ArrowRight"
      >
        <ChevronRight className="h-4 w-4" aria-hidden />
      </Button>
      {onToday && (
        <Button
          variant="outline"
          size="sm"
          className="ml-2"
          onClick={onToday}
          disabled={todayDisabled}
        >
          Today
        </Button>
      )}
    </div>
  );
}
