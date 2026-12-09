import Link from "next/link";
import { ADMIN_PATH, adminConfigured, isAdmin, maskedResetEmail, resetAvailable } from "@/lib/admin-auth";
import { formatDate, type ContactMessage, type Post } from "@/lib/posts";
import { db, supabaseConfigured } from "@/lib/supabase";
import { deleteMessage, deletePost, logout, setMessageRead } from "./actions";
import { ConfirmSubmit, LoginForm } from "./AdminForms";

type Props = { searchParams: Promise<{ tab?: string; saved?: string }> };

const savedNotes: Record<string, string> = {
  published: "Post saved and published.",
  draft: "Draft saved. It isn’t visible on the website.",
  deleted: "Post deleted.",
  password: "Password changed. You’re signed in with the new one.",
};

export default async function Dashboard({ searchParams }: Props) {
  if (!(await adminConfigured())) {
    return (
      <Shell>
        <h1 className="admin__title">Dashboard</h1>
        <p className="admin__warn">Set ADMIN_PASSWORD in the environment variables, then restart the site.</p>
      </Shell>
    );
  }
  if (!(await isAdmin())) {
    return (
      <Shell>
        <LoginForm resetTo={resetAvailable() ? maskedResetEmail() : null} />
      </Shell>
    );
  }

  const { tab: rawTab, saved } = await searchParams;
  const tab = rawTab === "messages" ? "messages" : "posts";

  if (!supabaseConfigured()) {
    return (
      <Shell>
        <Top />
        <p className="admin__warn">
          Supabase isn’t connected yet. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, run supabase/schema.sql, then restart.
        </p>
      </Shell>
    );
  }

  const [postsRes, msgsRes] = await Promise.all([
    db().from("posts").select("id, slug, title, published, published_at, updated_at").order("updated_at", { ascending: false }),
    db().from("contact_messages").select("*").order("created_at", { ascending: false }).limit(500),
  ]);
  const posts = (postsRes.data ?? []) as Pick<Post, "id" | "slug" | "title" | "published" | "published_at" | "updated_at">[];
  const messages = (msgsRes.data ?? []) as ContactMessage[];
  const unread = messages.filter((m) => !m.read).length;
  const loadError = postsRes.error?.message ?? msgsRes.error?.message;

  return (
    <Shell>
      <Top />
      {loadError && <p className="admin__warn">Couldn’t load everything from Supabase: {loadError}. Did you run supabase/schema.sql?</p>}
      {saved && savedNotes[saved] && (
        <p className="admin__note" role="status">
          {savedNotes[saved]}
        </p>
      )}

      <nav className="admin__tabs" aria-label="Dashboard sections">
        <Link href={ADMIN_PATH} aria-current={tab === "posts" ? "page" : undefined}>
          Blog posts <span className="admin__count">{posts.length}</span>
        </Link>
        <Link href={`${ADMIN_PATH}?tab=messages`} aria-current={tab === "messages" ? "page" : undefined}>
          Messages {unread > 0 && <span className="admin__count admin__count--new">{unread} new</span>}
        </Link>
      </nav>

      {tab === "posts" ? (
        <section aria-label="Blog posts">
          <div className="admin__bar">
            <Link className="btn btn--green" href={`${ADMIN_PATH}/posts/new`}>
              Write a new post
            </Link>
          </div>
          {posts.length === 0 ? (
            <p className="admin__empty">No posts yet.</p>
          ) : (
            <ul className="admin__list">
              {posts.map((p) => (
                <li key={p.id} className="admin__row">
                  <div className="admin__rowmain">
                    <Link className="admin__rowtitle" href={`${ADMIN_PATH}/posts/${p.id}`}>
                      {p.title}
                    </Link>
                    <p className="admin__meta">
                      {p.published ? (
                        <>
                          <span className="tag tag--live">Published</span> {formatDate(p.published_at)} ·{" "}
                          <a href={`/blog/${p.slug}`} target="_blank" rel="noopener">
                            View on site
                          </a>
                        </>
                      ) : (
                        <span className="tag">Draft</span>
                      )}
                    </p>
                  </div>
                  <div className="admin__rowactions">
                    <Link className="btn btn--line btn--sm" href={`${ADMIN_PATH}/posts/${p.id}`}>
                      Edit
                    </Link>
                    <form action={deletePost.bind(null, p.id)}>
                      <ConfirmSubmit className="btn btn--danger btn--sm" question={`Delete “${p.title}”? This can’t be undone.`}>
                        Delete
                      </ConfirmSubmit>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section aria-label="Contact messages">
          {messages.length === 0 ? (
            <p className="admin__empty">No messages yet. Messages sent through the contact form appear here.</p>
          ) : (
            <ul className="admin__list">
              {messages.map((m) => (
                <li key={m.id} className={`msg${m.read ? "" : " msg--new"}`}>
                  <div className="msg__head">
                    <div>
                      <p className="msg__from">
                        {!m.read && <span className="tag tag--new">New</span>} <strong>{m.name}</strong>
                        {m.organization && <> · {m.organization}</>}
                      </p>
                      <p className="admin__meta">
                        <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.reason ?? "your message"}`)}`}>{m.email}</a>
                        {m.reason && <> · {m.reason}</>} · {formatDateTime(m.created_at)}
                      </p>
                    </div>
                    <div className="admin__rowactions">
                      <form action={setMessageRead.bind(null, m.id, !m.read)}>
                        <button className="btn btn--line btn--sm" type="submit">
                          {m.read ? "Mark unread" : "Mark read"}
                        </button>
                      </form>
                      <form action={deleteMessage.bind(null, m.id)}>
                        <ConfirmSubmit className="btn btn--danger btn--sm" question={`Delete the message from ${m.name}?`}>
                          Delete
                        </ConfirmSubmit>
                      </form>
                    </div>
                  </div>
                  <p className="msg__body">{m.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </Shell>
  );
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" }) + " ET";
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section className="admin__page">
      <div className="wrap">{children}</div>
    </section>
  );
}

function Top() {
  return (
    <div className="admin__top">
      <h1 className="admin__title">Dashboard</h1>
      <div className="admin__rowactions">
        <Link className="btn btn--line btn--sm" href={`${ADMIN_PATH}/reset`}>
          Change password
        </Link>
        <form action={logout}>
          <button className="btn btn--line btn--sm" type="submit">
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
