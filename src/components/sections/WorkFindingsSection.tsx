import {
  DynamicHeading,
  fieldOrDefault,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/work_findings.css";

export default function WorkFindingsSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "findings");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = fieldOrDefault(data.eyebrow, "What We Found");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingLine1 = fieldOrDefault(
    data.heading_line_1,
    "Nobody Books a Town"
  );
  const headingLine2Accent = fieldOrDefault(
    data.heading_line_2_accent,
    "They Can’t Place."
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);
  const findingsText = fieldOrDefault(
    data.findings_text,
    "Before Anamala could sell rooms, it had to introduce Thiruvilwamala itself: its temples, its river and its unhurried pace. But heritage alone wouldn’t bring families back. The pool, the park and the toy train were what turned a single visit into a weekend plan. So the brand needed to lead with the place and close with the fun."
  );
  const findingsTextColor = sanitizeCssColorOrValue(data.findings_text_color);

  return (
    <>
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
                    headingAccentColor
                      ? { color: headingAccentColor }
                      : undefined
                  }
                >
                  {headingLine2Accent}
                </span>
              )}
            </DynamicHeading>
          </div>
          <span className="csx-rule" aria-hidden="true" />
          <div className="csx-r">
            {findingsText && (
              <p
                className="csx-p"
                style={
                  findingsTextColor ? { color: findingsTextColor } : undefined
                }
                dangerouslySetInnerHTML={{ __html: findingsText }}
              />
            )}
          </div>
        </div>
      </section>
      <div className="wrap" aria-hidden="true">
        <hr className="csx-hr" />
      </div>
    </>
  );
}
