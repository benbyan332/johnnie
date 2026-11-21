import { NextResponse } from "next/server";

/**
 * Sends contact-form messages by email through Resend (https://resend.com).
 * Required environment variables:
 *   RESEND_API_KEY    – API key from Resend
 *   CONTACT_TO_EMAIL  – where messages are delivered (Johnnie's inbox)
 * Optional:
 *   CONTACT_FROM_EMAIL – a sender on a domain verified in Resend (defaults to Resend's test sender)
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "The form couldn’t be read. Reload the page and try again." }, { status: 400 });
  }

  const field = (k: string, max: number) => String(body[k] ?? "").trim().slice(0, max);
  const name = field("name", 120);
  const email = field("email", 200);
  const organization = field("organization", 200);
  const reason = field("reason", 80);
  const message = field("message", 5000);

  // Honeypot: real visitors never see this field.
  if (field("website", 200)) return NextResponse.json({ ok: true });

  if (!name || !message) return NextResponse.json({ error: "Add your name and a message." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ error: "Enter an email address Johnnie can reply to." }, { status: 400 });

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_TO_EMAIL is not set.");
    return NextResponse.json(
      { error: "Messages can’t be sent from the site yet. Reach Johnnie on Facebook in the meantime." },
      { status: 503 },
    );
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL ?? "Author website <onboarding@resend.dev>",
      to: [to],
      reply_to: email,
      subject: `${reason || "Message"} from ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        ...(organization ? [`Organization: ${organization}`] : []),
        `About: ${reason}`,
        "",
        message,
      ].join("\n"),
    }),
  });

  if (!res.ok) {
    console.error("Contact form: Resend returned", res.status, await res.text());
    return NextResponse.json({ error: "Your message wasn’t sent. Try again in a moment." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
