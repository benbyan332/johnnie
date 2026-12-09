import "server-only";
import { createHash, createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db, supabaseConfigured } from "@/lib/supabase";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

/**
 * Password login for the admin dashboard.
 *
 * The password is ADMIN_PASSWORD (env) until it is reset from the dashboard. A reset
 * stores a scrypt hash in Supabase (table admin_settings), and from then on that hash
 * is the password; ADMIN_PASSWORD no longer works.
 *
 * A successful login sets an httpOnly cookie holding an expiry time signed with a key
 * derived from the current password, so changing or resetting the password signs
 * everyone out.
 *
 * Reset links are emailed through Resend to ADMIN_EMAIL (or CONTACT_TO_EMAIL), are
 * valid for RESET_MINUTES, and work once.
 */

/** The dashboard's address. Kept unguessable on purpose; change it here if it ever leaks. */
export const ADMIN_PATH = "/ledger-6q8zt3";

const COOKIE = "jlw_admin";
const SESSION_DAYS = 7;
const RESET_MINUTES = 30;
export const MIN_PASSWORD_LENGTH = 10;

type Settings = { password_hash: string | null; reset_token_hash: string | null; reset_expires_at: string | null };

async function loadSettings(): Promise<Settings | null> {
  if (!supabaseConfigured()) return null;
  const { data, error } = await db()
    .from("admin_settings")
    .select("password_hash, reset_token_hash, reset_expires_at")
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    // Table missing (schema not re-run yet): behave as before, env password only.
    console.error("admin_settings couldn't be read:", error.message);
    return null;
  }
  return data as Settings | null;
}

/** What the current password is checked against: the stored hash, else ADMIN_PASSWORD. */
async function currentSecret() {
  const stored = (await loadSettings())?.password_hash;
  if (stored) return { kind: "hash" as const, value: stored };
  const pw = process.env.ADMIN_PASSWORD;
  return pw ? { kind: "env" as const, value: pw } : null;
}

async function signingKey() {
  const secret = await currentSecret();
  if (!secret) return null;
  // The env form keeps its original key so existing sessions survive this change.
  const seed = secret.kind === "env" ? `jlw-admin-session:${secret.value}` : `jlw-admin-session:hash:${secret.value}`;
  return createHash("sha256").update(seed).digest();
}

function sign(value: string, key: Buffer) {
  return createHmac("sha256", key).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

async function verifyHash(pw: string, stored: string) {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const actual = await scrypt(pw, Buffer.from(salt, "base64url"), expected.length);
  return timingSafeEqual(actual, expected);
}

export async function adminConfigured() {
  return Boolean(await currentSecret());
}

export async function passwordMatches(attempt: string) {
  const secret = await currentSecret();
  if (!secret) return false;
  return secret.kind === "hash" ? verifyHash(attempt, secret.value) : safeEqual(attempt, secret.value);
}

export async function startSession() {
  const key = await signingKey();
  if (!key) throw new Error("No admin password is set.");
  const expires = Date.now() + SESSION_DAYS * 864e5;
  const value = `${expires}.${sign(String(expires), key)}`;
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const key = await signingKey();
  if (!key) return false;
  const [expires, sig] = raw.split(".");
  if (!expires || !sig || Number(expires) < Date.now()) return false;
  return safeEqual(sig, sign(expires, key));
}

/** Call at the top of every admin Server Action. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Not signed in.");
}

/* ---------- Password reset ---------- */

export function resetEmail() {
  return (process.env.ADMIN_EMAIL || process.env.CONTACT_TO_EMAIL)?.trim().toLowerCase() || null;
}

/** Password reset needs Supabase (to store the new password) and Resend (to send the link). */
export function resetAvailable() {
  return supabaseConfigured() && Boolean(process.env.RESEND_API_KEY) && Boolean(resetEmail());
}

/** "jo•••@gmail.com", so the login page can say where the link went without exposing the address. */
export function maskedResetEmail() {
  const email = resetEmail();
  if (!email) return null;
  const [user, domain] = email.split("@");
  return `${user.slice(0, 2)}•••@${domain}`;
}

const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

/**
 * Creates a single-use reset token (only its hash is stored) and emails the link.
 * Returns an error message, or null when the email was sent.
 */
export async function sendResetLink(siteUrl: string): Promise<string | null> {
  if (!resetAvailable()) return "Password reset isn’t set up on this site yet.";

  const settings = await loadSettings();
  // Don't send more than one email a minute.
  if (settings?.reset_expires_at) {
    const issuedAt = new Date(settings.reset_expires_at).getTime() - RESET_MINUTES * 60_000;
    if (Date.now() - issuedAt < 60_000) return "A reset link was just sent. Check your inbox (and spam folder), or wait a minute and try again.";
  }

  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + RESET_MINUTES * 60_000).toISOString();
  const { error } = await db()
    .from("admin_settings")
    .upsert({ id: 1, reset_token_hash: tokenHash(token), reset_expires_at: expires }, { onConflict: "id" });
  if (error) return `The reset link couldn’t be created: ${error.message}. Did you run supabase/schema.sql?`;

  const link = `${siteUrl.replace(/\/+$/, "")}${ADMIN_PATH}/reset?token=${token}`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? "Author website <onboarding@resend.dev>",
        to: [resetEmail()],
        subject: "Reset your dashboard password",
        text: [
          "Someone asked to reset the password for the website dashboard.",
          "",
          `To choose a new password, open this link within ${RESET_MINUTES} minutes:`,
          link,
          "",
          "The link works once. If you didn't ask for this, ignore this email; your password hasn't changed.",
        ].join("\n"),
      }),
    });
    if (!res.ok) {
      console.error("Password reset: Resend returned", res.status, await res.text());
      return "The reset email couldn’t be sent. Try again in a moment.";
    }
  } catch (e) {
    console.error("Password reset: Resend request failed:", e);
    return "The reset email couldn’t be sent. Try again in a moment.";
  }
  return null;
}

export async function resetTokenValid(token: string) {
  if (!token) return false;
  const s = await loadSettings();
  if (!s?.reset_token_hash || !s.reset_expires_at) return false;
  if (new Date(s.reset_expires_at).getTime() < Date.now()) return false;
  return safeEqual(tokenHash(token), s.reset_token_hash);
}

/** Stores the new password, clears any reset link, and signs everyone else out. */
export async function setPassword(pw: string) {
  const { error } = await db()
    .from("admin_settings")
    .upsert(
      { id: 1, password_hash: await hashPassword(pw), reset_token_hash: null, reset_expires_at: null, updated_at: new Date().toISOString() },
      { onConflict: "id" },
    );
  if (error) throw new Error(`The new password wasn’t saved: ${error.message}`);
}
