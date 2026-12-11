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
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/services.css";

const BLOCK_LAYOUTS: Array<Array<[number, number, number, string]>> = [
  [
    [0.4, 4.8, 24.7, "#FBF8F2"],
    [64.6, 0.3, 24.7, "#ED9D21"],
    [0.7, 63.3, 22.1, "#878232"],
    [61.6, 72, 26.8, "#E65125"],
    [0.6, 48.6, 4.9, "#CEC4EA"],
    [95, 33, 4.9, "#CEC4EA"],
  ],
  [
    [63, 1, 24, "#FBF8F2"],
    [1, 4, 23, "#5C489C"],
    [64, 70, 25, "#E65125"],
    [0.5, 64, 21, "#878232"],
    [95, 44, 4.9, "#CEC4EA"],
    [3, 48, 4.9, "#F8D6CA"],
  ],
  [
    [1, 3, 24.5, "#FBF8F2"],
    [63, 0.5, 25, "#878232"],
    [0.5, 62, 23, "#ED9D21"],
    [62, 71, 26, "#5C489C"],
    [1, 46, 4.9, "#F8D6CA"],
    [96, 30, 4.9, "#CEC4EA"],
  ],
  [
    [63, 2, 24, "#FBF8F2"],
    [0.5, 5, 24, "#5C489C"],
    [64, 68, 24, "#ED9D21"],
    [0.8, 63, 22, "#878232"],
    [95, 46, 4.9, "#CEC4EA"],
    [4, 50, 4.9, "#FBE6C3"],
  ],
  [
    [0.5, 3, 24, "#FBF8F2"],
    [64, 0.5, 24, "#E65125"],
    [0.8, 62, 23, "#5C489C"],
    [61, 71, 27, "#ED9D21"],
    [1, 49, 4.9, "#F8D6CA"],
    [95, 32, 4.9, "#CEC4EA"],
  ],
];

const BUTTON_TINTS = ["#E9E4F5", "#FBE6C3", "#E9E7DD", "#F8D6CA", "#E8E6CF"];
const BLOCK_RATIOS = [1, 1, 0.97, 1.14, 1, 1];
const DARK_TEXT_BGS = new Set([
  "#ED9D21",
  "#E65125",
  "#878232",
  "#FBE6C3",
  "#F8D6CA",
]);

