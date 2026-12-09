"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import type { Post } from "@/lib/posts";
import { changePassword, login, requestReset, savePost } from "./actions";

function Submit({ children, pending: pendingLabel, className = "btn btn--green" }: { children: string; pending: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" disabled={pending}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function LoginForm({ resetTo }: { resetTo: string | null }) {
  const [state, action] = useActionState(login, undefined);
  return (
    <div className="admin__login">
      <form className="form" action={action}>
        <h1 className="admin__title">Dashboard</h1>
        <label>
          <span>Password</span>
          <input name="password" type="password" required autoComplete="current-password" autoFocus />
        </label>
        <div className="form__actions">
          <Submit pending="Checking…">Sign in</Submit>
          {state?.error && (
            <p className="form__error" role="alert">
              {state.error}
            </p>
          )}
        </div>
      </form>
      {resetTo && <ForgotPassword resetTo={resetTo} />}
    </div>
  );
}

function ForgotPassword({ resetTo }: { resetTo: string }) {
  const [state, action] = useActionState(requestReset, undefined);
  return (
    <details className="admin__forgot">
      <summary>Forgot your password?</summary>
      {state?.sent ? (
        <p className="admin__note" role="status">
          {state.sent}
        </p>
      ) : (
        <form className="form" action={action}>
          <p>We’ll email a link to {resetTo} so you can choose a new password.</p>
          <div className="form__actions">
            <Submit pending="Sending…" className="btn btn--line">
              Email me a reset link
            </Submit>
            {state?.error && (
              <p className="form__error" role="alert">
                {state.error}
              </p>
            )}
          </div>
        </form>
      )}
    </details>
  );
}

/** New password form: from an emailed reset link (token) or while signed in. */
export function NewPasswordForm({ token, minLength }: { token?: string; minLength: number }) {
  const [state, action] = useActionState(changePassword, undefined);
  return (
    <form className="form admin__login" action={action}>
      {token && <input type="hidden" name="token" value={token} />}
      <label>
        <span>New password (at least {minLength} characters)</span>
        <input name="password" type="password" required minLength={minLength} maxLength={200} autoComplete="new-password" autoFocus />
      </label>
      <label>
        <span>Type it again</span>
        <input name="confirm" type="password" required minLength={minLength} maxLength={200} autoComplete="new-password" />
      </label>
      <div className="form__actions">
        <Submit pending="Saving…">Save new password</Submit>
        {state?.error && (
          <p className="form__error" role="alert">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}

export function PostEditor({ post }: { post?: Post }) {
  const [state, action] = useActionState(savePost, undefined);
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [slug, setSlug] = useState(post?.slug ?? "");

  return (
    <form className="form editor" action={action}>
      {post && <input type="hidden" name="id" value={post.id} />}
      <label>
        <span>Title</span>
        <input
          name="title"
          required
          maxLength={200}
          defaultValue={post?.title}
          onChange={(e) => {
            if (!slugTouched)
              setSlug(
                e.target.value
                  .toLowerCase()
                  .replace(/['’]/g, "")
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-+|-+$/g, ""),
              );
          }}
        />
      </label>
      <label>
        <span>Web address: /blog/…</span>
        <input
          name="slug"
          maxLength={120}
          value={slug}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
          placeholder="made-from-the-title"
        />
      </label>
      <label>
        <span>Short summary (optional; shown on the blog page and in link previews)</span>
        <textarea name="excerpt" rows={2} maxLength={400} defaultValue={post?.excerpt} className="editor__short" />
      </label>
      <label>
        <span>Post</span>
        <textarea name="body" rows={20} required defaultValue={post?.body} className="editor__body" />
      </label>
      <details className="editor__help">
        <summary>Formatting help</summary>
        <ul>
          <li>Leave a blank line between paragraphs.</li>
          <li>
            <code>## A heading</code> starts a section. <code>### Smaller heading</code> for a sub-section.
          </li>
          <li>
            <code>&gt; A verse or quote</code> makes a block quote.
          </li>
          <li>
            <code>- item</code> on each line makes a bulleted list.
          </li>
          <li>
            <code>**bold**</code>, <code>*italic*</code>, <code>[link text](https://example.com)</code>
          </li>
        </ul>
      </details>

      <fieldset className="editor__cover">
        <legend>Cover image (optional)</legend>
        {post?.cover_url && (
          <div className="editor__current">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.cover_url} alt="Current cover" />
            <label className="editor__check">
              <input type="checkbox" name="remove_cover" /> Remove this image
            </label>
          </div>
        )}
        <input type="hidden" name="cover_url" value={post?.cover_url ?? ""} />
        <label>
          <span>{post?.cover_url ? "Replace with a new image" : "Upload an image"} (JPG or PNG, under 4 MB)</span>
          <input name="cover_file" type="file" accept="image/*" />
        </label>
      </fieldset>

      <label className="editor__check editor__publish">
        <input type="checkbox" name="published" defaultChecked={post ? post.published : true} />
        Published (visible on the website). Untick to keep it as a draft.
      </label>

      <div className="form__actions">
        <Submit pending="Saving…">Save post</Submit>
        {state?.error && (
          <p className="form__error" role="alert">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}

/** A submit button that asks before doing something that can't be undone. */
export function ConfirmSubmit({ children, question, className }: { children: string; question: string; className?: string }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(question)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
