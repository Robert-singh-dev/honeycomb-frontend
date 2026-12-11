import {
  DynamicHeading,
  fieldOrDefault,
  safeHeadingTag,
  sanitizeCssColorOrValue,
  sanitizeSectionId,
} from "@/components/sections/section-helpers";
import type { BaseSectionData } from "@/types/sections";
import "@/styles/flexible/work_solution.css";

export default function WorkSolutionSection(data: BaseSectionData) {
  const sectionId = sanitizeSectionId(data.section_id, "solution");
  const sectionBgColor = sanitizeCssColorOrValue(data.section_bg_color);
  const eyebrow = fieldOrDefault(data.eyebrow, "The Solution");
  const eyebrowColor = sanitizeCssColorOrValue(data.eyebrow_color);
  const headingLine1 = fieldOrDefault(data.heading_line_1, "Heritage at Heart,");
  const headingLine2Accent = fieldOrDefault(
    data.heading_line_2_accent,
    "Fun on Top."
  );
  const resolvedHeadingTag = safeHeadingTag(data.heading_tag, "h2");
  const headingColor = sanitizeCssColorOrValue(data.heading_color);
  const headingAccentColor = sanitizeCssColorOrValue(data.heading_accent_color);
  const solutionText = fieldOrDefault(
    data.solution_text,
    "We built Anamala’s brand in layers, and the strategy set the order: place first, property second, experiences third. The visual identity grounds the name in Thiruvilwamala’s temple-town character and its setting by the Nila. On top of that sits a warmer, playful layer for everything families come for. A bilingual system carries the brand in Malayalam and English, so it feels local to nearby families and is easy to read for travellers from further away."
  );
  const solutionTextColor = sanitizeCssColorOrValue(data.solution_text_color);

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
            {solutionText && (
              <p
                className="csx-p"
                style={
                  solutionTextColor ? { color: solutionTextColor } : undefined
                }
                dangerouslySetInnerHTML={{ __html: solutionText }}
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
