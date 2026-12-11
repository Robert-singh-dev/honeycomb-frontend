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
  hydrateSinglePostExtras,
  type SinglePostExtras,
} from "@/lib/honeycomb-hydrate";
import {
  formatWordPressError,
  getFeaturedImage,
  getPostAuthor,
  getPostBySlug,
  getPostCategories,
  getPostsPaginated,
  isWordPressConfigured,
  stripHtml,
  yoastToMetadata,
  type WordPressPost,
} from "@/lib/wordpress";

function formatArticleDate(isoDate: string): string {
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
    return [{ slug: "get-cited-in-ai-overviews-chatgpt-perplexity" }];
  }

  try {
    const res = await getPostsPaginated({ page: 1, perPage: 24, order: "desc" });
    const slugs = res.posts.map((p) => ({ slug: p.slug })).filter((x) => Boolean(x.slug));
    if (slugs.length > 0) {
      return slugs;
    }
  } catch {
    // Non-fatal fallback param for build validation
  }

  return [{ slug: "get-cited-in-ai-overviews-chatgpt-perplexity" }];
}

export async function generateMetadata(
  props: PageProps<"/blog/[slug]">
): Promise<Metadata> {
  if (!isWordPressConfigured()) {
    return {};
  }

  const { slug } = await props.params;
  try {
    const post = await getPostBySlug(slug);
    if (!post) {
      return {};
    }
    return yoastToMetadata(
      post.yoast_head_json,
      stripHtml(post.title.rendered),
      stripHtml(post.excerpt.rendered) || undefined
    );
  } catch {
    return {};
  }
}

async function SingleBlogPostContent({
  params,
}: {
  params: PageProps<"/blog/[slug]">["params"];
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

  let post: WordPressPost | null = null;
  let errorMessage: string | null = null;

  try {
    post = await getPostBySlug(slug);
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

  if (!post) {
    notFound();
  }

  const categories = getPostCategories(post);
  const categoryIds = categories.map((c) => c.id);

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
  let relatedPostsRaw: WordPressPost[] = [];

  try {
    const [fetchedExtras, relatedRes] = await Promise.all([
      hydrateSinglePostExtras(post.slug, "/blog"),
      getPostsPaginated({
        page: 1,
        perPage: 3,
        order: "desc",
        exclude: [post.id],
        categories: categoryIds.length > 0 ? categoryIds : undefined,
      }),
    ]);
    extras = fetchedExtras;
    relatedPostsRaw = relatedRes.posts;

    if (relatedPostsRaw.length === 0 && categoryIds.length > 0) {
      const fallbackRes = await getPostsPaginated({
        page: 1,
        perPage: 3,
        order: "desc",
        exclude: [post.id],
      });
      relatedPostsRaw = fallbackRes.posts;
    }
  } catch {
    // Non-fatal fallback: post body still renders without extras/related items
  }

  const title = stripHtml(post.title.rendered);
  const featuredImage = getFeaturedImage(post);
  const author = getPostAuthor(post);
  const wordCount = countWordsFromHtml(post.content.rendered);
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const { processedContentHtml, toc } = processArticleHeadings(
    post.content.rendered,
    extras
  );

  const siteBase =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "http://localhost:3000";
  const canonicalUrl = `${siteBase}/blog/${post.slug}/`;

  const relatedPosts: RelatedArticleCard[] = relatedPostsRaw.map((rel) => {
    const relCats = getPostCategories(rel);
    const relImg = getFeaturedImage(rel);
    return {
      id: rel.id,
      slug: rel.slug,
      title: stripHtml(rel.title.rendered),
      dateFormatted: formatArticleDate(rel.date),
      categoryName: relCats[0]?.name || null,
      imageUrl: relImg?.url || null,
    };
  });

  return (
    <SingleBlogView
      title={title}
      canonicalUrl={canonicalUrl}
      dateFormatted={formatArticleDate(post.date)}
      readingTimeMinutes={readingTimeMinutes}
      categoryName={categories[0]?.name || null}
      featuredImageUrl={featuredImage?.url || null}
      featuredImageAlt={featuredImage?.alt || title}
      authorName={author?.name || "Honeycomb"}
      processedContentHtml={processedContentHtml}
      toc={toc}
      extras={extras}
      relatedPosts={relatedPosts}
      viewAllHref="/blog/"
      relatedItemBasePath="/blog"
    />
  );
}

export default function SingleBlogPostPage(
  props: PageProps<"/blog/[slug]">
) {
  return (
    <Suspense fallback={<div style={{ minHeight: "40vh" }} />}>
      <SingleBlogPostContent params={props.params} />
    </Suspense>
  );
}
