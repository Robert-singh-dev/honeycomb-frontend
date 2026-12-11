"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { BlogCardDto } from "@/app/api/blog/route";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/blogs.css";

export interface FeaturedBlogDto {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  dateFormatted: string;
  readingTime: string;
  categoryName: string;
  imageUrl: string | null;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
}

export interface BlogsSectionHydrated {
  featuredPost: FeaturedBlogDto | null;
  initialPosts: BlogCardDto[];
  initialTotal: number;
  initialTotalPages: number;
  initialCountText: string;
  categories: Array<{ id: number; name: string; slug: string }>;
}

function buildPaginationSequence(
  current: number,
  total: number
): Array<number | "dots"> {
  if (total <= 1) return [];
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | "dots"> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("dots");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("dots");
  pages.push(total);
  return pages;
}

export default function BlogsSection(data: BaseSectionData) {
  const hydrated = data._hydrated as BlogsSectionHydrated | null | undefined;
  const featured = hydrated?.featuredPost ?? null;
  const categories = hydrated?.categories ?? [];

  const [posts, setPosts] = useState<BlogCardDto[]>(
    hydrated?.initialPosts ?? []
  );
  const [totalPages, setTotalPages] = useState<number>(
    hydrated?.initialTotalPages ?? 1
  );
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [countText, setCountText] = useState<string>(
    hydrated?.initialCountText ?? ""
  );

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [loading, setLoading] = useState(false);

  const requestCounter = useRef(0);
  const prevSearchRef = useRef(searchInput);
  const searchDebounce = useRef<number | null>(null);

  async function fetchFiltered(
    nextPage: number,
    cat: string,
    q: string,
    sort: "newest" | "oldest"
  ) {
    requestCounter.current += 1;
    const reqId = requestCounter.current;
    setLoading(true);

    try {
      const sp = new URLSearchParams({
        page: String(nextPage),
        category: cat,
        search: q.trim(),
        sort,
      });
      if (featured?.id && cat === "all" && !q.trim()) {
        sp.set("exclude", String(featured.id));
      }

      const res = await fetch(`/api/blog?${sp.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        posts: BlogCardDto[];
        totalPages: number;
        page: number;
        countText: string;
      };

      if (reqId !== requestCounter.current) return;
      setPosts(json.posts);
      setTotalPages(json.totalPages);
      setCurrentPage(json.page);
      setCountText(json.countText);
    } catch {
      if (reqId === requestCounter.current) {
        setCountText("Unable to load articles. Please try again.");
      }
    } finally {
      if (reqId === requestCounter.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    if (prevSearchRef.current === searchInput) {
      return;
    }
    prevSearchRef.current = searchInput;
    if (searchDebounce.current) {
      window.clearTimeout(searchDebounce.current);
    }
    searchDebounce.current = window.setTimeout(() => {
      void fetchFiltered(1, activeCategory, searchInput, sortOrder);
    }, 350);

    return () => {
      if (searchDebounce.current) {
        window.clearTimeout(searchDebounce.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const pageNumbers = buildPaginationSequence(currentPage, totalPages);

  return (
    <section className="neW_hc_blog_section" id="neW_hc_blog_app">
      <div className="container">
        {featured && (
          <Link
            href={`/blog/${featured.slug}/`}
            className="neW_hc_blog_featured_card"
          >
            <div className="row g-0 align-items-stretch">
              <div className="col-12 col-lg-6">
                <div className="neW_hc_blog_featured_thumb">
                  {featured.imageUrl ? (
                    <img
                      src={featured.imageUrl}
                      alt={featured.imageAlt}
                      width={featured.imageWidth}
                      height={featured.imageHeight}
                      loading="eager"
                    />
                  ) : (
                    <>
                      <i className="bi bi-image" />
                      <span>Featured Image</span>
                    </>
                  )}
                  <span className="neW_hc_blog_deco_purple" />
                  <span className="neW_hc_blog_deco_amber" />
                </div>
              </div>

              <div className="col-12 col-lg-6 d-flex align-items-center">
                <div className="neW_hc_blog_featured_body">
                  <div className="neW_hc_blog_badge_wrap">
                    <span className="neW_hc_blog_badge_latest">Latest</span>
                    <span className="neW_hc_blog_badge_cat">
                      {featured.categoryName}
                    </span>
                  </div>
                  <h1 className="neW_hc_blog_featured_title">
                    {featured.title}
                  </h1>
                  <p className="neW_hc_blog_featured_desc">
                    {featured.excerpt}
                  </p>
                  <div className="neW_hc_blog_meta">
                    <span>
                      <i className="bi bi-calendar3" />
                      {featured.dateFormatted}
                    </span>
                    <span>
                      <i className="bi bi-clock" />
                      {featured.readingTime}
                    </span>
                  </div>
                  <span className="neW_hc_blog_read_btn">
                    Read article <i className="bi bi-arrow-right" />
                  </span>
                </div>
              </div>
            </div>
          </Link>
        )}

        <div className="row align-items-center gy-3 mb-4">
          <div className="col-12 col-md-4 col-lg-4">
            <h2 className="neW_hc_blog_header_title">All articles</h2>
          </div>

          <div className="col-12 col-md-8 col-lg-8">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <div className="row g-2" id="neW_hc_blog_filters">
                <div className="col-12">
                  <div className="neW_hc_blog_sort_wrap">
                    <select
                      id="neW_hc_blog_category"
                      className="neW_hc_blog_sort_select neW_hc_blog_category_select"
                      value={activeCategory}
                      onChange={(e) => {
                        const nextCat = e.target.value;
                        setActiveCategory(nextCat);
                        void fetchFiltered(1, nextCat, searchInput, sortOrder);
                      }}
                    >
                      <option value="all">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.slug}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="neW_hc_blog_search_box">
                <i className="bi bi-search" />
                <input
                  type="text"
                  id="neW_hc_blog_search"
                  className="neW_hc_blog_search_input"
                  placeholder="Search articles"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>

              <div className="neW_hc_blog_sort_wrap">
                <select
                  id="neW_hc_blog_sort"
                  className="neW_hc_blog_sort_select"
                  value={sortOrder}
                  onChange={(e) => {
                    const nextSort =
                      e.target.value === "oldest" ? "oldest" : "newest";
                    setSortOrder(nextSort);
                    void fetchFiltered(1, activeCategory, searchInput, nextSort);
                  }}
                >
                  <option value="newest">↓↑ Newest first</option>
                  <option value="oldest">↓↑ Oldest first</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <p className="neW_hc_blog_count_text" id="neW_hc_blog_count">
          {countText}
        </p>

        <div
          className="row g-4"
          id="neW_hc_blog_grid"
          aria-busy={loading}
          style={loading ? { opacity: 0.65, transition: "opacity .2s" } : undefined}
        >
          {posts.map((post) => (
            <div
              key={post.id}
              className="col-12 col-md-6 col-lg-4 neW_hc_blog_item"
              data-category={post.categorySlug}
              data-date={post.isoDate}
            >
              <Link
                href={`/blog/${post.slug}/`}
                className="neW_hc_blog_post_card"
              >
                <div
                  className={`neW_hc_blog_post_thumb ${post.thumbVariantClass}`}
                >
                  {post.imageUrl ? (
                    <img
                      src={post.imageUrl}
                      alt={post.imageAlt}
                      width={post.imageWidth}
                      height={post.imageHeight}
                      loading="lazy"
                    />
                  ) : (
                    <i className="bi bi-image" aria-hidden="true" />
                  )}
                </div>
                <div className="neW_hc_blog_post_body">
                  <div className="neW_hc_blog_post_meta">
                    <span className="neW_hc_blog_post_tag">
                      {post.categoryName}
                    </span>
                    <span className="neW_hc_blog_post_date">
                      {post.dateFormatted}
                    </span>
                  </div>
                  <h3 className="neW_hc_blog_post_title">{post.title}</h3>
                </div>
              </Link>
            </div>
          ))}
        </div>

        {posts.length === 0 && !loading && (
          <div
            id="neW_hc_blog_empty"
            className="neW_hc_blog_empty_state neW_hc_blog_empty_visible"
            style={{ display: "block", marginTop: 24 }}
          >
            No matching articles found.
          </div>
        )}

        {pageNumbers.length > 0 && (
          <div id="neW_hc_blog_pagination_container">
            <nav
              className="neW_hc_blog_pagination_wrap"
              aria-label="Blog Pagination"
            >
              <button
                type="button"
                className="neW_hc_blog_page_btn neW_hc_blog_page_btn_nav"
                disabled={currentPage <= 1 || loading}
                onClick={() =>
                  void fetchFiltered(
                    Math.max(1, currentPage - 1),
                    activeCategory,
                    searchInput,
                    sortOrder
                  )
                }
              >
                <i className="bi bi-arrow-left" /> Back
              </button>

              {pageNumbers.map((item, idx) =>
                item === "dots" ? (
                  <span key={`dots-${idx}`} className="neW_hc_blog_page_dots">
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    disabled={loading}
                    className={`neW_hc_blog_page_btn neW_hc_blog_page_num${
                      item === currentPage ? " neW_hc_blog_page_active" : ""
                    }`}
                    onClick={() =>
                      item !== currentPage &&
                      void fetchFiltered(
                        item,
                        activeCategory,
                        searchInput,
                        sortOrder
                      )
                    }
                  >
                    {item}
                  </button>
                )
              )}

              <button
                type="button"
                className="neW_hc_blog_page_btn neW_hc_blog_page_btn_nav"
                disabled={currentPage >= totalPages || loading}
                onClick={() =>
                  void fetchFiltered(
                    Math.min(totalPages, currentPage + 1),
                    activeCategory,
                    searchInput,
                    sortOrder
                  )
                }
              >
                Next <i className="bi bi-arrow-right" />
              </button>

              <div className="neW_hc_blog_page_results">
                Showing page {currentPage} of {totalPages}
              </div>
            </nav>
          </div>
        )}
      </div>
    </section>
  );
}
