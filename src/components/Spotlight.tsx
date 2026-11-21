import Link from "next/link";
import { books, spotlight } from "@/lib/site";
import { BookViewer } from "./BookViewer";
import { BuyButtons } from "./Shared";

/** Home page feature: one book under a stage light. Which book is set in `spotlight` in lib/site.ts. */
export function Spotlight() {
  const book = books[spotlight.book];
  return (
    <section className={`spotlight spotlight--${book.id}`} aria-labelledby="spotlight-title">
      <div className="wrap spotlight__grid">
        <div className="spotlight__book">
          <div className="spotlight__beam" aria-hidden="true" />
          <div className="spotlight__pool" aria-hidden="true" />
          <BookViewer book={book} light />
        </div>
        <div className="spotlight__copy">
          <p className="spotlight__kicker">In the spotlight</p>
          <h2 id="spotlight-title" className="spotlight__title">
            <Link href={`/books/${book.slug}`}>{book.title}</Link>
          </h2>
          <p className="spotlight__subtitle">{book.subtitle}</p>
          <p className="spotlight__short">{book.short}</p>
          <figure className="spotlight__quote">
            <blockquote>{spotlight.line}</blockquote>
            <figcaption>{spotlight.lineSource}</figcaption>
          </figure>
          <p className="spotlight__audience">{book.audience}</p>
          <BuyButtons book={book} onDark />
        </div>
      </div>
    </section>
  );
}
