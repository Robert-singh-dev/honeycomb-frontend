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
import "@/styles/flexible/home_blogs.css";

export default function HomeBlogsSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "blogs");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const showDecorations =
    data.show_decorations === undefined ? true : Boolean(data.show_decorations);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const heading = cleanText(data.heading);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const description = cleanText(data.description);
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);
  const viewAllLink = resolveSectionLink(
    data.view_all_link,
    "View all blogs",
    "#blogs"
  );
  const linkColor = sanitizeCssColorOrValue(data.link_color);

  const blogCards = Array.isArray(data.blog_cards)
    ? (data.blog_cards as Array<Record<string, unknown>>)
    : [];

  return (
    <section
      className="bl-sec d-none"
      id={sectionId}
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      {showDecorations && (
        <div className="bl-deco" aria-hidden="true">
          <i className="p" />
          <i className="a" />
          <i className="c" />
          <i className="b" />
        </div>
      )}
      <div className="wrap container bl">
        <div className="bl-l">
          {eyebrow && (
            <p
              className="eyebrow"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          {heading && (
            <DynamicHeading tag={resolvedHeadingTag}
              className="bl-h"
              style={headingColor ? { color: headingColor } : undefined}
              dangerouslySetInnerHTML={{ __html: heading }}
            />
          )}
          {description && (
            <p
              className="lead"
              style={descriptionColor ? { color: descriptionColor } : undefined}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
          {viewAllLink && (
            <SmartLink
              className="tlink tlink_hc"
              href={viewAllLink.url}
              target={viewAllLink.target}
              style={
                linkColor
                  ? { color: linkColor, borderBottomColor: linkColor }
                  : undefined
              }
            >
              <span>{viewAllLink.title || "View all blogs"}</span>
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17 17 7M7 7h10v10" />
              </svg>
            </SmartLink>
          )}
        </div>

        {blogCards.length > 0 && (
          <div className="bl-grid row g-4">
            {blogCards.map((card, i) => {
              const cardTitle = cleanText(card.card_title);
              const readTime = cleanText(card.read_time);
              const img = resolveSectionImage(card.card_image, "", cardTitle);
              const cardLink = resolveSectionLink(card.card_link, "", "#blogs");

              return (
                <SmartLink
                  key={i}
                  className="bc col-md-6 col-lg-4"
                  href={cardLink?.url || "#blogs"}
                  target={cardLink?.target}
                >
                  {img && (
                    <div className="bc-img">
                      <img src={img.url} alt={img.alt} />
                    </div>
                  )}
                  <div className="bc-b">
                    {cardTitle && <h3 className="bc-t">{cardTitle}</h3>}
                    {readTime && <p className="bc-m">{readTime}</p>}
                  </div>
                </SmartLink>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
