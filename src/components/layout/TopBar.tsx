import { Moon, Plus, Settings, Sun, Tags } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LevelPill } from '@/components/game/LevelPill';
import { TimerPill } from '@/components/focus/TimerPill';
import { SyncBadge } from '@/components/auth/SyncBadge';
import { Button } from '@/components/ui/Button';
import { LogoMark } from '@/components/ui/Logo';
import { formatLongDate, formatShortDate } from '@/lib/dates';
import { useStore } from '@/store';
import { useToday } from '@/store/selectors';
import { isDarkActive } from '@/app/theme';

export function TopBar({ onLogToday }: { onLogToday: () => void }) {
  const today = useToday();
  const theme = useStore((s) => s.settings.theme);
  const updateSettings = useStore((s) => s.updateSettings);
  const dark = theme === 'dark' || (theme === 'system' && isDarkActive());

  return (
    <header className="no-print sticky top-0 z-30 border-b border-border/70 bg-bg/60 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-3 px-4 md:px-8">
        <span className="md:hidden">
          <LogoMark size={22} />
        </span>
        <p className="min-w-0 flex-1 truncate text-sm text-muted">
          <time dateTime={today}>
            <span className="hidden sm:inline">{formatLongDate(today)}</span>
            <span className="hidden min-[400px]:inline sm:hidden">{formatShortDate(today)}</span>
          </time>
        </p>
        <TimerPill />
        <LevelPill />
        <SyncBadge />
        <Link
          to="/categories"
          aria-label="Categories"
          className="flex h-9 w-9 items-center justify-center rounded-input text-muted hover:bg-elevated hover:text-text md:hidden"
        >
          <Tags className="h-4 w-4" aria-hidden />
        </Link>
        <Link
          to="/settings"
          aria-label="Settings"
          className="flex h-9 w-9 items-center justify-center rounded-input text-muted hover:bg-elevated hover:text-text md:hidden"
        >
          <Settings className="h-4 w-4" aria-hidden />
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="hidden md:inline-flex"
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={() => updateSettings({ theme: dark ? 'light' : 'dark' })}
        >
          {dark ? (
            <Sun className="h-4 w-4" aria-hidden />
          ) : (
            <Moon className="h-4 w-4" aria-hidden />
          )}
        </Button>
        <Button
          variant="primary"
          onClick={onLogToday}
          aria-keyshortcuts="N"
          className="hidden bg-brand sm:inline-flex"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Log today
        </Button>
      </div>
    </header>
  );
}
