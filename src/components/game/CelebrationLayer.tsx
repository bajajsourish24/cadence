import { AnimatePresence, motion } from 'framer-motion';
import { Crown, Gem, ScrollText, Sparkles, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/Button';
import { CategoryIcon } from '@/components/ui/CategoryIcon';
import { useUi, type Celebration } from '@/store/ui';
import { BadgeIcon } from './BadgeIcon';
import { useFocusTrap } from '@/components/ui/useFocusTrap';

const isModal = (c: Celebration) =>
  c.kind === 'level' || c.kind === 'perfect' || (c.kind === 'badge' && !c.asToast);

function XpChip({ xp }: { xp: number }) {
  return (
    <span className="num inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-accent to-fuchsia-500 px-2 py-0.5 text-[11px] font-semibold text-white shadow-[0_0_16px_rgb(168_85_247/0.45)]">
      +{xp} XP
    </span>
  );
}

function Toast({ c }: { c: Celebration }) {
  const dismiss = useUi((s) => s.dismiss);
  useEffect(() => {
    const t = window.setTimeout(() => dismiss(c.id), 4200);
    return () => window.clearTimeout(t);
  }, [c.id, dismiss]);
  if (c.kind === 'level' || c.kind === 'perfect') return null;
  const title =
    c.kind === 'target'
      ? `${c.category.name} target hit`
      : c.kind === 'session'
        ? `${c.minutes}m of ${c.category.name} logged`
        : c.kind === 'badge'
          ? `Badge unlocked: ${c.badge.name}`
          : `Quest complete: ${c.quest.title}`;
  const line =
    c.kind === 'quest' ? c.quest.detail : c.kind === 'badge' ? c.badge.description : c.line;
  const xp = c.kind === 'target' ? c.xp : c.kind === 'quest' ? c.quest.xp : 0;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      className="pointer-events-auto relative w-[min(92vw,360px)] overflow-hidden rounded-card border border-white/10 bg-elevated/95 p-4 shadow-sheet backdrop-blur-xl"
      role="status"
    >
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent via-fuchsia-500 to-cyan-400" />
      <div className="flex items-start gap-3">
        {c.kind === 'badge' ? (
          <BadgeIcon badge={c.badge} size={40} />
        ) : c.kind !== 'quest' ? (
          <CategoryIcon icon={c.category.icon} color={c.category.color} size="lg" />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-card bg-amber-400/15 text-amber-400">
            <ScrollText className="h-5 w-5" aria-hidden />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">{title}</p>
            {xp > 0 && <XpChip xp={xp} />}
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{line}</p>
        </div>
        <button
          type="button"
          onClick={() => dismiss(c.id)}
          aria-label="Dismiss"
          className="text-subtle hover:text-text"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <motion.div
        className="absolute bottom-0 left-0 h-0.5 bg-accent/60"
        initial={{ width: '100%' }}
        animate={{ width: '0%' }}
        transition={{ duration: 4.2, ease: 'linear' }}
      />
    </motion.div>
  );
}

function Modal({ c }: { c: Celebration }) {
  const dismiss = useUi((s) => s.dismiss);
  const box = useRef<HTMLDivElement>(null);
  useFocusTrap(box, true);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => (e.key === 'Escape' || e.key === 'Enter') && dismiss(c.id);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [c.id, dismiss]);

  let hero: React.ReactNode = null;
  let eyebrow = '';
  let title = '';
  let body = '';
  let quote: { text: string; by?: string } | null = null;
  let xp = 0;
  if (c.kind === 'level') {
    eyebrow = 'Level up';
    title = `Level ${c.level} · ${c.title}`;
    body = 'Every minute you logged got you here. New level, same habit: show up tomorrow.';
    quote = c.quote;
    hero = (
      <div className="relative flex h-28 w-28 items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-br from-accent via-fuchsia-500 to-cyan-400"
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        />
        <div className="absolute inset-[5px] rounded-full bg-surface" />
        <div className="relative text-center">
          <Crown className="mx-auto h-5 w-5 text-amber-300" aria-hidden />
          <div className="num text-4xl font-semibold leading-none">{c.level}</div>
        </div>
      </div>
    );
  } else if (c.kind === 'perfect') {
    eyebrow = 'Perfect day';
    title = 'Every target. Done.';
    body = c.line;
    quote = c.quote;
    xp = c.xp;
    hero = (
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 shadow-[0_0_60px_rgb(34_211_238/0.45)]">
        <Gem className="h-11 w-11 text-white" aria-hidden />
      </div>
    );
  } else if (c.kind === 'badge') {
    eyebrow = `${c.badge.tier} badge unlocked`;
    title = c.badge.name;
    body = c.badge.description;
    hero = <BadgeIcon badge={c.badge} size={104} />;
  }

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <motion.div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => dismiss(c.id)}
      />
      <motion.div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, scale: 0.85, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        className="relative w-full max-w-sm overflow-hidden rounded-[20px] border border-white/10 bg-surface p-7 text-center shadow-sheet"
      >
        <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-accent/30 blur-3xl" />
        <div className="relative flex flex-col items-center">
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
          >
            {hero}
          </motion.div>
          <p className="mt-5 flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> {eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">{body}</p>
          {xp > 0 && (
            <div className="mt-3">
              <XpChip xp={xp} />
            </div>
          )}
          {quote && (
            <blockquote className="mt-5 w-full rounded-card border border-border bg-bg/50 px-4 py-3 text-left">
              <p className="text-[13px] italic leading-relaxed">“{quote.text}”</p>
              {quote.by && <footer className="mt-1 text-xs text-muted">{quote.by}</footer>}
            </blockquote>
          )}
          <Button variant="primary" className="mt-6 w-full" onClick={() => dismiss(c.id)} autoFocus>
            Keep going
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export function CelebrationLayer() {
  const queue = useUi((s) => s.queue);
  const toasts = queue.filter((c) => !isModal(c));
  const modal = queue.find(isModal);
  return createPortal(
    <>
      <div className="pointer-events-none fixed inset-x-0 top-3 z-[85] flex flex-col items-center gap-2 md:inset-x-auto md:right-5 md:top-5 md:items-end">
        <AnimatePresence>
          {toasts.slice(0, 3).map((c) => (
            <Toast key={c.id} c={c} />
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>{modal && <Modal key={modal.id} c={modal} />}</AnimatePresence>
    </>,
    document.body,
  );
}
