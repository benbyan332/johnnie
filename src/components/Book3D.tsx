import type { CSSProperties, Ref } from "react";
import type { Book, BookDimensions } from "@/lib/site";

type Props = {
  book: Book;
  size: BookDimensions;
  className?: string;
  /** Alt text is only useful where the book is the content, not decoration. */
  decorative?: boolean;
  ref?: Ref<HTMLDivElement>;
};

/** A CSS 3D book: front and back covers, a printed spine and page edges. */
export function Book3D({ book, size, className = "", decorative = false, ref }: Props) {
  const style = { "--w": `${size.w}px`, "--h": `${size.h}px`, "--d": `${size.d}px` } as CSSProperties;
  return (
    <div ref={ref} className={`book book--${book.id} ${className}`} style={style}>
      <div className="book__face book__front">
        {/* eslint-disable-next-line @next/next/no-img-element -- faces are CSS-transformed planes, not layout images */}
        <img src={book.front} alt={decorative ? "" : `Front cover of ${book.title}`} draggable={false} />
      </div>
      <div className="book__face book__back">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={book.back} alt={decorative ? "" : `Back cover of ${book.title}`} draggable={false} loading="lazy" />
      </div>
      <div className="book__face book__spine" aria-hidden="true">
        <span>{book.title}</span>
        <em>Watlington</em>
      </div>
      <div className="book__face book__pages" />
      <div className="book__face book__top" />
      <div className="book__face book__bottom" />
    </div>
  );
}
