"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  cleanText,
  nl2brHtml,
  resolveSectionImage,
  resolveSectionLink,
  DynamicHeading,
  safeHeadingTag,
  sanitizeHexColor,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/main_banner.css";

interface ParticleSpec {
  size: number;
  isDiagonal: boolean;
  left: number;
  top: number;
  color: string;
  delay: string;
  duration: string;
}

const PARTICLE_COLORS = ["#9b7aff", "#ffa200", "#e53517", "#8f8824", "#d2c2ff"];

const PARTICLES: ParticleSpec[] = Array.from({ length: 16 }, (_, i) => ({
  size: 5 + ((i * 5) % 8),
  isDiagonal: i % 3 === 0,
  left: Number((4 + ((i * 37 + 11) % 92)).toFixed(2)),
  top: Number((6 + ((i * 53 + 17) % 88)).toFixed(2)),
  color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
  delay: `${(i * 0.35).toFixed(2)}s`,
  duration: `${(3.2 + (i % 4) * 0.8).toFixed(2)}s`,
}));

export default function MainBannerSection(data: BaseSectionData) {
  const heroRef = useRef<HTMLElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setLoaded(true);
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const heading = cleanText(data.heading);
  const headingHighlight = cleanText(data.heading_highlight);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h1");
  const description = cleanText(data.description);
  const descriptionHighlight = cleanText(data.description_highlight);

  const heroButtonsRaw = Array.isArray(data.hero_buttons)
    ? (data.hero_buttons as Array<Record<string, unknown>>)
    : [];
  const validButtons = heroButtonsRaw
    .map((row) => {
      const label = cleanText(row.button_label);
      const link = resolveSectionLink(row.button_link);
      const style = row.button_style === "outline" ? "outline" : "primary";
      if (!label || !link) return null;
      return { label, link, style };
    })
    .filter((b): b is NonNullable<typeof b> => b !== null);

  const heroImageOne = resolveSectionImage(data.hero_image_one);
  const heroImageTwo = resolveSectionImage(data.hero_image_two);

  const sectionBgColor = sanitizeHexColor(data.section_background_color);
  const headingColor = sanitizeHexColor(data.heading_color);
  const headingHighlightColor = sanitizeHexColor(data.heading_highlight_color);
  const descriptionColor = sanitizeHexColor(data.description_color);
  const descriptionHighlightColor = sanitizeHexColor(
    data.description_highlight_color,
  );

  const primaryBtnBg = sanitizeHexColor(data.primary_button_background);
  const primaryBtnText = sanitizeHexColor(data.primary_button_text);
  const outlineBtnBg = sanitizeHexColor(data.outline_button_background);
  const outlineBtnText = sanitizeHexColor(data.outline_button_text);
  const outlineBtnBorder = sanitizeHexColor(data.outline_button_border);

  const lavenderBoxColor = sanitizeHexColor(data.lavender_box_color);
  const purpleDotColor = sanitizeHexColor(data.purple_dot_color);
  const whiteBoxColor = sanitizeHexColor(data.white_box_color);
  const redBoxColor = sanitizeHexColor(data.red_box_color);
  const yellowDotColor = sanitizeHexColor(data.yellow_dot_color);
  const oliveBoxColor = sanitizeHexColor(data.olive_box_color);
  const chipIconColor = sanitizeHexColor(data.chip_icon_color);
  const chartIconColor = sanitizeHexColor(data.chart_icon_color);

  const hasHeading = Boolean(heading || headingHighlight);
  const hasDescription = Boolean(description || descriptionHighlight);
  const hasContent = hasHeading || hasDescription || validButtons.length > 0;
  const hasDecorations = Boolean(
    lavenderBoxColor ||
    purpleDotColor ||
    whiteBoxColor ||
    redBoxColor ||
    yellowDotColor ||
    oliveBoxColor ||
    chipIconColor ||
    chartIconColor,
  );
  const hasVisual = Boolean(heroImageOne || heroImageTwo || hasDecorations);

  if (!hasContent && !hasVisual) {
    return null;
  }

  return (
    <section
      ref={heroRef}
      className={`gift_frd_hc_hero${loaded ? " gift_frd_hc_loaded" : ""}`}
      id="gift_frd_hc_main"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="gift_frd_hc_grid_bg" />
      <div className="gift_frd_hc_bg_arc gift_frd_hc_arc_1" />
      <div className="gift_frd_hc_bg_arc gift_frd_hc_arc_2" />

      <div className="gift_frd_hc_particles" id="gift_frd_hc_particles">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className={`gift_frd_hc_particle ${
              p.isDiagonal
                ? "gift_frd_hc_slinky_ur_fast"
                : "gift_frd_hc_slinky_ud"
            }`}
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              left: `${p.left}%`,
              top: `${p.top}%`,
              background: p.color,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>

      <div className="container">
        <div className="row align-items-center g-4">
          {hasContent && (
            <div className="col-lg-6">
              <div className="gift_frd_hc_content">
                {hasHeading && (
                  /<[a-z!/]/i.test(heading) ? (
                    <DynamicHeading
                      tag={resolvedHeadingTag}
                      className="gift_frd_hc_title"
                      style={headingColor ? { color: headingColor } : undefined}
                      dangerouslySetInnerHTML={{
                        __html: `${nl2brHtml(heading)}${
                          heading && headingHighlight ? " " : ""
                        }${
                          headingHighlight
                            ? `<span${
                                headingHighlightColor
                                  ? ` style="color:${headingHighlightColor}"`
                                  : ""
                              }>${headingHighlight
                                .replace(/&/g, "&amp;")
                                .replace(/</g, "&lt;")
                                .replace(/>/g, "&gt;")}</span>`
                            : ""
                        }`,
                      }}
                    />
                  ) : (
                    <DynamicHeading
                      tag={resolvedHeadingTag}
                      className="gift_frd_hc_title"
                      style={headingColor ? { color: headingColor } : undefined}
                    >
                      {heading &&
                        heading.split(/\r?\n/).map((line, idx) => (
                          <Fragment key={idx}>
                            {idx > 0 && <br />}
                            {line}
                          </Fragment>
                        ))}
                      {heading && headingHighlight ? " " : null}
                      {headingHighlight && (
                        <span
                          style={
                            headingHighlightColor
                              ? { color: headingHighlightColor }
                              : undefined
                          }
                        >
                          {headingHighlight}
                        </span>
                      )}
                    </DynamicHeading>
                  )
                )}

                {hasDescription && (
                  <p
                    className="gift_frd_hc_subtitle"
                    style={
                      descriptionColor ? { color: descriptionColor } : undefined
                    }
                  >
                    ({description}
                    {descriptionHighlight && (
                      <>
                        {" "}
                        <span
                          style={
                            descriptionHighlightColor
                              ? { color: descriptionHighlightColor }
                              : undefined
                          }
                        >
                          {descriptionHighlight}
                        </span>
                      </>
                    )}
                    )
                  </p>
                )}

                {validButtons.length > 0 && (
                  <div className="gift_frd_hc_btns">
                    {validButtons.map((btn, idx) => {
                      const isPrimary = btn.style === "primary";
                      const btnClass = isPrimary
                        ? "gift_frd_hc_btn_primary"
                        : "gift_frd_hc_btn_outline";
                      const style: React.CSSProperties = isPrimary
                        ? {
                            ...(primaryBtnBg
                              ? { backgroundColor: primaryBtnBg }
                              : {}),
                            ...(primaryBtnText
                              ? { color: primaryBtnText }
                              : {}),
                          }
                        : {
                            ...(outlineBtnBg
                              ? { backgroundColor: outlineBtnBg }
                              : {}),
                            ...(outlineBtnText
                              ? { color: outlineBtnText }
                              : {}),
                            ...(outlineBtnBorder
                              ? { borderColor: outlineBtnBorder }
                              : {}),
                          };

                      return (
                        <SmartLink
                          key={idx}
                          href={btn.link.url}
                          target={btn.link.target}
                          className={btnClass}
                          style={style}
                        >
                          {btn.label}
                          <span
                            className="gift_frd_hc_arrow"
                            aria-hidden="true"
                          >
                            &rarr;
                          </span>
                        </SmartLink>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {hasVisual && (
            <div className="col-lg-6">
              <div className="gift_frd_hc_visual_stage">
                <svg
                  className="gift_frd_hc_svg_lines"
                  viewBox="0 0 600 540"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M126 38 C68 40, 38 82, 34 134"
                    stroke="#b9a6e8"
                    strokeWidth={1.6}
                    fill="none"
                  />
                  <circle
                    cx={34}
                    cy={138}
                    r={4.5}
                    stroke="#b9a6e8"
                    strokeWidth={1.6}
                    fill="#fdfcff"
                  />
                  <path
                    d="M54 378 C54 342, 74 335, 122 335"
                    stroke="#b9a6e8"
                    strokeWidth={1.6}
                    fill="none"
                  />
                  <circle
                    cx={126}
                    cy={335}
                    r={4.5}
                    stroke="#b9a6e8"
                    strokeWidth={1.6}
                    fill="#fdfcff"
                  />
                  <path
                    d="M340 492 L415 492 C435 492, 448 482, 454 468"
                    stroke="#b9a6e8"
                    strokeWidth={1.6}
                    fill="none"
                  />
                  <circle
                    cx={456}
                    cy={464}
                    r={4.5}
                    stroke="#b9a6e8"
                    strokeWidth={1.6}
                    fill="#fdfcff"
                  />
                  <path
                    d="M568 358 C568 398, 548 415, 515 415"
                    stroke="#b9a6e8"
                    strokeWidth={1.6}
                    fill="none"
                  />
                </svg>

                <div className="gift_frd_hc_icon_box gift_frd_hc_icon_sparkle gift_frd_hc_slinky_ud">
                  <svg viewBox="0 0 24 24" fill="#4c3391">
                    <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
                    <path
                      d="M19 2L19.8 4.2L22 5L19.8 5.8L19 8L18.2 5.8L16 5L18.2 4.2L19 2Z"
                      fill="#9b7aff"
                    />
                  </svg>
                </div>

                <div
                  className="gift_frd_hc_box_lav gift_frd_hc_slinky_ur"
                  style={
                    lavenderBoxColor
                      ? { backgroundColor: lavenderBoxColor }
                      : undefined
                  }
                />
                <div
                  className="gift_frd_hc_dot_purple gift_frd_hc_slinky_ud_slow"
                  style={
                    purpleDotColor
                      ? { backgroundColor: purpleDotColor }
                      : undefined
                  }
                />
                <div
                  className="gift_frd_hc_box_white gift_frd_hc_slinky_ud"
                  style={
                    whiteBoxColor
                      ? { backgroundColor: whiteBoxColor }
                      : undefined
                  }
                />
                <div
                  className="gift_frd_hc_box_red gift_frd_hc_slinky_ur_fast"
                  style={
                    redBoxColor ? { backgroundColor: redBoxColor } : undefined
                  }
                />
                <div
                  className="gift_frd_hc_dot_yellow gift_frd_hc_slinky_ud"
                  style={
                    yellowDotColor
                      ? { backgroundColor: yellowDotColor }
                      : undefined
                  }
                />
                <div
                  className="gift_frd_hc_box_olive gift_frd_hc_slinky_ur"
                  style={
                    oliveBoxColor
                      ? { backgroundColor: oliveBoxColor }
                      : undefined
                  }
                />

                <div className="gift_frd_hc_icon_box gift_frd_hc_icon_chip gift_frd_hc_slinky_ud_slow">
                  <svg
                    viewBox="0 0 24 24"
                    stroke={chipIconColor || "currentColor"}
                    strokeWidth={1.8}
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect x={6} y={6} width={12} height={12} rx={2} />
                    <rect x={9} y={9} width={6} height={6} rx={1} />
                    <path d="M9 2V6M15 2V6M9 18V22M15 18V22M2 9H6M2 15H6M18 9H22M18 15H22" />
                  </svg>
                </div>

                <div className="gift_frd_hc_icon_box gift_frd_hc_icon_chart gift_frd_hc_slinky_ur">
                  <svg
                    viewBox="0 0 24 24"
                    fill={chartIconColor || "currentColor"}
                    aria-hidden="true"
                  >
                    <rect x={4} y={14} width={3.5} height={6} rx={1} />
                    <rect x={10.2} y={10} width={3.5} height={10} rx={1} />
                    <rect x={16.5} y={5} width={3.5} height={15} rx={1} />
                  </svg>
                </div>

                {heroImageOne && (
                  <div className="gift_frd_hc_card_man">
                    <img
                      src={heroImageOne.url}
                      alt={heroImageOne.alt}
                      width={heroImageOne.width}
                      height={heroImageOne.height}
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                )}

                {heroImageTwo && (
                  <div className="gift_frd_hc_card_woman">
                    <img
                      src={heroImageTwo.url}
                      alt={heroImageTwo.alt}
                      width={heroImageTwo.width}
                      height={heroImageTwo.height}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
