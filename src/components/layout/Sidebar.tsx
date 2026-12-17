import { Keyboard, Sparkles } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { Logo } from '@/components/ui/Logo';
import { Kbd } from '@/components/ui/Kbd';
import { useStore } from '@/store';
import { NAV } from './nav';

import { useCloud } from '@/store/cloud';

export function Sidebar({ onShowShortcuts }: { onShowShortcuts: () => void }) {
  const demo = useStore((s) => s.demoBackup !== null);
  const account = useCloud((s) => s.account);
  return (
    <aside className="no-print sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border/70 bg-bg/40 backdrop-blur-xl px-3 py-5 md:flex">
      <div className="px-2.5">
        <Logo />
      </div>
      <nav aria-label="Primary" className="mt-8 flex flex-col gap-0.5">
        {NAV.map(({ to, label, icon: Icon, shortcut }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'group flex h-9 items-center gap-3 rounded-input px-2.5 text-sm transition-colors duration-150',
                isActive
                  ? 'bg-gradient-to-r from-accent/20 to-transparent text-text shadow-[inset_2px_0_0_rgb(var(--accent))]'
                  : 'text-muted hover:bg-elevated/60 hover:text-text',
              )
            }
          >
            <Icon className="h-4 w-4" aria-hidden />
            <span className="flex-1">{label}</span>
            {shortcut && (
              <span className="opacity-0 transition-opacity group-hover:opacity-100">
                <Kbd>{shortcut}</Kbd>
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="mt-6 px-1">
        <NavLink
          to="/welcome"
          className="flex items-center gap-2 rounded-input px-2 py-1.5 text-xs text-muted hover:text-text"
        >
          <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" aria-hidden />
          Why Cadence?
        </NavLink>
      </div>
      <div className="mt-auto space-y-3 px-1">
        {demo && (
          <div className="rounded-input border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning">
            Viewing demo data. Clear it in Settings.
          </div>
        )}
        <button
          type="button"
          onClick={onShowShortcuts}
          className="flex w-full items-center gap-2 rounded-input px-2 py-1.5 text-xs text-subtle hover:text-muted"
        >
          <Keyboard className="h-3.5 w-3.5" aria-hidden />
          Keyboard shortcuts
          <span className="ml-auto">
            <Kbd>?</Kbd>
          </span>
        </button>
        <p className="px-2 text-[11px] leading-relaxed text-subtle">
          {account
            ? 'Private by design. Only you can read your data.'
            : 'Private by design. Your data never leaves this browser.'}
        </p>
      </div>
    </aside>
  );
}
