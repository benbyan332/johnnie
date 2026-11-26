import Link from "next/link";
import { bookList, credit, links, nav } from "@/lib/site";

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot__grid">
        <div className="foot__brand">
          <p className="foot__name">Johnnie L. Watlington</p>
          <p className="foot__verse">“Moreover it is required in stewards, that a man be found faithful.” 1 Corinthians 4:2</p>
        </div>
        <nav className="foot__col" aria-label="Books">
          <p className="foot__head">Books</p>
          {bookList.map((b) => (
            <Link key={b.id} href={`/books/${b.slug}`}>
              {b.title}
            </Link>
          ))}
        </nav>
        <nav className="foot__col" aria-label="Site">
          <p className="foot__head">Site</p>
          {nav.map((n) => (
            <Link key={n.href} href={n.href}>
              {n.label}
            </Link>
          ))}
        </nav>
        <nav className="foot__col" aria-label="Follow">
          <p className="foot__head">Follow</p>
          <a href={links.substack} target="_blank" rel="noopener">Substack</a>
          <a href={links.youtube} target="_blank" rel="noopener">YouTube</a>
          <a href={links.facebook} target="_blank" rel="noopener">Facebook</a>
          <a href={links.instagram} target="_blank" rel="noopener">Instagram</a>
          <a href={links.threads} target="_blank" rel="noopener">Threads</a>
          <a href={links.tiktok} target="_blank" rel="noopener">TikTok</a>
        </nav>
      </div>
      <div className="wrap foot__base">
        <p>© {new Date().getFullYear()} Johnnie L. Watlington. All rights reserved.</p>
        <p>
          Built by{" "}
          {credit.email ? <a href={`mailto:${credit.email}`}>{credit.name}</a> : <span>{credit.name}</span>}
        </p>
      </div>
    </footer>
  );
}
