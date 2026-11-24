import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/Shared";
import { SubscribeLink } from "@/components/Subscribe";
import { formatDate, getPublishedPosts, summary } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Blog",
  description: "Writing from Johnnie L. Watlington on faith, truth and biblical stewardship.",
};

// Refreshed instantly when a post is saved in the dashboard; this is a fallback.
export const revalidate = 300;

export default async function BlogPage() {
  const posts = await getPublishedPosts();
  return (
    <>
      <PageHead title="The Blog" lede="Writing on faith, truth and stewardship, for the pulpit and the pocketbook." />
      <section className="blog">
        <div className="wrap">
          {posts.length === 0 ? (
            <div className="blog__empty">
              <p>The first posts are on their way.</p>
              <p>
                In the meantime, <SubscribeLink className="textlink">get his letters by email</SubscribeLink>.
              </p>
            </div>
          ) : (
            <ol className="postlist">
              {posts.map((p) => (
                <li key={p.id} className="postcard">
                  <Link href={`/blog/${p.slug}`} className="postcard__link">
                    {p.cover_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="postcard__img" src={p.cover_url} alt="" loading="lazy" />
                    )}
                    <div className="postcard__text">
                      <p className="postcard__date">
                        <time dateTime={p.published_at ?? undefined}>{formatDate(p.published_at)}</time>
                      </p>
                      <h2 className="postcard__title">{p.title}</h2>
                      <p className="postcard__excerpt">{summary(p)}</p>
                      <span className="postcard__more">Read the post</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </>
  );
}
