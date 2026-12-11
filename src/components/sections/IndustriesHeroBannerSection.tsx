import {
  cleanText,
  fieldOrDefault,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/industries_hero_banner.css";

export default function IndustriesHeroBannerSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "top");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = fieldOrDefault(data.eyebrow, "IT & Technology");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingLine1 = fieldOrDefault(
    data.heading_line_1,
    "Website Design, Branding"
  );
  const headingLine2 = fieldOrDefault(
    data.heading_line_2,
    "and Marketing for IT and"
  );
  const headingLine3Accent = fieldOrDefault(
    data.heading_line_3_accent,
    "Technology Companies"
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h1");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);
  const description = fieldOrDefault(
    data.description,
    "Honeycomb Creative Support is a Bengaluru-based marcom agency that helps IT, SaaS and technology companies explain what they do clearly, to buyers, investors and the talent they want to hire."
  );
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);

  const primaryBtnText = fieldOrDefault(data.primary_button_text, "Contact Us");
  const primaryBtnUrl = cleanText(data.primary_button_url, "/contact/");
  const secondaryBtnText = fieldOrDefault(data.secondary_button_text, "Our Work");
  const secondaryBtnUrl = cleanText(data.secondary_button_url, "/our-work/");

  const featuredImg = resolveSectionImage(
    data.featured_image,
    "/assets/images/699b89bbcc241715f042b4291febb319.webp",
    cleanText(data.featured_image_alt, "Laptop showing IT solutions")
  );

  return (
    <section
      id={sectionId}
      className="cdh ith"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <span className="cdh-grid" aria-hidden="true" />
      <span className="cdh-bl" aria-hidden="true">
        <i className="a" />
        <i className="b" />
        <i className="c" />
        <i className="d" />
        <i className="e" />
      </span>

      <div className="cdh-in">
        <div className="cdh-main">
          {eyebrow && (
            <p
              className="eyebrow pop"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}

          <DynamicHeading tag={resolvedHeadingTag}
            className="cdh-h1"
            style={headingColor ? { color: headingColor } : undefined}
          >
            {headingLine1 && (
              <span className="l pop" style={{ animationDelay: ".05s" }}>
                {headingLine1}
              </span>
            )}{" "}
            {headingLine2 && (
              <span className="l pop" style={{ animationDelay: ".12s" }}>
                {headingLine2}
              </span>
            )}{" "}
            {headingLine3Accent && (
              <span
                className="l p pop"
                style={{
                  animationDelay: ".19s",
                  ...(headingAccentColor
                    ? { color: headingAccentColor }
                    : {}),
                }}
              >
                {headingLine3Accent}
              </span>
            )}
          </DynamicHeading>

          {description && (
            <p
              className="cdh-h2 pop"
              style={{
                animationDelay: ".28s",
                ...(descriptionColor ? { color: descriptionColor } : {}),
              }}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}

          {(primaryBtnText || secondaryBtnText) && (
            <div className="cdh-ctas pop" style={{ animationDelay: ".34s" }}>
              {primaryBtnText && (
                <SmartLink className="btn" href={primaryBtnUrl}>
                  {primaryBtnText}
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </SmartLink>
              )}
              {secondaryBtnText && (
                <SmartLink className="btn btn-ghost" href={secondaryBtnUrl}>
                  {secondaryBtnText}
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </SmartLink>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="ith-comp" aria-hidden="true">
        {featuredImg && (
          <img
            className="ith-pic"
            src={featuredImg.url}
            alt={featuredImg.alt}
          />
        )}
      </div>
    </section>
  );
}
