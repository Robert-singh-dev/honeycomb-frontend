import {
  DynamicHeading,
  fieldOrDefault,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/work_intro.css";

export default function WorkIntroSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "top");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = fieldOrDefault(data.eyebrow, "Anamala Homestays:");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingLine1 = fieldOrDefault(
    data.heading_line_1,
    "How a heritage family getaway"
  );
  const headingLine2Prefix = fieldOrDefault(
    data.heading_line_2_prefix,
    "in Kerala got a brand"
  );
  const headingLine2Accent = fieldOrDefault(
    data.heading_line_2_accent,
    "worth the drive."
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h1");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);

  const servicesText = fieldOrDefault(
    data.services_text,
    '<span class="nw">Brand Strategy</span> · <span class="nw">Rebranding</span> · <span class="nw">Visual Identity Design</span> · <span class="nw">Bilingual Brand Communication</span>'
  );
  const industryText = fieldOrDefault(
    data.industry_text,
    "Hospitality & Heritage Tourism"
  );

  return (
    <section
      id={sectionId}
      className="csx-top"
      style={sectionBgColor ? { backgroundColor: sectionBgColor } : undefined}
    >
      <div className="container wrap">
        {eyebrow && (
          <p
            className="dch-eb csx-eb pop"
            style={eyebrowColor ? { color: eyebrowColor } : undefined}
          >
            {eyebrow}
          </p>
        )}

        <DynamicHeading tag={resolvedHeadingTag}
          className="csx-h1 pop"
          style={{
            animationDelay: ".06s",
            ...(headingColor ? { color: headingColor } : {}),
          }}
        >
          {headingLine1 && <span className="l">{headingLine1}</span>}{" "}
          {(headingLine2Prefix || headingLine2Accent) && (
            <span className="l">
              {headingLine2Prefix}{" "}
              {headingLine2Accent && (
                <span
                  className="p"
                  style={
                    headingAccentColor
                      ? { color: headingAccentColor }
                      : undefined
                  }
                >
                  {headingLine2Accent}
                </span>
              )}
            </span>
          )}
        </DynamicHeading>

        {(servicesText || industryText) && (
          <dl className="csx-meta pop" style={{ animationDelay: ".14s" }}>
            {servicesText && (
              <div>
                <dt>Services:</dt>{" "}
                <dd dangerouslySetInnerHTML={{ __html: servicesText }} />
              </div>
            )}
            {industryText && (
              <div>
                <dt>Industry:</dt> <dd>{industryText}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </section>
  );
}
