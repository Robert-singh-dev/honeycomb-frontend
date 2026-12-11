import type { Metadata } from "next";
import { Suspense } from "react";
import OurWorkBannerSection from "@/components/sections/OurWorkBannerSection";
import PortfolioSection from "@/components/sections/PortfolioSection";
import { WordPressErrorCard } from "@/components/wp-error";
import {
  hydratePortfolioArchive,
  type PortfolioHydrated,
} from "@/lib/honeycomb-hydrate";
import { formatWordPressError, isWordPressConfigured } from "@/lib/wordpress";

export const metadata: Metadata = {
  title: "Portfolio | Honeycomb",
  description:
    "Explore Honeycomb's portfolio across branding, graphic design, websites, digital growth, and corporate films.",
};

async function PortfolioArchiveContent() {
  if (!isWordPressConfigured()) {
    return (
      <section className="py-5">
        <div className="container">
          <WordPressErrorCard message="WORDPRESS_API_URL is not configured." />
        </div>
      </section>
    );
  }

  let hydrated: PortfolioHydrated | null = null;
  let errorMessage: string | null = null;

  try {
    hydrated = await hydratePortfolioArchive();
  } catch (error) {
    errorMessage = formatWordPressError(error);
  }

  if (errorMessage) {
    return (
      <section className="py-5">
        <div className="container">
          <WordPressErrorCard message={errorMessage} />
        </div>
      </section>
    );
  }

  return (
    <>
      <OurWorkBannerSection
        acf_fc_layout="our_work_banner"
        eyebrow="Portfolio"
        heading_prefix="Work that makes people stop, think, and"
        heading_accent="choose you."
      />
      <PortfolioSection
        acf_fc_layout="portfolio"
        _hydrated={hydrated}
      />
    </>
  );
}

export default function PortfolioArchivePage() {
  return (
    <Suspense
      fallback={
        <section className="py-5">
          <div className="container">
            <div style={{ padding: "32px 0", opacity: 0.65 }}>
              Loading Honeycomb portfolio...
            </div>
          </div>
        </section>
      }
    >
      <PortfolioArchiveContent />
    </Suspense>
  );
}
