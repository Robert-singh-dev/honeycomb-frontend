import type { NextRequest } from "next/server";
import {
  getCategories,
  getFeaturedImage,
  getPostCategories,
  getPostsPaginated,
  stripHtml,
} from "@/lib/wordpress";

export interface BlogCardDto {
  id: number;
  slug: string;
  title: string;
  dateFormatted: string;
  isoDate: string;
  categoryName: string;
  categorySlug: string;
  imageUrl: string | null;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
  thumbVariantClass: string;
}

function formatDayMonthYear(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

const THUMB_CLASSES = [
  "neW_hc_blog_thumb_peach",
  "neW_hc_blog_thumb_purple",
  "neW_hc_blog_thumb_sage",
];

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1);
  const categorySlug = params.get("category")?.trim() || "all";
  const search = params.get("search")?.trim() || "";
  const sort = params.get("sort") === "oldest" ? "asc" : "desc";
  const excludeId = Number.parseInt(params.get("exclude") || "0", 10);

  let categoryIds: number[] | undefined;
  if (categorySlug !== "all" && categorySlug !== "") {
    const categories = await getCategories();
    const matched = categories.find((c) => c.slug === categorySlug);
    if (!matched) {
      return Response.json({
        posts: [],
        total: 0,
        totalPages: 0,
        page: 1,
        countText: "Showing 0 of 0 articles",
      });
    }
    categoryIds = [matched.id];
  }

  const result = await getPostsPaginated({
    page,
    perPage: 12,
    categories: categoryIds,
    search: search || undefined,
    order: sort,
    exclude: Number.isInteger(excludeId) && excludeId > 0 ? [excludeId] : undefined,
  });

  const posts: BlogCardDto[] = result.posts.map((post) => {
    const categories = getPostCategories(post);
    const primaryCat = categories[0];
    const feat = getFeaturedImage(post, "large");
    return {
      id: post.id,
      slug: post.slug,
      title: stripHtml(post.title.rendered),
      dateFormatted: formatDayMonthYear(post.date),
      isoDate: post.date.slice(0, 10),
      categoryName: primaryCat?.name || "Uncategorized",
      categorySlug: primaryCat?.slug || "",
      imageUrl: feat?.url || null,
      imageAlt: feat?.alt || stripHtml(post.title.rendered),
      imageWidth: feat?.width,
      imageHeight: feat?.height,
      thumbVariantClass: THUMB_CLASSES[Math.abs(post.id) % 3],
    };
  });

  const start = result.total > 0 ? (page - 1) * 12 + 1 : 0;
  const end = Math.min(page * 12, result.total);
  const countText =
    result.total <= 0
      ? "Showing 0 of 0 articles"
      : page === 1 && categorySlug === "all" && !search
        ? `Showing ${end} of ${result.total} articles`
        : `Showing ${start}\u2013${end} of ${result.total} articles`;

  return Response.json({
    posts,
    total: result.total,
    totalPages: result.totalPages,
    page,
    countText,
  });
}
