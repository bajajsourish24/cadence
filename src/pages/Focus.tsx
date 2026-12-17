import { motion } from 'framer-motion';
import { Bell, CheckCheck, Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Ring } from '@/components/ui/Ring';
import { Stepper } from '@/components/ui/Stepper';
import { Reveal } from '@/components/ui/Reveal';
import { useNow } from '@/components/focus/useNow';
import { logSession } from '@/components/focus/logSession';
import { cn } from '@/lib/cn';
import { formatMinutes } from '@/lib/format';
import { minutesOn, targetOn } from '@/lib/metrics';
import { pick, QUOTES } from '@/lib/quotes';
import { useStore } from '@/store';
import { useActiveCategories, useToday } from '@/store/selectors';
import { elapsedOf, formatClock, useTimer } from '@/store/timer';

const PRESETS = [15, 25, 50, 90];

export default function FocusPage() {
  const today = useToday();
  const categories = useActiveCategories();
  const logs = useStore((s) => s.logs);
  const t = useTimer();
  const now = useNow(t.startedAt !== null, 250);
  const categoryId =
    t.categoryId && categories.some((c) => c.id === t.categoryId)
      ? t.categoryId
      : categories[0]?.id;
  const category = categories.find((c) => c.id === categoryId);
  const totalMs = t.durationMin * 60_000;
  const elapsed = elapsedOf(t, now);
  const left = Math.max(0, totalMs - elapsed);
  const running = t.startedAt !== null;
  const quote = pick(QUOTES, `focus-${today}`);

  const start = () => {
    if (!categoryId) return;
    t.setCategory(categoryId);
    if ('Notification' in window && Notification.permission === 'default')
      void Notification.requestPermission().catch(() => {});
    t.start();
  };

  const finishEarly = () => {
    const mins = Math.floor(elapsed / 60_000);
    if (categoryId && mins > 0) logSession(categoryId, mins);
    t.reset();
  };

  if (!category) {
    return <p className="text-sm text-muted">Add a category first to start a focus session.</p>;
  }

  const done = minutesOn(logs, today, category.id);
  const target = targetOn(category, today);

  return (
    <div className="space-y-5">
      <Reveal>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Focus mode <span className="text-gradient">· deep work, auto-logged</span>
        </h1>
        <p className="mt-1 text-[14px] text-muted">
          Pick an area, start the clock, and Cadence logs the time when you finish.
        </p>
      </Reveal>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card className="relative overflow-hidden p-6 md:p-10">
          <div className="grid-fade pointer-events-none absolute inset-0 opacity-60" aria-hidden />
          <div className="relative flex flex-col items-center">
            <motion.div
              animate={running ? { scale: [1, 1.015, 1] } : { scale: 1 }}
              transition={{ duration: 2, repeat: running ? Infinity : 0 }}
            >
              <Ring
                value={(elapsed / totalMs) * 100}
                size={260}
                stroke={14}
                label={`${formatClock(left)} remaining`}
              >
                <span className="num text-5xl font-medium tracking-tight">{formatClock(left)}</span>
                <span className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: category.color }}
                  />
                  {category.name} · {t.durationMin}m
                </span>
              </Ring>
            </motion.div>

            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {!running ? (
                <Button
                  variant="primary"
                  className="h-11 bg-brand px-6 text-[15px]"
                  onClick={start}
                >
                  <Play className="h-4 w-4" aria-hidden /> {t.active ? 'Resume' : 'Start focus'}
                </Button>
              ) : (
                <Button className="h-11 px-6 text-[15px]" onClick={t.pause}>
                  <Pause className="h-4 w-4" aria-hidden /> Pause
                </Button>
              )}
              {t.active && (
                <>
                  <Button className="h-11" onClick={finishEarly} disabled={elapsed < 60_000}>
                    <CheckCheck className="h-4 w-4" aria-hidden /> Finish & log{' '}
                    {Math.floor(elapsed / 60_000)}m
                  </Button>
                  <Button variant="ghost" className="h-11" onClick={t.reset}>
                    <RotateCcw className="h-4 w-4" aria-hidden /> Reset
                  </Button>
                </>
              )}
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-xs text-subtle">
              <Bell className="h-3.5 w-3.5" aria-hidden /> Keeps running if you switch pages. You
              will get a reward when it ends.
            </p>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="text-sm font-semibold">Focus on</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={t.active}
                  onClick={() => t.setCategory(c.id)}
                  aria-pressed={c.id === categoryId}
                  className={cn(
                    'flex items-center gap-2.5 rounded-input border px-3 py-2.5 text-left text-[13px] transition-all duration-150 disabled:opacity-50',
                    c.id === categoryId
                      ? 'border-transparent bg-elevated'
                      : 'border-border hover:border-subtle',
                  )}
                  style={
                    c.id === categoryId
                      ? { boxShadow: `inset 0 0 0 1.5px ${c.color}, 0 0 24px -8px ${c.color}` }
                      : undefined
                  }
                >
                  <CategoryIcon icon={c.icon} color={c.color} size="sm" />
                  <span className="truncate">{c.name}</span>
                </button>
              ))}
            </div>
            <h2 className="mt-5 text-sm font-semibold">Duration</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  disabled={t.active}
                  onClick={() => t.setDuration(p)}
                  aria-pressed={t.durationMin === p}
                  className={cn(
                    'num h-9 rounded-input border px-3 text-[13px] transition-colors disabled:opacity-50',
                    t.durationMin === p
                      ? 'border-accent bg-accent/15 text-text'
                      : 'border-border text-muted hover:text-text',
                  )}
                >
                  {p}m
                </button>
              ))}
              <Stepper
                label="Custom minutes"
                unit="m"
                value={t.durationMin}
                min={1}
                max={240}
                step={5}
                disabled={t.active}
                onChange={t.setDuration}
              />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3">
              <CategoryIcon icon={category.icon} color={category.color} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{category.name} today</p>
                <p className="num text-xs text-muted">
                  {formatMinutes(done)} of {formatMinutes(target)}
                  {target > done ? ` · ${formatMinutes(target - done)} to go` : ' · target hit'}
                </p>
              </div>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
              <motion.div
                className="h-full rounded-full"
                style={{ background: category.color }}
                animate={{ width: `${Math.min(100, (done / Math.max(1, target)) * 100)}%` }}
              />
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-[14px] italic leading-relaxed">“{quote.text}”</p>
            {quote.by && <p className="mt-2 text-xs text-muted">{quote.by}</p>}
          </Card>
        </div>
      </div>
    </div>
  );
}
