import { describe, expect, it } from 'vitest';
import { parseDuration, parseLog } from '@/lib/command';
import { defaultCategories } from '@/store/defaults';

const cats = defaultCategories('2026-12-17');

describe('quick-log command', () => {
  it('reads durations', () => {
    expect(parseDuration('2h')).toBe(120);
    expect(parseDuration('1h30m')).toBe(90);
    expect(parseDuration('1h 30m')).toBe(90);
    expect(parseDuration('45m')).toBe(45);
    expect(parseDuration('1.5 hours')).toBe(90);
    expect(parseDuration('2')).toBe(120);
    expect(parseDuration('90')).toBe(90);
    expect(parseDuration('abc')).toBe(null);
    expect(parseDuration('99h')).toBe(null);
  });
  it('matches categories by name, prefix and initials', () => {
    expect(parseLog('dsa 2h', cats)).toMatchObject({ category: { name: 'DSA' }, minutes: 120 });
    expect(parseLog('45m side', cats)).toMatchObject({
      category: { name: 'Side Hustle' },
      minutes: 45,
    });
    expect(parseLog('cc 1h', cats)).toMatchObject({
      category: { name: 'Content Creation' },
      minutes: 60,
    });
    expect(parseLog('content 30', cats)).toMatchObject({
      category: { name: 'Content Creation' },
      minutes: 30,
    });
    expect(parseLog('gym 1h', cats)).toBe(null);
  });
});
