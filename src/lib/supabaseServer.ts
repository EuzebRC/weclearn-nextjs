import { createClient, SupabaseClient } from '@supabase/supabase-js';

let serverClient: SupabaseClient | null = null;

/**
 * Returns a Supabase server client when service role key is present.
 * Honor USE_LOCAL_DB env var so developers can force the local JSON DB even when keys exist.
 */
export function getSupabaseServer(): SupabaseClient | null {
  // allow forcing local DB in development by setting USE_LOCAL_DB=true
  const forceLocal = String(process.env.USE_LOCAL_DB || '').toLowerCase();
  if (forceLocal === '1' || forceLocal === 'true') return null;

  if (serverClient) return serverClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  serverClient = createClient(url, key, { auth: { persistSession: false } });
  return serverClient;
}

export default getSupabaseServer;
