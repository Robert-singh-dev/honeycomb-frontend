"use client";

import { useEffect, useRef } from "react";
import Swiper from "swiper";
import { Pagination } from "swiper/modules";
import {
  cleanText,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/testimonials.css";

function getInitials(authorName: string, providedInitials: string): string {
  if (providedInitials) return providedInitials;
  if (!authorName) return "";
  return authorName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0] || "")
    .join("")
    .toUpperCase();
}

function TestimonialCard({
  item,
  index,
}: {
  item: Record<string, unknown>;
  index: number;
}) {
  const isFeatured = Boolean(item.is_featured);
  const authorName = cleanText(item.author_name);
  const authorTitle = cleanText(item.author_title);
  const quote = cleanText(item.quote);
  const initials = getInitials(authorName, cleanText(item.author_initials));
  const cardBg = sanitizeCssColorOrValue(item.card_bg_color);
  const cardText = sanitizeCssColorOrValue(item.card_text_color);

  const variant = isFeatured ? 1 : (index % 2) + 2;

  return (
    <figure
      className={`tq tq-${variant}`}
      style={{
        ...(cardBg ? { background: cardBg } : {}),
        ...(cardText ? { color: cardText } : {}),
      }}
    >
      <span className="tq-m" aria-hidden="true">
        “
      </span>
      <blockquote dangerouslySetInnerHTML={{ __html: quote }} />
      <figcaption>
        {initials && (
          <span className="tq-in" aria-hidden="true">
            {initials}
          </span>
        )}
        <span>
          {authorName && <b>{authorName}</b>}
          {authorTitle && <span>{authorTitle}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

export default function TestimonialsSection(data: BaseSectionData) {
  const swiperRef = useRef<HTMLDivElement>(null);
  const paginationRef = useRef<HTMLDivElement>(null);

  const sectionId = sanitizeSectionId(data.section_id, "testimonials");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const heading = cleanText(data.heading);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const description = cleanText(data.description);

  const list = Array.isArray(data.testimonials_list)
    ? (data.testimonials_list as Array<Record<string, unknown>>)
    : [];

  useEffect(() => {
    const el = swiperRef.current;
    if (!el || list.length <= 2) return;

    const sw = new Swiper(el, {
      modules: [Pagination],
      slidesPerView: 1.2,
      slidesPerGroup: 1,
      spaceBetween: 16,
      speed: 500,
      loop: false,
      watchOverflow: true,
      observeParents: true,
      observer: true,
      breakpointsBase: "container",
      breakpoints: {
        768: {
          slidesPerView: 2,
          spaceBetween: 24,
        },
      },
      pagination: {
        el: paginationRef.current,
        clickable: true,
      },
    });

    return () => {
      sw.destroy(true, true);
    };
  }, [list.length]);

  return (
    <section
      className="sec"
      id={sectionId}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        <div className="bt-head">
          {eyebrow && (
            <p
              className="eyebrow"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          {heading && (
            <DynamicHeading tag={resolvedHeadingTag}
              className="h2"
              style={headingColor ? { color: headingColor } : undefined}
              dangerouslySetInnerHTML={{ __html: heading }}
            />
          )}
          {description && (
            <p
              className="lead"
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
        </div>

        {list.length > 0 && (
          <div className="bt-grid bt-testimonials-layout">
            <TestimonialCard item={list[0]} index={0} />

            {list.length > 1 && (
              <div ref={swiperRef} className="swiper bt-testimonials-swiper">
                <div className="swiper-wrapper">
                  {list.slice(1).map((item, idx) => (
                    <div key={idx + 1} className="swiper-slide">
                      <TestimonialCard item={item} index={idx + 1} />
                    </div>
                  ))}
                </div>
                <div ref={paginationRef} className="swiper-pagination" />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
