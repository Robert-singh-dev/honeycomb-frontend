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
import "@/styles/flexible/branding_work.css";

export default function BrandingWorkSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "work");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const heading = cleanText(data.heading);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const description = cleanText(data.description);
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);

  const buttonLink = resolveSectionLink(
    data.button,
    "Explore all branding work",
    "#"
  );
  const buttonColor = sanitizeCssColorOrValue(data.button_color);
  const buttonBgColor = sanitizeCssColorOrValue(data.button_bg_color);

  const workCards = Array.isArray(data.work_cards)
    ? (data.work_cards as Array<Record<string, unknown>>)
    : [];

  return (
    <section
      id={sectionId}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        {eyebrow && (
          <p
            className="eyebrow o"
            style={eyebrowColor ? { color: eyebrowColor } : undefined}
          >
            {eyebrow}
          </p>
        )}
        <div className="bwk-head">
          {heading && (
            <DynamicHeading tag={resolvedHeadingTag}
              className="h2"
              style={headingColor ? { color: headingColor } : undefined}
              dangerouslySetInnerHTML={{ __html: heading }}
            />
          )}

          <span className="bwk-rule" aria-hidden="true" />

          <div className="bwk-copy">
            {description && (
              <p
                style={
                  descriptionColor ? { color: descriptionColor } : undefined
                }
                dangerouslySetInnerHTML={{ __html: description }}
              />
            )}
            {buttonLink && (
              <SmartLink
                className="btn"
                href={buttonLink.url}
                target={buttonLink.target}
                style={{
                  ...(buttonColor ? { color: buttonColor } : {}),
                  ...(buttonBgColor ? { background: buttonBgColor } : {}),
                }}
              >
                {buttonLink.title || "Explore all branding work"}
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </SmartLink>
            )}
          </div>
          <span className="bwk-sq" aria-hidden="true">
            <i className="a" />
            <i className="b" />
            <i className="c" />
          </span>
        </div>
      </div>

      {workCards.length > 0 && (
        <div className="bwk-grid">
          {workCards.map((card, idx) => {
            const chipText = cleanText(card.chip_text, "Branding");
            const title = cleanText(card.title);
            const desc = cleanText(card.description);
            const stripColor = cleanText(card.strip_color, "#E65125");
            const img = resolveSectionImage(card.image, "", title);
            const link = resolveSectionLink(card.link, "", "#");

            return (
              <SmartLink
                key={idx}
                className="pc"
                href={link?.url || "#"}
                target={link?.target}
                style={{ "--strip": stripColor } as React.CSSProperties}
              >
                {img && (
                  <span className="pc-img">
                    <img src={img.url} alt={img.alt} />
                  </span>
                )}
                <span className="pc-pnl">
                  <span className="pc-tab" aria-hidden="true" />
                  {chipText && <span className="pc-chip">{chipText}</span>}
                  {title && <h3>{title}</h3>}
                  {desc && <p dangerouslySetInnerHTML={{ __html: desc }} />}
                  <svg className="ic pc-ar" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </SmartLink>
            );
          })}
        </div>
      )}
    </section>
  );
}
