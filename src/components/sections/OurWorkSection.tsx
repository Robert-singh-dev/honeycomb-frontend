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
import "@/styles/flexible/our_work.css";

export default function OurWorkSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "work");
  const sectionBgColor = sanitizeCssColorOrValue(
    data.section_bg_color || "#F6F4EA"
  );

  const eyebrow = cleanText(data.eyebrow, "Our Work");
  const headingLine1 = cleanText(data.heading_line1, "Catches the");
  const headingLine2 = cleanText(data.heading_line2, "customer’s");
  const headingHighlight = cleanText(data.heading_highlight, "attention.");
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const leadText = cleanText(
    data.lead_text,
    "A selection of brand work, websites and campaigns we’ve created for a variety of clients."
  );

  const buttonLink = resolveSectionLink(
    data.button_link,
    "Explore the work",
    "#contact"
  );

  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingHighlightColor = sanitizeCssColorOrValue(
    data.heading_highlight_color
  );
  const leadTextColor = sanitizeCssColorOrValue(data.lead_text_color);
  const buttonBgColor = sanitizeCssColorOrValue(data.button_bg_color);
  const buttonTextColor = sanitizeCssColorOrValue(data.button_text_color);

  return (
    <section
      className="wk-sec"
      id={sectionId}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="wrap container">
        <div className="wk-head">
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
              className="h2 wk-h"
              style={headingColor ? { color: headingColor } : undefined}
            >
              {headingLine1 && <span className="l">{headingLine1}</span>}{" "}
              {(headingLine2 || headingHighlight) && (
                <span className="l">
                  {headingLine2}{" "}
                  {headingHighlight && (
                    <span
                      className="hl"
                      style={
                        headingHighlightColor
                          ? { color: headingHighlightColor }
                          : undefined
                      }
                    >
                      {headingHighlight}
                    </span>
                  )}
                </span>
              )}
            </DynamicHeading>
          </div>

          <span className="wk-div" aria-hidden="true" />

          <div className="wk-side">
            {leadText && (
              <p
                className="lead"
                style={leadTextColor ? { color: leadTextColor } : undefined}
              >
                {leadText}
              </p>
            )}

            {buttonLink && (
              <SmartLink
                className="btn"
                href={buttonLink.url}
                target={buttonLink.target}
                style={{
                  ...(buttonBgColor ? { backgroundColor: buttonBgColor } : {}),
                  ...(buttonTextColor ? { color: buttonTextColor } : {}),
                }}
              >
                {buttonLink.title || "Explore the work"}
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17 17 7M7 7h10v10" />
                </svg>
              </SmartLink>
            )}
          </div>

          <div className="wk-deco" aria-hidden="true">
            <i className="o" />
            <i className="v" />
            <i className="l" />
          </div>
        </div>
      </div>
    </section>
  );
}
