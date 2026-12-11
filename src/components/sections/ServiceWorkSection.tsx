import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
  SmartLink,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/service_work.css";

export default function ServiceWorkSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "work");
  const sectionBgColor = sanitizeCssColorOrValue(
    data.section_bg_color || "#FBF5F0"
  );
  const eyebrow = cleanText(data.eyebrow, "Our Work");
  const headingLine1 = cleanText(data.heading_line_1, "Identities that work");
  const headingLine2 = cleanText(
    data.heading_line_2,
    "across every touchpoint."
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const description = cleanText(data.description);
  const buttonText = cleanText(data.button_text);
  const buttonUrl = cleanText(data.button_url, "#");
  const workCards = Array.isArray(data.work_cards)
    ? (data.work_cards as Array<Record<string, unknown>>)
    : [];

  return (
    <section
      id={sectionId}
      className="sec d-none"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        {eyebrow && <p className="eyebrow o">{eyebrow}</p>}
        <div className="bwk-head">
          <DynamicHeading tag={resolvedHeadingTag} className="h2">
            {headingLine1 && <span className="l">{headingLine1}</span>}{" "}
            {headingLine2 && <span className="l p">{headingLine2}</span>}
          </DynamicHeading>

          <span className="bwk-rule" aria-hidden="true" />

          {(description || buttonText) && (
            <div className="bwk-copy">
              {description && <p>{description}</p>}
              {buttonText && (
                <SmartLink className="btn" href={buttonUrl}>
                  {buttonText}
                  <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </SmartLink>
              )}
            </div>
          )}
        </div>
      </div>

      {workCards.length > 0 && (
        <div className="bwk-grid">
          {workCards.map((card, idx) => {
            const title = cleanText(card.card_title);
            const category = cleanText(card.card_category);
            const desc = cleanText(card.card_description);
            const img = resolveSectionImage(card.card_image, "", title);
            const link = cleanText(card.card_link, "#work");
            const strip = cleanText(card.accent_strip_color, "#ED9D21");

            return (
              <SmartLink
                key={idx}
                className="bwc"
                href={link}
                style={{ "--strip": strip } as React.CSSProperties}
              >
                <span className="bwc-img">
                  {img && (
                    <img
                      src={img.url}
                      alt={img.alt}
                      style={{ objectPosition: "50% 50%" }}
                    />
                  )}
                </span>
                <span className="bwc-pnl">
                  <span className="bwc-tab" aria-hidden="true" />
                  {category && <span className="bwc-chip">{category}</span>}
                  <h3>{title}</h3>
                  {desc && <p>{desc}</p>}
                  <svg
                    className="ic bwc-ar"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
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
