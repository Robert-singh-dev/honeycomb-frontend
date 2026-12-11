import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SectionRenderer from "@/components/SectionRenderer";
import { WordPressContent } from "@/components/wp-content";
import { WordPressErrorCard } from "@/components/wp-error";
import { preparePageSections } from "@/lib/prepare-sections";
import {
  extractPageSections,
  formatWordPressError,
  getAllPages,
  getPageByPath,
  getWordPressBaseUrl,
  isWordPressConfigured,
  stripHtml,
  yoastToMetadata,
  type WordPressPage,
} from "@/lib/wordpress";
import type { PageSection } from "@/types/sections";

function SetupGuide() {
  return (
    <section className="py-5">
      <div className="container">
        <div
          style={{
            borderRadius: "16px",
            border: "1px solid #d1d5db",
            padding: "32px",
            maxWidth: "760px",
          }}
        >
          <span
            style={{
              display: "inline-block",
              borderRadius: "999px",
              backgroundColor: "#fef3c7",
              color: "#92400e",
              padding: "4px 12px",
              fontSize: "0.75rem",
              fontWeight: 600,
              marginBottom: "12px",
            }}
          >
            WordPress URL not configured
          </span>
          <h1 style={{ marginBottom: "12px" }}>Honeycomb Headless Frontend</h1>
          <p style={{ margin: 0, color: "#4b5563" }}>
            Configure <code>WORDPRESS_API_URL</code> in <code>.env</code> or{" "}
            <code>.env.local</code> to render your WordPress ACF Flexible
            Content sections.
          </p>
        </div>
      </div>
    </section>
  );
}

export async function generateStaticParams(): Promise<
  Array<{ slug: string[] }>
> {
  const result: Array<{ slug: string[] }> = [{ slug: [] }];
  if (!isWordPressConfigured()) {
    return result;
  }

  try {
    const pages = await getAllPages();
    const seen = new Set<string>([""]);

    for (const page of pages) {
      let cleanPath = "";
      try {
        cleanPath = new URL(page.link).pathname.replace(/^\/+|\/+$/g, "");
      } catch {
        cleanPath = page.slug;
      }

      const lower = cleanPath.toLowerCase();
      if (
        !lower ||
        lower === "home" ||
        lower === "blog" ||
        lower === "portfolio" ||
        seen.has(lower)
      ) {
        continue;
      }
      seen.add(lower);
      result.push({ slug: cleanPath.split("/").filter(Boolean) });
    }
  } catch {
    // Fallback to home param if WP is unreachable at build time
  }

  return result;
}

export async function generateMetadata(
  props: PageProps<"/[[...slug]]">
): Promise<Metadata> {
  if (!isWordPressConfigured()) {
    return {};
  }

  const { slug } = await props.params;
  const segments = slug ?? [];

  try {
    const page = await getPageByPath(segments);
    if (!page) {
      return {};
    }
    return yoastToMetadata(
      page.yoast_head_json,
      stripHtml(page.title.rendered),
      stripHtml(page.excerpt.rendered) || undefined
    );
  } catch {
    return {};
  }
}

async function DynamicWordPressPageContent({
  params,
}: {
  params: PageProps<"/[[...slug]]">["params"];
}) {
  if (!isWordPressConfigured()) {
    return <SetupGuide />;
  }

  const { slug } = await params;
  const segments = slug ?? [];
  const isHomeRoute = segments.length === 0;
  const pathname = isHomeRoute ? "/" : `/${segments.join("/")}/`;

  let page: WordPressPage | null = null;
  let errorMessage: string | null = null;

  try {
    page = await getPageByPath(segments);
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

  if (!page) {
    if (isHomeRoute) {
      const wpUrl = getWordPressBaseUrl();
      return (
        <section className="py-5">
          <div className="container">
            <h1>No &ldquo;Home&rdquo; page found in WordPress</h1>
            <p className="mt-3">
              Publish a page with slug <code>home</code> in{" "}
              <code>{wpUrl}</code>, or browse the{" "}
              <Link href="/blog/">Honeycomb blog</Link>.
            </p>
          </div>
        </section>
      );
    }

    notFound();
  }

  const rawSections = extractPageSections(page.acf);
  let sections: PageSection[] = rawSections;

  try {
    sections = await preparePageSections(pathname, rawSections);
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

  const bodyHtml = page.content.rendered.trim();

  return (
    <>
      {sections.length > 0 && <SectionRenderer sections={sections} />}

      {bodyHtml && (
        <section className="py-5">
          <div className="container">
            <WordPressContent html={bodyHtml} />
          </div>
        </section>
      )}

      {sections.length === 0 && !bodyHtml && (
        <section className="py-5">
          <div className="container">
            <h1
              className="mb-4"
              dangerouslySetInnerHTML={{ __html: page.title.rendered }}
            />
            <WordPressContent
              html=""
              emptyFallback="This WordPress page has no ACF flexible sections or block content yet."
            />
          </div>
        </section>
      )}
    </>
  );
}

export default function DynamicWordPressPage(
  props: PageProps<"/[[...slug]]">
) {
  return (
    <Suspense fallback={<div style={{ minHeight: "40vh" }} />}>
      <DynamicWordPressPageContent params={props.params} />
    </Suspense>
  );
}
