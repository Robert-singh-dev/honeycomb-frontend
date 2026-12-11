import type { Metadata } from "next";
import { Suspense } from "react";
import SectionRenderer from "@/components/SectionRenderer";
import BlogsSection from "@/components/sections/BlogsSection";
import { WordPressErrorCard } from "@/components/wp-error";
import { loadInitialBlogsData, preparePageSections } from "@/lib/prepare-sections";
import {
  extractPageSections,
  formatWordPressError,
  getPageByPath,
  isWordPressConfigured,
  stripHtml,
  yoastToMetadata,
  type WordPressPage,
} from "@/lib/wordpress";
import type { PageSection } from "@/types/sections";

export async function generateMetadata(): Promise<Metadata> {
  if (!isWordPressConfigured()) {
    return { title: "Blog | Honeycomb" };
  }

  try {
    const page = await getPageByPath(["blog"]);
    if (!page) {
      return { title: "Blog | Honeycomb" };
    }
    return yoastToMetadata(
      page.yoast_head_json,
      stripHtml(page.title.rendered) || "Blog",
      stripHtml(page.excerpt.rendered) || undefined
    );
  } catch {
    return { title: "Blog | Honeycomb" };
  }
}

async function BlogArchiveContent() {
  if (!isWordPressConfigured()) {
    return (
      <section className="py-5">
        <div className="container">
          <WordPressErrorCard message="WORDPRESS_API_URL is not configured." />
        </div>
      </section>
    );
  }

  let page: WordPressPage | null = null;
  let errorMessage: string | null = null;

  try {
    page = await getPageByPath(["blog"]);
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

  if (page) {
    const rawSections = extractPageSections(page.acf);
    let sections: PageSection[] = rawSections;

    try {
      sections = await preparePageSections("/blog/", rawSections);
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

    if (sections.length > 0) {
      return <SectionRenderer sections={sections} />;
    }
  }

  let fallbackHydrated = null;
  try {
    fallbackHydrated = await loadInitialBlogsData();
  } catch (error) {
    errorMessage = formatWordPressError(error);
  }

  if (errorMessage || !fallbackHydrated) {
    return (
      <section className="py-5">
        <div className="container">
          <WordPressErrorCard
            message={errorMessage || "Unable to load blog posts from WordPress."}
          />
        </div>
      </section>
    );
  }

  return (
    <BlogsSection
      acf_fc_layout="blogs"
      _hydrated={fallbackHydrated}
    />
  );
}

export default function BlogArchivePage() {
  return (
    <Suspense
      fallback={
        <section className="py-5">
          <div className="container">
            <div style={{ padding: "32px 0", opacity: 0.65 }}>
              Loading Honeycomb blog articles...
            </div>
          </div>
        </section>
      }
    >
      <BlogArchiveContent />
    </Suspense>
  );
}
