import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Channels, PageHead } from "@/components/Shared";

export const metadata: Metadata = {
  title: "Contact",
  description: "Invite Johnnie L. Watlington to speak at your church or event, request an interview, or ask about bulk orders.",
};

export default function ContactPage() {
  return (
    <>
      <PageHead
        title="Contact Johnnie"
        lede="Invite him to speak at your church or event, request an interview, or ask about ordering books for a group."
      />
      <section className="contact">
        <div className="wrap contact__grid">
          <ContactForm />
          <aside className="contact__aside" aria-labelledby="elsewhere">
            <h2 id="elsewhere" className="contact__aside-title">
              Elsewhere
            </h2>
            <p>For his essays, teaching and news, follow him here.</p>
            <Channels />
          </aside>
        </div>
      </section>
    </>
  );
}
