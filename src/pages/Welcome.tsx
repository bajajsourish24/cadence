import { cloudEnabled } from '@/lib/cloud/client';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BatteryWarning,
  CalendarDays,
  ChartColumn,
  Clock3,
  Medal,
  PartyPopper,
  ShieldCheck,
  Timer,
  Trophy,
  WifiOff,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { LogoMark } from '@/components/ui/Logo';
import { Reveal } from '@/components/ui/Reveal';
import { HeroVisual } from '@/components/welcome/HeroVisual';
import { HonestMath } from '@/components/welcome/HonestMath';

const AREAS = [
  'DSA',
  'JEE Physics',
  'Gym',
  'Side project',
  'Reading',
  'Guitar',
  'NEET Bio',
  'Writing',
  'Startup',
  'Spanish',
  'Design',
  'Open source',
];

const PROBLEMS = [
  {
    icon: Clock3,
    title: 'Busy is not productive',
    body: '“I studied all day” usually means four hours of real work and a lot of scrolling. Without numbers, you can’t tell.',
  },
  {
    icon: BatteryWarning,
    title: 'Marathons hide missed days',
    body: 'One 8-hour Sunday feels heroic, but skipping Monday to Saturday is what actually decides your results.',
  },
  {
    icon: PartyPopper,
    title: 'Nobody celebrates small wins',
    body: 'Hitting your target on a random Tuesday matters. Most apps ignore it. Cadence throws you a party.',
  },
];

const STEPS = [
  {
    icon: Timer,
    title: 'Log in two minutes',
    body: 'Tap +30m, +1h, or run the focus timer. Autosaves instantly, works offline.',
  },
  {
    icon: Zap,
    title: 'Earn XP, quests and badges',
    body: 'Every minute earns XP. Hit targets, finish daily quests, climb from Rookie to Legend.',
  },
  {
    icon: ChartColumn,
    title: 'See honest progress',
    body: 'Capped efficiency, streaks and monthly reports show whether you are truly improving.',
  },
];

const FEATURES = [
  {
    icon: Timer,
    title: 'Focus timer',
    body: 'Pomodoro-style sessions that log themselves when they end.',
  },
  {
    icon: CalendarDays,
    title: 'Heatmap calendar',
    body: 'Your whole month, shaded by how disciplined each day was.',
  },
  {
    icon: ChartColumn,
    title: 'Monthly report',
    body: 'Five charts and plain-English highlights, exportable as an image.',
  },
  { icon: Medal, title: '17 badges', body: 'From First Step to Monk Mode and 1000 Hours.' },
  {
    icon: ShieldCheck,
    title: 'Private by design',
    body: cloudEnabled
      ? 'Only you can read your data, enforced by the database itself. Or skip the account and keep it all on your device.'
      : 'No sign-up. Your data never leaves your browser.',
  },
  {
    icon: WifiOff,
    title: 'Works offline',
    body: 'Install it like an app on your phone or laptop.',
  },
];

