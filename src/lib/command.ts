import type { Category } from '@/types';

export type ParsedLog = { category: Category; minutes: number };

const DURATION = /(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes)?(?![a-z])/gi;

/** "2h", "1h30m", "45m", "1.5h", "90" → minutes. A bare number up to 12 means hours. */
export function parseDuration(text: string): number | null {
  let total = 0;
  let found = false;
  for (const m of text.matchAll(DURATION)) {
    const n = Number(m[1]);
    if (!Number.isFinite(n)) continue;
    const unit = (m[2] ?? '').toLowerCase();
    found = true;
    if (unit.startsWith('h')) total += n * 60;
    else if (unit.startsWith('m')) total += n;
    else total += n <= 12 ? n * 60 : n;
  }
  if (!found) return null;
  const rounded = Math.round(total);
  return rounded > 0 && rounded <= 1440 ? rounded : null;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .toLowerCase();
}

/** Best category for a fragment of text: exact, prefix, initials, then substring. */
export function matchCategory(text: string, categories: Category[]): Category | null {
  const q = text.replace(DURATION, ' ').trim().toLowerCase();
  if (!q) return null;
  const byScore = categories
    .map((c) => {
      const n = c.name.toLowerCase();
      const score =
        n === q ? 4 : n.startsWith(q) ? 3 : initials(c.name) === q ? 2 : n.includes(q) ? 1 : 0;
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return byScore[0]?.c ?? null;
}

export function parseLog(text: string, categories: Category[]): ParsedLog | null {
  const minutes = parseDuration(text);
  const category = matchCategory(text, categories);
  return minutes && category ? { category, minutes } : null;
}
