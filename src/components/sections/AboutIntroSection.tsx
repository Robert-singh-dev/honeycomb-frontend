import {
  cleanText,
  resolveSectionImage,
  DynamicHeading,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/about_intro.css";

function PlaceholderPortrait() {
  return (
    <div
      className="abph"
      role="img"
      aria-label="Team portrait (image to be supplied)"
    >
      <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
        <rect x={3} y={4} width={18} height={16} rx={2.5} />
        <circle cx={15.5} cy={9} r={1.8} />
        <path d="M3.5 17.5l5-5.5 4 4 2.5-2.5 5.5 5.5" />
      </svg>
      <span>[Team portrait]</span>
    </div>
  );
}

export default function AboutIntroSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "top");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = cleanText(data.eyebrow);
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h1");
  const heading = cleanText(data.heading);
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const subheading = cleanText(data.subheading);
  const subheadingColor = sanitizeCssColorOrValue(data.subheading_color);

  const p1 = resolveSectionImage(data.image_1, "", "Team portrait");
  const p2 = resolveSectionImage(data.image_2, "", "Team portrait");
  const p3 = resolveSectionImage(data.image_3, "", "Team portrait");

  return (
    <section
      id={sectionId}
      className="abh"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap abh-in">
        <div className="abh-txt">
          {eyebrow && (
            <p
              className="dch-eb pop"
              style={eyebrowColor ? { color: eyebrowColor } : undefined}
            >
              {eyebrow}
            </p>
          )}
          {heading && (
            <DynamicHeading tag={resolvedHeadingTag}
              className="abh-h1 pop"
              style={{
                animationDelay: ".06s",
                ...(headingColor ? { color: headingColor } : {}),
              }}
              dangerouslySetInnerHTML={{ __html: heading }}
            />
          )}
          {subheading && (
            <h2
              className="abh-s pop"
              style={{
                animationDelay: ".14s",
                ...(subheadingColor ? { color: subheadingColor } : {}),
              }}
              dangerouslySetInnerHTML={{ __html: subheading }}
            />
          )}
        </div>

        <div className="abh-art">
          <i className="pn" aria-hidden="true" />
          {[
            { cls: "f a", img: p1 },
            { cls: "f b", img: p2 },
            { cls: "f c", img: p3 },
          ].map((slot) => (
            <div key={slot.cls} className={slot.cls}>
              {slot.img ? (
                <img
                  src={slot.img.url}
                  alt={slot.img.alt}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <PlaceholderPortrait />
              )}
            </div>
          ))}
          <i className="sq s1" aria-hidden="true" />
          <i className="sq s2" aria-hidden="true" />
          <i className="sq s3" aria-hidden="true" />
          <i className="sq s4" aria-hidden="true" />
          <i className="sq s5" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
