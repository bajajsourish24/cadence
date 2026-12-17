import { Reorder, useDragControls } from 'framer-motion';
import { ArrowDown, ArrowUp, GripVertical, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { orderedWeekdays, WEEKDAY_SHORT } from '@/lib/dates';
import { formatMinutes } from '@/lib/format';
import type { Category } from '@/types';

type Props = {
  category: Category;
  weekStartsOn: 0 | 1;
  index: number;
  count: number;
  onMove: (delta: -1 | 1) => void;
  onEdit: () => void;
  onDrop: () => void;
};

function daysLabel(days: number[], weekStartsOn: 0 | 1): string {
  if (days.length === 7) return 'Every day';
  if (days.length === 5 && [1, 2, 3, 4, 5].every((d) => days.includes(d))) return 'Weekdays';
  if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Weekends';
  return orderedWeekdays(weekStartsOn)
    .filter((d) => days.includes(d))
    .map((d) => WEEKDAY_SHORT[d])
    .join(', ');
}

export function CategoryRow({
  category: c,
  weekStartsOn,
  index,
  count,
  onMove,
  onEdit,
  onDrop,
}: Props) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={c}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      className="relative flex items-center gap-3 bg-surface px-3 py-3 sm:px-4"
      whileDrag={{ scale: 1.01, boxShadow: '0 12px 32px -8px rgb(0 0 0 / 0.4)', zIndex: 10 }}
    >
      <button
        type="button"
        className="hidden h-8 w-5 cursor-grab touch-none items-center justify-center text-subtle hover:text-muted active:cursor-grabbing sm:flex"
        onPointerDown={(e) => controls.start(e)}
        aria-label={`Drag to reorder ${c.name}`}
        tabIndex={-1}
      >
        <GripVertical className="h-4 w-4" aria-hidden />
      </button>
      <CategoryIcon icon={c.icon} color={c.color} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{c.name}</div>
        <div className="num truncate text-xs text-muted">
          {c.dailyTargetMinutes > 0 ? `${formatMinutes(c.dailyTargetMinutes)}/day` : 'Not scored'}
          <span className="font-sans"> · {daysLabel(c.activeWeekdays, weekStartsOn)}</span>
        </div>
      </div>
      <div className="flex items-center gap-0.5">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Move ${c.name} up`}
          disabled={index === 0}
          onClick={() => onMove(-1)}
        >
          <ArrowUp className="h-4 w-4" aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`Move ${c.name} down`}
          disabled={index === count - 1}
          onClick={() => onMove(1)}
        >
          <ArrowDown className="h-4 w-4" aria-hidden />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label={`Edit ${c.name}`} onClick={onEdit}>
          <Pencil className="h-4 w-4" aria-hidden />
        </Button>
      </div>
    </Reorder.Item>
  );
}
