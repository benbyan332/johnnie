"use client";

import { useState } from "react";

const reasons = ["Speaking at a church or event", "Interview or podcast", "Bulk book order", "Something else"];

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Your message wasn’t sent. Try again in a moment.");
      form.reset();
      setStatus({ kind: "sent" });
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Your message wasn’t sent." });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="form__done" role="status">
        <h2>Message sent</h2>
        <p>Thank you. Johnnie or his team will reply by email.</p>
        <button type="button" className="btn btn--line" onClick={() => setStatus({ kind: "idle" })}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate={false}>
      <div className="form__row">
        <label>
          <span>Your name</span>
          <input name="name" required autoComplete="name" maxLength={120} />
        </label>
        <label>
          <span>Email</span>
          <input name="email" type="email" required autoComplete="email" maxLength={200} />
        </label>
      </div>
      <label>
        <span>Church or organization (optional)</span>
        <input name="organization" autoComplete="organization" maxLength={200} />
      </label>
      <fieldset>
        <legend>What is this about?</legend>
        <div className="form__choices">
          {reasons.map((r, i) => (
            <label key={r} className="choice">
              <input type="radio" name="reason" value={r} defaultChecked={i === 0} />
              <span>{r}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        <span>Message</span>
        <textarea name="message" rows={6} required maxLength={5000} placeholder="Dates, location and anything else that helps." />
      </label>
      {/* Hidden from people; bots that fill it are ignored. */}
      <input className="form__trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="form__actions">
        <button className="btn btn--green" type="submit" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : "Send message"}
        </button>
        {status.kind === "error" && (
          <p className="form__error" role="alert">
            {status.message}
          </p>
        )}
      </div>
    </form>
  );
}
