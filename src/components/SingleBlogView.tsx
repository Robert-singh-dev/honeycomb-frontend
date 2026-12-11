"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ArticleTocItem } from "@/lib/article-toc";
import type { SinglePostExtras } from "@/lib/honeycomb-hydrate";

export interface RelatedArticleCard {
  id: number;
  slug: string;
  title: string;
  dateFormatted: string;
  categoryName?: string | null;
  imageUrl?: string | null;
}

export interface SingleBlogViewProps {
  title: string;
  canonicalUrl: string;
  dateFormatted: string;
  readingTimeMinutes: number;
  categoryName?: string | null;
  featuredImageUrl?: string | null;
  featuredImageAlt?: string;
  authorName?: string;
  siteName?: string;
  processedContentHtml: string;
  toc: ArticleTocItem[];
  extras: SinglePostExtras;
  relatedPosts: RelatedArticleCard[];
  viewAllHref?: string;
  relatedItemBasePath?: string;
}

export function SingleBlogView({
  title,
  canonicalUrl,
  dateFormatted,
  readingTimeMinutes,
  categoryName,
  featuredImageUrl,
  featuredImageAlt,
  authorName = "Honeycomb",
  siteName = "Honeycomb Creative Support",
  processedContentHtml,
  toc,
  extras,
  relatedPosts,
  viewAllHref = "/blog/",
  relatedItemBasePath = "/blog",
}: SingleBlogViewProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [activeTocId, setActiveTocId] = useState<string>(toc[0]?.id ?? "");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    function updateActiveToc() {
      const headings = document.querySelectorAll<HTMLElement>(
        ".flog_details_article_content h2[id], .flog_details_section_block[id]"
      );
      let currentId = "";
      headings.forEach((heading) => {
        const rect = heading.getBoundingClientRect();
        if (rect.top <= 150) {
          currentId = heading.id;
        }
      });
      if (currentId) {
        setActiveTocId(currentId);
      }
    }

    window.addEventListener("scroll", updateActiveToc, { passive: true });
    updateActiveToc();
    return () => window.removeEventListener("scroll", updateActiveToc);
  }, []);

  const encodedUrl = useMemo(
    () => encodeURIComponent(canonicalUrl),
    [canonicalUrl]
  );
  const encodedTitle = useMemo(() => encodeURIComponent(title), [title]);

  const faqNumber = useMemo(() => {
    const idx = toc.findIndex((item) => item.id === "flog_details_faqs");
    if (idx >= 0) return toc[idx].number;
    const countWithoutCta = toc.length - (extras.ctaTextHtml.trim() ? 1 : 0);
    return String(Math.max(1, countWithoutCta)).padStart(2, "0");
  }, [toc, extras.ctaTextHtml]);

  const ctaNumber = useMemo(() => {
    const idx = toc.findIndex((item) => item.id === "flog_details_cta");
    if (idx >= 0) return toc[idx].number;
    return String(Math.max(1, toc.length)).padStart(2, "0");
  }, [toc]);

  async function handleCopyUrl() {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : canonicalUrl;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = shareUrl;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted browser context
    }
  }

  const cleanRelatedBase = relatedItemBasePath.replace(/\/+$/, "");

  return (
    <section className="flog_details_wrapper" id="flog_details_top">
      <div className="container">
        {categoryName && (
          <Link href={viewAllHref} className="flog_details_cat_badge">
            {categoryName}
          </Link>
        )}

        <h1 className="flog_details_main_title">{title}</h1>

        <div className="flog_details_meta_row">
          <span>
            <i className="bi bi-calendar3 me-1" aria-hidden="true" />
            {dateFormatted}
          </span>
          <span aria-hidden="true">&bull;</span>
          <span>
            <i className="bi bi-clock me-1" aria-hidden="true" />
            {readingTimeMinutes} min read
          </span>
        </div>

        {featuredImageUrl && (
          <div className="flog_details_hero_banner">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={featuredImageUrl}
              alt={featuredImageAlt || title}
              className="flog_details_hero_img"
              loading="eager"
              decoding="async"
            />
          </div>
        )}

        <div className="row g-4 g-lg-5">
          {/* LEFT SIDEBAR */}
          <div className="col-12 col-lg-3">
            <aside className="flog_details_sidebar">
              {toc.length > 0 && (
                <>
                  <div className="flog_details_toc_title">
                    <i className="bi bi-list-ul" aria-hidden="true" />
                    In this article
                  </div>

                  <ul className="flog_details_toc_list">
                    {toc.map((item) => (
                      <li key={item.id} className="flog_details_toc_item">
                        <a
                          href={`#${item.id}`}
                          className={`flog_details_toc_link ${
                            activeTocId === item.id
                              ? "flog_details_toc_active"
                              : ""
                          }`}
                          onClick={() => setActiveTocId(item.id)}
                        >
                          <span className="flog_details_toc_num">
                            {item.number}
                          </span>
                          <span>{item.title}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="flog_details_share_title">
                Share this article
              </div>
              <div className="flog_details_share_btns">
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                  className="flog_details_share_btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on LinkedIn"
                >
                  <i className="bi bi-linkedin" aria-hidden="true" />
                </a>

                <a
                  href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
                  className="flog_details_share_btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on X"
                >
                  <i className="bi bi-twitter-x" aria-hidden="true" />
                </a>

                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                  className="flog_details_share_btn"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Facebook"
                >
                  <i className="bi bi-facebook" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  className="flog_details_share_btn"
                  onClick={handleCopyUrl}
                  aria-label={copied ? "Link copied" : "Copy Link"}
                  style={{ border: "none", cursor: "pointer" }}
                >
                  <i
                    className={`bi ${copied ? "bi-check2" : "bi-link-45deg"}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </aside>
          </div>

          {/* RIGHT ARTICLE CONTENT */}
          <div className="col-12 col-lg-9">
            {extras.leadHtml.trim() && (
              <div
                className="flog_details_content_lead"
                dangerouslySetInnerHTML={{ __html: extras.leadHtml }}
              />
            )}

            {extras.summaryHtml.trim() && (
              <div className="flog_details_callout_box">
                <div className="flog_details_callout_title">
                  {extras.summaryTitle}
                </div>
                <div
                  className="flog_details_callout_text"
                  dangerouslySetInnerHTML={{ __html: extras.summaryHtml }}
                />
              </div>
            )}

            <article
              className="flog_details_article_content"
              dangerouslySetInnerHTML={{ __html: processedContentHtml }}
            />

            {extras.faqs.length > 0 && (
              <section
                id="flog_details_faqs"
                className="flog_details_section_block"
              >
                <h2 className="flog_details_sec_heading">
                  <span className="flog_details_sec_num">{faqNumber}</span>
                  {extras.faqTitle}
                </h2>

                <div className="flog_details_faq_list">
                  {extras.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={`${faq.question}-${idx}`}
                        className={`flog_details_faq_item ${
                          isOpen ? "flog_details_faq_open" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="flog_details_faq_btn"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        >
                          <span>{faq.question}</span>
                          <span className="flog_details_faq_icon">
                            <i className="bi bi-chevron-down" aria-hidden="true" />
                          </span>
                        </button>
                        <div
                          className="flog_details_faq_body"
                          dangerouslySetInnerHTML={{ __html: faq.answerHtml }}
                        />
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {extras.ctaTextHtml.trim() && (
              <section
                id="flog_details_cta"
                className="flog_details_section_block"
              >
                <h2 className="flog_details_sec_heading">
                  <span className="flog_details_sec_num">{ctaNumber}</span>
                  {extras.ctaTitle}
                </h2>

                <div className="flog_details_cta_card">
                  <div
                    className="flog_details_cta_text"
                    dangerouslySetInnerHTML={{ __html: extras.ctaTextHtml }}
                  />
                  {extras.ctaButtonUrl.startsWith("/") ? (
                    <Link
                      href={extras.ctaButtonUrl}
                      className="flog_details_cta_btn"
                    >
                      {extras.ctaButtonText}
                    </Link>
                  ) : (
                    <a
                      href={extras.ctaButtonUrl}
                      className="flog_details_cta_btn"
                    >
                      {extras.ctaButtonText}
                    </a>
                  )}
                  <span className="flog_details_cta_deco_lilac" />
                  <span className="flog_details_cta_deco_amber" />
                </div>
              </section>
            )}

            <div className="flog_details_article_footer">
              <span>
                Published by {authorName} &bull; {siteName}
              </span>
              <a href="#flog_details_top" className="flog_details_back_top">
                &uarr; Back to top
              </a>
            </div>
          </div>
        </div>

        {relatedPosts.length > 0 && (
          <div className="flog_details_related_wrap">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="flog_details_related_heading">Continue reading</h2>
              <Link href={viewAllHref} className="flog_details_view_all">
                View all <i className="bi bi-arrow-right" aria-hidden="true" />
              </Link>
            </div>

            <div className="row g-4">
              {relatedPosts.map((rel) => (
                <div key={rel.id} className="col-12 col-md-6 col-lg-4">
                  <Link
                    href={`${cleanRelatedBase}/${rel.slug}/`}
                    className="flog_details_post_card"
                  >
                    {rel.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={rel.imageUrl}
                        alt={rel.title}
                        className="flog_details_card_img"
                        loading="lazy"
                      />
                    ) : (
                      <div
                        className="flog_details_card_img"
                        aria-hidden="true"
                        style={{
                          background:
                            "linear-gradient(135deg,#ddd3f2,#f3eefb)",
                        }}
                      />
                    )}

                    <div className="flog_details_post_body">
                      <div className="flog_details_post_meta">
                        {rel.categoryName && (
                          <span className="flog_details_post_tag">
                            {rel.categoryName}
                          </span>
                        )}
                        <span className="flog_details_post_date">
                          {rel.dateFormatted}
                        </span>
                      </div>

                      <h3 className="flog_details_post_title">{rel.title}</h3>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
