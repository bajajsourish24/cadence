import { CalendarCheck, Clock, Flame, Gem, ScrollText, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardHeader } from '@/components/ui/Card';
import { CountUp } from '@/components/ui/CountUp';
import { Reveal } from '@/components/ui/Reveal';
import { BadgeGrid } from '@/components/game/BadgeGrid';
import { LevelCard } from '@/components/game/LevelCard';
import { QuestsCard } from '@/components/game/QuestsCard';
import { unlockedBadges, BADGES } from '@/lib/badges';
import { formatShortDate } from '@/lib/dates';
import { titleFor, xpForLevel } from '@/lib/game';
import { useGame } from '@/store/useGame';

const LADDER = [1, 3, 5, 8, 12, 16, 20, 25, 30];

export default function ProgressPage() {
  const g = useGame();
  const last30 = g.xpByDay.slice(-30);
  const max = Math.max(1, ...last30.map((d) => d.xp));
  const stats = [
    {
      icon: Clock,
      label: 'Hours logged',
      value: Math.round(g.totalMinutes / 60),
      color: 'text-cyan-400',
    },
    { icon: Target, label: 'Targets hit', value: g.targetsHit, color: 'text-accent' },
    { icon: Gem, label: 'Perfect days', value: g.perfectDays, color: 'text-emerald-400' },
    { icon: Flame, label: 'Best streak', value: g.bestStreak, color: 'text-orange-400' },
    { icon: ScrollText, label: 'Quests done', value: g.questsDone, color: 'text-amber-400' },
    { icon: CalendarCheck, label: 'Days active', value: g.daysLogged, color: 'text-fuchsia-400' },
  ];

  return (
    <div className="space-y-5">
      <Reveal>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Your progress <span className="text-gradient">· every hour counts</span>
        </h1>
        <p className="mt-1 text-[14px] text-muted">
          Earn XP for every minute, bonus XP for targets, perfect days and quests.
        </p>
      </Reveal>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Reveal>
          <LevelCard g={g} />
        </Reveal>
        <Reveal delay={0.05}>
          <QuestsCard quests={g.quests} />
        </Reveal>
      </div>

      <section
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        aria-label="Lifetime stats"
      >
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.04}>
            <Card className="p-4">
              <s.icon className={`h-4 w-4 ${s.color}`} aria-hidden />
              <CountUp className="num mt-2 block text-2xl font-medium" value={s.value} />
              <p className="text-xs text-muted">{s.label}</p>
            </Card>
          </Reveal>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Reveal>
          <Card>
            <CardHeader
              title="XP earned, last 30 days"
              description="Every bar is a day. Taller means more focused."
            />
            <div
              className="flex h-44 items-end gap-[3px] px-5 pb-5 pt-6"
              role="img"
              aria-label="XP per day for the last 30 days"
            >
              {last30.map((d, i) => (
                <motion.div
                  key={d.date}
                  title={`${formatShortDate(d.date)}: ${d.xp} XP`}
                  className="flex-1 rounded-t-[3px] bg-brand"
                  style={{ opacity: d.xp ? 0.45 + 0.55 * (d.xp / max) : 0.15 }}
                  initial={{ height: 0 }}
                  whileInView={{ height: `${Math.max(3, (d.xp / max) * 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.015, duration: 0.5, ease: 'easeOut' }}
                />
              ))}
            </div>
          </Card>
        </Reveal>
        <Reveal delay={0.05}>
          <Card>
            <CardHeader title="Rank ladder" description="Where you are and what's next" />
            <ol className="space-y-1.5 p-5 pt-4">
              {LADDER.map((lvl) => {
                const reached = g.level >= lvl;
                return (
                  <li
                    key={lvl}
                    className={`flex items-center gap-3 rounded-input px-2.5 py-1.5 text-[13px] ${titleFor(g.level) === titleFor(lvl) ? 'bg-accent/15' : ''}`}
                  >
                    <span
                      className={`num flex h-6 w-9 items-center justify-center rounded-md text-xs ${reached ? 'bg-brand text-white' : 'bg-elevated text-subtle'}`}
                    >
                      {lvl}
                    </span>
                    <span className={reached ? 'font-medium' : 'text-muted'}>{titleFor(lvl)}</span>
                    <span className="num ml-auto text-xs text-subtle">
                      {xpForLevel(lvl).toLocaleString('en-IN')} XP
                    </span>
                  </li>
                );
              })}
            </ol>
          </Card>
        </Reveal>
      </div>

      <Reveal>
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">Badges</h2>
            <p className="text-[13px] text-muted">
              {unlockedBadges(g).size} of {BADGES.length} unlocked
            </p>
          </div>
        </div>
      </Reveal>
      <BadgeGrid g={g} />
    </div>
  );
}
