import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { AccountProvider } from "@/lib/account";
import AccountBar from "@/components/AccountBar";
import FooterSponsor from "@/components/FooterSponsor";
import SwRegister from "@/components/SwRegister";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, siteJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  other: { copyright: "© 2026 On Old Ground. All rights reserved." },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: "summary",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#24272c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div
          hidden
          aria-hidden="true"
          dangerouslySetInnerHTML={{
            __html:
              "<!-- © 2026 On Old Ground. All rights reserved. Original research dossiers, text, and site code are the property of On Old Ground. Unauthorized reproduction or republication is prohibited. -->",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd()) }}
        />
        <AccountProvider>
          <header className="site-header">
            <div className="wrap">
              <Link className="wordmark" href="/">On Old Ground</Link>
              <nav className="site-nav">
                <Link href="/catalog">Catalog</Link>
                <Link href="/desk">Research Desk</Link>
                <Link href="/hunts">Hunts</Link>
                <Link href="/tours">Routes</Link>
                <Link href="/maps">Maps</Link>
                <Link href="/near">Near Here</Link>
              </nav>
              <AccountBar />
            </div>
          </header>
          <main>{children}</main>
          <footer className="site-footer">
            <div className="wrap">
              <strong>On Old Ground</strong>
              <p>
                A research site with a game. Every entry is published research — the record, with its
                gaps printed. Blank locator fields are blank in the source record; nothing here is
                invented to fill them.
              </p>
              <FooterSponsor />
              <p>
                <Link href="/hubs">Connection hubs</Link> — the events, routes, place
                clusters, and people that bind the catalog together.
              </p>
              <p className="small">© 2026 On Old Ground. All rights reserved.</p>
            </div>
          </footer>
        </AccountProvider>
        <SwRegister />
      </body>
    </html>
  );
}
