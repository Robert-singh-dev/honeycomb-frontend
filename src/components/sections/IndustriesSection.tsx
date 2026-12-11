"use client";

import { useRef, useState } from "react";
import {
  cleanText,
  resolveSectionLink,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
  SmartLink,
} from "@/components/sections/section-helpers";
import { INDUSTRY_PIXEL_MATRICES } from "@/lib/site-config";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/industries.css";

function getIndustryPixelConfig(color: string): {
  onPx: string;
  offPx: string;
} {
  switch (color.toUpperCase()) {
    case "#5C489C":
      return { onPx: "#FBFAF2", offPx: "rgba(251,250,242,.14)" };
    case "#878232":
      return { onPx: "#878232", offPx: "transparent" };
    case "#CEC4EA":
      return { onPx: "#5C489C", offPx: "transparent" };
    case "#E65125":
      return { onPx: "#E65125", offPx: "transparent" };
    case "#ED9D21":
    case "#000000":
      return { onPx: "#ED9D21", offPx: "transparent" };
    default:
      return { onPx: color, offPx: "transparent" };
  }
}

export default function IndustriesSection(data: BaseSectionData) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const hoverTimerRef = useRef<number | null>(null);

  const sectionId = sanitizeSectionId(data.section_id, "industries");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow, "Industries");
  const heading = cleanText(
    data.heading,
    "Industries we have experience in working with."
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const leadText = cleanText(
    data.lead_text,
    "Every industry is unique. Here’s how we help yours."
  );

  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const leadTextColor = sanitizeCssColorOrValue(data.lead_text_color);

  const industriesList = Array.isArray(data.industries_list)
    ? (data.industries_list as Array<Record<string, unknown>>)
    : [];

  function scheduleSelect(idx: number) {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = window.setTimeout(() => {
      setSelectedIndex(idx);
    }, 120);
  }

  function clearHoverTimer() {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }

  return (
    <section
      className="sec"
      id={sectionId}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="wrap container">
        <div className="ind-head">
          <div>
            {eyebrow && (
              <p
                className="eyebrow"
                style={eyebrowColor ? { color: eyebrowColor } : undefined}
              >
                {eyebrow}
              </p>
            )}
            <DynamicHeading tag={resolvedHeadingTag}
              className="h2"
              style={headingColor ? { color: headingColor } : undefined}
            >
              {heading}
            </DynamicHeading>
          </div>
          {leadText && (
            <p
              className="lead"
              style={leadTextColor ? { color: leadTextColor } : undefined}
            >
              {leadText}
            </p>
          )}
        </div>

        {industriesList.length > 0 && (
          <div className="ind" id="industry-panels">
            {industriesList.map((ind, i) => {
              const num =
                cleanText(ind.industry_number) ||
                String(i + 1).padStart(2, "0");
              const title = cleanText(ind.industry_title);
              const color = cleanText(ind.panel_color, "#5C489C");
              const fg = cleanText(ind.text_color, "#FBFAF2");
              const pattern = cleanText(
                ind.pixel_pattern,
                "it"
              ) as keyof typeof INDUSTRY_PIXEL_MATRICES;
              const link = resolveSectionLink(
                ind.link,
                `See how we help ${title}`,
                "#contact"
              );
              const bullets = Array.isArray(ind.bullet_points)
                ? (ind.bullet_points as Array<Record<string, unknown>>)
                : [];
              const isOn = i === selectedIndex;
              const { onPx, offPx } = getIndustryPixelConfig(color);
              const matrix =
                INDUSTRY_PIXEL_MATRICES[pattern] ?? INDUSTRY_PIXEL_MATRICES.it;
              const bulletActiveColor =
                isOn && fg.toUpperCase() === "#FBFAF2"
                  ? "#ED9D21"
                  : isOn
                    ? "#000000"
                    : color;

              return (
                <article
                  key={i}
                  className={`ip${isOn ? " on" : ""}`}
                  style={{
                    background: isOn ? color : "#F1EFE3",
                    color: isOn ? fg : "#000000",
                  }}
                  data-industry-panel={i}
                  onMouseEnter={() => scheduleSelect(i)}
                  onMouseLeave={clearHoverTimer}
                >
                  <button
                    className="ip-btn"
                    type="button"
                    data-industry-select={i}
                    aria-expanded={isOn}
                    onFocus={() => {
                      clearHoverTimer();
                      setSelectedIndex(i);
                    }}
                    onClick={() => {
                      clearHoverTimer();
                      setSelectedIndex(i);
                    }}
                  >
                    <span className="ip-n">{num}</span>
                    <span className="ip-vert">{title}</span>
                  </button>

                  <span className="pxi ip-icon" aria-hidden="true">
                    {matrix.map((bit, bIdx) => (
                      <i
                        key={bIdx}
                        style={{
                          background:
                            bit === 1
                              ? isOn
                                ? onPx
                                : color
                              : isOn
                                ? offPx
                                : "transparent",
                        }}
                      />
                    ))}
                  </span>

                  <div className="ip-body">
                    <h3>{title}</h3>
                    {bullets.length > 0 && (
                      <ul>
                        {bullets.map((b, bi) => {
                          const bText = cleanText(b.bullet_text);
                          const customDot = cleanText(b.bullet_dot_color);
                          const bDot = isOn
                            ? bulletActiveColor
                            : customDot || color;
                          return (
                            <li key={bi}>
                              <i style={{ background: bDot }} />
                              <span
                                dangerouslySetInnerHTML={{ __html: bText }}
                              />
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {link && (
                      <SmartLink
                        className="tlink"
                        href={link.url}
                        target={link.target}
                        style={{ alignSelf: "flex-start" }}
                      >
                        <span
                          dangerouslySetInnerHTML={{
                            __html: link.title || `See how we help ${title}`,
                          }}
                        />
                        <svg
                          className="ic"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14M13 5l7 7-7 7" />
                        </svg>
                      </SmartLink>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
