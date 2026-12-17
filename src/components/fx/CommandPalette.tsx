import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CornerDownLeft, Search, Zap } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { flyToXp } from './fx-store';
import { NAV as NAV_ITEMS } from '@/components/layout/nav';
import { useFocusTrap } from '@/components/ui/useFocusTrap';
import { iconFor } from '@/lib/icons';
import { matchCategory, parseDuration, parseLog } from '@/lib/command';
import { formatMinutes } from '@/lib/format';
import { useStore } from '@/store';
import { useActiveCategories, useToday } from '@/store/selectors';
import { useUi } from '@/store/ui';

type Action = {
  id: string;
  label: string;
  hint?: string;
  color?: string;
  icon?: React.ReactNode;
  run: () => void;
};

/** Ctrl/Cmd+K: log time by typing ("dsa 2h") or jump anywhere. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const cats = useActiveCategories();
  const today = useToday();
  const addMinutes = useStore((s) => s.addMinutes);
  useFocusTrap(box, open);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('cadence:palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('cadence:palette', onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQ('');
      setSel(0);
      window.setTimeout(() => input.current?.focus(), 20);
    }
  }, [open]);

  const actions = useMemo<Action[]>(() => {
    const out: Action[] = [];
    const log = (catId: string, minutes: number, color: string) => {
      addMinutes(today, catId, minutes);
      useUi.getState().markLog();
      const r = input.current?.getBoundingClientRect();
      if (r)
        flyToXp(
          { x: r.left + r.width / 2, y: r.top + r.height / 2 },
          color,
          `+${formatMinutes(minutes)}`,
        );
      setOpen(false);
    };
    const parsed = parseLog(q, cats);
    const minutes = parseDuration(q);
    const cat = matchCategory(q, cats);
    if (parsed) {
      const Icon = iconFor(parsed.category.icon);
      out.push({
        id: 'log',
        label: `Log ${formatMinutes(parsed.minutes)} to ${parsed.category.name}`,
        hint: 'today',
        color: parsed.category.color,
        icon: <Icon className="h-4 w-4" style={{ color: parsed.category.color }} />,
        run: () => log(parsed.category.id, parsed.minutes, parsed.category.color),
      });
    } else {
      const amount = minutes ?? 60;
      for (const c of cats.filter((c) => !cat || c.id === cat.id).slice(0, 6)) {
        const Icon = iconFor(c.icon);
        out.push({
          id: `log-${c.id}`,
          label: `Log ${formatMinutes(amount)} to ${c.name}`,
          hint: minutes ? 'today' : 'type a time, e.g. “2h”',
          color: c.color,
          icon: <Icon className="h-4 w-4" style={{ color: c.color }} />,
          run: () => log(c.id, amount, c.color),
        });
      }
    }
    const nq = q.trim().toLowerCase();
    for (const n of NAV_ITEMS) {
      if (!nq || n.label.toLowerCase().includes(nq)) {
        out.push({
          id: `go-${n.to}`,
          label: `Go to ${n.label}`,
          icon: <n.icon className="h-4 w-4 text-muted" />,
          run: () => {
            navigate(n.to);
            setOpen(false);
          },
        });
      }
    }
    return out;
  }, [q, cats, today, addMinutes, navigate]);

  useEffect(() => setSel(0), [q]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[95] flex items-start justify-center px-4 pt-[12vh]">
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            ref={box}
            role="dialog"
            aria-modal="true"
            aria-label="Quick log and search"
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-elevated/95 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.7)] backdrop-blur-2xl"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false);
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSel((s) => Math.min(actions.length - 1, s + 1));
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSel((s) => Math.max(0, s - 1));
              }
              if (e.key === 'Enter') {
                e.preventDefault();
                actions[sel]?.run();
              }
            }}
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fuchsia-400/70 to-transparent" />
            <div className="flex items-center gap-3 border-b border-border px-4">
              <Search className="h-4 w-4 text-muted" aria-hidden />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Log time (“dsa 2h”, “ai 45m”) or jump to a page"
                className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted"
                aria-label="Command"
                aria-controls="palette-list"
                aria-activedescendant={actions[sel] ? `pa-${actions[sel].id}` : undefined}
              />
              <kbd className="hidden rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted sm:block">
                ESC
              </kbd>
            </div>
            <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
              {actions.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-muted">No matches</li>
              )}
              {actions.map((a, i) => (
                <li
                  key={a.id}
                  id={`pa-${a.id}`}
                  role="option"
                  aria-selected={i === sel}
                  onMouseEnter={() => setSel(i)}
                  onClick={a.run}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${i === sel ? 'bg-white/[0.07]' : ''}`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5">
                    {a.icon ?? <Zap className="h-4 w-4" />}
                  </span>
                  <span className="flex-1 truncate font-medium">{a.label}</span>
                  {a.hint && <span className="hidden text-xs text-muted sm:block">{a.hint}</span>}
                  {i === sel ? (
                    <CornerDownLeft className="h-4 w-4 text-muted" aria-hidden />
                  ) : (
                    <ArrowRight className="h-4 w-4 text-transparent" aria-hidden />
                  )}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
