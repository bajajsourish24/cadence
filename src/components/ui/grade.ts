import type { Grade } from '@/lib/metrics';

export function gradeTone(grade: Grade): string {
  if (grade === 'A+' || grade === 'A') return 'bg-success/15 text-success';
  if (grade === 'B') return 'bg-accent/15 text-accent';
  if (grade === 'C') return 'bg-warning/15 text-warning';
  return 'bg-danger/15 text-danger';
}
