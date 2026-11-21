import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Book3D } from "@/components/Book3D";
import { BookViewer } from "@/components/BookViewer";
import { BloodSample, WisdomSample } from "@/components/Samples";
import { BuyButtons, Pull } from "@/components/Shared";
import { bloodChapters, bookBySlug, bookList, wisdomParts } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return bookList.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const book = bookBySlug((await params).slug);
  if (!book) return {};
  return {
    title: book.title,
    description: `${book.subtitle}. ${book.short}`,
    openGraph: { title: `${book.title} by Johnnie L. Watlington`, description: book.short, images: [book.front] },
  };
}

export default async function BookPage({ params }: Params) {
  const book = bookBySlug((await params).slug);
  if (!book) notFound();
  const other = bookList.find((b) => b.id !== book.id)!;
  const dark = book.id === "blood";

  return (
    <>
      <section className={`bookpage bookpage--${book.id} bookpage--top`} aria-labelledby="book-title">
        <div className="wrap bookpage__grid">
          <BookViewer book={book} light={dark} />
          <div className="bookpage__copy">
            <p className="bookpage__meta">
              <Link href="/books">Books</Link> / {book.meta}
            </p>
            <h1 id="book-title" className="bookpage__title">
              {book.title}
            </h1>
            <p className="bookpage__subtitle">{book.subtitle}</p>
            <Pull text={book.pull} />
            {book.blurb.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
            <p className="bookpage__audience">{book.audience}</p>
            {book.extra && <p className="foreword">{book.extra}</p>}
            <BuyButtons book={book} onDark={dark} />
            <p className="formats">{book.formats}</p>
          </div>
        </div>
      </section>

      <section className={`inside inside--${book.id}`} aria-labelledby="inside-title">
        <div className="wrap inside__grid">
          <div>
            <h2 id="inside-title" className="inside__title">
              Inside the book
            </h2>
            <figure className="inside__verse">
              <blockquote>“{book.verse.text}”</blockquote>
              <figcaption>{book.verse.ref}</figcaption>
            </figure>
          </div>
          {book.id === "wisdom" ? (
            <ol className="parts">
              {wisdomParts.map((p) => (
                <li key={p.num}>
                  <span className="parts__num">{p.num}</span>
                  <div>
                    <strong>{p.title}</strong>
                    <p>{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <ol className="chapters">
              {bloodChapters.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <section className="sample" id="sample" aria-labelledby="sample-title">
        <div className="wrap">
          <h2 id="sample-title" className="sample__title">
            Read the first chapter
          </h2>
          <article className={`page${dark ? " page--blood" : ""}`}>{dark ? <BloodSample /> : <WisdomSample />}</article>
        </div>
      </section>

      <section className="also" aria-labelledby="also-title">
        <Link href={`/books/${other.slug}`} className="wrap also__inner">
          <div className="also__stage" aria-hidden="true">
            <Book3D book={other} size={{ w: 120, h: Math.round((120 * other.heroSize.h) / other.heroSize.w), d: 20 }} decorative />
          </div>
          <div>
            <p className="also__kicker">Also by Johnnie</p>
            <h2 id="also-title" className="also__title">
              {other.title}
            </h2>
            <p>{other.short}</p>
          </div>
        </Link>
      </section>
    </>
  );
}
