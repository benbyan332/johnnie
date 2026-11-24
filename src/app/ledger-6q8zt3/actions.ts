"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_PATH, adminConfigured, endSession, passwordMatches, requireAdmin, startSession } from "@/lib/admin-auth";
import { slugify } from "@/lib/posts";
import { COVER_BUCKET, db } from "@/lib/supabase";

export type FormState = { error?: string } | undefined;

/* ---------- Sign in / out ---------- */

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!adminConfigured()) return { error: "ADMIN_PASSWORD isn’t set on the server yet." };
  const attempt = String(formData.get("password") ?? "");
  if (!passwordMatches(attempt)) {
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
