import {
  cleanText,
  resolveSectionImage,
  resolveSectionLink,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/cta.css";

export default function CtaSection(data: BaseSectionData) {
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const cardBgColor = sanitizeCssColorOrValue(data.card_bg_color);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const heading = cleanText(data.heading);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const description = cleanText(data.description);
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);

  const buttonLink = resolveSectionLink(data.button, "Let’s Talk", "#contact");
  const buttonColor = sanitizeCssColorOrValue(data.button_color);
  const buttonBgColor = sanitizeCssColorOrValue(data.button_bg_color);

  const img = resolveSectionImage(
    data.image,
    "/wp-content/uploads/2026/11/Cheerful-Conversation-Over-Coffee.webp",
    "Smiling team member"
  );

  return (
    <section
      className="sec"
      style={{
        paddingTop: 0,
        ...(sectionBgColor ? { backgroundColor: sectionBgColor } : {}),
      }}
    >
      <div className="wrap container">
        <div
          className="cta"
          style={cardBgColor ? { background: cardBgColor } : undefined}
        >
          <div>
            {heading && (
              <DynamicHeading tag={resolvedHeadingTag}
                className="cta-h"
                style={headingColor ? { color: headingColor } : undefined}
                dangerouslySetInnerHTML={{ __html: heading }}
              />
            )}
            {description && (
              <p
                className="cta-s"
                style={descriptionColor ? { color: descriptionColor } : undefined}
                dangerouslySetInnerHTML={{ __html: description }}
              />
            )}
            {buttonLink && (
              <SmartLink
                className="btn cta-btn hoverbdf"
                href={buttonLink.url}
                target={buttonLink.target}
                style={{
                  ...(buttonColor ? { color: buttonColor } : {}),
                  ...(buttonBgColor ? { background: buttonBgColor } : {}),
                }}
              >
                {buttonLink.title || "Let’s Talk"}
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </SmartLink>
            )}
          </div>
          <div className="mosaic" aria-hidden="true">
            <i className="m1" />
            <i className="m3" />
            <div className="mos-ph">
              <div className="phc">
                {img && <img src={img.url} alt={img.alt} />}
              </div>
            </div>
            <i className="m4" />
            <i className="m5" />
            <i className="m-org" />
            <i className="m-sm" />
          </div>
        </div>
      </div>
    </section>
  );
}
