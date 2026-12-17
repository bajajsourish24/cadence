import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';
import { dataSchema } from '@/lib/export';
import { cloudEnabled, redirectUrl, supabase } from '@/lib/cloud/client';
import { mergeData, planSync, type CloudData } from '@/lib/cloud/merge';
import { initialState, useStore } from './index';
import { SCHEMA_VERSION } from './migrations';
import { useUi } from './ui';

export type AuthStatus = 'disabled' | 'loading' | 'signed-out' | 'signed-in' | 'recovery';
export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline' | 'error' | 'paused';

export type Account = { id: string; email: string; displayName: string };

type CloudState = {
  status: AuthStatus;
  account: Account | null;
  sync: SyncStatus;
  lastSyncedAt: string | null;
  error: string | null;
};

export const useCloud = create<CloudState>()(() => ({
  status: cloudEnabled ? 'loading' : 'disabled',
  account: null,
  sync: 'idle',
  lastSyncedAt: null,
  error: null,
}));

// ── Per-device sync bookkeeping ───────────────────────────────────────────────
const META_KEY = 'cadence-sync';
type Meta = {
  ownerId: string | null;
  revision: number;
  dirty: boolean;
  lastSyncedAt: string | null;
};

function readMeta(): Meta {
  try {
    const m = JSON.parse(localStorage.getItem(META_KEY) ?? 'null') as Partial<Meta> | null;
    return {
      ownerId: typeof m?.ownerId === 'string' ? m.ownerId : null,
      revision: typeof m?.revision === 'number' ? m.revision : 0,
      dirty: Boolean(m?.dirty),
      lastSyncedAt: typeof m?.lastSyncedAt === 'string' ? m.lastSyncedAt : null,
    };
  } catch {
    return { ownerId: null, revision: 0, dirty: false, lastSyncedAt: null };
  }
}
function writeMeta(patch: Partial<Meta>) {
  const next = { ...readMeta(), ...patch };
  try {
    localStorage.setItem(META_KEY, JSON.stringify(next));
  } catch {
    // Storage full: sync still works this session.
  }
  return next;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function snapshot(): CloudData {
  const s = useStore.getState();
  return { onboarded: s.onboarded, categories: s.categories, logs: s.logs, settings: s.settings };
}

function hasData(d: CloudData) {
  return d.onboarded && (d.categories.length > 0 || Object.keys(d.logs).length > 0);
}

/** Validate anything that comes from the network exactly like a backup file. */
function parseRemote(raw: unknown): CloudData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = dataSchema.safeParse(raw);
  if (!r.success) return null;
  return { ...r.data, onboarded: Boolean((raw as { onboarded?: unknown }).onboarded) };
}

let applying = false;
function applyLocal(d: CloudData) {
  applying = true;
  const theme = useStore.getState().settings.theme; // theme is per device
  useStore.setState({
    onboarded: d.onboarded,
    categories: d.categories,
    logs: d.logs,
    settings: { ...d.settings, theme },
    demoBackup: null,
  });
  applying = false;
}

function toAccount(user: User, displayName?: string | null): Account {
  const meta = user.user_metadata as { display_name?: string } | undefined;
  return {
    id: user.id,
    email: user.email ?? '',
    displayName: (displayName ?? meta?.display_name ?? user.email?.split('@')[0] ?? 'Friend').slice(
      0,
      64,
    ),
  };
}

const friendly = (e: unknown): string => {
  const msg =
    e instanceof Error
      ? e.message
      : typeof e === 'object' && e && 'message' in e
        ? String((e as { message: unknown }).message)
        : String(e);
  if (/fetch|network|Failed to fetch/i.test(msg))
    return 'Could not reach the server. Check your connection.';
  return msg || 'Something went wrong.';
};

// ── Sync engine ───────────────────────────────────────────────────────────────
type Remote = { data: CloudData | null; revision: number; corrupt: boolean };

