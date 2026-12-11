import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  SingleBlogView,
  type RelatedArticleCard,
} from "@/components/SingleBlogView";
import { WordPressErrorCard } from "@/components/wp-error";
import { processArticleHeadings } from "@/lib/article-toc";
import {
  hydratePortfolioArchive,
  hydrateSinglePostExtras,
  type PortfolioHydrated,
  type SinglePostExtras,
} from "@/lib/honeycomb-hydrate";
import {
  decodeHtmlEntities,
  formatWordPressError,
  getFeaturedImage,
  getPortfolioItemBySlug,
  getPortfolioItems,
  isWordPressConfigured,
  stripHtml,
  yoastToMetadata,
  type WordPressPortfolioItem,
} from "@/lib/wordpress";

function formatPortfolioDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function countWordsFromHtml(html: string): number {
  const plain = stripHtml(html);
  if (!plain) return 0;
  return plain.split(/\s+/).filter(Boolean).length;
}

export async function generateStaticParams(): Promise<
  Array<{ slug: string }>
> {
  if (!isWordPressConfigured()) {
    return [{ slug: "indelox" }];
  }

  try {
    const items = await getPortfolioItems();
    const slugs = items.map((item) => ({ slug: item.slug })).filter((x) => Boolean(x.slug));
    if (slugs.length > 0) {
      return slugs;
    }
  } catch {
    // Non-fatal fallback param for build validation
  }

  return [{ slug: "indelox" }];
}

export async function generateMetadata(
  props: PageProps<"/portfolio/[slug]">
): Promise<Metadata> {
  if (!isWordPressConfigured()) {
    return {};
  }

  const { slug } = await props.params;
  try {
    const item = await getPortfolioItemBySlug(slug);
    if (!item) {
      return {};
    }
    return yoastToMetadata(
      item.yoast_head_json,
      stripHtml(item.title.rendered),
      stripHtml(item.excerpt.rendered) || undefined
    );
  } catch {
    return {};
  }
}

async function SinglePortfolioContent({
  params,
}: {
  params: PageProps<"/portfolio/[slug]">["params"];
}) {
  if (!isWordPressConfigured()) {
    return (
      <section className="py-5">
        <div className="container">
          <WordPressErrorCard message="WORDPRESS_API_URL is not configured." />
        </div>
      </section>
    );
  }

  const { slug } = await params;

  let item: WordPressPortfolioItem | null = null;
  let errorMessage: string | null = null;

  try {
    item = await getPortfolioItemBySlug(slug);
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

  if (!item) {
    notFound();
  }

  let extras: SinglePostExtras = {
    leadHtml: "",
    summaryTitle: "TL;DR \u2014 Quick Summary",
    summaryHtml: "",
    faqTitle: "Frequently asked questions",
    faqs: [],
    ctaTitle: "Get help with our services",
    ctaTextHtml: "",
    ctaButtonText: "Get Started",
    ctaButtonUrl: "#contact",
  };
  let allPortfolioItems: WordPressPortfolioItem[] = [];
  let portfolioArchive: PortfolioHydrated | null = null;

  try {
    const [fetchedExtras, items, archive] = await Promise.all([
      hydrateSinglePostExtras(item.slug, "/portfolio"),
      getPortfolioItems(),
      hydratePortfolioArchive(),
    ]);
    extras = fetchedExtras;
    allPortfolioItems = items;
    portfolioArchive = archive;
  } catch {
    // Render base content cleanly if hydration/related fetch fails
  }

  const title = stripHtml(item.title.rendered);
  const thumbBySlug = new Map<string, string>();
  if (portfolioArchive) {
    for (const card of [
      ...portfolioArchive.mainCards,
      ...portfolioArchive.webItems,
      ...portfolioArchive.galleryItems,
    ]) {
      if ("imageUrl" in card && card.imageUrl && card.href) {
        const cleanSeg = card.href.replace(/^\/+|\/+$/g, "").split("/").pop();
        if (cleanSeg) {
          thumbBySlug.set(cleanSeg, card.imageUrl);
        }
      }
    }
  }

  const featuredImage = getFeaturedImage(item);
  const resolvedFeaturedImageUrl =
    featuredImage?.url || thumbBySlug.get(item.slug) || null;
  const rawCategoryName = item._embedded?.["wp:term"]?.[0]?.[0]?.name || null;
  const primaryCategory = rawCategoryName
    ? decodeHtmlEntities(rawCategoryName)
    : null;
  const authorName = item._embedded?.author?.[0]?.name || "Honeycomb";
  const wordCount = countWordsFromHtml(item.content.rendered);
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const { processedContentHtml, toc } = processArticleHeadings(
    item.content.rendered,
    extras
  );

  const siteBase =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";
  const canonicalUrl = `${siteBase}/portfolio/${item.slug}/`;

  const relatedItems: RelatedArticleCard[] = allPortfolioItems
    .filter((entry) => entry.id !== item.id)
    .slice(0, 3)
    .map((rel) => {
      const relImg = getFeaturedImage(rel);
      const rawRelCat = rel._embedded?.["wp:term"]?.[0]?.[0]?.name || null;
      const relCat = rawRelCat ? decodeHtmlEntities(rawRelCat) : null;
      return {
        id: rel.id,
        slug: rel.slug,
        title: stripHtml(rel.title.rendered),
        dateFormatted: formatPortfolioDate(rel.date),
        categoryName: relCat,
        imageUrl: relImg?.url || thumbBySlug.get(rel.slug) || null,
      };
    });

  return (
    <SingleBlogView
      title={title}
      canonicalUrl={canonicalUrl}
      dateFormatted={formatPortfolioDate(item.date)}
      readingTimeMinutes={readingTimeMinutes}
      categoryName={primaryCategory}
      featuredImageUrl={resolvedFeaturedImageUrl}
      featuredImageAlt={featuredImage?.alt || title}
      authorName={authorName}
      processedContentHtml={processedContentHtml}
      toc={toc}
      extras={extras}
      relatedPosts={relatedItems}
      viewAllHref="/portfolio/"
      relatedItemBasePath="/portfolio"
    />
  );
}

export default function SinglePortfolioPage(
  props: PageProps<"/portfolio/[slug]">
) {
  return (
    <Suspense fallback={<div style={{ minHeight: "40vh" }} />}>
      <SinglePortfolioContent params={props.params} />
    </Suspense>
  );
}
