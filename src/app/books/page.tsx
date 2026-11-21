import type { Metadata } from "next";
import Link from "next/link";
import { BookViewer } from "@/components/BookViewer";
import { BuyButtons, PageHead, Pull } from "@/components/Shared";
import { bookList } from "@/lib/site";

export const metadata: Metadata = {
  title: "Books",
  description: "Wisdom of God’s Economy and Blood on Your Hands by Johnnie L. Watlington.",
};

export default function BooksPage() {
  return (
    <>
      <PageHead
        title="Books"
        lede="Two books from one conviction: that God’s Word should govern both the pulpit and the pocketbook."
      />
      {bookList.map((b, i) => (
        <section key={b.id} className={`bookpage bookpage--${b.id}`} aria-labelledby={`${b.id}-title`}>
          <div className={`wrap bookpage__grid${i % 2 ? " bookpage__grid--flip" : ""}`}>
            {i % 2 === 0 && <BookViewer book={b} light={b.id === "blood"} />}
            <div className="bookpage__copy">
              <p className="bookpage__meta">{b.meta}</p>
              <h2 id={`${b.id}-title`} className="bookpage__title">
                <Link href={`/books/${b.slug}`}>{b.title}</Link>
              </h2>
              <p className="bookpage__subtitle">{b.subtitle}</p>
              <Pull text={b.pull} />
              <p>{b.short}</p>
              <p>
                <Link className="textlink" href={`/books/${b.slug}`}>
                  More about {b.title}
                </Link>
              </p>
              <BuyButtons book={b} onDark={b.id === "blood"} />
              <p className="formats">{b.formats}</p>
            </div>
            {i % 2 === 1 && <BookViewer book={b} light={b.id === "blood"} />}
          </div>
        </section>
      ))}
      <section className="forthcoming">
        <div className="wrap">
          <p>
            Johnnie is also the author of <em>Invest Your First Hundred Dollars</em>.
          </p>
        </div>
      </section>
    </>
  );
}
