"use client";

import { useEffect, useRef } from "react";
import Swiper from "swiper";
import { Autoplay } from "swiper/modules";
import {
  cleanText,
  resolveSectionImage,
  resolveSectionLink,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/awards.css";

export default function AwardsSection(data: BaseSectionData) {
  const swiperRef = useRef<HTMLDivElement>(null);

  const sectionId = sanitizeSectionId(data.section_id, "awards");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const awardText = cleanText(data.award_text);
  const textColor = sanitizeCssColorOrValue(data.text_color);

  const rawLogos = Array.isArray(data.award_logos)
    ? (data.award_logos as Array<Record<string, unknown>>)
    : [];

  const logos = rawLogos
    .map((item) => {
      const logoName = cleanText(item.logo_name);
      const img = resolveSectionImage(
        item.logo_image,
        "",
        logoName || "Award Logo"
      );
      if (!img) return null;
      const link = resolveSectionLink(item.logo_link, logoName);
      return { logoName, img, link };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  useEffect(() => {
    const el = swiperRef.current;
    if (!el || logos.length === 0) return;

    const slidesPerView = Math.min(5, logos.length);
    const canLoop = logos.length > slidesPerView;

    const instance = new Swiper(el, {
      modules: [Autoplay],
      slidesPerView,
      slidesPerGroup: 1,
      spaceBetween: 16,
      loop: canLoop,
      speed: 3500,
      allowTouchMove: false,
      autoplay: canLoop
        ? {
            delay: 0,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }
        : false,
    });

    return () => {
      instance.destroy(true, true);
    };
  }, [logos.length]);

  return (
    <section
      className="sec"
      id={sectionId}
      style={{
        paddingTop: 0,
        ...(sectionBgColor ? { backgroundColor: sectionBgColor } : {}),
      }}
    >
      <div className="wrap container">
        <div className="aw">
          {eyebrow && (
            <p
              className="eyebrow"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          <div>
            {awardText && (
              <p
                className="aw-t"
                style={textColor ? { color: textColor } : undefined}
                dangerouslySetInnerHTML={{ __html: awardText }}
              />
            )}

            {logos.length > 0 && (
              <div
                ref={swiperRef}
                className="swiper awards-swiper"
                aria-label={eyebrow || "Awards"}
              >
                <div className="swiper-wrapper">
                  {logos.map((item, idx) => (
                    <div key={idx} className="swiper-slide logo-slot">
                      {item.link ? (
                        <SmartLink
                          href={item.link.url}
                          target={item.link.target}
                          title={item.link.title}
                        >
                          <img src={item.img.url} alt={item.img.alt} />
                        </SmartLink>
                      ) : (
                        <img src={item.img.url} alt={item.img.alt} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
