import {
  cleanText,
  fieldOrDefault,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/work_brand_in_action.css";

const DEFAULT_GALLERY = [
  {
    image: "/assets/images/ecd886285af14e95aaf5f6cd4497370d.webp",
    image_alt: "The Anamala Homestays logo printed on a textured card",
  },
  {
    image: "/assets/images/859d5195b1e1cbd5133277710f5259a1.webp",
    image_alt:
      "An Anamala Homestays billboard among trees, showing the homestay by the Nila",
  },
  {
    image: "/assets/images/93211eae37c56ccc77516ba5a607789d.webp",
    image_alt:
      "An Anamala Homestays social post on a phone, showing the homestay and its pool",
  },
];

export default function WorkBrandInActionSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "brand-in-action");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = fieldOrDefault(data.eyebrow, "Brand in Action");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingLine1 = fieldOrDefault(data.heading_line_1, "Recognisable at");
  const headingLine2Accent = fieldOrDefault(
    data.heading_line_2_accent,
    "Every Scroll."
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);
  const description = fieldOrDefault(
    data.description,
    "The identity now carries every part of Anamala’s story, from day-trip offers to weekend family packages. Social posts, campaign videos, carousels and the website share one look and one voice. A family that sees Anamala once recognises it the next time it shows up in their feed."
  );
  const descriptionColor = sanitizeCssColorOrValue(data.description_color);

  const rawGallery = Array.isArray(data.gallery_images)
    ? (data.gallery_images as Array<Record<string, unknown>>)
    : [];
  const gallery = rawGallery.length > 0 ? rawGallery : DEFAULT_GALLERY;

  return (
    <section
      id={sectionId}
      className="csx-s"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap csx-row">
        <div className="csx-l">
          {eyebrow && (
            <p
              className="dch-eb"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          <DynamicHeading tag={resolvedHeadingTag}
            className="csx-h"
            style={headingColor ? { color: headingColor } : undefined}
          >
            {headingLine1 && <span className="l">{headingLine1}</span>}{" "}
            {headingLine2Accent && (
              <span
                className="l p"
                style={
                  headingAccentColor ? { color: headingAccentColor } : undefined
                }
              >
                {headingLine2Accent}
              </span>
            )}
          </DynamicHeading>
        </div>
        <span className="csx-rule" aria-hidden="true" />
        <div className="csx-r">
          {description && (
            <p
              className="csx-p"
              style={
                descriptionColor ? { color: descriptionColor } : undefined
              }
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
        </div>
      </div>

      {gallery.length > 0 && (
        <div className="container wrap">
          <div className="csx-gal">
            {gallery.map((gItem, idx) => {
              const altText = cleanText(gItem.image_alt);
              const img = resolveSectionImage(gItem.image, "", altText);
              return (
                <figure key={idx}>
                  {img && <img src={img.url} alt={img.alt} />}
                </figure>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
