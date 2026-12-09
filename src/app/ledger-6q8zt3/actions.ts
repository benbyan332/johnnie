"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_PATH,
  MIN_PASSWORD_LENGTH,
  adminConfigured,
  endSession,
  isAdmin,
  maskedResetEmail,
  passwordMatches,
  requireAdmin,
  resetTokenValid,
  sendResetLink,
  setPassword,
  startSession,
} from "@/lib/admin-auth";
import { slugify } from "@/lib/posts";
import { COVER_BUCKET, db } from "@/lib/supabase";

export type FormState = { error?: string; sent?: string } | undefined;

/* ---------- Sign in / out ---------- */

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await adminConfigured())) return { error: "ADMIN_PASSWORD isn’t set on the server yet." };
  const attempt = String(formData.get("password") ?? "");
  if (!(await passwordMatches(attempt))) {
    await new Promise((r) => setTimeout(r, 1200)); // slow down guessing
    return { error: "That password isn’t right." };
  }
  await startSession();
  redirect(ADMIN_PATH);
}

export async function logout() {
  await endSession();
  redirect(ADMIN_PATH);
}

/* ---------- Password reset ---------- */

/**
 * The link in the email must point at the real site. In production it comes only from
 * NEXT_SITE_URL: trusting the request's Host header would let anyone make the email
 * carry a link to their own domain.
 */
async function siteUrl() {
  const fromEnv = process.env.NEXT_SITE_URL?.trim();
  if (fromEnv) return fromEnv;
  if (process.env.NODE_ENV === "production") return null;
  const h = await headers();
  return `http://${h.get("host") ?? "localhost:3000"}`;
}

export async function requestReset(_prev: FormState): Promise<FormState> {
  const base = await siteUrl();
  if (!base) return { error: "Set NEXT_SITE_URL to the site’s address so the reset link points at it." };
  const error = await sendResetLink(base);
  if (error) return { error };
  return { sent: `A reset link is on its way to ${maskedResetEmail()}. It works once, for 30 minutes.` };
}

/** Sets a new password, from a reset link (token) or while signed in. */
export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = String(formData.get("token") ?? "");
  const signedIn = await isAdmin();
  if (!signedIn && !(await resetTokenValid(token)))
    return { error: "This reset link has expired or was already used. Ask for a new one from the sign-in page." };

  const pw = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (pw.length < MIN_PASSWORD_LENGTH) return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters.` };
  if (pw.length > 200) return { error: "That password is too long." };
  if (pw !== confirm) return { error: "The two passwords don’t match." };

  try {
    await setPassword(pw);
    await startSession(); // re-sign with the new password; every other session is now signed out
  } catch (e) {
    return { error: e instanceof Error ? e.message : "The new password wasn’t saved." };
  }
  redirect(`${ADMIN_PATH}?saved=password`);
}

/* ---------- Posts ---------- */

function refreshBlog() {
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/sitemap.xml");
}

const MAX_COVER_BYTES = 4 * 1024 * 1024;

async function uploadCover(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("The cover must be an image file.");
  if (file.size > MAX_COVER_BYTES) throw new Error("The cover image must be under 4 MB.");
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await db().storage.from(COVER_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`The cover image didn’t upload: ${error.message}`);
  return db().storage.from(COVER_BUCKET).getPublicUrl(path).data.publicUrl;
}

export async function savePost(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const text = (k: string, max: number) => String(formData.get(k) ?? "").trim().slice(0, max);
  const id = text("id", 64) || null;
  const title = text("title", 200);
  const slug = slugify(text("slug", 120) || title);
  const excerpt = text("excerpt", 400);
  const body = String(formData.get("body") ?? "").slice(0, 100_000);
  const published = formData.get("published") === "on";
  let cover_url: string | null = text("cover_url", 1000) || null;
  if (formData.get("remove_cover") === "on") cover_url = null;

  if (!title) return { error: "Give the post a title." };
  if (!slug) return { error: "The web address needs at least one letter or number." };
  if (!body.trim()) return { error: "The post has no text yet." };
  if (cover_url && !/^https?:\/\//i.test(cover_url)) return { error: "The cover image link must start with https://" };

  try {
    const file = formData.get("cover_file");
    if (file instanceof File && file.size > 0) cover_url = await uploadCover(file);

    // Keep the original publish date when a published post is edited.
    let published_at: string | null = null;
    if (published) {
      if (id) {
        const { data } = await db().from("posts").select("published_at").eq("id", id).maybeSingle();
        published_at = data?.published_at ?? null;
      }
      published_at ??= new Date().toISOString();
    }

    const row = { title, slug, excerpt, body, cover_url, published, published_at, updated_at: new Date().toISOString() };
    const { error } = id ? await db().from("posts").update(row).eq("id", id) : await db().from("posts").insert(row);
    if (error) {
      if (error.code === "23505") return { error: `Another post already uses the address /blog/${slug}. Change it.` };
      return { error: `The post wasn’t saved: ${error.message}` };
    }
  } catch (e) {
    return { error: e instanceof Error ? e.message : "The post wasn’t saved." };
  }

  refreshBlog();
  redirect(`${ADMIN_PATH}?saved=${published ? "published" : "draft"}`);
}

export async function deletePost(id: string) {
  await requireAdmin();
  const { error } = await db().from("posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshBlog();
  redirect(`${ADMIN_PATH}?saved=deleted`);
}

/* ---------- Contact messages ---------- */

export async function setMessageRead(id: string, read: boolean) {
  await requireAdmin();
  const { error } = await db().from("contact_messages").update({ read }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(ADMIN_PATH);
}

export async function deleteMessage(id: string) {
  await requireAdmin();
  const { error } = await db().from("contact_messages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(ADMIN_PATH);
}