export default function ServicesSection(data: BaseSectionData) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const hoverTimerRef = useRef<number | null>(null);

  const sectionId = sanitizeSectionId(data.section_id, "services");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);

  const eyebrow = cleanText(data.eyebrow, "Capabilities");
  const heading = cleanText(data.heading, "Our Services.");
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const leadHint = cleanText(
    data.lead_hint,
    "Hover or tap a service to explore what we do."
  );

  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const leadHintColor = sanitizeCssColorOrValue(data.lead_hint_color);

  const servicesList = Array.isArray(data.services_list)
    ? (data.services_list as Array<Record<string, unknown>>)
    : [];

  const activeLayout =
    BLOCK_LAYOUTS[selectedIndex % BLOCK_LAYOUTS.length] ?? BLOCK_LAYOUTS[0];

  function scheduleSelect(idx: number) {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = window.setTimeout(() => {
      setSelectedIndex(idx);
    }, 110);
  }

  function clearHoverTimer() {
    if (hoverTimerRef.current) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }

  return (
    <section
      className="sec pad-top-100"
      id={sectionId}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="wrap container">
        <div className="svc-grid">
          <div className="svc-l">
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

            {leadHint && (
              <p
                className="lead svc-hint"
                style={leadHintColor ? { color: leadHintColor } : undefined}
              >
                {leadHint}
              </p>
            )}

            {servicesList.length > 0 && (
              <div
                className="svc-list"
                id="service-list"
                role="tablist"
                aria-label={heading}
              >
                {servicesList.map((s, i) => {
                  const sNum =
                    cleanText(s.service_number) ||
                    String(i + 1).padStart(2, "0");
                  const sName = cleanText(s.service_name);
                  const sColor = cleanText(s.service_color, "#5C489C");
                  const tabBg = cleanText(
                    s.tab_bg_color,
                    BUTTON_TINTS[i % BUTTON_TINTS.length]
                  );
                  const sSvg = cleanText(s.icon_svg);
                  const isOn = i === selectedIndex;

                  return (
                    <button
                      key={i}
                      className={`svc-btn${isOn ? " on" : ""}`}
                      type="button"
                      role="tab"
                      aria-selected={isOn}
                      data-service-select={i}
                      style={{
                        backgroundColor: isOn ? tabBg : "rgba(0,0,0,0)",
                      }}
                      onMouseEnter={() => scheduleSelect(i)}
                      onMouseLeave={clearHoverTimer}
                      onFocus={() => {
                        clearHoverTimer();
                        setSelectedIndex(i);
                      }}
                      onClick={() => {
                        clearHoverTimer();
                        setSelectedIndex(i);
                      }}
                    >
                      <span className="svc-n">{sNum}</span>
                      <span className="svc-ic" style={{ color: sColor }}>
                        {sSvg.includes("<svg") ? (
                          <span dangerouslySetInnerHTML={{ __html: sSvg }} />
                        ) : (
                          <svg
                            className="ic"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.75}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            dangerouslySetInnerHTML={{ __html: sSvg }}
                          />
                        )}
                      </span>
                      <span className="svc-sep" aria-hidden="true" />
                      <span className="nm">{sName}</span>
                      <svg
                        className="go ic"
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
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="stage" id="service-stage" aria-live="polite">
            <div className="cg-grid" aria-hidden="true" />
            {activeLayout.map((blk, i) => (
              <i
                key={i}
                className={`blkS blkS-${i}`}
                aria-hidden="true"
                style={{
                  left: `${blk[0]}%`,
                  top: `${blk[1]}%`,
                  width: `${blk[2]}%`,
                  aspectRatio: String(BLOCK_RATIOS[i]),
                  borderRadius:
                    i >= 4 ? "10px" : "clamp(18px, 2.4cqi, 34px)",
                  backgroundColor: blk[3],
                }}
              />
            ))}

            {servicesList.map((s, i) => {
              const sName = cleanText(s.service_name);
              const sColor = cleanText(s.service_color, "#5C489C");
              const sTagline = cleanText(s.card_tagline);
              const sDesc = cleanText(s.card_description);
              const sSvg = cleanText(s.icon_svg);
              const ctaLink = resolveSectionLink(
                s.card_cta_link,
                `Explore ${sName}`
              );
              const isOn = i === selectedIndex;
              const totalStr = `${String(i + 1).padStart(2, "0")} / ${String(
                servicesList.length
              ).padStart(2, "0")}`;
              const cardTextColor = DARK_TEXT_BGS.has(sColor.toUpperCase())
                ? "#000000"
                : "#FBFAF2";

              return (
                <div
                  key={i}
                  className={`scard${isOn ? " on" : ""}`}
                  data-service-card={i}
                  style={{
                    background: sColor,
                    color: cardTextColor,
                    boxShadow: `0 50px 100px -42px ${sColor}8c, 0 26px 50px -30px rgba(0,0,0,.35)`,
                  }}
                >
                  <div className="scard-in">
                    <div className="scard-top">
                      <span className="scard-ic">
                        {sSvg.includes("<svg") ? (
                          <span dangerouslySetInnerHTML={{ __html: sSvg }} />
                        ) : (
                          <svg
                            className="ic"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.75}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            dangerouslySetInnerHTML={{ __html: sSvg }}
                          />
                        )}
                      </span>
                      <span className="scard-n">{totalStr}</span>
                    </div>

                    <h3>{sName}</h3>
                    {sTagline && <p className="ln">{sTagline}</p>}
                    {sDesc && <p className="ds">{sDesc}</p>}

                    {ctaLink && (
                      <SmartLink
                        className="scard-cta"
                        href={ctaLink.url}
                        target={ctaLink.target}
                      >
                        <span>{ctaLink.title || `Explore ${sName}`}</span>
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
                          <path d="M7 17 17 7M7 7h10v10" />
                        </svg>
                      </SmartLink>
                    )}
                  </div>
                  <span className="sc-px" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
