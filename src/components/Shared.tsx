import Link from "next/link";
import type { Book } from "@/lib/site";
import { links } from "@/lib/site";
import { SubscribeLink } from "./Subscribe";

/** A pull line from a book; "\n" in the text becomes a line break. */
export function Pull({ text, className = "bookpage__pull" }: { text: string; className?: string }) {
  const lines = text.split("\n");
  return (
    <p className={className}>
      {lines.map((line, i) => (
        <span key={i}>
          {line}
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </p>
  );
}

export function BuyButtons({ book, onDark = false, withSample = true }: { book: Book; onDark?: boolean; withSample?: boolean }) {
  const buy = book.id === "blood" ? "btn btn--crimson" : onDark ? "btn btn--gold" : "btn btn--green";
  return (
    <div className="buy">
      <a className={buy} href={book.amazonUrl} target="_blank" rel="noopener">
        Buy on Amazon
      </a>
      {withSample && (
        <Link className={onDark ? "btn btn--line-light" : "btn btn--line"} href={`/books/${book.slug}#sample`}>
          Read Chapter 1
        </Link>
      )}
    </div>
  );
}

const icons = {
  substack: "M4 4h16v2.4H4zm0 4.6h16V11H4zM4 13.2h16V21l-8-4.4L4 21z",
  youtube:
    "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1z",
  facebook:
    "M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21z",
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Substack, YouTube and Facebook as a list of rows. */
export function Channels() {
  return (
    <ul className="channels">
      <li>
        <SubscribeLink>
          <Icon d={icons.substack} />
          <span>
            <strong>Substack</strong>Essays and letters by email
          </span>
        </SubscribeLink>
      </li>
      <li>
        <a href={links.youtube} target="_blank" rel="noopener">
          <Icon d={icons.youtube} />
          <span>
            <strong>YouTube</strong>Watch his teaching
          </span>
        </a>
      </li>
      <li>
        <a href={links.facebook} target="_blank" rel="noopener">
          <Icon d={icons.facebook} />
          <span>
            <strong>Facebook</strong>Follow for news and events
          </span>
        </a>
      </li>
    </ul>
  );
}

/** Page-top title band used on inner pages. */
export function PageHead({ title, lede }: { title: string; lede?: string }) {
  return (
    <section className="pagehead">
      <div className="wrap">
        <h1 className="pagehead__title">{title}</h1>
        {lede && <p className="pagehead__lede">{lede}</p>}
      </div>
    </section>
  );
}
