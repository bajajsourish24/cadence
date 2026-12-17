import { Cloud, KeyRound, LogOut, RefreshCw, Trash2, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AuthPanel } from '@/components/auth/AuthPanel';
import { Section, Row } from '@/components/settings/Section';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Field';
import { useToast } from '@/components/ui/toast-context';
import {
  deleteAccount,
  hasUnsyncedChanges,
  sendReset,
  signOut,
  syncNow,
  updateDisplayName,
  useCloud,
} from '@/store/cloud';

const SYNC_TEXT = {
  idle: 'Waiting to sync',
  syncing: 'Syncing now…',
  synced: 'Up to date',
  offline: 'Offline. Your changes are saved on this device and will sync when you reconnect.',
  error: 'Last sync failed.',
  paused: 'Paused while you look at demo data. Clear the demo in Settings to resume.',
} as const;

function timeAgo(iso: string | null) {
  if (!iso) return 'never';
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return new Date(iso).toLocaleString('en-IN');
}

export default function AccountPage() {
  const { status, account, sync, lastSyncedAt, error } = useCloud();
  const { toast } = useToast();
  const [name, setName] = useState(account?.displayName ?? '');
  const [busy, setBusy] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => setName(account?.displayName ?? ''), [account?.displayName]);

  if (status === 'disabled')
    return (
      <div className="space-y-4">
        <h1 className="text-lg font-semibold tracking-tight">Account</h1>
        <Section title="Local mode" description="This copy of Cadence isn’t connected to a server.">
          <p className="text-sm text-muted">
            Everything you log is stored privately in this browser. Use Settings → Export to keep a
            backup or move to another device.
          </p>
        </Section>
      </div>
    );

  if (status !== 'signed-in' || !account)
    return (
      <div className="flex justify-center py-4 md:py-10">
        <AuthPanel initialMode="sign-in" />
      </div>
    );

  const doSignOut = async () => {
    setBusy(true);
    await signOut();
    setBusy(false);
    toast('Signed out. This device has been cleared.');
  };

  return (
    <div className="space-y-4 md:space-y-5">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Account</h1>
        <p className="text-[13px] text-muted">Your profile, sync and privacy.</p>
      </div>

      <Section title="Profile" description="The name you see across Cadence.">
        <Row label="Name">
          <form
            className="flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              const err = await updateDisplayName(name);
              setBusy(false);
              toast(err ?? 'Name updated');
            }}
          >
            <Input
              aria-label="Your name"
              value={name}
              maxLength={64}
              onChange={(e) => setName(e.target.value)}
              className="w-full sm:w-56"
            />
            <Button
              type="submit"
              disabled={busy || !name.trim() || name.trim() === account.displayName}
            >
              <UserRound className="h-4 w-4" aria-hidden /> Save
            </Button>
          </form>
        </Row>
        <Row label="Email">
          <span className="text-sm">{account.email}</span>
        </Row>
        <Row label="Password" hint="We’ll email you a secure link to choose a new one.">
          <Button
            variant="outline"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              const err = await sendReset(account.email);
              setBusy(false);
              toast(err ?? `Reset link sent to ${account.email}`);
            }}
          >
            <KeyRound className="h-4 w-4" aria-hidden /> Change password
          </Button>
        </Row>
      </Section>

      <Section
        title="Sync"
        description="Your data is saved to your account and follows you to every device."
      >
        <Row label="Status" hint={`Last synced ${timeAgo(lastSyncedAt)}`}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-2 text-sm" role="status">
              <Cloud className="h-4 w-4 text-muted" aria-hidden />
              {SYNC_TEXT[sync]}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void syncNow()}
              disabled={sync === 'syncing'}
            >
              <RefreshCw className="h-4 w-4" aria-hidden /> Sync now
            </Button>
          </div>
          {sync === 'error' && error && <p className="mt-2 text-sm text-danger">{error}</p>}
        </Row>
      </Section>

      <Section
        title="Session"
        description="Signing out removes your data from this device. It stays safe in your account."
      >
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => (hasUnsyncedChanges() ? setConfirmOut(true) : void doSignOut())}
          >
            <LogOut className="h-4 w-4" aria-hidden /> Sign out
          </Button>
          <Button variant="danger" disabled={busy} onClick={() => setConfirmDelete(true)}>
            <Trash2 className="h-4 w-4" aria-hidden /> Delete account
          </Button>
        </div>
      </Section>

      <ConfirmDialog
        open={confirmOut}
        title="Sign out with unsynced changes?"
        body="Some recent changes haven’t reached your account yet (you may be offline). Signing out now will lose them."
        confirmLabel="Sign out anyway"
        onCancel={() => setConfirmOut(false)}
        onConfirm={() => {
          setConfirmOut(false);
          void doSignOut();
        }}
      />
      <ConfirmDialog
        open={confirmDelete}
        title="Delete your account forever?"
        body="This permanently deletes your account, your profile and every hour you’ve logged, on all devices. It cannot be undone. Export a backup first if you might want it."
        confirmLabel="Delete everything"
        requireText="DELETE"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setConfirmDelete(false);
          setBusy(true);
          const err = await deleteAccount();
          setBusy(false);
          toast(err ?? 'Your account and data were deleted.');
        }}
      />
    </div>
  );
}
