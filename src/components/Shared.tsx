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
  instagram:
    "M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9-.1-1.3-.1-1.6-.1-4.8s0-3.6.1-4.8C2.4 4 3.9 2.4 7.2 2.3c1.2-.1 1.6-.1 4.8-.1zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z",
  threads:
    "M17.7 11.1l-.3-.1c-.2-3.3-2-5.2-5-5.2h-.1c-1.8 0-3.3.8-4.2 2.2l1.7 1.1c.7-1 1.7-1.3 2.5-1.3 1 0 1.8.3 2.3.9.4.4.6 1 .7 1.7-.9-.2-1.8-.2-2.8-.2-2.8.2-4.6 1.8-4.5 4.1.1 1.2.7 2.2 1.7 2.8.8.5 1.9.8 3 .7 1.5-.1 2.6-.6 3.4-1.6.6-.7 1-1.7 1.1-2.9.7.4 1.2 1 1.5 1.6.5 1.1.5 2.9-1 4.4-1.3 1.3-2.8 1.8-5.2 1.8-2.6 0-4.6-.9-5.9-2.5C6.3 17.1 5.6 14.9 5.6 12s.7-5.1 1.9-6.6c1.3-1.6 3.3-2.5 5.9-2.5 2.7 0 4.7.8 6 2.5.7.8 1.2 1.8 1.5 3l2-.5c-.4-1.5-1-2.8-1.9-3.8C19.3 2 16.8 1 13.5 1h-.1C10.1 1 7.6 2.1 5.9 4.2 4.4 6.1 3.6 8.7 3.6 12s.8 5.9 2.3 7.8C7.6 21.9 10.1 23 13.4 23h.1c2.9 0 5-.8 6.6-2.4 2.2-2.2 2.1-4.9 1.4-6.5-.5-1.2-1.5-2.2-2.8-2.8l-1-.2zm-5 4.9c-1.2.1-2.5-.5-2.6-1.6 0-.8.6-1.8 2.6-1.9h.7c.8 0 1.5.1 2.1.2-.2 3-1.6 3.3-2.8 3.3z",
  tiktok:
    "M19.6 6.7a4.8 4.8 0 0 1-3.8-4.2V2h-3.4v13.7a2.9 2.9 0 0 1-5.2 1.7 2.9 2.9 0 0 1 3.2-4.5V9.4a6.3 6.3 0 0 0-5.4 10.8 6.3 6.3 0 0 0 10.8-4.4v-7a8.2 8.2 0 0 0 4.8 1.5V6.9a4.8 4.8 0 0 1-1-.2z",
};

function Icon({ d, evenOdd = false }: { d: string; evenOdd?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fillRule={evenOdd ? "evenodd" : undefined} />
    </svg>
  );
}

/** Substack, YouTube, Facebook, Instagram, Threads and TikTok as a list of rows. */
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
      <li>
        <a href={links.instagram} target="_blank" rel="noopener">
          <Icon d={icons.instagram} evenOdd />
          <span>
            <strong>Instagram</strong>Photos and short videos
          </span>
        </a>
      </li>
      <li>
        <a href={links.threads} target="_blank" rel="noopener">
          <Icon d={icons.threads} evenOdd />
          <span>
            <strong>Threads</strong>Thoughts and conversation
          </span>
        </a>
      </li>
      <li>
        <a href={links.tiktok} target="_blank" rel="noopener">
          <Icon d={icons.tiktok} />
          <span>
            <strong>TikTok</strong>Short teaching clips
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
