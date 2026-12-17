import { beforeEach, describe, expect, it } from 'vitest';
import { useStore } from '@/store';
import { defaultCategories } from '@/store/defaults';
import { migrate, SCHEMA_VERSION } from '@/store/migrations';
import { buildBackup, buildCsv, csvCell, parseBackup } from '@/lib/export';
import { defaultSettings } from '@/store/defaults';
import { generateDemoData } from '@/lib/demo-data';
import { targetOn } from '@/lib/metrics';

const reset = () => useStore.getState().resetAll();

describe('store', () => {
  beforeEach(reset);

  it('logs, clamps and clears minutes', () => {
    const s = useStore.getState();
    s.completeOnboarding(defaultCategories('2026-12-01'), 'Sourish');
    const id = useStore.getState().categories[0].id;
    s.setMinutes('2026-12-17', id, 90);
    s.addMinutes('2026-12-17', id, 30);
    expect(useStore.getState().logs['2026-12-17'].entries[id]).toBe(120);
    s.setMinutes('2026-12-17', id, 5000);
    expect(useStore.getState().logs['2026-12-17'].entries[id]).toBe(1440);
    s.setMinutes('2026-12-17', id, 0);
    expect(useStore.getState().logs['2026-12-17']).toBeUndefined();
  });

  it('copies yesterday and keeps the note', () => {
    const s = useStore.getState();
    s.completeOnboarding(defaultCategories('2026-12-01'));
    const id = useStore.getState().categories[1].id;
    s.setMinutes('2026-12-16', id, 45);
    s.setNote('2026-12-17', 'focus');
    s.copyDay('2026-12-16', '2026-12-17');
    const log = useStore.getState().logs['2026-12-17'];
    expect(log.entries[id]).toBe(45);
    expect(log.note).toBe('focus');
  });

  it('applies target changes from today forward only', () => {
    const s = useStore.getState();
    s.completeOnboarding(defaultCategories('2026-11-01'));
    const id = useStore.getState().categories[0].id;
    s.updateCategory(id, { dailyTargetMinutes: 240 }, '2026-12-17');
    s.updateCategory(id, { dailyTargetMinutes: 200 }, '2026-12-17'); // same day replaces
    const c = useStore.getState().categories[0];
    expect(c.targetHistory).toEqual([
      { from: '2026-11-01', minutes: 180 },
      { from: '2026-12-17', minutes: 200 },
    ]);
    expect(targetOn(c, '2026-12-16')).toBe(180);
    expect(targetOn(c, '2026-12-17')).toBe(200);
  });

  it('archives with a date and deletes with history', () => {
    const s = useStore.getState();
    s.completeOnboarding(defaultCategories('2026-12-01'));
    const [a, b] = useStore.getState().categories;
    s.setMinutes('2026-12-10', a.id, 30);
    s.setMinutes('2026-12-10', b.id, 30);
    s.archiveCategory(a.id, '2026-12-17');
    expect(useStore.getState().categories[0]).toMatchObject({
      archived: true,
      archivedAt: '2026-12-17',
    });
    s.deleteCategory(b.id);
    expect(useStore.getState().categories).toHaveLength(4);
    expect(useStore.getState().logs['2026-12-10'].entries[b.id]).toBeUndefined();
    expect(useStore.getState().logs['2026-12-10'].entries[a.id]).toBe(30);
  });

  it('loads and clears demo data without losing real data', () => {
    const s = useStore.getState();
    s.completeOnboarding(defaultCategories('2026-12-01'));
    const id = useStore.getState().categories[0].id;
    s.setMinutes('2026-12-15', id, 77);
    s.loadDemo('2026-12-17');
    expect(Object.keys(useStore.getState().logs).length).toBeGreaterThan(40);
    expect(useStore.getState().settings.trackingStartDate).toBe('2026-10-19');
    s.clearDemo();
    expect(useStore.getState().logs['2026-12-15'].entries[id]).toBe(77);
    expect(useStore.getState().demoBackup).toBeNull();
  });
});

