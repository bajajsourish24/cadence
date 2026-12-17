import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  getDay,
  isValid,
  parse,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import type { DateKey, DateRange, MonthKey } from '@/types';

const KEY_FMT = 'yyyy-MM-dd';
const MONTH_FMT = 'yyyy-MM';
const KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Local date key for a moment in time. Uses the device's local calendar, so a log
 * made at 00:30 IST lands on that IST day. Never use `toISOString()` for this.
 */
export function toDateKey(date: Date): DateKey {
  return format(date, KEY_FMT);
}

/** Parse a date key into a local Date at 00:00. */
export function fromDateKey(key: DateKey): Date {
  return parse(key, KEY_FMT, new Date(2000, 0, 1));
}

export function isDateKey(value: unknown): value is DateKey {
  return typeof value === 'string' && KEY_RE.test(value) && isValid(fromDateKey(value));
}

export function todayKey(now: Date = new Date()): DateKey {
  return toDateKey(now);
}

export function addDaysKey(key: DateKey, amount: number): DateKey {
  return toDateKey(addDays(fromDateKey(key), amount));
}

/** 0 = Sunday … 6 = Saturday */
export function weekdayOf(key: DateKey): number {
  return getDay(fromDateKey(key));
}

/** Inclusive list of date keys from start to end. Empty if start > end. */
export function eachDayKey(start: DateKey, end: DateKey): DateKey[] {
  if (start > end) return [];
  return eachDayOfInterval({ start: fromDateKey(start), end: fromDateKey(end) }).map(toDateKey);
}

export function toMonthKey(date: Date): MonthKey {
  return format(date, MONTH_FMT);
}

export function monthKeyOf(key: DateKey): MonthKey {
  return key.slice(0, 7);
}

export function monthStart(month: MonthKey): Date {
  return parse(month, MONTH_FMT, new Date(2000, 0, 1));
}

export function monthRange(month: MonthKey): DateRange {
  const start = monthStart(month);
  return { start: toDateKey(startOfMonth(start)), end: toDateKey(endOfMonth(start)) };
}

export function addMonthsKey(month: MonthKey, amount: number): MonthKey {
  return toMonthKey(addMonths(monthStart(month), amount));
}

export function daysInMonth(month: MonthKey): number {
  const { start, end } = monthRange(month);
  return eachDayKey(start, end).length;
}

export function weekRange(key: DateKey, weekStartsOn: 0 | 1): DateRange {
  const d = fromDateKey(key);
  return {
    start: toDateKey(startOfWeek(d, { weekStartsOn })),
    end: toDateKey(endOfWeek(d, { weekStartsOn })),
  };
}

/**
 * Calendar grid for a month: whole weeks, padded with days from adjacent months.
 * Returns rows of 7 date keys.
 */
export function monthGrid(month: MonthKey, weekStartsOn: 0 | 1): DateKey[][] {
  const start = monthStart(month);
  const days = eachDayKey(
    toDateKey(startOfWeek(startOfMonth(start), { weekStartsOn })),
    toDateKey(endOfWeek(endOfMonth(start), { weekStartsOn })),
  );
  const rows: DateKey[][] = [];
  for (let i = 0; i < days.length; i += 7) rows.push(days.slice(i, i + 7));
  return rows;
}

/** Weekday indices (0 = Sun) in display order for the given week start. */
export function orderedWeekdays(weekStartsOn: 0 | 1): number[] {
  return Array.from({ length: 7 }, (_, i) => (i + weekStartsOn) % 7);
}

export function clampRange(range: DateRange, min: DateKey, max: DateKey): DateRange | null {
  const start = range.start < min ? min : range.start;
  const end = range.end > max ? max : range.end;
  return start > end ? null : { start, end };
}

export function formatLongDate(key: DateKey): string {
  return format(fromDateKey(key), 'EEEE, d MMMM yyyy');
}

export function formatShortDate(key: DateKey): string {
  return format(fromDateKey(key), 'EEE, d MMM');
}

export function formatMonth(month: MonthKey): string {
  return format(monthStart(month), 'MMMM yyyy');
}

export function formatMonthShort(month: MonthKey): string {
  return format(monthStart(month), 'MMMM');
}

export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export const WEEKDAY_LONG = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;
