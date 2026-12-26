import type { Metadata } from "next";
import { IBM_Plex_Mono, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  ORG_NAME,
  PRODUCT_FULL_NAME,
  PRODUCT_NAME,
  SITE_DOMAIN,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-serif",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("orpia-theme");document.documentElement.dataset.theme=s==="dark"?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${PRODUCT_FULL_NAME} | ${ORG_NAME}`,
    template: `%s | ${PRODUCT_NAME} by ${ORG_NAME}`,
  },
  description:
    "Developer SaaS platform and API console for PIA Engine market data, historical OHLCV candles, news, macro series, and ticket-authenticated WebSocket streaming.",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: `${PRODUCT_NAME} by ${ORG_NAME}`,
    title: `${PRODUCT_FULL_NAME} | ${SITE_DOMAIN}`,
    description:
      "Manage scoped API keys, monitor daily usage quotas, and stream multi-asset market data through official TypeScript, Python, and Rust SDKs.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${PRODUCT_FULL_NAME} | ${SITE_DOMAIN}`,
    description:
      "Manage scoped API keys, monitor daily usage quotas, and stream multi-asset market data through PIA Engine.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