async function fetchRemote(userId: string): Promise<Remote> {
  const { data, error } = await supabase!
    .from('user_data')
    .select('data, revision')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return { data: null, revision: 0, corrupt: false };
  const parsed = parseRemote(data.data);
  return { data: parsed, revision: Number(data.revision), corrupt: parsed === null };
}

async function pushData(d: CloudData, baseRevision: number): Promise<number> {
  const { data, error } = await supabase!.rpc('save_user_data', {
    p_data: d,
    p_schema_version: SCHEMA_VERSION,
    p_base_revision: baseRevision,
  });
  if (error) throw error;
  return Number(data);
}

let running: Promise<void> | null = null;
let again = false;

/** Bring this device and the cloud into agreement. Safe to call any time. */
export function syncNow(): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    try {
      do {
        again = false;
        await syncOnce();
      } while (again);
    } finally {
      running = null;
    }
  })();
  return running;
}

async function syncOnce() {
  const account = useCloud.getState().account;
  if (!supabase || !account) return;
  if (useStore.getState().demoBackup) {
    useCloud.setState({ sync: 'paused' });
    return;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    useCloud.setState({ sync: 'offline' });
    return;
  }
  useCloud.setState({ sync: 'syncing', error: null });
  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const meta = readMeta();
      const remote = await fetchRemote(account.id);
      if (remote.corrupt)
        throw new Error('Your cloud data could not be read. Nothing was changed.');
      const local = snapshot();
      const plan = planSync({
        userId: account.id,
        ownerId: meta.ownerId,
        dirty: meta.dirty,
        localHasData: hasData(local),
        remoteExists: remote.data !== null,
        remoteRevision: remote.revision,
        knownRevision: meta.revision,
      });

      let revision = remote.revision;
      if (plan.kind === 'replace-local' && remote.data) {
        applyLocal(remote.data);
      } else if (plan.kind === 'reset-local') {
        applying = true;
        useStore.setState({
          ...initialState(),
          settings: { ...initialState().settings, theme: useStore.getState().settings.theme },
        });
        applying = false;
      } else if (plan.kind === 'push-local' || plan.kind === 'merge') {
        const next = plan.kind === 'merge' && remote.data ? mergeData(local, remote.data) : local;
        if (plan.kind === 'merge') applyLocal(next);
        const saved = await pushData(next, remote.revision);
        if (saved === -1) continue; // someone saved in between: fetch and try again
        revision = saved;
      }
      const now = new Date().toISOString();
      writeMeta({ ownerId: account.id, revision, dirty: false, lastSyncedAt: now });
      useCloud.setState({ sync: 'synced', lastSyncedAt: now });
      return;
    }
    throw new Error('Another device kept saving at the same time. Try again in a moment.');
  } catch (e) {
    useCloud.setState({ sync: 'error', error: friendly(e) });
  }
}

let timer: number | undefined;
function schedulePush() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void syncNow(), 1500);
}

async function loadProfileName(user: User): Promise<string | null> {
  const { data } = await supabase!
    .from('profiles')
    .select('display_name')
    .eq('id', user.id)
    .maybeSingle();
  return (data?.display_name as string | undefined) ?? null;
}

async function onSession(session: Session | null) {
  if (!session) {
    useCloud.setState({ status: 'signed-out', account: null, sync: 'idle' });
    return;
  }
  const name = await loadProfileName(session.user).catch(() => null);
  const account = toAccount(session.user, name);
  useCloud.setState({ status: 'signed-in', account });
  await syncNow();
  // Show the account name in greetings.
  const s = useStore.getState();
  if (s.onboarded && s.settings.userName !== account.displayName) {
    s.updateSettings({ userName: account.displayName });
  }
}

