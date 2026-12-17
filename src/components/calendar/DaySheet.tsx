import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { DayLogEditor } from '@/components/log/DayLogEditor';
import { addDaysKey, formatLongDate } from '@/lib/dates';
import { formatMinutes, formatPct } from '@/lib/format';
import type { DateKey } from '@/types';
import { useDayInfo } from './useDayInfo';

export function DaySheet({
  date,
  today,
  onClose,
  onNavigate,
}: {
  date: DateKey | null;
  today: DateKey;
  onClose: () => void;
  onNavigate: (date: DateKey) => void;
}) {
  const key = date ?? today;
  const info = useDayInfo(key, key).get(key);
  const next = addDaysKey(key, 1);

  return (
    <Sheet
      open={date !== null}
      onClose={onClose}
      title={formatLongDate(key)}
      description={
        <span className="num">
          {formatMinutes(info?.total ?? 0)} logged ·{' '}
          {info?.efficiency == null ? 'no target' : `${formatPct(info.efficiency)} efficiency`}
        </span>
      }
      headerActions={
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Previous day"
            onClick={() => onNavigate(addDaysKey(key, -1))}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Next day"
            disabled={next > today}
            onClick={() => onNavigate(next)}
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Button>
        </>
      }
    >
      {date && <DayLogEditor key={date} date={date} />}
    </Sheet>
  );
}
