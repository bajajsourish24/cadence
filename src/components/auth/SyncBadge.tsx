import { Cloud, CloudOff, Loader2, PauseCircle, TriangleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { useCloud } from '@/store/cloud';

const LABEL = {
  idle: 'Not synced yet',
  syncing: 'Syncing…',
  synced: 'All changes saved to your account',
  offline: 'Offline. Changes will sync when you reconnect',
  error: 'Sync problem. Open your account to retry',
  paused: 'Sync paused while viewing demo data',
} as const;

/** Small status dot in the top bar: signed in and syncing, or a sign-in link. */
export function SyncBadge() {
  const { status, sync, account } = useCloud();
  if (status === 'disabled' || status === 'loading') return null;
  if (status !== 'signed-in' || !account)
    return (
      <Link
        to="/account"
        className="hidden h-8 items-center gap-1.5 rounded-full border border-border px-3 text-[13px] text-muted hover:text-text sm:flex"
      >
        <Cloud className="h-4 w-4" aria-hidden /> Sign in to sync
      </Link>
    );
  const Icon =
    sync === 'syncing'
      ? Loader2
      : sync === 'offline'
        ? CloudOff
        : sync === 'error'
          ? TriangleAlert
          : sync === 'paused'
            ? PauseCircle
            : Cloud;
  const initials = account.displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <Link
      to="/account"
      title={LABEL[sync]}
      className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-accent text-[11px] font-semibold text-white"
    >
      <span aria-hidden>{initials}</span>
      <span className="sr-only">
        Account: {account.displayName}. {LABEL[sync]}
      </span>
      <span
        className={cn(
          'absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-bg',
          sync === 'error'
            ? 'bg-danger'
            : sync === 'offline' || sync === 'paused'
              ? 'bg-amber-500'
              : 'bg-success',
        )}
        aria-hidden
      >
        <Icon className={cn('h-2.5 w-2.5 text-white', sync === 'syncing' && 'animate-spin')} />
      </span>
    </Link>
  );
}
