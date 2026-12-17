import { iconFor } from '@/lib/icons';
import { cn } from '@/lib/cn';

export function CategoryIcon({
  icon,
  color,
  size = 'md',
  className,
}: {
  icon: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const Icon = iconFor(icon);
  const box = {
    sm: 'h-6 w-6 rounded-md',
    md: 'h-8 w-8 rounded-input',
    lg: 'h-10 w-10 rounded-card',
  }[size];
  const glyph = { sm: 'h-3.5 w-3.5', md: 'h-4 w-4', lg: 'h-5 w-5' }[size];
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center', box, className)}
      style={{ backgroundColor: `${color}1F`, color, boxShadow: `inset 0 0 0 1px ${color}33` }}
      aria-hidden
    >
      <Icon className={glyph} strokeWidth={2} />
    </span>
  );
}