let started = false;
/** Wire up auth and background sync. Called once at app start. */
export function startCloud() {
  if (started || !supabase) return;
  started = true;

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      useCloud.setState({ status: 'recovery' });
      return;
    }
    if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') return;
    // Defer: Supabase asks callers not to await its own calls inside this callback.
    window.setTimeout(() => void onSession(session), 0);
  });

  useStore.subscribe((s, prev) => {
    if (applying) return;
    const changed =
      s.categories !== prev.categories ||
      s.logs !== prev.logs ||
      s.onboarded !== prev.onboarded ||
      (s.settings !== prev.settings && s.settings.theme === prev.settings.theme);
    if (!changed || s.demoBackup) return;
    if (useCloud.getState().status !== 'signed-in') return;
    writeMeta({ dirty: true });
    schedulePush();
  });

  window.addEventListener('online', () => void syncNow());
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void syncNow();
  });
}

// ── Account actions (all return a friendly error string, or null on success) ──
export async function signUp(name: string, email: string, password: string) {
  const { data, error } = await supabase!.auth.signUp({
    email,
    password,
    options: { data: { display_name: name.trim() }, emailRedirectTo: redirectUrl() },
  });
  if (error) return { error: authError(error.message), needsConfirm: false };
  return { error: null, needsConfirm: !data.session };
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase!.auth.signInWithPassword({ email, password });
  return error ? authError(error.message) : null;
}

export async function sendReset(email: string) {
  const { error } = await supabase!.auth.resetPasswordForEmail(email, {
    redirectTo: redirectUrl(),
  });
  return error ? authError(error.message) : null;
}

export async function setNewPassword(password: string) {
  const { error } = await supabase!.auth.updateUser({ password });
  if (error) return authError(error.message);
  useCloud.setState({ status: 'signed-in' });
  return null;
}

export async function updateDisplayName(name: string) {
  const account = useCloud.getState().account;
  if (!account) return 'Not signed in.';
  const clean = name.trim().slice(0, 64);
  if (!clean) return 'Name cannot be empty.';
  const { error } = await supabase!
    .from('profiles')
    .update({ display_name: clean })
    .eq('id', account.id);
  if (error) return friendly(error);
  await supabase!.auth.updateUser({ data: { display_name: clean } });
  useCloud.setState({ account: { ...account, displayName: clean } });
  useStore.getState().updateSettings({ userName: clean });
  return null;
}

/** Sign out and wipe this device's copy, so the next person can't see it. */
export async function signOut() {
  await syncNow();
  await supabase!.auth.signOut();
  clearDevice();
}

export async function deleteAccount() {
  const { error } = await supabase!.rpc('delete_my_account');
  if (error) return friendly(error);
  await supabase!.auth.signOut().catch(() => undefined);
  clearDevice();
  return null;
}

function clearDevice() {
  applying = true;
  const theme = useStore.getState().settings.theme;
  useStore.setState({ ...initialState(), settings: { ...initialState().settings, theme } });
  applying = false;
  localStorage.removeItem('cadence-timer');
  useUi.setState({ onboardingIntro: true, onboardingGuest: false });
  writeMeta({ ownerId: null, revision: 0, dirty: false, lastSyncedAt: null });
  useCloud.setState({
    status: 'signed-out',
    account: null,
    sync: 'idle',
    lastSyncedAt: null,
    error: null,
  });
}

function authError(msg: string): string {
  if (/invalid login credentials/i.test(msg)) return 'That email and password don’t match.';
  if (/email not confirmed/i.test(msg)) return 'Please confirm your email first. Check your inbox.';
  if (/already registered|already been registered/i.test(msg))
    return 'An account with this email already exists. Try signing in.';
  if (/rate limit|too many/i.test(msg))
    return 'Too many attempts. Please wait a minute and try again.';
  if (/password/i.test(msg) && /(at least|short|weak)/i.test(msg))
    return 'Choose a stronger password (at least 8 characters).';
  return friendly(msg);
}

/** True if this device has edits the cloud hasn't received yet. */
export function hasUnsyncedChanges() {
  return readMeta().dirty;
}
