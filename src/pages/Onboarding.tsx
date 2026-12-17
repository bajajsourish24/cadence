import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, LayoutTemplate, PenLine, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { Input } from '@/components/ui/Field';
import { LogoMark } from '@/components/ui/Logo';
import { Stepper } from '@/components/ui/Stepper';
import { CategoryForm } from '@/components/categories/CategoryForm';
import { cn } from '@/lib/cn';
import { formatMinutes, splitMinutes } from '@/lib/format';
import { useStore } from '@/store';
import { ALL_WEEKDAYS, CATEGORY_PALETTE, defaultCategories, makeCategory } from '@/store/defaults';
import { useToday } from '@/store/selectors';
import type { Category } from '@/types';
import WelcomePage from './Welcome';
import { useUi } from '@/store/ui';
import { AuthPanel } from '@/components/auth/AuthPanel';
import { cloudEnabled } from '@/lib/cloud/client';
import { useCloud } from '@/store/cloud';

type Choice = 'defaults' | 'blank';

export default function OnboardingPage() {
  const today = useToday();
  const { completeOnboarding, updateSettings, loadDemo } = useStore.getState();
  const [step, setStep] = useState(0);
  const account = useCloud((s) => s.account);
  const [name, setName] = useState(account?.displayName ?? '');
  const guest = useUi((s) => s.onboardingGuest);
  const setGuest = (v: boolean) => useUi.setState({ onboardingGuest: v });
  useEffect(() => {
    if (account?.displayName) setName((n) => n || account.displayName);
  }, [account?.displayName]);
  const [choice, setChoice] = useState<Choice>('defaults');
  const [cats, setCats] = useState<Category[]>(() => defaultCategories(today));
  const [adding, setAdding] = useState(false);
  const intro = useUi((s) => s.onboardingIntro);
  const setIntro = (v: boolean) => useUi.setState({ onboardingIntro: v });

  const pick = (c: Choice) => {
    setChoice(c);
    setCats(c === 'defaults' ? defaultCategories(today) : []);
    setAdding(c === 'blank');
  };

  const setTarget = (id: string, minutes: number) =>
    setCats((list) =>
      list.map((c) =>
        c.id === id
          ? { ...c, dailyTargetMinutes: minutes, targetHistory: [{ from: c.createdAt, minutes }] }
          : c,
      ),
    );

  const finish = () => {
    useUi.setState({ onboardingIntro: true, onboardingGuest: false });
    updateSettings({ trackingStartDate: today });
    completeOnboarding(
      cats.map((c, i) => ({ ...c, order: i })),
      name.trim() || account?.displayName,
    );
  };

  const steps = ['Welcome', 'Focus areas', 'Targets'];

  // With accounts switched on, ask people to sign up (or carry on as a guest) before setup.
  if (!intro && cloudEnabled && !account && !guest) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <AuthPanel onGuest={() => setGuest(true)} onBack={() => setIntro(true)} />
      </div>
    );
  }

  if (intro) {
    return (
      <WelcomePage
        onStart={() => {
          setIntro(false);
          window.scrollTo({ top: 0 });
        }}
        onDemo={() => loadDemo(today)}
      />
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="mb-8 flex items-center justify-between">
          <LogoMark size={28} />
          <ol className="flex items-center gap-1.5" aria-label="Setup progress">
            {steps.map((s, i) => (
              <li
                key={s}
                aria-current={i === step ? 'step' : undefined}
                className={cn(
                  'h-1 rounded-full transition-all duration-200',
                  i === step ? 'w-8 bg-accent' : i < step ? 'w-4 bg-accent/50' : 'w-4 bg-border',
                )}
              >
                <span className="sr-only">{`Step ${i + 1}: ${s}`}</span>
              </li>
            ))}
          </ol>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {step === 0 && (
              <section aria-labelledby="ob-title">
                <h1 id="ob-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
                  Discipline, measured.
                </h1>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                  Log the time you spend on what matters each day. Cadence turns it into honest
                  daily, weekly and monthly scores, so you always know where you stand.
                </p>
                <ul className="mt-6 space-y-2 text-[13px] text-muted">
                  {[
                    'Takes seconds a day: steppers, quick chips, autosave',
                    'Capped efficiency, so one binge never hides skipped days',
                    account
                      ? 'Private: only you can read your data'
                      : 'Private: your data never leaves this browser',
                  ].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-success" aria-hidden /> {t}
                    </li>
                  ))}
                </ul>
                <label className="mt-8 block max-w-xs">
                  <span className="mb-1.5 block text-[13px] font-medium">
                    What should we call you?
                  </span>
                  <Input
                    value={name}
                    maxLength={40}
                    placeholder="Your name (optional)"
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && setStep(1)}
                    autoFocus
                  />
                </label>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button variant="primary" onClick={() => setStep(1)}>
                    Get started <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button variant="ghost" onClick={() => loadDemo(today)}>
                    Explore with demo data
                  </Button>
                </div>
              </section>
            )}

            {step === 1 && (
              <section aria-labelledby="ob-areas">
                <h1 id="ob-areas" className="text-2xl font-semibold tracking-tight">
                  Choose your focus areas
                </h1>
                <p className="mt-2 text-[14px] text-muted">
                  You can rename, recolor or add more at any time.
                </p>
                <div className="mt-6 grid gap-3" role="radiogroup" aria-label="Starting point">
                  {[
                    {
                      value: 'defaults' as const,
                      icon: LayoutTemplate,
                      title: 'Use the 5 defaults',
                      body: 'DSA, AI, Side Hustle, M Business and Content Creation, with sensible targets.',
                    },
                    {
                      value: 'blank' as const,
                      icon: PenLine,
                      title: 'Start blank',
                      body: 'Create your own focus areas from scratch.',
                    },
                  ].map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={choice === o.value}
                      onClick={() => pick(o.value)}
                      className={cn(
                        'flex items-start gap-4 rounded-card border p-4 text-left transition-colors duration-150',
                        choice === o.value
                          ? 'border-accent bg-accent/[0.06]'
                          : 'border-border bg-surface hover:border-subtle',
                      )}
                    >
                      <o.icon
                        className={cn(
                          'mt-0.5 h-5 w-5',
                          choice === o.value ? 'text-accent' : 'text-muted',
                        )}
                        aria-hidden
                      />
                      <span className="flex-1">
                        <span className="block text-sm font-medium">{o.title}</span>
                        <span className="mt-0.5 block text-[13px] text-muted">{o.body}</span>
                        {o.value === 'defaults' && (
                          <span className="mt-3 flex flex-wrap gap-1.5">
                            {defaultCategories(today).map((c) => (
                              <span
                                key={c.id}
                                className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 text-xs"
                              >
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ background: c.color }}
                                />
                                {c.name}
                              </span>
                            ))}
                          </span>
                        )}
                      </span>
                    </button>
                  ))}
                </div>
                <Nav onBack={() => setStep(0)} onNext={() => setStep(2)} />
              </section>
            )}

            {step === 2 && (
              <section aria-labelledby="ob-targets">
                <h1 id="ob-targets" className="text-2xl font-semibold tracking-tight">
                  Set your daily targets
                </h1>
                <p className="mt-2 text-[14px] text-muted">
                  Be ambitious but honest. Efficiency is measured against these.
                </p>
                <ul className="mt-6 divide-y divide-border rounded-card border border-border bg-surface">
                  {cats.map((c) => {
                    const { h, m } = splitMinutes(c.dailyTargetMinutes);
                    return (
                      <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                        <CategoryIcon icon={c.icon} color={c.color} />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">
                          {c.name}
                        </span>
                        <Stepper
                          label={`${c.name} target hours`}
                          unit="h"
                          value={h}
                          max={24}
                          onChange={(nh) => setTarget(c.id, Math.min(1440, nh * 60 + m))}
                        />
                        <Stepper
                          label={`${c.name} target minutes`}
                          unit="m"
                          value={m}
                          max={59}
                          step={5}
                          onChange={(nm) => setTarget(c.id, h * 60 + nm)}
                        />
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Remove ${c.name}`}
                          onClick={() => setCats((l) => l.filter((x) => x.id !== c.id))}
                        >
                          <X className="h-4 w-4" aria-hidden />
                        </Button>
                      </li>
                    );
                  })}
                  {cats.length === 0 && !adding && (
                    <li className="px-4 py-6 text-center text-[13px] text-muted">
                      No focus areas yet.
                    </li>
                  )}
                </ul>
                {adding ? (
                  <div className="mt-4 rounded-card border border-border bg-surface p-4">
                    <CategoryForm
                      initial={{
                        name: '',
                        color: CATEGORY_PALETTE[cats.length % CATEGORY_PALETTE.length],
                        icon: 'Target',
                        dailyTargetMinutes: 60,
                        activeWeekdays: ALL_WEEKDAYS,
                      }}
                      takenNames={cats.map((c) => c.name)}
                      weekStartsOn={1}
                      submitLabel="Add"
                      onCancel={cats.length ? () => setAdding(false) : undefined}
                      onSubmit={(v) => {
                        setCats((l) => [...l, makeCategory({ ...v, order: l.length }, today)]);
                        setAdding(false);
                      }}
                    />
                  </div>
                ) : (
                  <Button
                    className="mt-3"
                    size="sm"
                    variant="ghost"
                    onClick={() => setAdding(true)}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden /> Add focus area
                  </Button>
                )}
                <p className="num mt-4 text-xs text-muted">
                  Total daily target:{' '}
                  {formatMinutes(cats.reduce((s, c) => s + c.dailyTargetMinutes, 0))}
                </p>
                <Nav
                  onBack={() => setStep(1)}
                  onNext={finish}
                  nextLabel="Start tracking"
                  nextDisabled={cats.length === 0}
                />
              </section>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Nav({
  onBack,
  onNext,
  nextLabel = 'Continue',
  nextDisabled,
}: {
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
}) {
  return (
    <div className="mt-8 flex items-center justify-between">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back
      </Button>
      <Button variant="primary" onClick={onNext} disabled={nextDisabled}>
        {nextLabel} <ArrowRight className="h-4 w-4" aria-hidden />
      </Button>
    </div>
  );
}
