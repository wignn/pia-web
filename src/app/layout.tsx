import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SmoothScroll } from "@/components/SmoothScroll";
import {
  ORG_NAME,
  PRODUCT_FULL_NAME,
  PRODUCT_NAME,
  SITE_DOMAIN,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("orpia-theme");document.documentElement.dataset.theme=s==="light"?"light":"dark";}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${PRODUCT_FULL_NAME} | ${ORG_NAME}`,
    template: `%s | ${PRODUCT_NAME} by ${ORG_NAME}`,
  },
  description:
    "Developer SaaS platform and credential console for PIA Engine market data, historical OHLCV candles, news, macro series, and ticket-authenticated WebSocket streaming.",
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
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <SmoothScroll>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </SmoothScroll>
      </body>
    </html>
  );
}
