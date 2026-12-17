import { describe, expect, it } from 'vitest';
import {
  addDaysKey,
  addMonthsKey,
  clampRange,
  daysInMonth,
  eachDayKey,
  formatLongDate,
  fromDateKey,
  isDateKey,
  monthGrid,
  monthRange,
  orderedWeekdays,
  toDateKey,
  todayKey,
  weekRange,
  weekdayOf,
} from '@/lib/dates';

describe('timezone', () => {
  it('tests run in IST (UTC+5:30)', () => {
    expect(new Date(2026, 11, 17).getTimezoneOffset()).toBe(-330);
  });
});

describe('toDateKey / IST midnight', () => {
  it('a log made at 00:30 IST lands on the correct local day', () => {
    // 00:30 IST on 17 Dec 2026 is 19:00 UTC on 16 Dec 2026.
    const at = new Date('2026-12-16T19:00:00.000Z');
    expect(at.getHours()).toBe(0);
    expect(at.getMinutes()).toBe(30);
    expect(toDateKey(at)).toBe('2026-12-17');
    expect(todayKey(at)).toBe('2026-12-17');
    // The naive approach would be wrong by a day:
    expect(at.toISOString().slice(0, 10)).toBe('2026-12-16');
  });

  it('23:59 IST stays on the same day', () => {
    const at = new Date('2026-12-17T18:29:00.000Z'); // 23:59 IST
    expect(toDateKey(at)).toBe('2026-12-17');
  });

  it('05:29 IST (just before UTC midnight rollover) is the local day', () => {
    const at = new Date('2026-12-31T23:59:00.000Z'); // 05:29 IST on 1 Jan 2027
    expect(toDateKey(at)).toBe('2027-01-01');
  });

  it('round-trips keys through fromDateKey at local midnight', () => {
    const d = fromDateKey('2026-12-17');
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(11);
    expect(d.getDate()).toBe(17);
    expect(d.getHours()).toBe(0);
    expect(toDateKey(d)).toBe('2026-12-17');
  });
});

describe('isDateKey', () => {
  it('accepts valid keys only', () => {
    expect(isDateKey('2026-12-17')).toBe(true);
    expect(isDateKey('2024-02-29')).toBe(true);
    expect(isDateKey('2025-02-29')).toBe(false);
    expect(isDateKey('2026-13-01')).toBe(false);
    expect(isDateKey('17-12-2026')).toBe(false);
    expect(isDateKey(20261217)).toBe(false);
  });
});

describe('arithmetic and month boundaries', () => {
  it('adds days across month and year ends', () => {
    expect(addDaysKey('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysKey('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDaysKey('2024-03-01', -1)).toBe('2024-02-29');
  });

  it('handles leap years', () => {
    expect(daysInMonth('2024-02')).toBe(29);
    expect(daysInMonth('2026-02')).toBe(28);
    expect(daysInMonth('2000-02')).toBe(29);
    expect(daysInMonth('1900-02')).toBe(28);
    expect(monthRange('2024-02')).toEqual({ start: '2024-02-01', end: '2024-02-29' });
  });

  it('computes month ranges', () => {
    expect(monthRange('2026-12')).toEqual({ start: '2026-12-01', end: '2026-12-31' });
    expect(monthRange('2026-04')).toEqual({ start: '2026-04-01', end: '2026-04-30' });
  });

  it('adds months across years', () => {
    expect(addMonthsKey('2026-12', 1)).toBe('2027-01');
    expect(addMonthsKey('2026-01', -1)).toBe('2025-12');
  });

  it('enumerates inclusive day ranges', () => {
    expect(eachDayKey('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
    expect(eachDayKey('2026-12-02', '2026-12-01')).toEqual([]);
  });

  it('clamps ranges', () => {
    expect(
      clampRange({ start: '2026-12-01', end: '2026-12-31' }, '2026-12-05', '2026-12-17'),
    ).toEqual({ start: '2026-12-05', end: '2026-12-17' });
    expect(clampRange({ start: '2026-12-01', end: '2026-12-03' }, '2026-12-05', '2026-12-17')).toBe(
      null,
    );
  });
});

describe('weekdays and grids', () => {
  it('knows the weekday of a key', () => {
    expect(weekdayOf('2026-12-17')).toBe(4); // Thursday
    expect(weekdayOf('2026-12-20')).toBe(0); // Sunday
  });

  it('formats the long date', () => {
    expect(formatLongDate('2026-12-17')).toBe('Thursday, 17 December 2026');
  });

  it('orders weekdays by week start', () => {
    expect(orderedWeekdays(1)).toEqual([1, 2, 3, 4, 5, 6, 0]);
    expect(orderedWeekdays(0)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('builds a Monday-first December 2026 grid', () => {
    const grid = monthGrid('2026-12', 1);
    expect(grid[0][0]).toBe('2026-11-30'); // Dec 1 2026 is a Tuesday
    expect(grid[0][1]).toBe('2026-12-01');
    expect(grid.every((row) => row.length === 7)).toBe(true);
    expect(grid[grid.length - 1][6]).toBe('2027-01-03');
  });

  it('builds a Sunday-first grid', () => {
    const grid = monthGrid('2026-12', 0);
    expect(grid[0][0]).toBe('2026-11-29');
  });

  it('computes week ranges', () => {
    expect(weekRange('2026-12-17', 1)).toEqual({ start: '2026-12-14', end: '2026-12-20' });
    expect(weekRange('2026-12-17', 0)).toEqual({ start: '2026-12-13', end: '2026-12-19' });
  });
});
