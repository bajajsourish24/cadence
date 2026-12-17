import { Timer } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Card, CardHeader } from '@/components/ui/Card';
import { Reveal } from '@/components/ui/Reveal';
import { DayLogEditor } from '@/components/log/DayLogEditor';
import { MissionControl } from '@/components/orbit/MissionControl';
import { KpiRow } from '@/components/today/KpiRow';
import { WeekChart } from '@/components/today/WeekChart';
import { LevelCard } from '@/components/game/LevelCard';
import { NextBadge } from '@/components/game/NextBadge';
import { QuestsCard } from '@/components/game/QuestsCard';
import { useMetricContext } from '@/store/selectors';
import { useGame } from '@/store/useGame';

export default function TodayPage() {
  const ctx = useMetricContext();
  const location = useLocation();
  const focusLog = (location.state as { focusLog?: number } | null)?.focusLog;
  const g = useGame();

  return (
    <div className="space-y-4 md:space-y-5">
      <Reveal>
        <MissionControl />
      </Reveal>
      <Reveal delay={0.06}>
        <KpiRow />
      </Reveal>
      <div className="grid gap-4 md:gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Reveal>
          <Card id="quick-log">
            <CardHeader
              title="Fine-tune today"
              description="Exact hours and minutes, plus a note for the day."
              action={
                <Link
                  to="/focus"
                  className="inline-flex h-8 items-center gap-1.5 rounded-input border border-border px-3 text-[13px] text-muted hover:border-accent/50 hover:text-text"
                >
                  <Timer className="h-3.5 w-3.5" aria-hidden /> Focus timer
                </Link>
              }
            />
            <div className="px-5 pb-5 pt-1">
              <DayLogEditor date={ctx.today} autoFocus={focusLog} />
            </div>
          </Card>
        </Reveal>
        <div className="space-y-4 md:space-y-5">
          <Reveal>
            <LevelCard g={g} compact />
          </Reveal>
          <Reveal delay={0.05}>
            <QuestsCard quests={g.quests} />
          </Reveal>
          <Reveal delay={0.1}>
            <NextBadge g={g} />
          </Reveal>
          <Reveal delay={0.15}>
            <WeekChart />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
