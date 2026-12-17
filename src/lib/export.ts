import { z } from 'zod';
import type { Category, Logs, MetricContext, Settings } from '@/types';
import { eachDayKey, isDateKey } from './dates';
import { isScheduled, minutesOn, targetOn } from './metrics';
import { SCHEMA_VERSION } from '@/store/migrations';
import { CATEGORY_ICONS } from './icons';

/** Dates outside this window are rejected: they are typos or attacks, and huge ranges freeze the app. */
export const MIN_DATE = '2000-01-01';
export const MAX_DATE = '2100-12-31';
export const MAX_BACKUP_BYTES = 5_000_000;
const MAX_CATEGORIES = 200;
const MAX_LOG_DAYS = 40_000;

const dateKey = z
  .string()
  .refine(isDateKey, 'Expected a YYYY-MM-DD date')
  .refine(
    (k) => k >= MIN_DATE && k <= MAX_DATE,
    `Expected a date between ${MIN_DATE} and ${MAX_DATE}`,
  );
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Expected a hex color');
const minutes = z.number().int().min(0).max(1440);
const id = z.string().min(1).max(64);

export const categorySchema = z.object({
  id,
  name: z.string().trim().min(1).max(64),
  color: hex,
  icon: z.string().refine((s) => Object.hasOwn(CATEGORY_ICONS, s), 'Unknown icon'),
  dailyTargetMinutes: minutes,
  activeWeekdays: z.array(z.number().int().min(0).max(6)).max(7),
  createdAt: dateKey,
  archived: z.boolean(),
  archivedAt: dateKey.optional(),
  order: z.number().int().min(0).max(10_000),
  targetHistory: z
    .array(z.object({ from: dateKey, minutes }))
    .min(1)
    .max(500),
});

export const dayLogSchema = z.object({
  date: dateKey,
  entries: z
    .record(id, minutes)
    .refine((e) => Object.keys(e).length <= MAX_CATEGORIES, 'Too many entries'),
  note: z.string().max(5000).optional(),
  updatedAt: z.string().max(40),
});

export const settingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  weekStartsOn: z.union([z.literal(0), z.literal(1)]),
  trackingStartDate: dateKey,
  userName: z.string().max(64).optional(),
  celebrations: z.boolean().optional(),
  sounds: z.boolean().optional(),
});

/** Categories, logs and settings, checked for internal consistency. Shared by backups, storage and sync. */
export const dataSchema = z
  .object({
    categories: z.array(categorySchema).max(MAX_CATEGORIES),
    logs: z
      .record(dateKey, dayLogSchema)
      .refine((l) => Object.keys(l).length <= MAX_LOG_DAYS, 'Too many days'),
    settings: settingsSchema,
  })
  .superRefine((data, ctx) => {
    const ids = new Set<string>();
    for (const c of data.categories) {
      if (ids.has(c.id)) ctx.addIssue({ code: 'custom', message: `Duplicate category id ${c.id}` });
      ids.add(c.id);
    }
    for (const [key, log] of Object.entries(data.logs)) {
      if (log.date !== key)
        ctx.addIssue({
          code: 'custom',
          message: `Log key ${key} does not match its date ${log.date}`,
        });
    }
  })
  .transform((data) => {
    // Drop minutes logged against categories that are not in the file.
    const ids = new Set(data.categories.map((c) => c.id));
    const logs: Logs = {};
    for (const [key, log] of Object.entries(data.logs)) {
      const entries = Object.fromEntries(
        Object.entries(log.entries).filter(([cid]) => ids.has(cid)),
      );
      logs[key] = { ...log, entries };
    }
    return { ...data, logs };
  });

export const backupSchema = z
  .object({
    app: z.literal('cadence'),
    schemaVersion: z.number().int().min(1).max(SCHEMA_VERSION),
    exportedAt: z.string().max(40),
  })
  .and(dataSchema);

export type Backup = z.infer<typeof backupSchema>;

export function buildBackup(categories: Category[], logs: Logs, settings: Settings): Backup {
  return {
    app: 'cadence',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    categories,
    logs,
    settings,
  };
}

export type ParseResult = { ok: true; data: Backup } | { ok: false; error: string };

export function parseBackup(text: string): ParseResult {
  if (text.length > MAX_BACKUP_BYTES) return { ok: false, error: 'This backup is too large.' };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' };
  }
  const result = backupSchema.safeParse(raw);
  if (!result.success) {
    const issue = result.error.issues[0];
    return {
      ok: false,
      error: `Invalid backup at ${issue.path.join('.') || 'root'}: ${issue.message}`,
    };
  }
  return { ok: true, data: result.data };
}

export function csvCell(value: string | number): string {
  let s = String(value);
  // Stop spreadsheets from running text that looks like a formula.
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** One row per date × category from tracking start to today. */
export function buildCsv(categories: Category[], logs: Logs, ctx: MetricContext): string {
  const header = ['date', 'category', 'minutes', 'target_minutes', 'scheduled', 'note'];
  const lines = [header.join(',')];
  // Days logged before tracking began are kept too, so the CSV never loses time.
  const early = Object.keys(logs)
    .filter((k) => k < ctx.trackingStartDate && Object.values(logs[k].entries).some((m) => m > 0))
    .sort();
  for (const date of [...early, ...eachDayKey(ctx.trackingStartDate, ctx.today)]) {
    for (const c of categories) {
      if (date < c.createdAt) continue;
      const scheduled = isScheduled(c, date, ctx);
      lines.push(
        [
          date,
          c.name,
          minutesOn(logs, date, c.id),
          scheduled ? targetOn(c, date) : 0,
          scheduled ? 'yes' : 'no',
          logs[date]?.note ?? '',
        ]
          .map(csvCell)
          .join(','),
      );
    }
  }
  return lines.join('\n') + '\n';
}

export function downloadText(text: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
