import type { ReactNode } from "react";

/**
 * Renders a post written in a small, safe subset of Markdown. No raw HTML is ever
 * rendered, so nothing typed in the editor can inject scripts into the page.
 *
 *   Blank line         → new paragraph
 *   ## Heading         → section heading (### for a smaller one)
 *   > Quoted line      → block quote (e.g. a Bible verse)
 *   - item             → bulleted list
 *   **bold**  *italic*  [link text](https://…)
 */
export function PostBody({ source }: { source: string }) {
  const blocks = source.replace(/\r\n/g, "\n").trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        const h = /^(#{2,3})\s+(.*)$/.exec(block);
        if (h && lines.length === 1) {
          return h[1].length === 2 ? <h2 key={i}>{inline(h[2])}</h2> : <h3 key={i}>{inline(h[2])}</h3>;
        }
        if (lines.every((l) => l.startsWith(">"))) {
          return <blockquote key={i}>{withBreaks(lines.map((l) => l.replace(/^>\s?/, "")))}</blockquote>;
        }
        if (lines.every((l) => /^[-*]\s+/.test(l))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{withBreaks(lines)}</p>;
      })}
    </>
  );
}

function withBreaks(lines: string[]) {
  return lines.map((l, j) => (
    <span key={j}>
      {inline(l)}
      {j < lines.length - 1 && <br />}
    </span>
  ));
}

const TOKEN = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = out.length;
    if (m[1] !== undefined) out.push(<strong key={k}>{m[1]}</strong>);
    else if (m[2] !== undefined) out.push(<em key={k}>{m[2]}</em>);
    else {
      const href = m[4];
      const safe = /^(https?:\/\/|mailto:|\/)/i.test(href);
      const external = /^https?:\/\//i.test(href);
      out.push(
        safe ? (
          <a key={k} href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
            {m[3]}
          </a>
        ) : (
          m[3]
        ),
      );
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