describe('migrations', () => {
  it('upgrades v1 data by seeding target history', () => {
    const v1 = {
      onboarded: true,
      categories: [
        {
          id: 'x',
          name: 'X',
          color: '#6366F1',
          icon: 'Code2',
          dailyTargetMinutes: 90,
          activeWeekdays: [1],
          createdAt: '2026-01-01',
          archived: false,
          order: 0,
        },
      ],
      logs: {},
      settings: { theme: 'dark', weekStartsOn: 1, trackingStartDate: '2026-01-01' },
    };
    const out = migrate(v1, 1);
    expect(out.schemaVersion).toBe(SCHEMA_VERSION);
    expect(out.categories[0].targetHistory).toEqual([{ from: '2026-01-01', minutes: 90 }]);
    expect(out.demoBackup).toBeNull();
  });
});

describe('import / export', () => {
  const demo = generateDemoData('2026-12-17');
  const settings = {
    theme: 'dark' as const,
    weekStartsOn: 1 as const,
    trackingStartDate: demo.trackingStartDate,
  };

  it('round-trips a backup through zod validation', () => {
    const json = JSON.stringify(buildBackup(demo.categories, demo.logs, settings));
    const parsed = parseBackup(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.data.categories).toHaveLength(5);
  });

  it('rejects malformed backups with a helpful message', () => {
    expect(parseBackup('not json')).toEqual({ ok: false, error: 'This file is not valid JSON.' });
    const bad = buildBackup(demo.categories, demo.logs, settings);
    const broken = { ...bad, categories: [{ ...bad.categories[0], color: 'red' }] };
    const r = parseBackup(JSON.stringify(broken));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/categories\.0\.color/);
    const wrongApp = parseBackup(JSON.stringify({ ...bad, app: 'other' }));
    expect(wrongApp.ok).toBe(false);
  });

  it('exports one CSV row per date × category', () => {
    const ctx = { today: '2026-12-17', trackingStartDate: '2026-12-15' };
    const inRange = Object.fromEntries(
      Object.entries(demo.logs).filter(([k]) => k >= ctx.trackingStartDate),
    );
    const csv = buildCsv(demo.categories, inRange, ctx).trim().split('\n');
    expect(csv[0]).toBe('date,category,minutes,target_minutes,scheduled,note');
    expect(csv).toHaveLength(1 + 3 * 5);
    // Logged days before tracking start are still exported.
    const all = buildCsv(demo.categories, demo.logs, ctx).trim().split('\n');
    expect(all.length).toBeGreaterThan(csv.length);
  });

  it('neutralises spreadsheet formulas in CSV cells', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(csvCell('@SUM')).toBe("'@SUM");
    expect(csvCell(-5)).toBe('-5');
    expect(csvCell('a\rb')).toBe('"a\rb"');
  });

  it('rejects hostile backups', () => {
    const base = JSON.parse(
      JSON.stringify(buildBackup(demo.categories, demo.logs, defaultSettings('2026-12-17'))),
    );
    const bad = (mut: (b: typeof base) => void) => {
      const b = JSON.parse(JSON.stringify(base));
      mut(b);
      return parseBackup(JSON.stringify(b)).ok;
    };
    expect(bad(() => {})).toBe(true);
    expect(bad((b) => (b.categories[0].icon = 'constructor'))).toBe(false);
    expect(bad((b) => (b.settings.trackingStartDate = '0001-01-01'))).toBe(false);
    expect(bad((b) => b.categories.push({ ...b.categories[0] }))).toBe(false);
    expect(bad((b) => (b.categories[0].order = Number.POSITIVE_INFINITY))).toBe(false);
    expect(parseBackup('x'.repeat(5_000_001)).ok).toBe(false);
  });

  it('drops minutes logged against unknown categories', () => {
    const b = JSON.parse(
      JSON.stringify(buildBackup(demo.categories, demo.logs, defaultSettings('2026-12-17'))),
    );
    const day = Object.keys(b.logs)[0];
    b.logs[day].entries.ghost = 30;
    const r = parseBackup(JSON.stringify(b));
    expect(r.ok && r.data.logs[day].entries.ghost).toBe(undefined);
  });
});
