import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostBody } from "@/components/PostBody";
import { SubscribeLink } from "@/components/Subscribe";
import { formatDate, getPublishedPost, summary } from "@/lib/posts";

export const revalidate = 300;

// Posts are rendered on first visit, then cached until edited in the dashboard.
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPublishedPost((await params).slug);
  if (!post) return { title: "Post not found" };
  const description = summary(post, 160);
  return {
    title: post.title,
    description,
    openGraph: {
      title: post.title,
      description,
      type: "article",
      publishedTime: post.published_at ?? undefined,
      ...(post.cover_url ? { images: [post.cover_url] } : {}),
    },
  };
}

export default async function PostPage({ params }: Props) {
  const post = await getPublishedPost((await params).slug);
  if (!post) notFound();

  return (
    <article className="post">
      <header className="post__head">
        <div className="wrap post__narrow">
          <p className="post__kicker">
            <Link href="/blog">The Blog</Link> · <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
          </p>
          <h1 className="post__title">{post.title}</h1>
          {post.excerpt && <p className="post__lede">{post.excerpt}</p>}
        </div>
      </header>
      {post.cover_url && (
        <div className="wrap post__narrow post__cover">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.cover_url} alt="" />
        </div>
      )}
      <div className="post__paper">
        <div className="wrap post__narrow post__body">
          <PostBody source={post.body} />
          <aside className="post__end">
            <p>Want the next one in your inbox?</p>
            <SubscribeLink className="btn btn--green">Get his letters</SubscribeLink>
            <Link className="btn btn--line" href="/blog">
              More posts
            </Link>
          </aside>
        </div>
      </div>
    </article>
  );
}
