import type { Metadata } from "next";
import font from "next/font/local";
import { site } from "@/data/site-config";
import "./globals.css";
import "./sections.css";
import "./projects.css";
import "./contact.css";
import "./motion.css";
import "./chat.css";
const space = font({
  src: "./fonts/space-grotesk.woff2",
  weight: "500 700",
  variable: "--space",
});
const mono = font({
  src: "./fonts/jetbrains-mono.woff2",
  weight: "800",
  variable: "--mono",
});
const title = site.name + " — " + site.role;
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description: site.summary,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: site.url,
    title,
    description: site.summary,
    images: ["/share.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: site.summary,
    images: ["/share.webp"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={space.variable + " " + mono.variable}>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: site.name,
              url: site.url,
              email: site.email,
              jobTitle: site.role,
              sameAs: Object.values(site.socials),
              knowsAbout: site.stack,
            }),
          }}
        />
      </body>
    </html>
  );
}
