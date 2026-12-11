"use client";

import { useEffect, useId, useRef } from "react";
import Swiper from "swiper";
import { Autoplay } from "swiper/modules";
import {
  cleanText,
  resolveSectionImage,
  resolveSectionLink,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/industry_clients.css";

const BREAKPOINTS: Record<number, { slidesPerView: number; spaceBetween: number }> = {
  576: { slidesPerView: 3, spaceBetween: 5 },
  768: { slidesPerView: 4, spaceBetween: 10 },
  1024: { slidesPerView: 5, spaceBetween: 10 },
  1280: { slidesPerView: 5, spaceBetween: 10 },
};

export default function IndustryClientsSection(data: BaseSectionData) {
  const swiperRef = useRef<HTMLDivElement>(null);
  const uniqueId = useId();
  const headingId = `itl-heading-${uniqueId.replace(/:/g, "")}`;

  const sectionId = sanitizeSectionId(data.section_id);
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const heading = cleanText(data.heading);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");

  const rawClients = Array.isArray(data.clients)
    ? (data.clients as Array<Record<string, unknown>>)
    : [];

  const slides = rawClients
    .map((client) => {
      const name = cleanText(client.client_name);
      const link = resolveSectionLink(client.client_url);
      const img = resolveSectionImage(client.client_logo, "", name);
      if (!img && !name) return null;
      return { name, img, url: link?.url };
    })
    .filter((s): s is NonNullable<typeof s> => s !== null);

  useEffect(() => {
    const el = swiperRef.current;
    if (!el || slides.length === 0) return;

    function getCapacity(): number {
      let cap = 2;
      for (const [w, cfg] of Object.entries(BREAKPOINTS)) {
        if (window.matchMedia(`(min-width: ${w}px)`).matches) {
          cap = cfg.slidesPerView;
        }
      }
      return cap;
    }

    const capacity = getCapacity();
    const shouldLoop = slides.length > capacity;

    const sw = new Swiper(el, {
      modules: [Autoplay],
      slidesPerView: 2,
      slidesPerGroup: 1,
      spaceBetween: 10,
      breakpoints: BREAKPOINTS,
      loop: shouldLoop,
      centerInsufficientSlides: !shouldLoop,
      allowTouchMove: shouldLoop,
      watchOverflow: true,
      speed: 4000,
      autoplay: shouldLoop
        ? {
            delay: 0,
            disableOnInteraction: false,
            pauseOnMouseEnter: false,
          }
        : false,
    });

    return () => {
      sw.destroy(true, true);
    };
  }, [slides.length]);

  if (!heading && slides.length === 0) {
    return null;
  }

  return (
    <section
      className="itl-sec"
      id={sectionId || undefined}
      aria-labelledby={heading ? headingId : undefined}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        <div className="itl">
          {heading && (
            <DynamicHeading tag={resolvedHeadingTag}
              className="itl-h"
              id={headingId}
              style={headingColor ? { color: headingColor } : undefined}
            >
              {heading}
            </DynamicHeading>
          )}

          {slides.length > 0 && (
            <div ref={swiperRef} className="swiper itl-clients-swiper">
              <ul className="swiper-wrapper itl-clients-track">
                {slides.map((slide, idx) => (
                  <li key={idx} className="swiper-slide itl-client-slide">
                    {slide.url ? (
                      <SmartLink className="itl-client-item" href={slide.url}>
                        {slide.img ? (
                          <img
                            className="itl-client-logo"
                            src={slide.img.url}
                            alt={slide.img.alt}
                            decoding="async"
                          />
                        ) : (
                          <span>{slide.name}</span>
                        )}
                      </SmartLink>
                    ) : (
                      <div className="itl-client-item">
                        {slide.img ? (
                          <img
                            className="itl-client-logo"
                            src={slide.img.url}
                            alt={slide.img.alt}
                            decoding="async"
                          />
                        ) : (
                          <span>{slide.name}</span>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
