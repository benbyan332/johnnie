import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/posts";
import { bookList } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const pages = ["", "/books", ...bookList.map((b) => `/books/${b.slug}`), "/blog", "/about", "/contact"].map((path) => ({
    url: `${base}${path}`,
  }));
  const posts = (await getPublishedPosts()).map((p) => ({
    url: `${base}/blog/${p.slug}`,
    lastModified: p.updated_at,
  }));
  return [...pages, ...posts];
}
