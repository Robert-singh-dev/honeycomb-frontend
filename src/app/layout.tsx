import type { Metadata } from "next";
import {
  Funnel_Display,
  Funnel_Sans,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CurrentYear } from "@/components/CurrentYear";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const funnelDisplay = Funnel_Display({
  variable: "--font-funnel-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const funnelSans = Funnel_Sans({
  variable: "--font-funnel-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
  ),
  title: {
    default: "Honeycomb | Marketing Communication & Creative Design Agency",
    template: "%s",
  },
  description:
    "Honeycomb Creative Support is a Bengaluru-based marketing communication agency offering branding services, creative retainers, UI/UX design, web development, digital growth, and corporate films.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${funnelDisplay.variable} ${funnelSans.variable} ${plusJakartaSans.variable}`}
    >
      <body>
        <div id="page" className="site">
          <a className="skip-link screen-reader-text" href="#primary">
            Skip to content
          </a>
          <div className="hc" id="home">
            <Suspense fallback={<div style={{ height: 120 }} />}>
              <SiteHeader />
            </Suspense>
            <Suspense fallback={null}>
              <Breadcrumbs />
            </Suspense>
            <main id="primary" className="site-main acf-flex-builder-page-template">
              {children}
            </main>
            <SiteFooter
              yearSlot={
                <Suspense fallback="2026">
                  <CurrentYear />
                </Suspense>
              }
            />
          </div>
        </div>
      </body>
    </html>
  );
}
