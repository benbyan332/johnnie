import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client. It uses the service role key, so it must never be
 * imported from a client component ("server-only" makes the build fail if it is).
 *
 * Required environment variables:
 *   SUPABASE_URL               – Project Settings → API → Project URL
 *   SUPABASE_SERVICE_ROLE_KEY  – Project Settings → API → service_role / secret key
 */
let client: SupabaseClient | null = null;

export function supabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function db(): SupabaseClient {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new Error("SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set.");
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url) && url.includes("supabase.com"))
    throw new Error(
      `SUPABASE_URL looks like a dashboard link (${url}). Use https://<project-ref>.supabase.co instead.`,
    );
  if (key.startsWith("sb_publishable_"))
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is the publishable key. Use the secret (sb_secret_…) key instead.");
  client ??= createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export const COVER_BUCKET = "blog-images";
