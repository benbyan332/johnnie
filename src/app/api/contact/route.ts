import { NextResponse } from "next/server";
import { db, supabaseConfigured } from "@/lib/supabase";

/**
 * Stores each contact-form message in Supabase (shown in the admin dashboard) and,
 * if Resend is set up, also emails it. The message counts as sent if either works.
 *
 * Supabase: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see src/lib/supabase.ts).
 * Email through Resend (https://resend.com):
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

  let saved = false;
  if (supabaseConfigured()) {
    const { error } = await db()
      .from("contact_messages")
      .insert({ name, email, organization: organization || null, reason: reason || null, message });
    if (error) console.error("Contact form: Supabase insert failed:", error.message);
    else saved = true;
  }

  const emailed = await sendEmail({ name, email, organization, reason, message });

  if (!saved && !emailed) {
    if (!supabaseConfigured() && !process.env.RESEND_API_KEY) {
      console.error("Contact form: neither Supabase nor Resend is configured.");
      return NextResponse.json(
        { error: "Messages can’t be sent from the site yet. Reach Johnnie on Facebook in the meantime." },
        { status: 503 },
      );
    }
    return NextResponse.json({ error: "Your message wasn’t sent. Try again in a moment." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

async function sendEmail(m: { name: string; email: string; organization: string; reason: string; message: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  // Lowercased: Resend's test sender rejects the account's own address if the case differs.
  const to = process.env.CONTACT_TO_EMAIL?.trim().toLowerCase();
  if (!apiKey || !to) return false;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? "Author website <onboarding@resend.dev>",
        to: [to],
        reply_to: m.email,
        subject: `${m.reason || "Message"} from ${m.name}`,
        text: [
          `Name: ${m.name}`,
          `Email: ${m.email}`,
          ...(m.organization ? [`Organization: ${m.organization}`] : []),
          `About: ${m.reason}`,
          "",
          m.message,
        ].join("\n"),
      }),
    });
    if (!res.ok) {
      console.error("Contact form: Resend returned", res.status, await res.text());
      return false;
    }
    return true;
  } catch (e) {
    console.error("Contact form: Resend request failed:", e);
    return false;
  }
}
