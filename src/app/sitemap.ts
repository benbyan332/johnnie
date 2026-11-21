import type { MetadataRoute } from "next";
import { bookList } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return ["", "/books", ...bookList.map((b) => `/books/${b.slug}`), "/about", "/contact"].map((path) => ({
    url: `${base}${path}`,
  }));
}
