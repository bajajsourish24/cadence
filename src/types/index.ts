/** A local calendar date in the form `YYYY-MM-DD`. Never derived from `toISOString()`. */
export type DateKey = string;
/** A local month in the form `YYYY-MM`. */
export type MonthKey = string;

export type TargetChange = {
  /** First date (inclusive) on which this target applies. */
  from: DateKey;
  minutes: number;
};

export type Category = {
  id: string;
  name: string;
  color: string;
  icon: string;
  dailyTargetMinutes: number;
  /** 0 = Sunday … 6 = Saturday */
  activeWeekdays: number[];
  /** Days before this are never counted. */
  createdAt: DateKey;
  archived: boolean;
  /** Date the category was archived. Days on or after it are not scheduled. */
  archivedAt?: DateKey;
  order: number;
  /** Target changes over time, ascending by `from`. Past months are never rewritten. */
  targetHistory: TargetChange[];
};

export type DayLog = {
  date: DateKey;
  /** categoryId -> minutes */
  entries: Record<string, number>;
  note?: string;
  updatedAt: string;
};

export type ThemePref = 'light' | 'dark' | 'system';

export type Settings = {
  theme: ThemePref;
  weekStartsOn: 0 | 1;
  trackingStartDate: DateKey;
  userName?: string;
  /** Confetti and reward pop-ups (default on) */
  celebrations?: boolean;
  /** Little chimes on wins (default on) */
  sounds?: boolean;
};

export type Logs = Record<DateKey, DayLog>;

/** Shared context every metric needs. `today` is injected so the math is pure and testable. */
export type MetricContext = {
  today: DateKey;
  trackingStartDate: DateKey;
};

export type DateRange = { start: DateKey; end: DateKey };