export default function WelcomePage({
  embedded,
  onStart,
  onDemo,
}: {
  embedded?: boolean;
  onStart?: () => void;
  onDemo?: () => void;
}) {
  const cta = onStart ? (
    <Button
      variant="primary"
      className="h-12 bg-brand px-6 text-[15px] shadow-[0_0_40px_-6px_rgb(168_85_247/0.7)]"
      onClick={onStart}
    >
      Start your journey <ArrowRight className="h-4 w-4" aria-hidden />
    </Button>
  ) : (
    <Link
      to="/"
      className="inline-flex h-12 items-center gap-2 rounded-input bg-brand px-6 text-[15px] font-medium text-white shadow-[0_0_40px_-6px_rgb(168_85_247/0.7)]"
    >
      Back to today <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  );

  return (
    <div className={embedded ? '' : 'min-h-screen overflow-x-clip'}>
      {!embedded && (
        <header className="sticky top-0 z-30 border-b border-border/50 bg-bg/50 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
            <span className="flex items-center gap-2.5 font-semibold tracking-tight">
              <LogoMark size={24} /> Cadence
            </span>
            {onDemo && (
              <Button variant="ghost" size="sm" onClick={onDemo}>
                Try the demo
              </Button>
            )}
          </div>
        </header>
      )}

      <div className={embedded ? 'space-y-24 pb-10' : 'mx-auto max-w-6xl space-y-28 px-5 pb-24'}>
        {/* Hero */}
        <section className="relative grid items-center gap-10 pt-10 md:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="grid-fade pointer-events-none absolute inset-0 -z-10" aria-hidden />
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent"
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden /> Built for students who want to actually
              improve
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 text-[40px] font-semibold leading-[1.04] tracking-[-0.035em] md:text-6xl"
            >
              Turn your hours into <span className="text-gradient">progress you can see.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.6 }}
              className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted"
            >
              Cadence is a daily discipline tracker for students and young builders. Log your study
              and work time in two minutes, earn XP and badges for showing up, and get honest scores
              that tell you if you are really getting better.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              {cta}
              {onDemo && (
                <Button variant="outline" className="h-12 px-5" onClick={onDemo}>
                  Explore with demo data
                </Button>
              )}
            </motion.div>
            <p className="mt-4 text-xs text-subtle">
              {cloudEnabled
                ? 'Free and open source. Sync across devices with a free account, or use it without one.'
                : 'Free and open source. No sign-up. Your data stays on your device.'}
            </p>
          </div>
          <HeroVisual />
        </section>

        {/* Marquee */}
        <section
          aria-label="What people track"
          className="relative -mx-5 overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
        >
          <motion.div
            className="flex w-max gap-3"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
          >
            {[...AREAS, ...AREAS].map((a, i) => (
              <span
                key={i}
                className="glass whitespace-nowrap rounded-full border border-border/70 px-4 py-2 text-[13px] text-muted"
              >
                {a}
              </span>
            ))}
          </motion.div>
        </section>

        {/* Why */}
        <section>
          <Reveal>
            <p className="text-sm font-medium text-accent">Why Cadence exists</p>
            <h2 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight md:text-[44px] md:leading-[1.08]">
              Most students don’t fail from lack of talent. They fail from{' '}
              <span className="text-gradient">invisible inconsistency.</span>
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PROBLEMS.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.08}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="glass h-full rounded-[18px] border border-border/70 p-6"
                >
                  <p.icon className="h-6 w-6 text-fuchsia-400" aria-hidden />
                  <h3 className="mt-4 text-lg font-semibold">{p.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{p.body}</p>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Honest math */}
        <section>
          <Reveal>
            <p className="text-sm font-medium text-accent">The honest math</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-[44px] md:leading-[1.08]">
              Same 12 hours. Very different students.
            </h2>
            <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-muted">
              Cadence counts each day only up to its target, so a marathon can’t cover for skipped
              days. That one rule changes how you study.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="mt-8">
            <HonestMath />
          </Reveal>
        </section>

        {/* How it works */}
        <section>
          <Reveal>
            <p className="text-sm font-medium text-accent">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-[44px]">
              Two minutes a day. That’s the deal.
            </h2>
          </Reveal>
          <div className="relative mt-10 grid gap-4 md:grid-cols-3">
            <div
              className="absolute left-0 right-0 top-9 hidden h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent md:block"
              aria-hidden
            />
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.12}>
                <div className="relative">
                  <span className="relative z-10 flex h-[72px] w-[72px] items-center justify-center rounded-[22px] bg-brand shadow-[0_0_50px_-10px_rgb(168_85_247/0.8)]">
                    <s.icon className="h-7 w-7 text-white" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Features */}
        <section>
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tight md:text-[44px]">
              Everything you need. Nothing you don’t.
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 0.06}>
                <motion.div
                  whileHover={{ y: -3 }}
                  className="glass flex h-full gap-4 rounded-[18px] border border-border/70 p-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                    <f.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-semibold">{f.title}</h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">{f.body}</p>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CTA */}
        <Reveal>
          <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-brand p-10 text-center text-white md:p-16">
            <div
              className="grid-fade pointer-events-none absolute inset-0 opacity-30"
              aria-hidden
            />
            <h2 className="relative text-3xl font-semibold tracking-tight md:text-5xl">
              Future you is watching.
            </h2>
            <p className="relative mx-auto mt-3 max-w-lg text-[16px] text-white/80">
              Start today. Log one session. Earn your first badge in the next five minutes.
            </p>
            <div className="relative mt-8 flex justify-center">
              {onStart ? (
                <button
                  type="button"
                  className="inline-flex h-12 items-center gap-2 rounded-input bg-white px-6 text-[15px] font-medium text-[#0A0B0F] transition-colors hover:bg-white/90"
                  onClick={onStart}
                >
                  Start your journey <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              ) : (
                <Link
                  to="/"
                  className="inline-flex h-12 items-center gap-2 rounded-input bg-white px-6 text-[15px] font-medium text-[#0A0B0F]"
                >
                  Log today <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
