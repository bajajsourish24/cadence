/** Short quotes and original motivation lines shown on wins. */
export type Quote = { text: string; by?: string };

export const QUOTES: Quote[] = [
  {
    text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.',
    by: 'Will Durant',
  },
  { text: 'It always seems impossible until it is done.', by: 'Nelson Mandela' },
  { text: 'Discipline is the bridge between goals and accomplishment.', by: 'Jim Rohn' },
  { text: 'The secret of getting ahead is getting started.', by: 'Mark Twain' },
  { text: 'Well done is better than well said.', by: 'Benjamin Franklin' },
  { text: 'Arise, awake, and stop not till the goal is reached.', by: 'Swami Vivekananda' },
  {
    text: 'Dream is not what you see in sleep, it is the thing which does not let you sleep.',
    by: 'A. P. J. Abdul Kalam',
  },
  { text: 'You have the right to work, but never to the fruit of work.', by: 'Bhagavad Gita' },
  { text: 'Small deeds done are better than great deeds planned.', by: 'Peter Marshall' },
  { text: 'Energy and persistence conquer all things.', by: 'Benjamin Franklin' },
  { text: 'The man who moves a mountain begins by carrying away small stones.', by: 'Confucius' },
  { text: 'Quality is not an act, it is a habit.', by: 'Aristotle' },
  {
    text: 'Do the hard jobs first. The easy jobs will take care of themselves.',
    by: 'Dale Carnegie',
  },
  {
    text: 'Success is the sum of small efforts, repeated day in and day out.',
    by: 'Robert Collier',
  },
  { text: 'If you want to shine like a sun, first burn like a sun.', by: 'A. P. J. Abdul Kalam' },
  {
    text: 'You don’t have to be great to start, but you have to start to be great.',
    by: 'Zig Ziglar',
  },
  { text: 'Focus on being productive instead of busy.', by: 'Tim Ferriss' },
  {
    text: 'What you do every day matters more than what you do once in a while.',
    by: 'Gretchen Rubin',
  },
];

export const TARGET_LINES = [
  'Target crushed. Future you just said thank you.',
  'That’s one more brick in the wall you’re building.',
  'Locked in. This is how toppers are made.',
  'Done. Most people only planned to do this today.',
  'Another rep for your discipline muscle.',
  'You showed up and finished. That’s rare. Keep it rare.',
  'Clean hit. The compound interest of effort is real.',
  'Mission complete. Momentum is on your side now.',
  'Proof that you keep promises to yourself.',
  'One target down. Ride the wave.',
];

export const PERFECT_LINES = [
  'Perfect day. Every single target. Take a moment, you earned it.',
  'Flawless. This is the version of you that wins.',
  'All targets hit. Screenshot this feeling.',
  'A perfect day is a vote for who you are becoming.',
];

export const NUDGE_LINES = [
  'Two minutes to log. Your streak is counting on you.',
  'Small session today beats a perfect session someday.',
  'You’re closer than you think. One more block.',
  'Consistency beats intensity. Show up today.',
  'Start with the hardest area. Everything else gets easier.',
];

function hash(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33) ^ s.charCodeAt(i);
  return h >>> 0;
}

export function pick<T>(list: T[], seed: string): T {
  return list[hash(seed) % list.length];
}

export function randomPick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}
