import Link from "next/link";

export default function NotFound() {
  return (
    <section className="pagehead pagehead--center">
      <div className="wrap">
        <h1 className="pagehead__title">This page isn’t here</h1>
        <p className="pagehead__lede">The link may be old or mistyped. The books and everything else start from the home page.</p>
        <div className="buy buy--center">
          <Link className="btn btn--gold" href="/">
            Go to the home page
          </Link>
          <Link className="btn btn--ghost" href="/books">
            See the books
          </Link>
        </div>
      </div>
    </section>
  );
}
