/** Plain-English explanations shown in the ⓘ tooltips. */
export const METRIC_INFO = {
  score:
    'Discipline Score (0–100) = 70% × your target-weighted efficiency + 30% × your average consistency. Bigger targets weigh more. Grades: A+ ≥ 95, A ≥ 85, B ≥ 70, C ≥ 55, D ≥ 40.',
  efficiency:
    'Time logged on scheduled days, counting each day only up to its target, divided by the total target. A single long session cannot make up for skipped days.',
  volume:
    'All time logged on scheduled days divided by the total target, with no cap. Can exceed 100% when you overachieve.',
  consistency: 'The share of scheduled days on which you hit the full target.',
  showedUp: 'The share of scheduled days on which you logged any time at all.',
  avgPerDay:
    'Total time divided by the number of scheduled days so far. Missed days count as zero.',
  avgPerActiveDay: 'Total time divided by the days on which you actually logged time.',
  streak:
    'Consecutive scheduled days on which you hit the target. Days off do not break a streak, and today only counts once you hit it.',
  overallStreak:
    'Consecutive days on which every scheduled focus area hit its target. Rest days are skipped, and an unfinished today does not break it.',
  topStreak:
    'Your longest running streak right now: consecutive scheduled days on which one focus area hit its target. Rest days do not break it, and an unfinished today does not either.',
  total: 'All time logged this month so far. The change compares with the same days of last month.',
  bestCategory: 'The focus area with the highest efficiency this month.',
  weakestCategory: 'The focus area with the lowest efficiency this month.',
  target: 'The daily target in effect. Target changes apply from the day they were made forward.',
  daily:
    'Daily efficiency = time on each scheduled area (capped at its target) ÷ the sum of that day’s targets.',
} as const;
