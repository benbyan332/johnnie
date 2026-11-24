import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Password login for the admin dashboard.
 *
 * ADMIN_PASSWORD (env) is the only secret. A successful login sets an httpOnly cookie
 * holding an expiry time signed with a key derived from that password, so changing
 * ADMIN_PASSWORD signs everyone out.
 */

/** The dashboard's address. Kept unguessable on purpose; change it here if it ever leaks. */
export const ADMIN_PATH = "/ledger-6q8zt3";

const COOKIE = "jlw_admin";
const SESSION_DAYS = 7;

function signingKey() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return createHash("sha256").update(`jlw-admin-session:${pw}`).digest();
}

function sign(value: string, key: Buffer) {
  return createHmac("sha256", key).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function passwordMatches(attempt: string) {
  const pw = process.env.ADMIN_PASSWORD;
  return Boolean(pw) && safeEqual(attempt, pw!);
}

export async function startSession() {
  const key = signingKey();
  if (!key) throw new Error("ADMIN_PASSWORD is not set.");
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
  const key = signingKey();
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!key || !raw) return false;
  const [expires, sig] = raw.split(".");
  if (!expires || !sig || Number(expires) < Date.now()) return false;
  return safeEqual(sig, sign(expires, key));
}

/** Call at the top of every admin Server Action. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Not signed in.");
}
