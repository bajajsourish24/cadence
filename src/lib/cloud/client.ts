import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

/** True when this build was configured with a Supabase project. */
export const cloudEnabled = Boolean(url && key && /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url));

/**
 * The Supabase client, or null in local-only builds. Only the publishable key ever
 * reaches the browser; Row Level Security in the database does the protecting.
 */
export const supabase: SupabaseClient | null = cloudEnabled
  ? createClient(url!, key!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
        storageKey: 'cadence-auth',
      },
    })
  : null;

/** Where email links (confirm sign-up, reset password) should land. */
export function redirectUrl(): string {
  return `${window.location.origin}${window.location.pathname}`;
}
