import Image from "next/image";
import Link from "next/link";
import { Book3D } from "@/components/Book3D";
import { HeroShelf } from "@/components/HeroShelf";
import { Channels } from "@/components/Shared";
import { Spotlight } from "@/components/Spotlight";
import { bookList, books } from "@/lib/site";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <p className="hero__kicker">Author, financial educator, Christian truth advocate</p>
            <h1 className="hero__title">Calling the Church back to the Word, in the pulpit and in the pocketbook.</h1>
            <p className="hero__lede">
              Johnnie L. Watlington grew up pulling tobacco on a North Carolina farm and went on to earn an MBA. He
              writes so that believers stop following a world that keeps them silent and in debt.
            </p>
            <div className="hero__actions">
              <Link className="btn btn--gold" href="/books">
                See the books
              </Link>
              <Link className="btn btn--ghost" href={`/books/${books.wisdom.slug}#sample`}>
                Read the first chapter
              </Link>
            </div>
          </div>
          <HeroShelf />
        </div>

        <div className="wrap verses">
          {bookList.map((b) => (
            <figure key={b.id} className={`verse verse--${b.id}`}>
              <blockquote>“{b.verse.text}”</blockquote>
              <figcaption>
                {b.verse.ref}, {b.id === "wisdom" ? "the root of" : "the charge behind"}{" "}
                <Link href={`/books/${b.slug}`}>{b.title}</Link>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Spotlight />

      <section className="pair" aria-labelledby="pair-title">
        <div className="wrap">
          <h2 id="pair-title" className="pair__title">
            Two books, one conviction
          </h2>
          <p className="pair__lede">One teaches stewardship of what God gives. The other calls the Church to speak what God says.</p>
        </div>
        <div className="wrap pair__grid">
          {bookList.map((b) => (
            <Link key={b.id} href={`/books/${b.slug}`} className={`pairbook pairbook--${b.id}`}>
              <div className="pairbook__stage" aria-hidden="true">
                <Book3D book={b} size={{ w: 150, h: Math.round((150 * b.heroSize.h) / b.heroSize.w), d: Math.round(b.heroSize.d * 0.7) }} decorative />
              </div>
              <div className="pairbook__copy">
                <h3>{b.title}</h3>
                <p>{b.short}</p>
                <span className="pairbook__more">About the book</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="teaser" aria-labelledby="teaser-title">
        <div className="wrap teaser__grid">
          <div className="arch arch--small">
            <Image src="/img/johnnie-watlington.jpg" alt="Portrait of Johnnie L. Watlington" width={622} height={481} sizes="260px" />
          </div>
          <div>
            <h2 id="teaser-title" className="teaser__title">
              From the tobacco rows to the high ground
            </h2>
            <p>
              Born in Yanceyville, North Carolina, Johnnie went without three meals a day as a boy. He went on to serve
              in the U.S. military, earn an MBA, and build a life of financial peace in Delaware. Now he writes to call
              the Church back to the uncompromised Word of God.
            </p>
            <Link className="btn btn--line-light" href="/about">
              Read his story
            </Link>
          </div>
        </div>
      </section>

      <section className="connect" aria-labelledby="connect-title">
        <div className="wrap connect__grid">
          <div>
            <h2 id="connect-title" className="connect__title">
              Keep reading with Johnnie
            </h2>
            <p>New essays arrive on Substack. Teaching is on YouTube, and news is on Facebook.</p>
          </div>
          <Channels />
        </div>
      </section>
    </>
  );
}
