import type { Metadata, Viewport } from "next";
import { Libre_Caslon_Display, Libre_Caslon_Text } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Masthead } from "@/components/Masthead";
import { SubscribeProvider } from "@/components/Subscribe";
import "./globals.css";
import "./pages.css";

const display = Libre_Caslon_Display({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });
const text = Libre_Caslon_Text({
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-text",
  display: "swap",
});

const description =
  "Johnnie L. Watlington, MBA: author of Wisdom of God’s Economy and Blood on Your Hands. Biblical truth for the pulpit and the pocketbook.";

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to the live domain so share previews resolve correctly.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Johnnie L. Watlington | Author", template: "%s | Johnnie L. Watlington" },
  description,
  openGraph: {
    title: "Johnnie L. Watlington, Author",
    description,
    images: ["/img/wisdom-front.jpg"],
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0F2C22" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions (e.g. QuillBot's data-qb-installed)
    // inject attributes on <html>/<body> before React hydrates. This only silences
    // attribute mismatches on these two elements, not on the rest of the tree.
    <html lang="en" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <SubscribeProvider>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <Masthead />
          <main id="main">{children}</main>
          <Footer />
        </SubscribeProvider>
      </body>
    </html>
  );
}
