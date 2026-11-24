import "server-only";
import { db, supabaseConfigured } from "./supabase";

export type Post = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_url: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  organization: string | null;
  reason: string | null;
  message: string;
  read: boolean;
  created_at: string;
};

/** Published posts, newest first. Returns [] if Supabase isn't set up yet, so the site still builds. */
export async function getPublishedPosts(): Promise<Post[]> {
  if (!supabaseConfigured()) return [];
  try {
    const { data, error } = await db()
      .from("posts")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false });
    if (error) throw new Error(error.message.slice(0, 300));
    return data as Post[];
  } catch (e) {
    console.error("Blog: couldn't load posts:", e instanceof Error ? e.message : e);
    return [];
  }
}

export async function getPublishedPost(slug: string): Promise<Post | null> {
  if (!supabaseConfigured()) return null;
  try {
    const { data, error } = await db().from("posts").select("*").eq("slug", slug).eq("published", true).maybeSingle();
    if (error) throw new Error(error.message.slice(0, 300));
    return data as Post | null;
  } catch (e) {
    console.error("Blog: couldn't load post:", e instanceof Error ? e.message : e);
    return null;
  }
}

export function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** The excerpt if one was written, otherwise the start of the body as plain text. */
export function summary(post: Pick<Post, "excerpt" | "body">, max = 220) {
  if (post.excerpt.trim()) return post.excerpt.trim();
  const plain = post.body
    .replace(/^#+\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > max ? `${plain.slice(0, max).replace(/\s+\S*$/, "")}…` : plain;
}
