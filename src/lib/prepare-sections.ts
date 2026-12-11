import type { BlogCardDto } from "@/app/api/blog/route";
import type {
  BlogsSectionHydrated,
  FeaturedBlogDto,
} from "@/components/sections/BlogsSection";
import { hydrateUnexposedSections } from "@/lib/honeycomb-hydrate";
import {
  enrichSectionsMedia,
  getCategories,
  getFeaturedImage,
  getPostCategories,
  getPostsPaginated,
  stripHtml,
} from "@/lib/wordpress";
import type { PageSection } from "@/types/sections";

const THUMB_CLASSES = [
  "neW_hc_blog_thumb_peach",
  "neW_hc_blog_thumb_purple",
  "neW_hc_blog_thumb_sage",
];

function formatDateGB(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d);
}

function trimWords(text: string, maxWords = 30): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(" ");
  return `${words.slice(0, maxWords).join(" ")} ...`;
}

export async function loadInitialBlogsData(): Promise<BlogsSectionHydrated> {
  const [featuredRes, categories] = await Promise.all([
    getPostsPaginated({ page: 1, perPage: 1, order: "desc" }),
    getCategories(),
  ]);

  const rawFeatured = featuredRes.posts[0] ?? null;
  let featuredPost: FeaturedBlogDto | null = null;
  if (rawFeatured) {
    const cats = getPostCategories(rawFeatured);
    const featImg = getFeaturedImage(rawFeatured, "large");
    const rawText = stripHtml(
      rawFeatured.excerpt.rendered || rawFeatured.content.rendered
    );
    const words = stripHtml(rawFeatured.content.rendered)
      .split(/\s+/)
      .filter(Boolean).length;

    featuredPost = {
      id: rawFeatured.id,
      slug: rawFeatured.slug,
      title: stripHtml(rawFeatured.title.rendered),
      excerpt: trimWords(rawText, 30),
      dateFormatted: formatDateGB(rawFeatured.date),
      readingTime: `${Math.max(1, Math.ceil(words / 200))} min read`,
      categoryName: cats[0]?.name || "Uncategorized",
      imageUrl: featImg?.url || null,
      imageAlt: featImg?.alt || stripHtml(rawFeatured.title.rendered),
      imageWidth: featImg?.width,
      imageHeight: featImg?.height,
    };
  }

  const gridRes = await getPostsPaginated({
    page: 1,
    perPage: 12,
    order: "desc",
    exclude: rawFeatured ? [rawFeatured.id] : undefined,
  });

  const initialPosts: BlogCardDto[] = gridRes.posts.map((post) => {
    const cats = getPostCategories(post);
    const featImg = getFeaturedImage(post, "large");
    return {
      id: post.id,
      slug: post.slug,
      title: stripHtml(post.title.rendered),
      dateFormatted: formatDateGB(post.date),
      isoDate: post.date.slice(0, 10),
      categoryName: cats[0]?.name || "Uncategorized",
      categorySlug: cats[0]?.slug || "",
      imageUrl: featImg?.url || null,
      imageAlt: featImg?.alt || stripHtml(post.title.rendered),
      imageWidth: featImg?.width,
      imageHeight: featImg?.height,
      thumbVariantClass: THUMB_CLASSES[Math.abs(post.id) % 3],
    };
  });

  const totalCount = gridRes.total;
  return {
    featuredPost,
    initialPosts,
    initialTotal: totalCount,
    initialTotalPages: gridRes.totalPages,
    initialCountText: `Showing ${Math.min(12, totalCount)} of ${totalCount} articles`,
    categories: categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
    })),
  };
}

export async function preparePageSections(
  pathname: string,
  rawSections: PageSection[]
): Promise<PageSection[]> {
  if (rawSections.length === 0) return [];

  const withMedia = await enrichSectionsMedia(rawSections);
  const withHydrated = await hydrateUnexposedSections(pathname, withMedia);

  const hasBlogs = withHydrated.some((s) => s.acf_fc_layout === "blogs");
  if (!hasBlogs) {
    return withHydrated;
  }

  const blogsData = await loadInitialBlogsData();
  return withHydrated.map((s) =>
    s.acf_fc_layout === "blogs" ? { ...s, _hydrated: blogsData } : s
  );
}
